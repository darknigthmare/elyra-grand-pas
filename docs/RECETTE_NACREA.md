# Recette de Nacréa

Version de départ `5592bc6`. Les vérifications utilisent le jeu construit et Chromium sous Linux. Les mesures de pas proviennent de la simulation du jeu ou des doubles de test des capteurs. Elles permettent de contrôler la progression, sans mesurer la précision d’un téléphone.

## Les dix activités

| Activité | Vérification | Résultat |
| --- | --- | --- |
| [Océan](PROFONDEURS.md) | Explorer les huit ports, changer de cap, revenir, réimporter | 13 liaisons, 64 combinaisons de bateau. Les 8 premières visites demandent au total 2 240 pas. Un retour ne consomme rien. |
| Donjon du jour | Générer les 366 cartes de 2028 et calculer un trajet complet sur chacune | 366 cartes distinctes et accessibles. Le coffre et le bonus de trajet idéal ne se cumulent pas avec les relectures. Parcours au clavier validé en 21 déplacements pour le 1er janvier 2027. |
| [Familiers](FOYER.md) | Faire éclore, nourrir, faire grandir puis sélectionner le compagnon de route | 7 œufs, développement sur 300 pas après la naissance et bonus de récolte. L’animal suit le joueur à pied et en selle. |
| Jardin botanique | Planter plusieurs espèces ensemble et rouvrir le jeu | Trois parcelles indépendantes, sept espèces et choix entre cueillir tôt ou attendre la pleine floraison. |
| Métiers | Terminer les quatre séries de missions, réessayer après une erreur | Pêche, alchimie, exploration et artisanat attribuent des objets utilisables dans les histoires. |
| [Équipement légendaire](LEGENDES.md) | Essayer, forger, ranger, combiner, marcher, exporter, recharger | 12 pièces. La première tenue complète se forge à 900 pas avec le pécule initial. Les tests vérifient la dépense unique et le cumul des récompenses en cas d’import groupé. |
| Amitiés | Parcourir les deux branches de chacun des quatorze récits | 28 dénouements couverts. Le cadeau requis dépend de la branche choisie. |
| [Fêtes des saisons](EXPEDITION_MONDIALE.md) | Activer le partage volontaire sur un serveur Next local, franchir le premier palier et recharger | Le décor obtenu reste actif. Quatre saisons à trois paliers. Les tests couvrent la rotation du registre, le retrait et les limites individuelles. |
| [Widget de marche](MOBILE.md) | Choisir le filtre et la prochaine découverte, simuler les deux interfaces natives | Relevé daté et facultatif. Aperçu intégré au jeu web. Les sources WidgetKit et AppWidget nécessitent encore un essai sur appareil. |
| Monde IX | Visiter quatre ports puis accorder les cristaux | Accès le plus court dès 540 pas cumulés. Six paliers jusqu’à 1 240 m, cinq énigmes et deux dénouements. |

## Rendu et lisibilité

- Le voyageur, ses coiffes, les tenues, les montures, les portraits, la faune, les compagnons, les gardiens, les titans et les géants de guilde utilisent des tracés SVG originaux. Les couches de paysage gardent leur style en pixel art. Aucun service d’images externe n’est nécessaire au rendu.
- Les articulations suivent le même point de contact au sol que le défilement. En mode réduit le héros reste immobile. Le mode économie limite aussi la fréquence de déplacement du décor.
- Les six coiffes ont été rendues sur six images RGBA de 160 × 320 pixels. Le contrôle automatique de la taille et de la transparence a réussi pour chacune. L’inspection visuelle couvre le chevauchement des équipements, le visage du cavalier et les exports PNG à pied et monté.
- Dans le fichier autonome hors connexion, ouverture des dix activités par la recherche sans accents et contrôle de la largeur du dialogue à 320 et 1 240 px. Les essais ciblés couvrent aussi 390 et 1 280 px.
- Sur Chromium simulant une fenêtre de 390 × 844 px, trois séquences de deux secondes donnent 124 à 126 mises à jour de caméra avant et après la refonte. Le 95ᵉ percentile de l’intervalle entre deux rappels d’animation reste à 16,8 ms après refonte. Le mode économie ramène les mises à jour de caméra à 33 ou 34 par séquence, avec zéro effacement du canevas météo. Ce relevé mesure le rythme des rappels du navigateur. Les performances GPU et l’autonomie sur mobile restent à mesurer.

## Contrôles de livraison

- `npm test` réussit avec 150 tests de logique et 2 tests du serveur de production. Les huit ressources visuelles historiques passent leur validation. ESLint, TypeScript, la construction Next et la construction Sites réussissent. Vinext signale un bloc client volumineux. L’audit npm des dépendances de production ne détecte aucune vulnérabilité connue.
- Le serveur local a servi le jeu puis rejoué la campagne hors ligne à partir du cache. Les sept traces sont présentes à 32 000 pas. Une autre traversée du fichier autonome conserve la fin secrète jusqu’à 46 010 pas avec la deuxième campagne. Deux navigateurs ont achevé un combat en cercle et retrouvé le résultat après reconnexion.
- `npm run build:portable` produit le fichier autonome. `node native/prepare.mjs` ajoute les ressources des deux projets. Les essais simulés couvrent les autorisations, les imports répétés et tardifs, la reprise, l’export JSON et PNG, le retrait du consentement et le repli web.
- La distribution mobile demande toujours les SDK, les identifiants de signature et le groupe d’applications iOS. Le service partagé a été éprouvé sur le serveur local. La configuration Redis de production, la charge publique et les essais sur appareils physiques restent à vérifier.
- Références de conception consultées — Level Design Master `027a64122f07f68fec7fc7a672990c8b4e0202de`, GameFactory-3A `b185ac5bc627fb5ebd0d4588a3d39b9c056bd8c5`, Create Game Assets `c6ca6c41c839b68319ffc08430b99ab768debc32`.
