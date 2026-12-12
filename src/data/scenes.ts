import type { Step } from "../core/story";
import { DISCIPLES, type CityId, type Disciple } from "./league";

/**
 * Scripted scenes of the introduction (docs/design/13-intro-story.md). Dialogues are Romain's, except the ones marked DRAFT,
 * which Claude wrote to connect the scenes and which are to be rewritten by Romain.
 */

const olga = (text: string): Step => ({ t: "say", who: "Olga", text });
const mom = (text: string): Step => ({ t: "say", who: "Maman", text });

/** DRAFT (docs/design/29): Reo, the childhood friend, comes in; they look the league up on the net; the phone gets its "Ligue" app. */
const reo = (text: string): Step => ({ t: "say", who: "Réo", text });
const reoArrives: Step[] = [
  { t: "cut", text: "Un peu plus tard…" },
  reo("Hé, {name} ! Ça fait une heure que je t'attends dans ton salon. Ta maman m'a laissé entrer."),
  reo("Alors, il paraît que le vieux t'a laissé des cartes ? Montre ! …Pas mal, pas mal du tout."),
  reo("Écoute, j'ai fouillé sur le net : il y a une ligue de cartes, avec des champions de département. Cinq noms, leurs villes, leurs disponibilités. Tout est dans l'appli « Ligue » de ton téléphone."),
  reo("Je serai ton manager ! (Ne dis pas non, je suis déjà en train de te faire un planning.) Je t'enverrai des messages pour te guider."),
  mom("Eh bien ! Vous avez l'air de songer sérieusement à votre avenir. Faites ce que vous voulez, je vous laisse libres."),
  { t: "set", flag: "reoMet" },
  { t: "set", flag: "leagueKnown" },
  { t: "objective", text: "Aller voir Full Crate, au centre-ville (avenue vers l'est)." },
];

/** Olga's reaction after a duel, and his goodbye. */
const afterDuel: Step[] = [
  {
    t: "if",
    flag: "lastDuelWon",
    // DRAFT: the player won against all odds
    then: [
      olga("..."),
      olga("Tu m'as battu ? Moi ?"),
      olga("Hm. Voilà qui me rend... un peu triste, à vrai dire. Je pensais encore avoir de beaux jours devant moi."),
      olga("Mais je suis impressionné, vraiment. Tu as un vrai talent."),
      // DRAFT (docs/design/29): the old man leaves to train, with a knowing wink; his note is on the table
      olga("Hehehe… Une défaite, ça me donne envie de m'entraîner comme au premier jour. Ne me cherche pas : je file !"),
      { t: "set", flag: "olgaBeaten" },
      { t: "set", flag: "olgaGone" },
      { t: "cut", text: "…" },
      { t: "say", text: "Le vieil homme a disparu avec une énergie surprenante pour son âge. Il a laissé un mot sur la table." },
    ],
    else: [
      olga("Tu as encore beaucoup à apprendre ! Hehehe, ce vieil homme en a encore sous le coude !"),
      olga("Mais ne fais pas cette tête. Tout le monde commence quelque part."),
      olga("Ce qui compte, ce n'est pas de gagner son premier duel. C'est d'avoir envie de livrer le suivant."),
      olga("Si tu veux progresser il te faudra voir du monde, voir le monde et rencontrer plus de joueurs !"),
      // DRAFT (docs/design/29): he points the way to Lucius Confu, and to the internet
      olga("Un conseil de vieux crouton : va voir Lucius Confu, dans la ville thermale. Il enseigne bien mieux que moi. Si tu ne me crois pas, cherche-le sur le net !"),
      // DRAFT (Romain's idea): what the player thinks after losing
      { t: "say", text: "(Ce vieux crouton m'a donné les cartes qu'il ne voulait plus… son deck n'est évidemment pas du même niveau. Un jour, je lui montrerai.)" },
    ],
  },
];

