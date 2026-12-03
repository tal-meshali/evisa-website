import 'server-only';
import qrcode from 'qrcode-generator';

/** The modules of a QR code as one SVG path (drawn on the server; no third-party QR service, no inline style). */
export function qrPath(text: string): { size: number; d: string } {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  return { size: n + 4, d };
}
