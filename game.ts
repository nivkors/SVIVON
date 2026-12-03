import { GameState, GameNode, DreidelLetter, Difficulty, InputMethod, PlayerConfig, Player, GameEvent } from './types';
import { generateMaze, distancesToEnd, REROLL_COST, PICK_COST, BONUS_INFO } from './constants';

export type Action =
  | { type: 'START'; players: PlayerConfig[]; difficulty: Difficulty; inputMethod: InputMethod }
  | { type: 'REMATCH' }
  | { type: 'SPIN'; result: DreidelLetter }
  | { type: 'SETTLE' }
  | { type: 'RESOLVE' }
  | { type: 'MANUAL'; result: DreidelLetter }
  | { type: 'MOVE'; nodeId: number }
  | { type: 'REROLL' }
  | { type: 'BUY_LETTER'; letter: DreidelLetter }
  | { type: 'NEXT_TURN' }
  | { type: 'RESET' };

export const INITIAL_STATE: GameState = {
  phase: 'SETUP',
  difficulty: 'EASY',
  inputMethod: 'DIGITAL',
  players: [],
  currentPlayerIndex: 0,
  maze: [],
  lastSpinResult: null,
  validNextNodes: [],
  extraTurn: false,
  winner: null,
  event: null,
  round: 1,
  turn: 0,
  steal: null,
};

let eventId = 0;
const ev = (emoji: string, text: string, tone: GameEvent['tone'] = 'info'): GameEvent => ({ id: ++eventId, emoji, text, tone });

export const randomLetter = (): DreidelLetter => (['נ', 'ג', 'ה', 'פ'] as DreidelLetter[])[Math.floor(Math.random() * 4)];

// ג is the joker ("גדול") – it can step onto any neighbouring letter.
// The menorah only opens for ה or פ ("נס גדול היה פה").
export const legalMoves = (maze: GameNode[], fromId: number, result: DreidelLetter): number[] =>
  maze[fromId].connections.filter(id => {
    const n = maze[id];
    if (n.letter === 'START') return false;
    if (n.letter === 'END') return result === 'ה' || result === 'פ';
    return result === 'ג' || n.letter === result;
  });

export const isNearEnd = (maze: GameNode[], nodeId: number) =>
  maze[nodeId]?.connections.some(id => maze[id].letter === 'END') ?? false;

// Bot brain: get closer to the menorah, grab bonuses, avoid going backwards
export const pickBotMove = (state: GameState): number => {
  const dist = distancesToEnd(state.maze);
  const value = (id: number) => {
    const n = state.maze[id];
    let v = -dist.get(id)! * 10;
    if (n.letter === 'END') v += 1000;
    if (n.bonus === 'SUFGANIYA') v += 8;
    if (n.bonus === 'JAR') v += 7;
    if (n.bonus === 'GELT') v += 4;
    if (state.players.some(p => p.currentNodeId === id && p.coins > 0)) v += 3;
    return v + Math.random();
  };
  return [...state.validNextNodes].sort((a, b) => value(b) - value(a))[0];
};

const resolveSpin = (state: GameState, result: DreidelLetter): GameState => {
  const player = state.players[state.currentPlayerIndex];
  const moves = legalMoves(state.maze, player.currentNodeId, result);
  let event: GameEvent;
  if (moves.length === 0) {
    const blockedAtGate = isNearEnd(state.maze, player.currentNodeId) && result !== 'ה' && result !== 'פ';
    event = blockedAtGate
      ? ev('🕯️', `יצא ${result} – לחנוכייה נכנסים רק עם ה׳ או פ׳`, 'bad')
      : ev('😬', `יצא ${result} – אין לאן לזוז`, 'bad');
  } else if (moves.some(id => state.maze[id].letter === 'END')) {
    event = ev('✨', `יצא ${result}! הדרך לחנוכייה פתוחה`, 'good');
  } else if (result === 'ג') {
    event = ev('🃏', 'גימל = ג׳וקר! אפשר לזוז לכל משבצת שכנה', 'good');
  } else {
    event = ev('👉', `יצא ${result} – בחרו לאן להתקדם`, 'info');
  }
  return {
    ...state,
    phase: moves.length ? 'CHOOSE' : 'NOMOVE',
    lastSpinResult: result,
    validNextNodes: moves,
    event,
  };
};

const startState = (players: Player[], difficulty: Difficulty, inputMethod: InputMethod, round: number): GameState => ({
  ...INITIAL_STATE,
  phase: 'IDLE',
  difficulty,
  inputMethod,
  maze: generateMaze(difficulty),
  players,
  round,
  turn: 1,
  event: ev('🎲', `${players[0].name} מתחיל/ה!`),
});

