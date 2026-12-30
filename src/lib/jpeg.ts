/** Width and height of a complete JPEG, or null if the bytes aren't really one. */
export function jpegSize(b: Buffer): { width: number; height: number } | null {
  if (b.length < 125 || b[0] !== 0xff || b[1] !== 0xd8 || b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9) return null;
  let at = 2;
  let size: { width: number; height: number } | null = null;
  while (at + 9 < b.length) {
    if (b[at] !== 0xff) return null;
    const marker = b[at + 1];
    const length = b.readUInt16BE(at + 2);
    if (length < 2) return null;
    if (marker === 0xda) return size; // picture data starts here
    if (marker >= 0xc0 && marker <= 0xc2) {
      size = { height: b.readUInt16BE(at + 5), width: b.readUInt16BE(at + 7) };
      if (size.width < 1 || size.height < 1 || size.width > 12000 || size.height > 12000) return null;
    }
    at += 2 + length;
  }
  return null;
}
