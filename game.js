// Gaspar, gardien des œufs
// La largeur s'adapte à l'écran (paysage de téléphone, écran large) pour remplir tout l'écran
const H = 600, CY = H / 2, W = Math.round(Math.min(1300, Math.max(800, H * innerWidth / innerHeight))), CX = W / 2;
const Z = 2; // finesse de l'image : tout est dessiné 2 fois plus grand
const CLE = 'gaspard-meilleur-score';
// Les comptes : gardés seulement sur cet appareil (localStorage), sans mot de passe ni Internet. [{ nom, dragon, genre ('f' ou 'm', seulement si on l'a corrigé), meilleur, scores: [[points, date]], semaine: [lundi, meilleur de la semaine], precedente: la semaine d'avant }]
const CLE_COMPTES = 'gaspard-comptes', CLE_JOUEUR = 'gaspard-joueur', MAX_COMPTES = 5;
const comptes = () => { try { const l = JSON.parse(localStorage.getItem(CLE_COMPTES)); return Array.isArray(l) ? l : []; } catch { return []; } };
const joueur = () => comptes().find(c => c.nom === localStorage.getItem(CLE_JOUEUR));
function garder(quoi) { // note le dragon ou le meilleur score du joueur
  const l = comptes(), c = l.find(c => c.nom === localStorage.getItem(CLE_JOUEUR));
  if (c) { Object.assign(c, quoi); localStorage.setItem(CLE_COMPTES, JSON.stringify(l)); }
}
// Le 2 janvier 2027 : tous les points à zéro, une seule fois sur chaque appareil (demandé). Les comptes restent ; une copie des anciens points est gardée, au cas où
try {
  const copie = 'gaspard-avant-zero';
  if (!localStorage.getItem(copie)) {
    localStorage.setItem(copie, JSON.stringify({ meilleur: localStorage.getItem(CLE), comptes: localStorage.getItem(CLE_COMPTES), scores: localStorage.getItem('gaspard-scores') }));
    localStorage.removeItem(CLE); localStorage.removeItem('gaspard-scores');
    if (comptes().length) localStorage.setItem(CLE_COMPTES, JSON.stringify(comptes().map(({ semaine, precedente, ...c }) => ({ ...c, meilleur: 0, scores: [] }))));
  }
} catch { /* pas de mémoire sur cet appareil */ }
// « gardienne » si le prénom est féminin : une liste, puis la fin du mot. Ça peut se tromper : on le corrige dans « Mon compte »
const FILLES = new Set('agathe alice alix ambre anais apolline astrid aude axelle beatrice brune camille capucine carole cecile celeste charlene charlotte chloe claire clarisse clemence cleo colombe constance daphne diane edith eleonore elisabeth elise eloise emy esther eve flore florence france gwenaelle helene heloise hermione ines iris isis jade jane jeanne joyce judith juliette laure laurence lily lise lola lou louise lucile lucy maelys margaux margot marguerite marion marthe mathilde maud maylis megane mary monique morgane myriam nolwenn noemie oceane odile olympe ophelie penelope prune rachel romane rose roxane ruth salome sarah segolene sibylle solene soline solveig suzanne swann sybille tess thais victoire violette yasmine zelie zoe manon lilou lison ninon marie maryam nour hanae maeve mya lea mia'.split(' '));
const GARCONS = new Set('luca noa noah sacha andrea elie jeremie zacharie ismael mustafa moussa issa mika joshua nikola ilya isaia barnabe zakaria yahya garcia attila goliath elia costa papa charlie eddie freddie jackie willie antoine etienne timothee amedee nikita'.split(' '));
const auFeminin = nom => {
  const p = nom.toLowerCase().normalize('NFD').replace(/[^a-z -]/g, '').trim().split(/[ -]/)[0];
  return FILLES.has(p) || (!GARCONS.has(p) && p.length > 2 && /(a|ie|ee|ine|elle|ette|anne|enne|yne|ise|esse)$/.test(p));
};
const gardienne = c => (c.genre ? c.genre === 'f' : auFeminin(c.nom));
const CLE_SCORES = 'gaspard-scores'; // les scores faits sans compte
const scoresCommuns = () => { try { const l = JSON.parse(localStorage.getItem(CLE_SCORES)); return Array.isArray(l) ? l : []; } catch { return []; } };
const mesScores = () => (joueur() ? joueur().scores || [] : scoresCommuns());
// Le classement repart de zéro chaque lundi à minuit (les records de « Mon compte » restent)
const lundi = (avant = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * avant); return d.getTime(); }; // avant = 1 : le lundi de la semaine d'avant
const scoreSemaine = (c, avant = 0) => { // le meilleur score de cette semaine, ou de la semaine d'avant
  const debut = lundi(avant), fin = avant ? lundi(avant - 1) : Infinity;
  return Math.max(0, ...[c.semaine, c.precedente].filter(x => x && x[0] === debut).map(x => x[1]), ...(c.scores || []).filter(x => x[1] >= debut && x[1] < fin).map(x => x[0]));
};
function noterScore(pts) { // les 100 dernières parties
  const l = [[pts, Date.now()], ...mesScores()].slice(0, 100);
  if (joueur()) garder({ meilleur: Math.max(pts, meilleur()), scores: l, semaine: [lundi(), Math.max(pts, scoreSemaine(joueur()))], precedente: [lundi(1), scoreSemaine(joueur(), 1)] }); else localStorage.setItem(CLE_SCORES, JSON.stringify(l));
}
const meilleur = () => {
  if (joueur()) return joueur().meilleur || 0;
  const vieux = +localStorage.getItem(CLE) || 0, aUnCompte = comptes().some(c => c.meilleur === vieux); // l'ancien record de l'appareil compte, sauf s'il est à un joueur
  return Math.max(0, aUnCompte ? 0 : vieux, ...mesScores().map(x => x[0]));
};
const POLICE = "'Trebuchet MS', Verdana, sans-serif";

function texte(s, x, y, txt, taille = 24, couleur = '#fff') {
  return s.add.text(x, y, txt, {
    fontFamily: POLICE, fontSize: taille + 'px', fontStyle: 'bold', color: couleur, align: 'center',
    stroke: '#3b1d00', strokeThickness: Math.max(4, taille / 7), resolution: Z
  }).setOrigin(0.5).setShadow(2, 3, 'rgba(0,0,0,.45)', 4, true, true).setDepth(10);
}

// Où est le doigt (ou la souris). Ne pas utiliser pointer.worldX : les scènes jamais ouvertes le faussent (position doublée)
const pointeur = s => ((s.input.manager && s.input.manager.pointers) || []).find(q => q.isDown && !q.surBouton) || s.input.activePointer; // le doigt qui fait voler (un autre doigt peut toucher les pouvoirs)
const doigtX = p => p.x / Z, doigtY = p => p.y / Z;

// ---------- Dessins (en SVG, aucune image à télécharger) ----------
const svg = (w, h, corps) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w * Z}" height="${h * Z}" viewBox="0 0 ${w} ${h}">${corps}</svg>`;
const rad = (id, stops, c = 0.4) => `<radialGradient id="${id}" cx="${c}" cy="${c}" r="${c < 0.5 ? 0.75 : 0.5}">` +
  stops.map((s, i) => { const [col, op = 1] = s.split(':'); return `<stop offset="${i / (stops.length - 1)}" stop-color="${col}" stop-opacity="${op}"/>`; }).join('') + '</radialGradient>';

// Les dragons qu'on peut choisir : même force, seuls les couleurs et le crachat (tir) changent
const PORTEE = 190; // le tir des dragons s'éteint après cette distance, comme celui de Sable ; seuls Boue et Rouge tirent sans limite (demandé)
const HEROS = {
  gaspard: { nom: 'Guêpe', portee: PORTEE, tir: 'venin', fx: 'vert', corps: ['#fff8b0', '#ffd21f', '#d98e00'], tete: ['#fffbd0', '#ffd21f', '#e0a000'], ailes: ['#ffb300', '#ffe680'], bord: '#6b4300', noir: '#1a1a1a' },
  rouge: { nom: 'Rouge', tir: 'flamme', fx: 'feu', corps: ['#ff9a80', '#e0202a', '#8a0010'], tete: ['#ffb09a', '#e8303a', '#a00c1a'], ailes: ['#a00c1a', '#ff7a4a'], bord: '#4a0008', noir: '#3a0006', vitesse: 1.5 }, // il vole moitié plus vite que les autres
  boue: { nom: 'Boue', tir: 'flamme', fx: 'feu', corps: ['#ffc48a', '#c8691f', '#6e3410'], tete: ['#ffd09c', '#d67a2c', '#86421a'], ailes: ['#7a3a12', '#f0944a'], bord: '#3a1a08', noir: '#4a2209', ignifuge: true }, // les flammes ne lui font rien
  glace: { nom: 'Glace', portee: PORTEE, tir: 'glacon', fx: 'glace', corps: ['#ffffff', '#c4ecff', '#6fb8e8'], tete: ['#ffffff', '#d6f3ff', '#86c6ee'], ailes: ['#7cc4f2', '#f0fbff'], bord: '#2a6a9a', noir: '#3d8fc9', cornes: true, degats: 1.5, gelDouble: true }, // il gagne les gels par deux ; chaque boule de glace enlève une vie et demie
  ombre: { nom: 'Nuit', portee: PORTEE, tir: 'flamme', fx: 'feu', corps: ['#8a4fc4', '#43206e', '#140820'], tete: ['#9a5fd4', '#54298a', '#1c0b30'], ailes: ['#1c0b30', '#8a3fd0'], bord: '#0c0414', noir: '#12061e', oeil: '#ffd21f', ligne: true },
  // Sable : il tue d'un coup le dragon qu'il touche
  dune: { nom: 'Sable', tir: 'flamme', fx: 'feu', corps: ['#fff6a8', '#ffdc3a', '#e0a81a'], tete: ['#fffac8', '#ffe358', '#eab52a'], ailes: ['#f2bd22', '#fff0a0'], bord: '#8a6208', noir: '#d9a012', portee: PORTEE, contact: true },
  // Feuille : crache des feuilles, et lui seul peut gagner le pouvoir « plante carnivore »
  feuille: { nom: 'Feuille', portee: PORTEE, tir: 'feuillette', fx: 'vert', corps: ['#d8f59a', '#6fbf3a', '#2f7a1e'], tete: ['#e4f9b0', '#82cc48', '#3a8a26'], ailes: ['#3f9a2c', '#b4e46a'], bord: '#1f5212', noir: '#2f7420', plante: true },
  // Mer : ne manque jamais d'air sous l'eau, et gagne une grande vague tous les 500 points (à lancer au nid, avec sa case)
  mer: { nom: 'Mer', portee: PORTEE, tir: 'goutte', fx: 'glace', corps: ['#c8fff0', '#1fc8b4', '#0a6f86'], tete: ['#dcfff6', '#35d6c0', '#0f8796'], ailes: ['#0c8fa8', '#8ff5dc'], bord: '#06495a', noir: '#0b6076', marin: true }
};
// Le tir s'éteint au bout de sa portée : vrai quand il a fini sa course
function eteint(s, v, dt) {
  const p = HEROS[heros(s)].portee;
  if (!p) return false;
  v.loin = (v.loin || 32) + Math.hypot(v.vx, v.vy) * dt; v.setAlpha(Math.min(1, (p - v.loin) / 60 + 0.3));
  return v.loin > p;
}
// La ligne de tir de Nuit : elle montre où va le feu, jusqu'au premier dragon ou rocher (touche). Plus vive quand on tire
function ligneTir(s, vx, vy, tire, touche) {
  if (!s.visee) s.visee = s.add.graphics().setDepth(7.5);
  s.visee.clear();
  if (!HEROS[heros(s)].ligne) return;
  const n = Math.hypot(vx, vy), ux = vx / n, uy = vy / n;
  let d = 46, x, y, fin = false;
  for (; d < (HEROS[heros(s)].portee || 1400); d += 6) {
    x = s.g.x + ux * d; y = s.g.y + uy * d;
    if (x < 0 || x > W || y < 0 || y > H) break;
    if ((fin = touche(x, y))) break;
    if (d % 24 < 12) for (const [l, c, o] of [[7, 0x2a0a4a, 0.5], [3.5, 0xffd21f, 1]]) s.visee.lineStyle(l, c, o * (tire ? 0.95 : 0.45)).lineBetween(x, y, x + ux * 6, y + uy * 6);
  }
  if (fin) s.visee.lineStyle(4, 0xffd21f, tire ? 1 : 0.5).strokeCircle(x, y, 12);
}
const heros = s => s.registry.get('heros') || (joueur() && HEROS[joueur().dragon] ? joueur().dragon : 'gaspard');

