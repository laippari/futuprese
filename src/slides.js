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
//  - rot = kierto asteina pöydän tasossa
//  - type: piirustus     pencil, sharpener, shaving, ruler, setSquare, compass, sketchpad, marker
//          pöytä         knife, tape, postit, calipers
//          elektroniikka circuit, devboard, breadboard, wifiBoard, led, resistor, servo,
//                        potentiometer, oled, sensor, battery9v, multimeter, solderingIron, solderSpool
//          mallit        printedPart, cardboardModel, wireframePhone
//  - lean = esine seisoo alareunansa varassa ja nojaa taaksepäin (asteita pystysuorasta);
//           at kertoo, missä alareuna koskee pöytää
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
  {
    kicker: 'Mittaus',
    title: 'Mittaa,\nälä arvaa',
    ingress: 'Työntömitta ja yleismittari kertovat totuuden.',
    props: [
      { type: 'calipers', at: [13.4, 0.6], lean: 58 },
      { type: 'multimeter', at: [26.6, 1.6], lean: 54 },
      { type: 'battery9v', at: [19.2, 2.7], rot: -16 },
    ],
  },
  {
    kicker: 'Juottaminen',
    title: 'Juota se\nkasaan',
    ingress: 'Irtojohdoista kestäväksi laitteeksi.',
    props: [
      { type: 'solderingIron', at: [18.2, -1.4] },
      { type: 'solderSpool', at: [9.2, 1.6], rot: 20 },
      { type: 'wifiBoard', at: [4.4, 1.6], rot: 14 },
    ],
  },
  {
    kicker: 'Komponentit',
    title: 'Pienet osat,\nisot ideat',
    ingress: 'Anturi, näyttö, moottori ja säädin riittävät pitkälle.',
    props: [
      { type: 'sensor', at: [5.2, 0.5], lean: 6 },
      { type: 'oled', at: [10.6, 0.7], lean: 16 },
      { type: 'servo', at: [15.6, 1.4], rot: -14 },
      { type: 'potentiometer', at: [22.2, 1.8] },
      { type: 'wifiBoard', at: [27.6, -0.6], rot: -8 },
    ],
  },
  {
    kicker: 'Muotoilijan pöytä',
    title: 'Pöydällä\ntapahtuu',
    ingress: 'Leikkaa, teippaa, merkitse ja aloita alusta.',
    props: [
      { type: 'marker', at: [8.6, -2.6], rot: -4 },
      { type: 'knife', at: [8.4, 1.8], rot: 5 },
      { type: 'postit', at: [19.4, -1.4], rot: 10 },
      { type: 'tape', at: [25.8, -1.8], upright: true },
    ],
  },
  {
    kicker: 'Luonnostelu',
    title: 'Luonnos\nensin',
    props: [
      { type: 'setSquare', at: [7.0, 0.3], lean: 14 },
      { type: 'compass', at: [13.8, 2.4], rot: 12 },
      { type: 'sketchpad', at: [24.3, 1.4], lean: 50 },
    ],
  },
  {
    kicker: 'Mallit',
    title: 'Kokeile\nkäsin',
    ingress: 'Malli paljastaa ongelmat ajoissa.',
    props: [
      { type: 'printedPart', at: [6.6, 0.6], rot: 12 },
      { type: 'cardboardModel', at: [16.4, -0.8], rot: -14 },
      { type: 'wireframePhone', at: [26.0, 1.4], lean: 52 },
    ],
  },
];
