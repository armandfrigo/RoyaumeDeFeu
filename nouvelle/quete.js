// Monde 2 : la quête. Le décor défile, Gaspar part chercher l'œuf volé
const CLE_MONDE2 = 'gaspar-monde2'; // « oui » quand le monde 2 a été atteint
const ETAPE = 30000; // chaque décor dure 30 secondes
const DEFILE = 0.16; // vitesse du décor
const DECORS = [
  { cle: 'canyon', nom: 'Le canyon', phrase: 'Le canyon : évite les rochers !', air: 'Midi', sol: 0xd98a4a },
  { cle: 'foret', nom: 'La forêt', phrase: 'La forêt : évite les lianes !', air: 'Matin', sol: 0x4fa34a },
  { cle: 'volcan', nom: 'Le volcan', phrase: 'Le volcan : évite les jets de lave !', air: 'Soir', sol: 0xe0452a }
];

// ---------- Dessins : chaque bande se répète sans couture ----------
function dessinsQuete() {
  const R = (a, b) => a + Math.random() * (b - a);
  const tour = (x, dessin) => [x - W, x, x + W].map(dessin).join(''); // dessiné aussi de l'autre côté du bord
  const relief = (n, h, creux, bas) => { // une ligne de sol qui finit comme elle commence
    const ys = Array.from({ length: n }, () => R(h - creux, h)); let d = `M0 ${bas} L0 ${ys[0]}`;
    for (let i = 0; i < n; i++) { const x = i * W / n, l = W / n, y = ys[i], z = ys[(i + 1) % n]; d += ` C${x + l / 2} ${y} ${x + l / 2} ${z} ${x + l} ${z}`; }
    return d + ` L${W} ${bas}Z`;
  };
  const ciel = (...c) => `<linearGradient id="c" x1="0" y1="0" x2="0" y2="1">${c.map((k, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${k}"/>`).join('')}</linearGradient>`;
  const plein = `<rect width="${W}" height="${H}" fill="url(#c)"/>`, d = {};
  const HB = 90, HH = 60; // hauteur du sol et du plafond

  // Le canyon
  let m = '';
  for (const [n, y, c1, c2, o] of [[4, 250, '#e8a878', '#d08c60', 0.7], [3, 330, '#d9834c', '#b5622f', 1]]) for (let i = 0; i < n; i++)
    m += tour((i + R(0.2, 0.7)) * W / n, x => { const l = R(70, 70) + i * 14, h = y + i % 2 * 45; return `<g opacity="${o}"><path d="M${x - l} 600 L${x - l + 22} ${h} L${x + l - 22} ${h} L${x + l} 600Z" fill="${c1}"/><path d="M${x + l * 0.2} ${h} L${x + l - 22} ${h} L${x + l} 600 L${x + l * 0.4} 600Z" fill="${c2}"/>
      <path d="M${x - l + 17} ${h + 34} H${x + l - 17} M${x - l + 12} ${h + 78} H${x + l - 12}" stroke="#fff" stroke-width="5" opacity=".22"/></g>`; });
  let nu = '';
  for (let i = 0; i < 4; i++) nu += tour((i + 0.4) * W / 4, x => `<g fill="#fff" opacity=".75"><ellipse cx="${x}" cy="${110 + i % 2 * 60}" rx="52" ry="14"/><ellipse cx="${x - 12}" cy="${100 + i % 2 * 60}" rx="26" ry="15"/></g>`);
  d.canyon_loin = svg(W, H, `<defs>${ciel('#69bfe8', '#cdeaf0', '#ffe0a8')}</defs>${plein}${nu}${m}`);
  d.canyon_bas = svg(W, HB, `<path d="${relief(9, 45, 26, HB)}" fill="#a8522a"/><path d="${relief(7, 66, 18, HB)}" fill="#8a3d1e"/>`);
  d.canyon_haut = svg(W, HH, `<g transform="matrix(1 0 0 -1 0 ${HH})"><path d="${relief(9, 40, 24, HH)}" fill="#a8522a"/></g>`);

  // La forêt
  let t = '', b = '', f = '', ch = '';
  for (const [n, l, c, o] of [[9, 9, '#5c9e6a', 0.6], [6, 17, '#3b6b48', 0.9]]) for (let i = 0; i < n; i++)
    t += tour((i + 0.3 + (i % 3) * 0.15) * W / n, x => `<path d="M${x - l * 1.8} 600 Q${x - l} 520 ${x - l} 400 V0 H${x + l} V400 Q${x + l} 520 ${x + l * 1.8} 600Z" fill="${c}" opacity="${o}"/>`);
  for (let i = 0; i < 3; i++) t += tour((i + 0.5) * W / 3, x => `<path d="M${x} 0 L${x + 60} 0 L${x - 60} 600 L${x - 190} 600Z" fill="#fffbc0" opacity=".16"/>`);
  for (let i = 0; i < 18; i++) { const r = 26 + i % 4 * 7; b += tour((i + 0.5) * W / 18, x => `<circle cx="${x}" cy="${HB - 24 + i % 3 * 8}" r="${r}"/>`); f += tour((i + 0.5) * W / 18, x => `<circle cx="${x}" cy="${i % 3 * 7}" r="${r}"/>`); }
  for (let i = 0; i < 5; i++) ch += tour((i + 0.35) * W / 5, x => `<path d="M${x - 4} ${HB} V${HB - 26} h8 V${HB}Z" fill="#fff0d8"/><path d="M${x - 16} ${HB - 22} Q${x} ${HB - 50} ${x + 16} ${HB - 22}Z" fill="#e8455a"/><circle cx="${x - 4}" cy="${HB - 30}" r="3" fill="#fff"/><circle cx="${x + 6}" cy="${HB - 27}" r="2.4" fill="#fff"/>`);
  d.foret_loin = svg(W, H, `<defs>${ciel('#8fd88a', '#d6f2b0', '#7fc48a')}</defs>${plein}${t}`);
  d.foret_bas = svg(W, HB, `<g fill="#2f7a3a" stroke="#1f5528" stroke-width="2">${b}</g>${ch}`);
  d.foret_haut = svg(W, HH, `<g fill="#2f7a3a" stroke="#1f5528" stroke-width="2">${f}</g>`);

  // Le volcan
  let v = '', la = '';
  for (const [n, y, c1, c2] of [[3, 230, '#6b2a4a', '#54203c'], [2, 300, '#4a1c30', '#381425']]) for (let i = 0; i < n; i++)
    v += tour((i + (n === 3 ? 0.25 : 0.6)) * W / n, x => `<path d="M${x - 230} 600 Q${x - 60} 480 ${x - 38} ${y} H${x + 38} Q${x + 60} 480 ${x + 230} 600Z" fill="${c1}"/><path d="M${x + 5} ${y} H${x + 38} Q${x + 60} 480 ${x + 230} 600 H${x + 60}Z" fill="${c2}"/>
      <path d="M${x - 38} ${y} H${x + 38} Q${x + 22} ${y + 22} ${x + 14} ${y + 90} Q${x + 6} ${y + 40} ${x - 4} ${y + 44} Q${x - 10} ${y + 130} ${x - 18} ${y + 60} Q${x - 24} ${y + 18} ${x - 38} ${y}Z" fill="#ff8a2a"/>`);
  for (let i = 0; i < 6; i++) la += tour((i + 0.5) * W / 6, x => `<ellipse cx="${x}" cy="${HB - 14}" rx="46" ry="7" fill="#ff7a1a"/><ellipse cx="${x}" cy="${HB - 15}" rx="30" ry="4" fill="#ffd34a"/>`);
  d.volcan_loin = svg(W, H, `<defs>${ciel('#3a1c4a', '#9a3a4a', '#f08a4a')}</defs>${plein}${v}`);
  d.volcan_bas = svg(W, HB, `<path d="${relief(10, 50, 28, HB)}" fill="#2a1a22"/>${la}`);
  d.volcan_haut = svg(W, HH, `<g transform="matrix(1 0 0 -1 0 ${HH})"><path d="${relief(10, 42, 26, HH)}" fill="#2a1a22"/></g>`);

  // Les obstacles et le reste
  d.pic = svg(120, 260, `<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f0b080"/><stop offset=".5" stop-color="#c06a38"/><stop offset="1" stop-color="#7a3a1c"/></linearGradient></defs>
    <path d="M4 260 L22 176 L32 150 L42 78 L54 40 L60 3 L70 48 L80 92 L88 158 L100 188 L116 260Z" fill="url(#p)" stroke="#4a200e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M22 176 L46 188 L88 158 M42 78 L62 92 L80 92 M46 188 L40 260 M62 92 L58 180" stroke="#4a200e" stroke-width="2" fill="none" opacity=".6"/>`);
  let ep = '', vg = 'M30 0';
  for (let y = 0; y < 330; y += 55) { const s = y % 110 ? -1 : 1; vg += ` q${s * 16} 27 0 55`; ep += `<path d="M${30 + s * 7} ${y + 22} l${s * 14} -6 l${-s * 6} 13Z" fill="#ffe066" stroke="#1d4a18" stroke-width="1.5"/><path d="M${30 - s * 2} ${y + 46} q${-s * 22} -10 ${-s * 26} 6 q${s * 14} 8 ${s * 26} -6Z" fill="#6cc24a" stroke="#1d4a18" stroke-width="1.5"/>`; }
  d.liane = svg(60, 340, `<path d="${vg}" stroke="#1d4a18" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${vg}" stroke="#4f9a34" stroke-width="10" fill="none" stroke-linecap="round"/>${ep}`);
  d.jet = svg(70, 340, `<defs><linearGradient id="j" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff4a10"/><stop offset=".5" stop-color="#ffe27a"/><stop offset="1" stop-color="#ff4a10"/></linearGradient></defs>
    <path d="M14 340 Q22 200 10 90 Q2 40 18 22 Q30 0 40 16 Q62 14 62 48 Q54 200 56 340Z" fill="url(#j)" stroke="#c22a00" stroke-width="3"/><circle cx="8" cy="20" r="6" fill="#ff8a2a"/><circle cx="62" cy="12" r="5" fill="#ff8a2a"/>`);
  d.cratere = svg(110, 60, `<path d="M4 60 Q24 44 30 14 H80 Q86 44 106 60Z" fill="#3c2630" stroke="#140a10" stroke-width="2.5"/><ellipse cx="55" cy="15" rx="26" ry="8" fill="#ff8a2a" stroke="#140a10" stroke-width="2.5"/><ellipse cx="55" cy="16" rx="16" ry="4" fill="#ffe27a"/>`);
  d.oeuf = svg(40, 46, oeuf(20, 25, '#c9a0ff'));
  let bar = ''; for (let x = 20; x <= 100; x += 20) bar += `M${x} 22 V98 `;
  d.cage = svg(120, 120, `<path d="M60 0 V16" stroke="#3a3a48" stroke-width="5"/><path d="M12 24 Q60 -8 108 24Z M10 96 H110 V108 H10Z" fill="#6a6a80" stroke="#2a2a38" stroke-width="3"/><path d="${bar}" stroke="#2a2a38" stroke-width="8"/><path d="${bar}" stroke="#9a9ab4" stroke-width="4"/>
    <rect x="48" y="50" width="24" height="22" rx="4" fill="#ffd21f" stroke="#7a5200" stroke-width="2.5"/><path d="M53 50 V43 a7 7 0 0 1 14 0 V50" fill="none" stroke="#7a5200" stroke-width="4"/><circle cx="60" cy="60" r="3.5" fill="#7a5200"/>`);
  const peau = ['#ff9ae0', '#5a1470', '#1c0428'], dos = '<path transform="translate(35 34) scale(.72 .5) translate(-35 -34)" d="M20 24 L28 14 L31 25 L39 12 L42 25 L50 17 L49 29 L49 39 L50 51 L42 43 L39 56 L31 43 L28 54 L20 44Z" fill="#ffb02e" stroke="#5a1470" stroke-width="1.5"/>';
  d.gardien_0 = dragon(peau, 0, dos); d.gardien_1 = dragon(peau, 1, dos);
  return d;
}