export const reducer = (state: GameState, action: Action): GameState => {
  switch (action.type) {
    case 'START': {
      const players: Player[] = action.players.map((p, i) => ({
        id: i, name: p.name, isBot: p.isBot, colorIndex: i, currentNodeId: 0, coins: 0, moves: 0,
      }));
      return startState(players, action.difficulty, action.inputMethod, 1);
    }

    case 'REMATCH': {
      // Loser of last round starts the next one
      const rotated = [...state.players.slice(1), state.players[0]];
      const players = rotated.map(p => ({ ...p, currentNodeId: 0, coins: 0, moves: 0 }));
      return startState(players, state.difficulty, state.inputMethod, state.round + 1);
    }

    case 'SPIN':
      if (state.phase !== 'IDLE') return state;
      return { ...state, phase: 'SPINNING', lastSpinResult: action.result, event: null };

    case 'SETTLE':
      if (state.phase !== 'SPINNING') return state;
      return { ...state, phase: 'SETTLING' };

    case 'RESOLVE':
      if (state.phase !== 'SETTLING' || !state.lastSpinResult) return state;
      return resolveSpin(state, state.lastSpinResult);

    case 'MANUAL':
      if (state.phase !== 'IDLE') return state;
      return resolveSpin(state, action.result);

    case 'REROLL': {
      const p = state.players[state.currentPlayerIndex];
      if ((state.phase !== 'NOMOVE' && state.phase !== 'CHOOSE') || p.coins < REROLL_COST) return state;
      return {
        ...state,
        phase: 'IDLE',
        lastSpinResult: null,
        validNextNodes: [],
        players: state.players.map(pl => (pl.id === p.id ? { ...pl, coins: pl.coins - REROLL_COST } : pl)),
        event: ev('🔄', `${p.name} שילם/ה ${REROLL_COST} מטבעות על סיבוב חוזר`),
      };
    }

    case 'BUY_LETTER': {
      const p = state.players[state.currentPlayerIndex];
      if (state.phase !== 'IDLE' || p.coins < PICK_COST) return state;
      const paid = { ...state, players: state.players.map(pl => (pl.id === p.id ? { ...pl, coins: pl.coins - PICK_COST } : pl)) };
      const resolved = resolveSpin(paid, action.letter);
      return { ...resolved, event: ev('🪄', `${p.name} קנה/תה את האות ${action.letter} ב־${PICK_COST} מטבעות`, 'good') };
    }

    case 'MOVE': {
      if (state.phase !== 'CHOOSE' || !state.validNextNodes.includes(action.nodeId)) return state;
      const mover = state.players[state.currentPlayerIndex];
      const target = state.maze[action.nodeId];

      if (target.letter === 'END') {
        const winner = { ...mover, currentNodeId: target.id, moves: mover.moves + 1 };
        return {
          ...state,
          phase: 'FINISHED',
          players: state.players.map(p => (p.id === mover.id ? winner : p)),
          winner,
          validNextNodes: [],
        };
      }

      let coins = mover.coins;
      let extraTurn = false;
      let maze = state.maze;
      const notes: string[] = [];
      let emoji = '👣';
      let tone: GameEvent['tone'] = 'info';

      if (target.bonus === 'GELT') {
        coins += 1; emoji = BONUS_INFO.GELT.emoji; tone = 'good'; notes.push('מצא/ה מטבע');
      } else if (target.bonus === 'JAR') {
        coins += 3; emoji = BONUS_INFO.JAR.emoji; tone = 'good'; notes.push('מצא/ה פך שמן: +3 מטבעות');
        maze = maze.map(n => (n.id === target.id ? { ...n, bonus: null } : n));
      } else if (target.bonus === 'SUFGANIYA') {
        extraTurn = true; emoji = BONUS_INFO.SUFGANIYA.emoji; tone = 'good'; notes.push('אכל/ה סופגנייה – תור נוסף!');
      }

      // Landing on rivals steals a coin from each of them
      const victims = state.players.filter(p => p.id !== mover.id && p.currentNodeId === target.id && p.coins > 0);
      if (victims.length) {
        coins += victims.length;
        emoji = '💥'; tone = 'good';
        notes.push(`חטף/ה מטבע מ${victims.map(v => v.name).join(' ומ')}`);
      }

      if (mover.coins < PICK_COST && coins >= PICK_COST) notes.push(`יש ${coins}🪙 – אפשר לקנות אות!`);
      else if (mover.coins < REROLL_COST && coins >= REROLL_COST) notes.push(`יש ${coins}🪙 – אפשר לקנות סיבוב חוזר`);

      const players = state.players.map(p => {
        if (p.id === mover.id) return { ...p, currentNodeId: target.id, coins, moves: p.moves + 1 };
        if (victims.some(v => v.id === p.id)) return { ...p, coins: p.coins - 1 };
        return p;
      });

      return {
        ...state,
        phase: 'LANDED',
        maze,
        players,
        validNextNodes: [],
        extraTurn,
        steal: victims.length ? { id: ++eventId, thiefId: mover.id, victimIds: victims.map(v => v.id), nodeId: target.id } : null,
        event: notes.length ? ev(emoji, `${mover.name} ${notes.join(' · ')}`, tone) : state.event,
      };
    }

    case 'NEXT_TURN': {
      if (state.phase !== 'LANDED' && state.phase !== 'NOMOVE') return state;
      const sameAgain = state.phase === 'LANDED' && state.extraTurn;
      const nextIndex = sameAgain ? state.currentPlayerIndex : (state.currentPlayerIndex + 1) % state.players.length;
      const next = state.players[nextIndex];
      return {
        ...state,
        phase: 'IDLE',
        currentPlayerIndex: nextIndex,
        lastSpinResult: null,
        validNextNodes: [],
        extraTurn: false,
        steal: null,
        turn: state.turn + 1,
        event: sameAgain ? ev('🍩', `${next.name} – עוד תור!`, 'good') : state.event,
      };
    }

    case 'RESET':
      return INITIAL_STATE;
  }
};