function gaspard(f, h = 'gaspard') { // la guêpe est rayée du bout de la queue jusqu'au cou, les autres ont des écailles sur le dos
  const C = HEROS[h];
  const corps = C.plante ? 'M10 35 Q18 30 24 27 Q36 17 50 24 Q56 27 61 34 Q56 41 50 44 Q36 51 24 41 Q18 37 10 35Z' : 'M4 36 Q12 25 22 30 Q30 22 42 24 Q52 24 58 29 L58 39 Q52 44 42 44 Q30 46 22 38 Q13 32 4 36Z';
  const aile = C.marin ? `<path d="M29 29 Q14 18 12 5 Q20 8 23 3 Q28 9 34 4 Q37 11 45 9 Q51 20 46 29Z" fill="url(#a)" stroke="${C.noir}" stroke-width="1.4" stroke-linejoin="round"/><path d="M33 28 Q22 18 13 7 M36 28 Q29 16 23 5 M39 28 Q36 16 34 6 M43 28 Q45 18 45 11" stroke="${C.noir}" stroke-width="1" fill="none"/>` : C.plante ? `<path d="M42 30 Q20 24 24 1 Q48 6 47 28Z" fill="url(#a)" stroke="${C.noir}" stroke-width="1.3" stroke-linejoin="round"/><path d="M43 29 Q36 16 26 4 M40 23 L30 22 M36.5 16 L27 14 M40 22 L43 14 M36 15 L37 8" stroke="${C.noir}" stroke-width="1" fill="none"/>` : `<path d="M31 29 L20 3 Q28 10 33 7 Q39 13 47 10 Q50 21 46 29Z" fill="url(#a)" stroke="${C.noir}" stroke-width="1.4" stroke-linejoin="round"/><path d="M33 28 L33 7 M41 28 L47 10" stroke="${C.noir}" stroke-width="1.1"/>`;
  const rayures = C.plante ? `<path d="M10 35 Q36 33 60 34 M24 34 L32 24 M24 34 L32 44 M34 34 L43 22 M34 34 L43 46 M44 34 L52 26 M44 34 L52 42" stroke-width="1.4"/>` : h !== 'gaspard' ? `<path d="${[14, 21, 28, 35, 42, 49].map(x => `M${x} 30.5 L${x + 6} 34 L${x} 37.5Z`).join(' ')}" fill="${C.noir}" stroke="none"/>` : [8, 15, 22, 30, 38, 46, 54].map((x, i) => `<path d="M${x} 16 Q${x + 5} 34 ${x} 52" stroke-width="${i < 2 ? 3 : 4}"/>`).join('');
  return svg(84, 68, `<defs>${rad('c', C.corps)}${rad('t', C.tete)}
  <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ailes[0]}"/><stop offset="1" stop-color="${C.ailes[1]}"/></linearGradient>
  <clipPath id="k"><path d="${corps}"/></clipPath></defs>
  <g transform="translate(0 34) scale(1 ${f ? 0.55 : 1}) translate(0 -34)">${aile}<g transform="matrix(1 0 0 -1 0 68)">${aile}</g></g>
  ${C.plante ? '<path d="M12 35 Q8 34 6 36" stroke="#2f7420" stroke-width="2.5" fill="none"/><path d="M10 34 Q4 24 0 27 Q-1 36 10 36Z M10 36 Q8 45 2 45 Q0 38 10 35Z" fill="#8fd14f" stroke="#2f7420"/>' : C.marin ? `<path d="M10 35 Q6 24 0 21 Q3 30 2 35 Q3 41 0 49 Q7 46 10 36Z" fill="${C.ailes[1]}" stroke="${C.noir}" stroke-width="1.3" stroke-linejoin="round"/>` : `<path d="M8 30 L0 37 L10 40Z" fill="${C.noir}" stroke="${C.noir}" stroke-linejoin="round"/>`}
  <path d="${corps}" fill="url(#c)"/><g clip-path="url(#k)" stroke="${C.noir}" fill="none">${rayures}</g>
  <path d="${corps}" fill="none" stroke="${C.bord}" stroke-width="1.2"/>
  <path d="${C.marin ? 'M60 27 Q54 15 44 16 Q50 20 47 23 Q53 23 54 29Z M60 41 Q54 53 44 52 Q50 48 47 45 Q53 45 54 39Z' : C.cornes ? 'M58 28 Q50 20 38 17 Q52 12 66 25Z M58 40 Q50 48 38 51 Q52 56 66 43Z' : 'M59 27 L49 19 L65 25Z M59 41 L49 49 L65 43Z'}" fill="${C.noir}" stroke="${C.noir}" stroke-width=".8" stroke-linejoin="round"/>
  <path d="M56 34 Q56 24 65 24 Q71 25 75 28.5 Q82 29 82 34 Q82 39 75 39.5 Q71 43 65 44 Q56 44 56 34Z" fill="url(#t)" stroke="${C.bord}" stroke-width="1.2"/>
  <circle cx="67" cy="28.8" r="3.3" fill="${C.oeil || '#111'}"/><circle cx="67" cy="39.2" r="3.3" fill="${C.oeil || '#111'}"/>
  <circle cx="68" cy="27.9" r="1.2" fill="#fff"/><circle cx="68" cy="38.3" r="1.2" fill="#fff"/>
  <circle cx="78.5" cy="32" r="1" fill="#4a2a00"/><circle cx="78.5" cy="36" r="1" fill="#4a2a00"/>`);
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

function nid() { // un nid de brindilles vu de haut, avec cinq œufs de dragon
  let h = 11; const alea = () => (h = (h * 16807) % 2147483647) / 2147483647;
  let brins = '';
  for (let i = 0; i < 150; i++) { // des brindilles couchées tout autour, un peu de travers
    const a = alea() * Math.PI * 2, r = 41 + alea() * 19, t = a + Math.PI / 2 + (alea() - 0.5) * 0.9, l = 9 + alea() * 11;
    const x = 75 + Math.cos(a) * r, y = 75 + Math.sin(a) * r, dx = Math.cos(t) * l, dy = Math.sin(t) * l;
    brins += `<path d="M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} Q${(x + Math.cos(a) * 3).toFixed(1)} ${(y + Math.sin(a) * 3).toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}" stroke="${['#5a3a1c', '#8a5f33', '#b98a50', '#d9b277', '#74491f'][i % 5]}" stroke-width="${(2 + alea() * 2).toFixed(1)}"/>`;
  }
  const oeufs = [[60, 58, -18, 'r'], [88, 57, 16, 'b'], [52, 82, -8, 'v'], [97, 82, 10, 'j'], [75, 83, 0, 'm']].map(([x, y, a, c]) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <ellipse cx="2" cy="5" rx="13" ry="16" fill="#000" opacity=".3"/><path d="M0 -18 C9 -18 13 -4 13 3 C13 12 7 16 0 16 C-7 16 -13 12 -13 3 C-13 -4 -9 -18 0 -18Z" fill="url(#${c})" stroke="#3a2412" stroke-width="1.3"/>
    <g fill="#fff" opacity=".55"><circle cx="5" cy="4" r="2.4"/><circle cx="-5" cy="8" r="1.8"/><circle cx="1" cy="-5" r="1.7"/><circle cx="-7" cy="-1" r="1.4"/></g><ellipse cx="-4" cy="-9" rx="2.4" ry="4.5" fill="#fff" opacity=".6" transform="rotate(20 -4 -9)"/></g>`).join('');
  return svg(150, 150, `<defs>${rad('o', ['#000:.45', '#000:0'], 0.5)}${rad('f', ['#4a2f16', '#2a1808'], 0.5)}${rad('r', ['#ffc0b0', '#e0483a', '#8a1a14'])}${rad('b', ['#d0efff', '#4aa3e0', '#1c4f8a'])}${rad('v', ['#dcf7b0', '#6fbf3a', '#2c6a1a'])}${rad('j', ['#fff6b8', '#ffc928', '#b87a08'])}${rad('m', ['#ead0ff', '#9a55d8', '#4a1f80'])}</defs>
  <circle cx="82" cy="84" r="68" fill="url(#o)"/><circle cx="75" cy="75" r="58" fill="#6b4522"/><circle cx="75" cy="75" r="43" fill="url(#f)"/>
  <g fill="none" stroke-linecap="round">${brins}</g>${oeufs}`);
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
const AUTRES = { bleu: ['#d6f6ff', '#2f9dff', '#0b2f8a'], sable: ['#fff0c0', '#c9a25a', '#6b4e1e'], nuit: ['#9aa6ff', '#232a7a', '#05071f'], roi: ['#ffd75e', '#8b0000', '#2a0000'] };

function dessins() {
  const couleurs = [['#ffc061', '#e8590c', '#7a2800'], ['#ff7b7b', '#c1121f', '#5c0000'], ['#d49bff', '#6a1b9a', '#2d0045']];
  const d = {
    fond: fond(), nid: nid(), buissons: buissons(), 
    glacon: svg(26, 26, `<defs>${rad('g', ['#ffffff', '#a8e4ff', '#2f8fe0'])}</defs><circle cx="13" cy="13" r="11" fill="url(#g)" stroke="#1c5fa8" stroke-width="1.5"/><path d="M13 5V21M6 9L20 17M20 9L6 17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`),
    goutte: svg(30, 22, `<defs>${rad('g', ['#ffffff', '#6fe8ff', '#0f86c8'])}</defs><path d="M1 11 Q12 9 17 3 A9 9 0 1 1 17 19 Q12 13 1 11Z" fill="url(#g)" stroke="#0a4f80" stroke-width="1.5"/><circle cx="23" cy="8" r="2" fill="#fff"/>`),
    feuillette: svg(30, 18, `<path d="M1 9 Q12 -3 29 9 Q12 21 1 9Z" fill="#8fe04a" stroke="#1f5212" stroke-width="1.5"/><path d="M1 9 H24 M9 9 L14 5 M9 9 L14 13 M16 9 L20 6 M16 9 L20 12" stroke="#1f5212" stroke-width="1" fill="none"/>`),
    couronne: svg(36, 28, `<path d="M3 24 L1 6 L11 14 L18 2 L25 14 L35 6 L33 24Z" fill="#ffd21f" stroke="#8a5000" stroke-width="2" stroke-linejoin="round"/><circle cx="18" cy="18" r="3" fill="#e0202a"/><circle cx="9" cy="19" r="2" fill="#2f9dff"/><circle cx="27" cy="19" r="2" fill="#3fbf4a"/>`),
    flamme: svg(40, 24, `<defs>${rad('f', ['#fff6c0', '#ffb000', '#ff3000'])}</defs><path d="M1 12 Q10 9 8 4 Q17 6 22 2 A10 10 0 0 1 22 22 Q17 18 8 20 Q10 15 1 12Z" fill="url(#f)" stroke="#8a0010" stroke-width="1.5" stroke-linejoin="round"/>`),
    venin: svg(22, 22, `<defs>${rad('v', ['#f4ffd0', '#9dff2e', '#3fbf00:0'], 0.5)}</defs><circle cx="11" cy="11" r="11" fill="url(#v)"/>`),
    feu: svg(28, 28, `<defs>${rad('f', ['#fffbe0', '#ffd000', '#ff5a00', '#ff2000:0'], 0.5)}</defs><circle cx="14" cy="14" r="14" fill="url(#f)"/>`),
    etincelle: svg(16, 16, `<defs>${rad('e', ['#fff', '#fff:0'], 0.5)}</defs><circle cx="8" cy="8" r="8" fill="url(#e)"/>`),
    ombre: svg(60, 30, `<defs>${rad('o', ['#000:.35', '#000:0'], 0.5)}</defs><ellipse cx="30" cy="15" rx="30" ry="15" fill="url(#o)"/>`),
    nuage: svg(320, 200, `<defs>${rad('o', ['#000:.14', '#000:0'], 0.5)}</defs><ellipse cx="160" cy="100" rx="160" ry="100" fill="url(#o)"/>`),
    miel: svg(34, 44, `<defs>${rad('m', ['#fff3b0', '#ffc21a', '#b86b00'], 0.35)}${rad('g', ['#ffe680:.8', '#ffe680:0'], 0.5)}</defs>
      <circle cx="17" cy="26" r="17" fill="url(#g)"/><path d="M17 3 Q7 18 7 27 A10 10 0 0 0 27 27 Q27 18 17 3Z" fill="url(#m)" stroke="#8a5000"/>
      <ellipse cx="13" cy="25" rx="2.5" ry="5" fill="#fff" opacity=".7"/>`),
    coeur: svg(28, 26, `<defs>${rad('h', ['#ff9a9a', '#e01e37', '#8a0012'])}</defs><path d="M14 24 C-6 10 4 -4 14 6 C24 -4 34 10 14 24Z" fill="url(#h)" stroke="#5a0010" stroke-width="1.5"/>`)
  };
  for (const h of Object.keys(HEROS)) { d[h + '0'] = gaspard(0, h); d[h + '1'] = gaspard(1, h); }
  couleurs.forEach((c, i) => { d['dragon' + (i + 1) + '_0'] = dragon(c, 0); d['dragon' + (i + 1) + '_1'] = dragon(c, 1); });
  for (const [k, c] of Object.entries(AUTRES)) { d[k + '_0'] = dragon(c, 0); d[k + '_1'] = dragon(c, 1); }
  d.rocher = svg(80, 70, `<defs>${rad('r', ['#e0c49a', '#a8784a', '#5e3f22'])}</defs><ellipse cx="44" cy="44" rx="36" ry="22" fill="#000" opacity=".2"/>
    <path d="M8 40 L14 18 L30 8 L52 10 L70 22 L72 44 L56 58 L24 58Z" fill="url(#r)" stroke="#4a3018" stroke-width="1.5"/>
    <path d="M30 8 L34 30 L14 18 M34 30 L52 10 M34 30 L56 58 M34 30 L70 22" stroke="#4a3018" stroke-width="1" opacity=".5" fill="none"/>`);
  d.soleil = svg(30, 30, `<circle cx="15" cy="15" r="8" fill="#ffd21f" stroke="#e08a00" stroke-width="1.5"/><path d="M15 1v5M15 24v5M1 15h5M24 15h5M5 5l3.5 3.5M21.5 21.5L25 25M5 25l3.5-3.5M21.5 8.5L25 5" stroke="#ffd21f" stroke-width="2.5" stroke-linecap="round"/>`);
  d.lune = svg(30, 30, `<path d="M20 3 A12 12 0 1 0 27 21 A9 9 0 1 1 20 3Z" fill="#fff5c0" stroke="#c9b060" stroke-width="1.5"/>`);
  // Les bulles de pouvoirs
  const rond = (c1, c2, corps) => svg(72, 72, `<defs>${rad('r', ['#ffffff', c1, c2])}</defs><circle cx="36" cy="36" r="32" fill="url(#r)" stroke="#fff" stroke-width="4"/>${corps}
    <path d="M14 28 Q19 14 33 11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`);
  const goutte = (x, y) => `<path d="M${x} ${y - 13} Q${x - 9} ${y} ${x - 8} ${y + 5} A8 8 0 0 0 ${x + 8} ${y + 5} Q${x + 9} ${y} ${x} ${y - 13}Z"/>`;
  let flocon = '';
  for (let a = 0; a < 360; a += 60) flocon += `<path d="M36 36 V15 M36 23 l-6 -5 M36 23 l6 -5" transform="rotate(${a} 36 36)"/>`;
  d.p_dard = rond('#ffe36b', '#e08a00', '<path d="M42 9 L20 40 H33 L28 63 L53 30 H39Z" fill="#fff8c0" stroke="#7a4300" stroke-width="3" stroke-linejoin="round"/>');
  d.p_gel = rond('#8fdcff', '#1f78c8', `<g stroke="#123f7a" stroke-width="8" stroke-linecap="round" fill="none">${flocon}</g><g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none">${flocon}</g>`);
  d.p_triple = rond('#c9a6ff', '#5a2aa0', `<g fill="#b6ff5c" stroke="#23500a" stroke-width="2.5">${goutte(36, 24)}${goutte(22, 47)}${goutte(50, 47)}</g>`);
  const bouche = `<path d="M15 46 Q2 20 26 12 Q40 10 48 26 L30 34Z" fill="#7a2fa0" stroke="#35104a" stroke-width="2.5"/><path d="M15 46 Q30 62 48 50 Q56 42 50 32 L30 34Z" fill="#9a45c4" stroke="#35104a" stroke-width="2.5"/><path d="M48 26 L30 34 L50 32Z" fill="#ff5a86"/><path d="M46 27 L45 32 L41 29 L39 33 L36 31 M49 32 L46 29" stroke="#fff" stroke-width="2" fill="none"/><g fill="#c8ff5a"><circle cx="22" cy="24" r="3"/><circle cx="33" cy="19" r="2.5"/><circle cx="24" cy="48" r="2.5"/><circle cx="36" cy="51" r="3"/></g>`; // la gueule de la plante carnivore
  d.p_plante = rond('#d4f59a', '#2f7a1e', `<g transform="translate(6 4)">${bouche}</g>`);
  d.plante = svg(100, 120, `<path d="M50 120 Q40 95 48 66" stroke="#1f5212" stroke-width="11" fill="none"/><path d="M50 120 Q40 95 48 66" stroke="#6fbf3a" stroke-width="7" fill="none"/><path d="M48 110 Q20 112 8 92 Q34 88 48 110Z M50 112 Q78 114 94 96 Q68 88 50 112Z" fill="#6fbf3a" stroke="#1f5212" stroke-width="2"/><g transform="translate(4 -8) scale(1.45)">${bouche}</g>`);
  d.p_vague = rond('#b8f4ff', '#0f78b8', `<path d="M9 50 Q20 48 24 34 Q30 14 46 17 Q60 21 58 34 Q52 25 45 29 Q38 36 46 46 Q54 52 63 49 Q54 64 36 64 Q18 64 9 50Z" fill="#1f9fe0" stroke="#08406a" stroke-width="2.5" stroke-linejoin="round"/><path d="M26 42 Q32 21 46 22 Q54 24 56 29 M24 52 Q34 58 46 55" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
  d.p_malus = rond('#8a7a9a', '#2a1a3a', '<path d="M14 54 H54 Q62 54 60 44 L57 34" stroke="#c8d88a" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="33" cy="39" r="15" fill="#b0703a" stroke="#4a2a10" stroke-width="2.5"/><path d="M33 39 Q38 36 38 41 Q35 47 28 43 Q24 34 33 30 Q43 30 44 41" stroke="#4a2a10" stroke-width="2.5" fill="none"/><path d="M55 34 L52 25 M59 34 L62 25" stroke="#c8d88a" stroke-width="2.5" stroke-linecap="round"/>');
  d.p_vite = rond('#fff0a0', '#e0701a', '<path d="M14 20 L34 36 L14 52 M36 20 L56 36 L36 52" stroke="#7a3000" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 20 L34 36 L14 52 M36 20 L56 36 L36 52" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
  d.p_oxy = rond('#bff3ff', '#1f8fb8', `<g fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="2"><circle cx="20" cy="22" r="6"/><circle cx="54" cy="52" r="5"/></g><text x="36" y="47" font-size="26" font-weight="bold" text-anchor="middle" fill="#fff" stroke="#0a4a6a" stroke-width="1.5" font-family="Arial">x2</text>`);
  d.p_bombe = rond('#ffb0a0', '#b8261a', `<circle cx="33" cy="42" r="17" fill="#222" stroke="#000" stroke-width="2"/><rect x="38" y="20" width="9" height="8" rx="2" fill="#555" transform="rotate(35 42 24)"/><path d="M46 20 Q52 10 58 14" stroke="#c9a060" stroke-width="3" fill="none"/><circle cx="58" cy="13" r="5" fill="#ffd000"/><circle cx="27" cy="36" r="4" fill="#fff" opacity=".6"/>`);
  // Le feuillage : trois couches de touffes (ombre, milieu, soleil), puis des petites feuilles ; toujours le même dessin
  let hasard = 7; const alea = () => (hasard = (hasard * 16807) % 2147483647) / 2147483647;
  const touffe = (x, y, t) => { let p = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, q = t * (0.86 + alea() * 0.28), b = a + Math.PI / 9; p += `${i ? 'Q' + (x + Math.cos(a - Math.PI / 9) * t * 1.28).toFixed(1) + ' ' + (y + Math.sin(a - Math.PI / 9) * t * 1.2).toFixed(1) + ' ' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)} `; } return `<path d="${p}Z"/>`; };
  const couche = (n, rx, ry, dy, t) => { let p = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + alea(), e = 0.45 + alea() * 0.55; p += touffe(70 + Math.cos(a) * rx * e, 55 + dy + Math.sin(a) * ry * e, t * (0.8 + alea() * 0.4)); } return p; };
  let feuilles = ''; for (let i = 0; i < 70; i++) { const a = alea() * 6.28, e = Math.sqrt(alea()), x = 70 + Math.cos(a) * 56 * e, y = 52 + Math.sin(a) * 38 * e; feuilles += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="1.6" transform="rotate(${Math.round(alea() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${['#c9e88a', '#8fc152', '#2f5f1a'][i % 3]}"/>`; }
  d.feuillage = svg(140, 110, `<g fill="#23480f">${touffe(70, 56, 40)}${couche(12, 50, 34, 4, 17)}</g><g fill="#3c7420">${touffe(68, 50, 32)}${couche(11, 44, 28, -2, 14)}</g><g fill="#5f9e33">${couche(9, 36, 20, -10, 11)}</g><g fill="#8cc653" opacity=".85">${couche(6, 26, 11, -19, 7)}</g><g opacity=".8">${feuilles}</g>`);
  d.tronc = svg(80, 380, `<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d6844"/><stop offset=".35" stop-color="#6d4a2c"/><stop offset="1" stop-color="#35200f"/></linearGradient></defs>
    <path d="M30 0 Q29 180 27 320 Q24 352 4 380 L26 374 L38 380 L52 374 L77 380 Q56 352 53 320 Q51 180 50 0Z" fill="url(#t)" stroke="#28170a" stroke-width="1.5"/>
    <g fill="none" stroke="#2c1a0b" stroke-width="1.6" opacity=".65" stroke-linecap="round"><path d="M35 5 Q32 60 36 110 M43 20 Q47 80 42 140 M34 130 Q37 180 32 230 M45 160 Q42 220 46 270 M37 240 Q34 300 30 350 M44 290 Q46 330 56 360 M39 60 V95 M39 190 V215"/><ellipse cx="41" cy="150" rx="4" ry="8"/></g>
    <path d="M33 10 Q31 170 31 310" stroke="#b98d60" stroke-width="2" opacity=".45" fill="none"/><path d="M14 380 Q20 366 24 380 M58 380 Q62 364 68 380" stroke="#5f9e33" stroke-width="3" fill="none"/>`);
  d.volcan = svg(260, 200, `<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a3a"/><stop offset="1" stop-color="#2a1610"/></linearGradient>${rad('l', ['#fff3a0', '#ff8a00', '#ff2000:0'], 0.5)}</defs>
    <ellipse cx="130" cy="28" rx="60" ry="30" fill="url(#l)"/><path d="M0 200 L100 30 Q130 20 160 30 L260 200Z" fill="url(#v)" stroke="#1a0c08" stroke-width="2"/>
    <path d="M112 30 Q104 80 120 120 Q110 160 128 200 M150 32 Q160 70 148 110" stroke="#ff5a00" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><ellipse cx="130" cy="30" rx="30" ry="7" fill="#ffb000"/>`);
  for (const [i, c] of [['0', ['#e6d6c6', '#a08a7a', '#54453f']], ['1', ['#dfe6f2', '#8d9ab2', '#3f4a62']]]) // astéroïdes : gris-brun et gris-bleu, pleins de trous
    d['asteroide' + i] = svg(80, 80, `<defs>${rad('a', c, 0.35)}</defs><path d="${i === '0' ? 'M22 9 L44 4 L62 12 L76 30 L73 50 L62 68 L42 76 L22 70 L7 54 L4 32Z' : 'M30 5 L52 7 L70 20 L75 42 L66 62 L48 75 L28 72 L10 62 L4 40 L12 18Z'}" fill="url(#a)" stroke="#2a2230" stroke-width="2.5" stroke-linejoin="round"/><g fill="${c[2]}" opacity=".65"><ellipse cx="28" cy="28" rx="9" ry="7"/><ellipse cx="54" cy="36" rx="6" ry="5"/><ellipse cx="38" cy="56" rx="10" ry="7"/><circle cx="60" cy="56" r="4"/><circle cx="18" cy="46" r="3.5"/></g><g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.8"><path d="M20 32 Q27 38 36 31 M49 39 Q54 43 59 39 M29 60 Q38 66 47 60"/></g>`);
  d.algue = svg(40, 160, `<path d="M20 160 Q4 130 18 100 Q32 70 16 40 Q8 20 20 0 Q36 24 28 46 Q20 72 32 100 Q40 130 26 160Z" fill="#3fa84a" stroke="#1a5a22" stroke-width="2"/>`);
  d.bulleair = svg(34, 34, `<circle cx="17" cy="17" r="14" fill="#bff3ff" fill-opacity=".35" stroke="#fff" stroke-width="2.5"/><circle cx="12" cy="12" r="4" fill="#fff" opacity=".85"/>`);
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
        for (const h of Object.keys(HEROS)) this.anims.create({ key: h, frames: [{ key: h + '0' }, { key: h + '1' }], frameRate: 14, repeat: -1 });
        for (const k of Object.keys(AUTRES)) this.anims.create({ key: k, frames: [{ key: k + '_0' }, { key: k + '_1' }], frameRate: k === 'roi' ? 4 : 9, repeat: -1 });
        for (const i of [1, 2, 3]) this.anims.create({ key: 'dragon' + i, frames: [{ key: `dragon${i}_0` }, { key: `dragon${i}_1` }], frameRate: 7, repeat: -1 });
        // Après une mise à jour toute seule, on retrouve la page du début (celle des dragons) et son dragon, sans redemander qui on est
        const dragonAvant = sessionStorage.getItem('gaspard-maj'); sessionStorage.removeItem('gaspard-maj');
        if (HEROS[dragonAvant]) this.registry.set('heros', dragonAvant);
        this.scene.start(HEROS[dragonAvant] ? 'menu' : 'qui');
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code);
    }
  }
}

