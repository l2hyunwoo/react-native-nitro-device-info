package com.margelo.nitro.nitrodeviceinfo

import android.content.BroadcastReceiver
import android.content.ComponentCallbacks2
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.hardware.display.DisplayManager
import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.view.Display
import androidx.annotation.RequiresApi
import androidx.core.content.ContextCompat
import androidx.core.content.getSystemService
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import java.lang.ref.WeakReference

/** Connects a system signal and returns a function that disconnects it. */
internal typealias Observe = (context: Context, onSignal: () -> Unit) -> () -> Unit

/** Like [Observe], for a signal that carries its value because there is no state to read. */
internal typealias ObserveValues<T> = (context: Context, onValue: (T) -> Unit) -> () -> Unit

/**
 * The events of one [DeviceInfo] instance.
 *
 * A registered system observer is a GC root, so nothing here may hold the instance strongly.
 * Otherwise a reloaded app would keep the instance of every previous JS runtime.
 */
internal class DeviceEvents(owner: DeviceInfo) {
    private val owner = WeakReference(owner)
    private val sources = mutableListOf<Source<*>>()
    private val onHostDestroy: () -> Unit = { removeAll() }
    private var host: ReactHost? = null

    /** Reports the value of [read] when a signal arrives and the value has changed. */
    fun <T : Any> source(
        read: DeviceInfo.() -> T,
        observe: Observe,
    ): Source<T> = Source(read) { context, onSignal -> observe(context) { onSignal(null) } }.also { sources.add(it) }

    /** Reports the value of every signal, also when it is the same as the previous one. */
    fun <T : Any> source(observe: ObserveValues<T>): Source<T> =
        Source<T>(null) { context, onSignal -> observe(context, onSignal) }.also { sources.add(it) }

    @Synchronized
    fun removeAll() {
        sources.forEach { it.removeAll() }
        host?.removeBeforeDestroyListener(onHostDestroy)
        host = null
    }

    /**
     * ReactHost outlives a reload and is the only object that announces it. Without one, for
     * example in an app that is not a [ReactApplication], the finalizer of [DeviceInfo] cleans up.
     */
    private fun watchHost(context: Context) {
        if (host != null) return
        host = (context as? ReactApplication)?.reactHost
        host?.addBeforeDestroyListener(onHostDestroy)
    }

    /**
     * Connects to the system on the first listener and disconnects on the last one, so an app
     * without listeners never owns a system observer.
     */
    inner class Source<T : Any>(
        private val read: (DeviceInfo.() -> T)?,
        private val observe: ObserveValues<T?>,
    ) {
        private val listeners = LinkedHashMap<Any, (T) -> Unit>()
        private var last: T? = null
        private var stop: (() -> Unit)? = null

        fun add(listener: (T) -> Unit): Any =
            synchronized(this@DeviceEvents) {
                if (stop == null) {
                    val context = HostContext.applicationContext.applicationContext
                    // Connect before reading, so a change in between still raises a signal.
                    stop = observe(context, ::onSignal)
                    last = runCatching { readState() }.onFailure { disconnect() }.getOrThrow()
                    watchHost(context)
                }
                Any().also { listeners[it] = listener }
            }

        fun remove(token: Any) {
            synchronized(this@DeviceEvents) {
                listeners.remove(token)
                if (listeners.isEmpty()) disconnect()
            }
        }

        fun removeAll() {
            listeners.clear()
            disconnect()
        }

        private fun disconnect() {
            stop?.invoke()
            stop = null
        }

        /**
         * Listeners only enqueue work on the JS thread, so calling them inside the lock keeps the
         * order of values without blocking.
         */
        private fun onSignal(signaled: T?) {
            synchronized(this@DeviceEvents) {
                if (listeners.isEmpty()) return
                val value = signaled ?: readState()?.takeIf { it != last } ?: return
                last = value
                listeners.values.forEach { it(value) }
            }
        }

        private fun readState(): T? = read?.let { owner.get()?.it() }
    }
}

