# Jeu de Gaspar — notes pour Claude

## Le projet
- Jeu 2D dans le navigateur, imaginé par un enfant de 10 ans (le « game designer ») avec son père. Il joue surtout à la souris sur PC, et aussi sur iPhone.
- Univers inspiré des dragons, mais **tout est original** : ne reprendre ni noms, ni tribus, ni personnages, ni images de livres ou de jeux existants.
- Textes du jeu **en français, avec des mots simples**. Répondre en français, brièvement.
- Abonnement Claude limité : rester sobre (lire seulement les parties utiles des fichiers, pas de refonte non demandée, pas de sous-agents).
- **Poser systématiquement la question avant de coder si quelque chose n'est pas clair** (mots simples, des choix si possible). Si c'est clair, le faire directement.
- Accord donné le 26/12 : une fois un changement demandé **testé sans erreur**, le publier directement (commit et push sur `main`), sans redemander. Demander quand même avant de supprimer quelque chose d'important ou si la demande n'est pas claire.
- Le nom s'écrit « Gaspar », **sans D** (corrigé le 2/1). Les clés du code (`gaspard-comptes`, `gaspard-meilleur-score`, la texture `gaspard`...) gardent le D : les changer effacerait les scores et les comptes.

## Deux versions en ligne
- Racine de `main` : « Gaspar, gardien des œufs » (nommé « gardien du guêpier » jusqu'au 26/12 ; le projet s'appelle toujours « Jeu de Gaspar »), l'ancien jeu (à ne modifier que si on le demande). Adresse : https://armandfrigo.github.io/RoyaumeDeFeu/
- Dossier `nouvelle/` : le nouveau jeu, « Gaspar, gardien des œufs » (deux mondes). Adresse : https://armandfrigo.github.io/RoyaumeDeFeu/nouvelle/
- Depuis le 22/12, le nouveau jeu se développe **directement dans `nouvelle/` sur `main`**. La branche `deux-mondes` est gelée (son `CLAUDE.md` décrit encore le code du nouveau jeu).
- Les deux jeux ont un bouton pause (scène `Pause`, touche P ou Échap). Ils se mettent aussi en pause et coupent le son quand la page est cachée (`visibilitychange` dans `son.js`).
- Les deux versions partagent le même meilleur score (même clé `localStorage`).

