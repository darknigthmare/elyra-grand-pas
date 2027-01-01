type Resident = {
  name: string;
  job: string;
  parcel: string;
  thanks: string;
  routine: [string, string, string, string];
};
type Place = { name: string; colors: [string, string, string, string]; people: [Resident, Resident] };
export const places: Place[] = [
  {
    name: "Les Saules",
    colors: ["#953f2b", "#ee9251", "#83a95b", "#eabb77"],
    people: [
      {
        name: "Lina",
        job: "Boulangère",
        parcel: "Une miche de châtaigne",
        thanks: "Le miel sent la menthe ! On le goûte sur la première fournée ?",
        routine: [
          "Je ranime le feu avec des pommes de pin.",
          "Mes petits pains lèvent au soleil de la place.",
          "J’emporte les invendus à la lisière.",
          "Je nourris le levain. Écoute les bulles.",
        ],
      },
      {
        name: "Éloi",
        job: "Apiculteur",
        parcel: "Du miel de la clairière",
        thanks: "Tiens, la première tranche est pour toi. Avec un rayon de miel, bien sûr.",
        routine: [
          "Je relève la rosée devant les ruches.",
          "Je suis les butineuses jusqu’aux saules.",
          "Je ferme les pots avant la brume.",
          "Je veille à la lanterne près des reines.",
        ],
      },
    ],
  },
  {
    name: "Gué d’Auréal",
    colors: ["#234365", "#5996b6", "#787747", "#dfac6a"],
    people: [
      {
        name: "Ronan",
        job: "Forgeron",
        parcel: "Une aiguille d’acier",
        thanks: "Une écharpe aux couleurs du gué ! Je la garderai pour le tournoi.",
        routine: [
          "Je trempe les lames dans la rivière.",
          "L’enclume sonne jusque sur le pont.",
          "Je répare les roues des charrettes.",
          "Je monte la garde au coin de la forge.",
        ],
      },
      {
        name: "Ysée",
        job: "Tisserande",
        parcel: "Une écharpe brodée",
        thanks: "Avec ce chas si fin, je vais pouvoir broder les ailes du dragon.",
        routine: [
          "Je rince mes fils dans le courant.",
          "Je vends des capes aux écuyers.",
          "Je hisse les bannières sur le pont.",
          "Je couds une étoile sur chaque manteau.",
        ],
      },
    ],
  },
  {
    name: "Bloc Azur",
    colors: ["#352966", "#ce60cc", "#284066", "#62ebf8"],
    people: [
      {
        name: "Aya",
        job: "Éclairagiste",
        parcel: "Une diode étanche",
        thanks: "Ce filtre découpe les gouttes en arcs-en-ciel. L’enseigne est sauvée !",
        routine: [
          "Je coupe les néons de la passerelle.",
          "Je change les lampes du quai.",
          "Je teste les couleurs de la façade.",
          "Je projette des constellations sur les tours.",
        ],
      },
      {
        name: "Sol",
        job: "Coursier",
        parcel: "Un filtre polarisant",
        thanks: "Avec ce feu sur mon casque, les drones vont enfin me voir.",
        routine: [
          "Je trie les plis au terminus.",
          "Mon vélo attend sous le grand écran.",
          "Je charge la tournée des toits.",
          "Je distribue les lettres de nuit.",
        ],
      },
    ],
  },
  {
    name: "La Veillée",
    colors: ["#372d53", "#9073a4", "#3d595b", "#b1ccd2"],
    people: [
      {
        name: "Edme",
        job: "Sonneur",
        parcel: "Une clef de cuivre",
        thanks: "La mèche tient bon. Du haut du clocher, on me verra de loin.",
        routine: [
          "Je dénoue les cordes du beffroi.",
          "Je remonte la pendule de la place.",
          "Je sonne pour guider les égarés.",
          "Je compte les coups que personne ne donne.",
        ],
      },
      {
        name: "Nell",
        job: "Cirière",
        parcel: "Une chandelle bleue",
        thanks: "La clef du vieux coffre ! Ma mère y gardait ses moules de cire.",
        routine: [
          "Je récolte la cire des cierges.",
          "Je tresse les mèches sous l’auvent.",
          "J’allume le chemin des tombes.",
          "Je coule des bougies pour les absents.",
        ],
      },
    ],
  },
  {
    name: "Station Pollen",
    colors: ["#394473", "#87ccea", "#6a597a", "#e9c4a0"],
    people: [
      {
        name: "Tess",
        job: "Botaniste",
        parcel: "Du pollen lunaire",
        thanks: "Les graines ont soif depuis trois orbites. Cette goutte suffira.",
        routine: [
          "Je règle le soleil de la serre.",
          "Je taille les fougères en apesanteur.",
          "J’échange des graines au sas.",
          "Je surveille la fleur qui ne s’ouvre que dans le noir.",
        ],
      },
      {
        name: "Néo",
        job: "Pilote",
        parcel: "Une capsule de rosée",
        thanks: "Un peu de vie à bord ! La cabine sera mon premier jardin.",
        routine: [
          "Je vérifie la pression de la navette.",
          "Je ravitaille les dômes voisins.",
          "Je guide les pilotes jusqu’au sas.",
          "Je balaie la poussière des hublots.",
        ],
      },
    ],
  },
  {
    name: "Le Balcon de jade",
    colors: ["#235c48", "#78b554", "#386752", "#f7c071"],
    people: [
      {
        name: "Maïa",
        job: "Potière",
        parcel: "Un sifflet d’argile",
        thanks: "Ces pigments donneront à ma cruche la couleur du premier matin.",
        routine: [
          "Je pétris l’argile au bord de l’eau.",
          "Je façonne les bols de la fête.",
          "Je couvre les pots avant l’averse.",
          "Je cuis des sifflets à la braise.",
        ],
      },
      {
        name: "Téo",
        job: "Pisteur",
        parcel: "Des pigments de roche",
        thanks: "On dirait le cri d’un oiseau de pluie. Écoute la forêt répondre.",
        routine: [
          "Je cherche les empreintes des tapirs.",
          "Je guide les marcheurs au cénote.",
          "Je tends un pont de lianes.",
          "Je trace la carte des clairières.",
        ],
      },
    ],
  },
  {
    name: "L’Archipel clair",
    colors: ["#545ab4", "#c7a6da", "#708bc6", "#ffdab6"],
    people: [
      {
        name: "Ilia",
        job: "Voilière",
        parcel: "Une voile de brume",
        thanks: "Les fils d’argent rattachent enfin mon île à la tienne.",
        routine: [
          "Je découpe les voiles dans les premières brumes.",
          "Je grée les esquifs de la place.",
          "Je rentre les cerfs-volants.",
          "Je reprise les déchirures du ciel.",
        ],
      },
      {
        name: "Noé",
        job: "Passeur",
        parcel: "Des fils de lune",
        thanks: "Cette voile capte même le souffle des baleines. Monte à bord !",
        routine: [
          "Je sonde les bancs de nuages.",
          "Je transporte les rêveurs d’île en île.",
          "Je ramène les barques au port.",
          "Je ramasse les fils que la lune laisse tomber.",
        ],
      },
    ],
  },
];
type Choice = [title: string, craft: number, response: string, finale: string];
type Story = [opening: string, left: Choice, right: Choice];

