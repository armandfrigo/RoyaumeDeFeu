# Gaspar, gardien des œufs — notes pour Claude

## Le projet
- Jeu 2D dans le navigateur, imaginé par un enfant de 10 ans (le « game designer ») avec son père. Il joue surtout à la souris sur PC, et aussi sur iPhone.
- Univers inspiré des dragons, mais **tout est original** : ne reprendre ni noms, ni tribus, ni personnages, ni images de livres ou de jeux existants.
- Textes du jeu **en français, avec des mots simples**. Répondre en français, brièvement.
- Abonnement Claude limité : rester sobre (lire seulement les parties utiles des fichiers, pas de refonte non demandée, pas de sous-agents).
- Toujours demander avant de commit ou de push, sauf si la personne vient de le demander.

## Feuille de route « deux mondes »
Branche `deux-mondes`. Faire les étapes à la suite, sans demander d'accord entre elles ; si un détail manque, choisir le plus simple. Après chaque étape : tester, corriger, cocher ici, puis commit et push sur la branche (accord donné). « Continue » = reprendre à la première étape non cochée. À la fin : montrer des captures des deux mondes et **attendre l'accord avant de mettre sur `main`**, car `main` met le jeu en ligne.

- [x] **Étape 1 : le monde des dragons**
  - Le héros s'appelle Gaspar, sans D : corriger tous les textes. Garder la clé `gaspard-meilleur-score` pour ne pas perdre le record.
  - Gaspar est un dragon, pas une guêpe. Plus de miel : le fruit du dragon rend une vie.
  - Vu du ciel, le terrain a la forme d'un grand dragon : tête, ailes, pattes et queue, avec la mer autour. C'est un décor : Gaspar vole partout.
  - Au centre, un grand rocher en forme de dragon endormi, qui abrite des œufs de dragon, remplace le guêpier. Mêmes règles : 3 vies.
  - Nouveau titre : « Gaspar, gardien des œufs ».
- [x] **Étape 2 : les pouvoirs**
  - Des objets rares apparaissent, un à la fois. Gaspar garde un seul pouvoir et l'active quand il veut : touche B, ou gros bouton rond en bas à gauche, qui montre le pouvoir.
  - Dard royal (le plus rare) : un éclair doré bat tous les dragons, Grand Dragon compris.
  - Gel : les ennemis sont bloqués 4 s et clignotent doucement (2 fois par seconde maximum).
  - Triple venin : 3 venins à la fois pendant 8 s.
  - Appel d'un ami : un dragon ami vole avec Gaspar et tire sur les ennemis pendant 12 s. On le reconnaît tout de suite.
  - Sur tablette, le bouton marche avec un deuxième doigt pendant que le premier fait voler Gaspar, et le toucher ne déplace pas Gaspar.
- [x] **Étape 3 : des ennemis avec des pouvoirs**
  - Dragon de glace : son souffle ralentit Gaspar 2 s.
  - Dragon de foudre : il s'arrête, brille, puis fonce tout droit.
  - Dragon à carapace : elle arrête les 2 premiers venins.
  - Les présenter un par un. Au moins un arrive dès le premier jour.
- [x] **Étape 4 : monde 2, la quête**
  - Si le rocher tient toute la première journée (80 s), le monde 1 est gagné. Un court écran raconte la suite : un œuf a été volé, Gaspar part le chercher.
  - Le décor défile tout seul de gauche à droite, 90 s environ. Une barre montre le chemin du départ à l'arrivée.
  - 3 décors : canyon, forêt, volcan. Obstacles : rochers, lianes, jets de lave, vent, dragons ennemis. Les pouvoirs de l'étape 2 marchent aussi ici.
  - Gaspar a 3 vies, avec un point de reprise au début de chaque décor. Un dragon ami prisonnier peut être libéré : il aide jusqu'à la fin.
  - À l'arrivée, un gardien à battre, puis Gaspar récupère l'œuf. On revient au monde 1, en plus difficile, et le score continue.
  - Une fois le monde 2 atteint, le menu permet de choisir son monde.

Règles pour toutes les étapes :
- Jeu simple, jouable à la souris, au clavier et au doigt. Un enfant qui n'a jamais joué doit comprendre : une phrase courte à chaque nouveauté.
- Tester sur ordinateur, téléphone (844×390) et tablette (1024×768). Jouer les deux mondes du début à la fin, sans aucune erreur dans la console.
- Pas de flash violent. Tout est original : aucun nom, personnage ou dessin de livre ou de jeu existant.
- Mettre README.md à jour à la fin.

## Technique
- HTML + JavaScript, **sans étape de build** ni npm. Phaser 3.80.1 chargé depuis jsDelivr dans `index.html`.
- Publié par GitHub Pages depuis `main`, racine : https://armandfrigo.github.io/RoyaumeDeFeu/
- Aucune image ni fichier audio : les dessins sont des SVG écrits en code, et le son est fait avec Web Audio.
- Meilleur score dans `localStorage` (`gaspard-meilleur-score`), monde 2 débloqué dans `gaspar-monde2`, sans serveur. Garder ces clés.

