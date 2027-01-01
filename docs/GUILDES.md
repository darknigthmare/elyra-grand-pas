# Guildes et raids

Une guilde rassemble jusqu’à douze voyageurs autour d’un refuge commun. Elle reste en place après chaque victoire. On peut participer en même temps à une expédition et à une guilde. La campagne et ses fins restent accessibles en solo.

## Créer une guilde

Dans **Aventures → Guilde**, indiquez un pseudo et un nom de guilde. Choisissez **Marche** pour partager vos prochains pas détectés, ou **Découverte** pour accepter aussi les pas simulés. Le mode s’applique à tous les membres. Les compteurs de la guilde démarrent à zéro à l’inscription. Un import de sauvegarde ne crédite aucun pas de guilde.

Ouvrez **Inviter des amis**. Sur la même version web hébergée, vos amis choisissent **Rejoindre** et saisissent le code à 24 caractères et leur propre pseudo. Les tirets et espaces sont facultatifs. Toute personne possédant le code peut rejoindre la guilde tant qu’une place est libre. Gardez cette invitation dans votre cercle de jeu. Aucun membre n’a besoin de votre clé privée de sauvegarde.

La liste **Membres** distingue les pas détectés, les pas simulés en mode Découverte et les dégâts cumulés. La couronne signale la personne qui peut dissoudre la guilde.

## Bâtir au retour d’une marche

Chaque centaine de pas de la guilde ajoute une bûche. Une victoire en rapporte six. Le bois est partagé, chaque membre peut le dépenser au refuge de guilde.

| Construction | Niveaux | Prix successifs en bois | Effet de chaque amélioration |
| --- | --- | --- | --- |
| Grand foyer | 1 à 7 | 6, 12, 18, 24, 30, 36 | +2 dégâts de base par coup |
| Observatoire | 0 à 3 | 8, 16, 24 | +6 dégâts de duo |

Les améliorations apparaissent dans le paysage commun. Les sept premières victoires allument chacune une pierre. Le compteur de trophées enregistre aussi les suivantes. Les ressources et niveaux de votre refuge personnel restent indépendants.

## Affronter les trois colosses

À l’arrêt, ouvrez **Raids**. Tous les 200 pas personnels depuis votre arrivée dans la guilde, vous gagnez une charge. Une charge dépensée ne retire aucun pas à votre voyage. Les charges inutilisées restent disponibles pour le raid suivant. Vous pouvez jouer à tour de rôle sans être connectés en même temps.

| Technique | Charges | Dégâts de base | Effet |
| --- | ---: | ---: | --- |
| Frappe | 1 | 18 | Coup direct |
| Écho | 1 | 10 | Pose un sceau pour un autre membre |
| Percée | 2 | 34 | Traverse l’armure |

L’armure apparaît tous les trois coups. Elle divise les dégâts de base par deux, sauf pour Percée. Le premier coup d’un autre membre après un Écho consomme le sceau et ajoute 26 dégâts, augmentés par l’Observatoire. Un nouvel Écho peut ainsi déclencher un duo et préparer le suivant. L’armure laisse passer ce bonus. Les boutons affichent les dégâts prévus avant la limite des points de vie restants.

Aldor commence à 90 PV, Ourka à 155 PV et Vesper à 235 PV. Les membres peuvent déclencher le raid suivant après une victoire. À chaque nouveau cycle, les trois colosses gagnent chacun 45 PV. Le raid en cours n’a pas de limite de temps.

**Exemple vérifié** — Deux joueurs apportent chacun 650 pas. Au total, 1 300 pas produisent 13 bûches. Le Grand foyer de niveau 2 en coûte 6. Le premier joueur pose un Écho de 12 dégâts. Son allié déclenche 46 dégâts avec Frappe. Percée retire les 32 PV restants malgré l’armure. Après la victoire, la guilde possède un trophée et 13 bûches.

Sans guilde, essayez **S’entraîner avec Mousse**. Cet entraînement gratuit simule les charges et les coups de Mousse. Il fonctionne aussi dans le fichier autonome et les applications embarquées, sans gain, inscription ni partage de données.

## Sauvegarde et confidentialité

L’appartenance à la guilde est propre au navigateur. Les informations d’accès ne figurent ni dans le fichier JSON ni dans la sauvegarde cloud. La réinitialisation d’une aventure personnelle ne supprime pas l’appartenance. Quittez la guilde avant d’effacer les données du navigateur si vous souhaitez libérer votre place.

Dans **Mon accès et mes données**, **Quitter la guilde** retire votre pseudo et votre accès. Les dégâts et le bois déjà apportés restent acquis à la guilde. Le départ du chef transfère la responsabilité au membre suivant. Le départ de la dernière personne supprime la guilde. Le chef peut aussi **Dissoudre la guilde** après confirmation. **Oublier sur cet appareil** efface uniquement l’accès local et peut laisser une place occupée sur le serveur.

La synchronisation utilise le [serveur du jeu en ligne](EN_LIGNE.md). Elle envoie les contributions en attente toutes les vingt secondes pendant le jeu, à la reconnexion et lors des changements de visibilité. Le panneau de guilde s’actualise toutes les dix secondes lorsqu’il est visible. **Actualiser** force une lecture immédiate. Hors ligne, les contributions attendent dans le stockage local. Les attaques et constructions exigent une connexion. Si deux coups ciblent le même tour ou deux constructions le même niveau, le premier validé est retenu et le second joueur peut vérifier la situation avant de rejouer.

L’hébergeur conserve le nom de la guilde, les pseudos, les contributions cumulées, l’état du refuge et du raid, ainsi que les empreintes des accès. Les mesures brutes de capteur et les trajets ne transitent pas par ce service. Les compteurs viennent des navigateurs et reposent sur la confiance entre les membres. Les tests de concurrence, de progression et de permissions sont dans [tests/guild.test.ts](../tests/guild.test.ts).
