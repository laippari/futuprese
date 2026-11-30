# Prese

3D-esitys metsänvihreän leikkuualustan päällä. Kamera on ortografinen.

- Otsikkoslaidi makaa alustan keskellä ja kamera katsoo suoraan ylhäältä, joten se näyttää
  tavalliselta 2D-slaidilta.
- Muut slaidit seisovat pystyssä alustan reunoilla yhdessä pystytasossa. Kamera katsoo niitä
  lähes vaakasuoraan, joten alusta jää pöydäksi ruudun alareunaan ja rekvisiitta lepää sen päällä.
- Slaidin vaihto on alustan neljänneskierros.
- Rekvisiitta (lyijykynä, terotin, lastut, viivotin) on mallinnettu oikeassa mittakaavassa.

```bash
npm install
npm run dev
```

Näppäimet: `→` / välilyönti seuraava, `←` edellinen, `O` yleiskuva, `B` vaalea/tumma tausta, `F` koko ruutu.

- `src/slides.js` – slaidien sisältö
- `src/theme.js` – fontit, värit ja mitat (1 yksikkö = 1 cm)
- `src/mat.js` – leikkuualustan malli ja ruudukko
- `src/props.js` – rekvisiitta; uusi esine lisätään tänne ja sijoitetaan slaidiin `props`-listalla
- `npm run build -- --mode single` – yksi itsenäinen HTML-tiedosto kansioon `dist-single/`

Fontit: Bricolage Grotesque (otsikot) ja Instrument Sans (ingressi, leipäteksti).
