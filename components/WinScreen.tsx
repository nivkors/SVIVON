import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { RotateCcw, Home, Share2 } from 'lucide-react';
import { Player } from '../types';
import { PLAYER_COLORS } from '../constants';
import Menorah from './Menorah';

interface Props {
  winner: Player;
  players: Player[];
  onRematch: () => void;
  onHome: () => void;
}

const WinScreen: React.FC<Props> = ({ winner, players, onRematch, onHome }) => {
  useEffect(() => {
    const colors = ['#fde047', '#fbbf24', '#a78bfa', '#38bdf8', '#ffffff'];
    const end = Date.now() + 2200;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
    setTimeout(() => confetti({ particleCount: 140, spread: 100, origin: { y: 0.45 }, colors, scalar: 1.1 }), 900);
  }, []);

  const color = PLAYER_COLORS[winner.colorIndex];
  const ranking = [...players].sort((a, b) => (a.id === winner.id ? -1 : b.id === winner.id ? 1 : b.coins - a.coins));

  const share = async () => {
    const text = `🕎 ${winner.name} ניצח/ה במבוך הסביבונים! בואו לשחק:`;
    const url = window.location.origin;
    if (navigator.share) {
      try { await navigator.share({ text, url }); } catch { /* cancelled */ }
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 backdrop-blur-md p-4">
      <motion.div
        initial={{ scale: 0.85, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', damping: 18 }}
        className="glass-strong rounded-[2rem] p-6 md:p-8 w-full max-w-md text-center"
      >
        <Menorah className="w-44 h-44 mx-auto -mt-2 drop-shadow-[0_0_40px_rgba(251,191,36,.45)]" lit={9} animate />
        <p className="text-amber-300 font-bold tracking-wide text-sm">נס גדול היה פה!</p>
        <h2 className="font-display text-4xl md:text-5xl font-black mt-1" style={{ color: color.hex, textShadow: `0 0 30px ${color.glow}` }}>
          {winner.name}
        </h2>
        <p className="text-slate-300 mt-1">הדליק/ה את החנוכייה ראשון/ה {winner.isBot ? '🤖' : '🏆'}</p>

        <div className="mt-5 space-y-1.5 text-right">
          {ranking.map((p, i) => {
            const c = PLAYER_COLORS[p.colorIndex];
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1 + i * 0.12 }}
                className="flex items-center gap-3 rounded-2xl bg-white/5 ring-1 ring-white/10 px-3 py-2"
              >
                <span className="w-5 text-slate-400 font-bold">{i === 0 ? '👑' : i + 1}</span>
                <span className={`w-6 h-6 rounded-full bg-gradient-to-br ${c.grad}`} />
                <span className="flex-1 font-bold text-white truncate">{p.name}</span>
                <span className="text-xs text-slate-400">{p.moves} צעדים</span>
                <span className="text-sm font-bold text-amber-300 tabular-nums">🪙{p.coins}</span>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-[1fr_auto_auto] gap-2">
          <motion.button whileTap={{ scale: 0.96 }} onClick={onRematch} className="btn-primary py-3.5 text-lg">
            <RotateCcw size={20} />
            עוד סיבוב
          </motion.button>
          <button onClick={share} className="btn-ghost px-4" title="שתפו">
            <Share2 size={20} />
          </button>
          <button onClick={onHome} className="btn-ghost px-4" title="מסך ראשי">
            <Home size={20} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default WinScreen;
