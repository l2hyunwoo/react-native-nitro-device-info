package com.margelo.nitro.nitrodeviceinfo

import android.app.Activity
import android.app.Application
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import android.view.Display
import android.view.View
import androidx.window.layout.FoldingFeature
import androidx.window.layout.WindowInfoTracker
import androidx.window.layout.WindowLayoutInfo
import androidx.window.layout.WindowMetricsCalculator
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.conflate
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

/** The smallest short side of a screen that counts as a tablet, in dp. */
internal const val TABLET_MIN_SHORT_SIDE_DP = 600

private const val FIRST_POSTURE_TIMEOUT_MS = 1000L

/** While a device closes, the fold is gone before the window moves to the cover screen or stops. */
private const val CLOSING_MS = 500L

/** Android reports a fold per window, so the posture is unknown while the app has no activity. */
internal suspend fun currentFoldPosture(): FoldPosture =
    withContext(Dispatchers.Main) {
        HostContext.currentActivity?.let { activity ->
            withTimeoutOrNull(FIRST_POSTURE_TIMEOUT_MS) { foldPostures(activity).first() }
        } ?: FoldPosture.UNKNOWN
    }

/** Reports changes only: the posture at the time of the subscription is the base to compare with. */
internal fun observeFoldPosture(): ObserveValues<FoldPosture> =
    { context, onValue ->
        val application = context as? Application
        val observer = FoldPostureObserver(MainScope(), onValue)
        application?.registerActivityLifecycleCallbacks(observer)
        observer.start()
        val stop = {
            application?.unregisterActivityLifecycleCallbacks(observer)
            observer.stop()
        }
        stop
    }

/** Moves to the activity on screen, because the system reports a fold only to the window it crosses. */
private class FoldPostureObserver(
    private val scope: CoroutineScope,
    private val onValue: (FoldPosture) -> Unit,
) : Application.ActivityLifecycleCallbacks {
    private var activity: Activity? = null
    private var job: Job? = null
    private var last: FoldPosture? = null
    private val isResumed = MutableStateFlow(true)

    fun start() {
        scope.launch {
            val current = HostContext.currentActivity
            when {
                current != null -> watch(current)
                activity == null -> last = FoldPosture.UNKNOWN
            }
        }
    }

    fun stop() = scope.cancel()

    private fun watch(next: Activity) {
        if (next === activity) return
        job?.cancel()
        activity = next
        job =
            scope.launch {
                foldPostures(next).collectLatest { posture ->
                    if (posture == FoldPosture.UNKNOWN && last != null) {
                        delay(CLOSING_MS)
                        isResumed.first { it }
                    }
                    report(posture)
                }
            }
    }

    private fun report(posture: FoldPosture) {
        val changed = last != null && last != posture
        last = posture
        if (changed) onValue(posture)
    }

    override fun onActivityResumed(activity: Activity) {
        isResumed.value = true
        watch(activity)
    }

    override fun onActivityPaused(activity: Activity) {
        if (activity === this.activity) isResumed.value = false
    }

    /** Closing a device can lock it. The last posture stays until the app is on screen again. */
    override fun onActivityStopped(activity: Activity) {
        if (activity !== this.activity) return
        job?.cancel()
        this.activity = null
    }

    override fun onActivityCreated(
        activity: Activity,
        savedInstanceState: Bundle?,
    ) = Unit

    override fun onActivityStarted(activity: Activity) = Unit

    override fun onActivitySaveInstanceState(
        activity: Activity,
        outState: Bundle,
    ) = Unit

    override fun onActivityDestroyed(activity: Activity) = Unit
}

private fun foldPostures(activity: Activity): Flow<FoldPosture> =
    combine(
        WindowInfoTracker.getOrCreate(activity).windowLayoutInfo(activity),
        windowLayouts(activity),
    ) { info, _ -> info.posture(activity) }
        .distinctUntilChanged()

/** Emits now and each time the window is laid out, because the closed posture depends on its size. */
private fun windowLayouts(activity: Activity): Flow<Unit> =
    callbackFlow {
        val view = activity.window.decorView
        val listener = View.OnLayoutChangeListener { _, _, _, _, _, _, _, _, _ -> trySend(Unit) }
        view.addOnLayoutChangeListener(listener)
        send(Unit)
        awaitClose { view.removeOnLayoutChangeListener(listener) }
    }.conflate()

private fun WindowLayoutInfo.posture(activity: Activity): FoldPosture {
    val folds = displayFeatures.filterIsInstance<FoldingFeature>()
    return when {
        folds.any { it.state == FoldingFeature.State.HALF_OPENED } -> FoldPosture.HALFOPEN
        folds.isNotEmpty() -> FoldPosture.OPEN
        isOnCoverScreen(activity) -> FoldPosture.CLOSED
        else -> FoldPosture.UNKNOWN
    }
}

/**
 * Jetpack Window has no closed state: it reports no fold at all, the same as in split screen or on
 * a device that does not fold. A foldable whose app fills a small built-in screen without a fold
 * is closed. The size leaves out laptops, which can have a hinge sensor too.
 */
private fun isOnCoverScreen(activity: Activity): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return false
    val window = WindowMetricsCalculator.getOrCreate().computeCurrentWindowMetrics(activity).bounds
    val screen = WindowMetricsCalculator.getOrCreate().computeMaximumWindowMetrics(activity).bounds
    return activity.packageManager.hasSystemFeature(PackageManager.FEATURE_SENSOR_HINGE_ANGLE) &&
        activity.display?.displayId == Display.DEFAULT_DISPLAY &&
        window == screen &&
        screenShortSideDp(activity) < TABLET_MIN_SHORT_SIDE_DP
}

/** The screen that shows the activity, also when the app window is smaller. */
internal fun screenShortSideDp(activity: Activity): Float {
    val screen = WindowMetricsCalculator.getOrCreate().computeMaximumWindowMetrics(activity).bounds
    return minOf(screen.width(), screen.height()) / activity.resources.displayMetrics.density
}
