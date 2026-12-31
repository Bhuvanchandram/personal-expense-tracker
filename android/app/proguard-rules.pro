# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# React Native TurboModules / Expo reflection keep rules
-keep class com.facebook.react.turbomodule.** { *; }
-keep class expo.modules.** { *; }
-keep class fr.greweb.reactnativeviewshot.** { *; }
-keep class com.reactcommunity.rndatetimepicker.** { *; }

# Add any project specific keep options here:
