// Album ảnh cuối trang Hành trình: hiện từng đợt, chạm vào ảnh để xem lớn.
import { layAlbum } from './du-lieu.js?v=10';
import { hienDan, tao } from './trang.js?v=10';

const $ = (id) => document.getElementById(id);
const MOI_DOT = 24;

function taoAnh([ten, rong, cao], thu) {
  const nut = tao('button', 'mot-anh');
  nut.type = 'button';
  nut.setAttribute('aria-label', `Xem lớn ảnh ${thu}`);
  const img = new Image(rong, cao);
  img.loading = 'lazy';
  img.alt = '';
  img.src = `photos/album/${ten}`;
  nut.append(img);
  nut.onclick = () => {
    $('anh-to').src = img.src;
    $('xem-anh').showModal();
  };
  return nut;
}

/** Trả về true nếu có ảnh để hiện. */
export async function dungAlbum() {
  const ds = await layAlbum();
  if (!ds.length) return false;

  // Chia ảnh vào cột đang thấp nhất, nên thêm ảnh không làm xáo trộn ảnh cũ
  const soCot = innerWidth > 1000 ? 4 : innerWidth > 640 ? 3 : 2;
  const cot = Array.from({ length: soCot }, () => ({ el: tao('div', 'cot-anh'), cao: 0 }));
  $('cac-anh').replaceChildren(...cot.map((c) => c.el));

  let da = 0;
  const them = () => {
    ds.slice(da, da + MOI_DOT).forEach((a, i) => {
      const c = cot.reduce((x, y) => (y.cao < x.cao ? y : x));
      const nut = taoAnh(a, da + i + 1);
      c.el.append(nut);
      c.cao += a[2] / a[1];
      hienDan(nut);
    });
    da += MOI_DOT;
    $('them-anh').hidden = da >= ds.length;
  };
  them();
  $('them-anh').onclick = them;
  $('dong-anh').onclick = () => $('xem-anh').close();
  $('xem-anh').onclick = (e) => e.target === $('xem-anh') && $('xem-anh').close();
  $('album').hidden = false;
  return true;
}
