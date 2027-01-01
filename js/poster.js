// Điền dữ liệu của khách vào poster.

import { XEM_THU } from './config.js?v=12';

const $ = (id) => document.getElementById(id);
const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

// Đọc giờ Việt Nam dù máy khách đang ở múi giờ nào (Việt Nam luôn là UTC+7).
export function gioVN(iso) {
  const d = new Date(new Date(iso).getTime() + 7 * 3600e3);
  const hai = (n) => String(n).padStart(2, '0');
  return {
    gio: `${hai(d.getUTCHours())}:${hai(d.getUTCMinutes())}`,
    ngay: `${THU[d.getUTCDay()]}, ${hai(d.getUTCDate())}.${hai(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`,
  };
}

function dienDong(id, cacDong) {
  $(id).replaceChildren(...cacDong.map(([chu, lop = '']) => {
    const p = document.createElement('p');
    p.className = lop;
    p.textContent = chu;
    return p;
  }));
}

/** Thu nhỏ chữ cho vừa một dòng rộng `rong` px. Trả về cỡ chữ đã dùng. */
export function vuaMotDong(el, rong, coGoc) {
  el.style.fontSize = `${coGoc}px`;
  // Đo bằng một bản sao tạm để không phụ thuộc transform của phần tử cha
  const thu = el.cloneNode(true);
  thu.removeAttribute('id');
  thu.style.cssText += ';position:absolute;visibility:hidden;width:max-content;flex:none;white-space:nowrap';
  el.after(thu);
  const that = thu.offsetWidth;
  thu.remove();
  const co = that > rong ? Math.floor((coGoc * rong / that) * 10) / 10 : coGoc;
  el.style.fontSize = `${co}px`;
  return co;
}

export function dienPoster({ ten, suKien }) {
  $('poster-ten').textContent = ten;
  vuaMotDong($('poster-ten'), 864, 92); // 960 trừ lề và viền của bảng vàng

  const dau = gioVN(suKien.batDau);
  const cuoi = gioVN(suKien.ketThuc);
  dienDong('poster-thoi-gian', [[`${dau.gio} – ${cuoi.gio}`, 'gio'], [dau.ngay, 'dam']]);
  dienDong('poster-dia-diem', [[suKien.diaDiem.ten, 'noi'], [suKien.diaDiem.diaChi]]);
  dienDong('poster-lien-he', suKien.lienHe.length
    ? suKien.lienHe.map((n) => [`${n.ten}: ${n.soDienThoai.replaceAll(' ', '\u00a0')}`, 'dam'])
    : [['Nhập mã thiệp riêng để xem số điện thoại']]);
  dienGuiXe(suKien.guiXe.filter((n) => n.trenPoster !== false), suKien.luuYGuiXe);
}

/** Mỗi chỗ gửi xe một dòng: tên bên trái, địa chỉ bên phải. */
function dienGuiXe(cacCho, luuY) {
  const dong = cacCho.map((n) => {
    const p = document.createElement('p');
    p.className = 'cho-xe';
    const ten = document.createElement('strong');
    ten.textContent = n.ten;
    const diaChi = document.createElement('span');
    diaChi.textContent = n.diaChi;
    p.append(ten, ' ', diaChi);
    return p;
  });
  if (luuY) {
    const p = document.createElement('p');
    p.className = 'luu-y';
    p.textContent = luuY;
    dong.push(p);
  }
  $('poster-gui-xe').replaceChildren(...dong);
}

/** Có ảnh thì đặt vào ô, chưa có thì ô giữ nguyên màu nhạt (xem thử thì dùng ảnh mẫu). */
export function taiAnh() {
  document.querySelectorAll('.o-anh').forEach((o) => {
    const anh = new Image();
    anh.alt = o.dataset.moTa ?? '';
    anh.onload = () => {
      o.classList.add('co-anh');
      o.replaceChildren(anh);
    };
    anh.onerror = () => {
      anh.onerror = null;
      if (XEM_THU) anh.src = `photos/samples/${o.dataset.mau}`;
    };
    anh.src = o.dataset.anh;
  });
}