function nidEtDragon(s, ny = 245) { // le nid, et le dragon choisi qui vole autour (menu et page du compte)
  s.add.image(CX, ny, 'nid').setScale(1 / Z).setDepth(2);
  s.add.image(CX, ny, 'buissons').setScale(1 / Z).setDepth(3);
  const g = s.add.sprite(0, 0, heros(s) + '0').setScale(1.5 / Z).setDepth(8).play(heros(s));
  const o = s.add.image(0, 0, 'ombre').setScale(1.4 / Z).setDepth(4);
  s.tweens.addCounter({ from: 0, to: Math.PI * 2, duration: 6000, repeat: -1, onUpdate: t => {
    const a = t.getValue();
    g.setPosition(CX + Math.cos(a) * 140, ny + Math.sin(a) * 85); o.setPosition(g.x + 14, g.y + 22);
    g.rotation = Math.atan2(Math.cos(a) * 85, -Math.sin(a) * 140); g.setFlipY(Math.sin(a) > 0);
  } });
  return g;
}

class Menu extends Phaser.Scene {
  constructor() { super('menu'); }
  create() {
    decor(this);
    const g = nidEtDragon(this);
    verifierVersion();
    const titre = texte(this, CX, 72, (joueur() ? joueur().nom : 'Gaspar') + (joueur() && gardienne(joueur()) ? ', gardienne' : ', gardien') + ' des œufs', 44, '#ffd21f'); // le joueur est le gardien
    if (titre.width > W - 190) titre.setScale((W - 190) / titre.width);
    const pan = this.add.graphics().setDepth(9);
    pan.fillStyle(V.fond, 0.72); pan.fillRoundedRect(CX - 305, 350, 610, 195, 18);
    texte(this, CX, 448, [
      'Protège les œufs des dragons de feu !',
      'Flèches ou souris : voler       Espace : cracher',
      'Sur tablette : pose ton doigt pour voler et cracher',
      'Miel doré : +1 vie    Bulle magique : un pouvoir (cases en bas, touches 1 à 6)',
      'Attention : le soir et la nuit, les dragons sont plus forts !',
      (joueur() ? 'Meilleur score de ' + joueur().nom + ' : ' : 'Meilleur score : ') + meilleur()
    ], 20).setLineSpacing(4);
    Son.changer('Menu'); this.registry.set('sac', SAC_VIDE()); this.registry.set('serie', 0); this.registry.set('super', false);
    texte(this, W - 12, H - 14, 'M : couper le son', 14).setOrigin(1, 1);
    const start = n => { // plein écran quand c'est possible (pas sur iPhone)
      if (this.scale.fullscreen.available && matchMedia('(pointer: coarse)').matches) this.scale.startFullscreen();
      garder({ dragon: heros(this) });
      aller(this, n);
    };
    // On ne choisit pas le niveau : l'aventure commence toujours au nid
    const jouer = this.add.rectangle(CX, 568, 330, 54, V.vert, 0.98).setStrokeStyle(4, 0xffe600).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => start(0));
    this.tweens.add({ targets: [jouer, texte(this, CX, 568, 'Commencer le niveau', 26).setDepth(11)], scale: 1.04, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.inOut' });
    // Choisir son dragon (toucher une case, ou flèches haut et bas)
    for (const [i, txt, page, data] of [[-0.5, 'Classement', 'scores', { page: 'classement' }], [0.5, 'Mon compte', 'scores', { page: 'moi' }]]) {
      const x = CX + i * 172; // en haut, côte à côte
      this.add.rectangle(x, 23, 162, 34, i < 0 ? V.violet : V.rose, 0.97).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.scene.start(page, data));
      texte(this, x, 23, txt, 16).setDepth(11);
    }
    this.add.rectangle(64, 116, 108, 34, V.rouge, 0.97).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => { // quitter sa session
      localStorage.removeItem(CLE_JOUEUR); this.registry.remove('heros'); this.scene.start('qui');
    });
    texte(this, 64, 116, 'Retour', 16).setDepth(11);
    texte(this, 10, 14, joueur() ? 'Utilisateur :' : '', 13, '#fff3b0').setOrigin(0, 0.5); // en haut à gauche : qui joue
    const qui = texte(this, 10, joueur() ? 34 : 23, joueur() ? joueur().nom : 'Aucun utilisateur', 17, '#b6ff5c').setOrigin(0, 0.5);
    if (qui.width > CX - 182) qui.setScale((CX - 182) / qui.width); // ne pas toucher les boutons
    texte(this, W - 75, 102, 'Ton dragon', 20, '#fff3b0');
    const noms = Object.keys(HEROS), cases = noms.map((h, i) => {
      const y = 135 + i * 39;
      this.add.sprite(W - 75, y - 5, h + '0').setScale(0.5 / Z).setDepth(11).play(h);
      texte(this, W - 75, y + 11, HEROS[h].nom, 12).setDepth(12);
      return this.add.rectangle(W - 75, y, 116, 36, [V.bleu, V.turquoise, V.vert, V.rose, V.jaune, V.rouge, V.orange][i % 7], 0.92).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => choisir(h));
    });
    const choisir = h => { this.registry.set('heros', h); g.play(h); cases.forEach((c, i) => c.setStrokeStyle(noms[i] === h ? 6 : 2, noms[i] === h ? 0xffe600 : 0xffffff)); };
    const voisin = d => choisir(noms[(noms.indexOf(heros(this)) + d + noms.length) % noms.length]);
    choisir(heros(this));
    this.input.keyboard.on('keydown-UP', () => voisin(-1)); this.input.keyboard.on('keydown-DOWN', () => voisin(1));
    this.input.keyboard.once('keydown-SPACE', () => start(0));
  }
}

// Une couleur vive différente pour chaque compte ; chacun garde la sienne (couleur) même si on en supprime un autre
// Les couleurs vives de toutes les cases et de tous les boutons (pas de noir ni de marron : demandé)
const V = { rouge: 0xf0403c, orange: 0xff8a1a, vert: 0x2fb344, turquoise: 0x12b5a0, bleu: 0x2a8cff, violet: 0x8f4dff, rose: 0xe04bc8, jaune: 0xf2b200, fond: 0x0f7ad1 };
const VIVES = [0xf0403c, 0xff951a, 0x35b845, 0x2a8cff, 0xe04bc8];
function couleurs(l) { // { nom: numéro de couleur }
  const pris = new Set(), res = {};
  for (const c of l) if (c.couleur >= 0 && !pris.has(c.couleur)) pris.add(res[c.nom] = c.couleur);
  for (const c of l) if (!(c.nom in res)) pris.add(res[c.nom] = Math.max(0, VIVES.findIndex((_, i) => !pris.has(i))));
  return res;
}

// Appui court : court() quand on lâche ; appui long (0,6 s) : long()
function appui(s, zone, court, long) {
  let minuteur = 0; // la vraie horloge, pas celle du jeu, qui ralentit quand l'image rame
  const stop = () => { clearTimeout(minuteur); minuteur = 0; };
  zone.on('pointerdown', () => { stop(); minuteur = setTimeout(() => { minuteur = 0; long(); }, 600); });
  zone.on('pointerup', () => { if (minuteur) { stop(); court(); } });
  zone.on('pointerout', stop); s.events.once('shutdown', stop);
}
// « Supprimer ce compte ? », avec deux boutons : Annuler et Supprimer
function demanderSupprimer(s, nom, suite) {
  const fond = s.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.65).setDepth(20).setInteractive(); // bloque le reste de la page
  const tout = [fond, s.add.rectangle(CX, 265, 460, 190, V.fond, 0.98).setStrokeStyle(4, 0xffe27a).setDepth(21),
    texte(s, CX, 212, 'Supprimer le compte ' + nom + ' ?', 24, '#ffd21f').setDepth(22), texte(s, CX, 248, 'Tous ses scores seront effacés', 17, '#ffe08a').setDepth(22)];
  tout[2].setScale(Math.min(1, 430 / tout[2].width));
  const bouton = (x, txt, couleur, action) => tout.push(
    s.add.rectangle(x, 310, 195, 52, couleur, 1).setStrokeStyle(3, 0xffe27a).setDepth(22).setInteractive({ useHandCursor: true }).on('pointerdown', action), texte(s, x, 310, txt, 20).setDepth(23));
  bouton(CX - 108, 'Annuler', V.bleu, () => tout.forEach(o => o.destroy()));
  bouton(CX + 108, 'Supprimer', V.rouge, () => {
    localStorage.setItem(CLE_COMPTES, JSON.stringify(comptes().filter(c => c.nom !== nom)));
    if (localStorage.getItem(CLE_JOUEUR) === nom) localStorage.removeItem(CLE_JOUEUR);
    suite();
  });
}

// À l'ouverture du jeu : on choisit son utilisateur, ou « Aucun utilisateur » (le compte commun)
class Qui extends Phaser.Scene {
  constructor() { super('qui'); }
  create() {
    decor(this); Son.changer('Menu'); verifierVersion();
    texte(this, CX, 50, 'Qui es-tu ?', 46, '#ffd21f');
    const moi = joueur(), l = comptes(), teinte = couleurs(l);
    const bouton = (x, y, larg, txt, couleur, action, long) => {
      const zone = this.add.rectangle(x, y, larg, 54, couleur, 0.95).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true });
      if (long) appui(this, zone, action, long); else zone.on('pointerdown', action);
      texte(this, x, y, txt, 18).setDepth(11);
    };
    const entrer = nom => {
      if (nom) { localStorage.setItem(CLE_JOUEUR, nom); this.registry.set('heros', joueur().dragon); } else localStorage.removeItem(CLE_JOUEUR);
      this.scene.start('menu');
    };
    nidEtDragon(this, l.length ? 315 : 270);
    if (l.length) texte(this, CX, 98, 'Tu as déjà un compte ? Touche ton nom  (appui long : supprimer)', 20, '#b6ff5c'); // en haut : les comptes
    l.forEach((c, i) => bouton(CX + (i - (l.length - 1) / 2) * 130, 146, 122, c.nom, VIVES[teinte[c.nom]], () => entrer(c.nom), () => demanderSupprimer(this, c.nom, () => this.scene.restart())));
    bouton(CX - 125, 510, 232, 'Créer un compte', V.vert, () => this.scene.start('compte', { de: 'qui' }));
    bouton(CX + 125, 510, 232, 'Aucun utilisateur', V.bleu, () => entrer(null)); // le compte commun
    if (moi) this.input.keyboard.once('keydown-SPACE', () => entrer(moi.nom));
  }
}

