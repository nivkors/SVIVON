import { GameNode, DreidelLetter, Difficulty, Bonus } from './types';

export const PLAYER_COLORS = [
  { name: 'תכלת', hex: '#38bdf8', glow: 'rgba(56,189,248,0.65)', grad: 'from-sky-400 to-blue-600' },
  { name: 'ורוד', hex: '#f472b6', glow: 'rgba(244,114,182,0.65)', grad: 'from-pink-400 to-fuchsia-600' },
  { name: 'ירוק', hex: '#34d399', glow: 'rgba(52,211,153,0.65)', grad: 'from-emerald-300 to-teal-600' },
  { name: 'כתום', hex: '#fb923c', glow: 'rgba(251,146,60,0.65)', grad: 'from-amber-300 to-orange-600' },
];

export const BOT_NAMES = ['סביבוט', 'רובו-מכבי', 'בוט-סופגן', 'שמשוט'];

// What coins buy
export const REROLL_COST = 2; // spin again after seeing the result
export const PICK_COST = 5; // choose the letter instead of spinning

export const BONUS_INFO: Record<Exclude<Bonus, null>, { emoji: string; label: string }> = {
  GELT: { emoji: '🪙', label: 'דמי חנוכה: +1 מטבע' },
  JAR: { emoji: '🏺', label: 'פך שמן: +3 מטבעות (חד פעמי)' },
  SUFGANIYA: { emoji: '🍩', label: 'סופגנייה: תור נוסף!' },
};

const LETTERS: DreidelLetter[] = ['נ', 'ג', 'ה', 'פ'];

const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const node = (id: number, x: number, y: number, letter: GameNode['letter'] = rand(LETTERS)): GameNode => ({
  id, x, y, letter, connections: [], bonus: null,
});

const connect = (nodes: GameNode[], id1: number, id2: number) => {
  const n1 = nodes[id1];
  const n2 = nodes[id2];
  if (!n1.connections.includes(id2)) n1.connections.push(id2);
  if (!n2.connections.includes(id1)) n2.connections.push(id1);
};

// Shortest number of steps from every node to the menorah (ignores letters)
export const distancesToEnd = (maze: GameNode[]): Map<number, number> => {
  const end = maze.find(n => n.letter === 'END')!;
  const dist = new Map<number, number>([[end.id, 0]]);
  const queue = [end.id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const nb of maze[cur].connections) {
      if (!dist.has(nb)) {
        dist.set(nb, dist.get(cur)! + 1);
        queue.push(nb);
      }
    }
  }
  return dist;
};

// Re-letter nodes so the forward options from each node are as varied as possible,
// which cuts down on frustrating "nowhere to go" turns.
const diversifyLetters = (nodes: GameNode[]) => {
  const dist = distancesToEnd(nodes);
  const forward = (n: GameNode) =>
    n.connections.filter(c => dist.get(c)! < dist.get(n.id)! && nodes[c].letter !== 'END');

  const duplicates = () =>
    nodes.reduce((sum, n) => {
      const letters = forward(n).map(c => nodes[c].letter);
      return sum + letters.length - new Set(letters).size;
    }, 0);

  let score = duplicates();
  for (let i = 0; i < 400 && score > 0; i++) {
    const target = rand(nodes.filter(n => n.letter !== 'START' && n.letter !== 'END'));
    const prev = target.letter;
    target.letter = rand(LETTERS.filter(l => l !== prev));
    const next = duplicates();
    if (next <= score) score = next;
    else target.letter = prev;
  }
};

const placeBonuses = (nodes: GameNode[], gelt: number, jars: number, sufganiyot: number) => {
  const playable = shuffle(nodes.filter(n => n.letter !== 'START' && n.letter !== 'END'));
  let i = 0;
  for (let k = 0; k < sufganiyot; k++) playable[i++].bonus = 'SUFGANIYA';
  for (let k = 0; k < jars; k++) playable[i++].bonus = 'JAR';
  for (let k = 0; k < gelt; k++) playable[i++].bonus = 'GELT';
};

export const generateMaze = (difficulty: Difficulty): GameNode[] => {
  let nodes: GameNode[] = [];
  const jitter = () => (Math.random() - 0.5) * 6;

  if (difficulty === 'EASY') {
    nodes = [
      node(0, 4, 50, 'START'),
      node(1, 24, 18 + jitter()), node(2, 24, 50), node(3, 24, 82 + jitter()),
      node(4, 48, 18 + jitter()), node(5, 48, 50), node(6, 48, 82 + jitter()),
      node(7, 72, 32), node(8, 72, 68),
      node(9, 96, 50, 'END'),
    ];
    [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [4, 5], [5, 6],
     [1, 4], [1, 5], [2, 4], [2, 5], [2, 6], [3, 5], [3, 6],
     [4, 7], [5, 7], [5, 8], [6, 8], [7, 8], [7, 9], [8, 9]].forEach(([a, b]) => connect(nodes, a, b));
    diversifyLetters(nodes);
    placeBonuses(nodes, 3, 1, 1);
  } else if (difficulty === 'MEDIUM') {
    nodes = [
      node(0, 4, 50, 'START'),
      node(1, 18, 22), node(2, 18, 78),
      node(3, 33, 50),
      node(4, 46, 12), node(5, 46, 88),
      node(6, 58, 50),
      node(7, 70, 22), node(8, 70, 78),
      node(9, 84, 38), node(10, 84, 62),
      node(11, 97, 50, 'END'),
    ];
    [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 4], [2, 5],
     [4, 6], [5, 6], [4, 7], [5, 8], [6, 7], [6, 8],
     [7, 9], [8, 10], [9, 10], [6, 9], [6, 10], [9, 11], [10, 11]].forEach(([a, b]) => connect(nodes, a, b));
    diversifyLetters(nodes);
    placeBonuses(nodes, 4, 1, 2);
  } else {
    nodes = [node(0, 3, 50, 'START')];
    const cols = 4;
    const rows = 4;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        nodes.push(node(nodes.length, 17 + c * 19, 12 + r * 25.3 + (c % 2 ? 5 : -5) * (r === 0 || r === rows - 1 ? 0 : 1)));
      }
    }
    const endId = nodes.length;
    nodes.push(node(endId, 97, 50, 'END'));
    const at = (c: number, r: number) => 1 + c * rows + r;

    for (let r = 0; r < rows; r++) connect(nodes, 0, at(0, r));
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (r < rows - 1) connect(nodes, at(c, r), at(c, r + 1));
        if (c < cols - 1) {
          connect(nodes, at(c, r), at(c + 1, r));
          // Fewer diagonals than before → real choices and real dead-ends
          if (r < rows - 1 && Math.random() < 0.5) connect(nodes, at(c, r), at(c + 1, r + 1));
          else if (r > 0 && Math.random() < 0.5) connect(nodes, at(c, r), at(c + 1, r - 1));
        }
      }
    }
    // Only the middle two lanes reach the menorah
    connect(nodes, at(cols - 1, 1), endId);
    connect(nodes, at(cols - 1, 2), endId);
    diversifyLetters(nodes);
    placeBonuses(nodes, 5, 2, 2);
  }

  return nodes;
};
