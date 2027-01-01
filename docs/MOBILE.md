# Élyra sur iOS et Android

Les applications intègrent le même jeu autonome que le navigateur. Les cartes, le moteur, le son et les dialogues sont empaquetés avec les applications. L’interface de santé et les sélecteurs de fichiers communiquent avec les API du téléphone. L’application fonctionne hors réseau. Les fonctions de serveur (coffre en ligne et expéditions entre appareils) nécessitent la version web servie par Next.js.

## Marcher écran éteint

1. Vérifiez que Santé sur iPhone ou une source compatible avec Health Connect sur Android enregistre effectivement des pas. Une montre peut aussi alimenter ces services.
2. Choisissez le sentier qui doit recevoir les pas, ouvrez **Marche hors jeu** dans l’application et touchez **Autoriser la lecture des pas**. Seule la lecture du nombre de pas est demandée.
3. Choisissez **Actualiser les pas** après une sortie ou activez **Importer à chaque retour dans le jeu**. Cette option est locale et désactivée initialement. Le premier import couvre le jour courant depuis minuit. Les suivants récupèrent au plus sept jours civils, jamais avant la date d’activation.
4. Si Santé renvoie un relevé vide, vérifiez l’autorisation dans les réglages de l’appareil. Sur iPhone, la protection de la vie privée empêche l’application de distinguer un refus de lecture d’une journée sans données. Sur Android 9 à 13, installez ou actualisez Health Connect si nécessaire. Sur Android 14 et plus, vérifiez les paramètres de santé intégrés au système.

L’enregistrement écran éteint dépend du téléphone, de la montre ou de l’application qui fournit les pas. Élyra fait le rapprochement à sa réouverture et ne sollicite aucune permission de service permanent, de GPS ni d’écriture de santé.

## Attribution des pas et données locales

Le jeu compare le total de chaque date avec le maximum déjà comptabilisé pour cette date, capteur au premier plan compris. Par exemple, 350 pas détectés dans Élyra puis 900 lus dans Santé ajoutent 550 pas. Une seconde lecture de 900 n’ajoute rien. Une correction à la baisse ne retire aucun gain. Les pas de découverte restent indépendants.

Les pas vont vers le sentier actif au moment de la lecture. Les pas des jours précédents font avancer le voyage sans remplir la quête du jour. Le registre de rapprochement contient au plus sept totaux et leurs dates, sans échantillons, origine, parcours ni heure précise de chaque pas. La comparaison de totaux quotidiens ne permet pas de déterminer quelles foulées sont communes à deux appareils, ni de corriger les imprécisions des capteurs. Les journées sont calculées selon le fuseau local. Après une longue absence, seuls les sept derniers jours peuvent être rattrapés.

Pour arrêter les lectures, désactivez l’import dans le jeu. Pour révoquer également la permission système, retirez l’accès d’Élyra dans Santé ou Health Connect. La réinitialisation de la partie efface sa progression locale. Une sauvegarde JSON exportée volontairement contient les compteurs et dates. Conservez ce fichier privé.

## Préparer le jeu commun

Depuis la racine du dépôt avec Node 24, avant chaque construction et après toute modification du jeu, exécutez les commandes suivantes.

```sh
npm ci
npm run build:portable
node native/prepare.mjs
```

Le script vérifie la présence du pont de santé dans `outputs/elyra.html`, copie le jeu dans `native/generated/` et prépare les icônes de chaque plateforme. Ces ressources générées sont ignorées par Git. Aucun téléchargement du jeu n’est nécessaire au lancement.

## Construire sur Mac

Il faut Xcode avec le SDK iOS, XcodeGen 2.43 ou ultérieur et un profil de signature permettant HealthKit sur l’appareil cible.

```sh
cd native/ios
xcodegen generate
xcodebuild -project Elyra.xcodeproj -scheme Elyra -configuration Debug -destination 'generic/platform=iOS Simulator' build
```

Ouvrez ensuite `Elyra.xcodeproj` dans Xcode, sélectionnez votre équipe et votre identifiant d’application dans **Signing & Capabilities**. Vérifiez la présence de HealthKit et de la description d’accès en français. Déployez sur un appareil iOS 16 ou plus récent pour les essais de santé. Le projet fournit l’entitlement de lecture HealthKit et la déclaration de confidentialité. Adaptez identifiant et signature à votre équipe avant toute distribution.

## Construire sur Android

Préparez un JDK 17, le SDK Android 36 et Gradle 8.13. Déclarez le SDK dans `ANDROID_HOME` ou dans `native/android/local.properties`, puis ouvrez le projet dans Android Studio ou lancez depuis la racine les commandes suivantes.

```sh
cd native/android
gradle :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Le projet cible Android 9 et plus, requiert un WebView système à jour et n’accorde aucune permission réseau à l’application. La déclaration des permissions inclut l’écran explicatif Health Connect pour Android 13 et l’alias prévu pour Android 14 et plus. Pour distribuer, configurez votre signature et les déclarations de santé et de confidentialité requises par la boutique.

## Recette sur appareil

- Refuser la lecture et continuer l’aventure sans perte de progression.
- Accepter la lecture, relever le total, puis relancer deux fois l’import. Le total doit rester identique à données inchangées.
- Activer l’import au retour. Fermer le jeu, marcher écran éteint puis vérifier le nouveau total après mise à jour de Santé ou de Health Connect.
- Marcher également au premier plan et comparer le rapprochement avec le nombre de pas déjà détectés.
- Repasser après minuit et vérifier que les pas tardifs de la veille ne valident pas la quête du jour.
- Exporter puis réimporter une partie locale, enregistrer une carte PNG et vérifier que les réglages d’accès système restent propres au téléphone.

Les tests TypeScript de `tests/health.test.ts` couvrent le calcul des écarts, les comptes simulés, les jours civils et les répétitions. La compilation et le test réel des autorisations, des fichiers et des capteurs nécessitent les outils et appareils de chaque plateforme.
## Calendrier et vibrations

Le [calendrier](OREANE.md) conserve jusqu’à 400 journées dans la partie locale. Les journées déjà enregistrées gardent leurs propres objectifs. Le registre de rapprochement avec la santé du téléphone reste limité à sept jours. L’export JSON inclut ces deux historiques.

Dans **Réglages → Retour haptique**, activez le signal d’essai. Cette préférence, désactivée au départ, reste sur l’appareil. Un premier signal marque une rencontre ou une découverte, un deuxième une action réussie et un troisième une victoire ou un objectif. Quand plusieurs jalons sont dépassés à la fois, le jeu envoie seulement le plus fort. Il ignore les restaurations de sauvegarde et les pages masquées.

Le navigateur utilise la vibration quand elle est prise en charge. L’application iOS utilise les générateurs de retour UIKit. L’application Android demande un retour tactile à la vue du jeu et respecte les réglages système. Aucun accès aux données de santé n’est requis pour les vibrations. Le navigateur ou l’appareil peut les ignorer. Vérifiez le ressenti sur les modèles ciblés avant diffusion.