// La page du compte : le nid, le dragon choisi, et une case pour écrire son nom
class Compte extends Phaser.Scene {
  constructor() { super('compte'); }
  create({ de = 'menu' } = {}) {
    decor(this);
    nidEtDragon(this);
    Son.changer('Menu');
    const moi = joueur(), liste = comptes(), teinte = couleurs(liste);
    texte(this, CX, 62, 'Créer un compte', 44, '#ffd21f');
    this.add.graphics().setDepth(9).fillStyle(V.fond, 0.72).fillRoundedRect(CX - 250, 362, 500, 138, 18);
    texte(this, CX, 388, 'Écris ton nom (un surnom, c\'est encore mieux)', 20);
    const info = texte(this, CX, 480, 'Ton compte reste sur cet appareil', 16, '#fff3b0');
    const bouton = (x, y, l, txt, couleur, action, h = 48, long) => {
      const zone = this.add.rectangle(x, y, l, h, couleur, 0.95).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true });
      if (long) appui(this, zone, action, long); else zone.on('pointerdown', action);
      return texte(this, x, y, txt, 18).setDepth(11);
    };
    // La case pour écrire : une vraie case de la page web, posée sur le jeu (le clavier de la tablette s'ouvre)
    const champ = document.createElement('input');
    Object.assign(champ, { type: 'text', maxLength: 12, placeholder: 'Ton nom', autocomplete: 'off', spellcheck: false });
    champ.setAttribute('aria-label', 'Ton nom');
    document.body.append(champ);
    const placer = () => {
      const c = this.game.canvas.getBoundingClientRect(), k = c.width / W;
      champ.style.cssText = `position:fixed;left:${c.left + (CX - 225) * k}px;top:${c.top + 410 * k}px;width:${290 * k}px;height:${46 * k}px;box-sizing:border-box;margin:0;padding:0 ${12 * k}px;border:${3 * k}px solid #ffe27a;border-radius:${8 * k}px;background:#fff8e0;color:#3b1d00;font:bold ${Math.max(16, 22 * k)}px ${POLICE};-webkit-user-select:text;user-select:text;touch-action:auto;outline:none`;
    };
    placer(); addEventListener('resize', placer);
    this.input.keyboard.disableGlobalCapture(); // sinon la barre d'espace ne s'écrit pas
    const fermer = () => { removeEventListener('resize', placer); champ.remove(); this.input.keyboard.enableGlobalCapture(); };
    this.events.once('shutdown', fermer);
    const entrer = nom => { // prend le dragon de ce joueur
      localStorage.setItem(CLE_JOUEUR, nom); this.registry.set('heros', joueur().dragon); Son.jouer('record'); this.scene.start('menu');
    };
    const creer = () => {
      const nom = champ.value.replace(/\s+/g, ' ').trim(), deja = liste.find(c => c.nom.toLowerCase() === nom.toLowerCase());
      if (!nom) return info.setText('Écris d\'abord ton nom !').setColor('#ffb080');
      if (deja) return info.setText('« ' + deja.nom + ' » est déjà pris : choisis un autre nom !').setColor('#ffb080');
      if (liste.length >= MAX_COMPTES) return info.setText('Il y a déjà ' + MAX_COMPTES + ' comptes : enlève-en un avec ×').setColor('#ffb080');
      localStorage.setItem(CLE_COMPTES, JSON.stringify([...liste.map(c => ({ ...c, couleur: teinte[c.nom] })), { nom, couleur: couleurs([...liste, { nom }])[nom], dragon: heros(this), meilleur: 0, scores: [] }])); entrer(nom);
    };
    champ.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') creer(); }); // M et les flèches écrivent, sans toucher au jeu
    bouton(CX + 152, 433, 146, 'Créer', V.vert, creer, 46);
    bouton(moi ? CX - 110 : CX, 548, 200, 'Retour', V.orange, () => this.scene.start(de));
    if (moi) bouton(CX + 110, 548, 200, 'Aucun utilisateur', V.bleu, () => { localStorage.removeItem(CLE_JOUEUR); this.scene.start('menu'); });
    // Les comptes déjà créés : les toucher pour jouer, appui long ou × pour les supprimer
    if (liste.length) texte(this, W - 90, 102, 'Les joueurs', 20, '#fff3b0');
    liste.forEach((c, i) => {
      const y = 140 + i * 46;
      const supprimer = () => demanderSupprimer(this, c.nom, () => this.scene.restart({ de }));
      bouton(W - 106, y, 128, c.nom, VIVES[teinte[c.nom]], () => entrer(c.nom), 38, supprimer);
      bouton(W - 22, y, 32, '×', V.rouge, supprimer, 38);
    });
  }
}

// Le classement des joueurs de cet appareil, et « Mon compte » avec tous ses scores
class Scores extends Phaser.Scene {
  constructor() { super('scores'); }
  create({ page, debut = 0 }) {
    decor(this);
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.45).setDepth(2);
    this.add.graphics().setDepth(3).fillStyle(V.fond, 0.85).fillRoundedRect(CX - 310, 105, 620, 385, 18);
    const bouton = (x, txt, action) => {
      this.add.rectangle(x, 545, 190, 48, x < CX ? V.turquoise : x > CX ? V.bleu : V.orange, 0.97).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', action);
      texte(this, x, 545, txt, 18).setDepth(11);
    };
    bouton(CX, 'Retour', () => this.scene.start('menu'));
    if (page === 'classement') {
      texte(this, CX, 58, 'Classement de la semaine', 44, '#ffd21f');
      const tous = [...comptes(), { nom: 'Aucun utilisateur', dragon: 'gaspard', commun: true, scores: scoresCommuns() }]; // le compte commun est dedans aussi
      const l = tous.map(c => ({ ...c, pts: scoreSemaine(c) })).filter(c => !c.commun || c.pts || scoreSemaine(c, 1) || !joueur()).sort((a, b) => b.pts - a.pts), moi = joueur();
      if (!l.length) texte(this, CX, 290, 'Pas encore de joueur : crée un compte !', 24);
      l.forEach((c, i) => {
        const y = 150 + i * (l.length > 5 ? 52 : 62), coul = (c.pts && ['#ffd21f', '#e8eef4', '#f0a060'][i]) || '#fff', h = HEROS[c.dragon] ? c.dragon : 'gaspard';
        const rang = l.findIndex(o => o.pts === c.pts) + 1; // même score, même place
        if (moi ? moi.nom === c.nom : c.commun) this.add.rectangle(CX, y, 596, l.length > 5 ? 46 : 54, V.vert, 0.95).setDepth(4);
        texte(this, CX - 270, y, c.pts ? rang + (rang === 1 ? 'er' : 'e') : '-', 26, coul);
        this.add.sprite(CX - 195, y, h + '0').setScale((l.length > 5 ? 0.72 : 0.9) / Z).setDepth(10).play(h);
        texte(this, CX - 130, y, c.nom, 26).setOrigin(0, 0.5);
        texte(this, CX + 285, y, c.pts + ' points', 26, coul).setOrigin(1, 0.5);
      });
      // Le gagnant de la semaine d'avant (ou les gagnants, en cas d'égalité)
      const max = Math.max(0, ...l.map(c => scoreSemaine(c, 1))), rois = l.filter(c => max && scoreSemaine(c, 1) === max).map(c => c.nom);
      if (rois.length) {
        const t = texte(this, CX + 18, 443, `Semaine d'avant : ${rois.length > 2 ? rois.length + ' gagnants' : rois.join(' et ')}, ${max} points`, 20, '#ffd21f');
        this.add.image(t.x - t.width / 2 - 24, 441, 'couronne').setScale(1 / Z).setDepth(10);
      }
      texte(this, CX, 472, 'Les joueurs de cet appareil  ·  tout repart à zéro chaque lundi à minuit', 16, '#fff3b0');
      return;
    }
    const c = joueur(), tous = mesScores().sort((a, b) => b[0] - a[0]), h = heros(this), parPage = 12; // du meilleur au moins bon
    texte(this, CX, 58, c ? c.nom : 'Aucun utilisateur', 44, '#ffd21f');
    this.add.sprite(CX - 245, 150, h + '0').setScale(1.1 / Z).setDepth(10).play(h);
    texte(this, CX, 150, (c ? 'Mon record : ' : 'Record : ') + meilleur(), 36, '#ffd21f');
    if (c) { // le jeu devine gardien ou gardienne d'après le prénom ; ce bouton corrige s'il se trompe
      this.add.rectangle(CX + 238, 150, 126, 36, V.rose, 0.97).setStrokeStyle(3, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => { garder({ genre: gardienne(c) ? 'm' : 'f' }); this.scene.restart({ page, debut }); });
      texte(this, CX + 238, 150, gardienne(c) ? 'Gardienne' : 'Gardien', 17).setDepth(11);
    }
    texte(this, CX, 200, tous.length ? `${c ? 'Tes scores' : 'Les scores de tout le monde, ensemble'} (${tous.length} partie${tous.length > 1 ? 's' : ''})` : 'Pas encore de score : joue une partie !', 20, '#fff3b0');
    tous.slice(debut, debut + parPage).forEach(([pts, date], i) => {
      const x = CX - 285 + Math.floor(i / 6) * 300, y = 240 + (i % 6) * 40;
      texte(this, x + 18, y, debut + i + 1 + '.', 18, '#fff3b0');
      texte(this, x + 50, y, new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), 18).setOrigin(0, 0.5);
      texte(this, x + 265, y, pts + ' points', 20, pts === meilleur() && pts ? '#ffd21f' : '#fff').setOrigin(1, 0.5);
    });
    if (!debut) bouton(CX - 205, 'Changer de joueur', () => this.scene.start('qui'));
    if (debut > 0) bouton(CX - 205, 'Meilleurs', () => this.scene.restart({ page, debut: debut - parPage }));
    if (debut + parPage < tous.length) bouton(CX + 205, 'Suivants', () => this.scene.restart({ page, debut: debut + parPage }));
  }
}

// La journée dure 80 secondes : matin, midi, soir, nuit
// Les pouvoirs : on les garde d'un niveau à l'autre, et on choisit lequel utiliser
const POUVOIRS = {
  gel: { nom: 'Gel', couleur: 0x7fd8ff, duree: 4000 }, triple: { nom: 'Triple venin', couleur: 0xb6ff5c, duree: 8000 },
  dard: { nom: 'Dard royal' }, bombe: { nom: 'Bombe' }, oxy: { nom: 'Oxygène x2' },
  plante: { nom: 'Plante carnivore' }, // seulement pour le dragon Feuille
  vague: { nom: 'Grande vague' }, // seulement pour le dragon Mer, au nid
  vite: { nom: 'Vol rapide', couleur: 0xffd21f, duree: 8000 } // seul le dragon va plus vite, pas le décor
};
const ORDRE = ['gel', 'triple', 'dard', 'bombe', 'oxy', 'vite'];
const SAC_VIDE = () => ({ gel: 0, triple: 0, dard: 0, bombe: 0, oxy: 0, vite: 0, plante: 0, vague: 0 });
const ordre = s => { const h = HEROS[heros(s)]; return h.plante ? [...ORDRE, 'plante'] : h.marin ? ORDRE.map(n => (n === 'oxy' ? 'vague' : n)) : ORDRE; }; // les cases du bas (Mer n'a pas besoin d'oxygène : la vague prend sa place)
const but = (s, N) => (N.cle === 'mer' && HEROS[heros(s)].marin ? 'Tu respires sous l\'eau : nage où tu veux !' : N.but); // le but du niveau
const caseX = (s, i) => CX + (i - (ordre(s).length - 1) / 2) * 74; // place des cases en bas
const ELAN = 1.8; // vitesse multipliée par le vol rapide
// Récompenses : 250 points sans perdre de vie = une bombe ; 1000 = super venin (2 coups à chaque fois).
// Et tous les 1000 points de score, même en ayant perdu des vies : un éclair (dard royal), qui bat tous les dragons de l'écran
function serie(s, pts) { // à appeler juste après avoir ajouté pts à s.score
  const r = s.registry, avant = r.get('serie') || 0, apres = avant + pts, mille = Math.floor(s.score / 1000), dit = [];
  r.set('serie', apres);
  if (mille > Math.floor((s.score - pts) / 1000)) { r.get('sac').dard++; dit.push(mille * 1000 + ' points : un éclair qui bat tous les dragons !'); }
  const vagues = HEROS[heros(s)].marin ? Math.floor(s.score / 500) - Math.floor((s.score - pts) / 500) : 0;
  if (vagues > 0) { r.get('sac').vague += vagues; dit.push(Math.floor(s.score / 500) * 500 + ' points : une grande vague pour le nid !'); }
  if (avant < 1000 && apres >= 1000) { r.set('super', true); dit.push('1000 points sans perdre de vie : super venin !'); }
  if (Math.floor(apres / 250) > Math.floor(avant / 250)) { r.get('sac').bombe++; dit.push('250 points sans perdre de vie : une bombe !'); }
  if (dit.length) Son.jouer('record');
  dit.forEach((m, i) => (i ? s.time.delayedCall(i * 2800, () => s.annonce(m)) : s.annonce(m))); // l'un après l'autre
}
function perdreVie(s) {
  s.registry.set('serie', 0);
  if (s.registry.get('super')) { s.registry.set('super', false); s.bulle(s.g.x, s.g.y - 50, 'Super venin perdu', '#ff8080'); }
}
const LENT = 5000; // durée du malus escargot
function malus(s, o) { // la bulle escargot : à éviter ! Le dragon devient très lent
  s.lent = LENT; s.vite = 0; Son.jouer('aie'); s.fx.fumee.explode(16, o.x, o.y); o.destroy();
  s.bulle(s.g.x, s.g.y - 34, 'Tout lent !', '#ff8080');
}
const elan = s => (HEROS[heros(s)].vitesse || 1) * (s.lent > 0 ? 0.4 : s.vite > 0 ? ELAN : 1); // ce qui multiplie la vitesse du dragon
// Une plante carnivore empoisonnée pousse sous le dragon et l'avale
function planter(s, x, y, dragonImg) {
  const p = s.add.image(x, y + 42, 'plante').setOrigin(0.5, 1).setScale(0).setDepth(9.1), v = s.add.image(x, y, dragonImg.texture.key).setScale(dragonImg.scaleX, dragonImg.scaleY).setRotation(dragonImg.rotation).setDepth(9.2);
  s.tweens.add({ targets: p, scale: 1 / Z, duration: 250, ease: 'Back.out' });
  s.tweens.add({ targets: v, scale: 0, y: y - 8, angle: '+=200', delay: 250, duration: 350, onComplete: () => { v.destroy(); s.fx.vert.explode(14, x, y); } });
  s.tweens.add({ targets: p, scale: 0, delay: 1000, duration: 250, onComplete: () => p.destroy() });
}
const attente = s => (HEROS[heros(s)].plante ? 0.35 : 1); // Feuille trouve des bulles de pouvoir presque trois fois plus souvent
function gagnerPouvoir(s, o) {
  if (o.nom === 'malus') return malus(s, o);
  const sac = s.registry.get('sac') || SAC_VIDE();
  const nb = o.nom === 'gel' && HEROS[heros(s)].gelDouble ? 2 : 1;
  sac[o.nom] += nb; s.registry.set('sac', sac);
  s.fx.or.explode(24, o.x, o.y); Son.jouer('miel'); o.destroy();
  s.bulle(s.g.x, s.g.y - 34, POUVOIRS[o.nom].nom + (nb > 1 ? ' x' + nb : '') + ' !', '#ffd21f');
  if (!s.registry.get('dit')) { s.registry.set('dit', true); s.annonce('Touche sa case en bas (ou son numéro) pour l\'utiliser !'); }
}
function barrePouvoirs(s, utilisable) {
  if (!s.registry.get('sac')) s.registry.set('sac', SAC_VIDE());
  const cases = ordre(s).map((n, i) => {
    const x = caseX(s, i), y = H - 40;
    s.add.rectangle(x, y, 64, 64, { gel: V.bleu, triple: V.vert, dard: V.jaune, bombe: V.rouge, oxy: V.turquoise, vite: V.orange, plante: V.rose, vague: V.turquoise }[n], 0.75).setStrokeStyle(3, 0xffffff, 0.7).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => s.utiliser(n));
    texte(s, x - 24, y - 24, String(i + 1), 14).setDepth(10.5);
    return { n, img: s.add.image(x, y, 'p_' + n).setScale(0.75 / Z).setDepth(10.2), nb: texte(s, x + 20, y + 21, '', 18).setDepth(10.5) };
  });
  ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'].slice(0, cases.length).forEach((k, i) => s.input.keyboard.on('keydown-' + k, () => s.utiliser(cases[i].n)));
  return () => {
    const sac = s.registry.get('sac');
    for (const c of cases) { c.img.setAlpha(sac[c.n] > 0 && utilisable(c.n) ? 1 : 0.25); c.nb.setText(sac[c.n] ? 'x' + sac[c.n] : ''); }
  };
}
const JOUR = 80;
const NID = { ecart: 2100, vit: 0.016, feu: 5000 }; // réglages du nid : temps entre deux dragons, leur vitesse, temps entre deux flammes
const PHASES = [['Matin', 0], ['Midi', 20], ['Soir', 40], ['Nuit', 55]];
const LUMIERE = [[0, 0xff9a40, 0.22], [12, 0xffffff, 0], [38, 0xffffff, 0], [46, 0xff6a20, 0.25], [55, 0x101a50, 0.55], [76, 0x101a50, 0.55], [80, 0xff9a40, 0.22]];

