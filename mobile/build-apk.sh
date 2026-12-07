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

# Luôn ký bằng khóa cố định mobile/debug.keystore (không dùng khóa riêng của từng máy build)
# để mọi bản APK có cùng chữ ký, bản mới cài đè lên bản cũ mà không mất dữ liệu.
if ! grep -q "sothuchi-ky-apk" android/app/build.gradle; then
    cat >> android/app/build.gradle <<'HET'

// sothuchi-ky-apk: do mobile/build-apk.sh thêm vào
android {
    signingConfigs {
        debug {
            storeFile rootProject.file('../debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
}
HET
fi

echo "==> Build file .apk"
cd android
chmod +x gradlew
./gradlew --no-daemon assembleDebug
cd ..

mkdir -p ../dist
cp android/app/build/outputs/apk/debug/app-debug.apk "../dist/SoThuChi-$PHIEN_BAN.apk"
echo "Xong: dist/SoThuChi-$PHIEN_BAN.apk"
