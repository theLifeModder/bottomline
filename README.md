# Bottomline v-0.2.2-devonly

An Android 8+ calculator for comparing delivery offers. Use a current Android System WebView. Tap the numbered dash name to customize it, or leave the default. Enter 30 for half an hour or 0130 for 90 minutes, then enter pay in dollars. Tap a result to edit the name, time or pay. Open **⋮ → Instructions** to search the guide.

Test speech while parked. Device recognition may fail, produce incorrect values or use a network service. Never rely on speech as a guarantee of safe use while driving.

## Build with Gradle

Install JDK 17 and Android SDK platform 34 with Build Tools 34.0.0. Set ANDROID_HOME or supply sdk.dir in local.properties. The first build downloads Gradle 8.9, Android Gradle Plugin 8.7.3 and Kotlin 2.0.21.

```sh
./gradlew :app:assembleDebug
# app/build/outputs/apk/debug/app-debug.apk
```

Use gradlew.bat on Windows. On Termux, keep the working tree in the Termux home directory. If your SDK needs a native ARM aapt2, use the executable from your existing Termux Android toolchain. For example, if aapt2 is on PATH, run

```sh
bash gradlew -Pandroid.aapt2FromMavenOverride="$(command -v aapt2)" :app:assembleDebug
```

Upstream Linux SDK binaries may be x86-only. Termux builds require compatible host tools. The build has been checked on Linux x86-64.

## Build with the shell script

```sh
bash build.sh
# app/build/outputs/apk/shell/Bottomline-v-0.2.2-devonly.apk
```

Requires Bash, JDK 17, sed, zip, aapt, d8, zipalign and apksigner. ANDROID_HOME supplies the defaults. To override paths set TOOLS to the directory containing native Build Tools and PLATFORM to the android.jar file. The shell script packages the current Java and web assets directly. Use Gradle for future Kotlin sources or external dependencies.

The shell build creates .signing/dev.jks when absent. If present, Gradle debug builds also use that key. To share a fresh development identity across both paths run the shell build first. Otherwise Gradle uses the standard Android debug keystore. For an existing v0.1 shell build, copy build/dev.jks privately to .signing/dev.jks **before** cleaning or rebuilding. Never commit keys. Development keys are unsuitable for production. A local checkout with a new key cannot update an installed build signed by someone else. Uninstalling wipes local data.

## Project map

- settings.gradle.kts declares repositories and the app module. build.gradle.kts pins plugins.
- gradlew, gradlew.bat and gradle/wrapper bootstrap a checksum-pinned Gradle distribution.
- version.properties is the shared version source. app/build.gradle.kts sets SDK levels, the application ID and signing.
- app/src/main/AndroidManifest.xml declares the launcher, microphone and optional accessibility reader.
- app/src/main/java/com/androidbutbetter/bottomline contains the WebView host, speech lifecycle and one-shot offer reader. Kotlin is enabled for this module. New Kotlin classes can go in app/src/main/kotlin under the same package.
- app/src/main/assets contains the calculator, tools, speech parser, profiles, guide and styles. res contains the icon, strings and service configuration.
- Gradle creates app/build/generated, intermediates, outputs and temporary files when tasks require them. These and the local caches are intentionally untracked. Regenerate with ./gradlew clean :app:assembleDebug.

## Test and integration boundaries

Run node test.cjs with Playwright installed and CHROME pointing to Chromium. The browser suite simulates speech input and the mail composer. This application ID installs separately from the original builds. Their data stays with the original app. On a device, test, both orientations, split screen, microphone and accessibility permission denial, actual speech playback, returning from the mail app and Dasher preview before using any personal information.

The app requests no Internet permission. Android speech and mail providers can use the network. Screen import is opt-in, limited to the Dasher package, and requires a review step. No private driver API is used. Gas applies per calculation. Original undated rows receive the migration time.

Accounts, password history and vehicles use WebView local storage on this device. Passwords use salted PBKDF2-SHA256 verifiers. Local profiles are a convenience on a trusted device, not a security boundary. Use test data. Reset codes use the device mail composer and require the current password. There is no server, remote mailbox verification, dbapi adapter or cross-device sync.
