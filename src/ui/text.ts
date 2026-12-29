import type { SoundStatus } from '../audio/player';
import type { NameProblem } from '../game/setup';

export type Language = 'he' | 'en';

interface Texts {
  readonly startGame: string;
  readonly continueGame: string;
  readonly newGame: string;
  readonly howToPlay: string;
  readonly rules: readonly string[];
  readonly gotIt: string;
  readonly whoPlays: string;
  readonly nameOf: (player: number) => string;
  readonly remove: (name: string) => string;
  readonly addPlayer: string;
  readonly nameProblems: Record<NameProblem, string>;
  readonly howMany: string;
  readonly fewer: string;
  readonly more: string;
  readonly withStartingCard: string;
  readonly letsPlay: string;
  readonly howToListen: string;
  readonly listening: string;
  readonly turnOf: string;
  readonly play: Record<SoundStatus, string>;
  readonly loadFailed: string;
  readonly choosePlace: string;
  readonly before: (year: number) => string;
  readonly after: (year: number) => string;
  readonly between: (from: number, to: number) => string;
  readonly lock: string;
  readonly timeline: string;
  readonly turnPhone: string;
  readonly correct: string;
  readonly wrong: string;
  readonly released: (year: number) => string;
  /** Before a player's name on the button to the next turn. */
  readonly nextTurnOf: string;
  readonly seeWinner: string;
  readonly picked: string;
  readonly turnOrder: string;
  readonly ready: string;
  readonly startsNow: string;
  readonly table: string;
  readonly wins: string;
  readonly tie: string;
  readonly deckRanOut: string;
  readonly mixtapeOf: string;
  readonly playAgain: string;
  readonly newPlayers: string;
}

