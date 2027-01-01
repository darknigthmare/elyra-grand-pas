# Le Chant des titans

Dans **Aventures → Chant des titans**, vos pas ouvrent les arènes. Quand vous êtes à l’arrêt, choisissez une compétence par tour pour apaiser le géant. Cette aventure facultative laisse les sept traces et les deux fins accessibles dans les mêmes conditions.

## Retrouver les trois titans

Il faut à la fois atteindre le total indiqué et apaiser le titan précédent. Les pas ne sont jamais dépensés. En solo, la marche et la découverte déjà comptabilisées dans votre partie sont prises en compte. Un cercle remplit sa propre réserve à partir de l’inscription de chaque membre.

| Titan | Solo | Cercle | Peur à calmer | Tours disponibles | Trophée |
| --- | ---: | ---: | ---: | ---: | --- |
| Orme-Lune | 500 pas | 1 000 pas | 116 | 7 | Graine de lune |
| Syrme | 1 300 pas | 2 600 pas | 165 | 8 | Plume de verre |
| Azuréon | 2 400 pas | 4 800 pas | 222 | 9 | Cœur de comète |

En solo, chaque première victoire donne 24 feuilles et 3 étincelles. Exposez le trophée au musée. Ouvrez **Trophées** pour rejouer un duel terminé. Les essais suivants ne rapportent aucune ressource. Les trophées collectifs restent dans le cercle, à part de votre collection personnelle.

## Choisir une compétence

Vous commencez avec 70 de souffle et zéro note. Vous pouvez accumuler trois notes. Chaque point de calme retire un point de peur. Les boutons affichent le résultat prévu en tenant compte de la riposte annoncée, de la réserve de notes et des synergies. La riposte qui suivra est visible dès le tour actuel. **Règles et enchaînements** donne la séquence complète de l’adversaire.

| Compétence | Notes | Effet |
| --- | ---: | --- |
| Appel | +1 | 20 de calme, ou 34 juste après Abri |
| Abri | +1 | 7 de calme et annulation de la riposte |
| Percée | −1 | 30 de calme, ou 48 contre une armure |
| Harmonie | −2 | 48 de calme, ou 70 juste après Percée |

Une rafale coûte 12 de souffle, un séisme 34, une armure 8 et une accalmie 0. L’armure divise par deux le calme produit, arrondi à l’entier inférieur, sauf pour Percée. Le bonus de relais s’ajoute après cette réduction. Ramener la peur à zéro interrompt la riposte.

La partie reste ouverte tant qu’il reste du souffle et des tours. Si l’un des deux manque, choisissez **Réessayer**. Le titan retrouve sa peur initiale, vous récupérez les 70 points de souffle et le compteur de notes revient à zéro. Aucune attente supplémentaire. En solo, la sauvegarde conserve les coups joués et permet de reprendre exactement au même tour.

## Jouer à plusieurs sur le web

1. Dans **Cercle → Créer**, saisissez un pseudo. Par défaut, le cercle ne partage que les pas de marche. Pour une session de découverte, cochez **Inclure aussi les pas simulés**. Ce choix vaut pour tout le groupe.
2. Envoyez le code aux joueurs de votre choix. Le cercle accepte six personnes. Dans **Rejoindre**, chaque joueur confirme la même règle de marche. Chacun conserve un accès privé dans son navigateur.
3. Fermez le panneau et marchez. Chacun ouvre ensuite le cercle pour transmettre ses nouveaux pas, dans la limite de 4 800 par participant. Un import ou une restauration ne renvoie aucun ancien pas. Les pas enregistrés hors ligne restent en attente sur l’appareil.
4. Après un premier pas transmis, chaque membre peut jouer à son tour dès que le seuil collectif est atteint. Vous partagez la peur du titan, le souffle et la réserve de notes. Si la compétence est jouée par un autre membre que la précédente, le relais ajoute 8 de calme. Vous pouvez aussi terminer le duel pendant que les autres sont absents.
5. Le cercle s’actualise toutes les cinq secondes quand le panneau est visible, ainsi qu’au retour de la connexion. **Actualiser** force une lecture. Si deux membres jouent sur le même état, un seul coup est accepté. Le second membre voit la nouvelle situation avant de choisir de nouveau.
6. Pour couper le partage, reconnectez-vous et choisissez **Membres et invitation → Quitter le cercle**, puis confirmez. Les pas déjà transmis restent communs et votre pseudo est retiré. Le dernier départ supprime le cercle du serveur.

Le serveur conserve les pseudos, les compteurs par source, la progression commune et une empreinte par accès. Le code d’invitation est réservé à votre groupe. Les clés des joueurs ne figurent ni dans les réponses publiques du cercle ni dans les exports de partie. La participation est propre au navigateur et indépendante de la partie locale. Les compteurs transmis par le navigateur ne certifient pas l’activité physique.

Le jeu autonome et les applications embarquées permettent les trois duels en solo. La coopération demande un [serveur web avec stockage persistant](EN_LIGNE.md). Le mode économie et les animations réduites désactivent les mouvements et effets de compétence.

## Contrôles de progression

Les tests de `tests/titans.test.ts` explorent toutes les suites légales de compétences, d’abord avec une seule voix puis en alternant deux voix. Pour les trois titans dans l’ordre, les victoires les plus courtes prennent 4, 6 et 8 tours en solo, puis 4, 5 et 6 tours à deux. Ces minima concernent les tours de combat, indépendamment de la marche.

En essai sur Chromium avec le panneau du jeu et l’API Node locale, six Appels successifs ont épuisé le souffle contre Orme-Lune. À réserve de pas identique, la reprise avec Abri, Appel, Percée et Percée a réussi en quatre tours. Les trois trophées ont été obtenus en solo. Dans deux contextes de navigation, 800 puis 200 pas de test ont ouvert le premier combat de groupe. En alternant les joueurs, trois Appels puis une Harmonie ont apaisé Orme-Lune. Les 100 pas ajoutés hors connexion ont porté le total à 1 100 lors de la reconnexion. Rechargement puis retrait ont conservé la victoire de l’autre joueur. Les largeurs de 320, 390 et 1 210 pixels ont été testées sans débordement horizontal du dialogue. En pleine action, la réduction des animations de Chromium a arrêté le mouvement du titan, le glyphe et le chiffre animé. Ces contrôles ne mesurent ni les performances du stockage distant ni la détection sur appareil physique.
