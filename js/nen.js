// Nền trang: thông tin tốt nghiệp và pháo giấy.
import { XEM_THU } from './cau-hinh.js?v=11';
import { layTotNghiep } from './du-lieu.js?v=11';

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
  const W = innerWidth, H = innerHeight;
  const moiBen = W > 760 ? 70 : 36;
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
  batDauVe();
}

/** Vài ngôi sao bung ra từ một điểm, dùng khi chạm vào chữ. */
export function banSao(x, y, so) {
  if (giamChuyenDong.matches) return;
  for (let i = 0; i < so; i++) {
    const goc = (i / so + Math.random() * 0.08) * Math.PI * 2;
    const luc = 90 + Math.random() * 190;
    manh.push({
      x, y, vx: Math.cos(goc) * luc, vy: Math.sin(goc) * luc - 130,
      r: 5 + Math.random() * 7, quay: Math.random() * 3, vq: (Math.random() - 0.5) * 6,
      lat: 0, vl: 0, sao: true, song: 0.7 + Math.random() * 0.5, mau: ['#FFD95E', '#FFFFFF', '#FFF0B8'][i % 3],
    });
  }
  batDauVe();
}

let dangVe = false;

function batDauVe() {
  const c = $('phao-giay');
  const ti = Math.min(devicePixelRatio, 2);
  const rong = Math.round(innerWidth * ti), cao = Math.round(innerHeight * ti);
  if (c.width !== rong || c.height !== cao) {
    c.width = rong;
    c.height = cao;
    c.getContext('2d').scale(ti, ti);
  }
  if (dangVe) return;
  dangVe = true;
  truoc = performance.now();
  requestAnimationFrame(ve);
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
    if (m.sao) { // sao bốn cánh, nhỏ dần rồi tắt
      m.song -= dt;
      const r = m.r * Math.min(1, Math.max(0, m.song) / 0.4);
      g.fillStyle = m.mau;
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const d = k % 2 ? r * 0.32 : r;
        g.lineTo(Math.cos(k * Math.PI / 4) * d, Math.sin(k * Math.PI / 4) * d);
      }
      g.fill();
    } else if (m.ruyBang) { // ruy băng xoắn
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
  manh = manh.filter((m) => m.sao ? m.song > 0 : m.y < innerHeight + 40 || m.vy < 0);
  if (manh.length) requestAnimationFrame(ve);
  else {
    dangVe = false;
    g.clearRect(0, 0, innerWidth, innerHeight);
  }
}
