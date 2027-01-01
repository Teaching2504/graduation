// Vẽ lại poster lên canvas để khách tải về thành hình. Làm hết trên máy khách, không gửi gì đi đâu.
// Vị trí và cỡ chữ đo thẳng từ poster trên trang, nên sửa css/poster.css thì hình tải về cũng đổi theo.

const $ = (id) => document.getElementById(id);
const RONG = 1080, CAO = 1920;
const VANG = '#FFD21F', DAM = '#0B1A5C', XANH = '#1841C2';
let duongDan = '';
let tep = null;

/** Bản sao poster nằm ngoài màn hình, bỏ hết xoay và chuyển động để đo số đo gốc. */
function banDo() {
  const ban = $('poster').cloneNode(true);
  ban.removeAttribute('id');
  ban.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  ban.classList.add('do-poster');
  ban.setAttribute('aria-hidden', 'true');
  document.body.append(ban);
  const goc = ban.getBoundingClientRect();
  const o = (el) => {
    const r = (typeof el === 'string' ? ban.querySelector(el) : el).getBoundingClientRect();
    return { x: r.left - goc.left, y: r.top - goc.top, w: r.width, h: r.height };
  };
  return { ban, goc, o };
}

function xoayQuanh(g, { x, y, w, h }, do_, ve) {
  g.save();
  g.translate(x + w / 2, y + h / 2);
  g.rotate(do_ * Math.PI / 180);
  g.translate(-x - w / 2, -y - h / 2);
  ve();
  g.restore();
}

function bong(g, y, mo, mau) {
  g.shadowOffsetX = 0;
  g.shadowOffsetY = y;
  g.shadowBlur = mo;
  g.shadowColor = mau;
}

/** Tách chữ trong một phần tử thành từng dòng đúng như trình duyệt đã xuống dòng. */
function cacDong(el, goc) {
  const ds = [];
  const di = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const r = document.createRange();
  for (let n = di.nextNode(); n; n = di.nextNode()) {
    const kieu = getComputedStyle(n.parentElement);
    let dong = null;
    for (let i = 0; i < n.data.length; i++) {
      r.setStart(n, i);
      r.setEnd(n, i + 1);
      const v = r.getClientRects()[0];
      if (!v || !v.width) continue;
      if (!dong || Math.abs(v.top - dong.dinh) > v.height / 2) {
        dong = { chu: '', dinh: v.top, x: v.left - goc.left, giua: v.top - goc.top + v.height / 2, kieu };
        ds.push(dong);
      }
      dong.chu += n.data[i];
    }
  }
  return ds;
}

function datChu(g, { kieu, chu, giua }) {
  g.font = `${kieu.fontWeight} ${kieu.fontSize} ${kieu.fontFamily}`;
  g.fillStyle = kieu.color;
  const t = g.measureText('Mg');
  return {
    chu: kieu.textTransform === 'uppercase' ? chu.toUpperCase() : chu,
    y: giua + (t.fontBoundingBoxAscent - t.fontBoundingBoxDescent) / 2,
  };
}

function veChu(g, el, goc) {
  for (const d of cacDong(el, goc)) {
    const { chu, y } = datChu(g, d);
    g.fillText(chu, d.x, y);
  }
}

function veAnhPhu(g, el, o) {
  const khung = o(el);
  xoayQuanh(g, khung, parseFloat(getComputedStyle(el).getPropertyValue('--nghieng')), () => {
    g.save();
    bong(g, 8, 26, 'rgba(11,26,92,.22)');
    g.fillStyle = '#FFF';
    g.fillRect(khung.x, khung.y, khung.w, khung.h);
    g.restore();
    const x = khung.x + 10, y = khung.y + 10, w = khung.w - 20, h = khung.h - 20;
    const anh = el.querySelector('img');
    if (!anh) {
      g.fillStyle = '#B9C8EE';
      g.fillRect(x, y, w, h);
      return;
    }
    const ti = Math.max(w / anh.naturalWidth, h / anh.naturalHeight);
    const cw = w / ti, ch = h / ti;
    g.drawImage(anh, (anh.naturalWidth - cw) / 2, (anh.naturalHeight - ch) / 2, cw, ch, x, y, w, h);
  });
}

/** Chân dung: viền trắng theo dáng người, đổ bóng phía dưới. */
function veChanDung(g, el, o) {
  const anh = el.querySelector('img');
  if (!anh) return;
  const { x, y, w, h } = o(el);
  const ti = Math.min(w / anh.naturalWidth, h / anh.naturalHeight);
  const rong = anh.naturalWidth * ti, cao = anh.naturalHeight * ti;
  const tam = () => Object.assign(document.createElement('canvas'), { width: Math.ceil(rong) + 40, height: Math.ceil(cao) + 40 });
  const trang = tam();
  let v = trang.getContext('2d');
  v.drawImage(anh, 20, 20, rong, cao);
  v.globalCompositeOperation = 'source-in';
  v.fillStyle = '#FFF';
  v.fillRect(0, 0, trang.width, trang.height);
  const ca = tam();
  v = ca.getContext('2d');
  for (const dy of [0, -9]) for (const dx of [-9, 0, 9]) v.drawImage(trang, dx, dy);
  v.drawImage(anh, 20, 20, rong, cao);
  g.save();
  bong(g, 14, 22, 'rgba(11,26,92,.35)');
  g.drawImage(ca, x + (w - rong) / 2 - 20, y + h - cao - 20);
  g.restore();
}

function veHop(g, { x, y, w, h }, nen, vien) {
  g.fillStyle = XANH;
  g.fillRect(x + 10, y + 10, w, h);
  g.fillStyle = nen;
  g.fillRect(x, y, w, h);
  g.strokeStyle = DAM;
  g.lineWidth = vien;
  g.strokeRect(x + vien / 2, y + vien / 2, w - vien, h - vien);
}

