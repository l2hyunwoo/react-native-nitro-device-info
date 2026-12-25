-keep class com.margelo.nitro.nitrodeviceinfo.** { *; }
# Absent when the app sets NitroDeviceInfo_enableInstallReferrer=false.
-dontwarn com.android.installreferrer.**
# Absent unless the app uses Google Play services; getHasGms() handles that.
-dontwarn com.google.android.gms.common.GoogleApiAvailability
