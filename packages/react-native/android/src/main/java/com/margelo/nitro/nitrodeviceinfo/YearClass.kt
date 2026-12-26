package com.margelo.nitro.nitrodeviceinfo

import android.app.ActivityManager
import androidx.core.content.getSystemService
import java.io.File

private const val MB = 1024L * 1024L
private const val GB = 1024L * MB
private const val MHZ_IN_KHZ = 1000

/** Calculate year class using extended 2025 algorithm */
internal fun calculateYearClass(): Int = yearClass(getTotalMemoryBytes(), getCpuCoreCount(), ::getCpuMaxFreqKHzSafe)

internal fun yearClass(
    totalRam: Long,
    coreCount: Int,
    maxFreqKHz: () -> Int,
): Int {
    if (totalRam <= 0) {
        return calculateYearClassFallback(totalRam, coreCount, maxFreqKHz)
    }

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

/** Fallback method using median of component years */
private fun calculateYearClassFallback(
    totalRam: Long,
    coreCount: Int,
    maxFreqKHz: () -> Int,
): Int {
    val years = mutableListOf<Int>()

    getCpuCoresYear(coreCount).takeIf { it != -1 }?.let { years.add(it) }
    getCpuFreqYear(maxFreqKHz()).takeIf { it != -1 }?.let { years.add(it) }
    getRamYear(totalRam).takeIf { it != -1 }?.let { years.add(it) }

    if (years.isEmpty()) return -1

    years.sort()
    return if (years.size % 2 == 1) {
        years[years.size / 2]
    } else {
        val baseIndex = years.size / 2 - 1
        years[baseIndex] + (years[baseIndex + 1] - years[baseIndex]) / 2
    }
}

private fun getCpuCoreCount(): Int {
    val runtimeCores = Runtime.getRuntime().availableProcessors()
    if (runtimeCores > 0) return runtimeCores

    return runCatching {
        val possibleFile = File("/sys/devices/system/cpu/possible")
        if (possibleFile.exists() && possibleFile.canRead()) {
            val content = possibleFile.readText().trim()
            if (content.matches(Regex("0-\\d+"))) {
                return content.substring(2).toInt() + 1
            }
        }
        runtimeCores.coerceAtLeast(1)
    }.getOrElse { runtimeCores.coerceAtLeast(1) }
}

private fun getCpuMaxFreqKHzSafe(): Int {
    return runCatching {
        var maxFreq = -1
        val coreCount = getCpuCoreCount()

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
        cores < 1 -> -1
        cores == 1 -> 2008
        cores <= 3 -> 2011
        cores <= 5 -> 2012
        cores <= 7 -> 2015
        else -> 2018
    }
}

private fun getCpuFreqYear(freqKHz: Int): Int {
    if (freqKHz <= 0) return -1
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

private fun getRamYear(totalRam: Long): Int {
    if (totalRam <= 0) return -1
    return when {
        totalRam <= 192 * MB -> 2008
        totalRam <= 290 * MB -> 2009
        totalRam <= 512 * MB -> 2010
        totalRam <= 1 * GB -> 2011
        totalRam <= 1536 * MB -> 2012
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
