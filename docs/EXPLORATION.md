# Les îles libres et le donjon

Dans **Aventures**, ouvrez **Îles libres** ou **Donjon**. Installez-vous à l’arrêt. Les mouvements sur la carte ne dépensent ni ne produisent de pas. La progression du voyage ouvre les lieux et les étages.

## Explorer une île

Chaque monde accessible possède une île de neuf cases sur neuf. Les flèches du bandeau permettent de visiter les autres îles ou d’observer leur aperçu. Le bouton de voyage permet de marcher dans le monde choisi.

Touchez une case pour vous y rendre par un chemin praticable. Vous pouvez aussi toucher les quatre commandes en diagonale ou placer le focus sur la carte et appuyer sur les flèches du clavier. Les touches ZQSD et WASD fonctionnent également. Entrée active la case occupée. Les boutons numérotés déplacent le personnage jusqu’au cristal choisi. Les éléments traversés en cours de route restent intacts.

Chaque cristal livre un fragment d’histoire. Le premier s’allume dès l’ouverture du monde. Les suivants demandent 150 puis 600 pas au-delà du seuil d’ouverture, sur n’importe quel sentier. Les 21 textes restent consultables après la fin de la campagne. Une fois les trois cristaux allumés, rejoignez l’arche. Chaque île donne une seule fois 12 feuilles et 2 étincelles.

## Descendre dans le donjon

Un nouveau plan apparaît le lundi à minuit, heure locale. Les trois étages de la semaine ont chacun leur position, leurs cristaux et leur coffre. Le plan est commun aux voyageurs qui partagent le même lundi. Au renouvellement, les îles et les gains du joueur restent acquis.

| Étage | Accès | Règle |
| --- | --- | --- |
| Les feux du seuil | Immédiat | Allumez les deux cristaux dans l’ordre de votre choix. |
| La galerie des échos | Étage précédent terminé et 300 pas dans la semaine | Allumez les trois cristaux de 1 à 3. Une erreur laisse les précédents allumés. |
| Le cercle de minuit | Étage précédent terminé et 900 pas dans la semaine | Chaque cristal inverse son état et celui du suivant. Le 4 agit sur le 1. Réactivez un cristal pour annuler son effet avant le passage sous l’arche. |

Le passage sous l’arche donne 10 feuilles et 1 étincelle par étage. Un coffre facultatif contient 5 feuilles par étage. Vous pouvez le chercher même après avoir ouvert l’arche. Les gains sont plafonnés à 45 feuilles et 3 étincelles par semaine.

Les pas du mode découverte et les pas détectés sont admis. Une lecture tardive du téléphone reste attribuée à sa date. Quand une ancienne sauvegarde ne contient aucun relevé hebdomadaire, seuls les pas du jour déjà connus comptent au départ. Les modifications de l’horloge du téléphone peuvent affecter la date de renouvellement.

## Contrôles de progression

Le générateur de `app/explore.ts` relie les chambres, creuse des raccourcis puis place l’arche, les cristaux et le coffre en fonction des distances réelles sur le réseau. L’arche est une destination traversable. Aucun cristal ne peut être enfermé derrière elle. La position et le résultat de chaque action sont enregistrés ensemble avant l’animation.

| Contrôle | Cible | Avant | Résultat et source |
| --- | --- | --- | --- |
| Accès à toutes les cases de terre | Aucun îlot inaccessible | Pas de plateau | 7 îles de 51 à 58 cases praticables, simulées |
| Donjon | Un chemin vers chaque objet | Pas de donjon | 52 semaines de 2026 et 156 plans vérifiés par `tests/explore.test.ts` |
| Erreur puis reprise | Aucune ressource requise pour corriger | Sans objet | Reprise après une mauvaise séquence et deux inversions, simulation et essai dans Chromium |
| Lecture sur téléphone | Pas de défilement horizontal du dialogue | Sans objet | Composant isolé vérifié dans Chromium aux largeurs de 320 et 390 pixels |
| Maintien du concept | Aucun pas ajouté en visitant une carte | Marche dans Voyage | Les compteurs de pas ne changent pas en explorant, test du moteur |

Pour le lundi 28 décembre 2026, les distances simulées en visitant les cristaux dans l’ordre des numéros puis l’arche, avec les cristaux 1 et 3 au dernier étage, sont de 33, 42 et 32 cases. Le détour par le coffre en premier porte ces distances à 37, 56 et 48 cases. Sans détour, le parcours de chaque île selon le même ordre de numéros mesure 24 ou 30 cases. Les distances comptent les cases franchies, même si plusieurs le sont en un toucher. Le temps de découverte sans aide reste à mesurer avec des joueurs.

Pour rejouer les contrôles du moteur, utilisez `npm run test:engine`. Référence de conception utilisée pour la vérification des itinéraires et de la reprise, Level Design Master `027a641`.