## Ancien jeu (racine) : l'aventure en 6 niveaux (22/12, espace le 2/1)
- `NIVEAUX` dans `game.js` : 1 nid (scène `Jeu`, l'ancien guêpier est devenu un nid avec cinq œufs de dragon, finir une journée de 80 s), 2 forêt (que des arbres + feuillage du haut, plus rapide que les autres : `vit` 0,5), 3 lianes (que des lianes, une du bas puis une du haut, assez longues pour obliger à zigzaguer ; un passage droit de temps en temps), 4 volcan (lave, pierres), 5 mer (scène `Course` pour les niveaux 2 à 6, l'air baisse, il faut remonter à la surface, bulles d'air rares (7 à 12 s) pour obliger à remonter, cœurs rares et pouvoirs en bas). Le menu n'a qu'un bouton « Commencer le niveau » : on ne choisit pas le niveau, on commence au nid (demandé). 6 espace (demandé le 2/1 : des astéroïdes foncent vers le dragon depuis la droite et le haut seulement, environ 47 en tout ; 110 et aussi par le bas, c'était beaucoup trop dur ; ralentis d'un tiers ensuite, demandé ; on passe entre ou on tire dessus, +10, deux tirs pour les gros ; chaque tir vide une barre, `ENERGIE`, nommée selon le tir du dragon, `JAUGE` ; 5 tirs, puis un tir remonte en 2 s, demandé ; au doigt, il ne tire que si un astéroïde est juste devant ; pas de dragons). Après l'espace, retour au nid, au tour suivant (plus dur). `aller(s, n, score, tour)` affiche l'écran `Niveau` puis lance le niveau.
- Dans `Course`, Gaspar suit le doigt ou la souris (0,9 px/ms au plus, un peu en retard exprès) ; aux flèches il va moins vite. Pour équilibrer, le décor défile 15 % plus vite au doigt (`TABLETTE`), pas au nid. Toujours laisser un passage entre les lianes, et entre l'arbre et le feuillage du haut.
- Dans `Course`, quelques dragons seulement (un toutes les 6,5 à 9,5 s environ, sauf dans la mer, où des dragons bleus plus nombreux remplacent les poissons et les méduses ; 1 venin, +10, ils ne tirent pas) : c'est voulu, ces niveaux sont déjà difficiles. Gaspar y crache tout droit, avec Espace, ou sans s'arrêter tant que le doigt est posé. À la souris (bouton appuyé), le dragon vole seulement : il faut Espace pour tirer, dans tous les niveaux (demandé le 2/1, `p.wasTouch`).
- Position du doigt ou de la souris (dans les deux jeux) : toujours `doigtX(p)` et `doigtY(p)`, jamais `p.worldX` (Phaser le double quand on lance un niveau directement depuis le menu).
- Dragon au choix dans le menu (`HEROS`, gardé dans `registry.get('heros')`) : guêpe (venin), rouge (feu, `vitesse: 1.5`), boue (brun orange, feu ; `ignifuge` : les flammes des dragons ne le bloquent pas, la lave du volcan si), glace (blanc-bleu, grandes cornes, boules de glace, `degats: 1.5`, `gelDouble` : gagne deux gels à la fois ; les PV peuvent donc être à virgule), ombre (affiché « Nuit », noir-violet, feu ; la clé `nuit` est déjà prise par un ennemi ; `ligne: true` montre où va le tir, `ligneTir()`). Le tir ne va qu'à 190 px (`PORTEE`) pour tous, comme Sable, sauf Boue et Rouge, qui tirent sans limite (demandé le 2/1). Même force pour tous, sauf « Sable » (clé `dune`, tout jaune) : il tue d'un coup, juste en le touchant (sans dard, c'est voulu), tout dragon, même le Grand Dragon. « Feuille » (vert, `plante: true`) crache des feuilles et peut seul gagner la plante carnivore (7e case) : elle tue les 3 dragons les plus proches. Ses bulles de pouvoir arrivent presque 3 fois plus souvent (`attente()`, demandé). « Mer » (bleu-vert, `marin: true`, demandé le 2/1) tire des gouttes d'eau, ne manque jamais d'air dans la mer, et gagne tous les 500 points de score une grande vague (`vague()`, à la place de la case oxygène) : elle part seulement quand on appuie sur sa case, au nid seulement, et repousse tous les dragons au bord du terrain sans les battre. « Page du début » dans la pause ramène au menu ; quand on perd (`Fin`), on revient aussi au menu (demandé).
- Comptes (scène `Compte`, ouverte depuis la page `Qui` seulement ; en haut du menu, il n'y a que « Classement » et « Mon compte ») : 5 au plus, **gardés seulement sur l'appareil** (`gaspard-comptes`, `gaspard-joueur` dans `localStorage`), sans mot de passe ni serveur : nom (jamais deux fois le même), dragon, meilleur score, 100 derniers scores (notés dans `Fin`). Scène `Scores` : classement de la semaine des joueurs de l'appareil (`scoreSemaine()`, repart de zéro chaque lundi, demandé le 1/1 ; les records restent ; « Aucun utilisateur » est dans le classement aussi ; une partie quittée par « Page du début » est notée ; le gagnant de la semaine d'avant est affiché avec une couronne) et « Mon compte » (record, puis tous les scores du meilleur au moins bon ; sans compte, les scores de `gaspard-scores`). À l'ouverture, la scène `Qui` demande « Qui es-tu ? » (les noms, « Aucun utilisateur », « Créer un compte ») ; on y revient par « Changer de joueur » dans « Mon compte ». Chaque compte a sa couleur vive (`VIVES`, `couleurs()`), pas de cases noires. Appui long sur un compte : « Annuler » ou « Supprimer » (`appui()`, `demanderSupprimer()`). « Aucun utilisateur » est un compte commun : les scores de tous ceux qui jouent sans nom y sont ensemble. Le titre du menu est « [nom du joueur], gardien des œufs » (« Gaspar » sans utilisateur), ou « gardienne » tout seul si le prénom est féminin (`auFeminin()` ; pas de choix à la création, c'est voulu ; corrigeable dans « Mon compte »). Le menu affiche l'utilisateur en haut à gauche, avec « Retour » pour quitter sa session (scène `Qui`). Voir les joueurs connectés a été abandonné (pas de serveur). Un vrai compte sur Internet demanderait un serveur et l'accord des parents (données d'enfants).
- Le 2/1/2027, tous les points ont été remis à zéro, une seule fois par appareil (début de `game.js`, demandé) ; les comptes sont restés, et la copie des anciens points est dans `gaspard-avant-zero` (`localStorage`). L'enfant trouve le jeu « génial comme ça » et s'arrête là : ne plus rien y changer sans demande.
- Couleurs : toutes les cases, boutons et panneaux utilisent les couleurs vives de `V` (ni noir, ni marron, ni violet, sauf le bouton « Classement » en haut, demandé).
- Vies : un cœur et un nombre en haut. On gagne 3 vies en arrivant dans chaque niveau (`VIES`) ; celles qui restent sont gardées, 15 au maximum (`VIES_MAX`, demandé le 1/1), et le miel (ou le cœur de la mer) donne +1, ou 20 points si on a déjà 15 vies (`gagnerVie()`).
- Pouvoirs gardés d'un niveau à l'autre dans `registry.get('sac')`, avec une case par pouvoir en bas (`barrePouvoirs`, touches 1 à 6) : gel, triple venin, dard royal, bombe (dragons devant Gaspar), oxygène ×2 (mer), vol rapide (8 s, dragon ×1,8, pas le décor). Les bulles sont rares (25 à 40 s). Tous marchent dans tous les niveaux, sauf l'oxygène (mer seulement, « Garde-le pour la mer ! »). Un doigt peut voler pendant qu'un autre touche une case (`pointeur()`).
- Malus : la bulle escargot (`malus()`, toutes les 14 à 26 s) rend le dragon très lent pendant 5 s, dans tous les niveaux. Elle se prend en la touchant, il faut l'éviter.
- Récompenses (`serie`) : tous les 1000 points de score, un éclair (dard royal, bat tous les dragons de l'écran ; demandé le 2/1) ; 250 points sans perdre de vie donnent une bombe, et 1000 points donnent le super venin (2 PV par coup, jusqu'à la prochaine vie perdue).
- Le pouvoir d'invisibilité a été refusé : ne pas le remettre.

## Technique
- HTML + JavaScript, **sans étape de build** ni npm. Phaser 3.80.1 chargé depuis jsDelivr dans `index.html`.
- Les deux `index.html` chargent les scripts avec `?v=` + l'heure : sans ça, la tablette gardait une ancienne version du jeu.
- `verifierVersion()` (fin de `game.js`) recharge la page toute seule quand une nouvelle version est en ligne, au menu seulement. Elle revient ensuite au menu, pas à la page des comptes.
- « La page du début » (ses mots), c'est le `Menu`, où on choisit son dragon, et pas la page des comptes (`Qui`).
- Publié par GitHub Pages depuis `main`, racine : https://armandfrigo.github.io/RoyaumeDeFeu/
- Aucune image ni fichier audio : les dessins sont des SVG écrits en code, et le son est fait avec Web Audio.
- Meilleur score de l'appareil dans `localStorage` (`gaspard-meilleur-score`), sans serveur ; chaque compte a aussi le sien.

## Fichiers
- `index.html` : page, balises mobile (plein écran iPhone via « Sur l'écran d'accueil »), charge `son.js` puis `game.js`.
- `manifest.json` : appli web (paysage, plein écran).
- `son.js` : objet `Son`, avec la musique par ambiance (`AMB` : Menu, Matin, Midi, Soir, Nuit, Silence), les bruitages (`Son.jouer('venin' | 'touche' | 'battu' | 'aie' | 'vie' | 'miel' | 'roi' | 'fin' | 'record')`) et la touche M pour couper le son. Il contient des astuces iPhone : déblocage au toucher, `navigator.audioSession`, et un WAV muet en boucle pour jouer malgré le bouton silencieux.
- `game.js` :
  - Constantes : hauteur logique `H` = 600. La largeur `W` s'adapte à l'écran (800 à 1300). `Z` = 2 : les textures sont dessinées 2× plus grandes, avec `setScale(1 / Z)` et une caméra zoomée ×Z. **Toute nouvelle image doit suivre cette règle**, et les textes passent par `texte()`.
  - Dessins SVG : `gaspard(f, h)` (h = dragon choisi), `dragon(couleurs, f)` (f = 0 ou 1 pour les battements d'ailes), `fond()`, `nid()`, `buissons()`, et `dessins()`, qui liste toutes les textures (rocher, soleil, lune, viseur, miel, cœurs, etc.).
  - Scènes : `Chargement` (convertit les SVG en textures et crée les animations), `Menu`, `Jeu`, `Fin`.
  - Dans `Jeu` : `nouvellePhase()` (événements de chaque moment), `lumiere()` (couleur du ciel), `nouveauDragon(type)` et `update()` (déplacements, tirs, collisions, miel).

## Règles actuelles
- Gaspar (dragon guêpe jaune et noir) protège le nid au centre du désert. Il se dirige aux flèches, crache avec Espace, ou suit la souris (bouton appuyé, Espace pour tirer) ou le doigt (en crachant sans s'arrêter). Au nid, au doigt ou à la souris, le tir vise tout seul le dragon le plus proche (`guider()`) : c'est voulu, sans ça c'était trop dur ; aux flèches, il est seulement un peu guidé (60°, 450 px). Dans les niveaux 2 à 6, il part tout droit, **sans viser tout seul** (c'est voulu).
- 10 points par venin qui touche. Le nid commence avec 3 vies : un dragon qui entre enlève 1 vie, le Grand Dragon en enlève 2.
- Le feu ennemi bloque Gaspar 1 s. Le miel doré (toutes les 18 à 30 s) rend une vie.
- Une journée dure 80 s (`JOUR`, `PHASES`) :
  - Matin : calme.
  - Midi : tempête de sable (vent), dragons des sables en zigzag, et le feu est plus fréquent.
  - Soir : arrivée du Grand Dragon (10 + 2×jour PV, donc 12 le premier jour, 3 boules de feu, +50 points).
  - Nuit : il fait sombre, avec des dragons de nuit semi-invisibles et plus rapides.
- Chaque jour augmente l'agressivité (+25 %). Au nid, réglages dans `NID` (1/1) : environ 40 dragons par journée, **tous à 3 PV** (sauf le Grand Dragon), mais très, très lents. Repères (`ecart`) : 4700 ms était beaucoup trop facile, 1500 ms beaucoup trop dur.
- 4 rochers, deux de chaque côté du nid (un en haut, un en bas), arrêtent Gaspar, le venin et le feu.

## Tester
- En local : ouvrir `index.html` dans un navigateur (Internet nécessaire pour Phaser).
- Dans le cloud, jsDelivr peut être bloqué : `npm i phaser@3.80.1` dans un dossier à part, puis Playwright avec une route qui sert `node_modules/phaser/dist/phaser.min.js`. `window.game` est exposé : par exemple `game.scene.getScene('jeu').t = 60000` saute à la nuit.
- Vérifier aussi une taille de téléphone en paysage (844×390, tactile).
