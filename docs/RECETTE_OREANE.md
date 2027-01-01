# Recette d’Oréane et du Chant des titans

Référence de départ du jeu — `0178d1b`. Essais dans Chromium sous Linux. Les pas de découverte, les mesures injectées dans une interface de téléphone et les parcours calculés du moteur sont indiqués séparément.

## Parcours vérifiés

| Contrôle | Avant | Cible | Résultat et source |
| --- | --- | --- | --- |
| [Titans](TITANS.md) | Sept gardiens et trois raids de guilde | Une rencontre coopérative à reprendre sans repayer de pas | Trois nouveaux géants. Victoire solo en 4, 6 puis 8 tours dans le panneau après une défaite et une reprise sur le premier. Le moteur trouve des solutions en 4, 5 et 6 tours à deux. |
| Cercle | Aucun cercle de titans | Les contributions et la victoire sont communes | Serveur Next local, deux navigateurs à 390 et 320 px. Après inscription volontaire avec simulation, 501 pas de découverte chacun, trois Appels puis une Harmonie en alternance. Victoire et 1 002 pas conservés après rechargement. |
| [Volées et passages](CLIMAT.md) | Faune résidente | Suivre un oiseau et conserver le choix de voie | Jeu autonome, photographie après 91 pas. Arc de rosée à 621, fin du gué à 801, rechargement et musée. Tests du moteur sur sept volées et quatorze voies dans les deux ordres. |
| [Montures](FORGE.md) | Deux changements par animal | Trois transformations visibles | Douze formes examinées dans les exports PNG. Les changements à 900, 3 200 et 6 400 pas en selle conservent le personnage habillé. |
| [Éclaireurs](ECLAIREURS.md) | Compagnons présents sur le sentier | Une mission autonome pendant la marche, avec retour et rappel | Douze pistes. Dans le moteur, 2 000 cycles aléatoires de sauvegarde avec 424 retours et 44 rappels. Parcours de retour dans Chromium à 320 et 390 px. |
| [Musée](OREANE.md) | Encyclopédie, journal et album séparés | Réunir les pièces gagnées et garder les vitrines | 83 entrées réparties dans quatre salles. Remplacement d’une vitrine dans Chromium, tests de retrait, de relecture et de rejet des pièces encore fermées. |
| [Calendrier](OREANE.md) | Objectif de 5 000 pas fixe | Pouvoir le régler sans modifier les jours passés | Objectif de 100 atteint à 101 pas simulés dans le navigateur. Tests du 29 février, de l’import tardif, du recul de date et de 420 journées successives. Export local limité à 400 jours, transmission au coffre limitée à sept dates. |
| [Retour haptique](MOBILE.md) | Aucun | Signaler les découvertes sans vibrer à chaque pas | Interfaces simulées de navigateur, iOS et Android. Un signal à l’essai, un au seuil de 90, un à l’objectif de 100. Vérification du comportement sans API de vibration. |
| [Oréane](OREANE.md) | Sept régions accessibles par le cumul des pas | Une destination facultative ouverte par la restauration des sept habitats | Dans le moteur, huit parcours terminés de 2 800 à 3 400 pas. Dans le fichier autonome, trois détours, mauvais ordre puis réussite à 3 400, rechargement, retour au sentier et carte PNG. Une seule récompense. |
| Campagne | Sept traces et seconde traversée | Conserver les deux parcours | Serveur web après mise hors ligne, sept traces en 32 000 pas. Fichier autonome, sept détours sur la seconde traversée et dix pas après le dernier fil, soit 46 010 pas simulés et fin secrète conservée. |

Le scénario avancé ouvre chaque monde par les pas, résout les rencontres, observe trois animaux par région et protège les habitats. La vidéo de jeu reprend plusieurs sauvegardes ainsi préparées pour passer d’une activité à l’autre.

## Défilement

Même sonde sur le fichier autonome avant et après intégration. Vallée d’Élyra à 390 × 844, vitesse ×1. Trois intervalles de deux secondes. On compte les écritures de `data-camera`, y compris les valeurs répétées, les redessins du ciel et le 95e centile du temps entre deux appels de la sonde `requestAnimationFrame`.

| Version | Écritures de la caméra | Redessins du ciel | Délai p95 en ms |
| --- | --- | --- | --- |
| Référence | 125 / 126 / 125 | 41 / 40 / 40 | 16,7 / 16,8 / 16,8 |
| Avec les volées | 126 / 126 / 125 | 40 / 41 / 40 | 16,7 / 16,7 / 16,8 |
| Économie de batterie | 32 / 34 / 33 | 0 / 0 / 0 | 16,8 / 16,8 / 16,7 |

À l’arrêt dans la vallée, les volées portent le nombre d’animations actives de deux à neuf. Le mode économie en laisse zéro. Sur la mer suspendue à 1 280 × 800 en vitesse ×10, la caméra a avancé sur 172 échantillons sans inversion, avec un raccord du sol en 3,37 s. Sa position reste fixe après stabilisation en pause. Les quatre plans, les commandes visibles et l’absence de débordement horizontal ont été vérifiés à 320 × 568, 360 × 640, 390 × 844, 768 × 1 024, 844 × 390 et 1 280 × 800.

## Périmètre et limites

- Chant et coopération dans `app/titans.ts`, `app/TitansPanel.tsx`, `app/titanClient.ts` et `app/api/elyra/titans.ts`. Migrations dans `app/climate.ts`, `app/ClimatePanel.tsx` et `app/ClimateArt.tsx`. Éclaireurs et montures dans `app/scouts.ts`, `app/Adventure.tsx`, `app/forge.ts` et `app/WorkshopPanel.tsx`.
- Calendrier, musée, retours haptiques et mer suspendue dans `app/activity.ts`, `app/museum.ts`, `app/haptics.ts`, `app/oreane.ts`, `app/SeaLayers.tsx` et `app/seaArt.ts`. Branchements dans le moteur, les dialogues, le voyage, les sauvegardes et les projets natifs.
- `npm test` a validé 126 tests du moteur et de l’API, huit ressources visuelles, la compilation Next et deux tests du serveur. Lint, génération HTML et préparation des projets mobiles ont abouti. L’audit npm des dépendances de production n’a relevé aucune vulnérabilité connue.
- Le serveur local emploie le stockage Node persistant. Redis distant, montée en charge, GPS, ressenti des vibrations, autonomie et capteurs sur téléphone réel restent à contrôler. Les projets natifs ne sont pas signés. Les parcours pilotés ne mesurent pas la découverte spontanée par de nouveaux joueurs.
- Références de conception utilisées — Level Design Master `027a64122f07f68fec7fc7a672990c8b4e0202de` et GameFactory-3A `b185ac5bc627fb5ebd0d4588a3d39b9c056bd8c5`.
