// Thu nhỏ hình khách chọn ngay trên máy họ. Vẽ lại qua canvas nên vị trí GPS trong ảnh gốc cũng mất theo.
const CANH_TOI_DA = 900;
const NANG_TOI_DA = 300_000; // số ký tự data URL, để một lời chúc vừa trong một document Firestore (1 MB)

/** Trả về { src, rong, cao } với src là data URL. Ném lỗi nếu trình duyệt không đọc được hình. */
export async function thuNhoAnh(tep) {
  const goc = await createImageBitmap(tep);
  let ti = Math.min(1, CANH_TOI_DA / Math.max(goc.width, goc.height));
  for (let lan = 0; lan < 6; lan++, ti *= 0.8) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(goc.width * ti));
    c.height = Math.max(1, Math.round(goc.height * ti));
    const g = c.getContext('2d');
    g.fillStyle = '#FFF'; // PNG trong suốt không bị nền đen khi thành JPEG
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(goc, 0, 0, c.width, c.height);
    const src = c.toDataURL('image/jpeg', 0.8);
    if (src.length <= NANG_TOI_DA) return { src, rong: c.width, cao: c.height };
  }
  throw new Error('Hình quá nặng');
}
