-keep class com.margelo.nitro.nitrodeviceinfo.** { *; }
# play-services-base is compileOnly. Without it in the app, getHasGms() returns false.
-dontwarn com.google.android.gms.common.GoogleApiAvailability