function anneaux(s, restes) { // le temps qui reste, autour des cases
  s.anneau.clear();
  for (const [n, reste] of Object.entries(restes)) if (reste > 0)
    s.anneau.lineStyle(6, POUVOIRS[n].couleur, 1).beginPath().arc(caseX(s, ORDRE.indexOf(n)), H - 40, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, reste / POUVOIRS[n].duree)).strokePath();
}

class Jeu extends Phaser.Scene {
  constructor() { super('jeu'); }
  create(data = {}) {
    this.depart = data; this.tour = data.tour || 1; this.finT = this.tour * JOUR * 1000;
    decor(this);
    this.add.image(CX, CY, 'nid').setScale(1 / Z).setDepth(2);
    this.add.image(CX, CY, 'buissons').setScale(1 / Z).setDepth(3);
    // Les rochers : ils arrêtent Gaspar, le venin et le feu
    this.rochers = [];
    for (const cote of [-1, 1]) for (const haut of [true, false]) { // deux de chaque côté : une en haut, une en bas
      const x = CX + cote * Phaser.Math.Between(180, CX - 80), y = haut ? Phaser.Math.Between(100, 240) : Phaser.Math.Between(360, 490);
      this.add.image(x, y, 'rocher').setScale(1 / Z).setDepth(3);
      this.rochers.push({ x, y, r: 30 });
    }
    this.g = this.volant(CX, CY - 110, heros(this), 8);
    this.dir = new Phaser.Math.Vector2(1, 0);
    this.dragons = []; this.venins = []; this.feux = []; this.miels = [];
    Object.assign(this, { score: data.score || 0, vies: arrivee(data.vies), t: (this.tour - 1) * JOUR * 1000, bloque: 0, recharge: 0, prochainDragon: 1000, prochainMiel: 20000, phase: '', tempete: 0, roiDans: -1, objets: [], prochainObjet: 9000, gel: 0, vite: 0, triple: 0, lent: 0, prochainMalus: 14000 });
    this.touches = this.input.keyboard.createCursorKeys();
    // Lumière du jour et de la nuit
    this.ciel = this.add.rectangle(CX, CY, W, H, 0xffffff, 0).setDepth(8.5);
    this.halo = this.add.image(CX, CY, 'etincelle').setScale(14 / Z).setBlendMode('ADD').setAlpha(0).setDepth(8.6).setTint(0xfff0a0);
    const fx = (tint, add = true) => this.add.particles(0, 0, 'etincelle', {
      speed: { min: 40, max: 200 }, lifespan: { min: 300, max: 700 }, scale: { start: 1.3 / Z, end: 0 },
      alpha: { start: 1, end: 0 }, tint, blendMode: add ? 'ADD' : 'NORMAL', emitting: false
    }).setDepth(9);
    this.fx = { vert: fx([0x9dff2e, 0xeaffb0]), glace: fx([0x7fd8ff, 0xffffff]), feu: fx([0xff5a00, 0xffd000, 0xff2000]), or: fx([0xffd21f, 0xfff3b0]), fumee: fx([0x555555, 0x888888], false) };
    this.sable = this.add.particles(0, 0, 'etincelle', {
      x: -10, y: { min: 0, max: H }, speedX: { min: 400, max: 700 }, speedY: { min: -40, max: 40 }, lifespan: 2000,
      scale: { min: 0.3 / Z, max: 0.8 / Z }, tint: [0xe8c98a, 0xc9a25a], alpha: 0.8, frequency: 8, emitting: false
    }).setDepth(9);
    // Tableau de bord
    const hud = this.add.graphics().setDepth(9);
    hud.fillStyle(V.fond, 0.7); hud.fillRoundedRect(10, 10, 190, 40, 12); hud.fillRoundedRect(W - 130, 10, 120, 40, 12); hud.fillRoundedRect(CX - 110, 10, 220, 40, 12);
    this.txtScore = texte(this, 24, 30, '', 24).setOrigin(0, 0.5);
    this.icone = this.add.image(CX - 88, 30, 'soleil').setScale(1 / Z).setDepth(10);
    this.txtPhase = texte(this, CX + 12, 30, '', 22);
    this.add.image(W - 104, 30, 'coeur').setScale(1 / Z).setDepth(10); this.txtVies = texte(this, W - 78, 30, '', 26).setOrigin(0, 0.5); // un cœur et le nombre de vies
    this.btnSon = texte(this, W - 12, H - 12, '', 16).setOrigin(1, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => Son.basculer());
    // Bouton pause, en haut (ou touche P / Échap)
    this.add.circle(W - 162, 30, 20, V.rose, 0.95).setStrokeStyle(3, 0xffffff, 0.8).setDepth(10).setInteractive({ useHandCursor: true })
      .on('pointerdown', (q, x, y, e) => { e.stopPropagation(); this.mettrePause(); });
    texte(this, W - 162, 30, 'II', 20);
    this.input.keyboard.on('keydown-P', () => this.mettrePause());
    this.input.keyboard.on('keydown-ESC', () => this.mettrePause());
    this.viseur = this.add.image(-50, -50, 'viseur').setScale(1 / Z).setDepth(11);
    // Les pouvoirs gagnés : une case par pouvoir, en bas
    this.majBarre = barrePouvoirs(this, n => n !== 'oxy');
    this.anneau = this.add.graphics().setDepth(10.3); this.visee = null;
    this.input.on('pointerdown', (q, dessous) => { q.surBouton = dessous.length > 0; }); // un doigt sur un bouton ne fait pas voler Gaspar
    this.majHud();
  }
  mettrePause() {
    if (!this.scene.isActive()) return;
    this.scene.pause(); this.scene.launch('pause', { de: 'jeu' });
  }
  volant(x, y, anim, prof, taille = 1) {
    const o = this.add.sprite(x, y, anim + (HEROS[anim] ? '0' : '_0')).setScale(taille / Z).setDepth(prof).play(anim);
    o.ombre = this.add.image(x, y, 'ombre').setScale(taille / Z).setDepth(4);
    return o;
  }
  tuer(o) { if (o.ombre) o.ombre.destroy(); o.destroy(); }
  majHud() {
    this.txtScore.setText('Points : ' + this.score);
    this.txtVies.setText(Math.max(0, this.vies));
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
  nouveauDragon(type, sec) {
    const a = Math.random() * Math.PI * 2, x = CX + Math.cos(a) * (CX + 120), y = CY + Math.sin(a) * 420;
    const agg = 1 + (this.jour - 1) * 0.25 + (this.phase === 'Nuit' ? 0.3 : 0); // agressivité
    let dr;
    if (type === 'feu') { const pv = 3; // tous les dragons ont trois vies (sauf le Grand Dragon)
      dr = this.volant(x, y, 'dragon' + pv, 6, 1.25); dr.pv = pv; dr.change = true; }
    else if (type === 'sable') { dr = this.volant(x, y, 'sable', 6, 1.1); dr.pv = 3; dr.zig = Math.random() * 6; }
    else if (type === 'nuit') { dr = this.volant(x, y, 'nuit', 8.7, 1.25); dr.pv = 3; this.tweens.add({ targets: dr, alpha: { from: 0.3, to: 0.95 }, yoyo: true, repeat: -1, duration: 700 }); }
    else { dr = this.volant(x, y, 'roi', 6, 2.6); dr.pv = 10 + this.jour * 2; dr.roi = true; dr.r = 55; dr.degats = 2; }
    dr.vit = (dr.roi ? 0.025 : Math.min(0.05, NID.vit + sec * 0.0001) * (0.8 + Math.random() * 0.4)) * agg * (type === 'nuit' ? 1.3 : 1);
    dr.feu = 1500 + Math.random() * 2500; dr.rotation = Math.atan2(CY - dr.y, CX - dr.x); dr.setFlipY(dr.x > CX);
    this.dragons.push(dr);
  }
  update(_, dt) {
    this.t += dt;
    const sec = this.t / 1000, g = this.g, k = this.touches, p = pointeur(this), tj = sec % JOUR;
    const loin = o => o.x < -20 || o.x > W + 20 || o.y < -20 || o.y > H + 20;
    const rocher = o => this.rochers.find(r => Math.hypot(r.x - o.x, r.y - o.y) < r.r);
    if (this.t >= this.finT) return aller(this, 1, this.score, this.tour, this.vies); // journée finie : niveau suivant
    this.jour = Math.floor(sec / JOUR) + 1;
    const phase = PHASES.filter(ph => ph[1] <= tj).pop()[0];
    if (phase !== this.phase) this.nouvellePhase(phase);
    this.lumiere(tj);
    this.btnSon.setText(Son.coupe ? 'Son : non (M)' : 'Son : oui (M)');
    this.viseur.setPosition(doigtX(p), doigtY(p)).setVisible(p.wasTouch === false || p.isDown);
    const vent = this.tempete > 0 ? 0.07 : 0;
    if (this.tempete > 0 && (this.tempete -= dt) <= 0) this.sable.stop();
    // Gaspar bouge
    let vx = 0, vy = 0, tir = k.space.isDown;
    if (this.bloque > 0) { this.bloque -= dt; g.setTint(0xff8080); tir = false; }
    else {
      g.clearTint();
      vx = k.right.isDown - k.left.isDown; vy = k.down.isDown - k.up.isDown;
      if (p.isDown && !p.surBouton) {
        if (p.wasTouch) tir = true; // le doigt tire sans s'arrêter ; à la souris, il faut appuyer sur Espace (demandé)
        const dx = doigtX(p) - g.x, dy = doigtY(p) - g.y, d = Math.hypot(dx, dy);
        if (d > 12) { vx = dx / d; vy = dy / d; }
      }
    }
    if (Math.hypot(vx, vy)) {
      this.dir.set(vx, vy).normalize();
      const vol = 0.23 * elan(this);
      g.x += this.dir.x * vol * dt; g.y += this.dir.y * vol * dt;
      g.rotation = this.dir.angle(); g.setFlipY(this.dir.x < 0);
    }
    g.x = Phaser.Math.Clamp(g.x + vent * dt, 20, W - 20); g.y = Phaser.Math.Clamp(g.y, 20, H - 20);
    for (const r of this.rochers) { // Gaspar ne traverse pas les rochers
      const dx = g.x - r.x, dy = g.y - r.y, d = Math.hypot(dx, dy) || 1, min = r.r + 14;
      if (d < min) { g.x = r.x + dx / d * min; g.y = r.y + dy / d * min; }
    }
    // Cracher sans s'arrêter tant qu'on appuie ; le tir vise le dragon le plus proche (un peu moins d'aide aux flèches)
    this.recharge -= dt;
    const d = this.guider(p.isDown && !p.surBouton);
    ligneTir(this, d.x * 0.55 + vent, d.y * 0.55, tir, (x, y) => rocher({ x, y }) || this.dragons.some(o => o.active && Math.hypot(o.x - x, o.y - y) < (o.r || 28)));
    if (tir && this.recharge <= 0) {
      this.recharge = 250;
      for (const da of this.triple > 0 ? [-0.22, 0, 0.22] : [0]) { // triple venin : 3 à la fois
        const a = d.angle() + da, v = this.add.image(g.x + Math.cos(a) * 32, g.y + Math.sin(a) * 32, HEROS[heros(this)].tir).setRotation(a).setScale(1 / Z).setDepth(9).setBlendMode(heros(this) === 'gaspard' ? 'ADD' : 'NORMAL');
        v.vx = Math.cos(a) * 0.55; v.vy = Math.sin(a) * 0.55; this.venins.push(v);
        if (this.registry.get('super')) v.setTint(0xffd21f).setScale(1.4 / Z);
      }
      Son.jouer('venin');
    }
    // Nouveaux dragons : le type dépend du moment de la journée
    if (this.roiDans > 0 && (this.roiDans -= dt) <= 0) this.nouveauDragon('roi', sec);
    if (this.gel <= 0) this.prochainDragon -= dt; // aucun nouveau dragon pendant le gel
    if (this.prochainDragon <= 0) {
      const agg = 1 + (this.jour - 1) * 0.25 + (phase === 'Nuit' ? 0.3 : 0);
      this.prochainDragon = NID.ecart / agg;
      const hasard = Math.random();
      this.nouveauDragon(phase === 'Midi' && hasard < 0.5 ? 'sable' : phase === 'Nuit' && hasard < 0.5 ? 'nuit' : 'feu', sec);
    }
    // Les dragons avancent et crachent du feu (plus souvent à midi, il fait chaud !)
    for (const dr of this.dragons) {
      if (this.gel > 0) { dr.setTint(0x9fdcff); dr.anims.pause(); dr.gele = true; continue; } // gelés : ils ne bougent plus
      if (dr.gele) { dr.gele = false; dr.clearTint(); dr.anims.resume(); }
      const lat = dr.zig !== undefined ? Math.cos(dr.zig + this.t * 0.005) * 0.15 : 0;
      dr.x += (Math.cos(dr.rotation) * dr.vit - Math.sin(dr.rotation) * lat) * dt;
      dr.y += (Math.sin(dr.rotation) * dr.vit + Math.cos(dr.rotation) * lat) * dt;
      dr.ombre.setPosition(dr.x + 14, dr.y + 22);
      if ((dr.feu -= dt) <= 0) {
        dr.feu = NID.feu * (1 + Math.random()) / (phase === 'Midi' ? 1.8 : 1);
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
        this.fx.fumee.explode(20, dr.x, dr.y); this.tuer(dr); this.vies -= dr.degats || 1; this.majHud(); Son.jouer('vie'); perdreVie(this);
        this.cameras.main.shake(250, 0.01); this.cameras.main.flash(250, 255, 60, 0);
        if (this.vies <= 0) return this.scene.start('fin', { score: this.score, jour: this.jour, phase, n: 0 });
      }
    }
    if (HEROS[heros(this)].contact) for (const dr of this.dragons) { // Sable tue tout de suite le dragon qu'il touche, même le Grand Dragon
      if (!dr.active || Math.hypot(dr.x - g.x, dr.y - g.y) > 40 + (dr.r || 22)) continue;
      Son.jouer('battu'); this.fx.feu.explode(dr.roi ? 80 : 25, dr.x, dr.y); this.fx.fumee.explode(10, dr.x, dr.y);
      this.score += dr.roi ? 60 : 10; serie(this, dr.roi ? 60 : 10); this.bulle(dr.x, dr.y - 22, dr.roi ? '+60' : '+10', '#ffd21f'); this.tuer(dr); this.majHud();
    }
    // Le venin touche les dragons
    for (const v of this.venins) {
      v.x += (v.vx + vent) * dt; v.y += v.vy * dt;
      if (loin(v) || eteint(this, v, dt)) { v.destroy(); continue; }
      if (rocher(v)) { this.fx[HEROS[heros(this)].fx].explode(5, v.x, v.y); v.destroy(); continue; }
      const dr = this.dragons.find(d => d.active && Phaser.Math.Distance.Between(d.x, d.y, v.x, v.y) < (d.r || 28));
      if (!dr) continue;
      v.destroy(); this.score += 10; serie(this, 10); this.bulle(dr.x, dr.y - 22, '+10', '#b6ff5c');
      this.fx[HEROS[heros(this)].fx].explode(12, dr.x, dr.y); Son.jouer(dr.pv > (HEROS[heros(this)].degats || 1) ? 'touche' : 'battu');
      dr.pv -= (HEROS[heros(this)].degats || 1) * (this.registry.get('super') ? 2 : 1);
      if (dr.pv <= 0) {
        this.fx.feu.explode(dr.roi ? 80 : 25, dr.x, dr.y); this.fx.fumee.explode(10, dr.x, dr.y); this.tuer(dr);
        if (dr.roi) { this.score += 50; serie(this, 50); this.annonce('Bravo ! Le Grand Dragon est battu : +50'); }
      } else {
        if (dr.change) dr.play('dragon' + Math.ceil(dr.pv));
        dr.setTintFill(0xffffff); this.time.delayedCall(80, () => dr.active && dr.clearTint());
      }
      this.majHud();
    }
    // Le feu bloque Gaspar une seconde (le venin ne lui fait rien !)
    for (const f of this.feux) {
      f.x += (f.vx + vent) * dt; f.y += f.vy * dt; f.rotation += dt * 0.01;
      if (loin(f)) f.destroy();
      else if (rocher(f)) { this.fx.fumee.explode(5, f.x, f.y); f.destroy(); }
      else if (this.bloque <= 0 && Phaser.Math.Distance.Between(f.x, f.y, g.x, g.y) < 24) {
        this.fx.fumee.explode(12, g.x, g.y); f.destroy();
        if (HEROS[heros(this)].ignifuge) { this.bulle(g.x, g.y - 30, 'Même pas mal !', '#ffd21f'); continue; }
        this.bloque = 1000; Son.jouer('aie'); this.bulle(g.x, g.y - 30, 'Aïe !', '#ffa040');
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
        gagnerVie(this, m.x, m.y);
      }
    }
    this.bougerPouvoirs(dt);
    for (const l of ['dragons', 'venins', 'feux', 'miels', 'objets']) this[l] = this[l].filter(o => o.active);
  }
  // ---------- Les pouvoirs ----------
  guider(tactile) { // au doigt ou à la souris : le dragon le plus proche, où qu'il soit ; aux flèches : seulement à moins de 60° devant et pas trop loin
    const g = this.g, a = this.dir.angle();
    let best = null, min = tactile ? Infinity : 450;
    for (const o of this.dragons) {
      const e = Math.hypot(o.x - g.x, o.y - g.y);
      if (o.active && e < min && (tactile || Math.abs(Phaser.Math.Angle.Wrap(Math.atan2(o.y - g.y, o.x - g.x) - a)) < Math.PI / 3)) { min = e; best = o; }
    }
    return best ? new Phaser.Math.Vector2(best.x - g.x, best.y - g.y).normalize() : this.dir;
  }
  bougerPouvoirs(dt) {
    this.lent = Math.max(0, this.lent - dt);
    if ((this.prochainMalus -= dt) <= 0) { // la bulle escargot
      this.prochainMalus = 18000 + Math.random() * 8000;
      const c = Math.random() < 0.5 ? -1 : 1, o = this.add.image(CX + c * Phaser.Math.Between(150, CX - 60), Phaser.Math.Between(90, H - 110), 'p_malus').setScale(0.8 / Z).setDepth(7);
      Object.assign(o, { nom: 'malus', vie: 9000 }); this.objets.push(o);
    }
    if (!this.objets.some(o => o.nom !== 'malus') && (this.prochainObjet -= dt) <= 0) { // une bulle magique, assez rare
      this.prochainObjet = (25000 + Math.random() * 15000) * attente(this);
      const nom = Phaser.Utils.Array.GetRandom(['dard', 'gel', 'gel', 'gel', 'triple', 'triple', 'vite', 'vite'].concat(HEROS[heros(this)].plante ? ['plante', 'plante', 'plante', 'plante', 'plante', 'plante'] : []));
      let q;
      do q = { x: Phaser.Math.Between(70, W - 70), y: Phaser.Math.Between(80, H - 120) };
      while (Math.hypot(q.x - CX, q.y - CY) < 80 || this.rochers.some(r => Math.hypot(r.x - q.x, r.y - q.y) < 50));
      const o = this.add.image(q.x, q.y, 'p_' + nom).setScale(0.1 / Z).setDepth(9);
      Object.assign(o, { nom, vie: 10000 }); this.objets.push(o);
      this.tweens.add({ targets: o, scale: 0.9 / Z, duration: 500, ease: 'Back.out' });
    }
    for (const o of this.objets) {
      o.vie -= dt;
      if (o.vie < 1500) o.alpha = Math.max(0, o.vie / 1500);
      if (o.vie <= 0) o.destroy();
      else if (Math.hypot(o.x - this.g.x, o.y - this.g.y) < 44) gagnerPouvoir(this, o);
    }
    this.gel = Math.max(0, this.gel - dt); this.triple = Math.max(0, this.triple - dt); this.vite = Math.max(0, this.vite - dt);
    this.majBarre();
    anneaux(this, { gel: this.gel, triple: this.triple, vite: this.vite });
  }
  utiliser(n) {
    const sac = this.registry.get('sac');
    if (!sac[n] || !this.scene.isActive()) return;
    if (n === 'oxy') return this.annonce('Garde-le pour la mer !');
    if (n === 'plante' && !this.plantes()) return; // aucun dragon : on garde le pouvoir
    if (n === 'vague' && !this.vague()) return; // aucun dragon : on garde la vague
    if (n === 'bombe') this.bombe();
    sac[n]--;
    if (n === 'gel') { this.gel = POUVOIRS.gel.duree; Son.jouer('gel'); for (const d of this.dragons) this.fx[HEROS[heros(this)].fx].explode(10, d.x, d.y); }
    if (n === 'triple') { this.triple = POUVOIRS.triple.duree; Son.jouer('record'); }
    if (n === 'vite') { this.vite = POUVOIRS.vite.duree; Son.jouer('record'); }
    if (n === 'dard') this.dardRoyal();
  }
  plantes() { // une plante sous les 3 dragons les plus proches
    const g = this.g, e = d => Math.hypot(d.x - g.x, d.y - g.y);
    const proies = this.dragons.filter(d => d.active && d.x > 0 && d.x < W && d.y > 0 && d.y < H).sort((a, b) => e(a) - e(b)).slice(0, 3);
    for (const d of proies) {
      planter(this, d.x, d.y, d); const pts = d.roi ? 60 : 10;
      this.score += pts; serie(this, pts); this.bulle(d.x, d.y - 40, '+' + pts, '#b6ff5c'); this.tuer(d);
    }
    if (proies.length) { Son.jouer('battu'); this.majHud(); }
    return proies.length;
  }
  vague() { // repousse tous les dragons jusqu'au bord du terrain, sans les battre
    const l = this.dragons.filter(d => d.active && d.x > 0 && d.x < W && d.y > 0 && d.y < H);
    if (!l.length) return 0;
    Son.jouer('vague');
    const e = this.add.graphics({ x: CX, y: CY }).setDepth(9.2).setScale(0.05);
    for (const [q, c, a, t] of [[700, 0x0f78c8, 0.5, 90], [745, 0x35c8f0, 0.7, 40], [770, 0xffffff, 0.9, 14]]) e.lineStyle(t, c, a).strokeCircle(0, 0, q);
    this.tweens.add({ targets: e, scale: 1, duration: 900, onComplete: () => e.destroy() });
    for (const d of l) {
      const a = Math.atan2(d.y - CY, d.x - CX), c = Math.cos(a), n = Math.sin(a), q = Math.min((CX - 25) / (Math.abs(c) || 1e-6), (CY - 25) / (Math.abs(n) || 1e-6));
      this.fx.glace.explode(14, d.x, d.y); d.rotation = a + Math.PI; d.setFlipY(d.x > CX);
      this.tweens.add({ targets: d, x: CX + c * q, y: CY + n * q, duration: 900, ease: 'Sine.out', onUpdate: () => d.active && d.ombre.setPosition(d.x + 14, d.y + 22) });
    }
    return l.length;
  }
  bombe() { // bat tous les dragons qui sont devant Gaspar
    const g = this.g, a = this.dir.angle();
    Son.jouer('battu'); this.cameras.main.shake(300, 0.015);
    const e = this.add.graphics().setDepth(9.2).setBlendMode('ADD');
    e.fillStyle(0xff8a00, 0.5).slice(g.x, g.y, 900, a - 0.8, a + 0.8).fillPath();
    this.tweens.add({ targets: e, alpha: 0, duration: 500, onComplete: () => e.destroy() });
    for (const d of this.dragons) {
      const b = Math.atan2(d.y - g.y, d.x - g.x);
      if (!d.active || Math.abs(Phaser.Math.Angle.Wrap(b - a)) > 0.8) continue;
      this.score += d.roi ? 60 : 10; serie(this, d.roi ? 60 : 10); this.bulle(d.x, d.y - 22, d.roi ? '+60' : '+10', '#ffa040');
      this.fx.feu.explode(30, d.x, d.y); this.tuer(d);
    }
    this.majHud();
  }
  dardRoyal() { // un éclair doré bat tous les dragons
    Son.jouer('eclair'); this.cameras.main.flash(300, 255, 220, 80);
    const e = this.add.graphics().setDepth(9.2).setBlendMode('ADD'), g = this.g;
    for (const d of this.dragons) {
      if (!d.active) continue;
      const pts = [], n = 7, nx = -(d.y - g.y), ny = d.x - g.x, l = Math.hypot(nx, ny) || 1;
      for (let i = 0; i <= n; i++) {
        const o = i % n ? (Math.random() - 0.5) * 46 : 0;
        pts.push({ x: g.x + (d.x - g.x) * i / n + nx / l * o, y: g.y + (d.y - g.y) * i / n + ny / l * o });
      }
      e.lineStyle(12, 0xffb400, 0.45).strokePoints(pts); e.lineStyle(4, 0xfff3b0, 1).strokePoints(pts);
      this.score += d.roi ? 60 : 10; serie(this, d.roi ? 60 : 10); this.bulle(d.x, d.y - 22, d.roi ? '+60' : '+10', '#ffd21f');
      this.fx.feu.explode(20, d.x, d.y); this.tuer(d);
    }
    this.tweens.add({ targets: e, alpha: 0, delay: 400, duration: 300, onComplete: () => e.destroy() });
    this.majHud();
  }
}

// ---------- L'aventure : les niveaux s'enchaînent ----------
const NIVEAUX = [
  { court: 'Nid', nom: 'Le nid', but: 'Tiens toute une journée sans perdre les œufs !' },
  { court: 'Arbres', nom: 'La forêt', but: 'Passe entre les arbres sans les toucher !', cle: 'foret', ciel: [0x8fd3ff, 0xe6f7ff], sol: 0x4f8a2b, vit: 0.5, duree: 45 },
  { court: 'Lianes', nom: 'Les lianes', but: 'Passe entre les lianes qui se balancent !', cle: 'lianes', ciel: [0x5fae8a, 0xd8f2c8], sol: 0x3f7a24, vit: 0.3, duree: 45 },
  { court: 'Volcan', nom: 'Le volcan', but: 'Évite la lave et les pierres qui tombent !', cle: 'volcan', ciel: [0x2a0c0c, 0xa8401a], sol: 0x2a1a14, vit: 0.3, duree: 45 },
  { court: 'Mer', nom: 'La mer', but: 'Remonte à la surface pour respirer !', cle: 'mer', ciel: [0x3aa0d8, 0x0a2a5a], sol: 0xc9b27a, vit: 0.2, duree: 60 },
  { court: 'Espace', nom: 'L\'espace', but: 'Passe entre les astéroïdes, ou tire dessus !', cle: 'espace', ciel: [0x0b1a5c, 0x1c4fa0], vit: 0.25, duree: 50 }
];
// Dans l'espace, chaque tir vide un peu la barre (venin, feu... selon le dragon), et elle se remplit toute seule
const ENERGIE = { max: 100, tir: 20, retour: 0.01 }; // 5 tirs d'affilée, puis un tir remonte toutes les 2 secondes (demandé)
const JAUGE = { venin: ['Venin', 0x9dff2e], flamme: ['Feu', 0xff8a1a], glacon: ['Glace', 0x9fe4ff], feuillette: ['Feuilles', 0x6fd03a], goutte: ['Eau', 0x35c8f0] };
const TABLETTE = 1.15; // au doigt, c'est plus facile qu'aux flèches : les niveaux 2 à 6 vont un peu plus vite
const VIES = 3, VIES_MAX = 15; // vies ajoutées en arrivant dans un niveau ; celles qui restent sont gardées, jusqu'à 15 en tout
const arrivee = vies => Math.min(VIES_MAX, VIES + (vies || 0));
function gagnerVie(s, x, y) {
  if (s.vies >= VIES_MAX) { s.score += 20; serie(s, 20); s.majHud(); return s.bulle(x, y, '+20 points !', '#ffd21f'); } // déjà au maximum : des points
  s.vies++; s.majHud(); s.bulle(x, y, '+1 vie !', '#ffd21f');
}
function aller(s, n, score = 0, tour = 1, vies = 0) { s.scene.start('niveau', { n, score, tour, vies }); }

class Niveau extends Phaser.Scene {
  constructor() { super('niveau'); }
  create({ n, score, tour, vies = 0 }) {
    decor(this);
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.5).setDepth(2);
    const N = NIVEAUX[n];
    texte(this, CX, 140, `Niveau ${n + 1}` + (tour > 1 ? `  ·  tour ${tour}` : ''), 30, '#fff3b0');
    texte(this, CX, 225, N.nom, 70, '#ffd21f');
    texte(this, CX, 330, but(this, N), 26);
    texte(this, CX, 380, (vies >= VIES_MAX ? `Tu as ${VIES_MAX} vies, c'est le maximum !` : vies ? `Tu gagnes ${arrivee(vies) - vies} vie${arrivee(vies) - vies > 1 ? 's' : ''} : tu en as ${arrivee(vies)} !` : `Tu as ${VIES} vies.`) + (n ? ' Chaque chose touchée en enlève une.' : ''), 22);
    if (score) texte(this, CX, 430, 'Points : ' + score, 24);
    const debut = Date.now(), start = () => { if (Date.now() - debut > 600) this.scene.start(n ? 'course' : 'jeu', { n, score, tour, vies }); };
    Son.changer('Menu');
    const go = texte(this, CX, 520, 'Espace ou touche l\'écran pour commencer', 26, '#b6ff5c');
    this.tweens.add({ targets: go, alpha: 0.35, yoyo: true, repeat: -1, duration: 650 });
    this.input.keyboard.on('keydown-SPACE', start); this.input.on('pointerdown', start);
  }
}

