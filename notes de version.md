# Notes de version — Forge // Silicon Idle

La version la plus récente est en haut. La numérotation repart de la V1 avec le jeu en fichiers séparés.

## V14 — 30 décembre 2026

- Nouvelle musique électro en boucle, avec réverbération : 70 secondes sans coupure, une variante par lieu de l'histoire, plus rapide pendant un raid. Volume discret, réglable dans ⚙ Options.
- Le bourdonnement grave permanent est retiré. Le souffle des ventilateurs reste quand la puce chauffe (⚙ Options, « Ambiance »).

## V13 — 30 décembre 2026

- Finesses de gravure : un cluster plein (16 cœurs, horloge 60) se regrave plus fin, sans limite. Il repart à zéro, plus puissant, avec un nouvel aspect ; la finesse est gardée après un tape-out ou un Éveil.
- Ascension : après la fin, des paliers sans fin avec contraintes, 10 récompenses uniques et ton record. Quitter un palier ne coûte rien.
- Éveil freiné : les Synapses se gagnent moins vite au-delà de 25, et les wafers rapportent moins au-delà d'un million. Ce que tu possédais est conservé.
- Lien « by ventustyl » en bas à droite.

## V12 — 30 décembre 2026

- Scène dégagée : compétences dans une barre sous la puce, messages dans leur propre cadre, plus de textes superposés dans le moniteur.
- Panneau « À faire » : quête principale et deux objectifs en haut (📌 pour choisir les tiens), le reste dans des volets.
- Succès, codex, journal et archives regroupés dans COLLECTION. Un point rouge signale une action à faire.
- Textes plus grands et plus contrastés ; un seul conseil d'achat à la fois en début de partie.
- Autoscaler réglable : le moins cher ou le plus rentable, budget maximum, priorités.

## V11 — 30 décembre 2026

- Dialogues plus posés : le texte s'écrit plus lentement, respire à la ponctuation, et chaque personnage a son débit. Fondu entre deux personnages, à l'ouverture et à la fermeture d'une scène.
- Un clic affiche toujours la réplique entière. Vitesse réglable dans ⚙ Options, « Texte des scènes » (RAPIDE = l'ancienne vitesse).

## V10 — 29 décembre 2026

- Frein aux autoclickers : 15 clics comptés par seconde au maximum, et une cadence de robot perd combo, critiques et PARFAITS tant qu'elle dure. Maintenir Espace n'est pas concerné.

## V9 — 29 décembre 2026

- L'onglet ARCHIVES devient une boîte de réception : nouvelles en haut, filtres, et une grande fenêtre pour lire. Les titres ne sont plus coupés.

## V8 — 29 décembre 2026

- Horloge, température, alimentation et mémoire tampon ne s'affichent plus qu'une fois, dans le moniteur, avec leurs limites, leurs alertes et leurs explications au survol.

## V7 — 29 décembre 2026

- Côté droit de la scène : un moniteur animé (température, charge, watts, tampon, revenus en direct) remplace la barre HEAT, et les turbines sont plus grandes, avec un flux d'air qui suit la chaleur.

## V6 — 29 décembre 2026

- Le faux éditeur passe de 12 à 40 extraits de code, dans une trentaine de langages, et ne se répète plus avant de les avoir tous montrés.

## V5 — 29 décembre 2026

- Scène principale : la fenêtre, la lampe et l'indicateur ESPACE laissent place à un éditeur où du code s'écrit tout seul. Il tape plus vite quand tu cliques.

## V4 — 29 décembre 2026

- Nouvelle rubrique STATISTIQUES plein écran (bouton 📊 STATS ou touche S) : 10 pages, de l'argent aux habitudes de jeu.
- De nouveaux compteurs démarrent avec cette version ; ta sauvegarde est conservée.

## V3 — 29 décembre 2026

- Nouvel arbre des talents plein écran (touche T) : 88 talents, 4 branches, 4 anneaux ouverts par le tape-out puis l'Éveil, talents sans fin.
- Les tape-outs et les Éveils donnent aussi des points ; les niveaux montent plus régulièrement après le 20.
- Tes talents déjà appris sont conservés.

## V2 — 29 décembre 2026

- Nouvel écran titre animé : « Clique pour commencer », ou « Continuer » / « Nouvelle partie » si une partie existe.

## V1 — 29 décembre 2026

**Le contenu et l'équilibrage du jeu ne changent pas**, et les sauvegardes existantes restent valables.

### Fichiers séparés
- `index.html` ne contient plus que la structure de la page.
- `css/` : 10 feuilles de style, une par partie de l'écran.
- `js/` : 47 scripts rangés par rôle.
  - `base/` : données, état, économie, clic
  - `jeu/` : contrats, raids, talents, mini-jeux, améliorations
  - `histoire/` : scènes, quêtes, personnages, archives, terminal
  - `interface/` : affichage, options, son, sauvegarde
  - `rendu/` : dessin de la puce et des décors
  - `monde/` : onglet MONDE
  - `demarrage.js` : boucle principale, chargé en dernier

### Nettoyage
- Retrait de l'ancien moteur de quêtes et de son affichage, remplacés depuis longtemps par ceux de l'onglet HISTOIRE.
- Retrait d'une boîte de message, d'une variable, d'un champ de sauvegarde et d'un identifiant HTML inutilisés.
- Les couleurs fixes écrites dans le HTML sont passées dans `css/panneaux.css`.

### À savoir
- Le jeu s'ouvre toujours en double-cliquant sur `index.html`, mais il a besoin des dossiers `css` et `js` à côté de lui.
- L'ordre des scripts dans `index.html` compte : certains complètent ce que les précédents définissent.

## Avant la V1

Le jeu tenait dans un seul fichier, avec une ancienne numérotation qui allait jusqu'à la V11 (« L'histoire »).
