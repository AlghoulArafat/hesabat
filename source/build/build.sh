#!/bin/bash
# Build an unsigned سجل الحسابات (hesabat) APK.
#
#   cd <project root> && ./build/build.sh
#
# Output: <project root>/build/out/aligned.apk (unsigned)
#
# Toolchain: uses ./toolchain/jdk and ./toolchain/sdk when present, otherwise
#            $JAVA_HOME and $ANDROID_HOME (see docs/BUILD.md for how to fetch them).
set -e

HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$(cd "$HERE/.." && pwd)"
JAVA_HOME="${JAVA_HOME:-$BASE/toolchain/jdk}"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$BASE/toolchain/sdk}}"
BT="$SDK/build-tools/34.0.0"
AJAR="$SDK/platforms/android-34/android.jar"
APP="$BASE/app"
OUT="$HERE/out"
export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"

for f in "$JAVA_HOME/bin/javac" "$BT/d8" "$BT/aapt2" "$BT/zipalign" "$AJAR"; do
  if [ ! -e "$f" ]; then
    echo "missing toolchain file: $f" >&2
    echo "set JAVA_HOME / ANDROID_HOME, or see docs/BUILD.md to install JDK 17 + SDK 34" >&2
    exit 1
  fi
done

VNAME=$(grep -o 'android:versionName="[^"]*"' "$APP/AndroidManifest.xml" | head -1 | sed 's/.*="//;s/"//')
VCODE=$(grep -o 'android:versionCode="[^"]*"' "$APP/AndroidManifest.xml" | head -1 | sed 's/.*="//;s/"//')
echo "=== building versionName=$VNAME versionCode=$VCODE"

rm -rf "$OUT"
mkdir -p "$OUT/classes" "$OUT/dex"
cd "$APP"

echo "--- javac"
javac --release 11 -nowarn -encoding UTF-8 -cp "$AJAR" -d "$OUT/classes" $(find src -name '*.java')

echo "--- d8"
"$BT/d8" --lib "$AJAR" --release --min-api 24 --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')

echo "--- aapt2"
"$BT/aapt2" compile --dir res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$AJAR" --manifest AndroidManifest.xml -A assets \
  --min-sdk-version 24 --target-sdk-version 34 --auto-add-overlay "$OUT/res.zip"

echo "--- package"
cd "$OUT" && cp unsigned.apk app.apk && zip -q -j app.apk dex/classes.dex
"$BT/zipalign" -f -p 4 app.apk aligned.apk

echo "Unsigned aligned APK: $OUT/aligned.apk"
echo "Signing is a separate local step; signing material is not part of this public source tree."
