package com.margelo.nitro.nitrodeviceinfo

import android.app.Activity
import android.content.Context
import com.margelo.nitro.NitroModules

/** The only place that reads the host's contexts. */
internal object HostContext {
    val applicationContext: Context
        get() =
            NitroModules.applicationContext
                ?: throw RuntimeException("React context not available")

    val currentActivity: Activity?
        get() = NitroModules.applicationContext?.currentActivity
}
