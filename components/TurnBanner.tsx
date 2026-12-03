import React from 'react';
import { motion } from 'framer-motion';
import { Player } from '../types';
import { PLAYER_COLORS } from '../constants';

// Big "whose turn is it" announcement shown at the start of every turn
const TurnBanner: React.FC<{ player: Player; extra: boolean }> = ({ player, extra }) => {
  const c = PLAYER_COLORS[player.colorIndex];
  return (
    <motion.div
      className="fixed inset-0 z-40 grid place-items-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 backdrop-blur-md" style={{ background: `radial-gradient(circle at center, ${c.glow.replace('.65', '.3')}, rgba(5,4,13,.85) 65%)` }} />
      <motion.div
        initial={{ scale: 0.6, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 1.15, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="relative flex flex-col items-center gap-3 text-center"
      >
        <div
          className={`w-24 h-24 rounded-full bg-gradient-to-br ${c.grad} grid place-items-center text-5xl font-black text-white ring-4 ring-white`}
          style={{ boxShadow: `0 0 60px ${c.glow}` }}
        >
          {player.isBot ? '🤖' : player.name.charAt(0)}
        </div>
        <div className="text-lg font-bold text-white/80">{extra ? '🍩 עוד תור ל־' : 'התור של'}</div>
        <div className="font-display text-5xl md:text-6xl font-black" style={{ color: c.hex, textShadow: `0 0 30px ${c.glow}, 0 2px 0 rgba(0,0,0,.5)` }}>
          {player.name}
        </div>
        {!player.isBot && <div className="text-base font-bold text-white/90">🎲 תסובב/י את הסביבון!</div>}
      </motion.div>
    </motion.div>
  );
};

export default TurnBanner;
