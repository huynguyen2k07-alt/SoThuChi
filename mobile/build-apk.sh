#!/bin/sh
# Đóng gói bản web (thư mục web/) thành app Android .apk bằng Capacitor.
# Cần: Node.js 20+, JDK 21 và Android SDK (biến ANDROID_HOME).
# Kết quả: dist/SoThuChi-<phiên bản>.apk ở thư mục gốc của dự án.
#   sh mobile/build-apk.sh                    # phiên bản 1.0.0
#   PHIEN_BAN=1.2.0 sh mobile/build-apk.sh
set -e
cd "$(dirname "$0")"
PHIEN_BAN="${PHIEN_BAN:-1.0.0}"

echo "==> Chép bản web vào mobile/www"
rm -rf www
cp -r ../web www

echo "==> Cài Capacitor"
npm ci --no-audit --no-fund

if [ ! -d android ]; then
    echo "==> Tạo project Android"
    npx cap add android
fi
echo "==> Đưa bản web vào project Android"
npx cap sync android

echo "==> Thay biểu tượng và màn hình chờ"
cp -r android-res/. android/app/src/main/res/

# Android cần versionCode tăng dần qua mỗi bản: 1.2.3 -> 10203
MA=$(echo "$PHIEN_BAN" | awk -F. '{ print $1 * 10000 + $2 * 100 + $3 }')
sed -i -e "s/versionCode [0-9][0-9]*/versionCode $MA/" \
       -e "s/versionName \"[^\"]*\"/versionName \"$PHIEN_BAN\"/" android/app/build.gradle

# Trên máy build của GitHub: ký bằng khóa cố định trong repo để bản mới cài đè được lên bản cũ
if [ "$CI" = "true" ]; then
    mkdir -p "$HOME/.android"
    cp debug.keystore "$HOME/.android/debug.keystore"
fi

echo "==> Build file .apk"
cd android
chmod +x gradlew
./gradlew --no-daemon assembleDebug
cd ..

mkdir -p ../dist
cp android/app/build/outputs/apk/debug/app-debug.apk "../dist/SoThuChi-$PHIEN_BAN.apk"
echo "Xong: dist/SoThuChi-$PHIEN_BAN.apk"
