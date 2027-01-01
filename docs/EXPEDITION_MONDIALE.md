# L’expédition mondiale

Dans **Aventures → Expédition mondiale**, consultez le compteur commun aux voyageurs du même serveur web. Ouvrir cette page ne vous inscrit pas. Vous pouvez lire les récits débloqués sans partager vos pas.

## Participer à l’histoire du mois

Sélectionnez **Participer ce mois-ci**. Seuls les nouveaux pas de marche validés par le jeu compteront. Pour ajouter les pas de découverte, cochez **Inclure aussi mes pas simulés** avant de rejoindre le groupe. Le total mondial distingue la simulation. Les sauvegardes importées, les rechargements et les pas antérieurs à l’inscription ne rapportent rien. Chaque participation peut fournir au maximum 100 000 pas, toutes sources confondues.

Le compteur de participations augmente au premier pas accepté de chaque inscription. Il ne représente ni les joueurs actuellement connectés, ni le nombre de personnes physiques. Les étapes ouvrent quatre récits accessibles à tout le monde pendant le mois en cours. Les totaux continuent de refléter les contributions des participants inscrits après le dernier palier.

| Mois UTC | Expédition | 1er récit | 2e récit | 3e récit | Dénouement |
| --- | --- | ---: | ---: | ---: | ---: |
| Janvier, avril, juillet, octobre | Les feux du Grand Arbre | 200 000 | 500 000 | 1 000 000 | 2 000 000 |
| Février, mai, août, novembre | Le dernier tram du ciel | 300 000 | 750 000 | 1 500 000 | 3 000 000 |
| Mars, juin, septembre, décembre | Les ailes de l’aube | 500 000 | 1 250 000 | 2 500 000 | 5 000 000 |

Chaque cycle démarre le premier jour du mois à minuit UTC. Il faut à nouveau choisir de participer. Seuls les pas reçus avant la clôture entrent dans le résultat. Une contribution arrivée trop tard reste acquise à votre campagne personnelle.

## Fêtes des saisons

Ouvrez **Aventures → Fêtes des saisons** pour lire le relevé collectif et essayer les quatre décors. La participation volontaire à l’expédition du mois alimente aussi cette fête avec les mêmes pas. Le choix de partager les pas simulés reste facultatif. Vous pouvez encore rejoindre la fête si les quatre récits du mois sont terminés.

| Saison UTC | Fête | Marque finale du sentier |
| --- | --- | --- |
| Décembre à février | La couronne polaire | Voile d’aurore |
| Mars à mai | Le grand envol | Jardin céleste |
| Juin à août | Les soleils nomades | Chemin des astres |
| Septembre à novembre | Le bal des lanternes | Cortège de feu |

| Palier | Pas collectifs sur la saison | Participations sur la saison | Mes pas confirmés sur l’inscription en cours |
| --- | ---: | ---: | ---: |
| 1 | 600 | 1 | 90 |
| 2 | 3 600 | 2 | 450 |
| 3 | 18 000 | 3 | 1 200 |

Une même personne peut avoir plusieurs inscriptions au fil des mois. Les trois seuils de la ligne doivent être atteints. Sélectionnez **Illuminer le ciel** avant le départ ou le changement de mois pour conserver le meilleur palier acquis dans votre partie. **Ma collection permanente** vous permet de changer de décor ou de le masquer toute l’année, y compris hors connexion. Le choix et les paliers font partie des sauvegardes. Une partie réinitialisée ou remplacée par une ancienne sauvegarde perd les paliers absents de celle-ci.

Le relevé `worldFestival` additionne les participations et les pas de marche et de simulation des mois de la saison. Seuls ces trois totaux anonymes passent d’un mois à l’autre. Ils repartent de zéro au début de la saison suivante. La part individuelle se limite aux pas confirmés sur l’inscription en cours. Elle repart de zéro à chaque inscription. Une lecture publique ne révèle aucune part individuelle.

## Partage et retrait

L’expédition mondiale utilise un identifiant aléatoire distinct de la guilde, des expéditions privées et du coffre en ligne. L’identifiant reste dans le stockage local du navigateur et ne figure ni dans les exports JSON ni dans le coffre. Le serveur conserve son empreinte, le choix de partager la simulation et les compteurs cumulés de la participation. Le jeu ne transmet à cette fonction ni nom, ni position, ni historique de sauvegarde, ni mesure brute de l’accéléromètre.

Les pas en attente sont transmis toutes les vingt secondes pendant le jeu, lors des changements de visibilité et à la reconnexion. La page mondiale actualise son relevé toutes les trente secondes si elle est visible. **Actualiser** force une lecture. Les envois répétés ne doublent pas les contributions.

Utilisez **Quitter l’expédition mondiale** puis **Confirmer mon départ** pour arrêter le partage et supprimer votre accès. Les pas envoyés restent dans la somme anonyme. Les récits déjà ouverts le restent. Hors connexion, la collecte s’arrête immédiatement et la suppression est retentée au retour du réseau. Attendez la confirmation avant d’effacer les données du navigateur. Les anciens accès expirent au changement de mois. Le premier relevé du nouveau mois remplace le registre précédent.

## Exécution et vérifications

La fonction utilise le [stockage persistant de l’API du jeu](EN_LIGNE.md). Elle requiert la version web hébergée. Le fichier autonome et les applications embarquées permettent de découvrir la mission du mois en local. Ils n’affichent aucun total inventé.

La limite technique du registre est de 8 192 inscriptions simultanées par serveur pour borner le document échangé avec Redis. Cette limite ne constitue pas un résultat de test de charge. Le jeu accepte les compteurs déclarés par le navigateur et ne certifie pas l’activité physique. Évitez les prix de valeur sur cette base.

Lancez `node_modules/.bin/tsx --test tests/worldwide.test.ts tests/solstice.test.ts tests/online.test.ts tests/guild.test.ts`. Ces tests vérifient notamment les envois simultanés, les répétitions, le départ, les seuils et la clôture UTC. Une simulation locale de vingt contributions maximales franchit les deux millions de pas. Un essai avec deux contextes Chromium indépendants et l’API locale a cumulé 1 500 pas de marche et 1 500 pas simulés après une reconnexion, puis validé un retrait hors ligne sans déduire les totaux.
