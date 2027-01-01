# Recette de la traversée

## Une impulsion, une distance

L’objectif est de percevoir chaque pas accepté, de garder les éléments éloignés plus lents que le sol et de ne jamais voir une tuile revenir en arrière ou changer d’image devant le marcheur.

Mesure dans Chromium à 1 080 × 760, en mode découverte, Vallée d’Élyra. Mettre en pause au premier pas, attendre la stabilisation, puis appuyer une fois sur la flèche droite. Après 600 ms, comparer le bord gauche du même élément de décor avant et après les dix pas. Les valeurs sont arrondies au pixel. Le témoin est le jeu au commit `9965452`.

| Plan | Avant, en pixels vers la gauche | Après, en pixels vers la gauche |
| --- | ---: | ---: |
| Éléments intermédiaires | 90 | 40 |
| Sol | 85 | 85 |
| Premier plan | 93 | 113 |

La nouvelle caméra de `app/routeCamera.ts` suit les pas cumulés dans le monde. `app/Scenery.tsx` synchronise les transformations avec une seule horloge. Les positions des plans, en largeurs d’écran, varient à 0,065, 0,46, 1 et 1,32 fois la distance. Le groupe de trois tuiles pour chaque plan mobile se renouvelle hors champ. Le panorama de fond se raccorde par recouvrement. Le compteur de la quête et la position du voyageur peuvent atteindre leur limite sans figer la scène. Les changements de monde, gros imports, sauts d’étape et animations réduites évitent de traverser plusieurs écrans en accéléré.

- `tests/travel.test.ts` couvre les vitesses relatives, la continuité sur 8 000 positions par plan et l’interpolation à plusieurs fréquences. Une partie avancée au-delà du dernier repère ne perd aucun déplacement.
- Essai de chaque monde à environ 47 % du trajet, en alternant 1 280 × 800 et 390 × 844. En vitesse ×10, sur deux secondes par monde, aucune inversion de la position de caméra. Une fois la pause stabilisée, elle ne dérive plus.
- Sur Ætheria, après l’arrivée, dix pas déplacent encore la caméra de 0,02969 largeur d’écran. À Néo-Arcadia, après avoir noué un fil, dix pas la déplacent de 0,04524 largeur d’écran sans changer la récompense.
- Les mesures décrivent la version testée sur Chromium dans le Cloud. Les temps CPU et GPU sur téléphone, la consommation de batterie et la fréquence d’affichage sur appareil physique restent à mesurer.

## Progression, écrans et sauvegardes

| Essai | Résultat observé |
| --- | --- |
| Campagne hors connexion | Sept traces en 32 000 pas, 14 rencontres conservées, première fin accessible. |
| Seconde traversée | Chemins directs en 11 200 pas et détours en 14 000 pas vérifiés dans le moteur. Dans le fichier autonome, sept détours puis dénouement secret conservé après rechargement. Un second essai ajoute dix pas sur un fil déjà noué. |
| Exploration | Accès et connexité des sept îles et des trois étages sur 52 semaines. Une île et les trois coffres terminés dans le navigateur, puis rechargement. |
| Atelier | Ancienne sauvegarde V2 avec duel en cours relue. Consommation des recettes, talents et évolutions contrôlés. Fougère gagne dix pas de lien et reste équipée après export PNG et rechargement. |
| Guilde et raid | Deux contextes de navigation, 2 000 pas chacun, enchaînement en duo, victoire sur Aldor et trophée. Essai sur serveur Node local avec stockage persistant. Entraînement solo accessible sans serveur. |
| Expédition et sauvegarde partagée | Deux appareils simulés, écriture concurrente refusée, dernière version restaurée. Objectif commun atteint sans doublon après reconnexion. |
| Capteurs | Refus puis autorisation simulés, pause, compteurs distincts, JSON invalide refusé et restauration réussie. Passerelles iOS et Android simulées, rattrapage et révocation vérifiés. |
| Cinématiques et narration | Appels en français vérifiés avec une synthèse simulée. La pause pendant une phrase de plus de 5,25 s conserve le plan. Le débordement interne de 35 × 51 px observé après une avance rapide sur mobile est revenu à zéro. |
| Météo | Aucune demande avant consentement. Coordonnées arrondies, neige, panne simulée du service et retour au climat du monde vérifiés. Le service distant a répondu HTTP 403 depuis cet environnement. |

## Reproduire les contrôles

Avec Node 24, exécuter `npm ci`, `npm run lint`, `npm test`, `npm run build:sites`, `npm run build:portable` et `node native/prepare.mjs`. La suite automatisée inclut 87 tests du moteur et de l’API, le contrôle de huit ressources visuelles, la compilation Next.js et deux tests du serveur. L’audit des dépendances de production n’a signalé aucune vulnérabilité connue lors de la recette.

Les essais de navigation ci-dessus sont complémentaires. Pour les répéter, utiliser le serveur de production local avec un répertoire `ELYRA_DATA_DIR` dédié aux essais. Consulter les guides des [îles](EXPLORATION.md), de [l’atelier](FORGE.md), des [guildes](GUILDES.md) et du [stockage](EN_LIGNE.md). Les voix audibles dépendent du système. La compilation et la signature des applications natives ainsi que les connexions aux services de santé physiques restent à valider sur appareil.

Références de conception utilisées pour cette édition, [Level Design Master](https://github.com/darknigthmare/Skills-LevelDesignMaster/tree/027a64122f07f68fec7fc7a672990c8b4e0202de) et [GameFactory-3A](https://github.com/OpenDCAI/GameFactory-3A/tree/b185ac5bc627fb5ebd0d4588a3d39b9c056bd8c5). Les guides ne sont pas chargés par le jeu.
