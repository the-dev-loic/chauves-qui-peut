# Reprise de Chauves qui peut

Pour un nouveau fil Claude : lire ce fichier en entier avant de toucher au code.

## Démarrer
- Le jeu assemblé est `index.html` (racine, servi par GitHub Pages : https://the-dev-loic.github.io/chauves-qui-peut/). Ne pas l'éditer à la main.
- Les sources sont dans `src/` : `head.html` (HTML + CSS, placeholder `%LOGO%`), `game1.js` à `game5.js` et `chats.js`, assemblé entre game3 et game4 (UN seul bloc JS : game1 commence par `<script>\n{`, game5 finit par `}\n</script></body></html>`), `logo.svg`. `three.min.js` (r147) est dans `vendor/`.
- `python3 tools/build.py` (depuis n'importe où) assemble `index.html`, `sw.js`, `favicon.svg`, `manifest.webmanifest` à la racine (GitHub Pages, PWA) et `public/index.html` + `public/vendor/three.min.js` (version PC, ignorée par git). Il vérifie la syntaxe JS avec `node --check`.
- `python3 tools/zip.py [dest]` régénère le zip du jeu seul (défaut `/mnt/project-files/jeux/chauves-qui-peut.zip`) ; `JOUER.bat` et `LISEZ-MOI.txt` du zip sont dans `tools/zip/`.
- `sh tools/deploy.sh "message"` = build + test fumée + zip + commit + push de la branche courante (GitHub Pages se met à jour après fusion sur main).
- `serveur/` = `server.js` + `ws-lite.js` + `package.json` : serveur Node pour la coop et le 1 contre 1 (port 3006, `node server.js`). Sur GitHub Pages, seul le solo marche (CAN_NET faux sur github.io).

## Ce que veut l'utilisateur (règles et préférences)
- Style : cel-shading (Wind Waker / Hi-Fi Rush), univers gothique accentué, humour. Héros = chat gothique, ennemis = chauves, tours = arbres à chats. Noms à jeux de mots (Chatapulte, Gargouchat…, table PUN dans game4). Pas d'emojis dans l'interface. Pas de manette.
- Deck à construire : 3 cartes au départ ; toutes les 3 vagues, 3 cartes + 2 améliorations proposées, on garde 2 cartes OU 1 amélioration ; en plus, 1 amélioration parmi 3 toutes les 5 vagues. La main se complète seulement en fin de vague ; la première main contient toujours une tour.
- L'énergie ne remonte PAS entre deux manches.
- Pose libre des tours dans la cour (pas sur chemins/murs) ; 4 socles bonus violets. Niveaux illimités. Vente = 40 or + 70 % des améliorations.
- Souris : touche 1-6 ou clic carte = viser, clic = poser, clic droit/Échap = annuler. Téléphone : aperçu déplacé au doigt, bouton Valider obligatoire. Départ face au pont-levis. Paysage supporté. Glisser vers le haut = vue de haut, pincer = zoom.
- Touches : N vague, E améliorer, R vendre, T spécialisation ciel/sol, B carte au hasard (100 or), V vitesse ×1/×2/×3, P pause, M musique, Échap = menu (Wiki, Tuto, Musique, Quitter).
- Prise en main (v1.8, demande « le plus intuitif ») : écran titre avec 3 étapes et un gros bouton Jouer ; la première partie démarre directement avec le tutoriel (8 étapes courtes), les options n'apparaissent qu'ensuite ; l'histoire ne se lance plus seule. Cartes étiquetées Tour / Piège / Sort. Conseils affichés jusqu'à la vague 3. Garder les textes courts et sans jargon.
- Cartes de la main (v2.1, retours de l'auteur) : nom, prix, image et Tour / Piège / Sort ; le texte complet s'ouvre au survol ou carte choisie (`photo`, `DESSINS` dans game4 : tout nouveau piège ou sort doit avoir son dessin). Première main : toujours une tour payable tout de suite.
- Contrôles inversés (menu de partie, INV dans game4, `cqp-inv`) : caméra gauche/droite, caméra haut/bas, déplacements ; éteints par défaut.
- Mode deck rendu plus dur (vie 1,15×1,17^v, +30 % de chauves, Grand Crâne toutes les 4 vagues). Mode difficile (pas en duel).
- XP des tours : rang +4 % dégâts, mutation au rang 10. Paliers visuels aux niveaux 4/7/10 (socle+fanions, or+braseros, couronne de cristal) et le chat devient de plus en plus gothique.
- Familles de chats avec une couleur de carte chacune (Magie, Armes, Ombre, Pierre et givre, Chats de salon, Soutien, Ciel) ; affinités : même famille +10 %, copains +25 %, famille rivale −15 %, chat détesté −30 % (rayon 5 m).
- Chats de soutien (ne tirent pas) : chef, métronome, vigie, mentor, gardien, érudit, banque, épouvantail.
- Mini-boss : Proviseur (baisse le niveau), Démolisseur (rase une tour), Astronome (météorites). Volants : avion (parachutistes), jetpack, zeppelin (lâche 5 chauves), chauves-souris en nuée. Tours du ciel : Chat-réacteur, Montgolfichat. Spécialisation Ciel (+50 %, air seulement) / Sol (+35 %, sol seulement), 60 or, avec une tenue par spécialité (SKINS/skinCat dans game3). Les chats du sol (`only:'ground'` : gargouchat, fantôme, orgue, souffleur, follet, chatapulte, canon, citrouille, squelette) et de soutien n'ont pas de spécialisation.
- Souffleur : recul progressif le long du chemin (e.push, knockDist : 3 m + 1,2 m par niveau). Nid de corbeaux : vrais corbeaux (crowTick, game4). Robe-cape du chat : tissu animé (capeShape/animCape, game2). Rien ne s'affiche au sol ni dans le panneau d'aide sans carte choisie ; l'aperçu montre la vraie tour (ghostModel).
- Chauves déjà annoncés : seenK, gardé dans S.seen et envoyé aux invités (`sn`).
- 4 chemins (dont la poterne de l'Est), chauves furtif / mineur / gorgone. Sauvegarde solo + « Continuer ». Musique gothique générée (3 morceaux) ; jamais écoutée côté Claude : demander un retour.
- Livraisons attendues : jeu en ligne (GitHub Pages, installable, solo hors ligne) + zip du jeu seul (public/index.html + vendor/three.min.js + server.js + ws-lite.js + package.json + LISEZ-MOI + JOUER.bat) + pack JEUX_LOIC (des .bat à la racine, un dossier `jeux\` avec chauves-qui-peut et les autres jeux, `jeux\_systeme\lanceur.js`, Chauves sur le port 3006).

## Carte du code
- game1 : scène, matériaux toon (toon/flat/G/at/cyl/sph/box), château, chemins (BRANCHES, PATHS, nearestPathPt), ciel. 
- game2 : socles bonus (PADS), pose libre (canBuild/buildSpot/freePad/padRef/padFrom), décor, makeCat (accessoires gothiques gcape/gcrown/tophat/skull/lantern/fangs).
- game3 : héros, réseau (send/onmessage, NET, syncTowers/sendTowers), canHit (spécialisation), ENEMIES/KINDS (ordre = index réseau : ajouter à la fin), TOWERS + TOWERS2 (fx/p/only), CARDS, RARITY, DECK, PERKS/PVIS, placeTower/genericTower/dressCat, upgrade/tierVis/gothCat/relevel/sell, makeBaldie (volants via E.fly + flyH)/makePlane.
- chats.js (v2.0) : chats des tours. `t.rig` (tourne vers la cible, `faceTo`) contient le chat ET ses objets (`t.act.P`), dans le même repère : ne jamais refixer un objet sur `t.g` ni tourner `t.cat` seul, c'était la cause des chats décalés. `ACT[type]` = une occupation par tour : `b` construit (S fixe, N mobile), `f` anime ; `o.R(main,x,y,z)` pose une patte sur un point. Toute nouvelle tour doit avoir son entrée dans ACT. `fuse(groupe, clé, àGarder)` fusionne les pièces fixes (géométrie en mémoire par clé : la clé doit contenir tout ce qui change l'allure). `animTowers` saute les tours hors champ et espace les lointaines. `visTop` = hauteur des étoiles et couronnes.
- game4 : effets, hit/shotHit (airSplash)/towerFire, visée (aim/arm/aimTarget/aimG), doAct (tower/trap/up/sell/spec…), startWave (POOL, mini-boss), tuto, clavier/souris, deck et récompenses, XP/mutations, save/loadSave, PASSIVE, FAM/FAMCOL/PUN/DUO/HATE/affinity/aura/power/guarded, specialize/setSpec.
- game5 : dropParas, bossPower, petrify, moveEnemy, boucle (tirs avec aura+affinité+spé), begin, cinématique, menu (menuOpen), pause, vitesse, wiki (onglets dont Affinités), musique, copyTxt (lien réseau), window.__cqp (hook de test).

## Tests
Test fumée : `node tools/smoke.js` (sert la racine, charge le jeu, pose une tour via `window.__cqp`, échoue sur toute erreur de page). S'en servir de modèle : Playwright + Chromium avec `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, `serviceWorkers:'block'`. localStorage `cqp-tuto=1`, `cqp-story=1` pour sauter tuto/histoire ; cliquer `#go`, `#oDeck`, `#setupGo`. Utiliser `window.__cqp` (placeTower, freePad, canBuild, makeBaldie, bossPower, specialize, affinity, aura…) plutôt que jouer de vraies vagues (swiftshader est lent). Anciens scripts d'essai dans `tools/` (air.js, t32.js, tiers.js : chemins `~/cqp` à adapter).

`node tools/chats.js` : vérifie pour toutes les tours, paliers et tenues que chaque patte touche son objet, que le chat bouge et se tourne avec ses objets.

## Réseau
`?room=coop` (hôte autoritaire : snap, towers [id,type,padRef,lv,mut,rank,spec], act to:'host') et `?room=duel` (chacun simule son château).

Sur le portfolio (`/jeux/chauves-qui-peut/`, constante PORTF), `serveur/` ne sert pas : comptes, salon et relais viennent de `/jeux/_lib/en-ligne.js` (voir `docs/en-ligne.md` du dépôt portofolio). `connectPartie`/`lancerPartie` (game3) traduisent la partie commune en messages `onNet`. Tout nouveau type de message doit être ajouté à DE_HOTE, DE_TOUS ou DE_DUEL et contrôlé dans `messageOk`, sinon il est ignoré en ligne. Pour livrer : `python3 tools/build.py && python3 tools/portfolio.py` (copie dans le portfolio avec ses scripts communs).

Duel, spectateurs (v1.9, portfolio seulement) : ouvert avec `public:6`. Un spectateur (`regarde()`) affiche le château d'un joueur comme un invité de coop : les duellistes n'envoient `snap`, `pos` et `towers` que si quelqu'un regarde (`towers` à chaque spectateur, donc hors du journal rejoué par le serveur). `manche()` démarre chaque manche, `viderChateau()` remet tout à zéro sans recharger la page, `majFin()` gère « Manche suivante ». Tout nouvel état de partie doit être remis à zéro dans `viderChateau()`.