export const texts: Record<Language, Texts> = {
  he: {
    startGame: 'להתחיל משחק',
    continueGame: 'להמשיך משחק',
    newGame: 'משחק חדש',
    howToPlay: 'איך משחקים',
    rules: [
      'כל אחד מתחיל עם קלטת אחת פתוחה, ורואים עליה את השנה.',
      'בכל תור מתנגן שיר, בלי השם, הזמר והשנה.',
      'גוררים את הקלטת ההפוכה למקום שלה לפי השנים. אפשר לשנות עד שלוחצים "נעול".',
      'צדקתם? הקלטת נשארת בשורה. טעיתם? היא יוצאת מהמשחק. גם שנה זהה נחשבת נכונה.',
      'לחיצה על קלטת פתוחה מגדילה אותה ומראה את השם המלא.',
      'מי שמגיע ראשון למספר הקלטות שבחרתם מנצח.',
    ],
    gotIt: 'הבנו',
    whoPlays: 'מי משחק?',
    nameOf: (player) => `שם ${player}`,
    remove: (name) => `להוריד את ${name}`,
    addPlayer: '+ עוד שחקן',
    nameProblems: {
      count: 'צריך 2 עד 8 שחקנים.',
      length: 'צריך שם לכל שחקן, עד 20 תווים.',
      duplicate: 'כל שם צריך להיות שונה.',
    },
    howMany: 'כמה קלטות צריך כדי לנצח?',
    fewer: 'פחות',
    more: 'יותר',
    withStartingCard: 'כולל קלטת ההתחלה',
    letsPlay: 'להתחיל לשחק',
    howToListen: 'איך שומעים את השיר:',
    listening: 'בכל תור השיר מתנגן כאן בטלפון, עד 30 שניות, בלי שם ובלי זמר. צריך חיבור לאינטרנט.',
    turnOf: 'התור של',
    play: {
      loading: 'טוען…',
      playing: '■ לעצור',
      stopped: '↻ שוב',
      blocked: '▶ להשמיע',
      failed: 'לנסות שוב',
    },
    loadFailed: 'השיר לא נטען. כדאי לבדוק את החיבור לאינטרנט.',
    choosePlace: 'איפה השיר הזה?',
    before: (year) => `לפני ${year}`,
    after: (year) => `אחרי ${year}`,
    between: (from, to) => `בין ${from} ל-${to}`,
    lock: 'נעול',
    timeline: 'הקלטות לפי שנים, מהישנה לחדשה',
    turnPhone: 'כדאי לסובב את הטלפון לרוחב',
    correct: 'נכון!',
    wrong: 'לא הפעם',
    released: (year) => `יצא ב-${year}`,
    nextTurnOf: 'התור של',
    seeWinner: 'לראות מי ניצח',
    picked: 'ההגרלה בחרה מי מתחיל',
    turnOrder: 'סדר התורות',
    ready: 'מוכנים, להתחיל',
    startsNow: 'התור מתחיל עכשיו',
    table: 'השולחן, והקלטות של כל השחקנים',
    wins: 'הניצחון של',
    tie: 'תיקו!',
    deckRanOut: 'השירים נגמרו, אז מי שאסף הכי הרבה קלטות ניצח.',
    mixtapeOf: 'המיקסטייפ של',
    playAgain: 'עוד סיבוב, אותם שחקנים',
    newPlayers: 'שחקנים חדשים',
  },
  en: {
    startGame: 'Start a game',
    continueGame: 'Continue',
    newGame: 'New game',
    howToPlay: 'How to play',
    rules: [
      'Everyone starts with one open card that shows its year.',
      'On each turn a song plays, without its title, artist or year.',
      'Slide the face-down card to its place by year. You can change it until you tap Lock.',
      'Right? The card stays in your row. Wrong? It leaves the game. An equal year counts as right.',
      'Tap an open card to enlarge it and see the full names.',
      'The first to reach the number of cards you chose wins.',
    ],
    gotIt: 'Got it',
    whoPlays: 'Who is playing?',
    nameOf: (player) => `Name ${player}`,
    remove: (name) => `Remove ${name}`,
    addPlayer: '+ Add a player',
    nameProblems: {
      count: 'Enter 2 to 8 players.',
      length: 'Every player needs a name, up to 20 characters.',
      duplicate: 'Each player needs a different name.',
    },
    howMany: 'How many cards to win?',
    fewer: 'Fewer',
    more: 'More',
    withStartingCard: 'including the starting card',
    letsPlay: "Let's play",
    howToListen: 'How you hear the song:',
    listening: 'On each turn it plays on this phone, up to 30 seconds, without its title or artist. This needs the internet.',
    turnOf: 'Turn of',
    play: {
      loading: 'Loading…',
      playing: '■ Stop',
      stopped: '↻ Again',
      blocked: '▶ Play',
      failed: 'Try again',
    },
    loadFailed: 'The song could not be loaded. Check the internet connection.',
    choosePlace: 'Where does this song go?',
    before: (year) => `Before ${year}`,
    after: (year) => `After ${year}`,
    between: (from, to) => `Between ${from} and ${to}`,
    lock: 'Lock',
    timeline: 'The cards by year, from the oldest to the newest',
    turnPhone: 'Turn the phone on its side',
    correct: 'Correct',
    wrong: 'Wrong',
    released: (year) => `Released in ${year}`,
    nextTurnOf: 'Turn of',
    seeWinner: 'See who won',
    picked: 'The draw picked who starts',
    turnOrder: 'Turn order',
    ready: 'Ready, start',
    startsNow: 'The turn starts now',
    table: 'The table, with the cards of all the players',
    wins: 'The winner is',
    tie: 'A tie!',
    deckRanOut: 'The songs ran out, so whoever has the most cards wins.',
    mixtapeOf: 'The mixtape of',
    playAgain: 'Play again',
    newPlayers: 'New players',
  },
};

export function slotText(years: readonly number[], slot: number | null, text: Texts): string {
  if (slot === null) return text.choosePlace;
  const before = years[slot - 1];
  const after = years[slot];
  if (before === undefined) return text.before(after!);
  if (after === undefined) return text.after(before);
  return text.between(before, after);
}