## Fichiers
- `index.html` : page, balises mobile (plein écran iPhone via « Sur l'écran d'accueil »), charge `son.js`, `partie.js`, `quete.js`, puis `game.js`.
- `manifest.json` : appli web (paysage, plein écran).
- `son.js` : objet `Son`, avec la musique par ambiance (`AMB` : Menu, Matin, Midi, Soir, Nuit, Silence), les bruitages (`Son.jouer('venin' | 'touche' | 'battu' | 'aie' | 'vie' | 'fruit' | 'roi' | 'fin' | 'record')`) et la touche M pour couper le son. Il contient des astuces iPhone : déblocage au toucher, `navigator.audioSession`, et un WAV muet en boucle pour jouer malgré le bouton silencieux.
- `partie.js` : classe `Partie` (scène de base des deux mondes) : `piloter()` (vol et tir), pouvoirs (`POUVOIRS`, `activer()`, `bougerPouvoirs()`), dragons ennemis, tirs, fruits, tableau de bord, `annonce()` (une phrase à la fois) et `nouveaute()` (phrase dite une seule fois). `doigt()` choisit le doigt qui fait voler Gaspar et ignore ceux posés sur un bouton.
- `quete.js` : monde 2. `DECORS` (canyon, forêt, volcan), `dessinsQuete()` (bandes qui se répètent sans couture), `nouvellePartie()`, `bouton()`, scène `Histoire` (écran entre les mondes) et scène `Quete` (hérite de `Partie`) : `poser()` et `dedans()` pour les obstacles, `apparitions()` pour le rythme, `poserCage()`, `arriverGardien()`, `perdu()` (reprise).
- `game.js` :
  - Constantes : hauteur logique `H` = 600. La largeur `W` s'adapte à l'écran (800 à 1300). `Z` = 2 : les textures sont dessinées 2× plus grandes, avec `setScale(1 / Z)` et une caméra zoomée ×Z. **Toute nouvelle image doit suivre cette règle**, et les textes passent par `texte()`.
  - Dessins SVG : `gaspar(f)`, `dragon(couleurs, f)` (f = 0 ou 1 pour les battements d'ailes), `fond()`, `rocherDragon()`, et `dessins()`, qui liste toutes les textures (rocher, soleil, lune, viseur, fruit, cœurs, etc.).
  - Scènes : `Chargement` (convertit les SVG en textures et crée les animations), `Menu`, `Jeu`, `Fin` (et `Histoire`, `Quete` dans `quete.js`).
  - Dans `Jeu` (monde 1, hérite de `Partie`) : `nouvellePhase()` (événements de chaque moment), `lumiere()` (couleur du ciel), `dragonArrive()` et `update()`.

## Règles actuelles
- Gaspar (jeune dragon vert et doré, surtout pas une guêpe) protège les œufs, cachés dans le rocher en forme de dragon endormi, au centre d'une île en forme de dragon. Il se dirige aux flèches, crache avec Espace, ou suit le doigt ou la souris (bouton appuyé), qui visent alors le dragon le plus proche.
- 10 points par venin qui touche. Le rocher a 3 vies (jamais plus) : un dragon qui entre enlève 1 vie, le Grand Dragon en enlève 2.
- Le feu ennemi bloque Gaspar 1 s. Le fruit du dragon (toutes les 18 à 30 s) rend une vie.
- Pouvoirs : une bulle à la fois (toutes les 14 à 22 s, reste 10 s). Un seul pouvoir gardé ; en prendre un autre le remplace. Touche B ou rond en bas à gauche. Le temps restant s'affiche autour du rond.
- Dragons à pouvoirs (`SPECIAUX`, présentés par `presenter()` aux moments de `ARRIVEES`, puis 1 dragon sur 4) : glace (ralentit Gaspar 2 s), carapace (arrête 2 venins, puis 1 PV), foudre (s'arrête, brille 1,4 s, fonce).
- Une journée dure 80 s (`JOUR`, `PHASES`) :
  - Matin : calme.
  - Midi : tempête de sable (vent), dragons des sables en zigzag, et le feu est plus fréquent.
  - Soir : arrivée du Grand Dragon (8 + 2×jour PV, 3 boules de feu, +50 points).
  - Nuit : il fait sombre, avec des dragons de nuit semi-invisibles et plus rapides.
- Chaque jour augmente l'agressivité (+25 %). Les dragons de feu ont 1 PV au début, jusqu'à 2 après 40 s et jusqu'à 3 après 90 s.
- 3 rochers placés au hasard arrêtent Gaspar, le venin et le feu.
- Fin du jour 1 = monde 1 gagné (`gagner()`), puis `Histoire`, puis monde 2. Après la quête, on revient au monde 1 au jour 2, sans fin, avec le même score.
- Monde 2 : 3 décors de 30 s, puis le gardien (20 PV, +100). Tout ce qui touche Gaspar enlève 1 vie (2 s de protection ensuite), sauf le souffle de glace qui ralentit. Chaque décor est un point de reprise qui rend les 3 vies ; après un échec, le score revient à celui du point de reprise et c'est un peu plus calme (`calme`). La cage de l'ami passe dans la forêt, puis dans le volcan si on l'a ratée.
- Pas de flash : utiliser `voile()` ; clignotements à 2 par seconde maximum.

## Tester
- En local : ouvrir `index.html` dans un navigateur (Internet nécessaire pour Phaser).
- Dans le cloud, jsDelivr peut être bloqué : `npm i phaser@3.80.1` dans un dossier à part, puis Playwright avec une route qui sert `node_modules/phaser/dist/phaser.min.js`. `window.game` est exposé : par exemple `game.scene.getScene('jeu').t = 60000` saute à la nuit, et `game.scene.getScene('quete').chemin = 88000` amène presque au gardien.
- Vérifier aussi une taille de téléphone en paysage (844×390, tactile).
