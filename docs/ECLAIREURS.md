# Les éclaireurs du Grand Arbre

Dans **Aventures → Éclaireurs**, sélectionnez un compagnon puis une piste. La carte montre la destination, les pas requis et le butin. Appuyez sur **Envoyer** avant de reprendre votre marche. Une seule expédition peut se dérouler à la fois.

## Choisir une piste

| Éclaireur | 180 pas | 520 pas | 1 080 pas |
| --- | --- | --- | --- |
| Mousse | La souche creuse | Les ruches hautes | Le verger du roi |
| Lume | Le coude de la rivière | Les douves de cuivre | Les canaux sans lune |
| Pico | La passerelle zéro | L’horloge arrêtée | Les toits de Kepler |
| Nova | Le quai des comètes | La volière de jade | Les sept horizons |
| Premier retour | 5 feuilles, 1 étincelle | 8 feuilles, 2 étincelles | 12 feuilles, 4 étincelles |
| Autres retours | 1 feuille | 3 feuilles, 1 étincelle | 8 feuilles, 2 étincelles |

La piste devient disponible quand vous avez rencontré l’allié et ouvert sa destination. Mousse est là dès le départ. Après sa rencontre, Lume explore à pied ou en barque selon votre réponse. Si vous lui aviez offert une feuille, ses missions ne débloquent ni la marche en duo ni son assistance en duel. Pico arrive à 6 000 pas et Nova à 20 000.

## Revenir avec un souvenir

- Vous pouvez marcher à pied ou en [selle](FORGE.md), dans le monde de votre choix. Le jeu compte les pas nouvellement crédités après l’envoi, y compris les pas de découverte et les lots de pas santé validés par le moteur. La durée réelle ne modifie aucun résultat. Changer de jour ou de monde et fermer le jeu conservent la mission.
- L’éclaireur quitte temporairement votre équipe. Vous pouvez choisir un autre allié. Seul le personnage qui reste à vos côtés renforce son lien avec vous. À mi-chemin, consultez la piste pour lire le premier indice.
- Un rappel anticipé doit être confirmé. Il interrompt cette mission sans retirer de pas ni attribuer de récompense. Vous pouvez recommencer aussitôt.
- À l’arrivée, ouvrez le rapport et recevez le butin une seule fois. La première réussite sur chaque piste ajoute son souvenir et le récit du compagnon au musée. Vous pouvez exposer l’objet et repartir pour d’autres ressources. Les pas effectués après l’arrivée restent acquis à votre campagne. La mission suivante commence à votre prochain envoi.
- L’allié initial reprend sa place au retour si elle est libre et si aucun duel n’est en cours. Les départs attendent la fin du duel. Un équipier choisi en son absence reste en place.

Pour les douze souvenirs, les missions représentent 7 120 pas cumulés à répartir pendant le voyage. À la première découverte des douze objets, vous aurez reçu 100 feuilles et 28 étincelles. Les expéditions fonctionnent hors ligne et sont facultatives pour ouvrir la Porte.

## Vérification

`node_modules/.bin/tsx --test tests/scouts.test.ts tests/forge.test.ts tests/rpg.test.ts` couvre les deux choix de Lume, les douze objets, le rappel, les doublons, les changements de jour ou de monde, les retours pendant un duel, les montures, le musée et les sauvegardes.
