# Prese

3D-esitys metsänvihreän leikkuualustan päällä.

- Otsikkoslaidi makaa alustan keskellä ja sitä katsotaan suoraan ylhäältä lähes ortografisesti,
  joten se näyttää tavalliselta 2D-slaidilta.
- Ensimmäisessä siirtymässä kuvakulma avautuu perspektiiviksi ja kamera laskeutuu pöydän tasolle.
- Muut slaidit seisovat alustan reunoilla tummassa studiossa. Alusta on pöytänä ruudun
  alareunassa ja rekvisiitta lepää sen päällä.
- Teksti on kolmiulotteista, mutta lepoasennossa aina kohtisuorassa katsojaan nähden, joten se
  näyttää litteältä ja pysyy helposti luettavana.
- Slaidin vaihto on alustan neljänneskierros.
- Renderöinti: three.js:n `WebGPURenderer` (WebGPU, kun selain tukee sitä; muuten automaattisesti
  WebGL 2). `?webgl` pakottaa WebGL 2:n. Shaderit on kirjoitettu TSL:llä.
- Oura Ring 5 (`ouraRing`) tulee sellaisenaan Oura-projektista (`laippari/Oura`, commit 42f59bf):
  malli, materiaalit ja Ouran rekonstruoitu tuotestudio ovat kansiossa `src/oura/`, ja
  `src/props-oura.js` kokoaa sormuksen esityksen mittakaavaan.
- Upotukset (`embed` slaididatassa): verkkosivu iframena omassa laatikossaan slaidilla. Viimeisellä
  slaidilla on koko Talo-sovellus (Hiidenranta, https://laippari.github.io/talo/). Päivästä yöhön
  -esittely käynnistyy 3D-näkymän vasemman yläkulman aurinkokuvakkeesta; klikkaus laatikon
  ulkopuolelle palauttaa näppäimet esitykselle. Upotus vaatii verkkoyhteyden, ja se toimii, kun esitys
  ajetaan omassa selaimessa (`npm run dev`, `npm run preview` tai yksitiedostoversio). claude.ai:n
  artefaktiesikatselu estää muiden sivujen upotuksen, joten siellä laatikossa näkyy linkki.
- Rekvisiittana on piirustusvälineitä, muotoilijan työkaluja, elektroniikkaa ja malleja; kaikki
  tyypit on lueteltu tiedoston `src/slides.js` alussa.

```bash
npm install
npm run dev
```

Näppäimet: `→` / välilyönti seuraava, `←` edellinen, `O` yleiskuva, `F` koko ruutu.

- `src/slides.js` – slaidien sisältö
- `src/theme.js` – fontit, värit ja mitat (1 yksikkö = 1 cm)
- `src/mat.js` – leikkuualustan malli ja ruudukko
- `src/props.js`, `src/props-tools.js`, `src/props-parts.js` – rekvisiitta; uusi esine lisätään
  näihin ja sijoitetaan slaidiin `props`-listalla
- `src/props-kit.js` – rekvisiitan yhteiset apurit (levyt, monikulmiot, viivapiirrokset, johdot)
- `npm run build -- --mode single` – yksi itsenäinen HTML-tiedosto kansioon `dist-single/`

Fontit: Bricolage Grotesque (otsikot) ja Instrument Sans (ingressi, leipäteksti).
