/* Sổ Thu Chi - bản web/điện thoại.
 * Cùng tính năng với bản Java Swing: thêm/sửa/xóa, tìm kiếm, lọc theo loại và tháng,
 * thẻ tổng quan, biểu đồ chi theo danh mục, tự lưu, dữ liệu mẫu lần đầu.
 * Dữ liệu lưu trong localStorage của trình duyệt/ứng dụng trên từng máy. */
(function () {
  'use strict';

  var KHOA = 'sothuchi.v1';
  var DANH_MUC = {
    Thu: ['Lương', 'Thưởng', 'Làm thêm', 'Được cho', 'Bán đồ', 'Khác'],
    Chi: ['Ăn uống', 'Đi lại', 'Học tập', 'Nhà ở', 'Mua sắm', 'Giải trí', 'Khác']
  };
  var MAU_COT = ['#D9774B', '#E9B949', '#5B8C5A', '#3F7D8C', '#B5838D', '#8D7B68', '#9AAB89'];
  var MAU_THONG_BAO = { xanh: '#5B8C5A', lam: '#3F7D8C', cam: '#D9774B', loi: '#C4633A' };
  var TEN_THU = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
  var TIEN_TOI_DA = 999999999999;

  var duLieu = { idTiep: 1, ds: [] };
  var idChon = null;
  var loaiForm = 'Chi';
  var dienThoai = window.matchMedia('(max-width: 759px)');
  var itChuyenDong = window.matchMedia('(prefers-reduced-motion: reduce)');

  function $(id) { return document.getElementById(id); }

  // ===== Định dạng =====
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); }
  function hienNgay(s) { return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }
  function hienThang(ym) { return 'Tháng ' + ym.slice(5, 7) + '/' + ym.slice(0, 4); }
  function nhom(n) { return String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function tien(n) { return (n < 0 ? '-' : '') + nhom(n) + ' đ'; }
  function tienCoDau(n) { return (n >= 0 ? '+' : '') + tien(n); }
  function anhHuong(gd) { return gd.loai === 'Thu' ? gd.soTien : -gd.soTien; }
  function boDau(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  }

  function loiO(o, thongDiep) { var e = new Error(thongDiep); e.o = o; return e; }

  /** Đọc "50000", "50.000", "50,000 đ" (giống DinhDang.docTien). */
  function docTien(chuoi) {
    var so = String(chuoi).replace(/[.,\sđĐ]/g, '');
    if (!so) { throw loiO('soTien', 'Hãy nhập số tiền.'); }
    if (!/^\d+$/.test(so)) { throw loiO('soTien', 'Số tiền chỉ được gồm chữ số, ví dụ 50000 hoặc 50.000'); }
    var giaTri = Number(so);
    if (giaTri <= 0) { throw loiO('soTien', 'Số tiền phải lớn hơn 0.'); }
    if (giaTri > TIEN_TOI_DA) { throw loiO('soTien', 'Số tiền quá lớn.'); }
    return giaTri;
  }

  /** Nhận ngày từ ô chọn ngày (yyyy-mm-dd) hoặc gõ tay dd/mm/yyyy. */
  function docNgay(chuoi) {
    var s = String(chuoi).trim();
    var nam, thang, ngay, m;
    if (!s) { throw loiO('ngay', 'Ngày không được để trống.'); }
    if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) {
      nam = +m[1]; thang = +m[2]; ngay = +m[3];
    } else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
      nam = +m[3]; thang = +m[2]; ngay = +m[1];
    } else {
      throw loiO('ngay', 'Ngày phải có dạng ngày/tháng/năm, ví dụ 18/11/2026');
    }
    var d = new Date(nam, thang - 1, ngay);
    if (d.getFullYear() !== nam || d.getMonth() !== thang - 1 || d.getDate() !== ngay) {
      throw loiO('ngay', 'Ngày phải có dạng ngày/tháng/năm, ví dụ 18/11/2026');
    }
    return iso(d);
  }

  // ===== Lưu trữ =====
  function hopLe(gd) {
    return gd && (gd.loai === 'Thu' || gd.loai === 'Chi') &&
      typeof gd.id === 'number' && gd.id > 0 &&
      typeof gd.ngay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(gd.ngay) &&
      typeof gd.soTien === 'number' && gd.soTien > 0 && gd.soTien <= TIEN_TOI_DA &&
      typeof gd.danhMuc === 'string' && typeof gd.moTa === 'string';
  }

  function docKho() {
    try {
      var chuoi = localStorage.getItem(KHOA);
      if (!chuoi) { return null; }
      var d = JSON.parse(chuoi);
      if (!d || !Array.isArray(d.ds)) { return null; }
      var ds = d.ds.filter(hopLe);   // bỏ qua bản ghi hỏng, giống bản Java bỏ qua dòng lỗi
      var idLonNhat = ds.reduce(function (m, g) { return Math.max(m, g.id); }, 0);
      return { idTiep: Math.max(Number(d.idTiep) || 1, idLonNhat + 1), ds: ds };
    } catch (e) {
      return null;
    }
  }

  function luuKho() {
    try {
      localStorage.setItem(KHOA, JSON.stringify(duLieu));
      return true;
    } catch (e) {
      baoLoi('Không lưu được dữ liệu trên máy này.');
      return false;
    }
  }

  // ===== Nghiệp vụ (giống QuanLyThuChi.java) =====
  function themGD(loai, ngay, soTien, danhMuc, moTa) {
    var gd = { id: duLieu.idTiep++, loai: loai, ngay: ngay, soTien: soTien, danhMuc: danhMuc, moTa: moTa };
    duLieu.ds.push(gd);
    return gd;
  }

  function timGD(id) {
    for (var i = 0; i < duLieu.ds.length; i++) {
      if (duLieu.ds[i].id === id) { return duLieu.ds[i]; }
    }
    return null;
  }

  function loc(tuKhoa, loai, thang) {
    var tk = (tuKhoa || '').trim().toLowerCase();
    var tkKhongDau = boDau(tk);
    return duLieu.ds.filter(function (gd) {
      if (loai && gd.loai !== loai) { return false; }
      if (thang && gd.ngay.slice(0, 7) !== thang) { return false; }
      if (!tk) { return true; }
      var chu = (gd.moTa + ' ' + gd.danhMuc).toLowerCase();
      return chu.indexOf(tk) >= 0 || boDau(chu).indexOf(tkKhongDau) >= 0;
    }).sort(function (a, b) {
      // Ngày mới trước, cùng ngày thì id lớn trước
      if (a.ngay !== b.ngay) { return a.ngay < b.ngay ? 1 : -1; }
      return b.id - a.id;
    });
  }

  function cacThang() {
    var co = {};
    duLieu.ds.forEach(function (gd) { co[gd.ngay.slice(0, 7)] = true; });
    return Object.keys(co).sort().reverse();
  }

  function chiTheoDanhMuc(ds) {
    var tong = {};
    ds.forEach(function (gd) {
      if (gd.loai === 'Chi') { tong[gd.danhMuc] = (tong[gd.danhMuc] || 0) + gd.soTien; }
    });
    return Object.keys(tong).map(function (k) { return [k, tong[k]]; })
      .sort(function (a, b) { return b[1] - a[1]; });
  }

  /** Lần chạy đầu: 12 giao dịch mẫu, giống taoDuLieuMau() của bản Java. */
  function taoDuLieuMau() {
    var nay = new Date();
    var dau = new Date(nay.getFullYear(), nay.getMonth(), 1);
    var truoc = new Date(nay.getFullYear(), nay.getMonth() - 1, 1);
    function cong(d, n) { return iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); }
    duLieu = { idTiep: 1, ds: [] };
    [
      ['Thu', cong(truoc, 1), 4500000, 'Làm thêm', 'Lương part-time tháng trước'],
      ['Chi', cong(truoc, 2), 1800000, 'Nhà ở', 'Tiền phòng trọ'],
      ['Chi', cong(truoc, 9), 650000, 'Ăn uống', 'Đi chợ cả tuần'],
      ['Chi', cong(truoc, 15), 350000, 'Học tập', 'Mua giáo trình Java'],
      ['Thu', cong(dau, 0), 3000000, 'Được cho', 'Bố mẹ gửi'],
      ['Thu', cong(dau, 4), 4500000, 'Làm thêm', 'Lương part-time'],
      ['Chi', cong(dau, 1), 1800000, 'Nhà ở', 'Tiền phòng trọ'],
      ['Chi', cong(dau, 2), 120000, 'Đi lại', 'Đổ xăng'],
      ['Chi', cong(dau, 3), 45000, 'Ăn uống', 'Cơm trưa'],
      ['Chi', cong(dau, 6), 500000, 'Ăn uống', 'Đi chợ cả tuần'],
      ['Chi', cong(dau, 8), 250000, 'Giải trí', 'Xem phim với bạn'],
      ['Chi', cong(dau, 10), 390000, 'Mua sắm', 'Áo thun']
    ].forEach(function (m) { themGD(m[0], m[1], m[2], m[3], m[4]); });
  }

  // ===== Form =====
  function datLoai(loai, danhMuc) {
    loaiForm = loai;
    document.querySelectorAll('.chon').forEach(function (b) {
      b.setAttribute('aria-checked', String(b.dataset.loai === loai));
    });
    var chon = $('danhMuc');
    chon.textContent = '';
    DANH_MUC[loai].forEach(function (ten) {
      var o = document.createElement('option');
      o.value = ten;
      o.textContent = ten;
      chon.appendChild(o);
    });
    if (danhMuc) {
      if (DANH_MUC[loai].indexOf(danhMuc) < 0) {   // danh mục lạ trong dữ liệu cũ vẫn hiện được
        var la = document.createElement('option');
        la.value = danhMuc;
        la.textContent = danhMuc;
        chon.appendChild(la);
      }
      chon.value = danhMuc;
    }
  }

  function layForm() {
    var ngay = docNgay($('ngay').value);
    var soTien = docTien($('soTien').value);
    var danhMuc = $('danhMuc').value;
    if (!danhMuc) { throw loiO('danhMuc', 'Hãy chọn danh mục.'); }
    return { loai: loaiForm, ngay: ngay, soTien: soTien, danhMuc: danhMuc, moTa: $('moTa').value.trim() };
  }

  function xoaDanhDauLoi() {
    ['ngay', 'soTien', 'danhMuc'].forEach(function (id) { $(id).removeAttribute('aria-invalid'); });
  }

  function lamMoiForm() {
    idChon = null;
    $('ngay').value = iso(new Date());
    $('soTien').value = '';
    $('moTa').value = '';
    $('danhMuc').selectedIndex = 0;
    xoaDanhDauLoi();
    capNhatCheDo();
    danhDauDong();
  }

  function capNhatCheDo() {
    var dangSua = idChon !== null;
    document.body.classList.toggle('sua', dangSua);
    $('formTieuDe').textContent = dangSua ? 'Sửa giao dịch #' + idChon : 'Thêm giao dịch';
    $('btnCapNhat').setAttribute('aria-disabled', String(!dangSua));
    $('btnXoa').setAttribute('aria-disabled', String(!dangSua));
  }

  function chonGD(id) {
    var gd = timGD(id);
    if (!gd) { return; }
    idChon = id;
    datLoai(gd.loai, gd.danhMuc);
    $('ngay').value = gd.ngay;
    $('soTien').value = nhom(gd.soTien);
    $('moTa').value = gd.moTa;
    xoaDanhDauLoi();
    capNhatCheDo();
    danhDauDong();
    moSheet();
  }

  function danhDauDong() {
    document.querySelectorAll('#ds .dong').forEach(function (li) {
      li.classList.toggle('chon-dong', Number(li.dataset.id) === idChon);
    });
  }

  function them() {
    try {
      var f = layForm();
      var moi = themGD(f.loai, f.ngay, f.soTien, f.danhMuc, f.moTa);
      if (!luuKho()) { duLieu.ds.pop(); duLieu.idTiep--; return; }
      lamMoiForm();
      dongSheet();
      lamMoiGiaoDien();
      thongBao('Đã thêm giao dịch #' + moi.id, 'xanh');
    } catch (e) {
      baoLoi(e.message, e.o);
    }
  }

  function capNhat() {
    if (idChon === null) { baoLoi('Hãy chọn 1 dòng trong bảng trước khi cập nhật.'); return; }
    var gd = timGD(idChon);
    if (!gd) { lamMoiForm(); return; }
    try {
      var f = layForm();
      var cu = JSON.stringify(gd);
      gd.loai = f.loai; gd.ngay = f.ngay; gd.soTien = f.soTien; gd.danhMuc = f.danhMuc; gd.moTa = f.moTa;
      if (!luuKho()) { Object.assign(gd, JSON.parse(cu)); return; }
      var id = gd.id;
      if (dienThoai.matches) { lamMoiForm(); dongSheet(); }
      lamMoiGiaoDien();
      thongBao('Đã cập nhật giao dịch #' + id, 'lam');
    } catch (e) {
      baoLoi(e.message, e.o);
    }
  }

  function xoa() {
    if (idChon === null) { baoLoi('Hãy chọn 1 dòng trong bảng để xóa.'); return; }
    var id = idChon;
    hoiXacNhan('Bạn chắc chắn muốn xóa giao dịch #' + id + '?').then(function (dongY) {
      if (!dongY) { return; }
      var truoc = duLieu.ds.slice();
      duLieu.ds = duLieu.ds.filter(function (g) { return g.id !== id; });
      if (!luuKho()) { duLieu.ds = truoc; return; }
      lamMoiForm();
      dongSheet();
      lamMoiGiaoDien();
      thongBao('Đã xóa giao dịch #' + id, 'cam');
    });
  }

  // ===== Hiển thị =====
  function lamMoiGiaoDien() {
    napThang();
    var loai = $('locLoai').value || null;
    var thang = $('locThang').value || null;
    var ds = loc($('timKiem').value, loai, thang);
    var khoang = thang ? hienThang(thang) : 'Tất cả thời gian';

    veDanhSach(ds);
    veThe(ds, khoang);
    veBieuDo(ds, khoang);
    $('soLuong').textContent = ds.length + ' giao dịch';
    $('dangXem').textContent = 'Đang xem: ' + khoang;
  }

  function napThang() {
    var chon = $('locThang');
    var dangChon = chon.value;
    var ds = cacThang();
    chon.textContent = '';
    var tatCa = document.createElement('option');
    tatCa.value = '';
    tatCa.textContent = 'Tất cả tháng';
    chon.appendChild(tatCa);
    ds.forEach(function (ym) {
      var o = document.createElement('option');
      o.value = ym;
      o.textContent = hienThang(ym);
      chon.appendChild(o);
    });
    chon.value = ds.indexOf(dangChon) >= 0 ? dangChon : '';
  }

  function o(lop, chu) {
    var s = document.createElement('span');
    s.className = lop;
    s.textContent = chu;
    return s;
  }

  function veDanhSach(ds) {
    var ul = $('ds');
    var manh = document.createDocumentFragment();
    ds.forEach(function (gd) {
      var laThu = gd.loai === 'Thu';
      var li = document.createElement('li');
      li.className = 'dong' + (gd.id === idChon ? ' chon-dong' : '');
      li.dataset.id = gd.id;
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', gd.loai + ' ' + tien(gd.soTien) + ', ' + gd.danhMuc +
        (gd.moTa ? ', ' + gd.moTa : '') + ', ngày ' + hienNgay(gd.ngay) + '. Bấm để sửa');
      li.appendChild(o('c-ma', String(gd.id)));
      li.appendChild(o('c-ngay', hienNgay(gd.ngay)));
      var loai = o('c-loai', '');
      loai.appendChild(o('chip ' + (laThu ? 'thu' : 'chi'), gd.loai));
      li.appendChild(loai);
      li.appendChild(o('c-dm', gd.danhMuc));
      li.appendChild(o('c-mt', gd.moTa || '—'));
      li.appendChild(o('c-tien ' + (laThu ? 'thu' : 'chi'), tienCoDau(anhHuong(gd))));
      manh.appendChild(li);
    });
    ul.textContent = '';
    ul.appendChild(manh);
    $('trongDS').hidden = ds.length > 0;
  }

  function veThe(ds, khoang) {
    var thu = 0, chi = 0;
    ds.forEach(function (gd) { if (gd.loai === 'Thu') { thu += gd.soTien; } else { chi += gd.soTien; } });
    var soDu = thu - chi;
    datSo($('tongThu'), thu);
    datSo($('tongChi'), chi);
    datSo($('soDu'), soDu);
    $('theDu').classList.toggle('am', soDu < 0);
    $('ghiThu').textContent = khoang;
    $('ghiChi').textContent = khoang;
    $('ghiDu').textContent = soDu < 0 ? 'Đang tiêu nhiều hơn thu đó!' : 'Thu trừ chi';
  }

  /** Số chạy từ giá trị cũ tới giá trị mới. */
  function datSo(el, giaTri) {
    var cu = Number(el.dataset.v || 0);
    el.dataset.v = giaTri;
    if (el._khung) { cancelAnimationFrame(el._khung); }
    if (itChuyenDong.matches || document.hidden || cu === giaTri) { el.textContent = tien(giaTri); return; }
    var batDau = null;
    function buoc(t) {
      if (batDau === null) { batDau = t; }
      var p = Math.min(1, (t - batDau) / 480);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = tien(Math.round(cu + (giaTri - cu) * e));
      if (p < 1) { el._khung = requestAnimationFrame(buoc); }
    }
    el._khung = requestAnimationFrame(buoc);
  }

  function veBieuDo(ds, khoang) {
    var duLieuBD = chiTheoDanhMuc(ds);
    var hop = $('bieuDo');
    var tongKhung = $('bdTong');
    $('bdPhu').textContent = 'Chi tiêu theo danh mục · ' + khoang;
    hop.textContent = '';
    tongKhung.textContent = '';
    if (!duLieuBD.length) {
      var p = document.createElement('p');
      p.className = 'trong';
      p.textContent = 'Chưa có khoản chi nào trong khoảng thời gian này.';
      hop.appendChild(p);
      tongKhung.hidden = true;
      return;
    }
    var lonNhat = duLieuBD[0][1];
    var tong = duLieuBD.reduce(function (s, x) { return s + x[1]; }, 0);
    duLieuBD.forEach(function (x, i) {
      var dong = document.createElement('div');
      dong.className = 'bd-dong';
      dong.appendChild(o('bd-ten', x[0]));
      var ray = o('bd-ray', '');
      var cot = o('bd-cot', '');
      cot.style.background = MAU_COT[i % MAU_COT.length];
      cot.dataset.w = Math.max(2, x[1] * 100 / lonNhat).toFixed(2);
      ray.appendChild(cot);
      dong.appendChild(ray);
      dong.appendChild(o('bd-so', tien(x[1])));
      dong.appendChild(o('bd-pt', Math.round(x[1] * 100 / tong) + '%'));
      hop.appendChild(dong);
    });
    tongKhung.hidden = false;
    var b = document.createElement('b');
    b.textContent = 'Tổng chi: ' + tien(tong);
    var s = document.createElement('span');
    s.textContent = 'Bạn chi nhiều nhất cho "' + duLieuBD[0][0] + '", chiếm ' +
      Math.round(duLieuBD[0][1] * 100 / tong) + '% tổng chi.';
    tongKhung.appendChild(b);
    tongKhung.appendChild(s);
    chayHieuUngBieuDo();
  }

  /** Cột mọc dần, giống BieuDoPanel.chayHieuUng(). */
  function chayHieuUngBieuDo() {
    var cot = document.querySelectorAll('.bd-cot');
    if (document.hidden || itChuyenDong.matches) {
      cot.forEach(function (c) { c.style.width = c.dataset.w + '%'; });
      return;
    }
    cot.forEach(function (c) { c.style.transition = 'none'; c.style.width = '0'; });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        cot.forEach(function (c) { c.style.transition = ''; c.style.width = c.dataset.w + '%'; });
      });
    });
  }

  function chonTab(thongKe) {
    $('tabDS').setAttribute('aria-selected', String(!thongKe));
    $('tabTK').setAttribute('aria-selected', String(thongKe));
    $('trangDS').hidden = thongKe;
    $('trangTK').hidden = !thongKe;
    if (thongKe) { chayHieuUngBieuDo(); }
  }

  function capNhatLoiChao() {
    var d = new Date();
    var g = d.getHours();
    var chao = g >= 5 && g < 11 ? 'Chào buổi sáng!' :
      g >= 11 && g < 14 ? 'Chào buổi trưa!' :
        g >= 14 && g < 18 ? 'Chào buổi chiều!' : 'Chào buổi tối!';
    $('loiChao').textContent = chao + ' Hôm nay là ' + TEN_THU[d.getDay()] + ', ' + hienNgay(iso(d)) + '.';
  }

  // ===== Thông báo, hộp thoại, bảng trượt =====
  var henGioThongBao = null;
  function thongBao(chu, mau) {
    var tb = $('thongBao');
    tb.textContent = chu;
    tb.style.background = MAU_THONG_BAO[mau] || MAU_THONG_BAO.xanh;
    tb.classList.add('hien');
    clearTimeout(henGioThongBao);
    henGioThongBao = setTimeout(function () { tb.classList.remove('hien'); }, mau === 'loi' ? 3200 : 1800);
  }

  function baoLoi(chu, o) {
    thongBao(chu, 'loi');
    if (o && $(o)) {
      $(o).setAttribute('aria-invalid', 'true');
      $(o).focus();
    }
  }

  var traLoiHopThoai = null;
  function hoiXacNhan(noiDung) {
    $('htNoiDung').textContent = noiDung;
    $('hopThoai').hidden = false;
    $('htKhong').focus();
    return new Promise(function (resolve) { traLoiHopThoai = resolve; });
  }
  function dongHopThoai(dongY) {
    if ($('hopThoai').hidden) { return; }
    $('hopThoai').hidden = true;
    if (traLoiHopThoai) { var f = traLoiHopThoai; traLoiHopThoai = null; f(dongY); }
  }

  function sheetDangMo() { return document.body.classList.contains('sheet-mo'); }

  function moSheet() {
    if (!dienThoai.matches || sheetDangMo()) { return; }
    document.body.classList.add('sheet-mo');
    $('manMo').hidden = false;
    // Nút Quay lại của Android sẽ đóng bảng trượt thay vì thoát app
    try { history.pushState({ sheet: true }, ''); } catch (e) { /* bỏ qua */ }
  }

  function dongSheet(tuNutQuayLai) {
    if (!sheetDangMo()) { return; }
    document.body.classList.remove('sheet-mo');
    $('manMo').hidden = true;
    if (!tuNutQuayLai && history.state && history.state.sheet) { history.back(); }
  }

  // ===== Sự kiện =====
  function ganSuKien() {
    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (dienThoai.matches && idChon !== null) { capNhat(); } else { them(); }
    });
    $('btnCapNhat').addEventListener('click', capNhat);
    $('btnXoa').addEventListener('click', xoa);
    $('btnLamMoi').addEventListener('click', lamMoiForm);
    $('btnDong').addEventListener('click', function () { dongSheet(); lamMoiForm(); });
    $('manMo').addEventListener('click', function () { dongSheet(); lamMoiForm(); });
    $('fab').addEventListener('click', function () {
      lamMoiForm();
      moSheet();
      setTimeout(function () { $('soTien').focus(); }, 320);
    });

    document.querySelectorAll('.chon').forEach(function (b) {
      b.addEventListener('click', function () { datLoai(b.dataset.loai); });
    });

    // Gõ số tiền thì tự thêm dấu chấm ngăn cách hàng nghìn
    $('soTien').addEventListener('input', function (e) {
      var so = e.target.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);
      e.target.value = so ? nhom(Number(so)) : '';
    });
    ['ngay', 'soTien', 'danhMuc'].forEach(function (id) {
      $(id).addEventListener('input', function () { $(id).removeAttribute('aria-invalid'); });
    });

    $('ds').addEventListener('click', function (e) {
      var li = e.target.closest('.dong');
      if (li) { chonGD(Number(li.dataset.id)); }
    });
    $('ds').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') { return; }
      var li = e.target.closest('.dong');
      if (li) { e.preventDefault(); chonGD(Number(li.dataset.id)); }
    });

    $('tabDS').addEventListener('click', function () { chonTab(false); });
    $('tabTK').addEventListener('click', function () { chonTab(true); });
    document.querySelector('.tab').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var tk = $('tabDS').getAttribute('aria-selected') === 'true';
        chonTab(tk);
        (tk ? $('tabTK') : $('tabDS')).focus();
      }
    });

    $('timKiem').addEventListener('input', lamMoiGiaoDien);
    $('locLoai').addEventListener('change', lamMoiGiaoDien);
    $('locThang').addEventListener('change', lamMoiGiaoDien);

    $('htCo').addEventListener('click', function () { dongHopThoai(true); });
    $('htKhong').addEventListener('click', function () { dongHopThoai(false); });
    $('hopThoai').addEventListener('click', function (e) { if (e.target === $('hopThoai')) { dongHopThoai(false); } });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') { return; }
      if (!$('hopThoai').hidden) { dongHopThoai(false); } else if (sheetDangMo()) { dongSheet(); lamMoiForm(); }
    });

    window.addEventListener('popstate', function () {
      if (sheetDangMo()) { dongSheet(true); lamMoiForm(); }
    });

    var doiKhoManHinh = function () { if (!dienThoai.matches && sheetDangMo()) { dongSheet(); } };
    if (dienThoai.addEventListener) { dienThoai.addEventListener('change', doiKhoManHinh); }
    else if (dienThoai.addListener) { dienThoai.addListener(doiKhoManHinh); }

    // Mở ở 2 tab trình duyệt thì tab kia tự cập nhật
    window.addEventListener('storage', function (e) {
      if (e.key !== KHOA) { return; }
      var d = docKho();
      if (d) { duLieu = d; }
      if (idChon !== null && !timGD(idChon)) { lamMoiForm(); }
      lamMoiGiaoDien();
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) { capNhatLoiChao(); }
    });
  }

  // App Android: nút Quay lại đóng hộp thoại hoặc bảng trượt trước, không còn gì mở thì thoát app
  function ganNutQuayLaiAndroid() {
    var cap = window.Capacitor;
    var app = cap && cap.Plugins && cap.Plugins.App;
    if (!app || !app.addListener) { return; }
    app.addListener('backButton', function () {
      if (!$('hopThoai').hidden) { dongHopThoai(false); }
      else if (sheetDangMo()) { dongSheet(); lamMoiForm(); }
      else { app.exitApp(); }
    });
  }

  function dangKyChayOffline() {
    if (!('serviceWorker' in navigator) || window.Capacitor) { return; }
    var h = location.hostname;
    if (location.protocol !== 'https:' && h !== 'localhost' && h !== '127.0.0.1') { return; }
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* chạy online vẫn được */ });
    });
  }

  // ===== Khởi động =====
  function khoiDong() {
    var d = docKho();
    if (d) {
      duLieu = d;
    } else {
      taoDuLieuMau();   // lần đầu chạy: tạo dữ liệu mẫu
      luuKho();
    }
    capNhatLoiChao();
    datLoai('Chi');
    lamMoiForm();
    ganSuKien();
    lamMoiGiaoDien();
    ganNutQuayLaiAndroid();
    dangKyChayOffline();
  }

  khoiDong();
})();
