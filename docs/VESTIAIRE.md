# Le vestiaire d’Auréal

Dans **Aventures → Vestiaire**, composez la tenue du voyageur. Les quatre catégories sont indépendantes. Les teintes et coiffes se combinent entre elles, pour 108 tenues accessibles dès le départ et 1 296 à collection complète.

1. Choisissez **Veste**, **Foulard**, **Cheveux** ou **Coiffe**. L’essayage montre la tenue sur votre personnage. La loupe alterne entre silhouette et portrait. Le personnage reste immobile lorsque les animations sont réduites.
2. Essayez librement chaque pièce, y compris les pièces verrouillées. Le cadenas indique le seuil total à atteindre. Le texte en dessous affiche les pas qui manquent pour porter l’ensemble.
3. Choisissez **Appliquer la tenue** pour la conserver ou **Annuler l’essayage** pour retrouver la sélection enregistrée. Fermer le vestiaire abandonne aussi les essais.
4. Pour revenir au personnage de départ, choisissez **Origine**, puis **Appliquer la tenue**.

| Catégorie | Au premier pas | Déblocages en pas cumulés |
| --- | --- | --- |
| Veste | Sous-bois, Azuré, Grenat | Miel à 750, Orchidée à 6 000, Givre à 14 400 |
| Foulard | Coquelicot, Citron, Jade | Aurore à 1 500, Ionique à 9 600, Comète à 19 600 |
| Cheveux | Châtain, Jais, Cuivre, Blé, Argent, Lavande | Les six teintes sont toujours accessibles. |
| Coiffe | Tête nue, Bandeau | Béret à 300, Sylvestre à 2 400, Visière à 10 200, Astre à 25 600 |

La progression repose sur le total de la partie, y compris les pas de découverte et les pas du téléphone déjà comptabilisés. L’essayage et la tenue ne coûtent rien. Une coiffe masque le diadème de l’arsenal sans changer ses bonus. Choisir **Tête nue** l’affiche à nouveau.

La tenue accompagne le voyageur à pied, en selle et sur sa carte postale. La sauvegarde enregistre quatre choix, sans stocker d’images ni envoyer de portrait. Toute ancienne sauvegarde conserve les couleurs d’origine et récupère les déblocages correspondant à ses pas.

## Vérification

Lancer `node_modules/.bin/tsx --test tests/wardrobe.test.ts` pour contrôler les seuils, la compatibilité des anciennes parties et la restauration des choix. Pour vérifier le rendu, essayer le béret à 300 pas, chevaucher Fougère à 600 pas et télécharger une carte dans **Voyage**. Vérifier la coiffe dans le PNG et le maintien de la tenue après rechargement.