const duelOffer = (first: boolean): Step[] => [
  olga(first ? "Que dirais-tu d'un petit duel ?" : "Alors, une revanche ?"),
  {
    t: "choice",
    options: [
      {
        label: "Oui",
        then: [
          ...(first
            ? [olga("Ne t'inquiète pas, je vais y aller doucement."), olga("Enfin... je vais essayer !")]
            : [olga("Hehehe ! Voyons si tu as changé.")]),
          { t: "prompt", kind: "duel", arg: "olga" },
          { t: "add", flag: "olgaDuels", by: 1 },
          ...afterDuel,
        ],
      },
      {
        label: "Non",
        then: first
          ? [
              olga("Ce qui compte, ce n'est pas de gagner son premier duel. C'est d'avoir envie de livrer les suivants."),
              olga("Si tu veux progresser il te faudra voir du monde, voir le monde et rencontrer plus de joueurs !"),
            ]
          : [olga("Comme tu voudras. La porte reste ouverte.")],
      },
    ],
  },
];

// ------------------------------------------------------------------ the champions (docs/design/29: Romain's lines, the rest is DRAFT)
const say = (who: string, text: string): Step => ({ t: "say", who, text });

/** A defeat costs a part of the money and sends the player home (docs/design/29). */
const lost: Step[] = [
  { t: "penalty" },
  { t: "say", text: "Tu perds un peu d'argent dans la défaite, et tu rentres chez toi, la tête basse." },
  { t: "prompt", kind: "teleport", arg: "hamlet:4:5:down" },
];

interface ChampScript {
  id: string;
  name: string;
  /** The lines of the challenge (validated by Romain where given). */
  accept: Step[];
  /** What the champion says when the player wins (the first line is the one Romain wrote). */
  defeat: Step[];
  /** Flag the player needs to be received; `closed` plays instead while it is missing. */
  gate?: { flag: string; closed: Step[] };
  reward: number;
  after?: Step[];
}

function champScript(c: ChampScript): Step[] {
  const fight: Step[] = [
    ...c.accept,
    { t: "prompt", kind: "duel", arg: c.id },
    {
      t: "if",
      flag: "lastDuelWon",
      then: [
        ...c.defeat,
        { t: "set", flag: `beat_${c.id}` },
        { t: "set", flag: `cert_${c.id}` },
        { t: "gold", amount: c.reward },
        { t: "say", text: `Tu reçois ${c.reward} H€ et le certificat de ${c.name} !` },
        ...(c.after ?? []),
      ],
      else: [say(c.name, "Tu as encore du chemin. Reviens quand tu veux : une revanche est toujours possible, pour apprendre."), ...lost],
    },
  ];
  const rematch: Step[] = [
    say(c.name, "Tiens, te revoilà. Pourquoi es-tu là ?"),
    { t: "choice", options: [{ label: "Acheter ses cartes maîtresses", then: [{ t: "prompt", kind: "shop", arg: `champ:${c.id}` }] }, { label: "Revanche", then: [{ t: "prompt", kind: "duel", arg: c.id }, { t: "if", flag: "lastDuelWon", then: [say(c.name, "Bien joué. Tu progresses.")], else: lost }] }, { label: "Rien", then: [say(c.name, "À bientôt, alors.")] }] },
  ];
  const needDisciples: Step[] = [{ t: "if", flag: `disciples_${c.id}`, then: fight, else: [say(c.name, "Mes disciples d'abord : bats mon bras droit et mon élève, et je te recevrai.")] }];
  const open: Step[] = c.gate ? [{ t: "if", flag: c.gate.flag, then: needDisciples, else: c.gate.closed }] : needDisciples;
  return [{ t: "if", flag: `beat_${c.id}`, then: rematch, else: open }];
}

