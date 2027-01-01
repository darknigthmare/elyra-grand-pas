# Jouer à plusieurs et changer d’appareil

Ces fonctions facultatives utilisent la version web hébergée. Ouvrez la même adresse sur les deux appareils. Le fichier autonome et les applications qui l’embarquent conservent l’export et l’import JSON.

## Retrouver sa partie

1. Sur le premier appareil, ouvrez **Aventures → Sauvegarde cloud → Créer ma sauvegarde**. Ce choix autorise l’envoi de votre partie, dont les compteurs de pas, les relevés quotidiens sur sept jours au plus et les choix du journal. Les mesures brutes de l’accéléromètre ne font pas partie de cette sauvegarde.
2. Utilisez **Afficher ma clé** et gardez cette clé privée dans un endroit sûr. Toute personne possédant la clé peut lire, remplacer et supprimer la partie en ligne. Il n’y a ni adresse électronique associée ni récupération de clé perdue.
3. En ligne, les changements sont envoyés toutes les vingt secondes pendant le jeu. Au changement de visibilité et à la reconnexion, le navigateur tente un nouvel envoi. Avant de quitter un appareil, utilisez **Envoyer maintenant** et vérifiez la date du dernier envoi.
4. Sur le second appareil, saisissez la clé, choisissez **Consulter** puis vérifiez le monde, le niveau et le nombre de pas. **Restaurer cette partie** remplace la partie locale et active l’envoi automatique sur ce navigateur.
5. Pour changer à nouveau d’appareil, utilisez **Comparer** avant de reprendre le voyage. Si les deux parties ont évolué, un conflit suspend les envois. Exportez votre partie locale dans les réglages, puis choisissez de restaurer la copie distante ou de la remplacer par la partie locale. Les pas de deux parties distinctes ne sont jamais additionnés.

Après un import manuel ou une réinitialisation locale, vérifiez la version voulue dans **Comparer**. **Gérer mes données** permet d’oublier la connexion sur cet appareil ou de supprimer la copie en ligne. Les copies locales restent disponibles.

Les données du calendrier local au-delà de sept jours restent sur l’appareil. Pour les conserver avant une restauration, utilisez **Réglages → Exporter** et gardez le fichier JSON privé. Les comptes cumulés et l’objectif courant restent dans le coffre.

Pour former un cercle et apaiser un géant, consultez le [Chant des titans](TITANS.md). Le code de ce cercle est indépendant du code d’expédition.

## Organiser une expédition

Dans **Aventures → Expéditions**, choisissez un pseudo et une destination. Le gué demande 2 000 pas, la veille 10 000, le relais 32 000 et les arches 100 000. Le mode **Marche** compte les pas détectés uniquement. Le mode **Découverte** accueille aussi les pas simulés et les affiche séparément.

Choisissez **Créer l’expédition**. Envoyez le code d’invitation à vos amis. Gardez votre clé de sauvegarde pour vous. Chaque ami saisit son pseudo, le code dans **Invitation** et choisit **Rejoindre**. L’hôte et sept équipiers peuvent participer. Chaque place est liée au navigateur qui l’a créée.

Seuls les pas effectués après votre arrivée alimentent votre compteur. Une restauration de partie ne verse aucun ancien pas à l’équipe. Le jeu garde les contributions hors connexion et les envoie à la reconnexion. Chacun peut utiliser **Actualiser** pour consulter les résultats. Le serveur conserve le plus haut compteur reçu pour chaque personne et chaque source, plafonné à l’objectif. Un nouvel envoi des mêmes données n’ajoute aucun pas. Les repères apparaissent à chaque quart du trajet et le texte de fin se dévoile au dernier. Cette activité repose sur la confiance. Elle n’accorde aucune monnaie et ne certifie pas les mesures.

**Quitter l’équipe** retire le pseudo et les contributions. **Dissoudre l’équipe**, réservé à l’hôte, supprime toute l’expédition. **Oublier ici** coupe l’accès local sans supprimer les données distantes. Préférez la suppression avant d’effacer les données du navigateur.

## Héberger le service

La route `POST /api/elyra` reçoit du JSON jusqu’à 64 Kio. Les clés, invitations et jetons individuels sont envoyés dans le corps des requêtes. Les réponses privées sont exclues du cache. Les identifiants de stockage et les jetons de membres sont hachés côté serveur. Les sauvegardes et pseudos sont lisibles par l’hébergeur. Configurez HTTPS, limitez les requêtes à l’entrée du service et désactivez la journalisation des corps.

- **Serveur Node persistant** — Lancez `npm run dev` ou `npm start` après compilation. Les fichiers sont dans `.elyra-data`, ignoré par Git. Utilisez `ELYRA_DATA_DIR` pour indiquer un dossier privé persistant hors du répertoire public. Les mises à jour utilisent un verrou exclusif et un renommage atomique sur le même volume. Après un arrêt brutal, si un fichier `.lock` persiste, arrêtez les processus qui écrivent dans le dossier, sauvegardez le dossier et vérifiez la copie concernée avant de retirer le verrou orphelin.
- **Vercel ou worker** — Configurez une base Redis REST compatible Upstash, accessible par HTTPS et autorisant les commandes `GET` et `EVAL` avec lecture, écriture et suppression. Renseignez la paire `UPSTASH_REDIS_REST_URL` et `UPSTASH_REDIS_REST_TOKEN`, ou la paire `KV_REST_API_URL` et `KV_REST_API_TOKEN`, dans les variables du serveur. N’utilisez aucun préfixe public. Redéployez pour charger les variables. Les écritures comparent et remplacent atomiquement le document. Sans configuration valide, l’API répond 503 et le jeu local reste utilisable.

Les données sont conservées jusqu’à suppression. Le stockage navigateur contient les accès et la dernière version de référence, séparément de l’export JSON. La suppression distante agit sur le service actif. Définissez séparément la durée de conservation des sauvegardes d’infrastructure et protégez l’accès administrateur.

## Vérification

`npm run test:engine` inclut les tests de la route. Ils couvrent les conflits, l’accès par clé, les modifications concurrentes, la limite de huit voyageurs, les doublons, les départs, la suppression, la confidentialité du mode Marche et les pannes de stockage. Le contrat HTTP Redis est testé avec un transport simulé. Pour vérifier une installation, faites partir deux navigateurs distincts en découverte, effectuez quelques pas de chaque côté, actualisez deux fois et comparez la jauge. Essayez aussi une modification simultanée de la même sauvegarde et vérifiez la demande de résolution.
