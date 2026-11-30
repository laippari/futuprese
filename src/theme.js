// Mitat ovat senttimetrejä: yksi yksikkö = 1 cm leikkuualustalla.
import headingUrl from '@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff?url';
import bodyUrl from '@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff?url';
import bodyMediumUrl from '@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff?url';
import bodySemiUrl from '@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff?url';

export const fonts = {
  heading: headingUrl, // Bricolage Grotesque 700
  body: bodyUrl, // Instrument Sans 400
  bodyMedium: bodyMediumUrl, // Instrument Sans 500
  bodySemi: bodySemiUrl, // Instrument Sans 600
};

export const colors = {
  mat: 0x17402f, // metsänvihreä
  matLine: 0xeaf2ea, // ruudukon painoväri
  table: 0xe6e2d9, // pöytä alustan alla
  ink: 0xf5f2ea, // otsikot
  inkSoft: 0xd3ddd3, // ingressi
  inkMuted: 0x9fb5a6, // leipäteksti, merkinnät
  accent: 0xf0b44c, // messinginkeltainen korostus
};

export const layout = {
  slide: { w: 32, h: 18 }, // 16:9
  cell: { w: 40, h: 25 }, // yhden slaidin varaama alue alustalla
  slideOffset: { x: 4, y: 3 }, // slaidin paikka solun sisällä
  margin: 3, // alustan reunus ruudukon ulkopuolella
  cols: 3,
  matThickness: 0.3,
};
