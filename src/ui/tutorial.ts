/**
 * Guided tutorial of the very first duel (against Olga). Pure data: the duel screen (ui/app.ts) shows one step at a time,
 * lights up the parts named in `light`, and moves on when the player does what the step asks (`wait`) or presses "Suivant".
 * Texts are drafts by Claude, to be rewritten by Romain.
 */

export type TutoLight = "kings" | "boards" | "myBoard" | "hand" | "offer" | "end";
/** What the player must do for the tutorial to go on by itself. */
export type TutoWait = "offer" | "place" | "end" | "turn";

export interface TutoStep {
  title: string;
  /** Text with a little markup (<b>). */
  text: string;
  light: TutoLight[];
  wait?: TutoWait;
}

export const TUTORIAL_STEPS: TutoStep[] = [
  {
    title: "Ton premier duel",
    text: "Chaque joueur est un <b>Roi</b> avec des points de vie (♥). Fais tomber les PV du Roi adverse à <b>0</b> avant que les tiens n'y arrivent.",
    light: ["kings"],
  },
  {
    title: "Le terrain",
    text: "Chacun a <b>7 cases</b>, face à face. Une carte posée <b>se bat toute seule</b> : tu choisis quoi poser et où, puis tu regardes.",
    light: ["boards"],
  },
  {
    title: "Ta main",
    text: "Chaque carte a un <b>coût</b> (le rond bleu), une <b>attaque</b> ⚔ et des <b>points de vie</b> ♥. Sous le nom, sa <b>personnalité</b> décide qui elle attaque : passe la souris dessus pour la lire.",
    light: ["hand"],
  },
  {
    title: "L'énergie",
    text: "Tu n'as aucune énergie au départ. <b>Clique une carte</b> de ta main, puis « 🔥 Sacrifier la carte » : elle part au cimetière et te donne <b>+1⚡ pour tout le duel</b>. Une seule offrande par tour.",
    light: ["hand", "offer"],
    wait: "offer",
  },
  {
    title: "Pose une carte",
    text: "Bravo ! Tu as 1⚡. Clique une carte qui <b>coûte 1</b>, puis une <b>case libre de ton côté</b> (en bas) pour la poser.",
    light: ["hand", "myBoard"],
    wait: "place",
  },
  {
    title: "Pose retardée",
    text: "Une carte posée n'agit qu'au <b>tour suivant</b> (💤). Seule la <b>Célérité</b> permet d'agir tout de suite.",
    light: ["myBoard"],
  },
  {
    title: "Fin du tour",
    text: "Quand tu as fini, clique « Fin du tour ». Tes cartes en jeu <b>attaquent de gauche à droite</b> : d'abord la carte <b>en face</b>, sinon une des <b>3 cases du centre</b>, sinon le <b>Roi</b>.",
    light: ["end"],
    wait: "end",
  },
  {
    title: "Le tour d'Olga",
    text: "Olga pose ses cartes puis attaque à son tour. Regarde qui frappe qui !",
    light: ["boards"],
    wait: "turn",
  },
  {
    title: "À chaque tour",
    text: "Tu <b>pioches une carte</b> et ton énergie est <b>remplie</b> (elle augmente à chaque offrande). Pose, sacrifie, puis termine ton tour : et ainsi de suite.",
    light: ["hand"],
  },
  {
    title: "Sorts, bâtiments, Général",
    text: "Les <b>sorts</b> ✨ se jouent depuis la main sur une cible en surbrillance. Les <b>bâtiments</b> 🏯 se posent sur une case. Ton <b>Général</b> (carte dorée) a un effet spécial : lis-le bien !",
    light: [],
  },
  {
    title: "À toi de jouer !",
    text: "C'est la fin du tutoriel. Olga est redoutable : si tu perds, ce n'est pas grave, c'est comme ça qu'on apprend !",
    light: [],
  },
];