const CHAMPION_SCENES: Record<string, Step[]> = {
  champ_confu: champScript({
    id: "confu",
    name: "Lucius Confu",
    accept: [
      say("Lucius Confu", "Celui qui déplace une montagne commence par déplacer de petites pierres."),
      { t: "if", flag: "beatAny", then: [], else: [say("Lucius Confu", "J'accepte d'être la première de tes pierres.")] },
    ],
    defeat: [say("Lucius Confu", "Notre plus grande gloire n'est pas de ne jamais tomber, mais de nous relever chaque fois.")],
    reward: 350,
  }),
  champ_gall: champScript({
    id: "gall",
    name: "Gall Ill laid",
    gate: {
      flag: "lenses",
      closed: [
        say("Gall Ill laid", "Hm ? Je ne vois presque rien… J'ai perdu les lentilles de mon télescope sur le mont, à l'est de la ville."),
        say("Gall Ill laid", "Rapporte-les-moi, et je veux bien me mesurer à toi."),
        { t: "set", flag: "gallQuest" },
        { t: "objective", text: "La quête du Gall : retrouver ses lentilles sur le mont de l'Observatoire (à l'est du casino)." },
      ],
    },
    accept: [
      say("Gall Ill laid", "Mes lentilles ! Les étoiles te remercient. Mesure-toi à moi, voyons si tu es à ma mesure."),
    ],
    defeat: [say("Gall Ill laid", "Et pourtant elle tourne.")],
    reward: 350,
  }),
  champ_henri: champScript({
    id: "henri",
    name: "Henri tôtes",
    accept: [say("Henri tôtes", "Dans ce jeu, le tout est plus que la somme de ses parties.")],
    defeat: [
      say("Henri tôtes", "Bien joué. Je croyais connaître ton jeu, mais tu viens de me prouver que tu valais plus que tes cartes."),
      say("Henri tôtes", "Viens pêcher avec moi un de ces jours : c'est mon passe-temps. (La pêche arrive bientôt.)"),
      { t: "set", flag: "henriFishing" },
    ],
    reward: 350,
  }),
  champ_pluto: champScript({
    id: "pluto",
    name: "Pluto",
    gate: {
      flag: "threeBeaten",
      closed: [
        say("Pluto", "Chut… Je suis en repos. J'ai pris une élève toute neuve, qui parle fort, et j'ai besoin de calme."),
        say("Pluto", "Reviens quand tu auras fait tes preuves auprès des trois autres champions."),
      ],
    },
    accept: [say("Pluto", "Le commencement est la moitié du tout. Voyons si tu commences bien.")],
    defeat: [say("Pluto", "Même la caverne finit par laisser entrer la lumière.")],
    reward: 450,
  }),
  champ_fullcrate: [
    {
      t: "if",
      flag: "beat_fullcrate",
      then: [
        say("Full Crate", "Te revoilà. Pourquoi es-tu là ? Une vie sans examen ne vaut pas d'être vécue."),
        { t: "choice", options: [{ label: "Acheter ses cartes maîtresses", then: [{ t: "prompt", kind: "shop", arg: "champ:fullcrate" }] }, { label: "Revanche", then: [{ t: "prompt", kind: "duel", arg: "fullcrate" }, { t: "if", flag: "lastDuelWon", then: [say("Full Crate", "Bien. Tu continues de t'examiner.")], else: lost }] }, { label: "Rien", then: [say("Full Crate", "Comme tu veux.")] }] },
      ],
      else: [
        {
          t: "if",
          flag: "beat_pluto",
          then: [
            {
              t: "if",
              flag: "disciples_fullcrate",
              then: [
            say("Full Crate", "Te voilà. J'ai suivi tes duels. Tu n'es plus le débutant d'hier."),
            say("Full Crate", "Sache qu'une vie sans examen ne vaut pas d'être vécue."),
            { t: "prompt", kind: "duel", arg: "fullcrate" },
            {
              t: "if",
              flag: "lastDuelWon",
              then: [
                say("Full Crate", "Je sais que je ne sais rien. Et tu viens de me l'apprendre."),
                { t: "set", flag: "beat_fullcrate" },
                { t: "set", flag: "cert_fullcrate" },
                { t: "gold", amount: 500 },
                { t: "say", text: "Tu reçois 500 H€ et le certificat de Full Crate !" },
                { t: "set", flag: "act1Done" },
                { t: "say", text: "Les cinq certificats ouvrent l'accès permanent à la ligue régionale. Fin de l'acte 1… à suivre !" },
                { t: "objective", text: "Fin de l'acte 1. (La suite arrive.)" },
              ],
              else: [say("Full Crate", "Pas encore. Réexamine-toi, puis reviens."), ...lost],
            },
              ],
              else: [say("Full Crate", "Mes disciples d'abord. Xéno Alphonse et Alpha Bee t'attendent dans la tour : bats-les, puis reviens m'examiner.")],
            },
          ],
          else: [
            {
              t: "if",
              flag: "metFullCrate",
              then: [say("Full Crate", "Encore toi ? Tu n'es toujours pas au niveau. Fais tes preuves, et reviens quand on parlera de toi.")],
              else: [
                say("Full Crate", "Un nouveau visage ? Connais-toi toi-même."),
                say("Full Crate", "Tu n'es pas au niveau. Un débutant avec trois cartes d'un vieil homme ? Je ne reçois que des joueurs reconnus."),
                say("Full Crate", "Les duels trop faciles ne m'intéressent pas : je me concentre sur ma progression. Va, et reviens quand on parlera de toi."),
                { t: "set", flag: "metFullCrate" },
                say("Xela", "Ha ! Il t'a jeté comme un poisson pourri ! Il fallait mieux te renseigner avant de venir, tu sais."),
                say("Xela", "Moi, j'ai déjà mon plan : je vais voir un autre champion, un vrai, et je lui montrerai de quoi je suis capable. Bonne chance, débutant !"),
                { t: "set", flag: "rivalMet" },
                { t: "objective", text: "Faire tes preuves auprès des autres champions (voir l'appli « Ligue » du téléphone, touche Échap)." },
              ],
            },
          ],
        },
      ],
    },
  ],
  // quests (docs/design/29: money and a duel as rewards)
  findLenses: [
    { t: "say", text: "Sous un buisson, quelque chose brille : les lentilles du télescope de Gall Ill laid ! La quête du Gall touche à sa fin." },
    { t: "set", flag: "lenses" },
    { t: "objective", text: "La quête du Gall : rapporter les lentilles à Gall Ill laid (casino)." },
  ],
  findDog: [
    { t: "say", text: "Un carton qui remue… Un chien s'y est installé. Il porte un collier : « Ferme du bout de la route ». Il te suit en remuant la queue." },
    { t: "set", flag: "dogFound" },
  ],
  farmer: [
    {
      t: "if",
      flag: "farmOpen",
      then: [say("Fermier", "Le portail est ouvert, passe ! Et dis bonjour à Pluto.")],
      else: [
        {
          t: "if",
          flag: "dogFound",
          then: [
            say("Fermier", "Mon chien ! Tu l'as retrouvé ! Merci mille fois."),
            say("Fermier", "Le portail est à toi. Passe, jeune joueur."),
            { t: "set", flag: "farmOpen" },
            { t: "gold", amount: 100 },
            { t: "say", text: "Tu reçois 100 H€ !" },
          ],
          else: [
            say("Fermier", "Ce portail est fermé, je le garde. Mon chien s'est sauvé hier du côté de la ville thermale… Si tu le retrouves, je t'ouvre."),
            { t: "set", flag: "farmerAsked" },
          ],
        },
      ],
    },
  ],
};

