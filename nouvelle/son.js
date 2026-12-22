// Musique et bruitages, fabriqués en code (aucun fichier audio)
const AMB = {
  Menu: { tempo: 0.24, base: 262, gamme: [0, 2, 4, 7, 9], accords: [0, 5, 7, 5], onde: 'triangle', notes: 0.5 },
  Matin: { tempo: 0.22, base: 262, gamme: [0, 2, 4, 7, 9], accords: [0, 5, 7, 5], onde: 'triangle', notes: 0.6 },
  Midi: { tempo: 0.16, base: 294, gamme: [0, 2, 4, 7, 9], accords: [0, 5, 7, 0], onde: 'square', notes: 0.7, batterie: true },
  Soir: { tempo: 0.18, base: 220, gamme: [0, 3, 5, 7, 10], accords: [0, 8, 10, 7], onde: 'sawtooth', notes: 0.6, batterie: true },
  Nuit: { tempo: 0.26, base: 196, gamme: [0, 3, 5, 7, 10], accords: [0, 8, 5, 7], onde: 'sine', notes: 0.4 },
  Silence: { tempo: 0.25 }
};

const Son = {
  ctx: null, coupe: localStorage.getItem('gaspard-son') === 'non', ambiance: 'Menu', motif: [],
  demarrer() {
    if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone : ignore le bouton silencieux
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    this.ctx = new C();
    this.sortie = this.ctx.createGain(); this.sortie.gain.value = this.coupe ? 0 : 0.5; this.sortie.connect(this.ctx.destination);
    this.musique = this.ctx.createGain(); this.musique.gain.value = 0.3; this.musique.connect(this.sortie);
    const n = this.ctx.sampleRate / 2; this.souffle = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = this.souffle.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // iPhone : jouer tout de suite un son vide débloque l'audio
    const vide = this.ctx.createBufferSource(); vide.buffer = this.ctx.createBuffer(1, 1, 22050);
    vide.connect(this.ctx.destination); vide.start(0); this.ctx.resume();
    // iPhone en mode silencieux (anciens iOS) : un petit son muet en boucle laisse passer la musique
    this.muet = new Audio(silence()); this.muet.loop = true; this.muet.setAttribute('playsinline', ''); this.muet.play().catch(() => {});
    this.pas = 0; this.prochain = this.ctx.currentTime + 0.1; this.changer(this.ambiance);
    setInterval(() => this.planifier(), 50);
  },
  basculer() {
    this.coupe = !this.coupe; localStorage.setItem('gaspard-son', this.coupe ? 'non' : 'oui');
    if (this.ctx) this.sortie.gain.value = this.coupe ? 0 : 0.5;
  },
  changer(nom) { // un nouveau petit air à chaque changement de moment
    this.ambiance = nom; const a = AMB[nom];
    this.motif = Array.from({ length: 16 }, () => Math.random() < (a.notes || 0) ? Math.floor(Math.random() * a.gamme.length) : -1);
  },
  note(f, t, duree, onde = 'square', vol = 0.2, vers = 0, dest = this.sortie) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = onde; o.frequency.setValueAtTime(f, t);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    o.connect(g).connect(dest); o.start(t); o.stop(t + duree + 0.05);
  },
  bruit(t, duree, vol = 0.3, dest = this.sortie) {
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = this.souffle; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + duree);
    s.connect(g).connect(dest); s.start(t); s.stop(t + duree);
  },
  planifier() {
    while (this.prochain < this.ctx.currentTime + 0.2) {
      const a = AMB[this.ambiance], t = this.prochain, p = this.pas % 16, m = this.musique;
      if (a.gamme) {
        const racine = a.accords[Math.floor(this.pas / 16) % 4], hz = demi => a.base * Math.pow(2, demi / 12);
        if (p % 4 === 0) this.note(hz(racine - 24), t, a.tempo * 3.5, 'triangle', 0.5, 0, m); // basse
        const i = this.motif[p];
        if (i >= 0) this.note(hz(racine + a.gamme[i]), t, a.tempo * 1.5, a.onde, a.onde === 'sine' ? 0.25 : 0.12, 0, m); // mélodie
        if (a.batterie) {
          if (p % 8 === 0) this.note(130, t, 0.15, 'sine', 0.7, 40, m);
          if (p % 2 === 1) this.bruit(t, 0.04, 0.12, m);
        }
      }
      this.prochain += a.tempo; this.pas++;
    }
  },
  jouer(nom) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, n = (...x) => this.note(...x);
    const suite = (fs, ecart, onde, vol, duree = 0.18) => fs.forEach((f, i) => n(f, t + i * ecart, duree, onde, vol));
    ({
      venin: () => n(900, t, 0.1, 'square', 0.04, 350),
      touche: () => { n(660, t, 0.08, 'triangle', 0.25); n(990, t + 0.05, 0.1, 'triangle', 0.2); },
      battu: () => { this.bruit(t, 0.35, 0.3); n(220, t, 0.3, 'sawtooth', 0.15, 60); },
      aie: () => n(200, t, 0.3, 'sawtooth', 0.2, 80),
      vie: () => suite([440, 330, 220], 0.12, 'square', 0.2),
      fruit: () => suite([523, 659, 784, 1047], 0.07, 'triangle', 0.25),
      roi: () => { n(110, t, 1.2, 'sawtooth', 0.25, 80); n(165, t + 0.1, 1.1, 'sawtooth', 0.15, 120); },
      cling: () => n(1900, t, 0.15, 'triangle', 0.2, 1500),
      charge: () => n(180, t, 1.3, 'sawtooth', 0.12, 900),
      gel: () => suite([1568, 1319, 1047, 1319], 0.08, 'sine', 0.2, 0.4),
      eclair: () => { this.bruit(t, 0.6, 0.2); suite([1047, 784, 523, 262], 0.07, 'sawtooth', 0.12, 0.3); },
      fin: () => suite([392, 330, 262, 196], 0.25, 'triangle', 0.3, 0.4),
      record: () => suite([523, 659, 784, 1047, 784, 1047], 0.12, 'square', 0.15, 0.25)
    })[nom]();
  }
};

// Fichier WAV silencieux fabriqué en code
function silence() {
  const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const ecrire = (o, t) => [...t].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  ecrire(0, 'RIFF'); v.setUint32(4, 36 + n, true); ecrire(8, 'WAVEfmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); ecrire(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}

// Sur iPhone, le son ne peut démarrer que lorsqu'on lève le doigt (touchend)
for (const e of ['pointerdown', 'touchend', 'click']) addEventListener(e, () => Son.demarrer(), true);
addEventListener('keydown', e => { Son.demarrer(); if (e.key === 'm' || e.key === 'M') Son.basculer(); });

// Quand on change d'application ou qu'on éteint l'écran : la partie se met en pause et la musique s'arrête
document.addEventListener('visibilitychange', () => {
  if (document.hidden && window.game) for (const s of game.scene.getScenes(true)) if (s.mettrePause) s.mettrePause();
  if (!Son.ctx) return;
  if (document.hidden) { Son.ctx.suspend(); Son.muet.pause(); }
  else { Son.ctx.resume(); Son.muet.play().catch(() => {}); }
});
