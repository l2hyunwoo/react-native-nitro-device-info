-keep class com.margelo.nitro.nitrodeviceinfo.** { *; }
# Google Play services is compileOnly; getHasGms() returns false when it is absent at run time.
-dontwarn com.google.android.gms.**
# Absent when the app sets NitroDeviceInfo_enableInstallReferrer=false.
-dontwarn com.android.installreferrer.**
