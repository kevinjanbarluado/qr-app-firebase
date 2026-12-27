import QRCode from 'qrcode';

const ID = /^[\w-]{1,128}$/;

/** Reads a member ID from a scanned code. Codes issued before v1 hold JSON; newer ones hold only the ID. */
export function memberIdFromQr(text: string): string | null {
  let id: unknown = text.trim();
  try {
    const data = JSON.parse(text);
    if (data && typeof data === 'object') id = data.uid ?? data.userId ?? data.id;
  } catch {
    // Not JSON, so the text is the ID.
  }
  return typeof id === 'string' && ID.test(id) ? id : null;
}

/** An SVG path that draws the code, one unit per square. */
export function qrPath(text: string) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
  let path = '';
  for (let i = 0; i < data.length; i++) {
    if (data[i]) path += `M${i % size} ${Math.floor(i / size)}h1v1h-1z`;
  }
  return { size, path };
}

export const qrImage = (text: string) => QRCode.toDataURL(text, { width: 1024, margin: 4, errorCorrectionLevel: 'M' });
