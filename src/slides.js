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
// Pohjat (slaidin kentät):
//  kicker                                 muistiinpano slaidin aiheesta (ei näy; paikalla on logo)
//  title, ingress, body                   perusteksti (title voi puuttua)
//  align: 'center'                        otsikko ja ingressi keskitettyinä
//  bullets: [..]                          lista ingressin alla
//  columns: [{ num, heading, items }]     kaksi saraketta otsikon alla
//  aside: { label, lines }                oikea palsta (esim. asiakkaat)
//  image: { src, box }                    kuva omassa kehyksessään, box = [x0, y0, x1, y1]
//  embed: { src, label, box }             verkkosivu iframena omassa laatikossaan
//  interactive: true                      rekvisiittaa voi pyörittää ja zoomata (Oura-sormus)
//  hint                                   ohjeteksti, joka näytetään hetken slaidille tultaessa
import hiidenranta from './assets/hiidenranta.webp?url';

const deck = [
  {
    kicker: 'Hands-on session',
    title: 'Prototyping and\nbuilding experiences\nwith AI',
    titleSize: 2.6,
    ingress: 'Hands-on examples of designing, prototyping and documenting with AI-native workflows.',
    ingressWidth: 17,
    props: [
      { type: 'pencil', at: [23.4, 14.9], rot: -10, length: 9.5 },
      { type: 'sharpener', at: [27.4, 12.6], rot: -14 },
      { type: 'shaving', at: [25.2, 12.0], rot: 40, seed: 2 },
      { type: 'shaving', at: [29.8, 14.4], rot: 200, seed: 5, turns: 0.55 },
      { type: 'resistor', at: [21.6, 12.4], rot: 32 },
      { type: 'led', at: [24.6, 13.9], rot: -18 },
    ],
  },
  {
    kicker: 'About me',
    title: 'Ville Laiho',
    ingress: 'Lead designer at Futurice. Around 15 years of experience in digital product design.',
    ingressWidth: 15,
    body: 'Description placeholder: a few lines about background, focus areas and ways of working.',
    bodyWidth: 15,
    aside: { label: 'Recent clients', lines: ['Kempower', 'Neste', 'Nokia'] },
    props: [
      { type: 'pencil', at: [8.4, 2.4], rot: 5, length: 13 },
      { type: 'ruler', at: [25.0, -1.6], rot: -4 },
    ],
  },
  {
    kicker: 'Today',
    title: 'A hands-on\nclient case',
    ingress: 'How I work in a real client project, from the first prototype to documented features.',
    ingressWidth: 17,
    props: [
      { type: 'circuit', at: [22.6, -1.4], rot: -5 },
      { type: 'resistor', at: [6.2, 2.4], rot: 18 },
    ],
  },
  {
    kicker: 'The project',
    title: 'Prototype first',
    ingress: 'Instead of static mockups, we went straight into a working prototype.',
    ingressWidth: 17,
    bullets: [
      'A digital content tool and CMS',
      'For an electric vehicle charging business',
      'Designed, built and documented with AI',
    ],
    props: [
      { type: 'wireframePhone', at: [26.6, -3.0], rot: -12, scale: 0.85 },
      { type: 'marker', at: [10.0, 2.6], rot: -4 },
    ],
  },
  {
    kicker: 'Why it matters',
    title: 'Two breakthroughs',
    titleSize: 2.6,
    columns: [
      {
        num: '01',
        heading: 'Guideline-true\nprototypes',
        items: ['Follows the design guidelines, reliably and consistently', 'User flows written into Figma with the design system’s own components'],
      },
      {
        num: '02',
        heading: 'Automated design\nchangelog',
        items: ['Every release documented at a consistent level', 'Video clips of each feature, generated automatically for stakeholders and developers'],
      },
    ],
  },
  {
    kicker: 'What changed',
    align: 'center',
    title: 'Opus 5.5 +\na design system',
    ingress: 'A capable model working inside a high-quality design system made this reliable for the first time.',
    ingressWidth: 20,
  },
  {
    kicker: 'Experience examples',
    align: 'center',
    title: 'Experience\nexamples',
    ingress: 'Explorative work built with heavy utilization of Claude Opus 5.5 and Fable 5.2 models.',
    ingressWidth: 19,
  },
  {
    kicker: 'Example 01 · Hiidenranta',
    image: { src: hiidenranta, box: [4.42, 3.2, 27.58, 16.0] },
  },
  {
    kicker: 'Example 02 · Oura Ring 5',
    interactive: true,
    hint: 'Drag or scroll to rotate · pinch to zoom · double-click to reset',
    props: [
      { type: 'ouraRing', at: [16, -2.0], finish: 'deep-rose', size: 4.4, float: 6.6, theme: 0.35 },
    ],
  },
];

// Mallislaidit: kaikki rekvisiitta ja pohjat täytetekstillä. Näkyvät esityksen lopussa
// osoitteella ?templates.
const templates = [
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

const showTemplates = typeof location !== 'undefined' && new URLSearchParams(location.search).has('templates');
export const slides = showTemplates ? [...deck, ...templates] : deck;
