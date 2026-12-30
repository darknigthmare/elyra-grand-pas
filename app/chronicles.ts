import { ALL_ENCOUNTERS, type UniverseId } from "./gameData";

// Older saves can have a completed encounter without a recorded answer.
export function lumeStory(journal: readonly { encounterId: string; choice: string }[]) {
  const answer = journal.find((entry) => entry.encounterId === "lume")?.choice;
  const lume = ALL_ENCOUNTERS.find((e) => e.id === "lume");
  if (!lume || !answer) return null;
  if (answer === lume.choices[0]) {
    return { companion: true, arrival: "Lume quitte votre épaule et éclaire la serrure." };
  }
  if (answer === lume.choices[1]) {
    return { companion: false, arrival: "Une barque en feuille accoste à vos pieds. Lume replie sa voile et éclaire la serrure." };
  }
  return null;
}

export const chapters: Record<UniverseId, { opening: string; trace: string; epilogue: string }> = {
  "vallee-elyra": {
    opening: "Au creux du Grand Arbre, quelqu’un frappe trois petits coups.",
    trace: "Feuille de lumière",
    epilogue: "Vous frappez trois coups sur le tronc. Une porte se dessine dans l’écorce, avec sept creux autour de la poignée. Une feuille de lumière se pose dans le premier.",
  },
  "royaumes-couronne": {
    opening: "Chaque matin, une ombre ailée fait le tour des remparts d’Auréal.",
    trace: "Écaille de nuage",
    epilogue: "Du haut de la Citadelle d’Auréal, vous voyez le dragon-nuage replier ses ailes autour des sept tours. Une écaille tombe sur votre paume. Elle pèse à peine plus qu’un flocon.",
  },
  "neo-arcadia": {
    opening: "Dans les flaques de la passerelle K-47, les enseignes épellent votre nom.",
    trace: "Goutte de néon",
    epilogue: "Au Cœur de Néon, les habitants ouvrent leurs fenêtres pour écouter la pluie sur les tôles. Vous recueillez une goutte rose. Contre votre oreille, elle rejoue le concert du quartier.",
  },
  "noctis-hollow": {
    opening: "Derrière les grilles, des pas invisibles ralentissent pour vous attendre.",
    trace: "Bourdon de verre",
    epilogue: "La Cathédrale Muette sonne une fois. Au bout de la corde pend une minuscule cloche de verre. Quand vous la décrochez, les pas dans la brume se remettent à danser.",
  },
  "helios-9": {
    opening: "Un point sur la carte de la colonie se déplace au rythme de vos pas.",
    trace: "Anneau de givre",
    epilogue: "À l’Observatoire Kepler, la carte couvre toute la voûte. Vous y reconnaissez un petit toit familier. Autour du refuge, votre doigt dessine un anneau de givre qui se détache de la vitre.",
  },
  "xibalba-verte": {
    opening: "Sous la canopée, les dalles se soulèvent comme la poitrine d’un géant endormi.",
    trace: "Pousse de jade",
    epilogue: "Le Temple du Premier Souffle expire enfin. Un vol de papillons verts jaillit du sol. Parmi eux, une petite pousse de jade s’accroche à la couture de votre sac.",
  },
  aetheria: {
    opening: "Dans la mer de nuages, une baleine porte une maison éclairée sur son dos.",
    trace: "Étoile du matin",
    epilogue: "Au seuil de la Porte de l’Aube flotte une étoile. Elle tient tout entière au creux de votre main. De l’autre côté du bois, vous entendez quelqu’un approcher.",
  },
};

