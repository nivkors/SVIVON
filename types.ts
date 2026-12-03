export type DreidelLetter = 'נ' | 'ג' | 'ה' | 'פ';

export const DREIDEL_LETTERS: DreidelLetter[] = ['נ', 'ג', 'ה', 'פ'];

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type InputMethod = 'DIGITAL' | 'PHYSICAL';

// Special tiles that make a node worth landing on
export type Bonus = 'GELT' | 'SUFGANIYA' | 'JAR' | null;

export interface GameNode {
  id: number;
  letter: DreidelLetter | 'START' | 'END';
  x: number; // progress 0-100 (start → end)
  y: number; // lateral 0-100
  connections: number[];
  bonus: Bonus;
}

export interface Player {
  id: number;
  name: string;
  colorIndex: number;
  isBot: boolean;
  currentNodeId: number;
  coins: number;
  moves: number;
}

export interface PlayerConfig {
  name: string;
  isBot: boolean;
}

// SETUP → IDLE → SPINNING → SETTLING → CHOOSE | NOMOVE → LANDED → IDLE(next) ... → FINISHED
export type Phase = 'SETUP' | 'IDLE' | 'SPINNING' | 'SETTLING' | 'CHOOSE' | 'NOMOVE' | 'LANDED' | 'FINISHED';

export interface GameEvent {
  id: number;
  emoji: string;
  text: string;
  tone: 'good' | 'bad' | 'info';
}

export interface StealInfo {
  id: number;
  thiefId: number;
  victimIds: number[];
  nodeId: number;
}

export interface GameState {
  phase: Phase;
  difficulty: Difficulty;
  inputMethod: InputMethod;
  players: Player[];
  currentPlayerIndex: number;
  maze: GameNode[];
  lastSpinResult: DreidelLetter | null;
  validNextNodes: number[];
  extraTurn: boolean;
  winner: Player | null;
  event: GameEvent | null;
  round: number;
  turn: number;
  steal: StealInfo | null; // set on the move that robbed rivals, drives the heist animation // increments every time a turn starts (incl. extra turns)
}
