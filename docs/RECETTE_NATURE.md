# Recette des villages et du carnet de terrain

## Parcours à reproduire

Dans une partie neuve, choisir Mousse et essayer une veste Azuré avec un bandeau. Appliquer la tenue puis prendre le colis du jour aux Saules. Revenir au sentier en mode découverte et marcher au moins 200 pas dans la Vallée. Ouvrir le carnet près de l'appareil photo, consigner le lièvre, puis chercher « lievre » dans l’encyclopédie. Remettre le colis au village.

Continuer jusqu’à 2 000 pas. Les trois animaux de la vallée restent disponibles après leurs seuils de 90, 450 et 1 200 pas. Consigner les deux autres espèces. Protéger le milieu une fois et étudier une fois. Le lieu devient un sanctuaire et la réserve, sans autre dépense ni gain, atteint 26 feuilles et 6 étincelles. Après rechargement, la tenue, les observations, les choix et la livraison sont conservés.

| Contrôle | Résultat dans la version testée |
| --- | --- |
| [Habitats et faune](NATURE.md) | 21 espèces et 21 imprévus accessibles dans sept mondes. Les 16 500 intervalles vérifiés restent entre 500 et 1 500 pas. Un rattrapage de 70 000 pas produit les mêmes imprévus que 100 lots de 700. |
| Compagnons | Les quatre compagnons indiquent une observation, conseillent une réponse, puis cherchent une piste disponible dans les régions ouvertes. Les règles fonctionnent hors ligne. |
| [Villages](VILLAGES.md) | Quatre phases locales et 14 habitants. La livraison progresse dans le bon monde, expire à minuit et ne se paie qu’une fois. Le troisième colis laisse un décor permanent. |
| [Vestiaire](VESTIAIRE.md) | 108 tenues au départ, 1 296 après 25 600 pas. Vérification du portrait, du voyage à pied, de la monture et des cartes postales avec 16 exports PNG. |
| Encyclopédie | 84 entrées réparties en trois sections. Recherche sans accent, accès aux recettes, indices sur les pages fermées et persistance après rechargement. |
| Sauvegardes | Les parties antérieures gardent leur progression. Les animaux déjà atteints sont observables. Les imprévus sont calculés à partir des nouveaux pas. Les gains indus et les livraisons incohérentes sont rejetés. |
| Hors connexion | Le jeu web installé par le navigateur atteint les sept traces en 32 000 pas simulés. Le fichier autonome conserve aussi la seconde traversée avec ses sept détours et dix pas après le dernier fil, soit 46 010 pas après rechargement. |
| Petit écran | Les commandes du sentier répondent à 320 × 568, 360 × 640, 390 × 844, 768 × 1 024, 844 × 390 et 1 280 × 800. |

## Caméra et économie de batterie

Le rapprochement se fait pendant les 120 derniers pas avant une rencontre. À 1 930 puis 1 991 pas pour une rencontre à 2 000, les grossissements relevés sont de 1,043 et 1,113. Le plafond est de 1,115. La réduction des animations, le réglage de caméra fixe et l’économie de batterie gardent le cadrage à 1. Les réglages survivent au rechargement. Le défilement continue au-delà du repère.

Mesures sur le fichier autonome dans Chromium sans interface, à 390 × 844 en vallée. Sur trois marches en découverte à vitesse ×1 d’environ deux secondes chacune, compter les effacements du canevas du ciel et les écritures de l’attribut `data-camera`, y compris les valeurs répétées. Relever en parallèle le 95e centile du délai entre deux rappels `requestAnimationFrame` de la sonde.

| Version | Redessins du ciel | Écritures de la caméra | Délai p95 en ms |
| --- | --- | --- | --- |
| Témoin `a994a0a` | 38 / 40 / 40 | 106 / 121 / 120 | 33,4 / 16,8 / 16,8 |
| Caméra dynamique | 40 / 40 / 39 | 125 / 126 / 118 | 16,8 / 16,7 / 16,8 |
| Économie de batterie | 0 / 0 / 0 | 33 / 34 / 33 | 16,8 / 16,7 / 16,7 |

Le mode économie réduit d’environ 73 % les écritures de la caméra par rapport au mode normal de cette version. À l’arrêt, le ciel passe de 40 redessins à zéro et les animations CSS actives de deux à zéro. L’autonomie, la température et le coût GPU restent à mesurer sur téléphone réel.

## [Expédition mondiale](EXPEDITION_MONDIALE.md)

Sur serveur Node local avec stockage persistant, deux navigateurs ont participé au même mois. Deux pas issus du capteur simulé et 70 pas de découverte explicitement partagés ont été comptés une seule fois. L’inscription ne reprend aucun pas antérieur. Recharger la page ne double pas le crédit. Après retrait, le total reste acquis et les nouveaux pas ne sont plus partagés.

Un registre de test isolé a atteint le dernier récit de janvier avec vingt participations synthétiques de 100 000 pas. La capacité en charge et le service Redis distant restent à vérifier. Sur Vercel, le compteur nécessite la [configuration de stockage partagé](EN_LIGNE.md). Le fichier HTML autonome permet de consulter la mission du mois en local.

## Vérifications techniques

- `npm run lint`, `npm test` (101 tests du moteur et de l’API, 8 ressources visuelles, compilation Next et 2 tests du serveur), `npm run build:sites`, `npm run build:portable` et `node native/prepare.mjs` ont abouti.
- Les interfaces iOS et Android de suivi des pas ont été simulées. La signature, l’installation et la mesure physique des pas restent à vérifier sur appareil.
- Guides consultés pour cette itération — GameFactory-3A `b185ac5bc627fb5ebd0d4588a3d39b9c056bd8c5`, Level Design Master `027a64122f07f68fec7fc7a672990c8b4e0202de`, Game AI et Performance Optimization `c6ca6c41c839b68319ffc08430b99ab768debc32`.
