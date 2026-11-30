// Esimerkkisisältö – korvataan oikealla sisällöllä.
//
// Ensimmäinen slaidi on "flat": teksti makaa alustalla ja kamera katsoo suoraan ylhäältä.
// Muut ovat "stage": alusta on pöytänä ruudun alareunassa ja teksti seisoo sen päällä
// yhdessä pystytasossa kuin tavallinen slaidi.
//
// Rekvisiitta:
//  - flat:  at = [x, y] slaidin ruutukoordinaateissa (x 0–32, y 0–18)
//  - stage: at = [x, d] pöydän pinnalla: x senttejä tekstitason vasemmasta reunasta (0–32)
//           ja d senttejä tekstitasosta katsojaa kohti (negatiivinen = tekstin takana).
//           Näkyvä kaista on noin d = -5 … 3,5.
//  - rot = kierto asteina pöydän tasossa, lean = nojaa pystyssä tekstitasoa vasten.
export const slides = [
  {
    kicker: 'Luento · Muotoilun laitos',
    title: 'Muotoilua\nkoneen kanssa',
    titleSize: 3.9,
    ingress: 'Tuotesuunnittelun menetelmät ja tekoälyavusteinen suunnittelu käytännön työssä.',
    props: [
      { type: 'pencil', at: [26.2, 3.5], rot: 18, length: 9.5 },
      { type: 'sharpener', at: [27.6, 13.2], rot: -14 },
      { type: 'shaving', at: [25.4, 12.4], rot: 40, seed: 2 },
      { type: 'shaving', at: [29.6, 14.6], rot: 200, seed: 5, turns: 0.55 },
      { type: 'resistor', at: [22.6, 11.9], rot: 32 },
      { type: 'led', at: [23.4, 14.3], rot: -18 },
    ],
  },
  {
    kicker: 'Menetelmä',
    title: 'Ensin ongelma,\nsitten pikselit',
    ingress: 'Hyvä suunnittelu alkaa kysymyksestä, ei työkalusta.',
    body: 'Tekoäly nopeuttaa luonnostelua, mutta ei tiedä, mikä on tekemisen arvoista. Suunta ja vastuu ovat suunnittelijan.',
    props: [
      { type: 'ruler', at: [21.5, 0.5], lean: 14 },
      { type: 'pencil', at: [9.5, 2.2], rot: 6, length: 13 },
    ],
  },
  {
    kicker: 'Typografia',
    title: 'Bricolage\nGrotesque',
    ingress: 'Otsikoissa Bricolage Grotesque 700. Ingressissä ja leipätekstissä Instrument Sans.',
    body: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Rr Ss Tt Uu Vv Yy Åå Ää Öö\n0 1 2 3 4 5 6 7 8 9',
    bodyWidth: 27,
    props: [
      { type: 'pencil', at: [15, -2.2], rot: -4, length: 15 },
      { type: 'sharpener', at: [24.5, 2.0], rot: 28 },
      { type: 'shaving', at: [21.8, 3.2], rot: 100, seed: 3 },
      { type: 'shaving', at: [27.2, 3.4], rot: 250, seed: 6, turns: 0.5 },
    ],
  },
  {
    kicker: 'Rekvisiitta',
    title: 'Kynä, terotin\nja viivotin',
    ingress: 'Sama perustyyli kaikissa esineissä: oikea mittakaava, mattapinnat ja rajattu paletti.',
    props: [
      { type: 'pencil', at: [8.5, 2.2], rot: -7, length: 13 },
      { type: 'ruler', at: [22.5, 0.5], lean: 14 },
      { type: 'sharpener', at: [18.4, 2.4], rot: 32 },
      { type: 'shaving', at: [16.3, 3.5], rot: 100, seed: 3 },
    ],
  },
  {
    kicker: 'Elektroniikka',
    title: 'Prototyyppi\nensin',
    ingress: 'Toimiva kytkentä kertoo tunnissa sen, mistä kalvosarja kiistelee viikon.',
    ingressWidth: 19,
    props: [
      { type: 'circuit', at: [20.6, -1.0], rot: -5 },
      { type: 'resistor', at: [6.2, 2.4], rot: 18 },
      { type: 'led', at: [9.6, 1.6], rot: -24 },
    ],
  },
];