// Les niveaux de course : le décor défile, il faut tout éviter
class Course extends Phaser.Scene {
  constructor() { super('course'); }
  create(data) {
    this.depart = data;
    const N = this.N = NIVEAUX[data.n], mer = N.cle === 'mer';
    Object.assign(this, { n: data.n, tour: data.tour || 1, score: data.score || 0, vies: arrivee(data.vies), t: 0, dist: 0, invinc: 0, prochain: 200, ralenti: 0,
      prochainBonus: mer ? 12000 : 5000, prochainAir: 7000, prochainPouvoir: (20000 + Math.random() * 15000) * attente(this), prochainPierre: 2000, oxy: 100, oxyMax: 100, fini: false, obs: [], bonus: [],
      prochainDragon: 5000, recharge: 0, vite: 0, triple: 0, lent: 0, prochainMalus: 12000, venins: [], energie: ENERGIE.max });
    const espace = N.cle === 'espace';
    this.cameras.main.setZoom(Z).centerOn(CX, CY);
    const f = this.add.graphics();
    f.fillGradientStyle(N.ciel[0], N.ciel[0], N.ciel[1], N.ciel[1], 1).fillRect(0, 0, W, H);
    if (mer) { f.fillStyle(0xbfe9ff).fillRect(0, 0, W, 46).fillStyle(0xffffff, 0.7).fillRect(0, 44, W, 4); f.fillStyle(N.sol).fillRect(0, H - 26, W, 26); }
    else if (espace) { // des étoiles, et deux planètes pâles au loin (pour ne pas les prendre pour des astéroïdes)
      for (let i = 0; i < 130; i++) f.fillStyle([0xffffff, 0xfff0b0, 0xaee4ff][i % 3], 0.3 + Math.random() * 0.6).fillCircle(Math.random() * W, Math.random() * H, 0.7 + Math.random() * 1.3);
      f.fillStyle(0xff9a4a, 0.35).fillCircle(W * 0.78, 165, 46).fillStyle(0xffc27a, 0.2).fillCircle(W * 0.78 - 12, 153, 26).lineStyle(7, 0xffe2a0, 0.3).strokeEllipse(W * 0.78, 168, 150, 26);
      f.fillStyle(0x2fc0a8, 0.35).fillCircle(W * 0.28, H - 190, 26).fillStyle(0x8ff0d8, 0.2).fillCircle(W * 0.28 - 7, H - 197, 13);
    } else f.fillStyle(N.sol).fillRect(0, H - 20, W, 20);
    if (N.cle === 'volcan') this.add.image(W * 0.75, H, 'etincelle').setScale(70 / Z).setTint(0xff4000).setAlpha(0.35).setBlendMode('ADD');
    const deco = { lianes: [[0x6b8e23, 0xa8c66c], 'NORMAL', { min: -20, max: 40 }], foret: [[0x6b8e23, 0xa8c66c], 'NORMAL', { min: -20, max: 40 }], volcan: [[0xff6a00, 0xffc000], 'ADD', { min: -70, max: -10 }], mer: [[0xe0f6ff], 'NORMAL', { min: -60, max: -20 }], espace: [[0xffffff, 0xaee4ff], 'ADD', 0] }[N.cle];
    this.add.particles(W + 10, 0, 'etincelle', { y: { min: 50, max: H }, speedX: { min: -520, max: -300 }, speedY: deco[2], lifespan: 3500,
      scale: { min: 0.3 / Z, max: 0.9 / Z }, alpha: 0.6, tint: deco[0], blendMode: deco[1], frequency: 70 }).setDepth(3);
    this.lianes = this.add.graphics().setDepth(5); this.visee = null; this.anneau = this.add.graphics().setDepth(10.3);
    this.g = this.add.sprite(140, CY, heros(this) + '0').setScale(1 / Z).setDepth(8).play(heros(this));
    this.touches = this.input.keyboard.createCursorKeys();
    const fx = (tint, add = true) => this.add.particles(0, 0, 'etincelle', { speed: { min: 40, max: 200 }, lifespan: { min: 300, max: 700 },
      scale: { start: 1.3 / Z, end: 0 }, alpha: { start: 1, end: 0 }, tint, blendMode: add ? 'ADD' : 'NORMAL', emitting: false }).setDepth(9);
    this.fx = { vert: fx([0x9dff2e, 0xeaffb0]), or: fx([0xffd21f, 0xfff3b0]), feu: fx([0xff5a00, 0xffd000]), fumee: fx([0x555555, 0x888888], false), air: fx([0xe0f6ff, 0xffffff]) };
    // Tableau de bord
    const hud = this.add.graphics().setDepth(9);
    hud.fillStyle(V.fond, 0.7).fillRoundedRect(10, 10, 190, 40, 12).fillRoundedRect(CX - 110, 10, 220, 40, 12).fillRoundedRect(W - 130, 10, 120, 40, 12);
    this.txtScore = texte(this, 24, 30, '', 24).setOrigin(0, 0.5);
    texte(this, CX, 30, N.nom, 22);
    this.add.image(W - 104, 30, 'coeur').setScale(1 / Z).setDepth(10); this.txtVies = texte(this, W - 78, 30, '', 26).setOrigin(0, 0.5); // un cœur et le nombre de vies
    this.add.circle(W - 162, 30, 20, V.rose, 0.95).setStrokeStyle(3, 0xffffff, 0.8).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.mettrePause());
    texte(this, W - 162, 30, 'II', 20);
    this.input.keyboard.on('keydown-P', () => this.mettrePause()); this.input.keyboard.on('keydown-ESC', () => this.mettrePause());
    this.btnSon = texte(this, W - 12, H - 12, '', 16).setOrigin(1, 1).setInteractive({ useHandCursor: true }).on('pointerdown', () => Son.basculer());
    if (mer) { this.barreAir = this.add.graphics().setDepth(10); this.txtAir = texte(this, CX - 128, 64, 'Air', 16).setOrigin(1, 0.5); }
    if (espace) { this.barreTir = this.add.graphics().setDepth(10); texte(this, CX - 128, 64, JAUGE[HEROS[heros(this)].tir][0], 16).setOrigin(1, 0.5); }
    this.viseur = this.add.image(-50, -50, 'viseur').setScale(1 / Z).setDepth(11);
    this.majBarre = barrePouvoirs(this, n => (n !== 'oxy' || mer) && n !== 'vague');
    for (const q of this.input.manager.pointers) q.surBouton = false; // on oublie le bouton touché dans le menu
    this.input.on('pointerdown', (q, dessous) => { q.surBouton = dessous.length > 0 || this.surBarre(q); });
    Son.changer(N.cle === 'volcan' ? 'Soir' : mer || espace ? 'Nuit' : 'Midi');
    this.annonce(but(this, N));
    this.majHud();
  }
  surBarre(q) { return doigtY(q) > H - 85 && Math.abs(doigtX(q) - CX) < ordre(this).length * 37 + 15; } // viser une case de pouvoir n'envoie pas le dragon au fond
  mettrePause() { if (this.fini || this.vies <= 0 || !this.scene.isActive()) return; this.scene.pause(); this.scene.launch('pause', { de: 'course' }); }
  majHud() {
    this.txtScore.setText('Points : ' + this.score);
    this.txtVies.setText(Math.max(0, this.vies));
  }
  bulle(x, y, txt, couleur) {
    const t = texte(this, x, y, txt, 22, couleur);
    this.tweens.add({ targets: t, y: y - 45, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }
  annonce(txt) {
    const t = texte(this, CX, 110, txt, 30, '#fff3b0').setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, duration: 400, hold: 2000, yoyo: true, onComplete: () => t.destroy() });
  }
  // ---------- Les obstacles ----------
  objet(x, parts, cercles) { for (const p of parts) p.dx = p.x - x; const o = { x, parts, cercles }; this.obs.push(o); return o; }
  arbre(x, yT) {
    const h = H - yT, tronc = this.add.image(x, H, 'tronc').setOrigin(0.5, 1).setScale(1 / Z).setDepth(4);
    tronc.setCrop(0, (380 - h) * Z, 80 * Z, h * Z); // le haut du tronc est caché par le feuillage
    this.objet(x, [tronc, this.add.image(x, yT, 'feuillage').setScale(1 / Z).setDepth(5)], o => {
      const c = [{ x: o.x, y: yT - 6, r: 40 }, { x: o.x - 34, y: yT + 8, r: 28 }, { x: o.x + 34, y: yT + 8, r: 28 }];
      for (let y = yT + 46; y < H; y += 26) c.push({ x: o.x, y, r: 12 });
      return c;
    });
  }
  branches(x, yB) { // le feuillage des très grands arbres descend du haut
    const ys = [yB - 40, yB - 115, yB - 190];
    this.objet(x, ys.map(y => this.add.image(x, y, 'feuillage').setScale(1.1 / Z).setDepth(5).setFlipY(true)), o => ys.map(y => ({ x: o.x, y, r: 46 })).concat([{ x: o.x - 38, y: yB - 50, r: 30 }, { x: o.x + 38, y: yB - 50, r: 30 }]));
  }
  liane(x, L, ph, sol) { // sol : elle pousse du sol au lieu de pendre
    const o = this.objet(x, [], o => o.pts.map(p => ({ x: p.x, y: p.y, r: 10 })));
    Object.assign(o, { L, ph, pts: [] });
    o.maj = o => { const a = 0.2 * Math.sin(this.t * 0.0016 + o.ph); o.pts = []; for (let d = 0; d <= o.L; d += 20) o.pts.push({ x: o.x + Math.sin(a) * d, y: sol ? H - 20 - Math.cos(a) * d : Math.cos(a) * d }); };
  }
  volcan(x) {
    const o = this.objet(x, [this.add.image(x, H - 100, 'volcan').setScale(1 / Z).setDepth(4)], o =>
      [{ x: o.x, y: H - 160, r: 36 }, { x: o.x - 40, y: H - 90, r: 48 }, { x: o.x + 40, y: H - 90, r: 48 }, { x: o.x - 92, y: H - 30, r: 36 }, { x: o.x + 92, y: H - 30, r: 36 }]);
    o.tir = 200;
    o.maj = (o, dt) => { if (o.x < W + 40 && o.x > -40 && (o.tir -= dt) <= 0) { o.tir = 650 + Math.random() * 650; this.projectile(o.x, H - 195, 'feu', 1.8, (Math.random() - 0.6) * 0.15, -0.5 - Math.random() * 0.3, 0.0009, 12); } };
  }
  projectile(x, y, cle, taille, vx, vy, grav, r) { // lave qui saute, pierre qui tombe
    const img = this.add.image(x, y, cle).setScale(taille / Z).setDepth(6);
    if (cle === 'feu') img.setBlendMode('ADD');
    const o = this.objet(x, [img], o => [{ x: o.x, y: img.y, r }]);
    o.maj = (o, dt) => { o.x += vx * dt; vy += grav * dt; img.y += vy * dt; img.rotation += dt * 0.003; if (img.y > H + 40) o.mort = true; };
  }
  asteroide() { // il fonce vers l'endroit où est le dragon, depuis la droite ou le haut (pas le bas : c'était trop dur)
    const g = this.g, h = Math.random(), r = Phaser.Utils.Array.GetRandom([17, 17, 24, 24, 34]), x = h < 0.7 ? W + 50 : Phaser.Math.Between(W * 0.55, W), y = h < 0.7 ? Phaser.Math.Between(30, H - 60) : -50;
    const a = Math.atan2(g.y + Phaser.Math.Between(-70, 70) - y, g.x + Phaser.Math.Between(-30, 90) - x), vit = 0.17 + Math.random() * 0.09, tour = (Math.random() - 0.5) * 0.004;
    const img = this.add.image(x, y, 'asteroide' + (Math.random() < 0.5 ? 0 : 1)).setScale(r / 37 / Z).setDepth(6);
    const o = this.objet(x, [img], o => [{ x: o.x, y: img.y, r: r - 3 }]);
    Object.assign(o, { roc: img, r, pv: r > 30 ? 2 : 1, libre: true }); // libre : il ne suit pas le décor
    o.maj = (o, dt) => { const q = vit * this.allure * dt; o.x += Math.cos(a) * q; img.y += Math.sin(a) * q; img.rotation += tour * dt; if (img.y < -90 || img.y > H + 90) o.mort = true; };
  }
  algue(x, h) {
    const img = this.add.image(x, H - 22, 'algue').setOrigin(0.5, 1).setScale(1 / Z, h / 160 / Z).setDepth(5);
    this.objet(x, [img], o => { const c = []; for (let y = H - 22 - h + 12; y < H - 22; y += 24) c.push({ x: o.x, y, r: 12 }); return c; });
  }
  dragon(x, y, lent) { // un dragon tout seul : il ne tire pas, et un seul venin suffit pour le battre
    const anim = { foret: 'dragon1', lianes: 'dragon2', volcan: 'dragon3', mer: 'bleu' }[this.N.cle], ph = Math.random() * 6;
    const img = this.add.sprite(x, y, anim + '_0').setScale(1 / Z).setDepth(7).setRotation(Math.PI).play(anim);
    const o = this.objet(x, [img], o => [{ x: o.x, y: img.y, r: 18 }]);
    const mer = this.N.cle === 'mer'; // dans la mer, il nage vite, ou bien (lent) il monte et descend sur place
    o.dragon = img; o.vit = lent ? 0 : mer ? 0.12 : 0.03;
    o.maj = (o, dt) => { o.x -= o.vit * dt; img.y = y + Math.sin(this.t * (lent ? 0.0025 : mer ? 0.004 : 0.002) + ph) * (lent ? 45 : mer ? 25 : 20); };
    if (!this.dragonDit) { this.dragonDit = true; this.annonce('Un dragon ! Crache !'); }
  }
  cracher() { // toujours droit devant : il faut être à la hauteur du dragon
    const g = this.g;
    this.recharge = 300;
    for (const a of this.triple > 0 ? [-0.22, 0, 0.22] : [0]) { // triple venin : 3 à la fois
      const v = this.add.image(g.x + Math.cos(a) * 32, g.y + Math.sin(a) * 32, HEROS[heros(this)].tir).setRotation(a).setScale(1 / Z).setDepth(9);
      v.vx = Math.cos(a) * 0.6; v.vy = Math.sin(a) * 0.6; this.venins.push(v);
      if (this.registry.get('super')) v.setTint(0xffd21f).setScale(1.4 / Z);
    }
    Son.jouer('venin');
  }
  creer() {
    const k = this.N.cle, x = W + 90, ecart = Math.max(150, 200 - this.tour * 10);
    if (k === 'foret') { // des arbres, et le feuillage du haut : il faut passer entre les deux
      const yT = Phaser.Math.Between(240, 480);
      this.arbre(x, yT);
      if (yT - ecart > 100 && Math.random() < 0.75) this.branches(x, yT - ecart);
      this.prochain = 450 + Math.random() * 80; // assez d'écart pour avoir le temps de changer de hauteur, même aux flèches
    } else if (k === 'lianes') { // une liane du bas, puis une du haut... : assez longues pour qu'on ne puisse pas rester à la même hauteur
      const ph = 0; // toutes se balancent ensemble, sinon le passage entre deux lianes se fermerait
      if (Math.random() < 0.2) { const libre = H - 40 - ecart, L = Phaser.Math.Between(90, libre - 90); this.liane(x, L, ph); this.liane(x, libre - L, ph, true); } // parfois, un passage tout droit entre deux
      else { this.lianeBas = !this.lianeBas; this.liane(x, this.lianeBas ? Phaser.Math.Between(300, 350) : Phaser.Math.Between(325, 370), ph, this.lianeBas); }
      this.prochain = 330 + Math.random() * 50;
    } else if (k === 'volcan') { this.volcan(x + 60); this.prochain = 500 + Math.random() * 220; }
    else if (k === 'espace') { this.asteroide(); this.prochain = 240 + Math.random() * 145; }
    else { // la mer
      const h = Math.random();
      if (h < 0.35) this.dragon(x, Phaser.Math.Between(130, H - 150), true); // des dragons bleus : on les évite ou on les éclate
      else if (h < 0.75) this.dragon(x, Phaser.Math.Between(100, H - 130));
      else this.algue(x, Phaser.Math.Between(90, 230));
      this.prochain = 190 + Math.random() * 110;
    }
  }
  donner(x, y, cle, effet) { const b = this.add.image(x, y, cle).setScale(1.1 / Z).setDepth(7); b.effet = effet; this.bonus.push(b); return b; }
  aie(txt) {
    this.vies--; this.invinc = 1500; this.majHud(); perdreVie(this);
    Son.jouer('vie'); this.cameras.main.shake(200, 0.01); this.fx.fumee.explode(14, this.g.x, this.g.y); this.bulle(this.g.x, this.g.y - 30, txt, '#ffa040');
    if (this.vies <= 0) {
      this.g.setVisible(false); this.fx.feu.explode(40, this.g.x, this.g.y);
      this.time.delayedCall(1200, () => this.scene.start('fin', { score: this.score, titre: 'Perdu : ' + this.N.nom.toLowerCase(), detail: 'niveau ' + (this.n + 1), n: this.n }));
    }
  }
  plantes() { // une plante sous les 3 dragons (ou astéroïdes) les plus proches, devant Gaspar
    const proies = this.obs.filter(o => (o.dragon || o.roc) && !o.mort && o.x > this.g.x - 20 && o.x < W).sort((a, b) => a.x - b.x).slice(0, 3);
    for (const o of proies) {
      const q = o.dragon || o.roc;
      planter(this, o.x, q.y, q);
      this.score += 10; serie(this, 10); this.bulle(o.x, q.y - 40, '+10', '#b6ff5c'); o.mort = true;
    }
    if (proies.length) { Son.jouer('battu'); this.majHud(); }
    return proies.length;
  }
  utiliser(n) {
    const sac = this.registry.get('sac'), mer = this.N.cle === 'mer';
    if (!sac[n] || this.vies <= 0 || !this.scene.isActive()) return;
    if (n === 'oxy' && !mer) return this.annonce('Garde-le pour la mer !');
    if (n === 'vague') return this.annonce('Garde ta vague pour le nid !');
    if (n === 'triple') { this.triple = POUVOIRS.triple.duree; Son.jouer('record'); this.annonce('Triple venin !'); }
    if (n === 'plante' && !this.plantes()) return; // aucun dragon : on garde le pouvoir
    sac[n]--;
    if (n === 'gel') { this.ralenti = 5000; Son.jouer('gel'); this.annonce('Gel : tout va lentement !'); }
    if (n === 'vite') { this.vite = POUVOIRS.vite.duree; Son.jouer('record'); this.annonce('Vol rapide !'); }
    if (n === 'oxy') { this.oxyMax = 200; this.oxy = 200; Son.jouer('miel'); this.annonce('Deux fois plus d\'air !'); }
    if (n === 'dard' || n === 'bombe') { // tout ce qui est devant Gaspar (dard : tout l'écran) disparaît
      Son.jouer(n === 'dard' ? 'eclair' : 'battu'); this.cameras.main.flash(300, 255, 200, 80);
      for (const o of this.obs) if (o.x < W + 60 && (n === 'dard' || o.x > this.g.x)) { o.mort = true; this.fx.feu.explode(20, o.x, Phaser.Math.Clamp(o.cercles(o)[0] ? o.cercles(o)[0].y : CY, 40, H - 40)); }
    }
  }
  update(_, dt) {
    if (this.vies <= 0) return;
    this.t += dt;
    const N = this.N, g = this.g, k = this.touches, p = pointeur(this), mer = N.cle === 'mer', marin = HEROS[heros(this)].marin; // marin : respire sous l'eau
    this.ralenti = Math.max(0, this.ralenti - dt); this.invinc -= dt;
    const v = N.vit * (p.wasTouch ? TABLETTE : 1) * (1 + 0.15 * (this.tour - 1)) * (1 + this.t * 0.000008) * (this.ralenti > 0 ? 0.45 : 1), espace = N.cle === 'espace';
    this.allure = v / N.vit;
    // Gaspar
    let vx = k.right.isDown - k.left.isDown, vy = k.down.isDown - k.up.isDown;
    if (p.isDown && p.surBouton && p.getDistance() > 60 && !this.surBarre(p)) p.surBouton = false; // le doigt a glissé hors du bouton : on le suit
    const doigt = p.isDown && !p.surBouton;
    this.vite = Math.max(0, this.vite - dt); this.lent = Math.max(0, this.lent - dt); this.triple = Math.max(0, this.triple - dt);
    let sp = (mer ? 0.21 : 0.26) * elan(this);
    if (doigt) { // Gaspar reste collé au doigt (ou à la souris)
      const dx = doigtX(p) - g.x, dy = doigtY(p) - g.y, d = Math.hypot(dx, dy);
      vx = d ? dx / d : 0; vy = d ? dy / d : 0; sp = Math.min((this.lent > 0 ? 0.13 : 0.9) * (this.vite > 0 ? ELAN : 1) * (HEROS[heros(this)].vitesse || 1), d / dt); // un peu moins vite que le doigt
    }
    const n = Math.hypot(vx, vy) || 1;
    g.x = Phaser.Math.Clamp(g.x + vx / n * sp * dt, 40, doigt ? W - 40 : Math.max(g.x, W * 0.6)); // doigt levé : il reste où il est
    g.y = Phaser.Math.Clamp(g.y + vy / n * sp * dt, mer ? 36 : 20, H - 34);
    g.rotation = Phaser.Math.Linear(g.rotation, vy / n * 0.35 * Math.min(1, sp / 0.24), 0.15);
    g.setAlpha(this.invinc > 0 && Math.floor(this.t / 100) % 2 ? 0.3 : 1);
    this.viseur.setPosition(doigtX(p), doigtY(p)).setVisible(p.wasTouch === false || p.isDown);
    this.btnSon.setText(Son.coupe ? 'Son : non (M)' : 'Son : oui (M)');
    // Points : on avance
    this.dist += v * dt;
    const pts = Math.floor(this.dist / 25);
    if (pts > 0) { this.dist -= pts * 25; this.score += pts; serie(this, pts); this.majHud(); }
    // Arrivée : on passe au niveau suivant
    if (!this.fini && this.t >= N.duree * 1000) {
      this.fini = true; this.score += 20 * this.vies; serie(this, 20 * this.vies); this.majHud();
      this.annonce(`Bravo, tu as réussi ! +${20 * this.vies}`); Son.jouer('record');
      const suite = this.n + 1 < NIVEAUX.length ? this.n + 1 : 0;
      this.time.delayedCall(3500, () => aller(this, suite, this.score, suite ? this.tour : this.tour + 1, this.vies));
    }
    if (!this.fini && (this.prochain -= v * dt) <= 0) this.creer();
    if (!this.fini && N.cle === 'volcan' && (this.prochainPierre -= dt) <= 0) { // des pierres tombent du ciel
      this.prochainPierre = Math.max(600, 1500 - this.t / 60);
      this.projectile(Phaser.Math.Between(W * 0.25, W), -30, 'rocher', 0.8, 0, 0.22 + Math.random() * 0.12, 0, 22);
    }
    for (const o of this.obs) {
      if (!o.libre) o.x -= v * dt;
      if (o.maj) o.maj(o, dt);
      for (const q of o.parts) q.x = o.x + q.dx;
      if (o.x < -220) o.mort = true;
      if (o.mort) o.parts.forEach(q => q.destroy());
    }
    // Quelques dragons, et le venin de Gaspar (il passe à travers le décor)
    if (!this.fini && !mer && !espace && (this.prochainDragon -= dt) <= 0 && this.prochain > 80 && this.prochain < 200) { // entre deux obstacles
      this.prochainDragon = 6500 + Math.random() * 3000; this.dragon(W + 50, Phaser.Math.Between(150, H - 200));
    }
    this.recharge -= dt;
    const tire = k.space.isDown || (doigt && p.wasTouch); // le doigt tire tout seul, pas la souris (demandé)
    const touche = (o, x, y) => !o.mort && (o.dragon || o.roc) && Math.hypot(o.x - x, (o.dragon || o.roc).y - y) < (o.roc ? o.r + 10 : 32);
    ligneTir(this, 1, 0, tire, (x, y) => this.obs.some(o => touche(o, x, y)));
    if (espace) { // la barre se remplit ; au doigt, il ne tire que si un astéroïde est juste devant lui, pour ne pas la vider pour rien
      this.energie = Math.min(ENERGIE.max, this.energie + ENERGIE.retour * dt);
      const devant = k.space.isDown || this.obs.some(o => o.roc && o.x > g.x && o.x - g.x < Math.min(500, (HEROS[heros(this)].portee || 500) + o.r + 40) && Math.abs(o.roc.y - g.y) < o.r + 12);
      if (this.recharge <= 0 && tire && devant && this.energie >= ENERGIE.tir) { this.energie -= ENERGIE.tir; this.cracher(); }
      this.barreTir.clear().fillStyle(0xffffff, 0.3).fillRoundedRect(CX - 120, 56, 240, 16, 6)
        .fillStyle(this.energie < ENERGIE.tir ? 0xff5050 : JAUGE[HEROS[heros(this)].tir][1]).fillRoundedRect(CX - 120, 56, Math.max(4, 2.4 * this.energie), 16, 6);
    } else if (this.recharge <= 0 && tire) this.cracher();
    for (const b of this.venins) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      const o = this.obs.find(o => touche(o, b.x, b.y));
      if (o && o.roc && (o.pv -= (HEROS[heros(this)].degats || 1) * (this.registry.get('super') ? 2 : 1)) > 0) { o.roc.setTint(0xffa080); this.fx.fumee.explode(8, b.x, b.y); Son.jouer('touche'); } // un gros : il faut deux tirs
      else if (o) {
        if (o.roc) this.fx.fumee.explode(14, o.x, b.y);
        o.mort = true; o.parts.forEach(q => q.destroy()); this.fx.feu.explode(20, o.x, b.y); Son.jouer('battu');
        this.score += 10; serie(this, 10); this.bulle(o.x, b.y - 22, '+10', '#ffd21f'); this.majHud();
      }
      if (o || eteint(this, b, dt) || b.x > W + 30 || b.y < -30 || b.y > H + 30) b.destroy();
    }
    this.venins = this.venins.filter(b => b.active);
    if (HEROS[heros(this)].contact) for (const o of this.obs) if (o.dragon && !o.mort && Math.hypot(o.x - g.x, o.dragon.y - g.y) < 62) { // Sable tue en touchant
      this.fx.feu.explode(20, o.x, o.dragon.y); Son.jouer('battu');
      this.score += 10; serie(this, 10); this.bulle(o.x, o.dragon.y - 22, '+10', '#ffd21f'); this.majHud();
      o.mort = true; o.parts.forEach(q => q.destroy());
    }
    this.obs = this.obs.filter(o => !o.mort);
    this.lianes.clear();
    for (const o of this.obs) if (o.pts && o.pts.length) {
      this.lianes.lineStyle(7, 0x2f6b1a).strokePoints(o.pts);
      o.pts.forEach((q, i) => { if (i % 2) this.lianes.fillStyle(0x6fbf3a).fillEllipse(q.x + (i % 4 ? 7 : -7), q.y, 14, 7); });
    }
    // Toucher un obstacle enlève une vie
    if (this.invinc <= 0 && this.obs.some(o => o.cercles(o).some(c => Math.hypot(c.x - g.x, c.y - g.y) < c.r + 14))) this.aie('Aïe !');
    // Bonus : miel (+1 vie), bulles d'air, pouvoirs (rares)
    if (!this.fini) {
      if ((this.prochainBonus -= dt) <= 0) {
        this.prochainBonus = (11000 + Math.random() * 6000) * (mer ? 2 : 1); // deux fois moins de cœurs dans la mer
        if (mer) this.donner(W + 30, H - 110, 'coeur', () => gagnerVie(this, g.x, g.y - 30));
        else this.donner(W + 30, Phaser.Math.Between(80, H - 120), 'miel', () => gagnerVie(this, g.x, g.y - 30));
      }
      if ((this.prochainMalus -= dt) <= 0) { // la bulle escargot, à éviter
        this.prochainMalus = 14000 + Math.random() * 8000;
        const b = this.donner(W + 30, Phaser.Math.Between(110, H - 130), 'p_malus', null); b.nom = 'malus'; b.setScale(0.8 / Z);
      }
      if ((this.prochainPouvoir -= dt) <= 0) {
        this.prochainPouvoir = (25000 + Math.random() * 15000) * attente(this);
        const nom = Phaser.Utils.Array.GetRandom((mer && !marin ? ['oxy', 'oxy', 'oxy', 'gel', 'gel', 'dard', 'vite'] : ['gel', 'gel', 'gel', 'dard', 'vite']).concat(HEROS[heros(this)].plante ? ['plante', 'plante', 'plante', 'plante', 'plante', 'plante'] : []));
        const b = this.donner(W + 30, mer ? H - 110 : Phaser.Math.Between(80, H - 120), 'p_' + nom, null); b.nom = nom; b.setScale(0.8 / Z);
      }
      if (mer && !marin && (this.prochainAir -= dt) <= 0) { this.prochainAir = 7000 + Math.random() * 5000; this.donner(W + 30, Phaser.Math.Between(110, H - 150), 'bulleair', () => { this.oxy = Math.min(this.oxyMax, this.oxy + 35); this.bulle(g.x, g.y - 30, '+ air', '#e0f6ff'); }); }
    }
    for (const b of this.bonus) {
      b.x -= v * dt;
      if (b.x < -40) b.destroy();
      else if (Math.hypot(b.x - g.x, b.y - g.y) < 36) {
        if (b.nom) gagnerPouvoir(this, b);
        else { b.effet(); this.fx.or.explode(20, b.x, b.y); Son.jouer('miel'); b.destroy(); this.majHud(); }
      }
    }
    this.bonus = this.bonus.filter(b => b.active);
    this.majBarre(); anneaux(this, { gel: this.ralenti, triple: this.triple, vite: this.vite });
    // La mer : l'air diminue, il faut remonter à la surface
    if (mer) {
      if (marin) this.oxy = this.oxyMax; // son air ne baisse jamais
      else if (g.y < 70) { this.oxy = Math.min(this.oxyMax, this.oxy + 0.06 * dt); if (Math.random() < 0.2) this.fx.air.explode(1, g.x + 20, g.y); }
      else this.oxy -= 0.0065 * dt;
      if (this.oxy <= 0) { this.oxy = this.oxyMax / 2; this.aie('Plus d\'air !'); }
      if (this.oxy < 30 && !this.alerte) { this.alerte = true; this.annonce('Remonte respirer !'); }
      if (this.oxy > 60) this.alerte = false;
      const l = 240 * this.oxy / 200, lmax = 240 * this.oxyMax / 200;
      this.barreAir.clear().fillStyle(0x000000, 0.4).fillRoundedRect(CX - 120, 56, lmax, 16, 6)
        .fillStyle(this.oxy < 30 ? 0xff5050 : 0x5fd8ff).fillRoundedRect(CX - 120, 56, Math.max(4, l), 16, 6);
    }
  }
}

