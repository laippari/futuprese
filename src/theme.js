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
  mat: 0x1a4634, // metsänvihreä
  matLine: 0xeaf2ea, // ruudukon painoväri
  table: 0xe6e2d9, // pöytä alustan alla
  ink: 0xf5f2ea, // otsikot
  inkSide: 0x7d9a89, // pursotettujen kirjainten sivut
  inkSoft: 0xd3ddd3, // ingressi
  inkMuted: 0x9fb5a6, // leipäteksti, merkinnät
  accent: 0xf0b44c, // messinginkeltainen korostus
};

// Lavanäkymän tausta ja pystytekstin värit. Otsikkoslaidi makaa alustalla eikä muutu.
// Vaihtuu näppäimellä B.
export const backdrops = {
  light: { table: 0xe6e2d9, ink: 0x143a2b, inkSide: 0x8aa898, soft: 0x24503e, muted: 0x5d7267, accent: 0xc8611a },
  dark: { table: 0x0c2a1d, ink: 0xf5f2ea, inkSide: 0x7d9a89, soft: 0xd3ddd3, muted: 0x9fb5a6, accent: 0xf0b44c },
};

export const layout = {
  slide: { w: 32, h: 18 }, // 16:9
  margin: 3, // alustan reunus ruudukon ulkopuolella
  matThickness: 0.3,
  matInner: 100, // ruudukon sivu, cm
};
