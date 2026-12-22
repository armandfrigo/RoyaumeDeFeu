// Gaspard, gardien du guêpier
// La largeur s'adapte à l'écran (paysage de téléphone, écran large) pour remplir tout l'écran
const H = 600, CY = H / 2, W = Math.round(Math.min(1300, Math.max(800, H * innerWidth / innerHeight))), CX = W / 2;
const Z = 2; // finesse de l'image : tout est dessiné 2 fois plus grand
const CLE = 'gaspard-meilleur-score';
const meilleur = () => +localStorage.getItem(CLE) || 0;
const POLICE = "'Trebuchet MS', Verdana, sans-serif";

function texte(s, x, y, txt, taille = 24, couleur = '#fff') {
  return s.add.text(x, y, txt, {
    fontFamily: POLICE, fontSize: taille + 'px', fontStyle: 'bold', color: couleur, align: 'center',
    stroke: '#3b1d00', strokeThickness: Math.max(4, taille / 7), resolution: Z
  }).setOrigin(0.5).setShadow(2, 3, 'rgba(0,0,0,.45)', 4, true, true).setDepth(10);
}

// ---------- Dessins (en SVG, aucune image à télécharger) ----------
const svg = (w, h, corps) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * Z}" height="${h * Z}" viewBox="0 0 ${w} ${h}">${corps}</svg>`;
const rad = (id, stops, c = 0.4) => `<radialGradient id="${id}" cx="${c}" cy="${c}" r="${c < 0.5 ? 0.75 : 0.5}">` +
  stops.map((s, i) => { const [col, op = 1] = s.split(':'); return `<stop offset="${i / (stops.length - 1)}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('') + '</radialGradient>';

function gaspard(f) {
  const ry = f ? 5 : 11, dy = f ? 9 : 14;
  return svg(84, 60, `<defs>${rad('c', ['#fff8b0', '#ffd21f', '#d98e00'])}${rad('t', ['#fffbd0', '#ffd21f', '#c77d00'])}
  <linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#9fd3ff" stop-opacity=".45"/></linearGradient>
  <clipPath id="k"><ellipse cx="36" cy="30" rx="24" ry="11"/></clipPath></defs>
  <g fill="url(#a)" stroke="#6b8fb3" stroke-width="1">
   <ellipse cx="26" cy="${30 - dy + 2}" rx="11" ry="${ry - 2}"/><ellipse cx="26" cy="${30 + dy - 2}" rx="11" ry="${ry - 2}"/>
   <ellipse cx="38" cy="${30 - dy}" rx="16" ry="${ry}"/><ellipse cx="38" cy="${30 + dy}" rx="16" ry="${ry}"/></g>
  <path d="M15 25 L1 30 L15 35Z" fill="#1a1a1a"/>
  <ellipse cx="36" cy="30" rx="24" ry="11" fill="url(#c)" stroke="#6b4300"/>
  <g clip-path="url(#k)" fill="#1a1a1a"><rect x="17" y="15" width="5" height="30"/><rect x="27" y="15" width="5" height="30"/><rect x="37" y="15" width="5" height="30"/><rect x="47" y="15" width="4" height="30"/></g>
  <path d="M61 21 L55 12 L66 19Z M61 39 L55 48 L66 41Z" fill="#1a1a1a"/>
  <circle cx="65" cy="30" r="11" fill="url(#t)" stroke="#6b4300"/>
  <path d="M73 25 Q79 18 82 13 M73 35 Q79 42 82 47" stroke="#111" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <circle cx="70" cy="24.5" r="3.6" fill="#111"/><circle cx="70" cy="35.5" r="3.6" fill="#111"/>
  <circle cx="71" cy="23.5" r="1.3" fill="#fff"/><circle cx="71" cy="34.5" r="1.3" fill="#fff"/>`);
}

function dragon([c1, c2, c3], f) {
  const aile = `<path d="M30 31 L23 4 Q30 12 35 9 Q40 16 46 13 Q47 24 44 31Z" fill="${c2}" fill-opacity=".9" stroke="${c3}" stroke-width="1.2"/><path d="M31 30 L35 9 M38 30 L46 13" stroke="${c3}" stroke-width="1"/>`;
  return svg(80, 68, `<defs>${rad('c', [c1, c2])}</defs>
  <g transform="translate(0 34) scale(1 ${f ? 0.55 : 1}) translate(0 -34)">${aile}<g transform="matrix(1 0 0 -1 0 68)">${aile}</g></g>
  <path d="M24 34 Q14 27 6 34" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M9 29 L0 34 L9 39Z" fill="${c3}"/>
  <ellipse cx="36" cy="34" rx="18" ry="10" fill="url(#c)" stroke="${c3}"/>
  <path d="M22 31 L28 34 L22 37Z M30 31 L36 34 L30 37Z M38 31 L44 34 L38 37Z" fill="${c3}"/>
  <path d="M54 28 L47 21 L59 27Z M54 40 L47 47 L59 41Z" fill="#f5e6c8" stroke="${c3}" stroke-width=".8"/>
  <ellipse cx="58" cy="34" rx="11" ry="8" fill="url(#c)" stroke="${c3}"/><ellipse cx="67" cy="34" rx="6" ry="5" fill="url(#c)" stroke="${c3}"/>
  <circle cx="61" cy="29.5" r="2.6" fill="#ffe600" stroke="#000" stroke-width=".6"/><circle cx="61" cy="38.5" r="2.6" fill="#ffe600" stroke="#000" stroke-width=".6"/>
  <circle cx="71" cy="32" r="1" fill="#300"/><circle cx="71" cy="36" r="1" fill="#300"/>`);
}

function fond() {
  let d = '', p = '', c = '', r = '';
  for (let i = 0; i < 6; i++) { const y = 30 + i * 110; d += `<path d="M-20 ${y} Q${W / 4} ${y - 45} ${W / 2 + 20} ${y} T${W + 60} ${y} L${W + 60} ${y + 34} Q${W / 2 + 20} ${y + 12} -20 ${y + 34}Z"/>`; }
  for (let i = 0; i < 50; i++) p += `<ellipse cx="${Math.random() * W}" cy="${Math.random() * H}" rx="${1 + Math.random() * 2.5}" ry="${1 + Math.random() * 1.5}"/>`;
  for (const [x, y] of [[90, 120], [700, 90], [130, 480], [690, 470], [560, 300]].map(([x, y]) => [x * W / 800, y])) {
    c += `<ellipse cx="${x + 10}" cy="${y + 46}" rx="22" ry="6" fill="#000" opacity=".18"/>
    <g fill="url(#v)" stroke="#2f5a1a" stroke-width="1.2"><rect x="${x - 6}" y="${y}" width="12" height="46" rx="6"/>
    <path d="M${x - 6} ${y + 26} h-8 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 8 0 v6 h4Z M${x + 6} ${y + 20} h8 a4 4 0 0 0 4 -4 v-12 a4 4 0 0 0 -8 0 v8 h-4Z"/></g>`;
  }
  for (const [x, y, s] of [[250, 90, 1], [520, 520, 1.3], [60, 300, 0.8], [740, 250, 1.1], [300, 520, 0.7]].map(([x, y, t]) => [x * W / 800, y, t]))
    r += `<ellipse cx="${x + 4}" cy="${y + 6}" rx="${16 * s}" ry="${8 * s}" fill="#000" opacity=".15"/><ellipse cx="${x}" cy="${y}" rx="${15 * s}" ry="${10 * s}" fill="url(#r)"/>`;
  return svg(W, H, `<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e1a6"/><stop offset=".5" stop-color="#e9c07a"/><stop offset="1" stop-color="#d49f55"/></linearGradient>
  <linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset="1" stop-color="#c48a45"/></linearGradient>
  <linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fc25a"/><stop offset="1" stop-color="#3f7a28"/></linearGradient>
  ${rad('r', ['#d8b98a', '#a07a4a', '#6e5030'])}${rad('n', ['#000:0', '#000:0', '#5a3000:.45'], 0.5)}</defs>
  <rect width="${W}" height="${H}" fill="url(#s)"/><g fill="url(#d)" opacity=".5">${d}</g>
  <g fill="#9a7040" opacity=".35">${p}</g>${r}${c}<rect width="${W}" height="${H}" fill="url(#n)"/>`);
}

function guepier() {
  let bandes = '';
  for (let y = 28; y < 140; y += 16) bandes += `<path d="M5 ${y} Q40 ${y - 12} 75 ${y} T145 ${y}"/>`;
  return svg(150, 150, `<defs>${rad('n', ['#f2e8d0', '#c9b28a', '#7d6240'])}${rad('o', ['#000:.45', '#000:0'], 0.5)}<clipPath id="k"><circle cx="75" cy="75" r="60"/></clipPath></defs>
  <circle cx="82" cy="84" r="68" fill="url(#o)"/><circle cx="75" cy="75" r="61" fill="url(#n)" stroke="#6e5535" stroke-width="2"/>
  <g clip-path="url(#k)" stroke="#9c7f55" stroke-width="2.5" fill="none" opacity=".7">${bandes}</g>
  <ellipse cx="75" cy="100" rx="16" ry="11" fill="#6e5535"/><ellipse cx="75" cy="101" rx="12" ry="8" fill="#1f1205"/>`);
}

function buissons() {
  let b = '';
  for (const [x, y] of [[-72, -28], [-58, 42], [2, 74], [62, 46], [76, -18], [34, -66], [-34, -66]]) {
    const X = x + 100, Y = y + 100;
    b += `<circle cx="${X - 9}" cy="${Y + 4}" r="14"/><circle cx="${X + 9}" cy="${Y + 3}" r="13"/><circle cx="${X}" cy="${Y - 7}" r="15"/>`;
  }
  return svg(200, 200, `<defs>${rad('b', ['#b5d47a', '#6b8e23', '#334d0e'])}</defs><g fill="url(#b)" stroke="#2c420c" stroke-width=".8">${b}</g>`);
}

// Autres dragons : des sables (zigzag), de nuit (presque invisibles), et le Grand Dragon du soir
const AUTRES = { sable: ['#fff0c0', '#c9a25a', '#6b4e1e'], nuit: ['#9aa6ff', '#232a7a', '#05071f'], roi: ['#ffd75e', '#8b0000', '#2a0000'] };

function dessins() {
  const couleurs = [['#ffc061', '#e8590c', '#7a2800'], ['#ff7b7b', '#c1121f', '#5c0000'], ['#d49bff', '#6a1b9a', '#2d0045']];
  const d = {
    fond: fond(), guepier: guepier(), buissons: buissons(), gaspard0: gaspard(0), gaspard1: gaspard(1),
    venin: svg(22, 22, `<defs>${rad('v', ['#f4ffd0', '#9dff2e', '#3fbf00:0'], 0.5)}</defs><circle cx="11" cy="11" r="11" fill="url(#v)"/>`),
    feu: svg(28, 28, `<defs>${rad('f', ['#fffbe0', '#ffd000', '#ff5a00', '#ff2000:0'], 0.5)}</defs><circle cx="14" cy="14" r="14" fill="url(#f)"/>`),
    etincelle: svg(16, 16, `<defs>${rad('e', ['#fff', '#fff:0'], 0.5)}</defs><circle cx="8" cy="8" r="8" fill="url(#e)"/>`),
    ombre: svg(60, 30, `<defs>${rad('o', ['#000:.35', '#000:0'], 0.5)}</defs><ellipse cx="30" cy="15" rx="30" ry="15" fill="url(#o)"/>`),
    nuage: svg(320, 200, `<defs>${rad('o', ['#000:.14', '#000:0'], 0.5)}</defs><ellipse cx="160" cy="100" rx="160" ry="100" fill="url(#o)"/>`),
    miel: svg(34, 44, `<defs>${rad('m', ['#fff3b0', '#ffc21a', '#b86b00'], 0.35)}${rad('g', ['#ffe680:.8', '#ffe680:0'], 0.5)}</defs>
      <circle cx="17" cy="26" r="17" fill="url(#g)"/><path d="M17 3 Q7 18 7 27 A10 10 0 0 0 27 27 Q27 18 17 3Z" fill="url(#m)" stroke="#8a5000"/>
      <ellipse cx="13" cy="25" rx="2.5" ry="5" fill="#fff" opacity=".7"/>`),
    coeur: svg(28, 26, `<defs>${rad('h', ['#ff9a9a', '#e01e37', '#8a0012'])}</defs><path d="M14 24 C-6 10 4 -4 14 6 C24 -4 34 10 14 24Z" fill="url(#h)" stroke="#5a0010" stroke-width="1.5"/>`),
    coeurvide: svg(28, 26, `<path d="M14 24 C-6 10 4 -4 14 6 C24 -4 34 10 14 24Z" fill="#000" fill-opacity=".25" stroke="#fff" stroke-opacity=".7" stroke-width="1.5"/>`)
  };
  couleurs.forEach((c, i) => { d['dragon' + (i + 1) + '_0'] = dragon(c, 0); d['dragon' + (i + 1) + '_1'] = dragon(c, 1); });
  for (const [k, c] of Object.entries(AUTRES)) { d[k + '_0'] = dragon(c, 0); d[k + '_1'] = dragon(c, 1); }
  d.rocher = svg(80, 70, `<defs>${rad('r', ['#e0c49a', '#a8784a', '#5e3f22'])}</defs><ellipse cx="44" cy="44" rx="36" ry="22" fill="#000" opacity=".2"/>
    <path d="M8 40 L14 18 L30 8 L52 10 L70 22 L72 44 L56 58 L24 58Z" fill="url(#r)" stroke="#4a3018" stroke-width="1.5"/>
    <path d="M30 8 L34 30 L14 18 M34 30 L52 10 M34 30 L56 58 M34 30 L70 22" stroke="#4a3018" stroke-width="1" opacity=".5" fill="none"/>`);
  d.soleil = svg(30, 30, `<circle cx="15" cy="15" r="8" fill="#ffd21f" stroke="#e08a00" stroke-width="1.5"/><path d="M15 1v5M15 24v5M1 15h5M24 15h5M5 5l3.5 3.5M21.5 21.5L25 25M5 25l3.5-3.5M21.5 8.5L25 5" stroke="#ffd21f" stroke-width="2.5" stroke-linecap="round"/>`);
  d.lune = svg(30, 30, `<path d="M20 3 A12 12 0 1 0 27 21 A9 9 0 1 1 20 3Z" fill="#fff5c0" stroke="#c9b060" stroke-width="1.5"/>`);
  d.viseur = svg(40, 40, `<g fill="none" stroke-linecap="round"><circle cx="20" cy="20" r="13" stroke="#000" stroke-width="6"/><circle cx="20" cy="20" r="13" stroke="#b6ff5c" stroke-width="3"/>
    <path d="M20 1v10M20 29v10M1 20h10M29 20h10" stroke="#000" stroke-width="6"/><path d="M20 2v9M20 29v9M2 20h9M29 20h9" stroke="#fff" stroke-width="3"/></g><circle cx="20" cy="20" r="3" fill="#ff2e63"/>`);
  return d;
}

function decor(s) {
  s.cameras.main.setZoom(Z).centerOn(CX, CY);
  s.add.image(CX, CY, 'fond').setScale(1 / Z);
  for (const y of [150, 430]) { // ombres de nuages qui passent
    const n = s.add.image(-200 + Math.random() * 600, y, 'nuage').setScale(1 / Z).setDepth(1);
    s.tweens.add({ targets: n, x: W + 200, duration: 30000 + Math.random() * 20000, repeat: -1, onRepeat: () => (n.x = -200) });
  }
}

// ---------- Scènes ----------
class Chargement extends Phaser.Scene {
  constructor() { super('chargement'); }
  create() {
    const liste = Object.entries(dessins());
    let reste = liste.length;
    for (const [cle, code] of liste) {
      const img = new Image();
      img.onload = () => {
        this.textures.addImage(cle, img);
        if (--reste) return;
        this.anims.create({ key: 'gaspard', frames: [{ key: 'gaspard0' }, { key: 'gaspard1' }], frameRate: 14, repeat: -1 });
        for (const k of Object.keys(AUTRES)) this.anims.create({ key: k, frames: [{ key: k + '_0' }, { key: k + '_1' }], frameRate: k === 'roi' ? 4 : 9, repeat: -1 });
        for (const i of [1, 2, 3]) this.anims.create({ key: 'dragon' + i, frames: [{ key: `dragon${i}_0` }, { key: `dragon${i}_1` }], frameRate: 7, repeat: -1 });
        this.scene.start('menu');
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code);
    }
  }
}

class Menu extends Phaser.Scene {
  constructor() { super('menu'); }
  create() {
    decor(this);
    const ny = 245;
    this.add.image(CX, ny, 'guepier').setScale(1 / Z).setDepth(2);
    this.add.image(CX, ny, 'buissons').setScale(1 / Z).setDepth(3);
    const g = this.add.sprite(0, 0, 'gaspard0').setScale(1.5 / Z).setDepth(8).play('gaspard');
    const o = this.add.image(0, 0, 'ombre').setScale(1.4 / Z).setDepth(4);
    this.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 6000, repeat: -1, onUpdate: t => {
      const a = t.getValue();
      g.setPosition(CX + Math.cos(a) * 140, ny + Math.sin(a) * 85); o.setPosition(g.x + 14, g.y + 22);
      g.rotation = Math.atan2(Math.cos(a) * 85, -Math.sin(a) * 140); g.setFlipY(Math.sin(a) > 0);
    } });
    texte(this, CX, 62, 'Gaspard, gardien du guêpier', 44, '#ffd21f');
    const pan = this.add.graphics().setDepth(9);
    pan.fillStyle(0x2a1400, 0.55); pan.fillRoundedRect(CX - 305, 350, 610, 195, 18);
    texte(this, CX, 448, [
      'Protège le guêpier des dragons de feu !',
      'Flèches : voler       Espace : cracher du venin',
      'Sur tablette : pose ton doigt pour voler et cracher',
      'Attrape le miel doré pour gagner une vie.',
      'Attention : le soir et la nuit, les dragons sont plus forts !',
      'Meilleur score : ' + meilleur()
    ], 20).setLineSpacing(4);
    const go = texte(this, CX, 563, 'Appuie sur Espace ou touche l\'écran', 26, '#b6ff5c');
    this.tweens.add({ targets: go, alpha: 0.35, yoyo: true, repeat: -1, duration: 650 });
    Son.changer('Menu');
    texte(this, W - 12, H - 14, 'M : couper le son', 14).setOrigin(1, 1);
    const start = () => { // plein écran quand c'est possible (pas sur iPhone)
      if (this.scale.fullscreen.available && matchMedia('(pointer: coarse)').matches) this.scale.startFullscreen();
      this.scene.start('jeu');
    };
    this.input.keyboard.once('keydown-SPACE', start);
    this.input.once('pointerdown', start);
  }
}

// La journée dure 80 secondes : matin, midi, soir, nuit
const JOUR = 80;
const PHASES = [['Matin', 0], ['Midi', 20], ['Soir', 40], ['Nuit', 55]];
const LUMIERE = [[0, 0xff9a40, 0.22], [12, 0xffffff, 0], [38, 0xffffff, 0], [46, 0xff6a20, 0.25], [55, 0x101a50, 0.55], [76, 0x101a50, 0.55], [80, 0xff9a40, 0.22]];

class Jeu extends Phaser.Scene {
  constructor() { super('jeu'); }
  create() {
    decor(this);
    this.add.image(CX, CY, 'guepier').setScale(1 / Z).setDepth(2);
    this.add.image(CX, CY, 'buissons').setScale(1 / Z).setDepth(3);
    // Les rochers : ils arrêtent Gaspard, le venin et le feu
    this.rochers = [];
    while (this.rochers.length < 3) {
      const x = Phaser.Math.Between(80, W - 80), y = Phaser.Math.Between(90, H - 70);
      if (Math.hypot(x - CX, y - CY) < 170 || this.rochers.some(r => Math.hypot(r.x - x, r.y - y) < 160)) continue;
      this.add.image(x, y, 'rocher').setScale(1 / Z).setDepth(3);
      this.rochers.push({ x, y, r: 30 });
    }
    this.g = this.volant(CX, CY - 110, 'gaspard', 8);
    this.dir = new Phaser.Math.Vector2(1, 0);
    this.dragons = []; this.venins = []; this.feux = []; this.miels = [];
    Object.assign(this, { score: 0, vies: 3, t: 0, bloque: 0, recharge: 0, prochainDragon: 1000, prochainMiel: 20000, phase: '', tempete: 0, roiDans: -1 });
    this.touches = this.input.keyboard.createCursorKeys();
    // Lumière du jour et de la nuit
    this.ciel = this.add.rectangle(CX, CY, W, H, 0xffffff, 0).setDepth(8.5);
    this.halo = this.add.image(CX, CY, 'etincelle').setScale(14 / Z).setBlendMode('ADD').setAlpha(0).setDepth(8.6).setTint(0xfff0a0);
    const fx = (tint, add = true) => this.add.particles(0, 0, 'etincelle', {
      speed: { min: 40, max: 200 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.3 / Z, end: 0 },
      alpha: { start: 1, end: 0 }, tint, blendMode: add ? 'ADD' : 'NORMAL', emitting: false
    }).setDepth(9);
    this.fx = { vert: fx([0x9dff2e, 0xeaffb0]), feu: fx([0xff5a00, 0xffd000, 0xff2000]), or: fx([0xffd21f, 0xfff3b0]), fumee: fx([0x555555, 0x888888], false) };
    this.sable = this.add.particles(0, 0, 'etincelle', {
      x: -10, y: { min: 0, max: H }, speedX: { min: 400, max: 700 }, speedY: { min: -40, max: 40 }, lifespan: 2000,
      scale: { min: 0.3 / Z, max: 0.8 / Z }, tint: [0xe8c98a, 0xc9a25a], alpha: 0.8, frequency: 8, emitting: false
    }).setDepth(9);
    // Tableau de bord
    const hud = this.add.graphics().setDepth(9);
    hud.fillStyle(0x2a1400, 0.5); hud.fillRoundedRect(10, 10, 190, 40, 12); hud.fillRoundedRect(W - 150, 10, 140, 40, 12); hud.fillRoundedRect(CX - 110, 10, 220, 40, 12);
    this.txtScore = texte(this, 24, 30, '', 24).setOrigin(0, 0.5);
    this.icone = this.add.image(CX - 88, 30, 'soleil').setScale(1 / Z).setDepth(10);
    this.txtPhase = texte(this, CX + 12, 30, '', 22);
    this.coeurs = [0, 1, 2].map(i => this.add.image(W - 124 + i * 44, 30, 'coeur').setScale(1 / Z).setDepth(10));
    this.btnSon = texte(this, W - 12, H - 12, '', 16).setOrigin(1, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => Son.basculer());
    // Bouton pause, en haut (ou touche P / Échap)
    this.add.circle(W - 182, 30, 20, 0x2a1400, 0.6).setStrokeStyle(3, 0xffffff, 0.8).setDepth(10).setInteractive({ useHandCursor: true })
      .on('pointerdown', (q, x, y, e) => { e.stopPropagation(); this.mettrePause(); });
    texte(this, W - 182, 30, 'II', 20);
    this.input.keyboard.on('keydown-P', () => this.mettrePause());
    this.input.keyboard.on('keydown-ESC', () => this.mettrePause());
    this.viseur = this.add.image(-50, -50, 'viseur').setScale(1 / Z).setDepth(11);
    this.majHud();
  }
  mettrePause() {
    if (!this.scene.isActive()) return;
    this.scene.pause(); this.scene.launch('pause');
  }
  volant(x, y, anim, prof, taille = 1) {
    const o = this.add.sprite(x, y, anim + (anim === 'gaspard' ? '0' : '_0')).setScale(taille / Z).setDepth(prof).play(anim);
    o.ombre = this.add.image(x, y, 'ombre').setScale(taille / Z).setDepth(4);
    return o;
  }
  tuer(o) { if (o.ombre) o.ombre.destroy(); o.destroy(); }
  majHud() {
    this.txtScore.setText('Points : ' + this.score);
    this.coeurs.forEach((c, i) => c.setTexture(i < this.vies ? 'coeur' : 'coeurvide'));
  }
  bulle(x, y, txt, couleur) {
    const t = texte(this, x, y, txt, 22, couleur);
    this.tweens.add({ targets: t, y: y - 45, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }
  annonce(txt) {
    const t = texte(this, CX, 110, txt, 34, '#fff3b0').setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 400, hold: 2200, yoyo: true, onComplete: () => t.destroy() });
  }
  nouvellePhase(p) {
    this.phase = p; Son.changer(p);
    this.txtPhase.setText(`Jour ${this.jour} · ${p}`);
    this.icone.setTexture(p === 'Nuit' ? 'lune' : 'soleil');
    if (p === 'Matin') this.annonce(this.jour === 1 ? 'Jour 1 : protège le guêpier !' : `Jour ${this.jour} : le soleil se lève`);
    if (p === 'Midi') { this.annonce('Midi : tempête de sable !'); this.tempete = 8000; this.sable.start(); }
    if (p === 'Soir') { this.annonce('Le soir tombe... le Grand Dragon arrive !'); this.roiDans = 3000; Son.jouer('roi'); }
    if (p === 'Nuit') this.annonce('La nuit ! Les dragons de nuit sortent');
  }
  lumiere(tj) {
    const i = LUMIERE.findIndex(k => k[0] > tj), [t0, c0, a0] = LUMIERE[i - 1], [t1, c1, a1] = LUMIERE[i], f = (tj - t0) / (t1 - t0);
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(c0), Phaser.Display.Color.ValueToColor(c1), 1, f);
    this.ciel.setFillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), a0 + (a1 - a0) * f);
    this.halo.setAlpha(tj > 50 ? this.ciel.fillAlpha * 0.5 : 0).setPosition(this.g.x, this.g.y);
  }
  dragonProche() {
    let best = null, dmin = Infinity;
    for (const d of this.dragons) {
      const dist = Phaser.Math.Distance.Between(d.x, d.y, this.g.x, this.g.y);
      if (d.active && dist < dmin) { dmin = dist; best = d; }
    }
    return best;
  }
  nouveauDragon(type, sec) {
    const a = Math.random() * Math.PI * 2, x = CX + Math.cos(a) * (CX + 120), y = CY + Math.sin(a) * 420;
    const agg = 1 + (this.jour - 1) * 0.25 + (this.phase === 'Nuit' ? 0.3 : 0); // agressivité
    let dr;
    if (type === 'feu') { const pv = Phaser.Math.Between(1, sec < 40 ? 1 : sec < 90 ? 2 : 3); dr = this.volant(x, y, 'dragon' + pv, 6, 1.25); dr.pv = pv; dr.change = true; }
    else if (type === 'sable') { dr = this.volant(x, y, 'sable', 6, 1.1); dr.pv = 1; dr.zig = Math.random() * 6; }
    else if (type === 'nuit') { dr = this.volant(x, y, 'nuit', 8.7, 1.25); dr.pv = 2; this.tweens.add({ targets: dr, alpha: { from: 0.3, to: 0.95 }, yoyo: true, repeat: -1, duration: 700 }); }
    else { dr = this.volant(x, y, 'roi', 6, 2.6); dr.pv = 8 + this.jour * 2; dr.roi = true; dr.r = 55; dr.degats = 2; }
    dr.vit = (dr.roi ? 0.025 : Math.min(0.16, 0.04 + sec * 0.0011) * (0.8 + Math.random() * 0.4)) * agg * (type === 'nuit' ? 1.3 : 1);
    dr.feu = 1500 + Math.random() * 2500; dr.rotation = Math.atan2(CY - dr.y, CX - dr.x); dr.setFlipY(dr.x > CX);
    this.dragons.push(dr);
  }
  update(_, dt) {
    this.t += dt;
    const sec = this.t / 1000, g = this.g, k = this.touches, p = this.input.activePointer, tj = sec % JOUR;
    const loin = o => o.x < -20 || o.x > W + 20 || o.y < -20 || o.y > H + 20;
    const rocher = o => this.rochers.find(r => Math.hypot(r.x - o.x, r.y - o.y) < r.r);
    this.jour = Math.floor(sec / JOUR) + 1;
    const phase = PHASES.filter(ph => ph[1] <= tj).pop()[0];
    if (phase !== this.phase) this.nouvellePhase(phase);
    this.lumiere(tj);
    this.btnSon.setText(Son.coupe ? 'Son : non (M)' : 'Son : oui (M)');
    this.viseur.setPosition(p.worldX, p.worldY).setVisible(p.wasTouch === false || p.isDown);
    const vent = this.tempete > 0 ? 0.07 : 0;
    if (this.tempete > 0 && (this.tempete -= dt) <= 0) this.sable.stop();
    // Gaspard bouge
    let vx = 0, vy = 0, tir = k.space.isDown, tactile = false;
    if (this.bloque > 0) { this.bloque -= dt; g.setTint(0xff8080); tir = false; }
    else {
      g.clearTint();
      vx = k.right.isDown - k.left.isDown; vy = k.down.isDown - k.up.isDown;
      if (p.isDown) {
        tactile = tir = true;
        const dx = p.worldX - g.x, dy = p.worldY - g.y, d = Math.hypot(dx, dy);
        if (d > 12) { vx = dx / d; vy = dy / d; }
      }
    }
    if (Math.hypot(vx, vy)) {
      this.dir.set(vx, vy).normalize();
      g.x += this.dir.x * 0.26 * dt; g.y += this.dir.y * 0.26 * dt;
      g.rotation = this.dir.angle(); g.setFlipY(this.dir.x < 0);
    }
    g.x = Phaser.Math.Clamp(g.x + vent * dt, 20, W - 20); g.y = Phaser.Math.Clamp(g.y, 20, H - 20);
    for (const r of this.rochers) { // Gaspard ne traverse pas les rochers
      const dx = g.x - r.x, dy = g.y - r.y, d = Math.hypot(dx, dy) || 1, min = r.r + 14;
      if (d < min) { g.x = r.x + dx / d * min; g.y = r.y + dy / d * min; }
    }
    // Cracher du venin (à la souris ou au doigt : vers le dragon le plus proche)
    this.recharge -= dt;
    if (tir && this.recharge <= 0) {
      this.recharge = 250;
      const d = this.dir.clone(), cible = tactile && this.dragonProche();
      if (cible) d.set(cible.x - g.x, cible.y - g.y).normalize();
      const v = this.add.image(g.x + d.x * 32, g.y + d.y * 32, 'venin').setScale(1 / Z).setDepth(9).setBlendMode('ADD');
      v.vx = d.x * 0.55; v.vy = d.y * 0.55; this.venins.push(v); Son.jouer('venin');
    }
    // Nouveaux dragons : le type dépend du moment de la journée
    if (this.roiDans > 0 && (this.roiDans -= dt) <= 0) this.nouveauDragon('roi', sec);
    this.prochainDragon -= dt;
    if (this.prochainDragon <= 0) {
      const agg = 1 + (this.jour - 1) * 0.25 + (phase === 'Nuit' ? 0.3 : 0);
      this.prochainDragon = Math.max(400, 2200 - sec * 18) / agg;
      const hasard = Math.random();
      this.nouveauDragon(phase === 'Midi' && hasard < 0.5 ? 'sable' : phase === 'Nuit' && hasard < 0.5 ? 'nuit' : 'feu', sec);
    }
    // Les dragons avancent et crachent du feu (plus souvent à midi, il fait chaud !)
    for (const dr of this.dragons) {
      const lat = dr.zig !== undefined ? Math.cos(dr.zig + this.t * 0.005) * 0.15 : 0;
      dr.x += (Math.cos(dr.rotation) * dr.vit - Math.sin(dr.rotation) * lat) * dt;
      dr.y += (Math.sin(dr.rotation) * dr.vit + Math.cos(dr.rotation) * lat) * dt;
      dr.ombre.setPosition(dr.x + 14, dr.y + 22);
      if ((dr.feu -= dt) <= 0) {
        dr.feu = (2000 + Math.random() * 2500) / (phase === 'Midi' ? 1.8 : 1);
        if (Phaser.Math.Distance.Between(dr.x, dr.y, g.x, g.y) < 380) {
          const a = Math.atan2(g.y - dr.y, g.x - dr.x);
          for (const da of dr.roi ? [-0.3, 0, 0.3] : [0]) {
            const bx = dr.x + Math.cos(a) * 30, by = dr.y + Math.sin(a) * 30;
            const f = this.add.image(bx, by, 'feu').setScale((dr.roi ? 1.6 : 1) / Z).setDepth(9).setBlendMode('ADD');
            f.vx = Math.cos(a + da) * 0.22; f.vy = Math.sin(a + da) * 0.22; this.feux.push(f);
            this.fx.feu.explode(6, bx, by);
          }
        }
      }
      if (Phaser.Math.Distance.Between(dr.x, dr.y, CX, CY) < 45) {
        this.fx.fumee.explode(20, dr.x, dr.y); this.tuer(dr); this.vies -= dr.degats || 1; this.majHud(); Son.jouer('vie');
        this.cameras.main.shake(250, 0.01); this.cameras.main.flash(250, 255, 60, 0);
        if (this.vies <= 0) return this.scene.start('fin', { score: this.score, jour: this.jour, phase });
      }
    }
    // Le venin touche les dragons
    for (const v of this.venins) {
      v.x += (v.vx + vent) * dt; v.y += v.vy * dt;
      if (loin(v)) { v.destroy(); continue; }
      if (rocher(v)) { this.fx.vert.explode(5, v.x, v.y); v.destroy(); continue; }
      const dr = this.dragons.find(d => d.active && Phaser.Math.Distance.Between(d.x, d.y, v.x, v.y) < (d.r || 28));
      if (!dr) continue;
      v.destroy(); this.score += 10; this.bulle(dr.x, dr.y - 22, '+10', '#b6ff5c');
      this.fx.vert.explode(12, dr.x, dr.y); Son.jouer(dr.pv > 1 ? 'touche' : 'battu');
      if (--dr.pv <= 0) {
        this.fx.feu.explode(dr.roi ? 80 : 25, dr.x, dr.y); this.fx.fumee.explode(10, dr.x, dr.y); this.tuer(dr);
        if (dr.roi) { this.score += 50; this.annonce('Bravo ! Le Grand Dragon est battu : +50'); }
      } else {
        if (dr.change) dr.play('dragon' + dr.pv);
        dr.setTintFill(0xffffff); this.time.delayedCall(80, () => dr.active && dr.clearTint());
      }
      this.majHud();
    }
    // Le feu bloque Gaspard une seconde (le venin ne lui fait rien !)
    for (const f of this.feux) {
      f.x += (f.vx + vent) * dt; f.y += f.vy * dt; f.rotation += dt * 0.01;
      if (loin(f)) f.destroy();
      else if (rocher(f)) { this.fx.fumee.explode(5, f.x, f.y); f.destroy(); }
      else if (this.bloque <= 0 && Phaser.Math.Distance.Between(f.x, f.y, g.x, g.y) < 24) {
        this.fx.fumee.explode(12, g.x, g.y); f.destroy(); this.bloque = 1000; Son.jouer('aie'); this.bulle(g.x, g.y - 30, 'Aïe !', '#ffa040');
      }
    }
    g.ombre.setPosition(g.x + 14, g.y + 22);
    // Goutte de miel doré surprise
    if ((this.prochainMiel -= dt) <= 0) {
      this.prochainMiel = 18000 + Math.random() * 12000;
      const m = this.add.image(Phaser.Math.Between(60, W - 60), Phaser.Math.Between(60, H - 60), 'miel').setScale(4 / Z).setAlpha(0).setDepth(9);
      m.vie = 7000; this.tweens.add({ targets: m, scale: 1.2 / Z, alpha: 1, duration: 900, ease: 'Bounce' });
      this.miels.push(m);
    }
    for (const m of this.miels) {
      m.vie -= dt;
      if (m.vie < 2000) m.visible = Math.floor(m.vie / 150) % 2 === 0;
      if (m.vie <= 0) m.destroy();
      else if (m.alpha > 0.8 && Phaser.Math.Distance.Between(m.x, m.y, g.x, g.y) < 32) {
        this.fx.or.explode(30, m.x, m.y); m.destroy(); Son.jouer('miel');
        if (this.vies < 3) { this.vies++; this.majHud(); this.bulle(m.x, m.y, '+1 vie !', '#ffd21f'); }
        else this.bulle(m.x, m.y, 'Miam !', '#ffd21f');
      }
    }
    for (const l of ['dragons', 'venins', 'feux', 'miels']) this[l] = this[l].filter(o => o.active);
  }
}

// L'écran de pause : continuer la partie ou la recommencer
class Pause extends Phaser.Scene {
  constructor() { super('pause'); }
  create() {
    this.cameras.main.setZoom(Z).centerOn(CX, CY);
    const musique = Son.ambiance; Son.changer('Silence');
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.55);
    texte(this, CX, 190, 'Pause', 64, '#ffd21f');
    const bouton = (y, txt, action) => {
      this.add.rectangle(CX, y, 270, 58, 0x1c7a3a, 0.95).setStrokeStyle(4, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', action);
      texte(this, CX, y, txt, 24).setDepth(11);
    };
    const continuer = () => { Son.changer(musique); this.scene.resume('jeu'); this.scene.stop(); };
    bouton(300, 'Continuer', continuer);
    bouton(380, 'Recommencer', () => { this.scene.stop('jeu'); this.scene.start('jeu'); });
    texte(this, CX, 460, 'Touche P ou Échap pour continuer', 18);
    this.input.keyboard.once('keydown-P', continuer); this.input.keyboard.once('keydown-ESC', continuer);
  }
}

class Fin extends Phaser.Scene {
  constructor() { super('fin'); }
  create({ score, jour, phase }) {
    decor(this);
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.45).setDepth(2);
    const record = score > meilleur();
    if (record) localStorage.setItem(CLE, score);
    Son.changer('Silence'); Son.jouer(record ? 'record' : 'fin');
    texte(this, CX, 100, 'Le guêpier est tombé !', 42);
    const big = texte(this, CX, 250, score, 150, '#ffd21f').setScale(0);
    this.tweens.add({ targets: big, scale: 1, duration: 700, ease: 'Back.out' });
    texte(this, CX, 355, `points  ·  tenu jusqu'au jour ${jour} (${phase.toLowerCase()})`, 26);
    texte(this, CX, 425, record ? 'Nouveau record !' : 'Meilleur score : ' + meilleur(), 34, record ? '#b6ff5c' : '#fff');
    if (record) {
      const or = this.add.particles(0, 0, 'etincelle', { speed: { min: 60, max: 260 }, lifespan: 900, scale: { start: 1.5 / Z, end: 0 },
        tint: [0xffd21f, 0xb6ff5c, 0xffffff], blendMode: 'ADD', emitting: false }).setDepth(11);
      this.time.addEvent({ delay: 500, repeat: 8, callback: () => or.explode(30, Phaser.Math.Between(150, W - 150), Phaser.Math.Between(150, 350)) });
    }
    const re = texte(this, CX, 525, 'Espace ou touche l\'écran pour rejouer', 26, '#b6ff5c').setAlpha(0);
    this.time.delayedCall(1000, () => {
      this.tweens.add({ targets: re, alpha: { from: 1, to: 0.35 }, yoyo: true, repeat: -1, duration: 650 });
      const go = () => this.scene.start('jeu');
      this.input.keyboard.once('keydown-SPACE', go);
      this.input.once('pointerdown', go);
    });
  }
}

window.game = new Phaser.Game({
  type: Phaser.AUTO, width: W * Z, height: H * Z, backgroundColor: '#e9c07a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Chargement, Menu, Jeu, Fin, Pause]
});

// Si on tourne l'écran en dehors d'une partie, on recharge pour reprendre toute la place
let paysage = innerWidth > innerHeight;
addEventListener('resize', () => {
  if ((innerWidth > innerHeight) !== paysage && !game.scene.isActive('jeu')) location.reload();
});
