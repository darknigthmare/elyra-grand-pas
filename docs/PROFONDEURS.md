# Océan de corail, donjon du jour et monde IX

Depuis les aventures, les trois entrées ouvrent directement leur activité. Les onglets permettent de passer de l’une à l’autre. On marche sur le sentier et on explore à l’arrêt. Fermer le panneau conserve le cap, le palier, les gemmes et le trajet du jour.

## Prendre le large

L’anse des voiles est le premier des huit ports. La carte et la liste des escales indiquent les destinations accessibles par les treize liaisons. **Personnaliser le bateau** propose quatre bois, quatre toiles et quatre emblèmes, soit 64 combinaisons visibles dès la sélection. Chaque port a sa propre silhouette à l’horizon et un souvenir dans le journal de bord.

Un pas cumulé vaut un pas de vent. Le solde est le total des pas moins le coût des premières escales. Un changement de cap reste gratuit. Seul **Accoster** engage le vent et les retours ne coûtent rien. Le total de pas et la progression sur le sentier restent intacts.

| Première escale | Vent |
| --- | ---: |
| Le cap des grues | 120 |
| Les récifs d’ambre | 180 |
| L’île aux orgues | 240 |
| Le havre suspendu | 320 |
| La baie des lanternes | 380 |
| La tour des embruns | 460 |
| L’atoll de l’aurore | 540 |

Chaque première escale rapporte huit feuilles et une étincelle. Le tour complet demande 2 240 pas. Le cap, les récifs puis l’île donnent accès à la plongée dès 540 pas.

## Plonger à Nacréa

Quatre ports explorés, départ compris, révèlent la cité sous l’océan. La cloche descend sur six paliers. Chaque nouvelle descente demande le cristal du palier et le seuil de pas cumulés. Les boutons de profondeur permettent aussi de remonter pour relire les souvenirs des Nacréens.

| Profondeur | Lieu | Seuil de pas | Cristal |
| ---: | --- | ---: | --- |
| 35 m | La voûte des marées | Quatre ports | Aigue-marine |
| 140 m | Le verger de verre | 900 | Citrine |
| 380 m | Les thermes de brume | 1 750 | Améthyste |
| 660 m | Le théâtre des échos | 2 500 | Grenat |
| 970 m | La bibliothèque vive | 3 400 | Jade |
| 1 240 m | Nacréa retrouvée | 4 480 | Dénouement |

Tournez les trois pointes vers le haut. Un geste tourne deux gemmes de 120 degrés, celle touchée et sa voisine de droite. La troisième entraîne la première. **Indice** indique le geste suivant depuis la configuration actuelle. **Reprendre** rétablit les gemmes du palier.

Chaque cristal rapporte dix feuilles et deux étincelles. Tout au fond, **Inviter le ciel** et **Remonter avec Iri** proposent deux dénouements. Le choix reste dans la sauvegarde et rapporte une seule fois 70 feuilles et huit étincelles.

## Trouver les trois sceaux

Le donjon du jour coexiste avec le parcours hebdomadaire. Commencez en bas à gauche et récupérez les sceaux du Soleil, de la Lune et de l’Étoile dans l’ordre de votre choix. Une fois les trois réunis, gagnez la couronne en haut à droite. Touchez une salle reliée à la boussole ou utilisez les flèches du panneau ou du clavier.

Chaque date locale produit le même plan de 30 salles reliées par un arbre couvrant et trois raccourcis. Le trajet idéal est calculé par parcours en largeur en tenant compte des sceaux déjà obtenus. Le **Fil d’or** montre le prochain déplacement, puis jusqu’à trois déplacements après 150 pas le jour même.

Le premier coffre du jour rapporte dix feuilles et une étincelle. Atteindre la longueur idéale ajoute une étincelle, même lors d’une nouvelle tentative. Les essais suivants conservent le record. Le carnet accepte 239 déplacements par tentative. À minuit, le donjon change avec la journée du jeu. Si l’horloge recule, le dernier donjon reste en mémoire sans distribuer de nouveau coffre.

## Vérification

Lancer `node --import tsx --test tests/deep.test.ts` depuis la racine du dépôt. Les tests couvrent les traversées et les dépenses de vent, la sauvegarde, les configurations des gemmes, les dénouements, le changement de date et les récompenses uniques. Les 366 cartes de 2028 sont distinctes et entièrement accessibles, avec des trajets idéaux de 13 à 37 déplacements.
