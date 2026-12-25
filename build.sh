#!/bin/bash
set -eu
: "${TOOLS:=$ANDROID_HOME/build-tools/34.0.0}"
: "${PLATFORM:=$ANDROID_HOME/platforms/android-34/android.jar}"
export PATH="$TOOLS:$PATH"
mkdir -p build
out=$(mktemp -d build/work.XXXXXX)
aapt package -f -M AndroidManifest.xml -A assets -S res -I "$PLATFORM" -F "$out/raw.apk"
if [ -n "${ECJ:-}" ]; then
  java -jar "$ECJ" -1.8 -proc:none -classpath "$PLATFORM" -d "$out" Main.java
else
  javac -source 8 -target 8 -classpath "$PLATFORM" -d "$out" Main.java
fi
d8 --min-api 26 --lib "$PLATFORM" --output "$out" "$out"/com/thelifemodder/bottomline/*.class
zip -qj "$out/raw.apk" "$out/classes.dex"
zipalign 4 "$out/raw.apk" "$out/aligned.apk"
if [ ! -f build/dev.jks ]; then
  keytool -genkeypair -keystore build/dev.jks -storepass android -alias dev -keyalg RSA -validity 10000 -dname CN=BottomlineDev
fi
apk=build/Bottomline-v-0.1.0-devonly.apk
apksigner sign --ks build/dev.jks --ks-pass pass:android --out "$apk" "$out/aligned.apk"
apksigner verify --verbose "$apk"