function bouton(s, x, y, txt, action, l = 270) {
  const r = s.add.rectangle(x, y, l, 58, 0x1c7a3a, 0.95).setStrokeStyle(4, 0xffe27a).setDepth(20).setInteractive({ useHandCursor: true }).on('pointerdown', action);
  const t = texte(s, x, y, txt, 24).setDepth(21);
  return [r, t];
}

function garderRecord(score) { if (score > meilleur()) localStorage.setItem(CLE, score); }

// Nouvelle partie : on oublie les dragons déjà présentés et on note l'ancien record
function nouvellePartie(s, monde) {
  s.registry.set('ennemis', []); s.registry.set('ancien', meilleur());
  if (monde === 2) s.scene.start('quete', { etape: 0, score: 0, jour: 1 }); else s.scene.start('jeu', { score: 0, jour: 1 });
}

// ---------- Un court écran raconte la suite ----------
class Histoire extends Phaser.Scene {
  constructor() { super('histoire'); }
  create({ retour, score, jour }) {
    decor(this);
    garderRecord(score);
    this.add.image(CX, CY, retour ? 'rocherdragon' : 'rocherdragon2').setScale(1 / Z).setDepth(2);
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.35).setDepth(2.5);
    const g = this.add.sprite(-60, 250, 'gaspar0').setScale(1.7 / Z).setDepth(8).play('gaspar');
    const o = this.add.image(0, 0, 'oeuf').setScale(1.1 / Z).setDepth(8.2);
    if (retour) {
      this.tweens.add({ targets: g, x: CX - 70, duration: 1800, ease: 'Sine.out', onUpdate: () => o.setPosition(g.x + 44, g.y + 26),
        onComplete: () => this.tweens.add({ targets: o, x: CX, y: CY + 12, duration: 700 }) });
    } else {
      localStorage.setItem(CLE_MONDE2, 'oui');
      const v = this.add.sprite(CX, CY, 'gardien_0').setScale(2 / Z).setDepth(8).play('gardien');
      this.tweens.add({ targets: v, x: W + 200, y: 170, duration: 4200, repeat: -1, repeatDelay: 1200, onUpdate: () => o.setPosition(v.x + 10, v.y + 34) });
      this.tweens.add({ targets: g, x: W + 100, duration: 4200, delay: 900, repeat: -1, repeatDelay: 1200 });
    }
    Son.changer(retour ? 'Matin' : 'Soir'); Son.jouer(retour ? 'record' : 'roi');
    texte(this, CX, 80, retour ? 'L\'œuf est de retour !' : 'Bravo, le rocher a tenu !', 44, '#ffd21f').setDepth(12);
    const pan = this.add.graphics().setDepth(9); pan.fillStyle(0x2a1400, 0.7); pan.fillRoundedRect(CX - 350, 405, 700, 110, 18);
    texte(this, CX, 460, retour ? `Mais les dragons reviennent, plus forts...\nProtège encore les œufs : voici le jour ${jour} !` : 'Mais un dragon a volé un œuf !\nGaspar part le chercher, très loin...', 27).setLineSpacing(6).setDepth(12);
    const go = texte(this, CX, 560, 'Espace ou touche l\'écran pour continuer', 24, '#b6ff5c').setAlpha(0).setDepth(12);
    this.time.delayedCall(1200, () => {
      this.tweens.add({ targets: go, alpha: { from: 1, to: 0.35 }, yoyo: true, repeat: -1, duration: 650 });
      const suite = () => (retour ? this.scene.start('jeu', { score, jour }) : this.scene.start('quete', { etape: 0, score, jour }));
      this.input.keyboard.once('keydown-SPACE', suite); this.input.once('pointerdown', suite);
    });
  }
}

