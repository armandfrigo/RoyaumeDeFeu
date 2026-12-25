// Ce qui est commun aux deux mondes : voler, tirer, les pouvoirs, les dragons, le tableau de bord
const POUVOIRS = {
  dard: { nom: 'Dard royal', phrase: 'Dard royal : un éclair bat tous les dragons !', poids: 1, couleur: 0xffd21f },
  gel: { nom: 'Gel', phrase: 'Gel : les ennemis ne bougent plus !', poids: 3, couleur: 0x7fd8ff, duree: 4000 },
  triple: { nom: 'Triple venin', phrase: 'Triple venin : tu craches 3 venins à la fois !', poids: 3, couleur: 0xb6ff5c, duree: 8000 },
  ami: { nom: 'Ami', phrase: 'Appel d\'un ami : un dragon vient t\'aider !', poids: 3, couleur: 0xff8fc4, duree: 12000 }
};
const PEAU_AMI = ['#ffe3f2', '#ff6fb5', '#8a1455'];
// Les dragons à pouvoirs
const SPECIAUX = {
  glace: { peau: ['#ffffff', '#8fd6f2', '#2b6c94'], phrase: 'Dragon de glace : son souffle te ralentit !' },
  carapace: { peau: ['#e0b48a', '#8a5a38', '#3a1f10'], phrase: 'Dragon à carapace : touche-le 3 fois !' },
  foudre: { peau: ['#ffff9a', '#4b3fb0', '#ffd21f'], phrase: 'Dragon de foudre : il brille, puis il fonce !' }
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function dessinsPouvoirs() {
  const rond = (c1, c2, corps) => svg(72, 72, `<defs>${rad('r', ['#ffffff', c1, c2])}</defs><circle cx="36" cy="36" r="32" fill="url(#r)" stroke="#fff" stroke-width="4"/>${corps}
    <path d="M14 28 Q19 14 33 11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const goutte = (x, y) => `<path d="M${x} ${y - 13} Q${x - 9} ${y} ${x - 8} ${y + 5} A8 8 0 0 0 ${x + 8} ${y + 5} Q${x + 9} ${y} ${x} ${y - 13}Z"/>`;
  let flocon = '';
  for (let a = 0; a < 360; a += 60) flocon += `<path d="M36 36 V15 M36 23 l-6 -5 M36 23 l6 -5" transform="rotate(${a} 36 36)"/>`;
  return {
    p_dard: rond('#ffe36b', '#e08a00', '<path d="M42 9 L20 40 H33 L28 63 L53 30 H39Z" fill="#fff8c0" stroke="#7a4300" stroke-width="3" stroke-linejoin="round"/>'),
    p_gel: rond('#8fdcff', '#1f78c8', `<g stroke="#123f7a" stroke-width="8" stroke-linecap="round" fill="none">${flocon}</g><g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none">${flocon}</g>`),
    p_triple: rond('#c9a6ff', '#5a2aa0', `<g fill="#b6ff5c" stroke="#23500a" stroke-width="2.5">${goutte(36, 24)}${goutte(22, 47)}${goutte(50, 47)}</g>`),
    p_ami: rond('#c8f4ff', '#2a8fb8', `<path d="M20 26 L14 10 L30 20Z M52 26 L58 10 L42 20Z" fill="#fff3d0" stroke="#8a1455" stroke-width="2"/><path d="M36 17 C54 17 56 34 50 43 C47 56 42 58 36 58 C30 58 25 56 22 43 C16 34 18 17 36 17Z" fill="#ff6fb5" stroke="#8a1455" stroke-width="2.5"/>
      <circle cx="28" cy="33" r="4.5" fill="#fff"/><circle cx="44" cy="33" r="4.5" fill="#fff"/><circle cx="29" cy="34" r="2.3"/><circle cx="43" cy="34" r="2.3"/><path d="M29 47 Q36 53 43 47" stroke="#8a1455" stroke-width="2.5" fill="none" stroke-linecap="round"/>`),
    ami_0: dragon(PEAU_AMI, 0), ami_1: dragon(PEAU_AMI, 1)
  };
}

function dessinsEnnemis() {
  const dos = {
    glace: '<path d="M22 34 L30 24 L32 32 L40 23 L41 32 L50 27 L47 34 L50 41 L41 36 L40 45 L32 36 L30 44Z" fill="#e8fbff" stroke="#2b6c94" stroke-width="1"/>',
    carapace: '<ellipse cx="35" cy="34" rx="20" ry="15" fill="#6f8f9c" stroke="#23343c" stroke-width="2.5"/><g fill="#a9c4cf" stroke="#23343c" stroke-width="1.5"><path d="M30 27 L40 27 L45 34 L40 41 L30 41 L25 34Z"/><path d="M29 26 L25 32 L17 32 L22 24Z M29 42 L25 36 L17 36 L22 44Z M41 26 L46 32 L53 31 L48 24Z M41 42 L46 36 L53 37 L48 44Z"/></g>',
    foudre: '<path d="M22 37 L33 28 L34 34 L49 30 L37 40 L36 35Z" fill="#fff27a" stroke="#2a1f78" stroke-width="1.2"/>'
  }, d = { givre: svg(32, 32, `<defs>${rad('f', ['#ffffff', '#9be4ff', '#3aa0e0', '#3aa0e0:0'], 0.5)}</defs><circle cx="16" cy="16" r="16" fill="url(#f)"/><path d="M16 5 V27 M6.5 10.5 L25.5 21.5 M25.5 10.5 L6.5 21.5" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`) };
  for (const f of [0, 1]) {
    for (const k in SPECIAUX) d[k + '_' + f] = dragon(SPECIAUX[k].peau, f, dos[k]);
    d['nu_' + f] = dragon(SPECIAUX.carapace.peau, f);
  }
  return d;
}

// Où est le doigt (ou la souris). Ne pas utiliser pointer.worldX : les scènes jamais ouvertes le faussent (position doublée)
const doigtX = p => p.x / Z, doigtY = p => p.y / Z;

class Partie extends Phaser.Scene {
  preparer(x, y, score = 0) {
    this.g = this.volant(x, y, 'gaspar', 8);
    this.dir = new Phaser.Math.Vector2(1, 0);
    this.dragons = []; this.venins = []; this.feux = []; this.fruits = []; this.objets = []; this.amis = []; this.aDire = [];
    Object.assign(this, { score, vies: 3, t: 0, bloque: 0, ralenti: 0, recharge: 0, prochainFruit: 20000, prochainObjet: 9000, pouvoir: null, gel: 0, triple: 0, parle: false, fini: false });
    this.touches = this.input.keyboard.createCursorKeys();
    this.input.keyboard.on('keydown-B', () => this.activer());
    const fx = (tint, add = true) => this.add.particles(0, 0, 'etincelle', {
      speed: { min: 40, max: 200 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.3 / Z, end: 0 },
      alpha: { start: 1, end: 0 }, tint, blendMode: add ? 'ADD' : 'NORMAL', emitting: false
    }).setDepth(9);
    this.fx = { vert: fx([0x9dff2e, 0xeaffb0]), feu: fx([0xff5a00, 0xffd000, 0xff2000]), or: fx([0xffd21f, 0xfff3b0]), glace: fx([0xbfefff, 0xffffff]), fumee: fx([0x555555, 0x888888], false) };
    // Tableau de bord
    this.hud = this.add.graphics().setDepth(9);
    this.hud.fillStyle(0x2a1400, 0.5); this.hud.fillRoundedRect(10, 10, 190, 40, 12); this.hud.fillRoundedRect(W - 150, 10, 140, 40, 12);
    this.txtScore = texte(this, 24, 30, '', 24).setOrigin(0, 0.5);
    this.coeurs = [0, 1, 2].map(i => this.add.image(W - 124 + i * 44, 30, 'coeur').setScale(1 / Z).setDepth(10));
    this.btnSon = texte(this, W - 12, H - 12, '', 16).setOrigin(1, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => Son.basculer());
    // Bouton pause, en haut (ou touche P / Échap)
    this.add.circle(W - 182, 30, 20, 0x2a1400, 0.6).setStrokeStyle(3, 0xffffff, 0.8).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.mettrePause());
    texte(this, W - 182, 30, 'II', 20).setDepth(10.5);
    this.input.keyboard.on('keydown-P', () => this.mettrePause());
    this.input.keyboard.on('keydown-ESC', () => this.mettrePause());
    this.viseur = this.add.image(-50, -50, 'viseur').setScale(1 / Z).setDepth(11);
    // Le gros bouton rond du pouvoir
    this.rond = { x: 74, y: H - 74, r: 52 };
    this.add.circle(this.rond.x, this.rond.y, this.rond.r, 0x2a1400, 0.45).setStrokeStyle(4, 0xffffff, 0.6).setDepth(9.5);
    this.imgPouvoir = this.add.image(this.rond.x, this.rond.y, 'p_gel').setDepth(10).setVisible(false);
    this.lettreB = texte(this, this.rond.x + 46, this.rond.y - 46, 'B', 24).setDepth(10.5);
    this.anneau = this.add.graphics().setDepth(10);
    // Un doigt posé sur un bouton ne fait pas voler Gaspar
    for (const q of this.input.manager.pointers) q.bouton = false;
    this.input.on('pointerdown', (q, dessous) => {
      const surRond = dist({ x: doigtX(q), y: doigtY(q) }, this.rond) < this.rond.r + 8;
      q.bouton = surRond || dessous.length > 0;
      if (surRond) this.activer();
    });
    this.majHud();
  }
  mettrePause() {
    if (this.fini || !this.scene.isActive()) return;
    this.scene.pause(); this.scene.launch('pause', { de: this.scene.key });
  }
  volant(x, y, anim, prof, taille = 1) {
    const o = this.add.sprite(x, y, anim + (anim === 'gaspar' ? '0' : '_0')).setScale(taille / Z).setDepth(prof).play(anim);
    o.ombre = this.add.image(x, y, 'ombre').setScale(taille / Z).setDepth(4);
    return o;
  }
  tuer(o) { for (const x of [o.ombre, o.halo, o.coeur, o.nom]) if (x && x.destroy) x.destroy(); o.destroy(); }
  majHud() {
    this.txtScore.setText('Points : ' + this.score);
    this.coeurs.forEach((c, i) => c.setTexture(i < this.vies ? 'coeur' : 'coeurvide'));
  }
  bulle(x, y, txt, couleur) {
    const t = texte(this, x, y, txt, 22, couleur);
    this.tweens.add({ targets: t, y: y - 45, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }
  annonce(txt) { this.aDire.push(txt); if (!this.parle) this.direSuite(); } // une phrase à la fois
  direSuite() {
    const txt = this.aDire.shift();
    this.parle = !!txt;
    if (!txt) return;
    const t = texte(this, CX, 110, txt, 34, '#fff3b0').setAlpha(0);
    if (t.width > W - 40) t.setScale((W - 40) / t.width);
    this.tweens.add({ targets: t, alpha: 1, duration: 300, hold: 2100, yoyo: true, onComplete: () => { t.destroy(); this.direSuite(); } });
  }
  nouveaute(cle, ...phrases) { // expliquée une seule fois
    const vus = this.registry.get('vus') || {};
    if (vus[cle]) return;
    vus[cle] = true; this.registry.set('vus', vus); phrases.forEach(p => this.annonce(p));
  }
  voile(couleur) { // une lueur douce sur l'écran, jamais un flash
    const v = this.add.rectangle(CX, CY, W, H, couleur, 1).setAlpha(0).setDepth(9);
    this.tweens.add({ targets: v, alpha: 0.18, duration: 250, yoyo: true, onComplete: () => v.destroy() });
  }
  loin(o) { return o.x < -20 || o.x > W + 20 || o.y < -20 || o.y > H + 20; }
  mur() { return false; } // chaque monde dit ce qui arrête le venin et le feu
  cibles() { return this.dragons; }
  dragonProche(de = this.g) {
    let best = null, dmin = Infinity;
    for (const d of this.cibles()) { const e = dist(d, de); if (d.active && e < dmin) { dmin = e; best = d; } }
    return best;
  }

  // ---------- Gaspar ----------
  doigt() { const i = this.input; return [i.mousePointer, i.pointer1, i.pointer2, i.pointer3].find(q => q && q.isDown && !q.bouton); }
  piloter(dt, ventX = 0, ventY = 0) {
    const g = this.g, k = this.touches, p = this.doigt(), souris = this.input.activePointer;
    this.btnSon.setText(Son.coupe ? 'Son : non (M)' : 'Son : oui (M)');
    this.viseur.setPosition(doigtX(p || souris), doigtY(p || souris)).setVisible(p ? true : !souris.wasTouch);
    let vx = 0, vy = 0, tir = k.space.isDown;
    this.ralenti = Math.max(0, this.ralenti - dt);
    if (this.bloque > 0) { this.bloque -= dt; g.setTint(0xff8080); tir = false; }
    else {
      if (this.ralenti > 0) g.setTint(0x7fc8ff); else g.clearTint();
      vx = k.right.isDown - k.left.isDown; vy = k.down.isDown - k.up.isDown;
      if (p) {
        tir = true;
        const dx = doigtX(p) - g.x, dy = doigtY(p) - g.y, d = Math.hypot(dx, dy);
        if (d > 12) { vx = dx / d; vy = dy / d; }
      }
    }
    if (Math.hypot(vx, vy)) {
      const v = this.vitesse();
      this.dir = new Phaser.Math.Vector2(vx, vy).normalize();
      g.x += this.dir.x * v * dt; g.y += this.dir.y * v * dt;
    }
    this.tourner(vx, vy);
    g.x = Phaser.Math.Clamp(g.x + ventX * dt, 20, W - 20); g.y = Phaser.Math.Clamp(g.y + ventY * dt, 20, H - 20);
    // Cracher du venin (à la souris ou au doigt : vers le dragon le plus proche)
    this.recharge -= dt;
    if (tir && this.recharge <= 0) {
      this.recharge = 250;
      const cible = p && this.dragonProche(), a = cible ? Math.atan2(cible.y - g.y, cible.x - g.x) : this.angleTir();
      for (const da of this.triple > 0 ? [-0.22, 0, 0.22] : [0]) this.cracher(g, a + da);
    }
  }
  vitesse() { return this.ralenti > 0 ? 0.11 : 0.26; }
  angleTir() { return this.dir.angle(); }
  tourner() { this.g.rotation = this.dir.angle(); this.g.setFlipY(this.dir.x < 0); }
  cracher(o, a) {
    const v = this.add.image(o.x + Math.cos(a) * 32, o.y + Math.sin(a) * 32, 'venin').setScale(1 / Z).setDepth(9).setBlendMode('ADD');
    v.vx = Math.cos(a) * 0.55; v.vy = Math.sin(a) * 0.55; this.venins.push(v); Son.jouer('venin');
  }

  // ---------- Les pouvoirs ----------
  bougerPouvoirs(dt, defile = 0) {
    if (!this.objets.length && (this.prochainObjet -= dt) <= 0) {
      this.prochainObjet = 14000 + Math.random() * 8000;
      const noms = Object.keys(POUVOIRS).flatMap(n => Array(POUVOIRS[n].poids).fill(n));
      this.poserObjet(noms[Math.floor(Math.random() * noms.length)]);
    }
    for (const o of this.objets) {
      o.x -= defile * dt; o.vie -= dt;
      if (o.vie < 1500) o.alpha = Math.max(0, o.vie / 1500); // s'efface doucement avant de partir
      if (o.vie <= 0 || o.x < -40) o.destroy();
      else if (dist(o, this.g) < 44) {
        const P = POUVOIRS[o.nom];
        this.pouvoir = o.nom; o.destroy(); this.fx.or.explode(24, this.g.x, this.g.y); Son.jouer('fruit');
        this.bulle(this.g.x, this.g.y - 34, P.nom + ' !', '#ffd21f');
        this.nouveaute('p_' + this.pouvoir, P.phrase); this.nouveaute('bouton', 'Appuie sur B ou sur le rond en bas à gauche !');
      }
    }
    this.gel = Math.max(0, this.gel - dt); this.triple = Math.max(0, this.triple - dt);
    this.bougerAmis(dt);
    // Le bouton : l'image du pouvoir, et le temps qui reste autour
    this.imgPouvoir.setVisible(!!this.pouvoir); this.lettreB.setAlpha(this.pouvoir ? 1 : 0.5);
    if (this.pouvoir) this.imgPouvoir.setTexture('p_' + this.pouvoir).setScale((1.22 + 0.08 * Math.sin(this.time.now / 250)) / Z);
    this.anneau.clear();
    const amiT = Math.max(0, ...this.amis.filter(a => a.reste < Infinity).map(a => a.reste));
    [['gel', this.gel], ['triple', this.triple], ['ami', amiT]].filter(x => x[1] > 0).forEach(([n, reste], i) => {
      this.anneau.lineStyle(7, POUVOIRS[n].couleur, 1).beginPath();
      this.anneau.arc(this.rond.x, this.rond.y, this.rond.r + 4 + i * 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, reste / POUVOIRS[n].duree)).strokePath();
    });
  }
  placeObjet() {
    let q;
    do q = { x: Phaser.Math.Between(70, W - 70), y: Phaser.Math.Between(80, H - 70) }; while (dist(q, this.rond) < 130 || this.mur(q, 30));
    return q;
  }
  poserObjet(nom) {
    const { x, y } = this.placeObjet(), o = this.add.image(x, y, 'p_' + nom).setScale(0.1 / Z).setDepth(8.8);
    Object.assign(o, { nom, vie: 10000 }); this.objets.push(o);
    this.tweens.add({ targets: o, scale: 0.9 / Z, duration: 500, ease: 'Back.out' });
    this.nouveaute('objet', 'Attrape la bulle magique : c\'est un pouvoir !');
  }
  activer() {
    const n = this.pouvoir;
    if (!n || this.fini) return;
    this.pouvoir = null;
    if (n === 'dard') this.dardRoyal();
    if (n === 'gel') { this.gel = POUVOIRS.gel.duree; Son.jouer('gel'); for (const d of this.dragons) this.fx.glace.explode(10, d.x, d.y); }
    if (n === 'triple') { this.triple = POUVOIRS.triple.duree; Son.jouer('record'); }
    if (n === 'ami') { this.ajouterAmi(-60, this.g.y, POUVOIRS.ami.duree); Son.jouer('fruit'); }
  }
  dardRoyal() {
    Son.jouer('eclair'); this.voile(0xffd21f);
    const e = this.add.graphics().setDepth(9.2).setBlendMode('ADD').setAlpha(0), g = this.g;
    for (const d of [...this.dragons]) {
      const pts = [], n = 7, nx = -(d.y - g.y), ny = d.x - g.x, l = Math.hypot(nx, ny) || 1;
      for (let i = 0; i <= n; i++) {
        const o = i % n ? (Math.random() - 0.5) * 46 : 0;
        pts.push({ x: g.x + (d.x - g.x) * i / n + nx / l * o, y: g.y + (d.y - g.y) * i / n + ny / l * o });
      }
      e.lineStyle(12, 0xffb400, 0.45).strokePoints(pts); e.lineStyle(4, 0xfff3b0, 1).strokePoints(pts);
      this.score += 10; this.bulle(d.x, d.y - 22, '+10', '#ffd21f'); this.battre(d);
    }
    this.tweens.add({ targets: e, alpha: 1, duration: 150, hold: 350, yoyo: true, onComplete: () => e.destroy() });
    this.ranger(); this.majHud();
  }
  // Le dragon ami : tout rose, dans une lueur, avec un cœur au-dessus de lui
  ajouterAmi(x, y, reste) {
    const a = this.volant(x, y, 'ami', 7.9, 1.05);
    Object.assign(a, { reste, recharge: 500, cote: this.amis.length % 2 ? 1 : -1 });
    a.halo = this.add.image(x, y, 'etincelle').setScale(8 / Z).setTint(0xffd0ea).setAlpha(0.6).setDepth(7.8);
    a.coeur = this.add.image(x, y, 'coeur').setScale(0.8 / Z).setDepth(9);
    a.nom = texte(this, x, y, 'Ami', 16, '#ffd0ea').setDepth(9);
    this.amis.push(a);
  }
  bougerAmis(dt) {
    for (const a of this.amis) {
      a.reste -= dt;
      const f = Math.min(1, dt * 0.005), part = a.reste <= 0;
      if (part) { a.x -= 0.5 * dt; a.y -= 0.2 * dt; }
      else { a.x += (this.g.x - 62 - a.x) * f; a.y += (this.g.y + a.cote * 52 - a.y) * f; }
      const cible = !part && this.dragonProche(a), r = part ? Math.PI : cible ? Math.atan2(cible.y - a.y, cible.x - a.x) : 0;
      a.rotation = r; a.setFlipY(Math.abs(r) > Math.PI / 2);
      a.halo.setPosition(a.x, a.y); a.ombre.setPosition(a.x + 14, a.y + 22); a.coeur.setPosition(a.x - 20, a.y - 38); a.nom.setPosition(a.x + 10, a.y - 38);
      if (cible && (a.recharge -= dt) <= 0) { a.recharge = 500; this.cracher(a, r); }
      if (part && a.x < -60) this.tuer(a);
    }
    this.amis = this.amis.filter(a => a.active);
  }

  // ---------- Les dragons ennemis ----------
  bougerDragons(dt, cadence = 1) {
    if (this.gel > 0) { // bloqués : ils clignotent doucement, une fois par seconde
      const f = 0.5 + 0.5 * Math.sin(this.time.now / 1000 * Math.PI * 2);
      for (const d of this.dragons) { d.anims.pause(); d.setTint(Phaser.Display.Color.GetColor(110 + 100 * f, 190 + 50 * f, 255)); d.gele = true;
        this.anneau.fillStyle(0xbfefff, 0.25 + 0.2 * f).fillCircle(d.x, d.y, d.r || 36).lineStyle(3, 0xffffff, 0.8).strokeCircle(d.x, d.y, d.r || 36);
      }
      return;
    }
    for (const d of this.dragons) {
      if (d.gele) { d.gele = false; d.anims.resume(); d.clearTint(); }
      this.bougerDragon(d, dt);
      d.ombre.setPosition(d.x + 14, d.y + 22);
      if ((d.feu -= dt) <= 0) {
        d.feu = (2000 + Math.random() * 2500) / cadence;
        if (dist(d, this.g) < 380) this.souffler(d);
      }
      if (this.dragonArrive(d)) return;
    }
  }
  nouveauDragon(type, sec) {
    const { x, y } = this.entree(), agg = this.agressivite(), S = SPECIAUX[type];
    let d;
    if (type === 'feu') { const pv = Phaser.Math.Between(1, sec < 40 ? 1 : sec < 90 ? 2 : 3); d = this.volant(x, y, 'dragon' + pv, 6, 1.25); d.pv = pv; d.change = true; }
    else if (type === 'sable') { d = this.volant(x, y, 'sable', 6, 1.1); d.pv = 1; d.zig = Math.random() * 6; }
    else if (type === 'nuit') { d = this.volant(x, y, 'nuit', 8.7, 1.25); d.pv = 2; this.tweens.add({ targets: d, alpha: { from: 0.3, to: 0.95 }, yoyo: true, repeat: -1, duration: 700 }); }
    else if (S) { d = this.volant(x, y, type, 6, 1.35); d.pv = 1; if (type === 'carapace') d.carapace = 2; }
    else { d = this.volant(x, y, 'roi', 6, 2.6); d.pv = 8 + this.jour * 2; d.roi = true; d.r = 55; d.degats = 2; }
    d.vit = (d.roi ? 0.025 : Math.min(0.16, 0.04 + sec * 0.0011) * (0.8 + Math.random() * 0.4)) * agg * (type === 'nuit' ? 1.3 : 1);
    d.type = type; d.feu = type === 'foudre' ? Infinity : 1500 + Math.random() * 2500; this.viser(d);
    this.dragons.push(d);
    return d;
  }
  viser(d) { const b = this.but(d); d.rotation = Math.atan2(b.y - d.y, b.x - d.x); d.setFlipY(b.x < d.x); }
  presenter(type, sec) { // un nouveau dragon à pouvoir arrive, avec sa phrase
    const connus = this.registry.get('ennemis') || [];
    if (connus.includes(type)) return;
    this.registry.set('ennemis', [...connus, type]);
    this.nouveauDragon(type, sec); this.nouveaute('e_' + type, SPECIAUX[type].phrase);
  }
  special() { // un dragon sur quatre a un pouvoir, parmi ceux déjà présentés
    const connus = this.registry.get('ennemis') || [];
    return connus.length && Math.random() < 0.25 ? connus[Math.floor(Math.random() * connus.length)] : null;
  }
  foudrePrete(d) { return dist(d, this.but(d)) < 270; }
  bougerDragon(d, dt) {
    if (d.type === 'foudre') {
      if (!d.brille && this.foudrePrete(d)) { // il s'arrête et brille
        d.brille = 1400; Son.jouer('charge');
        d.halo = this.add.image(d.x, d.y, 'etincelle').setTint(0xffe14a).setDepth(5.9).setAlpha(0);
      }
      if (d.brille > 0) {
        d.brille -= dt; const f = 1 - Math.max(0, d.brille) / 1400;
        d.halo.setAlpha(0.3 + 0.6 * f).setScale((5 + 6 * f) / Z);
        if (d.brille > 400) this.viser(d); // puis il ne change plus de direction
        if (d.brille > 0) return;
        d.brille = -1; d.vit = 0.42;
      }
      if (d.halo) d.halo.setPosition(d.x, d.y);
    }
    const lat = d.zig !== undefined ? Math.cos(d.zig + this.t * 0.005) * 0.15 : 0;
    d.x += (Math.cos(d.rotation) * d.vit - Math.sin(d.rotation) * lat) * dt;
    d.y += (Math.sin(d.rotation) * d.vit + Math.cos(d.rotation) * lat) * dt;
  }
  dragonArrive() { return false; }
  souffler(d) {
    const a = Math.atan2(this.g.y - d.y, this.g.x - d.x);
    const glace = d.type === 'glace', gros = d.roi || d.gardien;
    for (const da of gros ? [-0.3, 0, 0.3] : [0]) {
      const x = d.x + Math.cos(a) * 30, y = d.y + Math.sin(a) * 30;
      const f = this.add.image(x, y, glace ? 'givre' : 'feu').setScale((gros ? 1.6 : glace ? 1.2 : 1) / Z).setDepth(9).setBlendMode(glace ? 'NORMAL' : 'ADD');
      f.givre = glace; f.vx = Math.cos(a + da) * 0.22; f.vy = Math.sin(a + da) * 0.22; this.feux.push(f);
      this.fx[glace ? 'glace' : 'feu'].explode(6, x, y);
    }
  }
  battre(d) {
    this.fx.feu.explode(d.roi || d.gardien ? 80 : 25, d.x, d.y); this.fx.fumee.explode(10, d.x, d.y); this.tuer(d); Son.jouer('battu');
    if (d.roi) { this.score += 50; this.annonce('Bravo ! Le Grand Dragon est battu : +50'); }
  }
  toucher(d) { // un venin touche un dragon
    if (d.carapace > 0) {
      Son.jouer('cling'); this.fx.glace.explode(6, d.x, d.y);
      this.bulle(d.x, d.y - 26, --d.carapace ? 'Cling !' : 'Carapace cassée !', '#d8ecf5');
      if (!d.carapace) d.play('nu');
      return;
    }
    this.score += 10; this.bulle(d.x, d.y - 22, '+10', '#b6ff5c'); this.fx.vert.explode(12, d.x, d.y);
    if (--d.pv <= 0) this.battre(d);
    else {
      Son.jouer('touche');
      if (d.change) d.play('dragon' + d.pv);
      d.setTint(0xffb0b0); this.time.delayedCall(80, () => d.active && d.clearTint());
    }
    this.majHud();
  }
  bougerTirs(dt, ventX = 0, ventY = 0) {
    const g = this.g;
    for (const v of this.venins) {
      v.x += (v.vx + ventX) * dt; v.y += (v.vy + ventY) * dt;
      if (this.loin(v)) { v.destroy(); continue; }
      if (this.mur(v)) { this.fx.vert.explode(5, v.x, v.y); v.destroy(); continue; }
      const d = this.cibles().find(d => d.active && dist(d, v) < (d.r || 28));
      if (d) { v.destroy(); this.toucher(d); }
    }
    for (const f of this.feux) {
      f.x += (f.vx + ventX) * dt; f.y += (f.vy + ventY) * dt; f.rotation += dt * 0.01;
      if (this.loin(f)) f.destroy();
      else if (this.mur(f)) { this.fx.fumee.explode(5, f.x, f.y); f.destroy(); }
      else if (dist(f, g) < 24) this.feuTouche(f);
    }
    g.ombre.setPosition(g.x + 14, g.y + 22);
  }
  feuTouche(f) { // le feu bloque Gaspar une seconde
    if (f.givre) { // le souffle de glace ralentit Gaspar deux secondes
      f.destroy(); this.ralenti = 2000; Son.jouer('gel');
      this.fx.glace.explode(12, this.g.x, this.g.y); return this.bulle(this.g.x, this.g.y - 30, 'Brrr !', '#bfefff');
    }
    if (this.bloque > 0) return;
    f.destroy(); this.bloque = 1000; Son.jouer('aie');
    this.fx.fumee.explode(12, this.g.x, this.g.y); this.bulle(this.g.x, this.g.y - 30, 'Aïe !', '#ffa040');
  }
  bougerFruit(dt, defile = 0) { // fruit du dragon surprise
    if ((this.prochainFruit -= dt) <= 0) {
      this.prochainFruit = 18000 + Math.random() * 12000;
      const { x, y } = this.placeObjet(), m = this.add.image(x, y, 'fruit').setScale(4 / Z).setAlpha(0).setDepth(9);
      m.vie = 7000; this.tweens.add({ targets: m, scale: 1.2 / Z, alpha: 1, duration: 900, ease: 'Bounce' });
      this.fruits.push(m);
    }
    for (const m of this.fruits) {
      m.vie -= dt; m.x -= defile * dt;
      if (m.vie < 2000) m.visible = Math.floor(m.vie / 250) % 2 === 0;
      if (m.vie <= 0) m.destroy();
      else if (m.alpha > 0.8 && dist(m, this.g) < 32) {
        this.fx.or.explode(30, m.x, m.y); m.destroy(); Son.jouer('fruit');
        if (this.vies < 3) { this.vies++; this.majHud(); this.bulle(m.x, m.y, '+1 vie !', '#ffd21f'); }
        else this.bulle(m.x, m.y, 'Miam !', '#ffd21f');
      }
    }
  }
  ranger() { for (const l of ['dragons', 'venins', 'feux', 'fruits', 'objets']) this[l] = this[l].filter(o => o.active); }
}

// L'écran de pause : continuer la partie ou la recommencer
class Pause extends Phaser.Scene {
  constructor() { super('pause'); }
  create({ de }) {
    this.cameras.main.setZoom(Z).centerOn(CX, CY);
    const musique = Son.ambiance; Son.changer('Silence');
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.55);
    texte(this, CX, 190, 'Pause', 64, '#ffd21f');
    const continuer = () => { Son.changer(musique); this.scene.resume(de); this.scene.stop(); };
    bouton(this, CX, 300, 'Continuer', continuer);
    bouton(this, CX, 380, 'Recommencer', () => { Son.changer(musique); this.scene.stop(de); nouvellePartie(this, de === 'quete' ? 2 : 1); });
    texte(this, CX, 460, 'Touche P ou Échap pour continuer', 18);
    this.input.keyboard.once('keydown-P', continuer); this.input.keyboard.once('keydown-ESC', continuer);
  }
}
