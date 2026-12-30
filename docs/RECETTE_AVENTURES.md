# Recette des aventures

Les résultats ci-dessous concernent cette édition et ses données de test. Vérifier la régression depuis une partie neuve et depuis une sauvegarde V2 antérieure. Les commandes `npm run lint` et `npm test` contrôlent le code, le moteur, les ressources et les réponses HTTP de Next.js. Les parcours en navigateur complètent ces tests.

## Contrats de progression

Avant cette édition, le voyage pouvait s’achever en 32 000 pas, avec 14 rencontres et 7 traces. L’objectif reste de pouvoir choisir chaque fin sans acheter de bâtiment, résoudre une énigme, gagner un combat ni se connecter.

| Parcours | Résultat observé |
| --- | --- |
| Application web mise en cache puis rechargée hors ligne, donner son nom à Lume | 32 000 pas simulés, 14 rencontres, fin du sentier, relecture après rechargement |
| Fichier autonome sans réseau, offrir une feuille à Lume | 32 000 pas simulés, 14 rencontres, fin du refuge, relecture après rechargement |
| Mousse depuis le départ, équipe sans équipement au premier combat | Troisième forme à 2 400 pas, Cerf vaincu en 3 tours, arme, armure et parure conservées après rechargement |
| Cinématique de la Couronne | En pause, le bouton Suite affiche le portrait et le texte du plan suivant |
| Fjord de verre | Les deux récits sont lisibles à 621 pas. Le tracé réussi à partir de 1 500 pas déclenche l’aurore et la récompense unique |
| Potager et Milo | Achat de 6 feuilles, première récolte de 3 feuilles, seconde récolte bloquée après rechargement |

Les [simulations des sept duels](GARDIENS.md) donnent les tours de victoire et les points de vie restants. Les [tests de progression](../tests/expansion.test.ts) vérifient les quatre énigmes, les périodes à cheval sur deux années, l’année bissextile et la conservation des gains.

## Deux appareils

Test exécuté dans deux contextes Chromium indépendants sur le même serveur Next.js, avec stockage local persistant côté serveur. Les largeurs simulées sont de 390 et 360 pixels.

1. Créer une sauvegarde avec le premier navigateur. Restaurer les 41 pas dans le second à l’aide de la clé privée.
2. Avancer de 50 pas sur le premier puis envoyer sa partie. L’envoi depuis le second avec la révision périmée renvoie HTTP 409. Après comparaison, le second récupère les 91 pas. Supprimer la sauvegarde de test et déconnecter le second.
3. Créer une expédition Découverte, inviter le second et vérifier que le groupe démarre à zéro. Chaque joueur poursuit son chemin vers la rencontre à 2 000 pas.
4. Actualiser plusieurs fois et recharger. Les contributions de 1 909 pas chacune donnent toujours un total de 3 818. Quitter avec le second membre, dissoudre avec le premier.

La version Redis est testée avec un service simulé. Une base réelle et un déploiement public restent à vérifier séparément. Voir [la configuration serveur](EN_LIGNE.md).

## Téléphones

Le jeu web et le fichier embarqué ont été testés dans Chromium avec les deux interfaces de santé simulées, puis sans interface native. Les essais couvrent les retours de lecture retardés, les corrections à la baisse, les lectures simultanées avec le capteur web, le changement de date, la révocation et les exports JSON et PNG.

Les deux activités Android ont passé une compilation Kotlin 2.1.21 ciblant la JVM 17 avec Health Connect 1.1.0, WebKit 1.13.0 et les classes Android de Robolectric. Cette vérification exclut l’assemblage Gradle, la signature et l’exécution sur appareil. La compilation iOS et les essais physiques des deux plateformes restent à réaliser selon le [guide mobile](MOBILE.md).
