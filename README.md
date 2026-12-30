<div align="center">

# ⚡ FORGE // SILICON IDLE

**Un garage, un seul cœur, 3 h du matin. Fais tourner une IA, puis fais grandir la puce qui la porte.**

### [▶ Jouer dans le navigateur](https://ventustyl.github.io/forge-silicon-idle/)

Gratuit · en français · sans compte ni installation

![La puce en pleine charge : deux clusters, les objectifs à gauche et la boutique d'améliorations à droite](captures/puce.jpg)

</div>

## Le jeu

Maya a branché un prototype de puce sur le routeur de son garage. Des utilisateurs envoient des requêtes, la puce les transforme en tokens, et chaque token facturé paie la suite : d'autres cœurs, une vraie alimentation, un hangar, et bien plus haut.

C'est un jeu idle où l'on regarde vraiment la machine travailler. Les requêtes entrent, le tampon se remplit, les cœurs s'allument, la température monte. Un moniteur suit la température, la charge, les watts et le tampon en direct : quand ça coince, on voit où.

## Ce qui t'attend

- **Une puce à équilibrer.** Trop peu de réseau et les cœurs attendent. Trop d'horloge et la puce chauffe, se bride ou grille un cœur. Entre 72 et 80 °C, elle va plus vite : à toi de tenir sur le fil.
- **Des clusters à composer.** CPU, GPU ou TPU, chacun a ses forces, et certaines combinaisons créent des synergies.
- **Des clics qui comptent.** Clique en rythme pour un overclock PARFAIT, monte ton combo, fusionne deux bonus attrapés coup sur coup.
- **Une histoire en neuf chapitres.** Des personnages, des quêtes, des dilemmes et plusieurs fins selon tes choix.
- **Toujours quelque chose à faire.** Contrats, requêtes VIP, bugs à écraser, mini-jeux, raids et boss.
- **De quoi recommencer.** Le tape-out relance une nouvelle génération de puce et finance la R&D. Des défis et plus de 130 succès font le reste.
- **Pas de plafond.** Un cluster plein se regrave toujours plus fin, et des paliers d'ascension t'attendent après la fin de l'histoire.
- **Un arbre de 88 talents.** Quatre branches, des anneaux à ouvrir au fil de la partie, et des points que tu peux reprendre gratuitement quand tu veux.
- **Des statistiques pour les curieux.** Revenus, records, habitudes de jeu : tout est compté, même la distance parcourue par ton doigt.
- **Un monde au-delà de la puce.** Plus tard, tu géreras aussi l'énergie, le silicium, les données et des expéditions lointaines.

![L'arbre des talents, dessiné comme un circuit autour de Maya](captures/talents.jpg)

La puce continue de travailler quand tu fermes l'onglet : tes gains t'attendent au retour.

## Bien démarrer

1. Clique sur la puce, ou appuie sur <kbd>Espace</kbd>.
2. Dès 10 $, achète un deuxième cœur.
3. Garde un œil sur **FLUX**, dans la colonne de gauche : il indique ce qui limite ta production. Si c'est la demande, améliore l'UPLINK. Si c'est la capacité, ajoute des cœurs ou de l'horloge.

## Raccourcis clavier

| Touche | Action |
|---|---|
| <kbd>Espace</kbd> | Cliquer sur la puce |
| <kbd>1</kbd> à <kbd>6</kbd> | Compétences, selon le chapitre |
| <kbd>B</kbd> | Meilleur achat du moment |
| <kbd>M</kbd> | Changer la quantité achetée |
| <kbd>Tab</kbd> | Onglet suivant |
| <kbd>P</kbd> | Pause |
| <kbd>F</kbd> | Plein écran |
| <kbd>T</kbd> | Arbre des talents |
| <kbd>S</kbd> | Statistiques |
| <kbd>O</kbd> | Options |
| <kbd>H</kbd> | Liste complète des raccourcis |

## Confort et accessibilité

Les options proposent un mode daltonien, un texte agrandi, la vitesse des dialogues, des effets réduits, le maintien de la barre d'espace et un volume séparé pour les effets, l'ambiance et la musique. L'affichage s'adapte aux petits écrans.

## Sauvegarde

La partie s'enregistre toute seule dans ton navigateur, toutes les 10 secondes. Pour la mettre à l'abri ou changer d'appareil, ouvre les options : tu peux copier ou télécharger ta sauvegarde, puis l'importer ailleurs.

## Jouer en local

Télécharge le dépôt (**Code › Download ZIP**), décompresse-le et double-clique sur `index.html`. Garde les dossiers `css` et `js` à côté.

## Sous le capot

Du HTML, du CSS et du JavaScript, sans framework, sans bibliothèque et sans étape de compilation. La puce est dessinée sur un canvas, les portraits sont en SVG, et les sons comme la musique sont générés par le navigateur.

| Dossier | Contenu |
|---|---|
| `css/` | Les styles, une feuille par partie de l'écran |
| `js/base/` | Données, état de la partie, économie, clic |
| `js/jeu/` | Contrats, raids, talents, mini-jeux, améliorations |
| `js/histoire/` | Scènes, quêtes, personnages, archives |
| `js/monde/` | L'onglet MONDE |
| `js/interface/` | Affichage, options, son, sauvegarde |
| `js/rendu/` | Dessin de la puce, du moniteur et des décors |

Les changements de chaque version sont dans les [notes de version](notes%20de%20version.md).
