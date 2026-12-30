# Bottomline v-0.3.1.0-theme-update

An Android 8+ calculator for comparing delivery offers. Use a current Android System WebView. Tap the numbered dash name to customize it, or leave the default. Type pay in dollars and time in minutes, then tap **Enter Data**. Use 30 for half an hour or 0130 for 90 minutes. Tap a result to edit the name, time or pay. Open **⋮ → Instructions** to search the guide.

Test speech while parked. Device recognition may fail, produce incorrect values or use a network service. Never rely on speech as a guarantee of safe use while driving.

## Theme update

Choose **Settings → Change theme** for Sunday Drive (Light), Midnight Diner (Dark), Victory Lap, Sunday Paper, Arcade Nights, Moonlit Pass, Peach Skies or Velvet Crown. The five classic palettes remain available. Existing choices and profile preferences use their saved keys.

The illustrated logo changes to a short wordmark once saved dashes and the entry occupy two thirds of the current app window. Double tap either logo for hands-free mode. On a long list only the saved rows scroll. Saving returns to the newest result above the entry. The colored arrow shows the success status. Saving result colors or a success limit also applies those colors to the amount.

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
# app/build/outputs/apk/shell/Bottomline-v-0.3.1.0-theme-update.apk
```

Requires Bash, JDK 17, sed, zip, aapt, d8, zipalign and apksigner. ANDROID_HOME supplies the defaults. To override paths set TOOLS to the directory containing native Build Tools and PLATFORM to the android.jar file. The shell script packages the current Java and web assets directly. Use Gradle for future Kotlin sources or external dependencies.

The shell build creates .signing/dev.jks when absent. If present, Gradle debug builds also use that key. To share a fresh development identity across both paths run the shell build first. Otherwise Gradle uses the standard Android debug keystore. For an existing v0.1 shell build, copy build/dev.jks privately to .signing/dev.jks **before** cleaning or rebuilding. Never commit keys. Development keys are unsuitable for production. A local checkout with a new key cannot update an installed build signed by someone else. Uninstalling wipes local data.

## Project map

- settings.gradle.kts declares repositories and the app module. build.gradle.kts pins plugins.
- gradlew, gradlew.bat and gradle/wrapper bootstrap a checksum-pinned Gradle distribution.
- Keep version.properties and the source manifest in sync when releasing. The shell build checks they match. app/build.gradle.kts sets SDK levels, the application ID and signing.
- app/src/main/AndroidManifest.xml declares the launcher, microphone and optional accessibility reader.
- app/src/main/java/com/androidbutbetter/bottomline contains the WebView host, speech lifecycle and one-shot offer reader. Kotlin is enabled for this module. New Kotlin classes can go in app/src/main/kotlin under the same package.
- app/src/main/assets contains the calculator, tools, speech parser, profiles, guide and styles. res contains the icon, strings and service configuration.
- artwork holds the logo masks. If the masks change, run `node artwork/masks.cjs` and commit the regenerated masks.css. Both build paths use that file offline.
- Gradle creates app/build/generated, intermediates, outputs and temporary files when tasks require them. These and the local caches are intentionally untracked. Regenerate with ./gradlew clean :app:assembleDebug.

## Test and integration boundaries

Run node test.cjs with Playwright installed and CHROME pointing to Chromium. The browser suite simulates speech input and the mail composer. This application ID installs separately from the original builds. Their data stays with the original app. On a device, test both orientations, split screen, microphone and accessibility permission denial, actual speech playback, returning from the mail app and Dasher preview before using any personal information.

The WebView blocks network requests. Native HTTPS is used for opt-in routing and Drive delivery status. Android geocoding, Maps, speech and mail providers may use the network. Screen import is opt-in, limited to the Dasher package, and requires a review step. No private driver API is used. Manual dash gas or the mileage estimate replaces just that dash's session share. Original undated rows receive the migration time.

Accounts, password history and vehicles use WebView local storage on this device. Passwords use salted PBKDF2-SHA256 verifiers. Local profiles are a convenience on a trusted device, not a security boundary. Use test data. Reset codes use the device mail composer and require the current password. There is no server, remote mailbox verification, dbapi adapter or cross-device sync.


## Maps and delivery data

Use the shared Maps.search(place), Maps.directions(stops) and Maps.distance(stops) promises in assets/maps.js. The bridge validates ordered stops and accepts no arbitrary URL. Native MapsGateway opens [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) in the app or browser. A search or directions link cannot return distance. The RouteProvider implementation uses Android Geocoder and the [OSRM driving API](https://project-osrm.org/docs/v5.24.0/api/) for small-scale development. Do not send private locations to the public demo. Use manual miles or configure private infrastructure before production. [OpenStreetMap attribution](https://www.openstreetmap.org/copyright).

To switch distance providers, implement MapsGateway.RouteProvider and choose it in the constructor. Preserve the ordered route and the response fields miles and stops. For [Google Routes](https://developers.google.com/maps/documentation/routes/compute_route_directions) use an authenticated server and keep credentials there. Request distanceMeters and divide by 1609.344. Review provider policies, attribution, storage rules and user disclosures before switching.

The business lookup uses [DoorDash Drive Get Delivery](https://developer.doordash.com/en-US/api/drive/) with the external delivery ID and a temporary JWT entered in a native dialog. No account-wide driver feed is connected. The lookup does not store tokens or derive driver compensation from order totals. Pasted [Argyle gig data](https://docs.argyle.com/api-reference/gigs) requires a supported source and authorized export. No Argyle account connection is bundled. Use test data only. All stored dash details are visible to anyone with access to Bottomline on this device.

Run node delivery-test.cjs for pricing, actual times, import and mocked routing. Run `node tablet.cjs` and `node theme-test.cjs` for theme, phone, split-window and tablet regression checks. Set SHOTS to a directory to save screenshots. Tests simulate native callbacks. Verify real network lookups and Android keyboard behavior separately.

## Voice update

The goal of this version is to make Bottomline usable without looking at the screen. Throughout the 3.x.x release cycle, the goal is to extend voice control to every action in the app. See the [open CLI decisions](docs/CLI-decisions.md) and [five proposed improvements](docs/UX-review.md) for work still under review. Use a parked vehicle and test data. This is an independent local calculator.

Double tap the bottom logo to start listening. In Settings → Hands-free mode, edit command phrases, choose automatic startup, set the silence interval and prompt volume, or disable foreground requests on navigation. These examples assume the default phrases.

| Say | Effect |
| --- | --- |
| Bottomline add dash data thirty minutes twelve dollars | Prepare both fields in the new row |
| Bottomline add dash details MPG 30 next miles driven 15 next gas price 4 end | Stage a two dollar fuel estimate |
| Bottomline add dash bonus two dollars enter | Apply an extra two dollars to this draft |
| Bottomline enter | Save the prepared offer and hear the rate |
| Bottomline navigate to settings | Open settings and request the foreground if enabled |
| Bottomline settings read menu all | Hear the settings list, then try read sub menu success limits |
| Bottomline help CLI | Browse the voice command manual |
| Bottomline help explain gas cost quick | Hear a short description of gas cost |
| Bottomline end | End the current conversation and await another command |
| Stop listening | Stop the microphone service |

Keep the app loaded during background entry. Android controls recognition availability and activity launches. The listening notification opens the prepared page if the OS blocks a foreground request. Public Android speech providers may use network services and can split or miss utterances.

### Source map for the next contributor

- Voice.java, VoiceService.java and Main.java bridge Android recognition, playback, native deadlines and app visibility. The recognizer supplies English text. Command parsing requires no remote language model.
- listening.js joins short recognition results and owns one deadline at a time. It begins interactive reply windows after playback. command.js classifies triggers, scopes early stop words and validates arguments before UI mutation.
- actions.js applies validated changes through the ordinary form and resolves pending data or bonuses. bonus.js keeps the additional increase separate from already-included peak pay. Saved gross cents include the extra once.
- voice-settings.js manages trigger assignments. navigation.js maps safe screen destinations and reads current settings. voice.js retains deliberate legacy recording and reusable numeric transcription helpers.
- help-tree.js builds the index, spoken interactions and ranked search. Each book file adds headings, comma-separated aliases, a summary and an explanation. More leading hash marks mean a deeper topic. Include each new book in index.html. Keep topic aliases unambiguous. The visual manual also includes the original guided chapters.

Run the following checks with Node and Playwright available. The first two need only Node. Set CHROME to your Chromium path if needed.

```sh
node command-test.cjs
node book-test.cjs
node voice-test.cjs
node test.cjs
node delivery-test.cjs
node tablet.cjs
node theme-test.cjs
```

The automated tests drive the app UI with simulated bridge callbacks. They do not establish microphone accuracy, Android background behavior or physical-device compatibility. See the device checklist in the CLI decisions document.
