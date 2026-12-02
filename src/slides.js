// Englanninkielinen täyteteksti – korvataan oikealla sisällöllä.
//
// Ensimmäinen slaidi on "flat": teksti makaa alustalla ja kamera katsoo suoraan ylhäältä.
// Muut ovat "stage": alusta on pöytänä ruudun alareunassa ja teksti seisoo sen päällä
// yhdessä pystytasossa kuin tavallinen slaidi.
//
// Rekvisiitta:
//  - flat:  at = [x, y] slaidin ruutukoordinaateissa (x 0–32, y 0–18)
//  - stage: at = [x, d] pöydän pinnalla: x senttejä tekstitason vasemmasta reunasta (0–32)
//           ja d senttejä tekstitasosta katsojaa kohti (negatiivinen = tekstin takana).
//           Näkyvä kaista on noin d = -9 … 4.
//  - rot = kierto asteina pöydän tasossa, scale = koon kerroin (1 = oikea koko)
//  - Kaikki esineet makaavat pöydällä niin kuin oikeat esineet.
//  - type: piirustus     pencil, sharpener, shaving, ruler, setSquare, compass, sketchpad, marker
//          pöytä         knife, tape, postit (color: yellow/pink/blue/green/orange, idea), calipers
//          elektroniikka circuit, devboard, breadboard, wifiBoard, led, resistor, servo,
//                        potentiometer, oled, sensor, battery9v, multimeter, solderingIron, solderSpool
//          mallit        printBoat, printedPart, cardboardModel, wireframePhone
//          tuotteet      ouraRing (finish, size, spin, sensors)
//  - embed = { src, label, box: [x0, y0, x1, y1] } upottaa verkkosivun slaidille (title voi puuttua)
export const slides = [
  {
    kicker: 'Kicker · Event or venue',
    title: 'Talk title\ngoes here',
    titleSize: 3.9,
    ingress: 'Lead paragraph placeholder: one or two sentences that tell what the talk is about.',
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
    kicker: 'Section label',
    title: 'Slide title\non two lines',
    ingress: 'Lead paragraph placeholder. A short summary of the slide.',
    body: 'Body text placeholder. Supporting details go here in a smaller size, kept to a few short lines.',
    props: [
      { type: 'ruler', at: [21.5, -1.2], rot: 4 },
      { type: 'pencil', at: [9.5, 2.2], rot: 6, length: 13 },
    ],
  },
  {
    kicker: 'Section label · Type specimen',
    title: 'Heading in\nBricolage',
    ingress: 'Lead paragraph placeholder, set in Instrument Sans Medium.',
    body: 'Body text placeholder, set in Instrument Sans Regular.\nAa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm Nn Oo Pp Rr Ss Tt Uu Vv Yy Åå Ää Öö\n0 1 2 3 4 5 6 7 8 9',
    bodyWidth: 27,
    props: [
      { type: 'pencil', at: [15, -2.2], rot: -4, length: 15 },
      { type: 'sharpener', at: [24.5, 2.0], rot: 28 },
      { type: 'shaving', at: [21.8, 3.2], rot: 100, seed: 3 },
      { type: 'shaving', at: [27.2, 3.4], rot: 250, seed: 6, turns: 0.5 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide title\ngoes here',
    ingress: 'Lead paragraph placeholder for a slide with props on the table.',
    props: [
      { type: 'pencil', at: [8.5, 2.2], rot: -7, length: 13 },
      { type: 'ruler', at: [23.5, -2.2], rot: -5 },
      { type: 'sharpener', at: [18.4, 2.4], rot: 32 },
      { type: 'shaving', at: [16.3, 3.5], rot: 100, seed: 3 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide title\nexample',
    ingress: 'Lead paragraph placeholder that wraps onto a second line.',
    ingressWidth: 19,
    props: [
      { type: 'circuit', at: [20.6, -1.0], rot: -5 },
      { type: 'resistor', at: [6.2, 2.4], rot: 18 },
      { type: 'led', at: [9.6, 1.6], rot: -24 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide\ntitle',
    ingress: 'Lead paragraph placeholder, set to a narrower width.',
    ingressWidth: 15.5,
    props: [
      { type: 'calipers', at: [11.4, -2.4], rot: 4, scale: 0.8 },
      { type: 'multimeter', at: [27.0, -3.0], rot: -10, scale: 0.7 },
      { type: 'battery9v', at: [20.2, 2.2], rot: -16 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide title\nhere',
    ingress: 'Lead paragraph placeholder.',
    props: [
      { type: 'solderingIron', at: [18.2, -1.4] },
      { type: 'solderSpool', at: [9.2, 1.6], rot: 20 },
      { type: 'wifiBoard', at: [4.4, 1.6], rot: 14 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide title\nexample',
    ingress: 'Lead paragraph placeholder that wraps onto a second line when needed.',
    props: [
      { type: 'sensor', at: [5.2, 0.6], rot: 6 },
      { type: 'oled', at: [10.6, 1.0], rot: -10 },
      { type: 'servo', at: [15.6, 1.4], rot: -14 },
      { type: 'potentiometer', at: [22.2, 1.8] },
      { type: 'wifiBoard', at: [27.6, -0.6], rot: -8 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Slide title\nhere',
    ingress: 'Lead paragraph placeholder in one line.',
    props: [
      { type: 'marker', at: [7.6, 2.4], rot: -4 },
      { type: 'postit', at: [5.4, -4.2], rot: -8, color: 'green', scale: 0.66 },
      { type: 'postit', at: [11.6, -4.4], rot: 14, color: 'blue', scale: 0.66 },
      { type: 'postit', at: [17.4, -2.6], rot: 8, color: 'yellow', idea: true },
      { type: 'postit', at: [22.6, 1.0], rot: -12, color: 'pink', scale: 0.66 },
      { type: 'tape', at: [28.0, -3.4], scale: 0.8 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Title only\nslide',
    props: [
      { type: 'setSquare', at: [7.8, -1.6], rot: 6 },
      { type: 'compass', at: [15.2, 2.6], rot: -24 },
      { type: 'sketchpad', at: [24.6, -2.6], rot: -6, scale: 0.9 },
    ],
  },
  {
    kicker: 'Section label',
    title: 'Last slide\ntitle',
    ingress: 'Lead paragraph placeholder.',
    props: [
      { type: 'printBoat', at: [7.0, 0.4], rot: -24 },
      { type: 'cardboardModel', at: [15.8, -1.0], rot: -14 },
      { type: 'wireframePhone', at: [26.2, -3.2], rot: -12, scale: 0.85 },
    ],
  },
  {
    kicker: 'Section label · Product',
    title: 'Product\nshowcase',
    ingress: 'Lead paragraph placeholder for a hero product shot.',
    ingressWidth: 15,
    props: [
      { type: 'ouraRing', at: [24.2, -2.0], finish: 'deep-rose', size: 3.2, theme: 0.35 },
    ],
  },
  {
    // Koko Talo-sovellus (Hiidenranta) upotettuna. Päivästä yöhön -esittely käynnistyy
    // 3D-näkymän vasemman yläkulman aurinkokuvakkeesta. Klikkaus laatikon ulkopuolelle
    // palauttaa näppäimet esitykselle.
    kicker: 'Live demo · Hiidenranta',
    embed: { src: 'https://laippari.github.io/talo/', label: 'Talo – Hiidenranta', box: [3, 3.3, 29, 15.4] },
  },
];
