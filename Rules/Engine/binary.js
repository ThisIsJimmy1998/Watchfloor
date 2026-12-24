// JSContext has no browser base64 decoder. Departure height grids use standard base64.
if (!globalThis.atob) globalThis.atob = value => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bits=0, count=0, out='';
  for (const byte of value) {
    if (byte==='=') break;
    if (/\s/.test(byte)) continue;
    const index=chars.indexOf(byte);
    if (index<0) throw new Error('Invalid height data.');
    bits=(bits<<6)|index;
    count+=6;
    if (count>=8) { count-=8; out+=String.fromCharCode((bits>>>count)&255); }
  }
  return out;
};
