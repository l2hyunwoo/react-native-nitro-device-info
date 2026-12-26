package com.margelo.nitro.nitrodeviceinfo

import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import com.margelo.nitro.core.RuntimeResources
import com.margelo.nitroui.runtime.NitroActivity
import com.margelo.nitroui.runtime.NitroActivityInitializer
import java.lang.ref.WeakReference

/** The only place that reads the host's contexts. NitroUI calls onCreate before JavaScript starts. */
object HostContext : NitroActivityInitializer {
    @Volatile private var context: Context? = null

    @Volatile private var activity: WeakReference<Activity>? = null

    override fun onCreate(activity: NitroActivity) {
        initialize(activity)
    }

    /** Hosts that start JavaScript outside NitroActivity call this first. */
    fun initialize(context: Context) {
        this.context = context.applicationContext
        if (context is Activity) activity = WeakReference(context)
    }

    val applicationContext: Context
        get() =
            context
                ?: throw IllegalStateException(
                    "NitroDeviceInfo has no application context. Add com.margelo.nitro.nitrodeviceinfo.HostContext " +
                        "as nitroUI.android.activityInitializer and run `nitro-ui prepare`, or call HostContext.initialize(context) " +
                        "before JavaScript starts.",
                )

    /** The activity that was created last, or null when it is gone or the host passed another context. */
    internal val currentActivity: Activity?
        get() = activity?.get()?.takeUnless { it.isDestroyed }

    /**
     * Runs [callback] when the JavaScript runtime closes. NitroUI holds the resource weakly, so the returned function
     * keeps it alive.
     */
    internal fun onRuntimeDestroy(callback: () -> Unit): () -> Unit {
        val resource = AutoCloseable { callback() }
        RuntimeResources.register(resource)
        return { onMainThread { RuntimeResources.unregister(resource) } }
    }

    /** [RuntimeResources] is not thread-safe, and a finalizer can call in from its own thread. */
    private fun onMainThread(action: () -> Unit) {
        val main = Looper.getMainLooper()
        if (Looper.myLooper() == main) action() else Handler(main).post(action)
    }
}