// ------------------------------------------------------------------ the champions' disciples (DRAFT lines, docs/design/29)
const DISCIPLE_LINES: Record<string, { accept: string; defeat: string }> = {
  hippo: { accept: "Que ton aliment soit ta médecine ! Prends tes cartes, patient.", defeat: "Aïe. Voilà un remède que je n'avais pas prévu." },
  lyn: { accept: "Tu ne peux pas me voir ! Je suis plus rapide que tes cartes !", defeat: "Never give up… mais là, j'abandonne. Bien joué !" },
  xeno: { accept: "Thalassa ! Thalassa ! En avant, mes dix mille !", defeat: "On a perdu la bataille, mais pas la route du retour." },
  alpha: { accept: "Je change de camp quand ça m'arrange, mais là, je me bats pour de vrai !", defeat: "Bien joué ! Je change de camp : je suis le tien." },
  mike: { accept: "Je m'appelle Mike. Si tu dis Mickey, mes souris te réservent un accueil empoisonné.", defeat: "Mon fromage préféré s'est fait la malle. Bravo." },
  xela: { accept: "Ha ! Tu t'es renseigné, finalement ? Pluto m'a prise comme élève : je suis imbattable !", defeat: "Tu as de la chance ! La prochaine fois, je te ferai ravaler tes mots !" },
  levia: { accept: "Les soins, c'est ma partie. Les ennuis aussi.", defeat: "Quelle marée… tu m'as submergée." },
  lili: { accept: "Je ne suis pas très forte, mais j'ai plein de petits soins !", defeat: "Aïe… j'ai besoin d'un pansement." },
  theo: { accept: "Un bras droit lance plus loin qu'un bras gauche. Shinobu, à moi !", defeat: "Dans le mille… pour toi." },
  alex: { accept: "Il n'y a rien d'impossible à celui qui essaie !", defeat: "J'ai essayé, j'ai perdu. Je réessaierai !" },
};