function veSao(g, svg, o) {
  const { x, y, w } = o(svg);
  const [vx, , vw] = svg.getAttribute('viewBox').split(' ').map(Number);
  const duong = svg.querySelector('path');
  g.save();
  g.translate(x + w / 2, y + w / 2);
  g.scale(w / vw, w / vw);
  g.rotate(parseFloat(duong.getAttribute('transform').slice(7)) * Math.PI / 180);
  const p = new Path2D(duong.getAttribute('d'));
  g.fillStyle = VANG;
  g.fill(p);
  g.strokeStyle = DAM;
  g.lineWidth = Number(duong.getAttribute('stroke-width'));
  g.lineJoin = 'round';
  g.stroke(p);
  g.restore();
}

function veTieuDe(g, ban, goc) {
  g.save();
  g.lineJoin = 'miter';
  g.miterLimit = 4;
  const [to] = cacDong(ban.querySelector('.tieu-de h1'), goc);
  let { chu, y } = datChu(g, to);
  g.lineWidth = 14;
  g.strokeStyle = g.fillStyle = XANH;
  for (let i = 14; i > 0; i--) {
    g.strokeText(chu, to.x + i, y + i);
    g.fillText(chu, to.x + i, y + i);
  }
  g.strokeStyle = DAM;
  g.strokeText(chu, to.x, y);
  g.fillStyle = '#FFF';
  g.fillText(chu, to.x, y);

  const [ten] = cacDong(ban.querySelector('.tieu-de p'), goc);
  ({ chu, y } = datChu(g, ten));
  g.lineWidth = 16;
  g.save();
  bong(g, 6, 8, 'rgba(11,26,92,.35)');
  g.strokeText(chu, ten.x, y);
  g.restore();
  g.fillText(chu, ten.x, y);
  g.restore();
}

async function vePoster() {
  await document.fonts.ready;
  const { ban, goc, o } = banDo();
  try {
    const c = document.createElement('canvas');
    c.width = RONG;
    c.height = CAO;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.fillStyle = '#EEF2FC';
    g.fillRect(0, 0, RONG, CAO);
    g.fillStyle = XANH;
    for (let y = 6; y < CAO; y += 12) {
      g.globalAlpha = 0.5 * Math.max(0, (y / CAO - 0.08) / 0.92);
      g.beginPath();
      for (let x = 6; x < RONG; x += 12) {
        g.moveTo(x + 2.9, y);
        g.arc(x, y, 2.9, 0, Math.PI * 2);
      }
      g.fill();
    }
    g.globalAlpha = 1;

    ban.querySelectorAll('.anh-phu').forEach((el) => veAnhPhu(g, el, o));
    veChanDung(g, ban.querySelector('.anh-chinh'), o);
    ban.querySelectorAll('.ngoi-sao').forEach((s) => veSao(g, s, o));
    veTieuDe(g, ban, goc);

    ban.querySelectorAll('.thong-tin section').forEach((s, i, ds) => {
      xoayQuanh(g, o(s), i === 0 ? -1.5 : i === ds.length - 1 ? -1 : 1, () => {
        veHop(g, o(s), '#FFF', 3);
        veChu(g, s, goc);
      });
    });

    veChu(g, ban.querySelector('.ai-moi'), goc);
    const bang = ban.querySelector('.bang-ten');
    xoayQuanh(g, o(bang), -1.5, () => {
      veHop(g, o(bang), VANG, 4);
      veChu(g, bang, goc);
    });
    const denDu = ban.querySelector('.den-du p');
    const d = o(denDu);
    g.fillStyle = '#FFF';
    g.fillRect(d.x, d.y, d.w, d.h);
    veChu(g, denDu, goc);
    return await new Promise((xong, loi) => {
      c.toBlob((b) => (b ? xong(b) : loi(new Error('Không tạo được hình'))), 'image/jpeg', 0.93);
    });
  } finally {
    ban.remove();
  }
}

async function moKhungTai() {
  const nut = $('nut-tai');
  nut.disabled = true;
  nut.textContent = 'Đang vẽ...';
  try {
    const hinh = await vePoster();
    tep = new File([hinh], 'thiep-tot-nghiep-tuyet-trinh.jpg', { type: 'image/jpeg' });
    URL.revokeObjectURL(duongDan);
    duongDan = URL.createObjectURL(hinh);
    $('hinh-thu-moi').src = duongDan;
    $('luu-hinh').href = duongDan;
    $('luu-hinh').download = tep.name;
    $('khung-tai').showModal();
    nut.textContent = 'Tải thư';
  } catch {
    nut.textContent = 'Thử lại';
  }
  nut.disabled = false;
}

/** iPhone không lưu thẳng vào Ảnh được, nên trên điện thoại mở bảng chia sẻ để khách chọn Lưu hình ảnh. */
function luu(e) {
  if (!matchMedia('(pointer: coarse)').matches || !navigator.canShare?.({ files: [tep] })) return;
  e.preventDefault();
  navigator.share({ files: [tep] }).catch(() => {}); // khách bấm hủy cũng rơi vào đây
}

export function batNutTai() {
  const khung = $('khung-tai');
  $('nut-tai').onclick = moKhungTai;
  $('luu-hinh').onclick = luu;
  $('dong-tai').onclick = () => khung.close();
  // Phải có ngoặc nhọn: hàm onclick trả về false sẽ chặn luôn nút Lưu hình
  khung.onclick = (e) => { if (e.target === khung) khung.close(); };
}
