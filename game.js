// Gaspar, gardien des œufs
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

// Gaspar : un jeune dragon vert et doré, aux grands yeux
function gaspar(f) {
  const aile = `<path d="M30 33 Q25 14 14 5 Q26 8 31 4 Q36 9 44 5 Q50 17 48 33Z" fill="url(#a)" stroke="#0c5a2c" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M34 32 Q31 16 31 5 M41 32 Q45 18 44 6" stroke="#0c5a2c" stroke-width="1.4" fill="none"/>`;
  return svg(92, 76, `<defs>${rad('c', ['#c9ff8f', '#35c24a', '#0f7a35'])}<linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient></defs>
  <g transform="translate(0 38) scale(1 ${f ? 0.55 : 1}) translate(0 -38)">${aile}<g transform="matrix(1 0 0 -1 0 76)">${aile}</g></g>
  <path d="M28 38 Q17 29 8 37" stroke="#0c5a2c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M28 38 Q17 29 8 37" stroke="#35c24a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M12 30 L0 38 L12 45 Q8 38 12 30Z" fill="#ffd21f" stroke="#0c5a2c" stroke-width="1.3"/>
  <path d="M48 27 L56 20 L57 28Z M48 49 L56 56 L57 48Z M26 29 L21 21 L32 27Z M26 47 L21 55 L32 49Z" fill="#35c24a" stroke="#0c5a2c" stroke-width="1.3" stroke-linejoin="round"/>
  <ellipse cx="39" cy="38" rx="19" ry="11.5" fill="url(#c)" stroke="#0c5a2c" stroke-width="1.6"/>
  <path d="M24 34 L31 38 L24 42Z M33 33 L41 38 L33 43Z M43 34 L50 38 L43 42Z" fill="#ffd21f" stroke="#b87400" stroke-width=".8"/>
  <path d="M62 27 Q52 22 47 13 Q59 15 69 25Z M62 49 Q52 54 47 63 Q59 61 69 51Z" fill="#fff3c4" stroke="#8a6a20" stroke-width="1.3"/>
  <path d="M53 38 Q54 24 67 24 Q75 25 79 31 Q90 32 90 38 Q90 44 79 45 Q75 51 67 52 Q54 52 53 38Z" fill="url(#c)" stroke="#0c5a2c" stroke-width="1.6"/>
  <g stroke="#0c5a2c"><circle cx="69" cy="29" r="5.6" fill="#fff"/><circle cx="69" cy="47" r="5.6" fill="#fff"/></g><circle cx="71" cy="30" r="3.2"/><circle cx="71" cy="46" r="3.2"/>
  <circle cx="72" cy="29" r="1.1" fill="#fff"/><circle cx="72" cy="45" r="1.1" fill="#fff"/><circle cx="86" cy="36" r="1.1" fill="#0c5a2c"/><circle cx="86" cy="40" r="1.1" fill="#0c5a2c"/>`);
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

// L'île vue du ciel : un grand dragon (tête à droite, queue à gauche), avec la mer autour
function fond() {
  const k = W / 800, aile = `M505 235 Q545 110 455 14 Q400 92 318 40 Q300 118 205 112 Q262 172 285 240Z`,
    pattes = `M545 225 Q585 190 590 160 L578 138 L600 146 L612 122 L620 148 L644 142 L626 166 Q624 205 580 250Z M262 232 Q222 222 196 190 L172 192 L184 174 L164 156 L190 158 L198 134 L212 160 Q240 196 292 208Z`,
    miroir = p => `<g transform="matrix(1 0 0 -1 0 600)"><path d="${p}"/></g>`;
  const ile = `<path d="${aile}"/>${miroir(aile)}<path d="${pattes}"/>${miroir(pattes)}
    <path d="M215 300 Q240 185 400 188 Q520 190 590 255 L650 250 L618 206 L682 240 Q740 252 784 284 Q792 300 784 316 Q740 348 682 360 L618 394 L650 350 L590 345 Q520 410 400 412 Q240 415 215 300Z"/>
    <path d="M262 235 Q130 265 92 350 Q74 405 100 455 L64 446 L92 545 L158 470 L124 462 Q112 415 130 372 Q165 330 262 365Z"/>`;
  let vagues = '', p = '', c = '', r = '';
  for (let i = 0; i < 70; i++) { const x = Math.random() * 800, y = Math.random() * 600; vagues += `<path d="M${x} ${y} q6 -5 12 0 t12 0"/>`; }
  for (let i = 0; i < 45; i++) p += `<ellipse cx="${250 + Math.random() * 310}" cy="${210 + Math.random() * 180}" rx="${1 + Math.random() * 2}" ry="1.2"/>`;
  for (const [x, y] of [[440, 80], [330, 480], [560, 330], [250, 285]].map(([x, y]) => [x * k, y]))
    c += `<ellipse cx="${x + 10}" cy="${y + 46}" rx="22" ry="6" fill="#000" opacity=".18"/><g fill="url(#v)" stroke="#2f5a1a" stroke-width="1.2"><rect x="${x - 6}" y="${y}" width="12" height="46" rx="6"/>
    <path d="M${x - 6} ${y + 26} h-8 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 8 0 v6 h4Z M${x + 6} ${y + 20} h8 a4 4 0 0 0 4 -4 v-12 a4 4 0 0 0 -8 0 v8 h-4Z"/></g>`;
  for (const [x, y, s] of [[380, 120, 0.9], [420, 505, 1.1], [290, 160, 0.7], [540, 270, 0.7]].map(([x, y, t]) => [x * k, y, t]))
    r += `<ellipse cx="${x + 4}" cy="${y + 6}" rx="${16 * s}" ry="${8 * s}" fill="#000" opacity=".15"/><ellipse cx="${x}" cy="${y}" rx="${15 * s}" ry="${10 * s}" fill="url(#r)"/>`;
  let cretes = ''; // les écailles du dos : une ligne de dunes
  for (const x of [235, 270, 305, 500, 535, 570, 605]) cretes += `<path d="M${x} 284 L${x + 30} 300 L${x} 316 Q${x + 9} 300 ${x} 284Z"/>`;
  const nervures = '<path d="M490 225 Q490 110 452 24 M455 222 Q395 130 320 50 M400 218 Q310 160 214 116"/>';
  return svg(W, H, `<defs><radialGradient id="m"><stop offset="0" stop-color="#6fd0dc"/><stop offset="1" stop-color="#2583b0"/></radialGradient>
  <linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8e1a6"/><stop offset=".5" stop-color="#e9c07a"/><stop offset="1" stop-color="#d9a860"/></linearGradient>
  <linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fc25a"/><stop offset="1" stop-color="#3f7a28"/></linearGradient>
  ${rad('r', ['#d8b98a', '#a07a4a', '#6e5030'])}</defs>
  <rect width="${W}" height="${H}" fill="url(#m)"/><g transform="scale(${k} 1)">
  <g fill="none" stroke="#fff" stroke-width="1.5" opacity=".3">${vagues}</g>
  <g fill="#8fe3e3" stroke="#8fe3e3" stroke-width="30" stroke-linejoin="round" opacity=".45">${ile}</g>
  <g fill="#fff" stroke="#fff" stroke-width="11" stroke-linejoin="round">${ile}</g>
  <g fill="#d9a860" stroke="#d9a860" stroke-width="5" stroke-linejoin="round">${ile}</g><g fill="#eccb88">${ile}</g>
  <g fill="none" stroke="#c08a45" stroke-width="5" stroke-linecap="round" opacity=".55">${nervures}<g transform="matrix(1 0 0 -1 0 600)">${nervures}</g></g>
  <g fill="#c08a45" opacity=".7">${cretes}</g><g fill="#9a7040" opacity=".35">${p}</g>
  <g stroke="#fff" stroke-width="3" fill="#2583b0"><ellipse cx="698" cy="274" rx="15" ry="11"/><ellipse cx="698" cy="326" rx="15" ry="11"/></g>
  <g fill="#a97a3c"><ellipse cx="764" cy="291" rx="4" ry="3"/><ellipse cx="764" cy="309" rx="4" ry="3"/></g></g>${r}${c}`);
}

const oeuf = (x, y, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -16 C10 -16 13 0 12 5 A12 11 0 0 1 -12 5 C-13 0 -10 -16 0 -16Z" fill="${c}" stroke="#5a3a20" stroke-width="1.5"/>
  <g fill="#fff" opacity=".55"><circle cx="-4" cy="-5" r="2.6"/><circle cx="4" cy="3" r="3"/><circle cx="-5" cy="6" r="2"/><circle cx="4" cy="-8" r="1.6"/></g></g>`;

// Le rocher en forme de dragon endormi, enroulé autour de ses œufs
function rocherDragon() {
  const corps = [], N = 46; let contour = '', plein = '', clair = '', piques = '';
  for (let i = 0; i <= N; i++) { // de la queue jusqu'au cou
    const f = i / N, a = 1.15 + f * 5.35, r = 5 + 20 * Math.sin(Math.min(1, f * 1.25) * Math.PI / 2) - (f > 0.8 ? (f - 0.8) * 40 : 0);
    corps.push([100 + Math.cos(a) * 60, 100 + Math.sin(a) * 57, r, a]);
  }
  corps.forEach(([x, y, r, a], i) => {
    contour += `<circle cx="${x}" cy="${y}" r="${r + 1.8}"/>`; plein += `<circle cx="${x}" cy="${y}" r="${r}"/>`; clair += `<circle cx="${x - 3}" cy="${y - 4}" r="${r * 0.6}"/>`;
    if (i % 4 === 2) { const p = (d, o) => `${x + Math.cos(a + o) * d} ${y + Math.sin(a + o) * d}`; piques += `<path d="M${p(r * 0.35, 1.4)} L${p(r + 9, 0)} L${p(r * 0.35, -1.4)}Z"/>`; }
  });
  return svg(200, 200, `<defs>${rad('o', ['#000:.45', '#000:.3', '#000:0'], 0.5)}${rad('t', ['#c9c2b4', '#958c7e', '#665e54'])}</defs>
  <ellipse cx="108" cy="110" rx="92" ry="88" fill="url(#o)"/><circle cx="100" cy="100" r="50" fill="#6b4a2a"/>
  <g stroke="#a87f45" stroke-width="3" fill="none"><path d="M62 90 Q100 60 138 92 M60 108 Q100 140 140 108 M70 74 Q98 96 130 130 M132 74 Q100 100 68 128"/></g>
  ${oeuf(84, 98, '#ff9f7a', -14)}${oeuf(116, 98, '#8fd3ff', 14)}${oeuf(100, 112, '#c9a0ff')}
  <g fill="#4a433b">${contour}</g><g fill="#8b8377">${plein}</g><g fill="#a9a194">${clair}</g>
  <g fill="#6d655a" stroke="#4a433b" stroke-width="1">${piques}</g>
  <path d="M42 66 Q8 46 14 104 Q26 92 34 108 Q42 96 52 112 Q46 84 58 74Z" fill="#7d756a" stroke="#4a433b" stroke-width="2"/><path d="M44 70 L15 102 M46 72 L34 106" stroke="#4a433b" stroke-width="1.5"/>
  <g stroke="#5f574c" stroke-width="1.5" fill="none"><path d="M96 32 l6 10 l-4 8 M50 142 l10 -4 l3 8 M112 158 l-3 9 l6 6"/></g>
  <g transform="translate(152 128) rotate(112)" stroke="#4a433b" stroke-width="2"><path d="M-10 -12 L-30 -25 L-1 -18Z M-10 12 L-30 25 L-1 18Z" fill="#d8cfbd"/>
   <path d="M-16 0 Q-14 -20 6 -19 Q22 -15 38 -9 Q44 0 38 9 Q22 15 6 19 Q-14 20 -16 0Z" fill="url(#t)"/>
   <path d="M4 -13 Q11 -7 18 -11 M4 13 Q11 7 18 11" fill="none" stroke="#2c2620" stroke-width="2.5" stroke-linecap="round"/><circle cx="35" cy="-4" r="1.2"/><circle cx="35" cy="4" r="1.2"/></g>`);
}

// Autres dragons : des sables (zigzag), de nuit (presque invisibles), et le Grand Dragon du soir
const AUTRES = { sable: ['#fff0c0', '#c9a25a', '#6b4e1e'], nuit: ['#9aa6ff', '#232a7a', '#05071f'], roi: ['#ffd75e', '#8b0000', '#2a0000'] };

function dessins() {
  const couleurs = [['#ffc061', '#e8590c', '#7a2800'], ['#ff7b7b', '#c1121f', '#5c0000'], ['#d49bff', '#6a1b9a', '#2d0045']];
  const d = {
    fond: fond(), rocherdragon: rocherDragon(), gaspar0: gaspar(0), gaspar1: gaspar(1),
    venin: svg(22, 22, `<defs>${rad('v', ['#f4ffd0', '#9dff2e', '#3fbf00:0'], 0.5)}</defs><circle cx="11" cy="11" r="11" fill="url(#v)"/>`),
    feu: svg(28, 28, `<defs>${rad('f', ['#fffbe0', '#ffd000', '#ff5a00', '#ff2000:0'], 0.5)}</defs><circle cx="14" cy="14" r="14" fill="url(#f)"/>`),
    etincelle: svg(16, 16, `<defs>${rad('e', ['#fff', '#fff:0'], 0.5)}</defs><circle cx="8" cy="8" r="8" fill="url(#e)"/>`),
    ombre: svg(60, 30, `<defs>${rad('o', ['#000:.35', '#000:0'], 0.5)}</defs><ellipse cx="30" cy="15" rx="30" ry="15" fill="url(#o)"/>`),
    nuage: svg(320, 200, `<defs>${rad('o', ['#000:.14', '#000:0'], 0.5)}</defs><ellipse cx="160" cy="100" rx="160" ry="100" fill="url(#o)"/>`),
    fruit: svg(44, 50, `<defs>${rad('m', ['#ffb3dc', '#ff3d94', '#b0105c'])}${rad('g', ['#fff0a0:.9', '#fff0a0:0'], 0.5)}</defs><circle cx="22" cy="27" r="22" fill="url(#g)"/>
      <path d="M22 14 L15 3 L22 7 L27 1 L28 8 L35 6 L27 15Z" fill="#7ddc3c" stroke="#2f6b14" stroke-width="1.2" stroke-linejoin="round"/><ellipse cx="22" cy="28" rx="13" ry="15" fill="url(#m)" stroke="#7a0a40" stroke-width="1.5"/>
      <g fill="#a6ee5c" stroke="#2f6b14" stroke-width="1" stroke-linejoin="round"><path d="M10 25 L4 18 L14 20Z M34 25 L40 18 L30 20Z M11 36 L4 31 L10 29Z M33 36 L40 31 L34 29Z M18 27 L22 19 L26 27Z M16 38 L20 31 L23 39Z"/></g>`),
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
        this.anims.create({ key: 'gaspar', frames: [{ key: 'gaspar0' }, { key: 'gaspar1' }], frameRate: 14, repeat: -1 });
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
    this.add.image(CX, ny, 'rocherdragon').setScale(1 / Z).setDepth(2);
    const g = this.add.sprite(0, 0, 'gaspar0').setScale(1.5 / Z).setDepth(8).play('gaspar');
    const o = this.add.image(0, 0, 'ombre').setScale(1.4 / Z).setDepth(4);
    this.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 6000, repeat: -1, onUpdate: t => {
      const a = t.getValue();
      g.setPosition(CX + Math.cos(a) * 140, ny + Math.sin(a) * 85); o.setPosition(g.x + 14, g.y + 22);
      g.rotation = Math.atan2(Math.cos(a) * 85, -Math.sin(a) * 140); g.setFlipY(Math.sin(a) > 0);
    } });
    texte(this, CX, 62, 'Gaspar, gardien des œufs', 44, '#ffd21f');
    const pan = this.add.graphics().setDepth(9);
    pan.fillStyle(0x2a1400, 0.55); pan.fillRoundedRect(CX - 305, 350, 610, 195, 18);
    texte(this, CX, 448, [
      'Protège les œufs des dragons de feu !',
      'Flèches : voler       Espace : cracher du venin',
      'Sur tablette : pose ton doigt pour voler et cracher',
      'Attrape le fruit du dragon pour gagner une vie.',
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
    this.add.image(CX, CY, 'rocherdragon').setScale(1 / Z).setDepth(2);
    // Les rochers : ils arrêtent Gaspar, le venin et le feu
    this.rochers = [];
    while (this.rochers.length < 3) {
      const x = Phaser.Math.Between(80, W - 80), y = Phaser.Math.Between(90, H - 70);
      if (Math.hypot(x - CX, y - CY) < 170 || this.rochers.some(r => Math.hypot(r.x - x, r.y - y) < 160)) continue;
      this.add.image(x, y, 'rocher').setScale(1 / Z).setDepth(3);
      this.rochers.push({ x, y, r: 30 });
    }
    this.g = this.volant(CX, CY - 110, 'gaspar', 8);
    this.dir = new Phaser.Math.Vector2(1, 0);
    this.dragons = []; this.venins = []; this.feux = []; this.fruits = [];
    Object.assign(this, { score: 0, vies: 3, t: 0, bloque: 0, recharge: 0, prochainDragon: 1000, prochainFruit: 20000, phase: '', tempete: 0, roiDans: -1 });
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
    this.viseur = this.add.image(-50, -50, 'viseur').setScale(1 / Z).setDepth(11);
    this.majHud();
  }
  volant(x, y, anim, prof, taille = 1) {
    const o = this.add.sprite(x, y, anim + (anim === 'gaspar' ? '0' : '_0')).setScale(taille / Z).setDepth(prof).play(anim);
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
  voile(couleur) { // une lueur douce sur l'écran, jamais un flash
    const v = this.add.rectangle(CX, CY, W, H, couleur, 1).setAlpha(0).setDepth(9);
    this.tweens.add({ targets: v, alpha: 0.18, duration: 200, yoyo: true, onComplete: () => v.destroy() });
  }
  nouvellePhase(p) {
    this.phase = p; Son.changer(p);
    this.txtPhase.setText(`Jour ${this.jour} · ${p}`);
    this.icone.setTexture(p === 'Nuit' ? 'lune' : 'soleil');
    if (p === 'Matin') this.annonce(this.jour === 1 ? 'Jour 1 : protège les œufs !' : `Jour ${this.jour} : le soleil se lève`);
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
    // Gaspar bouge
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
    for (const r of this.rochers) { // Gaspar ne traverse pas les rochers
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
        this.cameras.main.shake(250, 0.006); this.voile(0xff3c00);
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
        dr.setTint(0xffb0b0); this.time.delayedCall(80, () => dr.active && dr.clearTint());
      }
      this.majHud();
    }
    // Le feu bloque Gaspar une seconde (le venin ne lui fait rien !)
    for (const f of this.feux) {
      f.x += (f.vx + vent) * dt; f.y += f.vy * dt; f.rotation += dt * 0.01;
      if (loin(f)) f.destroy();
      else if (rocher(f)) { this.fx.fumee.explode(5, f.x, f.y); f.destroy(); }
      else if (this.bloque <= 0 && Phaser.Math.Distance.Between(f.x, f.y, g.x, g.y) < 24) {
        this.fx.fumee.explode(12, g.x, g.y); f.destroy(); this.bloque = 1000; Son.jouer('aie'); this.bulle(g.x, g.y - 30, 'Aïe !', '#ffa040');
      }
    }
    g.ombre.setPosition(g.x + 14, g.y + 22);
    // Fruit du dragon surprise
    if ((this.prochainFruit -= dt) <= 0) {
      this.prochainFruit = 18000 + Math.random() * 12000;
      const m = this.add.image(Phaser.Math.Between(60, W - 60), Phaser.Math.Between(60, H - 60), 'fruit').setScale(4 / Z).setAlpha(0).setDepth(9);
      m.vie = 7000; this.tweens.add({ targets: m, scale: 1.2 / Z, alpha: 1, duration: 900, ease: 'Bounce' });
      this.fruits.push(m);
    }
    for (const m of this.fruits) {
      m.vie -= dt;
      if (m.vie < 2000) m.visible = Math.floor(m.vie / 250) % 2 === 0;
      if (m.vie <= 0) m.destroy();
      else if (m.alpha > 0.8 && Phaser.Math.Distance.Between(m.x, m.y, g.x, g.y) < 32) {
        this.fx.or.explode(30, m.x, m.y); m.destroy(); Son.jouer('fruit');
        if (this.vies < 3) { this.vies++; this.majHud(); this.bulle(m.x, m.y, '+1 vie !', '#ffd21f'); }
        else this.bulle(m.x, m.y, 'Miam !', '#ffd21f');
      }
    }
    for (const l of ['dragons', 'venins', 'feux', 'fruits']) this[l] = this[l].filter(o => o.active);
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
    texte(this, CX, 100, 'Les œufs sont perdus !', 42);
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
  type: Phaser.AUTO, width: W * Z, height: H * Z, backgroundColor: '#3c9cc0',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Chargement, Menu, Jeu, Fin]
});

// Si on tourne l'écran en dehors d'une partie, on recharge pour reprendre toute la place
let paysage = innerWidth > innerHeight;
addEventListener('resize', () => {
  if ((innerWidth > innerHeight) !== paysage && !game.scene.isActive('jeu')) location.reload();
});