/** What a disciple says while the master cannot be fought: the same gate as the champion. */
const DISCIPLE_GATE: Record<string, { flag: string; closed: string } | undefined> = {
  confu: undefined,
  henri: undefined,
  gall: { flag: "lenses", closed: "Le maître cherche ses lentilles : c'est la quête du Gall ! Tant qu'il ne voit rien, personne ne se bat ici." },
  pluto: { flag: "threeBeaten", closed: "Le maître est en repos. Reviens quand tu auras vaincu les trois premiers champions." },
  fullcrate: { flag: "beat_pluto", closed: "Le maître ne reçoit que des joueurs reconnus. Reviens quand on parlera de toi." },
};

function discipleScript(d: Disciple): Step[] {
  const lines = DISCIPLE_LINES[d.id];
  const fight: Step[] = [
    say(d.name, lines.accept),
    { t: "prompt", kind: "duel", arg: d.id },
    {
      t: "if",
      flag: "lastDuelWon",
      then: [
        say(d.name, lines.defeat),
        { t: "set", flag: `beat_${d.id}` },
        { t: "gold", amount: d.reward },
        { t: "say", text: `Tu reçois ${d.reward} H€ !` },
      ],
      else: [say(d.name, "Reviens quand tu veux : une revanche est toujours possible."), ...lost],
    },
  ];
  const rematch: Step[] = [
    say(d.name, "Une revanche ? Sans argent, juste pour apprendre. Avec plaisir !"),
    { t: "choice", options: [{ label: "Oui", then: [{ t: "prompt", kind: "duel", arg: d.id }, { t: "if", flag: "lastDuelWon", then: [say(d.name, "Bien joué !")], else: lost }] }, { label: "Non", then: [say(d.name, "À plus tard !")] }] },
  ];
  const gate = DISCIPLE_GATE[d.champion];
  const open: Step[] = gate ? [{ t: "if", flag: gate.flag, then: fight, else: [say(d.name, gate.closed)] }] : fight;
  return [{ t: "if", flag: `beat_${d.id}`, then: rematch, else: open }];
}

const DISCIPLE_SCENES: Record<string, Step[]> = Object.fromEntries(DISCIPLES.map((d) => [`disc_${d.id}`, discipleScript(d)]));

// ------------------------------------------------------------------ tournaments (docs/design/29: 4 players in a small city, 8 in a big one, every real hour)
const ORG = "Organisateur";
const duelArg = (city: CityId, round: number): Step => ({
  t: "if",
  flag: "act1Done",
  // base decks before the department champions are beaten, then the decks of the departments
  then: [{ t: "prompt", kind: "duel", arg: `tourn:${city}:${round}:c` }],
  else: [{ t: "prompt", kind: "duel", arg: `tourn:${city}:${round}:b` }],
});