// L'écran de pause : continuer la partie ou la recommencer
class Pause extends Phaser.Scene {
  constructor() { super('pause'); }
  create({ de }) {
    const quitter = () => { // le score d'une partie qu'on arrête compte aussi
      const s = this.scene.get(de); if (s.score > 0) { noterScore(s.score); if (s.score > (+localStorage.getItem(CLE) || 0)) localStorage.setItem(CLE, s.score); }
    };
    this.cameras.main.setZoom(Z).centerOn(CX, CY);
    const musique = Son.ambiance; Son.changer('Silence');
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.55);
    texte(this, CX, 190, 'Pause', 64, '#ffd21f');
    const bouton = (y, txt, action) => {
      this.add.rectangle(CX, y, 270, 58, { 300: V.vert, 380: V.orange, 460: V.bleu }[y], 0.97).setStrokeStyle(4, 0xffe27a).setDepth(10).setInteractive({ useHandCursor: true }).on('pointerdown', action);
      texte(this, CX, y, txt, 24).setDepth(11);
    };
    const continuer = () => { this.scene.get(de).input.keyboard.resetKeys(); Son.changer(musique); this.scene.resume(de); this.scene.stop(); };
    bouton(300, 'Continuer', continuer);
    bouton(380, 'Recommencer', () => { const d = this.scene.get(de).depart; this.scene.stop(de); this.scene.start(de, d); });
    bouton(460, 'Page du début', () => { quitter(); this.scene.stop(de); this.scene.start('menu'); });
    texte(this, CX, 530, 'Touche P ou Échap pour continuer', 18);
    this.input.keyboard.once('keydown-P', continuer); this.input.keyboard.once('keydown-ESC', continuer);
  }
}

