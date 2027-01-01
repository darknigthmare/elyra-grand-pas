# L’atelier d’Auréal

Dans **Aventures**, choisissez **Artisanat**, **Talents** ou **Montures**. L’atelier fonctionne hors ligne. Les pas détectés, importés depuis le téléphone et simulés comptent une seule fois après leur validation par le moteur. Ces améliorations sont facultatives pour les sept traces et les deux fins.

## Artisanat

La marche donne 1 minerai tous les 300 pas cumulés. Le jeu en déduit les minerais déjà dépensés, même si les potions sont consommées. Les parties antérieures commencent avec la réserve correspondant à leurs pas. Fabriquer un objet ne retire aucun pas.

| Recette | Minerai | Feuilles | Étincelles | Effet par unité |
| --- | ---: | ---: | ---: | --- |
| Lame forgée | 3 | 12 | 1 | +1 frappe et +2 déferlante |
| Cotte légère | 2 | 10 | 1 | +3 PV |
| Élixir de vie | 1 | 4 | 0 | Soigne 16 PV au maximum |
| Liqueur de lune | 1 | 6 | 0 | Remplit les trois points de concentration |
| Feu solaire | 4 | 18 | 2 | +3 déferlante |
| Marée haute | 4 | 18 | 2 | +5 PV |
| Écho du ciel | 4 | 18 | 2 | +4 dégâts avec un compagnon |

La lame et la cotte ont deux rangs permanents chacun. Elles se cumulent avec les reliques. Après gravure, activez une rune. Vous pouvez en changer gratuitement, hors duel.

Le sac accepte cinq potions de chaque type. Pendant un duel, boire une potion occupe un tour et interrompt l’attaque du gardien. Le jeu bloque l’utilisation si la jauge visée est pleine. Une seule potion est possible par essai. Après une défaite, la nouvelle tentative reste gratuite. Les potions consommées restent déduites du sac.

## Les trois voies

Le premier point arrive à 600 pas, puis tous les 2 400 pas. À 12 600 pas, vous disposez de six points pour neuf talents. Chaque voie se développe du haut vers le bas. **Récupérer mes points** les restitue tous gratuitement.

- **Lame** renforce la frappe de 1, puis la déferlante de 3. Le dernier talent ajoute 6 dégâts après le doublement d’une frappe ou déferlante pendant la brèche du gardien.
- **Rempart** ajoute 4 PV, puis 1 en protection. Le dernier talent soigne 2 PV lors d’une garde réussie. La percée traverse toujours la garde.
- **Esprit** ajoute 4 PV de soin à l’appel du compagnon, puis 1 point de concentration initiale. Enfin, la garde génère 2 points de concentration au lieu d’un. Le maximum reste de trois.

## Voyager en selle

| Monture | Déblocage | Effet des quatre formes |
| --- | ---: | --- |
| Fougère, cerf | 600 pas | +2, +4, +6 puis +8 PV |
| Braise, renard | 6 400 pas | +2, +4, +6 puis +8 à la déferlante |
| Nacre, griffon | 14 400 pas | +2, +4, +6 puis +8 dégâts avec le compagnon |

Seule la monture active tisse un lien. Les trois évolutions surviennent à 900, 3 200 et 6 400 pas en selle, pour chaque animal séparément. Revenir à pied suspend le lien et le bonus. Aucun multiplicateur ne modifie la distance parcourue. Les parties antérieures conservent leur lien jusqu’à l’ancien plafond de 3 200 pas et progressent ensuite avec les nouveaux pas.

| Monture | Départ | 900 pas | 3 200 pas | 6 400 pas |
| --- | --- | --- | --- | --- |
| Fougère | Faon des bois | Cerf d’émeraude | Roi sylvestre | Cerf des floraisons |
| Braise | Renardeau | Renard ardent | Flamme à trois queues | Renard des cinq feux |
| Nacre | Oisillon | Griffon d’opale | Maître des nuages | Griffon des aurores |

Touchez une vignette pour prévisualiser une forme. La tenue, la progression et les caractéristiques en combat restent inchangées pendant l’essayage. Le sentier et les cartes postales montrent la dernière forme acquise. La troisième transformation ouvre un trophée permanent au musée. Les [éclaireurs](ECLAIREURS.md) poursuivent leur expédition pendant vos trajets en selle.

L’équipement et les talents sont verrouillés pendant un duel. Si la monture évolue pendant une marche, le nouveau bonus prend effet au duel suivant. Le journal de combat reconstitue la vie, la concentration et les actions déjà jouées lors du chargement.

## Contrôles

Lancez `node_modules/.bin/tsx --test tests/forge.test.ts tests/rpg.test.ts` pour vérifier la consommation des ressources, les neuf talents, le passage de rang, les reprises de duel et les anciennes sauvegardes. Sans bonus, la stratégie de référence garde les mêmes nombres de tours contre les sept gardiens.