function tournament(city: CityId, size: 4 | 8): Step[] {
  const prizes = size === 4 ? [60, 140] : [50, 100, 250];
  const rounds = prizes.length;
  const round = (r: number): Step[] => [
    say(ORG, r === rounds ? "La finale ! Le dernier adversaire t'attend." : `Tour ${r} sur ${rounds} : à toi de jouer.`),
    duelArg(city, r),
    {
      t: "if",
      flag: "lastDuelWon",
      then: [
        { t: "gold", amount: prizes[r - 1] },
        { t: "say", text: `Victoire ! Tu reçois ${prizes[r - 1]} H€.` },
        ...(r < rounds ? round(r + 1) : [say(ORG, "Tu remportes le tournoi ! Bravo, champion !"), { t: "set", flag: `tournWon_${city}` } as Step]),
      ],
      else: [say(ORG, "Éliminé ! Ce sera pour la prochaine fois. Reviens dans une heure : un nouveau tournoi s'ouvrira.")],
    },
  ];
  return [
    {
      t: "if",
      flag: `tournReady_${city}`,
      then: [
        say(ORG, `Un tournoi de ${size} joueurs ! Les decks sont tirés au sort chez les participants. Tu veux participer ?`),
        { t: "choice", options: [{ label: "Participer", then: [{ t: "stamp", flag: `tourn_${city}` }, ...round(1)] }, { label: "Plus tard", then: [say(ORG, "Comme tu voudras.")] }] },
      ],
      else: [say(ORG, "Le prochain tournoi s'ouvre dans moins d'une heure. Reviens plus tard !")],
    },
  ];
}

const TOURNAMENT_SCENES: Record<string, Step[]> = {
  tourn_start: tournament("start", 8),
  tourn_thermal: tournament("thermal", 4),
  tourn_casino: tournament("casino", 8),
  tourn_sea: tournament("sea", 4),
};

