# Les quatre panoplies

Dans **Aventures → Équipement légendaire**, choisissez une famille pour essayer ses trois pièces. Le mannequin porte la tenue complète pendant l’essayage. **Voir ma tenue** rétablit l’apparence de la partie. Seul le bouton **Forger** dépense les ressources affichées et équipe la pièce. Les boutons **Ranger** et **Équiper** sont gratuits.

| Famille | Condition en plus des pas | Cape | Brassard | Lame | Prix de chaque pièce |
| --- | --- | ---: | ---: | ---: | --- |
| Lisière | Aucune | 350 | 650 | 900 | 3 feuilles et 1 étincelle |
| Sillage | Photographier un oiseau migrateur | 1 200 | 1 750 | 2 500 | 8 feuilles et 2 étincelles |
| Braise | Atteindre le rang 3 avec un habitant | 3 200 | 4 200 | 5 000 | 14 feuilles et 3 étincelles |
| Éclipse | Apaiser les trois titans en solo | 6 400 | 8 000 | 10 000 | 22 feuilles et 4 étincelles |

Un premier itinéraire consiste à couver Brindille, planter une fleur et lancer une pêche. Après 180 pas, la fleur, l’œuf et la pêche permettent de faire connaissance avec Lina et de nourrir Brindille. À 350 pas, il reste assez de ressources pour la première cape. Avec le pécule de départ, un voyageur qui ne dépense rien ailleurs peut porter Lisière au complet dès 900 pas.

## Marche et apparence

Chaque tranche de 500 pas avec au moins une pièce rapporte une feuille par emplacement occupé. Si la cape, le brassard et la lame appartiennent à la même famille au passage du palier, la récompense passe à cinq feuilles et une étincelle. Le compteur se met en pause lorsque les trois emplacements sont vides. Les pas de découverte et de marche comptent. Les paliers franchis dans un même import sont tous traités.

Les reliques des sept gardiens conservent leurs effets en duel. La lame et la cape légendaires ont la priorité visuelle sur l’arme et l’armure de l’arsenal. Les couleurs, les coiffes et les pièces équipées suivent le voyageur sur le sentier et sur la carte postale. La monture recouvre une partie de la tenue en selle.

## Contrôles

Le modèle de sauvegarde vérifie la propriété, les seuils, les quêtes, l’emplacement et la distance équipée. Les essais de `tests/legend.test.ts` couvrent aussi les anciennes parties, le paiement unique, les tenues mixtes et une importation de plusieurs paliers. Les illustrations utilisent les chemins SVG de `app/DressedSprite.tsx` et les palettes de `app/legend.ts`.
