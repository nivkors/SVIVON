import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { GameNode, Player } from '../types';
import { PLAYER_COLORS, BONUS_INFO } from '../constants';
import Menorah from './Menorah';

interface GameBoardProps {
  maze: GameNode[];
  players: Player[];
  currentPlayerId: number;
  validNextNodes: number[];
  choosing: boolean;
  onNodeClick: (nodeId: number) => void;
}

const useSize = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
};

const GameBoard: React.FC<GameBoardProps> = ({ maze, players, currentPlayerId, validNextNodes, choosing, onNodeClick }) => {
  const [ref, { w, h }] = useSize();
  // Phones in portrait keep the vertical layout even when the board area is squat
  const portrait = h > w * 0.8;

  const longSide = portrait ? h : w;
  const shortSide = portrait ? w : h;
  // Size tiles by how crowded the maze is along each axis
  const { cols, lanes } = useMemo(() => {
    const byCol = new Map<number, number>();
    maze.forEach(n => byCol.set(Math.round(n.x), (byCol.get(Math.round(n.x)) ?? 0) + 1));
    return { cols: byCol.size, lanes: Math.max(...byCol.values()) };
  }, [maze]);
  const nodeSize = Math.max(34, Math.min(longSide / (cols * 1.75), shortSide / (lanes * 1.9), 82));
  const pad = nodeSize * 0.72;

  // Maze coordinates are "progress/lane"; map them to the screen.
  // Landscape flows right→left (Hebrew reading direction), portrait flows bottom→top.
  const pos = useMemo(() => {
    const iw = Math.max(w - pad * 2, 1);
    const ih = Math.max(h - pad * 2, 1);
    return (n: GameNode) =>
      portrait
        ? { x: pad + (n.y / 100) * iw, y: pad + ((100 - n.x) / 100) * ih }
        : { x: pad + ((100 - n.x) / 100) * iw, y: pad + (n.y / 100) * ih };
  }, [w, h, pad, portrait]);

  const current = players.find(p => p.id === currentPlayerId);
  const validSet = new Set(validNextNodes);

  return (
    <div ref={ref} className="relative w-full h-full">
      {w > 0 && (
        <>
          <svg className="absolute inset-0 pointer-events-none" width={w} height={h}>
            <defs>
              <linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
                <stop offset="0" stopColor="#818cf8" stopOpacity=".55" />
                <stop offset="1" stopColor="#c084fc" stopOpacity=".55" />
              </linearGradient>
              <filter id="glow" filterUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
                <feGaussianBlur stdDeviation="4" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {maze.flatMap(n =>
              n.connections
                .filter(t => t > n.id)
                .map(t => {
                  const a = pos(n);
                  const b = pos(maze[t]);
                  const active =
                    choosing && current &&
                    ((n.id === current.currentNodeId && validSet.has(t)) || (t === current.currentNodeId && validSet.has(n.id)));
                  return (
                    <g key={`${n.id}-${t}`}>
                      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#edge)" strokeWidth={nodeSize * 0.09} strokeLinecap="round" />
                      {active && (
                        <line
                          x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                          stroke="#fde047" strokeWidth={nodeSize * 0.07} strokeLinecap="round"
                          strokeDasharray="2 10" filter="url(#glow)" className="edge-flow"
                        />
                      )}
                    </g>
                  );
                }),
            )}
          </svg>

          {maze.map(n => {
            const p = pos(n);
            const isTarget = validSet.has(n.id);
            const dim = choosing && !isTarget && n.id !== current?.currentNodeId;
            const isEnd = n.letter === 'END';
            const isStart = n.letter === 'START';
            const size = isEnd ? nodeSize * 1.45 : nodeSize;
            return (
              <motion.button
                key={n.id}
                type="button"
                disabled={!isTarget}
                onClick={() => isTarget && onNodeClick(n.id)}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: isTarget ? 1.12 : 1, opacity: dim ? 0.4 : 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0 }}
                whileTap={isTarget ? { scale: 0.95 } : undefined}
                className={`tile absolute flex items-center justify-center ${isTarget ? 'tile-target cursor-pointer' : ''} ${isEnd ? 'tile-end' : ''} ${isStart ? 'tile-start' : ''}`}
                style={{
                  left: p.x - size / 2,
                  top: p.y - size / 2,
                  width: size,
                  height: size,
                  borderRadius: isEnd ? '50%' : size * 0.3,
                }}
                aria-label={typeof n.letter === 'string' ? n.letter : ''}
              >
                {isEnd ? (
                  <Menorah className="w-[78%] h-[78%]" lit={9} />
                ) : isStart ? (
                  <span className="font-bold text-emerald-300" style={{ fontSize: size * 0.22 }}>התחלה</span>
                ) : (
                  <span
                    className={`font-display font-black leading-none ${isTarget ? 'text-amber-200' : 'text-indigo-100'}`}
                    style={{ fontSize: size * 0.5, textShadow: isTarget ? '0 0 14px rgba(253,224,71,.9)' : '0 2px 8px rgba(0,0,0,.5)' }}
                  >
                    {n.letter}
                  </span>
                )}
                {n.bonus && (
                  <span
                    className="absolute -top-1.5 -left-1.5 grid place-items-center rounded-full bg-slate-950/80 ring-1 ring-white/20 shadow-lg"
                    style={{ width: size * 0.42, height: size * 0.42, fontSize: size * 0.24 }}
                    title={BONUS_INFO[n.bonus].label}
                  >
                    {BONUS_INFO[n.bonus].emoji}
                  </span>
                )}
              </motion.button>
            );
          })}

          {/* Player tokens (animated between tiles) */}
          {players.map(pl => {
            const n = maze[pl.currentNodeId];
            const here = players.filter(o => o.currentNodeId === pl.currentNodeId);
            const idx = here.findIndex(o => o.id === pl.id);
            const tok = nodeSize * 0.46;
            const p = pos(n);
            const angle = here.length > 1 ? (idx / here.length) * Math.PI * 2 - Math.PI / 2 : 0;
            const r = here.length > 1 ? nodeSize * 0.38 : 0;
            const ox = Math.cos(angle) * r;
            const oy = Math.sin(angle) * r - (here.length > 1 ? 0 : nodeSize * 0.42);
            const color = PLAYER_COLORS[pl.colorIndex];
            const isCurrent = pl.id === currentPlayerId;
            return (
              <motion.div
                key={`pl-${pl.id}`}
                className="absolute pointer-events-none z-20"
                initial={false}
                animate={{ left: p.x + ox - tok / 2, top: p.y + oy - tok / 2, scale: isCurrent ? 1.15 : 0.9 }}
                transition={{ type: 'spring', stiffness: 170, damping: 17 }}
                style={{ width: tok, height: tok }}
              >
                {isCurrent && <span className="absolute inset-0 rounded-full animate-ping" style={{ background: color.glow }} />}
                <div
                  className={`relative w-full h-full rounded-full bg-gradient-to-br ${color.grad} grid place-items-center font-bold text-white ring-2 ring-white/90`}
                  style={{ fontSize: tok * 0.48, boxShadow: `0 4px 14px ${color.glow}` }}
                >
                  {pl.isBot ? '🤖' : pl.name.charAt(0)}
                </div>
              </motion.div>
            );
          })}
        </>
      )}
    </div>
  );
};

export default GameBoard;
