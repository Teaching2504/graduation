import { XEM_THU } from './cau-hinh.js?v=11';
import { layHanhTrinh } from './du-lieu.js?v=11';
import { dungAlbum } from './album.js?v=11';
import { hienDan, tao } from './trang.js?v=11';

const $ = (id) => document.getElementById(id);
const ANH_MAU = ['05', '09', '16', '03', '01']; // tạm lấy trong album khi mốc chưa có ảnh
const daDien = (chu) => Boolean(chu) && !chu.includes('[CẦN ĐIỀN]');

function taoMoc(moc, i) {
  const li = tao('li', 'moc');
  li.innerHTML = '<svg aria-hidden="true" viewBox="-104 -104 208 208"><path d="M0 -100L24.7 -34L95.1 -30.9L39.9 13L58.8 80.9L0 42L-58.8 80.9L-39.9 13L-95.1 -30.9L-24.7 -34Z"/></svg>';

  const chu = tao('div');
  if (daDien(moc.thoiGian)) chu.append(tao('span', 'luc', moc.thoiGian));
  else if (XEM_THU) chu.append(tao('span', 'luc', 'Thời gian'));
  chu.append(tao('h2', '', moc.tieuDe));
  chu.append(daDien(moc.noiDung)
    ? tao('p', '', moc.noiDung)
    : tao('p', 'cho-dien', 'Chờ Tuyết Trinh kể: điền 2 đến 4 câu trong content/hanh-trinh.json'));
  li.append(chu);

  const cacAnh = moc.anh?.length ? moc.anh.map((a) => `photos/${a}`)
    : XEM_THU ? [`photos/album/${ANH_MAU[i % ANH_MAU.length]}.webp`] : [];
  if (cacAnh.length) {
    const hinh = tao('div', 'hinh');
    cacAnh.forEach((src, j) => {
      const khung = tao('div', 'anh-dan');
      khung.style.setProperty('--r', `${(i + j) % 2 ? 2.2 : -2.4}deg`);
      const img = new Image();
      img.loading = 'lazy';
      img.alt = `Ảnh: ${moc.tieuDe}`;
      img.src = src;
      khung.append(img);
      hinh.append(khung);
    });
    li.append(hinh);
  }
  return li;
}

/** Dựng trang. Trả về false nếu chưa có mốc hay ảnh nào để hiện. */
export async function dungHanhTrinh() {
  const [du, coAlbum] = await Promise.all([layHanhTrinh(), dungAlbum()]);
  const cacMoc = (du?.moc ?? []).filter((m) => XEM_THU || daDien(m.noiDung));
  if (!cacMoc.length) return coAlbum;
  if (daDien(du.moDau)) $('mo-dau').textContent = du.moDau;
  if (daDien(du.camOn)) $('cam-on').textContent = du.camOn;
  const ds = cacMoc.map(taoMoc);
  $('cac-moc').replaceChildren(...ds);
  ds.forEach(hienDan);
  return true;
}
