export function uuidv4(): string {
  const cryptoObj = getCrypto();
 
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Crypto API no disponible para generar UUID seguro.');
  }
 
  const bytes = new Uint8Array(16);
  cryptoObj.getRandomValues(bytes);
 
  // UUID v4
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
 
  // Variante RFC 4122
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
 
  const hex: string[] = [];
 
  for (let i = 0; i < 256; i++) {
    hex[i] = (i + 0x100).toString(16).substring(1);
  }
 
  return (
    hex[bytes[0]] +
    hex[bytes[1]] +
    hex[bytes[2]] +
    hex[bytes[3]] +
    '-' +
    hex[bytes[4]] +
    hex[bytes[5]] +
    '-' +
    hex[bytes[6]] +
    hex[bytes[7]] +
    '-' +
    hex[bytes[8]] +
    hex[bytes[9]] +
    '-' +
    hex[bytes[10]] +
    hex[bytes[11]] +
    hex[bytes[12]] +
    hex[bytes[13]] +
    hex[bytes[14]] +
    hex[bytes[15]]
  );
}
 
function getCrypto(): Crypto | null {
  if (typeof window !== 'undefined') {
    return window.crypto || getMsCrypto();
  }
 
  return null;
}
 
function getMsCrypto(): Crypto | null {
  const win = window as any;
  return win.msCrypto || null;
}