class Quete extends Partie {
  constructor() { super('quete'); }
  create({ etape = 0, score = 0, jour = 1, ami = false, essais = 0 }) {
    localStorage.setItem(CLE_MONDE2, 'oui');
    this.cameras.main.setZoom(Z).centerOn(CX, CY);
    this.fonds = DECORS.map(d => [['loin', CY, 0.35, 0], ['haut', 30, 1, 2], ['bas', H - 45, 1, 2]].flatMap(([n, y, v, p]) =>
      [0, 1].map(i => Object.assign(this.add.image(CX, y, d.cle + '_' + n).setScale((W + 1) / W / Z, 1 / Z).setDepth(p).setAlpha(0), { i, v }))));
    this.preparer(160, CY, score);
    Object.assign(this, { jour, essais, calme: 1 + 0.2 * Math.min(3, essais), etape: -1, chemin: etape * ETAPE, avance: 0, vit: DEFILE, obstacles: [], invul: 1500, prochainObstacle: 0, prochainDragon: 3500, ami, cage: null, gardien: null, gagne: false, vent: 0, prochainObjet: 5000, prochainFruit: 15000 });
    if (ami) this.ajouterAmi(80, CY, Infinity);
    const brise = sens => this.add.particles(0, 0, 'etincelle', {
      x: { min: 0, max: W }, y: sens > 0 ? -10 : H + 10, speedY: sens > 0 ? { min: 350, max: 600 } : { min: -600, max: -350 }, speedX: -160, lifespan: 1700,
      scaleX: 0.3 / Z, scaleY: { min: 1.5 / Z, max: 3 / Z }, tint: 0xffffff, alpha: 0.6, frequency: 18, emitting: false
    }).setDepth(7);
    this.brises = { 1: brise(1), '-1': brise(-1) };
    // La barre du chemin
    this.barre = { x: 225, l: W - 400 };
    this.trait = this.add.graphics().setDepth(9.5);
    this.add.image(this.barre.x + this.barre.l + 6, 28, 'oeuf').setScale(0.9 / Z).setDepth(10);
    this.pion = this.add.image(0, 28, 'gaspar0').setScale(0.55 / Z).setDepth(10.2);
    this.nouvelleEtape(etape);
  }
  nouvelleEtape(i) {
    const premier = this.etape < 0, avant = this.fonds[this.etape];
    this.etape = i; this.scoreDepart = this.score; this.changerVent(0);
    this.tweens.add({ targets: this.fonds[i], alpha: 1, duration: premier ? 1 : 1500 });
    if (avant) this.tweens.add({ targets: avant, alpha: 0, duration: 1500, delay: 700 });
    if (premier && i === 0) this.annonce('Retrouve l\'œuf volé !');
    if (!premier) { this.vies = 3; this.essais = 0; this.calme = 1; this.majHud(); this.annonce('Point de reprise !'); Son.jouer('fruit'); }
    this.annonce(DECORS[i].phrase); Son.changer(DECORS[i].air);
    this.prochainObstacle = 3500; this.presente = false; this.cageVue = false;
  }