export const SCENES: Record<string, Step[]> = {
  ...CHAMPION_SCENES,
  ...DISCIPLE_SCENES,
  ...TOURNAMENT_SCENES,
  /** The first thing the player sees in the world: the night of the cinematic is over. */
  wake: [
    { t: "cut", text: "Le lendemain matin…" },
    // DRAFT
    { t: "say", text: "Le soleil entre par la fenêtre. Maman t'a demandé d'aller aider le nouveau voisin, au bout du chemin." },
  ],

  /**
   * In the living room: the mother. Quest 1 (Olga's chores): 200 H€. Then a few duels in the avenue, then quest 2: go and check
   * on Olga the next day (50 H€), after which Reo arrives and the league opens (docs/design/29).
   */
  mom: [
    {
      t: "if",
      flag: "olgaDone",
      then: [
        {
          t: "if",
          flag: "momGift",
          then: [
            {
              t: "if",
              flag: "reportDone",
              // DRAFT
              then: [mom("Profite de ta liberté, mais pense à manger ! Et à m'appeler.")],
              else: [
                {
                  t: "if",
                  flag: "momCheck",
                  then: [
                    {
                      t: "if",
                      flag: "olgaChecked",
                      then: [
                        mom("Alors ? Comment va le vieux monsieur ?"),
                        { t: "say", text: "Tu racontes à ta mère ce que tu as vu chez Olga." },
                        mom("Bon. Tant mieux. Tiens, pour ta peine : 50 H€. Et ne le dérange plus, d'accord ?"),
                        { t: "gold", amount: 50 },
                        { t: "say", text: "Tu reçois 50 H€ !" },
                        { t: "set", flag: "reportDone" },
                        ...reoArrives,
                      ],
                      else: [mom("Tu n'es pas encore passé chez Olga ? Va juste vérifier qu'il va bien. C'est la dernière fois que je t'embête avec ça, promis !")],
                    },
                  ],
                  else: [
                    {
                      t: "if",
                      flag: "duelsWon",
                      min: 2,
                      then: [
                        mom("Tu as déjà fait quelques duels, à ce que je vois ! Dis-moi, tu veux bien retourner voir Olga demain ?"),
                        mom("Je voudrais juste savoir si tout va bien chez lui. Promis, c'est la dernière fois que je t'embête avec lui."),
                        { t: "set", flag: "momCheck" },
                        { t: "cut", text: "Le lendemain matin…" },
                        { t: "say", text: "Tu te lèves, tu enfiles tes baskets, et tu prends le chemin de chez Olga." },
                        { t: "objective", text: "Passer chez Olga vérifier que tout va bien." },
                      ],
                      // DRAFT
                      else: [mom("Profites-en pour te faire plaisir à la boutique, mais ne dépense pas tout d'un coup ! Les jeunes s'affrontent dans l'avenue, paraît-il…")],
                    },
                  ],
                },
              ],
            },
          ],
          else: [
            mom("Te voilà ! Alors, comment s'est passé chez le voisin ?"),
            mom("Je suis fière de toi. Tiens, tu l'as bien mérité."),
            { t: "gold", amount: 200 },
            { t: "set", flag: "momGift" },
            { t: "say", text: "Tu reçois 200 H€ !" },
            mom("Va te faire plaisir, et reviens me raconter."),
            // DRAFT (docs/design/29): the hero wants to test the cards
            { t: "say", text: "(Maintenant que j'ai quelques cartes, autant les tester. Il paraît que les jeunes s'affrontent dans la rue, de nos jours : allons voir l'avenue, à l'est du quartier.)" },
            { t: "objective", text: "Tester tes cartes : 2-3 duels dans l'avenue, à l'est du quartier." },
          ],
        },
      ],
      else: [mom("Le vieux monsieur t'attend, au bout du chemin. Ça ne prendra pas longtemps !")],
    },
  ],

  /** In front of Olga's house, then inside. */
  olgaOutside: [
    olga("Oh ? Qui voilà ?"),
    olga("Ah, c'est donc toi que madame m'envoie. Entre, entre !"),
    olga("Je dois bien avouer que quelques bras supplémentaires ne seraient pas de refus."),
    { t: "set", flag: "olgaMet" },
    { t: "prompt", kind: "teleport", arg: "olga:4:6:up" },
    // DRAFT: the messy house, then time passes
    { t: "say", text: "Tu entres chez Olga. Des cartons partout, des piles de livres, des câbles qui traînent… on dirait qu'un déménagement vient d'exploser." },
    olga("Hehe… Je t'avais prévenu. Allez, au travail !"),
    { t: "say", text: "Vous portez les cartons, un par un, en les posant là où Olga vous le dit." },
    { t: "cut", text: "…" },
    { t: "set", flag: "olgaTidy" },
    olga("Eh bien ! Voilà qui est déjà beaucoup mieux."),
    olga("Merci, jeune homme. Je commençais à me demander si j'allais devoir vivre au milieu de ces cartons jusqu'à la fin de mes jours !"),
    { t: "say", text: "Olga se dirige vers un vieux meuble et en sort un coffret." },
    olga("Tiens, approche donc."),
    { t: "say", text: "Il ouvre le coffret. Cinq cartes apparaissent." },
    olga("Ces cinq cartes m'ont accompagné pendant de nombreuses années."),
    olga("Chacune a une histoire, chacune a sa personnalité."),
    olga("Je ne joue plus vraiment aujourd'hui. Elles seraient probablement mieux entre les mains de quelqu'un qui saura les apprécier."),
    olga("Alors, choisis-en une. Celle qui te plaît le plus."),
    { t: "prompt", kind: "general" },
    olga("Excellent choix !"),
    olga("Prends-en soin. Ce n'est pas forcément la carte la plus puissante qui fait le meilleur joueur."),
    ...duelOffer(true),
    // DRAFT (Romain, 2026-12-12): warn the player before the quest ends and the money comes in: duels happen elsewhere
    olga("Une dernière chose avant que tu ne rentres : ne compte pas sur un vieux croûton pour t'entraîner. Les jeunes s'affrontent dans l'avenue, à l'est du quartier. Va te mesurer à eux : ce sont de vrais duels, et ils rapportent."),
    { t: "set", flag: "olgaDone" },
    { t: "objective", text: "Retourner voir Maman. (Pense aussi à faire quelques duels dans l'avenue, à l'est du quartier.)" },
  ],

  /** Back in Olga's house: another duel, until he politely refuses. */
  olgaInside: [
    {
      t: "if",
      flag: "olgaDuels",
      min: 2,
      // DRAFT
      then: [
        olga("Hm, non, non. Mes vieux os en ont assez pour aujourd'hui !"),
        olga("Tu progresseras plus vite ailleurs. Va donc à la ville voisine : tu y trouveras de quoi t'entraîner."),
      ],
      else: duelOffer(false),
    },
  ],
};
