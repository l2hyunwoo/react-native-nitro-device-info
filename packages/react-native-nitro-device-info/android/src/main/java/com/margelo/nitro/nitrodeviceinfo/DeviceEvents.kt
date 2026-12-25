package com.margelo.nitro.nitrodeviceinfo

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.media.AudioDeviceCallback
import android.media.AudioDeviceInfo
import android.media.AudioManager
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import java.lang.ref.WeakReference

/** Connects a system signal and returns a function that disconnects it. */
internal typealias Observe = (context: Context, onSignal: () -> Unit) -> () -> Unit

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

    fun <T> source(
        read: DeviceInfo.() -> T,
        observe: Observe,
    ): Source<T> = Source(read, observe).also { sources.add(it) }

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
    inner class Source<T>(
        private val read: DeviceInfo.() -> T,
        private val observe: Observe,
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
                    last = runCatching { owner.get()?.read() }.onFailure { disconnect() }.getOrThrow()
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
        private fun onSignal() {
            synchronized(this@DeviceEvents) {
                if (listeners.isEmpty()) return
                val value = owner.get()?.read() ?: return
                if (value == last) return
                last = value
                listeners.values.forEach { it(value) }
            }
        }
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
