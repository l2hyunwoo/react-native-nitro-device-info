package com.margelo.nitro.nitrodeviceinfo

import android.app.Activity
import android.content.Context
import com.facebook.react.ReactApplication
import com.margelo.nitro.NitroModules

/** The only place that reads the host's contexts. */
internal object HostContext {
    val applicationContext: Context
        get() =
            NitroModules.applicationContext
                ?: throw RuntimeException("React context not available")

    val currentActivity: Activity?
        get() = NitroModules.applicationContext?.currentActivity

    /**
     * Calls [callback] before a reload destroys the JS runtime, until the returned function is called.
     *
     * ReactHost outlives a reload and is the only object that announces it. Without one, for
     * example in an app that is not a [ReactApplication], the finalizer of [DeviceInfo] cleans up.
     */
    fun onRuntimeDestroy(callback: () -> Unit): () -> Unit {
        val host = (applicationContext.applicationContext as? ReactApplication)?.reactHost ?: return {}
        host.addBeforeDestroyListener(callback)
        return { host.removeBeforeDestroyListener(callback) }
    }
}
