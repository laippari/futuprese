# Prese

3D-esitys, joka näyttää levossa tavalliselta 2D-slaidilta. Kamera on ortografinen ja katsoo
suoraan ylhäältä metsänvihreää leikkuualustaa; slaidin vaihtuessa kamera kallistuu ja paljastaa,
että otsikot ovat alustalla makaavia kolmiulotteisia kappaleita.

```bash
npm install
npm run dev
```

Näppäimet: `→` / välilyönti seuraava, `←` edellinen, `O` yleiskuva, `F` koko ruutu.

- `src/slides.js` – slaidien sisältö
- `src/theme.js` – fontit, värit ja mitat (1 yksikkö = 1 cm)
- `src/mat.js` – leikkuualustan malli ja ruudukko
- `npm run build -- --mode single` – yksi itsenäinen HTML-tiedosto kansioon `dist-single/`

Fontit: Bricolage Grotesque (otsikot) ja Instrument Sans (ingressi, leipäteksti).
