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

// Pystyslaidien maailma: tumma studio, jossa valo osuu alustaan ja hiipuu reunoille.
export const studio = {
  floor: 0x13231c, // lattia alustan ympärillä: alustan sävy, tummempi ja vähemmän kylläinen
  falloff: 0.58, // kuinka tummaksi lattia hiipuu kaukana (kerroin)
  radius: 140, // valokeilan säde, cm
  ink: 0xf8f6f0, // pystyteksti
  inkSide: 0x7d9a89,
  soft: 0xe1e7e1,
  muted: 0xa9b9af,
  accent: 0xf0b44c,
};

export const layout = {
  author: 'Ville Laiho', // otsikkoslaidin oikea alakulma
  slide: { w: 32, h: 18 }, // 16:9
  margin: 3, // alustan reunus ruudukon ulkopuolella
  matThickness: 0.3,
  matInner: 100, // ruudukon sivu, cm
};