  // ---------- Ce qui change par rapport au monde 1 ----------
  tourner(vx, vy) { this.g.rotation += (vy * 0.35 - this.g.rotation) * 0.15; }
  angleTir() { return 0; }
  entree() { return { x: W + 70, y: Phaser.Math.Between(110, H - 130) }; }
  but(d) { return d.type === 'foudre' ? this.g : { x: d.x - 700, y: d.y + (this.g.y - d.y) * 0.6 }; }
  agressivite() { return 1; }
  foudrePrete(d) { return d.x < W - 130; }
  cibles() { return [...this.dragons, this.cage].filter(d => d && d.active && d.x < W + 10); }
  placeObjet() { return this.gardien ? { x: Phaser.Math.Between(180, W * 0.55), y: Phaser.Math.Between(120, H - 180) } : { x: W + 20, y: Phaser.Math.Between(140, H - 170) }; }
  mur(v) { return this.obstacles.find(o => o.solide && this.dedans(o, v, 4)); }
  nouveauDragon(type, sec) { const d = super.nouveauDragon(type, sec); d.vit += 0.06; return d; }
  dragonArrive(d) {
    if (d.x < -70 || d.y < -70 || d.y > H + 70) { this.tuer(d); return false; }
    if (dist(d, this.g) < (d.r || 26) + 14) {
      if (!d.gardien) { this.fx.fumee.explode(12, d.x, d.y); this.tuer(d); }
      this.blesser();
    }
    return this.fini;
  }
  feuTouche(f) { if (f.givre) return super.feuTouche(f); f.destroy(); this.blesser(); }
  blesser() {
    if (this.invul > 0 || this.fini || this.gagne) return;
    this.vies--; this.invul = 2000; this.majHud(); Son.jouer('aie');
    this.bulle(this.g.x, this.g.y - 30, 'Aïe !', '#ffa040'); this.fx.fumee.explode(10, this.g.x, this.g.y);
    this.cameras.main.shake(180, 0.004); this.voile(0xff3c00);
    if (this.vies <= 0) this.perdu();
  }
  perdu() { // plus de vie : on reprend au début du décor
    this.fini = true; Son.jouer('fin');
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.6).setDepth(19);
    texte(this, CX, 190, 'Gaspar est fatigué...', 42, '#ffd21f').setDepth(21);
    texte(this, CX, 265, `Tu reprends au début : ${DECORS[this.etape].nom.toLowerCase()}.`, 25).setDepth(21);
    const encore = () => this.scene.start('quete', { etape: this.etape, score: this.scoreDepart, jour: this.jour, ami: this.ami, essais: this.essais + 1 });
    this.time.delayedCall(700, () => {
      bouton(this, CX, 350, 'Réessayer (Espace)', encore, 300);
      bouton(this, CX, 430, 'Arrêter', () => this.scene.start('fin', { score: this.score, titre: 'Fin de la quête', detail: 'arrivé jusqu\'ici : ' + DECORS[this.etape].nom.toLowerCase() }), 300);
      this.input.keyboard.once('keydown-SPACE', encore);
    });
  }
  toucher(d) {
    if (d === this.cage) { this.fx.or.explode(8, d.x, d.y); Son.jouer('cling'); if (--d.pv <= 0) this.liberer(); return; }
    super.toucher(d);
  }
  battre(d) {
    super.battre(d);
    if (!d.gardien) return;
    this.gagne = true; this.score += 100; this.majHud(); this.trait2.clear();
    for (const f of this.feux) f.destroy();
    this.annonce('Tu as retrouvé l\'œuf ! +100'); Son.jouer('record');
    const o = this.oeufVole, x0 = o.x, y0 = o.y;
    this.tweens.addCounter({ from: 0, to: 1, duration: 1300, onUpdate: t => { const f = t.getValue(); o.setPosition(x0 + (this.g.x + 34 - x0) * f, y0 + (this.g.y + 26 - y0) * f); }, onComplete: () => (o.pris = true) });
    this.time.delayedCall(4000, () => this.scene.start('histoire', { retour: true, score: this.score, jour: this.jour + 1 }));
  }

  // ---------- Les obstacles ----------
  dedans(o, q, marge) { // est-ce que le point q touche l'obstacle ?
    if (o.type === 'pic') {
      const f = (o.enHaut ? q.y - 20 : H - 20 - q.y) / o.h;
      return f < 1 && Math.abs(q.x - o.x) < 46 * (1 - f) + 4 + marge;
    }
    if (o.type === 'chute') return dist(o, q) < 26 + marge;
    if (o.type === 'liane') {
      const dx = q.x - o.x, dy = q.y - o.y, s = Math.sin(o.rotation), c = Math.cos(o.rotation), long = -dx * s + dy * c, cote = dx * c + dy * s;
      return long < o.h && Math.abs(cote) < 9 + marge;
    }
    return o.jet.visible && Math.abs(q.x - o.x) < 18 + marge && q.y > H - 60 - o.jet.scaleY * Z * 335;
  }
  poser(type, plus = 0) {
    const x = W + 80 + plus, img = (cle, y) => this.add.image(x, y, cle).setScale(1 / Z).setDepth(5);
    let o;
    if (type === 'pic') {
      const enHaut = Math.random() < 0.5, h = Phaser.Math.Between(190, 290);
      o = img('pic', enHaut ? 20 : H - 20).setOrigin(0.5, enHaut ? 0 : 1).setFlipY(enHaut).setScale(1 / Z, h / 260 / Z).setDepth(1.5);
      if (this.etape === 2) o.setTint(0x8a6a80);
      Object.assign(o, { enHaut, h, solide: true });
    } else if (type === 'chute') { o = img('rocher', -50).setX(Phaser.Math.Between(W * 0.55, W + 60)); o.solide = true; if (this.etape === 2) o.setTint(0xff9a70); }
    else if (type === 'liane') { const h = Phaser.Math.Between(250, 390); o = img('liane', 0).setOrigin(0.5, 0).setScale(1 / Z, h / 340 / Z).setDepth(1.5); Object.assign(o, { h, phase: Math.random() * 6 }); }
    else { o = img('cratere', H - 22).setOrigin(0.5, 1).setDepth(2.2); o.jet = img('jet', H - 60).setOrigin(0.5, 1).setDepth(2.1).setVisible(false); o.cycle = Math.random() * 600; }
    o.type = type; this.obstacles.push(o);
  }
  bougerObstacles(dt) {
    for (const o of this.obstacles) {
      o.x -= this.vit * dt;
      if (o.type === 'chute') { o.y += 0.13 * dt; o.rotation -= 0.0015 * dt; }
      if (o.type === 'liane') o.rotation = Math.sin(this.t / 900 + o.phase) * 0.16;
      if (o.type === 'lave') { // elle bouillonne, puis elle jaillit
        o.cycle = (o.cycle + dt) % 3200; o.jet.x = o.x;
        const c = o.cycle, k = c < 1900 ? 0 : c < 2150 ? (c - 1900) / 250 : c < 2900 ? 1 : (3200 - c) / 300;
        o.jet.setVisible(k > 0.05).setScale(1 / Z, Math.max(0.01, k) / Z);
        if (c > 1000 && c < 1900 && Math.random() < 0.25) this.fx.feu.explode(1, o.x + (Math.random() - 0.5) * 30, H - 70);
      }
      if (this.dedans(o, this.g, 13)) this.blesser();
      if (o.x < -120 || o.y > H + 60) { if (o.jet) o.jet.destroy(); o.destroy(); }
    }
    this.obstacles = this.obstacles.filter(o => o.active);
  }
  changerVent(sens) {
    if (this.vent === sens) return;
    if (this.vent) this.brises[this.vent].stop();
    this.vent = sens;
    if (sens) { this.brises[sens].start(); this.nouveaute('vent', 'Le vent te pousse : résiste !'); }
  }
  poserCage() {
    this.cageVue = true;
    const y = Phaser.Math.Between(230, 360), c = this.cage = this.add.image(W + 70, y, 'cage').setScale(1 / Z).setDepth(6);
    Object.assign(c, { pv: 3, r: 48, nom: null }); c.dedans = this.add.sprite(c.x, y, 'ami_0').setScale(0.95 / Z).setDepth(5.9).play('ami');
    c.coeur = this.add.image(c.x, y - 78, 'coeur').setScale(1 / Z).setDepth(6);
    this.annonce('Un ami est prisonnier : ouvre la cage !');
  }
  liberer() {
    const c = this.cage; this.cage = null; this.ami = true;
    this.ajouterAmi(c.x, c.y, Infinity); this.fx.or.explode(40, c.x, c.y); c.dedans.destroy(); this.tuer(c);
    Son.jouer('record'); this.annonce('Merci ! Je t\'aide jusqu\'à la fin !');
  }
  arriverGardien() {
    const d = this.gardien = this.volant(W + 160, CY, 'gardien', 6, 2.3);
    Object.assign(d, { pv: 20, pvMax: 20, gardien: true, r: 58, vit: 0, feu: 3500, type: 'gardien', temps: 0, rotation: Math.PI }); d.setFlipY(true);
    this.dragons.push(d); this.oeufVole = this.add.image(d.x, d.y, 'oeuf').setScale(1.1 / Z).setDepth(6.2);
    this.trait2 = this.add.graphics().setDepth(9);
    this.annonce('Le gardien ! Bats-le pour reprendre l\'œuf !'); Son.changer('Nuit'); Son.jouer('roi');
  }
  bougerDragon(d, dt) {
    if (!d.gardien) return super.bougerDragon(d, dt);
    d.temps += dt; d.x += (W - 150 - d.x) * Math.min(1, dt * 0.002); d.y = CY + Math.sin(d.temps / 1300) * 165;
    d.feu = Math.min(d.feu, d.pv < d.pvMax / 2 ? 1700 : 2600);
    if (d.feu < dt) { this.souffler(d); d.feu = Infinity; }
  }

  update(_, dt) {
    dt = Math.min(dt, 50);
    if (this.fini) return;
    const g = this.g;
    this.t += dt; this.invul -= dt;
    // Le chemin
    this.chemin += dt;
    const local = this.chemin - this.etape * ETAPE, fin = 3 * ETAPE;
    if (this.etape < 2 && local >= ETAPE) this.nouvelleEtape(this.etape + 1);
    if (this.chemin >= fin && !this.gardien) this.arriverGardien();
    if (this.gardien && !this.obstacles.length) this.vit = Math.max(0, this.vit - dt * 0.0001);
    this.avance += this.vit * dt;
    for (const f of this.fonds.flat()) f.x = CX + f.i * W - (this.avance * f.v) % W;
    const { x, l } = this.barre, part = Math.min(1, this.chemin / fin);
    this.trait.clear().fillStyle(0x2a1400, 0.6).fillRoundedRect(x - 8, 14, l + 16, 28, 14);
    DECORS.forEach((d, i) => {
      this.trait.fillStyle(d.sol, 0.45).fillRect(x + l * i / 3, 22, l / 3 - 3, 12);
      this.trait.fillStyle(d.sol, 1).fillRect(x + l * i / 3, 22, Phaser.Math.Clamp(part * 3 - i, 0, 1) * (l / 3 - 3), 12);
    });
    this.pion.x = x + l * part;

    this.piloter(dt, 0, this.vent * 0.09);
    g.y = Phaser.Math.Clamp(g.y, 70, H - 60);
    g.setAlpha(this.invul > 0 ? 0.65 + 0.3 * Math.cos(this.invul / 1000 * Math.PI * 4) : 1); // clignote doucement : protégé
    if (this.gagne) { if (this.oeufVole.pris) this.oeufVole.setPosition(g.x + 34, g.y + 26); }
    else this.apparitions(dt, this.chemin - this.etape * ETAPE);
    this.bougerPouvoirs(dt, this.vit);
    this.bougerObstacles(dt);
    if (this.fini) return;
    if (this.cage) {
      const c = this.cage; c.x -= this.vit * dt; c.dedans.setPosition(c.x, c.y); c.coeur.x = c.x;
      if (dist(c, g) < 62) this.liberer(); else if (c.x < -80) { c.dedans.destroy(); this.tuer(c); this.cage = null; }
    }
    this.bougerDragons(dt);
    if (this.fini) return;
    if (this.gardien && !this.gagne) {
      const d = this.gardien; this.oeufVole.setPosition(d.x + 6, d.y + 44);
      this.trait2.clear().fillStyle(0x2a1400, 0.6).fillRoundedRect(d.x - 64, d.y - 100, 128, 16, 8).fillStyle(0xff5ab0, 1).fillRoundedRect(d.x - 61, d.y - 97, Math.max(10, 122 * d.pv / d.pvMax), 10, 5);
    }
    this.bougerTirs(dt, 0, this.vent * 0.05);
    if (this.fini) return;
    this.bougerFruit(dt, this.vit);
    this.ranger();
  }
  apparitions(dt, local) {
    if (this.gardien) return;
    const e = this.etape, sec = [15, 45, 70][e], calme = local > ETAPE - (e === 2 ? 5500 : 500);
    this.changerVent(e === 0 && local > 9000 && local < 13000 ? -1 : e === 0 && local > 20000 && local < 24000 ? 1 : e === 2 && local > 18500 && local < 22000 ? -1 : 0);
    if (!this.presente && local > 6000) { this.presente = true; this.presenter(['glace', 'carapace', 'foudre'][e], sec); }
    if (!this.ami && !this.cageVue && e > 0 && local > 12000) this.poserCage();
    const cage = !this.ami && e > 0 && local > 11000 && local < 17000;
    if ((this.prochainObstacle -= dt) <= 0 && !calme && !cage) {
      this.prochainObstacle = [2800, 2700, 2700][e] * this.calme * (0.85 + Math.random() * 0.3);
      const h = Math.random();
      if (e === 0) this.poser(h < 0.65 ? 'pic' : 'chute');
      if (e === 1) { this.poser('liane'); if (h < 0.4) this.poser('liane', 75); }
      if (e === 2) this.poser(h < 0.6 ? 'lave' : h < 0.8 ? 'pic' : 'chute');
    }
    if (this.gel <= 0 && (this.prochainDragon -= dt) <= 0 && !calme) {
      this.prochainDragon = [2900, 2700, 2500][e] * this.calme; // plus calme après un échec
      this.nouveauDragon(this.special() || (Math.random() < 0.4 ? ['sable', 'feu', 'sable'][e] : 'feu'), sec);
    }
  }
}