// Match the pairs of residents in each village. Every ending refers to a
// specific present. The same choice remains in the journal when revisited.
export const stories: Story[] = [
  [
    "Quand j’étais petite, ma grand-mère enfournait une miche en forme de lune pour chaque voyageur. J’ai perdu sa recette. Tu la chercherais où ?",
    [
      "Sur le vieux quai",
      0,
      "Les mariniers se souviennent d’une mie aux reflets changeants. Il me manque leur ingrédient secret.",
      "La nacre a révélé six mots gravés sur le moule. « Partage la lune avant le départ. » Garde la première moitié.",
    ],
    [
      "Dans le grenier",
      3,
      "J’ai retrouvé son rouleau, mais le bois est fendu. Il faudrait une attache.",
      "Ton ouvrage tient bon ! Sur la pâte s’imprime le croissant de ma grand-mère. Désormais, je le signerai de nos deux noms.",
    ],
  ],
  [
    "Une abeille rentre tous les soirs avec du pollen bleu. Dans la vallée, je ne connais aucune fleur de cette couleur.",
    [
      "Suivre son vol",
      2,
      "Elle disparaît sous la cascade. Je n’ose pas traverser le rideau d’eau à tâtons.",
      "Au fond de la grotte, un champ de campanules ! J’en ai semé une devant la ruche. Elle porte ton nom.",
    ],
    [
      "Parfumer la ruche",
      1,
      "Si on retrouve la même senteur, elle amènera ses sœurs. Tu sais préparer un parfum ?",
      "Elles ont dansé en huit autour de ta fiole et m’ont mené au verger. Tu es la première personne à qui je fais goûter ce miel.",
    ],
  ],
  [
    "Mon marteau jouait autrefois deux notes. Depuis le départ de ma sœur, il ne rend qu’un son sourd.",
    [
      "Accorder l’enclume",
      3,
      "Il manque un anneau à son pied. Ma sœur le portait autour du cou.",
      "Dès le premier coup, une deuxième voix a répondu de l’autre rive. Elle est rentrée. Je t’apprendrai notre chanson.",
    ],
    [
      "Chercher l’écho",
      2,
      "Le sentier des carrières est plein de bifurcations. Marque celles qui chantent.",
      "La roche renvoie le même son que sa voix. Nous entendons à nouveau son refrain chaque fois que je travaille.",
    ],
  ],
  [
    "Le tournoi approche. Un enfant me demande une cape qui ne craigne ni le vent ni la nuit.",
    [
      "Tisser la lumière",
      0,
      "Je peux broder des écailles entre les fils. Elles doivent être lisses comme l’eau.",
      "L’enfant virevolte sur le pont comme un poisson d’argent ! Un bout de sa cape flotte maintenant à ta fenêtre.",
    ],
    [
      "Teindre les fils",
      1,
      "La nuit, les fanions se confondent avec l’eau. Trouve-moi une teinture lumineuse.",
      "On le voit jusqu’à la dernière tribune ! Il veut qu’on fabrique une cape pour tout le village. Tu m’aides ?",
    ],
  ],
  [
    "Un lampadaire s’éteint dès qu’une personne s’assoit sur le banc. Je crois qu’il essaie de dire quelque chose.",
    [
      "Décoder les ombres",
      2,
      "Les taches sombres forment des rues. Aide-moi à retrouver le bon carrefour.",
      "Sur ta carte, les ombres épellent le nom d’un chat perdu. Je l’ai ramené à la maison. Tu peux venir le voir.",
    ],
    [
      "Réparer l’interrupteur",
      3,
      "Il manque juste un contact sous le banc. Un petit anneau ferait l’affaire.",
      "La lampe se tamise maintenant pour les lecteurs du soir. J’ai gardé le siège de gauche pour toi.",
    ],
  ],
  [
    "Ma dernière lettre ne porte ni nom ni adresse. Sur l’enveloppe, un poisson et trois petites gouttes.",
    [
      "Remonter le courant",
      0,
      "Le poisson est incrusté de nacre. Je pourrais comparer sa teinte avec celle du canal.",
      "La même lueur sur la boîte aux lettres du gardien des écluses ! C’était une invitation à danser. Il nous invite aussi.",
    ],
    [
      "Révéler l’encre",
      1,
      "Le papier sent la menthe. Une goutte de ton élixir fera peut-être apparaître le nom.",
      "Trois lignes émergent. « À Sol, qui ne reçoit jamais de courrier. » Reste encore un instant avec moi.",
    ],
  ],
  [
    "La treizième cloche reste muette. Depuis des années, j’attends de l’entendre.",
    [
      "Huiler le battant",
      1,
      "Une huile parfumée dénouerait la rouille sans troubler les chauves-souris.",
      "Elle tinte si bas qu’on doit coller l’oreille contre la pierre. Je ne l’avais jamais fait avec quelqu’un.",
    ],
    [
      "Lire le plan des caves",
      2,
      "La corde disparaît sous la sacristie. Où mène cet escalier ?",
      "La cloche pend sous la place ! En sonnant pour toi, j’ai réveillé les violettes du cimetière.",
    ],
  ],
  [
    "Ce soir, une enfant veut une bougie qui éclaire ses rêves. Une flamme ordinaire s’endort avant elle.",
    [
      "Lui donner un écrin",
      3,
      "Je pourrais accrocher une veilleuse au montant du lit. Une boucle suffirait.",
      "Elle a rêvé d’un lustre qui monte jusqu’aux étoiles. Elle a laissé pour nous deux un dessin sur la porte.",
    ],
    [
      "Emprunter la lune",
      0,
      "J’ai besoin d’un éclat qui garde sa lumière même dans la cire froide.",
      "La nacre diffuse des vagues sur le plafond. Sa première nuit sans peur ! J’ai coulé une petite lune pour toi.",
    ],
  ],
  [
    "Une graine pousse vers le sol au lieu de tendre ses feuilles vers les lampes. Un hublot l’intrigue, je pense.",
    [
      "Relever sa trajectoire",
      2,
      "Chaque jour ses racines dessinent une courbe différente. Superposons-les à une carte.",
      "C’est la silhouette de notre continent ! Elle se souvient du jardin d’où nous venons. Tu veux garder sa première bouture ?",
    ],
    [
      "Nourrir les racines",
      1,
      "Peut-être réclame-t-elle les parfums de sa planète. Une goutte à l’aube suffira.",
      "Elle a fleuri à l’envers sous nos pieds. C’est le premier plafond de fleurs de la station. On te doit ce printemps.",
    ],
  ],
  [
    "À chaque orbite, j’entends trois coups sur la coque. Je voudrais répondre au lieu d’en avoir peur.",
    [
      "Construire une antenne",
      3,
      "Un anneau conducteur me permettrait de frapper à la même cadence.",
      "Trois petits coups, puis six, puis neuf. Un autre pilote m’a invité à rentrer en convoi. Ta place est réservée.",
    ],
    [
      "Guetter le hublot",
      0,
      "J’ai besoin d’un prisme pour observer la coque sans regarder le soleil en face.",
      "Une graine de Tess frappe le verre au rythme du moteur. Je la garde comme porte-bonheur, à côté de ton éclat.",
    ],
  ],
  [
    "Ce bol fêlé appartenait à ma mère. J’aimerais qu’il puisse à nouveau contenir de l’eau.",
    [
      "Cercler la terre",
      3,
      "Une boucle autour du col doit retenir les deux moitiés pendant la cuisson.",
      "La fissure a pris la forme du fleuve. Viens boire, notre bol ne perd plus une goutte.",
    ],
    [
      "Préparer un émail",
      1,
      "Il faudrait une sève claire pour faire adhérer la poudre au tesson.",
      "Au four, l’émail a tourné au vert jade. Merci de m’avoir aidée à garder une part de son travail.",
    ],
  ],
  [
    "Depuis hier je piste une petite empreinte qui s’arrête au milieu d’une dalle.",
    [
      "Inspecter la rive",
      0,
      "On distingue mal la trace sous les roseaux. Une surface brillante pourrait renvoyer le soleil.",
      "Un bébé loutre dort dans la pierre creuse. Je te confie le secret de sa cachette.",
    ],
    [
      "Observer d’en haut",
      2,
      "Du sommet du temple, je pourrais comparer la dalle au dessin des anciennes marches.",
      "Ta carte m’a révélé une trappe et huit marches ! La prochaine fois, c’est toi qui ouvriras la marche.",
    ],
  ],
  [
    "Une voile est revenue sans bateau. Quand je la plie, elle reprend la forme d’un oiseau.",
    [
      "Trouver son port",
      2,
      "Des coordonnées apparaissent le long des coutures. Aide-moi à les reporter sur le ciel.",
      "Sur l’île, un enfant attendait son cerf-volant. Il nous a appris à faire des nœuds qui ne serrent jamais.",
    ],
    [
      "La laisser voler",
      3,
      "Ajoutons une boucle au milieu de la toile pour lui donner du poids.",
      "Elle plane au-dessus des récifs comme une raie. J’ai cousu nos initiales dans son ombre.",
    ],
  ],
  [
    "Sur la dernière traversée du soir, il reste toujours un passager endormi sur la banquette arrière.",
    [
      "Éclairer son visage",
      0,
      "Les lanternes le réveilleraient. Je voudrais un reflet plus doux.",
      "C’est mon propre reflet, resté dans la brume ! Pour la première fois, j’ai laissé la barque au port et je suis rentré me reposer.",
    ],
    [
      "Lui offrir une infusion",
      1,
      "Une tasse chaude l’aidera peut-être à me dire où le déposer.",
      "À la première gorgée, le nuage s’est dissipé. Un mot flottait dans la vapeur. « Rentre, Noé. » Merci d’avoir veillé avec moi.",
    ],
  ],
];
