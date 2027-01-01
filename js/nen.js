// Nền trang: thông tin tốt nghiệp và pháo giấy.
import { XEM_THU } from './cau-hinh.js?v=10';
import { layTotNghiep } from './du-lieu.js?v=10';

const $ = (id) => document.getElementById(id);
const MAU = ['#F4CF6A', '#FFF6DC', '#C98F22', '#FFFFFF', '#1841C2', '#E9B94A'];
const giamChuyenDong = matchMedia('(prefers-reduced-motion: reduce)');

export async function dungNen() {
  raiGiay();
  const tn = await layTotNghiep();
  for (const [id, chu] of [['nganh', tn?.nganh], ['truong', tn?.truong], ['nien-khoa', tn?.nienKhoa]]) {
    const daDien = chu && !chu.includes('[CẦN ĐIỀN]');
    $(id).textContent = daDien ? chu : id === 'nien-khoa' && XEM_THU ? '20XX – 20XX' : '';
  }
  catGiay();
  new ResizeObserver(catGiay).observe(document.querySelector('.to-giay'));
  document.fonts.addEventListener('loadingdone', catGiay);
}

/** Đo từng dòng chữ rồi cắt tờ giấy và viền nét đứt ôm theo. Điện thoại không có tờ giấy nên bỏ qua. */
function catGiay() {
  const to = document.querySelector('.to-giay');
  const { offsetWidth: rong, offsetHeight: cao } = to;
  if (!rong || getComputedStyle($('mat-giay')).display === 'none') return;
  const dong = [...to.querySelectorAll('.le, .ho-ten, .nien-khoa, .nganh span')].filter((e) => e.textContent).map((e) => {
    const r = document.createRange();
    r.selectNodeContents(e);
    // Hai vạch vàng cạnh niên khóa: mỗi bên 2.2em cộng khoảng cách .7em
    const vach = e.id === 'nien-khoa' ? 2.9 * parseFloat(getComputedStyle(e).fontSize) : 0;
    // Đang chạy hiệu ứng hiện ra thì vị trí của span tính theo thẻ p, phải cộng thêm
    const tren = e.offsetTop + (e.offsetParent === to ? 0 : e.offsetParent.offsetTop);
    return { tren, duoi: tren + e.offsetHeight, nua: r.getBoundingClientRect().width / 2 + vach };
  });
  if (!dong.length) return;
  // Dòng ngắn kẹp giữa hai dòng dài thì nới ra, để giấy không bị thắt eo
  const nua = dong.map((d, i) => Math.max(d.nua, Math.min(dong[i - 1]?.nua ?? 0, dong[i + 1]?.nua ?? 0)));
  const le = innerHeight * 0.02;
  $('duong-cat').setAttribute('d', duongOm(dong, nua, rong / 2, le));
  $('vien-dut').setAttribute('d', duongOm(dong, nua, rong / 2, le + innerHeight * 0.014));
  const du = le * 3;
  $('van-giay').setAttribute('transform', `translate(${-du} ${-du}) scale(${(rong + 2 * du) / 400} ${(cao + 2 * du) / 250})`);
}