// Each pair follows the two choices in the encounter catalogue.
const outcomes: Record<string, [string, string]> = {
  lume: [
    "« Lume. » La petite flamme cligne deux fois. Quand vous répétez son nom, toutes les lanternes du sentier lui souhaitent la bienvenue. Lume se hisse à la hauteur de votre épaule et vous emboîte le pas.",
    "L’esprit plie la feuille en barque et descend le ruisseau. Au premier coude, une minuscule voile se lève. On y lit « Lume ».",
  ],
  milo: [
    "Vous remontez le fil de la mélodie jusqu’à un vieux tronc creux. Une abeille y tient la note depuis ce matin. Milo l’accompagne jusqu’à son envol.",
    "Milo raconte comment sa sœur l’appelait pour le dîner. À la fin du récit, il siffle machinalement. Vous le voyez sourire. La voilà, sa note.",
  ],
  brann: [
    "Au milieu du pont, Brann vous prend le bras. « Je n’avais jamais regardé en bas. » Sur l’autre rive, il attend le prochain passant pour lui faire traverser la rivière.",
    "Vous rapiécez la bannière avec le foulard de Brann. Une enfant reconnaît le tissu de son village et court sur le pont pour embrasser son grand-père.",
  ],
  wylla: [
    "Vous gardez l’œuf au chaud sous votre manteau. Une petite corne traverse la coquille. Quand Wylla revient, son dragonnet dort déjà sur votre genou.",
    "Une traînée de vapeur vous mène à Wylla, l’aile prise dans les ronces. Vous dégagez les épines. D’un battement d’ailes, elle vous ramène au nid.",
  ],
  pixel: [
    "Pixel déplie sa mémoire en pleine rue. Des centaines de voix fredonnent aux fenêtres. « C’était la chanson du marché », souffle une marchande en remontant son store.",
    "Au relais, Pixel branche son antenne dans une vieille prise. Un second drone lui répond en duo. Les deux machines se reconnaissent à la première note.",
  ],
  nyx: [
    "Vous suivez trois éclats bleus jusqu’à une laverie. « Par ici ! » Derrière une rangée de draps, Nyx tient la porte d’un escalier qui grimpe sur les toits.",
    "Vous laissez le réseau suivre votre reflet dans les vitres d’une rame vide. Nyx éclate de rire. Pour la première fois, vous entendez sa vraie voix.",
  ],
  agathe: [
    "À chaque seuil, une mèche s’allume à votre passage. Lorsque vous vous retournez, Agathe a tiré ses rideaux. Ce soir, toute la rue veille pour elle.",
    "Vous dessinez le visage d’Agathe à la lueur de sa lampe. Elle épingle le croquis près d’un portrait aux bords usés. « Voilà, nous sommes deux. »",
  ],
  corvus: [
    "Dans la crypte, des noms tapissent les murs. Corvus pose le bec sur chacun d’eux. Vous les lisez à voix haute, jusqu’au tout dernier.",
    "Corvus vous conduit au clocher, où ses petits dorment dans un nid de clefs. Il choisit une place pour la vôtre et vous laisse une plume en échange.",
  ],
  io: [
    "Vous décrivez l’odeur de la terre après l’averse. I.O. coupe les ventilateurs un instant. « Je crois que je me souviens de la pluie. »",
    "Vous dessinez le Grand Arbre sur la buée du hublot. I.O. prolonge chaque trait de mille ramifications. À midi, le dôme offre sa première ombre de feuillage.",
  ],
  sagan: [
    "Vous marchez en lacets sur la poussière violette. Sagan suit votre tracé du bout du crayon. Sur la carte, vous venez de signer ensemble une constellation.",
    "La balise clignote après chaque pas, avec un léger retard. Vous vous arrêtez. Le signal continue. Quelqu’un, sur une autre lune, fait le chemin inverse.",
  ],
  tala: [
    "Vous nouez vos écharpes en hamac pour la graine. À chaque balancement, une racine s’allonge. Au bord du cénote, elle sait déjà tenir debout.",
    "Vous ramenez de l’eau dans une feuille roulée. Tala en verse une goutte sur la graine. Les suivantes remontent le long d’une tige toute neuve.",
  ],
  olm: [
    "Vous ralentissez jusqu’à sentir chaque dalle céder sous votre pied. Olm se décale d’un pas. Dans son empreinte, une volée de marches descend sous les racines.",
    "Une vibration vous chatouille la paume. Une petite grenouille coassait dans l’oreille d’Olm. Vous l’aidez à sortir et le géant bâille de soulagement.",
  ],
  ael: [
    "« Demain, vous oublierez votre goûter. » Aël partage une brioche encore chaude et glisse votre moitié dans votre sac. « Voilà, c’est arrangé. »",
    "Vous racontez votre premier matin sur le sentier. Aël dessine une luciole sur son poignet. « Comme ça, demain, je saurai comment vous reconnaître. »",
  ],
  orion: [
    "Dans le sillage d’Orion, six sentiers se nouent en un ruban clair. La baleine plonge. Une dernière vague vous dépose sur un rivage couvert d’étoiles.",
    "Vous frappez du talon, deux coups brefs, puis un troisième. Orion reprend votre rythme. De très loin, six voix familières se joignent à la vôtre.",
  ],
};

export function consequence(encounterId: string, choice: string): string {
  const encounter = ALL_ENCOUNTERS.find(({ id }) => id === encounterId);
  const index = encounter?.choices.indexOf(choice) ?? -1;
  return index < 0 ? "" : outcomes[encounterId]?.[index] ?? "";
}

export const finale = {
  intro: "Les sept traces trouvent leur place autour de la poignée. Trois coups, comme au premier matin. La porte du Grand Arbre et celle de l’Aube sont les deux faces du même seuil. De quel côté l’ouvrirez-vous ?",
  home: {
    choice: "Ouvrir sur le refuge",
    text: "Une odeur de pain chaud traverse le seuil. À la table du refuge, on se serre pour vous faire de la place. Milo accorde son instrument, Nyx passe le thé. On frappe de nouveau. Cette fois, c’est vous qui allez ouvrir.",
  },
  road: {
    choice: "Ouvrir sur le sentier",
    text: "De petites bottes dépassent des fougères. Aël attend sur la première pierre du sentier. « Vous voyez ? On se connaît déjà. » Vous laissez la porte entrouverte et partez côte à côte, au pas du plus petit.",
  },
};
