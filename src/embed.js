// Upotettu verkkosivu slaidilla: iframe omassa laatikossaan, jonka ympärille jää slaidin
// reunus. Laatikko on DOM-elementti 3D-näkymän päällä ja sijoitetaan slaidin
// ruutukoordinaatteihin (x 0–32, y 0–18). Se näkyy vain, kun kamera on pysähtynyt
// upotusslaidille; siirtymien ajan se on piilossa.
//
// Sivu ladataan vasta, kun upotusslaidille ollaan menossa, ja pidetään sen jälkeen ladattuna,
// jotta paluu on nopea. Piilotettuna selain ei piirrä sitä.

export function createEmbed({ slides, toScreen }) {
  const root = document.createElement('div');
  root.id = 'embed';
  root.innerHTML = `
    <iframe title="" allow="fullscreen; autoplay; clipboard-write" loading="eager"></iframe>
    <div class="embed-fallback" hidden>
      <p class="embed-title"></p>
      <p>Upotus ei toimi tässä esikatselussa, koska sivu estää muiden sivustojen upotukset.
      Avaa esitys omassa selaimessa, niin sivu näkyy tässä laatikossa.</p>
      <a target="_blank" rel="noopener">Avaa uuteen välilehteen</a>
    </div>`;
  document.body.appendChild(root);
  const frame = root.querySelector('iframe');
  const fallback = root.querySelector('.embed-fallback');

  let loadedSrc = null, shownIndex = -1, visible = false;
  const embedOf = (i) => slides[i]?.embed ?? null;

  // Selain ilmoittaa sisällön turvakäytännön estämästä upotuksesta tällä tapahtumalla
  // (esim. claude.ai-artefaktin esikatselu); silloin näytetään linkki iframen sijaan.
  document.addEventListener('securitypolicyviolation', (e) => {
    if (!loadedSrc) return;
    const origin = new URL(loadedSrc, location.href).origin;
    if (e.violatedDirective.startsWith('frame-src') || (e.blockedURI && e.blockedURI.startsWith(origin))) {
      frame.hidden = true;
      fallback.hidden = false;
    }
  });

  function load(i) {
    const em = embedOf(i);
    if (!em || loadedSrc === em.src) return;
    loadedSrc = em.src;
    frame.title = em.label ?? em.src;
    frame.src = em.src;
    fallback.querySelector('.embed-title').textContent = em.label ?? em.src;
    fallback.querySelector('a').href = em.src;
  }

  function place(i) {
    const [x0, y0, x1, y1] = embedOf(i).box;
    const a = toScreen(x0, y0), b = toScreen(x1, y1);
    Object.assign(root.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${b.x - a.x}px`, height: `${b.y - a.y}px` });
  }

  return {
    /** Kutsutaan, kun siirtymä slaidille i alkaa: ladataan sivu valmiiksi ja piilotetaan laatikko. */
    prepare(i) {
      if (embedOf(i)) load(i);
      root.classList.remove('shown');
      visible = false;
    },
    /** Kutsutaan joka ruudulla. Palauttaa true, kun upotus peittää slaidin eikä 3D-näkymää tarvitse piirtää. */
    update(i, atRest) {
      const want = atRest && !!embedOf(i);
      if (want && (!visible || shownIndex !== i)) {
        load(i);
        place(i);
        shownIndex = i;
        visible = true;
        root.classList.add('shown');
        return false; // piirretään vielä tämä ruutu, jotta slaidin reunus näkyy laatikon ympärillä
      }
      if (!want && visible) {
        visible = false;
        root.classList.remove('shown');
      }
      return visible;
    },
    relayout() { if (visible) place(shownIndex); },
    isEmbedSlide: (i) => !!embedOf(i),
  };
}
