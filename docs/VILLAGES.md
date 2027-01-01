# Les sept villages

Dans **Aventures → Villages**, les flèches permettent de parcourir les places sans changer de monde actif. Chaque village devient accessible au même seuil que son monde. Le refuge et ses constructions restent indépendants des livraisons.

| Village | Monde | Habitants |
| --- | --- | --- |
| Les Saules | Vallée d’Élyra | Lina et Éloi |
| Gué d’Auréal | Royaumes de la Couronne | Ronan et Ysée |
| Bloc Azur | Néo-Arcadia | Aya et Sol |
| La Veillée | Noctis Hollow | Edme et Nell |
| Station Pollen | Hélios-9 | Tess et Néo |
| Le Balcon de jade | Xibalba Verte | Maïa et Téo |
| L’Archipel clair | Ætheria | Ilia et Noé |

## Passer une journée au village

Le jour commence à 8 h après l’aube de 5 h. Le crépuscule arrive à 18 h et la nuit à 21 h. L’heure de l’appareil détermine les occupations, même si la lumière de **Voyage** est figée. Touchez un personnage ou son nom pour lui parler. **La journée au village** permet de consulter son emploi du temps complet. Tous les services restent accessibles la nuit.

Chaque place a deux maisons et deux habitants qui se rapprochent le jour pour leurs activités et rentrent le soir. Ils circulent sur deux parties distinctes de la rue. Les panneaux de dialogue restent fixes pour pouvoir les sélectionner sans viser une cible mobile. La réduction des animations arrête les déplacements et la fumée.

## Livrer un colis

1. Prenez le colis du jour. L’expéditeur change à minuit, heure locale.
2. Rejoignez le sentier de ce monde. Selon la date et le village, effectuez 100, 150 ou 200 pas supplémentaires en marche ou en découverte. Les pas de la journée déjà comptés avant la prise en charge restent acquis à la campagne. Les pas d’un autre monde et les rattrapages de la veille ne font pas avancer le colis.
3. Revenez au village avant minuit et remettez le colis. Le destinataire vous remercie et offre 8 feuilles et 1 étincelle. Chaque village propose une seule livraison par journée. Les colis inachevés expirent sans pénalité.
4. Les deux premiers services ajoutent des fleurs. Le troisième accroche définitivement des fanions. Les livraisons suivantes restent récompensées, même sans autre décoration à débloquer.

## Vérification

`node_modules/.bin/tsx --test tests/hamlets.test.ts` vérifie les sept circuits, les deux interlocuteurs, les mauvais mondes, les changements de jour, les sauvegardes et les récompenses uniques. Dans Chromium, un essai du panneau avec la marche simulée a fait passer les ressources de 12 à 68 feuilles après sept livraisons. Sur un écran de 320 pixels, les sept villages tiennent dans les 294 pixels intérieurs de la fenêtre sans défilement horizontal. La page défile verticalement pour les écrans courts et la consultation des horaires.

Guide utilisé pour le placement des deux habitants et la vérification des routines, Level Design Master `027a641`.
