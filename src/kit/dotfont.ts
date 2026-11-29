/* 5×7 dot-matrix font. Each glyph = 7 rows, each row a base-32 digit holding 5 bits. */
const RAW: Record<string, string> = {
  A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'sihhhis', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf',
  H: 'hhhvhhh', I: 'e44444e', J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hplljhh',
  O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe',
  V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hhha444', Z: 'v1248gv',
  '0': 'ehjlphe', '1': '4c4444e', '2': 'eh1248v', '3': 'v2421he', '4': '26aiv22', '5': 'vgu11he',
  '6': '68guhhe', '7': 'v124888', '8': 'ehhehhe', '9': 'ehhf12c',
  ' ': '0000000', '·': '0004000', '-': '000v000', '!': '4444404', '?': 'eh12404', ':': '0400040',
  '.': '0000004', '♥': '0avve40',
};

export const glyph = (ch: string) => (RAW[ch] ?? RAW[' ']).split('').map((c) => parseInt(c, 32));
export const SUPPORTED = /[^A-Z0-9 ·\-!?:.♥]/g;

/** Lit cells for a string: [col, row] pairs, 6 columns per character. */
export function textCells(text: string) {
  const cells: [number, number][] = [];
  let col = 0;
  for (const ch of text.toUpperCase()) {
    glyph(ch).forEach((row, r) => {
      for (let k = 0; k < 5; k++) if ((row >> (4 - k)) & 1) cells.push([col + k, r]);
    });
    col += 6;
  }
  return { cells, cols: col };
}
