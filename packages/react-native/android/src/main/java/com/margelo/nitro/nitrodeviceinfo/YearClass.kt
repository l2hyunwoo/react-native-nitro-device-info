package com.margelo.nitro.nitrodeviceinfo

import android.app.ActivityManager
import androidx.core.content.getSystemService
import java.io.File

private const val MB = 1024L * 1024L
private const val GB = 1024L * MB
private const val MHZ_IN_KHZ = 1000

/** Year class of this device, from an algorithm extended to 2025. */
internal fun calculateYearClass(): Int =
    yearClass(getTotalMemoryBytes(), Runtime.getRuntime().availableProcessors(), ::getCpuMaxFreqKHzSafe)

/**
 * The RAM decides the year. The CPU is used when the RAM is not known ([totalRam] <= 0).
 * [maxFreqKHz] is a function because it reads one file per core, and most devices do not need it.
 */
internal fun yearClass(
    totalRam: Long,
    coreCount: Int,
    maxFreqKHz: () -> Int,
): Int {
    if (totalRam <= 0) return yearClassFromCpu(coreCount, maxFreqKHz())

    return when {
        totalRam <= 768 * MB -> if (coreCount <= 1) 2009 else 2010
        totalRam <= 1 * GB -> if (maxFreqKHz() < 1300 * MHZ_IN_KHZ) 2011 else 2012
        totalRam <= 1536 * MB -> if (maxFreqKHz() < 1800 * MHZ_IN_KHZ) 2012 else 2013
        totalRam <= 2 * GB -> 2013
        totalRam <= 3 * GB -> 2014
        totalRam <= 4 * GB -> 2015
        totalRam <= 6 * GB -> 2017
        totalRam <= 8 * GB -> 2019
        totalRam <= 12 * GB -> 2021
        totalRam <= 16 * GB -> 2023
        else -> 2025
    }
}

/** The middle of the core year and the frequency year, or the core year when the frequency is not known. */
private fun yearClassFromCpu(
    coreCount: Int,
    freqKHz: Int,
): Int {
    val coresYear = getCpuCoresYear(coreCount)
    return if (freqKHz <= 0) coresYear else (coresYear + getCpuFreqYear(freqKHz)) / 2
}

private fun getCpuMaxFreqKHzSafe(): Int {
    return runCatching {
        var maxFreq = -1
        val coreCount = Runtime.getRuntime().availableProcessors()

        for (i in 0 until coreCount) {
            val file = File("/sys/devices/system/cpu/cpu$i/cpufreq/cpuinfo_max_freq")
            if (file.exists() && file.canRead()) {
                val freq = file.readText().trim().toIntOrNull()
                if (freq != null && freq > maxFreq) {
                    maxFreq = freq
                }
            }
        }
        maxFreq
    }.getOrElse { -1 }
}

private fun getTotalMemoryBytes(): Long {
    return runCatching {
        val memInfo = ActivityManager.MemoryInfo()
        val activityManager = HostContext.applicationContext.getSystemService<ActivityManager>() as ActivityManager
        activityManager.getMemoryInfo(memInfo)
        memInfo.totalMem
    }.getOrElse { -1L }
}

private fun getCpuCoresYear(cores: Int): Int {
    return when {
        cores <= 1 -> 2008
        cores <= 3 -> 2011
        cores <= 5 -> 2012
        cores <= 7 -> 2015
        else -> 2018
    }
}

private fun getCpuFreqYear(freqKHz: Int): Int {
    return when {
        freqKHz <= 528 * MHZ_IN_KHZ -> 2008
        freqKHz <= 620 * MHZ_IN_KHZ -> 2009
        freqKHz <= 1020 * MHZ_IN_KHZ -> 2010
        freqKHz <= 1220 * MHZ_IN_KHZ -> 2011
        freqKHz <= 1520 * MHZ_IN_KHZ -> 2012
        freqKHz <= 2020 * MHZ_IN_KHZ -> 2013
        freqKHz <= 2500 * MHZ_IN_KHZ -> 2015
        freqKHz <= 3000 * MHZ_IN_KHZ -> 2018
        else -> 2021
    }
}
