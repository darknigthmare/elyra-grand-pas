# Élyra — Chroniques du Grand Pas

Au creux du Grand Arbre, quelqu’un frappe trois petits coups. Pour découvrir qui vous attend derrière la Porte de l’Aube, traversez sept mondes en pixel art et rapportez une trace de chacun au refuge. Vous pouvez jouer en marchant avec votre téléphone ou explorer toute la campagne en mode découverte.

[Jeu sur Vercel](https://elyra-grand-pas.vercel.app) · [Version ChatGPT Sites](https://elyra-grand-pas.darknigthmare.chatgpt.site) · [Bible du jeu](docs/BIBLE_JEU.md)

## Faire ses premiers pas

Dans **Voyage**, choisissez un mode. Les pas des deux modes comptent pour les quêtes et l’ouverture des mondes dans la même partie.

- **Commencer à marcher** utilise le capteur de mouvement du téléphone avec votre autorisation. Gardez le jeu au premier plan et l’écran allumé. Le capteur estime les pas. Le suivi se met en pause quand vous masquez la page.
- **Mode découverte** simule les pas. Touchez la vitesse pour accélérer ou utilisez l’avance rapide pour rejoindre la prochaine étape. La simulation s’arrête aux nouvelles rencontres et à l’arrivée. En pause, touchez le décor ou appuyez sur la flèche droite pour avancer de dix pas simulés, jusqu’à la prochaine étape.

Utilisez **Pause** et **Reprendre** pour interrompre ou relancer la marche. La croix permet de changer de mode. Touchez le nom du sentier pour voir les repères, ou **Pas du jour** pour distinguer les pas détectés, simulés et historiques. L’icône du haut-parleur active le son. Dans **Réglages**, dosez séparément la musique, l’ambiance et les effets ou réduisez les animations.

Dans la Vallée d’Élyra, vous rencontrez Lume à 2 000 pas, puis Milo à 2 350. Si vous préférez lire au calme, retrouvez les rencontres en attente dans **Journal**. À 2 400 pas sur cette route, vos deux réponses vous valent la première trace.

## Du sentier à la Porte de l’Aube

- **Mondes** ouvre l’atlas. Parcourez les aperçus avec les flèches ou les miniatures. Les seuils d’ouverture dépendent du total des pas. Seule la route choisie avance. Chaque monde possède vingt compositions à quatre plans dont la parallaxe suit vos pas.
- **Journal** rassemble les portraits, vos réponses et leurs suites. Filtrez les souvenirs par monde. Les 14 personnages proposent chacun deux choix. La récompense reste la même pour les deux réponses. Réclamez aussi la quête du monde actif dès que vous avez fait assez de pas dans ce monde aujourd’hui. Les quêtes se renouvellent à minuit, heure locale.
- **Refuge** rassemble les traces. Pour en obtenir une, terminez une route et répondez à ses deux personnages. Chaque trace rapporte 80 feuilles et 8 étincelles, en plus des gains des rencontres. Chaque amélioration du Nid des Brèches ajoute 3 feuilles aux prochaines quêtes. Chaque niveau de l’Observatoire ajoute 1 étincelle.

Une fois les sept traces réunies, ouvrez la Porte de l’Aube depuis le **Refuge** ou le **Journal**. Vous choisissez l’une des deux fins pour cette partie. Vous pouvez ensuite la relire et continuer à explorer.

## Lire le ciel et garder un souvenir

Ouvrez **Constellations** dans le voyage ou au refuge pour jouer à l’arrêt. Chaque monde accessible dévoile une figure. Partez de l’étoile dorée et parcourez chaque trait une seule fois. Vous pouvez toucher les étoiles, glisser de l’une à l’autre ou utiliser la touche de tabulation puis Entrée. En cas d’impasse, annulez un trait ou demandez un indice.

Chaque première réussite vous donne 12 feuilles et 2 étincelles et équipe une aura. Vous pouvez la retirer, en choisir une autre ou rejouer. Du niveau 1 au niveau 50, chaque nouveau repère après le départ, chaque rencontre résolue, chaque trace et chaque constellation comptent pour un niveau. Les énigmes restent facultatives pour ouvrir la Porte.

Sur la route, touchez la météo pour passer du jour au crépuscule. La vue immersive masque les commandes principales. L’appareil photo prépare une carte de 1 536 × 864 pixels avec votre personnage, son aura et, si elle vous accompagne, Lume. Vous pouvez régler la lumière et le cadre de la carte avant de la télécharger en PNG.

## Les sept univers

| Univers | Genre | Identité |
| --- | --- | --- |
| Vallée d’Élyra | Nature merveilleuse | Forêts lumineuses et sentiers de lucioles |
| Royaumes de la Couronne | Médiéval fantastique | Cités fortifiées, magie et anciennes routes royales |
| Néo-Arcadia | Cyberpunk | Néons, pluie, mégalopole verticale et réseaux clandestins |
| Noctis Hollow | Horreur gothique | Marais, manoirs, brume et présences inquiétantes |
| Hélios-9 | Science-fiction | Dômes orbitaux, désert extraterrestre et intelligence ancienne |
| Xibalba Verte | Aventure archéologique | Jungle profonde, temples perdus et mécanismes oubliés |
| Ætheria | Rêve céleste | Îles flottantes, mers de nuages et porte de l’aube |

## Sauvegarde et jeu hors connexion

Une partie neuve commence à zéro pas, avec 12 feuilles et 3 étincelles. Le jeu conserve la progression dans ce navigateur et reprend les sauvegardes V1 et V2, y compris les anciens niveaux du refuge. Les pas dont la source est inconnue restent dans l’historique. Aucune mesure brute du capteur n’est envoyée à un serveur.

Dans **Réglages**, utilisez **Exporter** pour garder une copie JSON avant de changer d’appareil ou de vider les données du navigateur. Sur l’autre appareil, choisissez **Importer**, vérifiez le résumé puis confirmez le remplacement de la partie locale.

Sur un navigateur compatible, ouvrez la version Next.js de production en HTTPS et ajoutez le jeu à l’écran d’accueil comme application web progressive (PWA). Laissez la première mise en cache se terminer en ligne. Vous pourrez alors rouvrir le jeu hors connexion depuis sa page d’accueil. Le serveur de développement n’active pas ce cache.

## Lancer le projet

Utilisez Node.js 24 et npm. L’installation fournit les polices locales Lora, Nunito Sans et Cinzel. La compilation ne dépend plus de Google Fonts.

```bash
npm ci
npm run dev
```

Ouvrez `http://localhost:3000`. Pour essayer le cache de production, arrêtez le serveur de développement puis lancez les commandes suivantes.

```bash
npm run build
npm start
```

## Fichier autonome

`npm run build:portable` génère `outputs/elyra.html`. Ce fichier contient le jeu, ses polices et ses illustrations. Ouvrez-le dans un navigateur sur ordinateur pour jouer en mode découverte, même sans réseau. Les autorisations du capteur et la conservation des données locales varient pour un fichier ouvert directement. Utilisez **Exporter** avant de déplacer le fichier, puis **Importer** pour reprendre la partie ailleurs.

## Validation

```bash
npm run lint
npm run test:engine
npm test
npm audit --omit=dev
```

`npm run test:engine` vérifie la progression jusqu’au niveau 50, les énigmes et leurs indices, les choix, les portraits, la détection des pas et la continuité des décors. `npm test` inclut cette suite, contrôle les ressources visuelles, compile Next.js puis teste les réponses HTTP du serveur de production. Les commandes `npm run dev:sites` et `npm run build:sites` ciblent la variante ChatGPT Sites.

## Architecture du jeu

- `app/gameData.ts` et `app/chronicles.ts` définissent les mondes, les quêtes, les rencontres et leurs suites.
- `app/stepMotion.ts`, `app/gameEngine.ts` et `app/saveGame.ts` gèrent la détection, la progression et la sauvegarde.
- `app/GrandPasGameV2.tsx`, `app/Book.tsx` et `app/GameDialog.tsx` relient les quatre écrans et leurs dialogues.
- `app/worldVisualData.ts`, `app/Scenery.tsx` et `app/RefugeScene.tsx` composent les scènes. Les illustrations se trouvent dans `public/worlds/`, `public/assets/` et `public/portraits/`.
- `app/Atmosphere.tsx` anime les effets propres aux mondes. `app/score.ts` et `app/soundscape.ts` génèrent la musique et les sons dans le navigateur.
- `app/starCharts.ts` et `app/Constellations.tsx` définissent les tracés, les indices et les commandes des énigmes. `app/Postcard.tsx` dessine les cartes postales.
- `app/registerOffline.ts` et `public/sw.js` préparent le jeu hors connexion.
