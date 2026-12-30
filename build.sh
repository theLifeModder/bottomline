#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
source version.properties
: "${TOOLS:=$ANDROID_HOME/build-tools/34.0.0}"
: "${PLATFORM:=$ANDROID_HOME/platforms/android-34/android.jar}"
export PATH="$TOOLS:$PATH"
src=app/src/main
dest=app/build/outputs/apk/shell
mkdir -p "$dest" app/build/intermediates .signing
out=$(mktemp -d app/build/intermediates/shell.XXXXXX)
for attr in "android:versionCode=\"$VERSION_CODE\"" "android:versionName=\"$VERSION_NAME\""; do
  grep -Fq "$attr" "$src/AndroidManifest.xml" || { echo "Update the source manifest to match version.properties ($attr)" >&2; exit 1; }
done
sed "s|<manifest |<manifest package=\"com.androidbutbetter.bottomline\" |; /<application/i\ <uses-sdk android:minSdkVersion=\"26\" android:targetSdkVersion=\"34\"/>" "$src/AndroidManifest.xml" > "$out/AndroidManifest.xml"
aapt package -f -M "$out/AndroidManifest.xml" -A "$src/assets" -S "$src/res" -I "$PLATFORM" -F "$out/raw.apk"
mkdir "$out/classes"
javac --release 8 -classpath "$PLATFORM" -d "$out/classes" "$src"/java/com/androidbutbetter/bottomline/*.java
d8 --min-api 26 --lib "$PLATFORM" --output "$out" "$out"/classes/com/androidbutbetter/bottomline/*.class
zip -qj "$out/raw.apk" "$out/classes.dex"
zipalign 4 "$out/raw.apk" "$out/aligned.apk"
key=.signing/dev.jks
if [ ! -f "$key" ]; then
  keytool -genkeypair -keystore "$key" -storepass android -alias dev -keyalg RSA -validity 10000 -dname CN=BottomlineDev
fi
apk="$dest/Bottomline-$VERSION_NAME.apk"
apksigner sign --ks "$key" --ks-pass pass:android --out "$apk" "$out/aligned.apk"
apksigner verify --verbose "$apk"
echo "$apk"
