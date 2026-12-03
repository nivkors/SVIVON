import React from 'react';
import { motion } from 'framer-motion';
import { Player } from '../types';
import { PLAYER_COLORS } from '../constants';

const PlayerBar: React.FC<{ players: Player[]; currentId: number }> = ({ players, currentId }) => (
  <div className="flex gap-1.5 md:gap-2 overflow-x-auto no-scrollbar p-1">
    {players.map(p => {
      const c = PLAYER_COLORS[p.colorIndex];
      const active = p.id === currentId;
      return (
        <motion.div
          key={p.id}
          layout
          animate={{ opacity: active ? 1 : 0.6, scale: active ? 1 : 0.95 }}
          className="relative flex items-center gap-2 rounded-full pl-3 pr-1 py-1 shrink-0 bg-slate-900/60 border-2"
          style={{ borderColor: active ? c.hex : 'rgba(255,255,255,.08)', boxShadow: active ? `0 0 18px -4px ${c.glow}` : 'none' }}
        >
          <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${c.grad} grid place-items-center text-xs font-bold text-white ring-1 ring-white/70`}>
            {p.isBot ? '🤖' : p.name.charAt(0)}
          </div>
          <span className="text-xs md:text-sm font-bold text-white max-w-[5.5rem] truncate">{p.name}</span>
          {active && <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full text-slate-950" style={{ background: c.hex }}>בתור</span>}
          <motion.span key={p.coins} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="text-xs font-bold text-amber-300 tabular-nums">
            🪙{p.coins}
          </motion.span>
        </motion.div>
      );
    })}
  </div>
);

export default PlayerBar;
