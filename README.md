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
- Rekvisiittana on piirustusvälineitä (lyijykynä, terotin, viivain) ja elektroniikkaa
  (kehitysalusta, kytkentäalusta, hyppylangat, LED, vastus).

```bash
npm install
npm run dev
```

Näppäimet: `→` / välilyönti seuraava, `←` edellinen, `O` yleiskuva, `F` koko ruutu.

- `src/slides.js` – slaidien sisältö
- `src/theme.js` – fontit, värit ja mitat (1 yksikkö = 1 cm)
- `src/mat.js` – leikkuualustan malli ja ruudukko
- `src/props.js` – rekvisiitta; uusi esine lisätään tänne ja sijoitetaan slaidiin `props`-listalla
- `npm run build -- --mode single` – yksi itsenäinen HTML-tiedosto kansioon `dist-single/`

Fontit: Bricolage Grotesque (otsikot) ja Instrument Sans (ingressi, leipäteksti).
