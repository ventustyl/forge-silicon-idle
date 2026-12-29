# Notes de version — Forge // Silicon Idle

La version la plus récente est en haut. La numérotation repart de la V1 avec le jeu en fichiers séparés.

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
