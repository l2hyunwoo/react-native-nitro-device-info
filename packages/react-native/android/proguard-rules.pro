-keep class com.margelo.nitro.nitrodeviceinfo.** { *; }
# play-services-base is compileOnly. Without it in the app, getHasGms() returns false.
-dontwarn com.google.android.gms.common.GoogleApiAvailability
# Absent when the app sets NitroDeviceInfo_enableInstallReferrer=false.
-dontwarn com.android.installreferrer.**
