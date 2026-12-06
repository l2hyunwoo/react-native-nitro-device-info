package com.margelo.nitro.nitrodeviceinfo

import android.content.Context
import com.margelo.nitro.NitroModules

/** The only place that reads the host's application context. */
internal object HostContext {
    val applicationContext: Context
        get() =
            NitroModules.applicationContext
                ?: throw RuntimeException("React context not available")
}