/** Đường bao quanh các dòng chữ canh giữa, chừa lề, mép hơi lệch như cắt tay. */
function duongOm(dong, nua, giua, le) {
  const LECH = [0.25, -0.3, 0.1, 0.35, -0.2, 0.3, -0.1, 0.2, -0.35, 0.15];
  // Mép ngang giữa dòng i và i + 1: dòng rộng hơn được chừa lề, dòng hẹp hơn lùi lại
  const mep = (i) => {
    if (i < 0) return dong[0].tren - 0.6 * le;
    if (i === dong.length - 1) return dong[i].duoi + 0.6 * le;
    return (dong[i].duoi + dong[i + 1].tren) / 2 + 0.6 * le * Math.sign(nua[i] - nua[i + 1]);
  };
  const canh = (ben) => dong.flatMap((_, i) => {
    const x = (k) => giua + ben * (nua[i] + le * (1 + LECH[(i * 2 + k + (ben > 0 ? 0 : 5)) % LECH.length]));
    return [[x(0), mep(i - 1)], [x(1), mep(i)]];
  });
  const diem = [...canh(1), ...canh(-1).reverse()];
  return `M${diem.map((d) => d.map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;
}

/** Vài mảnh giấy rơi chậm phía sau, bằng CSS cho nhẹ máy. */
function raiGiay() {
  if (giamChuyenDong.matches) return;
  const so = innerWidth > 760 ? 14 : 8;
  for (let i = 0; i < so; i++) {
    const e = document.createElement('i');
    e.className = 'giay-roi';
    const t = 9 + (i * 7) % 8;
    const css = { '--x': `${(i * 37 + 5) % 100}%`, '--c': `${6 + (i * 5) % 6}px`, '--d': i % 4 ? 1.9 : 1, '--bo': i % 4 ? '1px' : '50%', '--m': MAU[i % MAU.length], '--t': `${t}s`, '--tre': `${-(i * 3.7) % t}s` };
    for (const [k, v] of Object.entries(css)) e.style.setProperty(k, v);
    $('nen').append(e);
  }
}

let manh = [];
let truoc = 0;

/** Bắn pháo giấy từ hai góc dưới màn hình. */
export function banPhao() {
  if (giamChuyenDong.matches) return;
  const c = $('phao-giay');
  const W = innerWidth, H = innerHeight;
  const ti = Math.min(devicePixelRatio, 2);
  c.width = W * ti;
  c.height = H * ti;
  c.getContext('2d').scale(ti, ti);
  const moiBen = W > 760 ? 70 : 36;
  const dangChay = manh.length > 0;
  for (let i = 0; i < moiBen * 2; i++) {
    const trai = i % 2 === 0;
    const goc = (52 + Math.random() * 34) * Math.PI / 180;
    // Đủ lực để bay tới khoảng 45 đến 100% chiều cao màn hình
    const luc = Math.sqrt(2 * 900 * H) * (0.78 + Math.random() * 0.5);
    manh.push({
      x: trai ? -10 : W + 10, y: H * 0.96,
      vx: Math.cos(goc) * luc * (trai ? 1 : -1) * Math.min(1, W / H + 0.15), vy: -Math.sin(goc) * luc,
      r: 4 + Math.random() * 5, dai: 1 + Math.random() * 1.6,
      quay: Math.random() * 6, vq: (Math.random() - 0.5) * 12,
      lat: Math.random() * 6, vl: 5 + Math.random() * 9,
      ruyBang: i % 9 === 0, mau: MAU[i % MAU.length],
    });
  }
  if (!dangChay) {
    truoc = performance.now();
    requestAnimationFrame(ve);
  }
}

function ve(luc) {
  const dt = Math.min((luc - truoc) / 1000, 0.04);
  truoc = luc;
  const g = $('phao-giay').getContext('2d');
  g.clearRect(0, 0, innerWidth, innerHeight);
  for (const m of manh) {
    m.vx *= 1 - 0.9 * dt;
    m.vy = Math.min(m.vy + 900 * dt, 240 + m.r * 14); // giấy nhẹ nên rơi chậm dần đều
    m.x += (m.vx + Math.sin(m.lat) * 26) * dt;
    m.y += m.vy * dt;
    m.quay += m.vq * dt;
    m.lat += m.vl * dt;
    g.save();
    g.translate(m.x, m.y);
    g.rotate(m.quay);
    if (m.ruyBang) { // ruy băng xoắn
      g.strokeStyle = m.mau;
      g.lineWidth = 3;
      g.beginPath();
      for (let k = 0; k <= 16; k++) g.lineTo(Math.sin(k * 0.9 + m.lat) * 6, k * 3 - 24);
      g.stroke();
    } else {
      g.scale(1, Math.cos(m.lat));
      g.fillStyle = m.mau;
      g.fillRect(-m.r, -m.r * m.dai / 2, m.r * 2, m.r * m.dai);
    }
    g.restore();
  }
  manh = manh.filter((m) => m.y < innerHeight + 40 || m.vy < 0);
  if (manh.length) requestAnimationFrame(ve);
  else g.clearRect(0, 0, innerWidth, innerHeight);
}
