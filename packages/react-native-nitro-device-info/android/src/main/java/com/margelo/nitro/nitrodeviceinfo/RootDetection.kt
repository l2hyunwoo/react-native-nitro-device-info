package com.margelo.nitro.nitrodeviceinfo

import android.content.pm.PackageManager
import android.os.Build
import java.io.File

private val SU_PATHS =
    listOf(
        "/system/xbin/su",
        "/system/bin/su",
        "/sbin/su",
        "/su/bin/su",
        "/data/local/xbin/su",
        "/data/local/bin/su",
        "/data/local/su",
        "/system/sd/xbin/su",
        "/system/bin/failsafe/su",
        "/system/bin/.ext/.su",
        "/system/usr/we-need-root/su-backup",
        "/system/xbin/mu",
    )

private val MAGISK_PATHS =
    listOf(
        "/data/adb/magisk",
        "/data/adb/magisk.db",
        "/data/adb/magisk.img",
        "/cache/.disable_magisk",
        "/sbin/.magisk",
        "/sbin/.core",
        "/dev/.magisk.unblock",
    )

private val MAGISK_PACKAGES =
    listOf(
        "com.topjohnwu.magisk",
        "io.github.vvb2060.magisk",
        "com.kingroot.kinguser",
        "com.kingo.root",
        "com.noshufou.android.su",
        "eu.chainfire.supersu",
        "com.koushikdutta.superuser",
        "com.thirdparty.superuser",
        "com.yellowes.su",
    )

private val KERNELSU_PATHS =
    listOf(
        "/data/adb/ksu",
        "/data/adb/ksud",
        "/data/adb/ksu/modules",
    )

private val KERNELSU_PACKAGES =
    listOf(
        "me.weishu.kernelsu",
        "com.topjohnwu.magisk.ksu",
    )

private val APATCH_PATHS =
    listOf(
        "/data/adb/apatch",
        "/data/adb/ap",
        "/data/adb/apd",
    )

private val APATCH_PACKAGES =
    listOf(
        "me.bmax.apatch",
    )

private val BUSYBOX_PATHS =
    listOf(
        "/system/xbin/busybox",
        "/system/bin/busybox",
        "/sbin/busybox",
        "/su/bin/busybox",
        "/data/local/xbin/busybox",
    )

private val SUPERUSER_PATHS =
    listOf(
        "/system/app/Superuser.apk",
        "/system/app/SuperSU.apk",
        "/system/app/SuperSU/SuperSU.apk",
    )

internal fun checkSuBinaries(): Boolean {
    return SU_PATHS.any { path ->
        File(path).exists()
    }
}

internal fun checkMagisk(): Boolean {
    if (MAGISK_PATHS.any { File(it).exists() }) {
        return true
    }
    return isAnyPackageInstalled(MAGISK_PACKAGES)
}

internal fun checkKernelSU(): Boolean {
    if (KERNELSU_PATHS.any { File(it).exists() }) {
        return true
    }
    return isAnyPackageInstalled(KERNELSU_PACKAGES)
}

internal fun checkAPatch(): Boolean {
    if (APATCH_PATHS.any { File(it).exists() }) {
        return true
    }
    return isAnyPackageInstalled(APATCH_PACKAGES)
}

internal fun checkBusybox(): Boolean {
    return BUSYBOX_PATHS.any { File(it).exists() }
}

private fun isAnyPackageInstalled(packages: List<String>): Boolean {
    val packageManager = HostContext.applicationContext.packageManager
    return packages.any { pkg ->
        try {
            packageManager.getPackageInfo(pkg, 0)
            true
        } catch (e: PackageManager.NameNotFoundException) {
            false
        }
    }
}

internal fun checkBuildProps(): Boolean {
    val debuggable = getSystemProp("ro.debuggable") == "1"
    val notSecure = getSystemProp("ro.secure") == "0"
    val testKeys = Build.TAGS?.contains("test-keys") == true

    return debuggable || notSecure || testKeys
}

private fun getSystemProp(key: String): String? {
    var process: Process? = null
    return try {
        process = Runtime.getRuntime().exec("getprop $key")
        process.inputStream.bufferedReader().use { reader ->
            reader.readLine()
        }
    } catch (e: Exception) {
        null
    } finally {
        process?.destroy()
    }
}

internal fun checkSuperuserApps(): Boolean {
    return SUPERUSER_PATHS.any { File(it).exists() }
}
