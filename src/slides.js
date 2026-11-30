// Esimerkkisisältö – korvataan oikealla sisällöllä.
//
// Ensimmäinen slaidi on "flat": teksti makaa alustalla ja kamera katsoo suoraan ylhäältä.
// Muut ovat "stage": teksti seisoo pystyssä alustalla ja kamera katsoo viistosti edestä.
//
// Rekvisiitan paikka `at` on slaidin ruutukoordinaateissa (x 0–32, y 0–18, origo
// vasemmassa yläkulmassa) ja `rot` on kierto asteina alustan tasossa.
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
    ],
  },
  {
    kicker: 'Menetelmä',
    title: 'Ensin ongelma,\nsitten pikselit',
    ingress: 'Hyvä suunnittelu alkaa kysymyksestä, ei työkalusta.',
    body: 'Tekoäly nopeuttaa luonnostelua, mutta se ei tiedä, mikä on tekemisen arvoista. Suunnittelijan tehtävä on rajata ongelma, valita suunta ja kantaa vastuu lopputuloksesta.',
    props: [
      { type: 'ruler', at: [26.2, 12.3], rot: 60 },
      { type: 'pencil', at: [27.6, 7.4], rot: 14, length: 8 },
    ],
  },
  {
    kicker: 'Typografia',
    title: 'Bricolage\nGrotesque',
    ingress: 'Otsikoissa Bricolage Grotesque 700. Ingressissä ja leipätekstissä Instrument Sans.',
    body: 'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Qq Rr Ss Tt Uu Vv Ww Xx Yy Zz Åå Ää Öö\n0 1 2 3 4 5 6 7 8 9',
    props: [
      { type: 'sharpener', at: [25.2, 11.2], rot: 24 },
      { type: 'shaving', at: [22.9, 12.3], rot: 100, seed: 3 },
      { type: 'shaving', at: [27.6, 12.4], rot: 250, seed: 6, turns: 0.5 },
    ],
  },
  {
    kicker: 'Rekvisiitta',
    title: 'Kynä, terotin\nja viivotin',
    ingress: 'Sama perustyyli kaikissa esineissä: oikea mittakaava, mattapinnat ja rajattu paletti.',
    ingressWidth: 14,
    props: [
      { type: 'ruler', at: [22.3, 14.4], rot: 6 },
      { type: 'pencil', at: [25.2, 9.2], rot: 22, length: 12 },
      { type: 'sharpener', at: [26.4, 4.6], rot: 20 },
      { type: 'shaving', at: [23.9, 5.3], rot: 100, seed: 3 },
    ],
  },
];
