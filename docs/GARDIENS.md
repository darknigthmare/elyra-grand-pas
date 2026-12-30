# Les sept gardiens

Chaque gardien protège un dernier repère. Son duel devient disponible lorsque vous atteignez ce repère dans son monde. Le combat est facultatif. Pour la Porte de l’Aube, il suffit toujours de réunir les sept traces.

## Préparer le duel

- Chaque pas crédité fournit un point d’élan, jusqu’à 3 600. Une entrée coûte 300 points. Vos compteurs de pas ne baissent jamais. Vous pouvez rejouer, avec le même coût, après une victoire.
- Vous pouvez fermer la fenêtre et reprendre le tour en cours. Les déplacements continuent de renforcer votre compagnon, mais sa puissance en duel est fixée au départ. Pour changer de compagnon ou d’équipement, revenez aux gardiens après une victoire ou une défaite, ou abandonnez le duel.
- Une défaite autorise un nouvel essai gratuit sur place. L’abandon met fin à cet essai. Les 16 tours se jouent à votre rythme.
- La première victoire dans chaque monde rapporte 24 feuilles, 3 étincelles, une arme, une armure et une parure. Chaque emplacement se règle séparément. L’arme renforce les attaques. L’armure augmente la vie ou réduit les dégâts reçus. Le diadème change votre apparence. Sept victoires différentes donnent au total 168 feuilles, 21 étincelles et 21 reliques.

## Choisir un allié

Dans **Alliés**, sélectionnez un portrait puis **Partir avec**. Seuls les pas effectués avec l’allié actif renforcent son lien. Chaque compagnon conserve ses propres progrès. Une couronne apparaît après 600 pas ensemble et des ailes après 2 400. La réplique et la compétence changent à chaque stade.

| Allié | Rencontre | Compétence, une fois par duel | Stade 1 → 2 → 3 |
| --- | --- | --- | --- |
| Mousse | Dès le début | Baume, +1 concentration | 12 → 17 → 22 PV |
| Lume | Lui donner un nom à 2 000 pas dans la Vallée | Flamboiement | 10 → 14 → 18 dégâts et 5 → 8 → 11 PV |
| Pico | 6 000 pas cumulés | Court-circuit, +2 concentration | 4 → 8 → 12 dégâts |
| Nova | 20 000 pas cumulés | Comète | 17 → 22 → 27 dégâts |

En l’absence d’un choix explicite, Lume vous suit si vous lui avez donné son nom. Si vous lui offrez une feuille, elle prend la rivière. Vous retrouverez sa barque à la Porte.

## Lire les intentions

Vous jouez avant le gardien. Il annonce sa prochaine action et ses dégâts. La frappe et la garde donnent chacune un point de concentration ◆, dans la limite de trois. La déferlante en dépense deux et interrompt le coup adverse. L’allié peut également interrompre une attaque. À mi-vie, le gardien devient plus dangereux.

Une brèche double les dégâts de la frappe et de la déferlante. Un mur arrête la frappe. Une percée traverse la garde. Le drain rend des PV au gardien. Le gel efface la concentration si le héros subit des dégâts.

**Première sortie.** Rejoignez le Grand Arbre à 2 400 pas. Ouvrez **Gardiens**, défiez le Cerf, puis utilisez **Frappe**, **Garde** et **Déferlante**. La garde bloque le fracas. La déferlante exploite la brèche. Revenez aux gardiens, puis équipez Ronce vive dans **Reliques**.

## Vérification de l’équilibrage

Ces mesures sont des **simulations du moteur** avec le héros initial à 36 PV, sans équipement et sans allié. Le parcours de 32 000 pas permet d’enchaîner les sept duels sans marche supplémentaire. Les tests de [tests/rpg.test.ts](../tests/rpg.test.ts) restaurent la sauvegarde après chaque tour. La tactique testée déclenche une déferlante dès deux points de concentration, sinon elle utilise la garde contre les murs et les coups dépassant sept dégâts, puis la frappe dans les autres cas.

| Gardien | Frappe seule | Tactique en tours | PV du héros à la victoire tactique |
| --- | --- | ---: | ---: |
| Cerf des lucioles | Victoire en 5 tours | 3 | 30 |
| Dragon des remparts | Défaite | 6 | 36 |
| Veilleur K-47 | Défaite | 6 | 29 |
| Dame de verre | Défaite | 9 | 36 |
| Titan de Kepler | Défaite | 12 | 13 |
| Jaguar de jade | Défaite | 12 | 36 |
| Sphinx de l’Aube | Défaite | 13 | 22 |

Le Cerf laisse au débutant une marge d’erreur. Le joueur qui manque la brèche et encaisse les deux fracas perd le duel, puis peut reprendre gratuitement. La garde seule échoue à la limite du seizième tour. Ces simulations vérifient l’existence d’une solution. La difficulté ressentie reste à évaluer avec de nouveaux joueurs.
