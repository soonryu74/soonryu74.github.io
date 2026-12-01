#!/usr/bin/env bash
# 오늘의 말씀 위젯 앱 빌드 (Gradle 없이 SDK 도구만 쓴다)
#   ANDROID_HOME=<sdk> KEYSTORE=<파일> KS_PASS=<암호> ./build.sh <버전코드> <버전이름> <결과.apk>
# 필요: platforms;android-34, build-tools;34.0.0, JDK
set -euo pipefail
cd "$(dirname "$0")"
VC="${1:?버전코드}"; VN="${2:?버전이름}"; OUT="${3:?결과 경로}"
BT="$ANDROID_HOME/build-tools/34.0.0"; JAR="$ANDROID_HOME/platforms/android-34/android.jar"
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
"$BT/aapt2" compile --dir res -o "$W/res.zip"
"$BT/aapt2" link -o "$W/base.apk" -I "$JAR" --manifest AndroidManifest.xml -A assets --java "$W/gen" \
  --min-sdk-version 26 --target-sdk-version 34 --version-code "$VC" --version-name "$VN" "$W/res.zip"
mkdir -p "$W/classes"
javac -nowarn -source 8 -target 8 -cp "$JAR" -d "$W/classes" $(find java "$W/gen" -name '*.java') 2>&1 | grep -v "bootstrap class path\|^1 warning\|source value 8\|target value 8\|To suppress" || true
"$BT/d8" --lib "$JAR" --min-api 26 --output "$W" $(find "$W/classes" -name '*.class')
(cd "$W" && zip -q -j base.apk classes.dex)
"$BT/zipalign" -f -p 4 "$W/base.apk" "$W/aligned.apk"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "pass:$KS_PASS" --out "$OUT" "$W/aligned.apk"
"$BT/apksigner" verify --print-certs "$OUT" | head -2
