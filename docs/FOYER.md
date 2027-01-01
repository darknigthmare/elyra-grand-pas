# Vie au village

Le nid, les trois parcelles et la mission de métier avancent ensemble avec les pas crédités sur le sentier. Les actions attendent le retour du joueur. Rien ne se fane la nuit, les erreurs laissent réessayer et aucune interaction n'est chronométrée.

## Premier itinéraire

1. Dans **Familiers**, couvez Brindille. Dans **Jardin**, semez la marguerite d’aube. Dans **Métiers**, lancez une mission de pêche.
2. Marchez 180 pas. À l’arrêt, récoltez la fleur épanouie et résolvez l’énigme de pêche. Vous obtenez deux pétales et une nacre.
3. Faites éclore Brindille et donnez-lui un pétale. Elle vous accompagne. Après 300 pas supplémentaires, sa forme adulte rapporte une feuille de plus par fleur mûre récoltée quand elle est à vos côtés.
4. Dans **Amitiés**, écoutez Lina. Le second pétale permet de choisir une piste. Sur le quai, offrez la nacre. Dans le grenier, Lina aura besoin d’un anneau d’artisanat.
5. Le premier lien de rang 3 remplit la condition d’amitié de la panoplie légendaire **Braise**. Chaque pièce exige aussi un seuil de pas et des ressources. Chaque histoire achevée rapporte dix feuilles et deux étincelles une seule fois. La fin choisie se relit dans le journal de l’habitant.

## Rythme et arbitrages

- Chacun des sept mondes ouvre une graine réutilisable, un œuf et deux histoires avec deux fins par habitant. Les seuils se lisent dans `UNIVERSES`.
- Une seule couvaison peut être active. Elle dure de 180 à 540 pas, par paliers de 60. Une naissance sélectionne le nouveau familier. On peut en choisir un autre ou le laisser au nid indépendamment des compagnons de voyage.
- Les trois parcelles sont indépendantes. Cueillir le bouton aux deux tiers de la croissance donne un pétale. Attendre la floraison complète, de 90 à 270 pas, donne deux pétales et deux à huit feuilles avant le bonus du familier.
- Une mission de pêche, alchimie, exploration ou artisanat demande respectivement 120, 150, 180 ou 210 pas. Les trois épreuves de chaque métier reviennent avec un ordre de réponses différent. La troisième réussite accorde la maîtrise. Chaque troisième mission réussie du même métier donne deux présents.
- Une amitié progresse de l’écoute au choix puis au cadeau. La piste choisie fixe le cadeau et la fin. Deux personnes ne peuvent pas dépenser le même présent.

## Sauvegarde et vérification

`hearth` enregistre les jalons en pas cumulés, les récoltes, naissances, réussites et chemins narratifs. Les stocks de pétales et cadeaux sont déduits des actions terminées. Une ancienne partie sans cette section commence avec les espèces de ses mondes déjà déverrouillées. Les horodatages impossibles et inventaires négatifs font échouer la validation de l’import.

`node --import tsx --test tests/hearth.test.ts` vérifie les seuils, le partage des pas, les deux chemins de chaque histoire, les maîtrises et les sauvegardes.
