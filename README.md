# Prese

3D-esitys metsänvihreän leikkuualustan päällä. Kamera on ortografinen.

- Otsikkoslaidi makaa alustan keskellä ja kamera katsoo suoraan ylhäältä, joten se näyttää
  tavalliselta 2D-slaidilta.
- Muut slaidit seisovat pystyssä kehällä alustan keskipisteen ympärillä. Kamera katsoo niitä
  30° alaviistoon, ja slaidin vaihto on alustan pyörähdys.
- Rekvisiitta (lyijykynä, terotin, lastut, viivotin) on mallinnettu oikeassa mittakaavassa.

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