internal fun observeBroadcasts(vararg actions: String): Observe =
    { context, onSignal ->
        val receiver =
            object : BroadcastReceiver() {
                override fun onReceive(
                    context: Context,
                    intent: Intent,
                ) = onSignal()
            }
        val filter = IntentFilter().apply { actions.forEach { addAction(it) } }
        ContextCompat.registerReceiver(context, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)
        val stop = { context.unregisterReceiver(receiver) }
        stop
    }

internal fun observeAudioDevices(): Observe =
    { context, onSignal ->
        val audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        val callback =
            object : AudioDeviceCallback() {
                override fun onAudioDevicesAdded(addedDevices: Array<out AudioDeviceInfo>) = onSignal()

                override fun onAudioDevicesRemoved(removedDevices: Array<out AudioDeviceInfo>) = onSignal()
            }
        audioManager.registerAudioDeviceCallback(callback, Handler(Looper.getMainLooper()))
        val stop = { audioManager.unregisterAudioDeviceCallback(callback) }
        stop
    }

/**
 * From API 36, the system reports refresh rate changes only to a process that has called
 * [Display.getRefreshRate]. The read that follows the connection does that.
 */
internal fun observeDefaultDisplay(): Observe =
    { context, onSignal ->
        val displayManager = context.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
        val callback =
            object : DisplayManager.DisplayListener {
                override fun onDisplayChanged(displayId: Int) {
                    if (displayId == Display.DEFAULT_DISPLAY) onSignal()
                }

                override fun onDisplayAdded(displayId: Int) = Unit

                override fun onDisplayRemoved(displayId: Int) = Unit
            }
        displayManager.registerDisplayListener(callback, Handler(Looper.getMainLooper()))
        val stop = { displayManager.unregisterDisplayListener(callback) }
        stop
    }

/** Never signals below API 29, which has no thermal API. */
internal fun observeThermalStatus(): Observe =
    { context, onSignal ->
        val powerManager = context.getSystemService<PowerManager>()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && powerManager != null) {
            observeThermalStatus(powerManager, onSignal)
        } else {
            {}
        }
    }

@RequiresApi(Build.VERSION_CODES.Q)
private fun observeThermalStatus(
    powerManager: PowerManager,
    onSignal: () -> Unit,
): () -> Unit {
    val callback =
        object : PowerManager.OnThermalStatusChangedListener {
            override fun onThermalStatusChanged(status: Int) = onSignal()
        }
    powerManager.addThermalStatusListener(callback)
    return { powerManager.removeThermalStatusListener(callback) }
}

internal fun observeMemoryPressure(): ObserveValues<MemoryPressureLevel> =
    { context, onValue ->
        val callback =
            object : ComponentCallbacks2 {
                override fun onTrimMemory(level: Int) {
                    memoryPressureLevel(level)?.let(onValue)
                }

                @Deprecated("Not called since API 34")
                override fun onLowMemory() = onValue(MemoryPressureLevel.CRITICAL)

                override fun onConfigurationChanged(newConfig: Configuration) = Unit
            }
        context.registerComponentCallbacks(callback)
        val stop = { context.unregisterComponentCallbacks(callback) }
        stop
    }

/** `TRIM_MEMORY_UI_HIDDEN` has no level: it reports that the app left the screen, not a lack of memory. */
@Suppress("DEPRECATION")
private fun memoryPressureLevel(trimLevel: Int): MemoryPressureLevel? =
    when (trimLevel) {
        ComponentCallbacks2.TRIM_MEMORY_RUNNING_MODERATE,
        ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW,
        ComponentCallbacks2.TRIM_MEMORY_BACKGROUND,
        ComponentCallbacks2.TRIM_MEMORY_MODERATE,
        -> MemoryPressureLevel.MODERATE
        ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL,
        ComponentCallbacks2.TRIM_MEMORY_COMPLETE,
        -> MemoryPressureLevel.CRITICAL
        else -> null
    }
