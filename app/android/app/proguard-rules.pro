# Google Mobile Ads uses WorkManager, which uses Room. R8 removed Room's generated database class
# (WorkDatabase_Impl), so the app crashed on start with "Failed to create an instance of
# androidx.work.impl.WorkDatabase". Keep Room databases and WorkManager's internals.
-keep class * extends androidx.room.RoomDatabase { *; }
-keep class androidx.work.impl.** { *; }
-keep class androidx.work.** { *; }
-keep class androidx.startup.** { *; }
-dontwarn androidx.work.**