class Fin extends Phaser.Scene {
  constructor() { super('fin'); }
  create({ score, jour, phase, titre = 'Les œufs sont perdus !', detail, n = 0 }) {
    decor(this);
    this.add.rectangle(CX, CY, W, H, 0x1a0a00, 0.45).setDepth(2);
    const record = score > meilleur();
    noterScore(score);
    if (score > (+localStorage.getItem(CLE) || 0)) localStorage.setItem(CLE, score);
    Son.changer('Silence'); Son.jouer(record ? 'record' : 'fin');
    texte(this, CX, 100, titre, 42);
    const big = texte(this, CX, 250, score, 150, '#ffd21f').setScale(0);
    this.tweens.add({ targets: big, scale: 1, duration: 700, ease: 'Back.out' });
    texte(this, CX, 355, 'points  ·  ' + (detail || `tenu jusqu'au jour ${jour} (${phase.toLowerCase()})`), 26);
    texte(this, CX, 425, record ? 'Nouveau record !' : 'Meilleur score : ' + meilleur(), 34, record ? '#b6ff5c' : '#fff');
    if (record) {
      const or = this.add.particles(0, 0, 'etincelle', { speed: { min: 60, max: 260 }, lifespan: 900, scale: { start: 1.5 / Z, end: 0 },
        tint: [0xffd21f, 0xb6ff5c, 0xffffff], blendMode: 'ADD', emitting: false }).setDepth(11);
      this.time.addEvent({ delay: 500, repeat: 8, callback: () => or.explode(30, Phaser.Math.Between(150, W - 150), Phaser.Math.Between(150, 350)) });
    }
    const re = texte(this, CX, 525, 'Espace ou touche l\'écran pour revenir au début', 26, '#b6ff5c').setAlpha(0);
    const attente = setTimeout(() => { // la vraie horloge : celle du jeu ralentit quand l'appareil rame
      this.tweens.add({ targets: re, alpha: { from: 1, to: 0.35 }, yoyo: true, repeat: -1, duration: 650 });
      const go = () => this.scene.start('menu'); // on recommence à la page du début
      this.input.keyboard.once('keydown-SPACE', go);
      this.input.once('pointerdown', go);
    }, 1000);
    this.events.once('shutdown', () => clearTimeout(attente));
  }
}

window.game = new Phaser.Game({
  type: Phaser.AUTO, disableContextMenu: true, input: { activePointers: 3 }, width: W * Z, height: H * Z, backgroundColor: '#e9c07a',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Chargement, Qui, Menu, Compte, Scores, Niveau, Jeu, Course, Fin, Pause]
});

// Si on tourne l'écran en dehors d'une partie, on recharge pour reprendre toute la place
let paysage = innerWidth > innerHeight;
addEventListener('resize', () => {
  if ((innerWidth > innerHeight) !== paysage && !game.scene.isActive('jeu') && !game.scene.isActive('compte')) location.reload();
});

// Mise à jour toute seule : si une nouvelle version est en ligne, la page se recharge (jamais pendant une partie ni quand on écrit son nom)
let version = null, verifieA = 0;
async function verifierVersion() {
  if (Date.now() - verifieA < 15000) return;
  verifieA = Date.now();
  try {
    const r = await fetch('game.js?v=' + Date.now(), { method: 'HEAD', cache: 'no-store' }), v = r.ok && (r.headers.get('etag') || r.headers.get('last-modified') || '').replace('W/', '');
    if (!v) return;
    if (!version) version = v;
    else if (v !== version && ['qui', 'menu', 'scores'].some(k => game.scene.isActive(k))) {
      if (!game.scene.isActive('qui')) sessionStorage.setItem('gaspard-maj', heros(game.scene.getScene('menu')));
      location.reload();
    }
  } catch { /* pas d'Internet : on continue avec cette version */ }
}
verifierVersion();
document.addEventListener('visibilitychange', () => { if (!document.hidden) verifierVersion(); });
setInterval(() => { if (!document.hidden && ['qui', 'menu'].some(k => game.scene.isActive(k))) verifierVersion(); }, 60000);
