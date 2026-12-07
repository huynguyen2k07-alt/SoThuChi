#!/bin/sh
# Cài Sổ Thu Chi thành app trên máy (Ubuntu/Linux), không cần mật khẩu sudo.
#   ./cai-dat.sh          đóng gói lại từ mã nguồn mới nhất rồi cài
#   ./cai-dat.sh go       gỡ app ra khỏi máy (giữ nguyên dữ liệu ~/.sothuchi)
# Sau khi cài: tìm "Sổ Thu Chi" trong menu ứng dụng, hoặc bấm đúp biểu tượng trên màn hình nền.
set -e
cd "$(dirname "$0")"

NOI_CAI="$HOME/.local/share/sothuchi"
MENU="$HOME/.local/share/applications/sothuchi.desktop"
MAN_HINH_NEN="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
LOI_TAT="$MAN_HINH_NEN/sothuchi.desktop"

if [ "$1" = "go" ]; then
    rm -rf "$NOI_CAI" "$MENU" "$LOI_TAT"
    update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true
    echo "Đã gỡ Sổ Thu Chi. Dữ liệu vẫn còn ở ~/.sothuchi/sothuchi.csv"
    exit 0
fi

echo "==> Đóng gói app từ mã nguồn"
./dong-goi.sh >/dev/null

echo "==> Chép app vào $NOI_CAI"
rm -rf "$NOI_CAI"
mkdir -p "$NOI_CAI"
cp -r dist/SoThuChi/. "$NOI_CAI/"
cp packaging/sothuchi.png "$NOI_CAI/sothuchi.png"

echo "==> Tạo biểu tượng trong menu ứng dụng"
mkdir -p "$(dirname "$MENU")"
cat > "$MENU" <<EOF
[Desktop Entry]
Type=Application
Name=Sổ Thu Chi
Comment=Ghi lại khoản thu, khoản chi và xem số dư
Exec="$NOI_CAI/bin/SoThuChi"
Icon=$NOI_CAI/sothuchi.png
Terminal=false
Categories=Office;Finance;
Keywords=thu chi;tien;chi tieu;so du;
StartupWMClass=sothuchi-Main
EOF
chmod +x "$MENU"
update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true

if [ -d "$MAN_HINH_NEN" ]; then
    echo "==> Tạo lối tắt trên màn hình nền"
    cp "$MENU" "$LOI_TAT"
    chmod +x "$LOI_TAT"
    # Cho phép bấm đúp để mở (Ubuntu GNOME)
    gio set "$LOI_TAT" metadata::trusted true 2>/dev/null || true
fi

echo
echo "Xong! Mở app bằng một trong các cách:"
echo "  - Bấm phím Super (Windows), gõ \"Sổ Thu Chi\""
echo "  - Bấm đúp biểu tượng Sổ Thu Chi trên màn hình nền"
