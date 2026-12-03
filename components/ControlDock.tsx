import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, SkipForward, RefreshCcw, Bot } from 'lucide-react';
import { GameState, DREIDEL_LETTERS, DreidelLetter } from '../types';
import { PLAYER_COLORS, REROLL_COST } from '../constants';
import { isNearEnd } from '../game';
import Dreidel from './Dreidel';

interface Props {
  state: GameState;
  onSpin: () => void;
  onManual: (l: DreidelLetter) => void;
  onReroll: () => void;
  onSkip: () => void;
}

const ControlDock: React.FC<Props> = ({ state, onSpin, onManual, onReroll, onSkip }) => {
  const { phase, players, currentPlayerIndex, event, maze, inputMethod, lastSpinResult } = state;
  const player = players[currentPlayerIndex];
  const color = PLAYER_COLORS[player.colorIndex];
  const physical = inputMethod === 'PHYSICAL' && !player.isBot;
  const nearEnd = isNearEnd(maze, player.currentNodeId);
  const canReroll = phase === 'NOMOVE' && player.coins >= REROLL_COST && !player.isBot;

  let hint = '';
  if (phase === 'IDLE') hint = player.isBot ? 'המחשב חושב...' : physical ? 'סובבו סביבון אמיתי ובחרו מה יצא' : 'לחצו לסובב!';
  else if (phase === 'SPINNING' || phase === 'SETTLING') hint = 'הסביבון מסתובב...';
  else if (phase === 'CHOOSE') hint = player.isBot ? 'המחשב בוחר...' : 'בחרו משבצת זוהרת';
  else if (phase === 'NOMOVE') hint = canReroll ? 'לנסות שוב תמורת מטבעות?' : 'התור עובר...';

  return (
    <div className="glass-strong rounded-t-[2rem] md:rounded-[2rem] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-4 w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-3 md:gap-5">
        {/* Dreidel / result */}
        <div className="shrink-0 -my-6 md:-my-5" style={{ width: 92 }}>
          {physical ? (
            <div className="h-28 grid place-items-center">
              <AnimatePresence mode="wait">
                {lastSpinResult ? (
                  <motion.div
                    key={lastSpinResult}
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-900 ring-2 ring-amber-300 grid place-items-center font-display text-4xl font-black text-amber-200 shadow-[0_0_30px_rgba(251,191,36,.35)]"
                  >
                    {lastSpinResult}
                  </motion.div>
                ) : (
                  <span className="text-5xl">🪀</span>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="scale-[0.8] md:scale-100 origin-center">
              <Dreidel spinning={phase === 'SPINNING'} result={lastSpinResult} size={52} idle={phase === 'IDLE'} />
            </div>
          )}
        </div>

        {/* Message + actions */}
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="min-h-[2.75rem] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={event?.id ?? `p-${currentPlayerIndex}-${phase}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={`text-sm md:text-base font-bold leading-snug ${event?.tone === 'good' ? 'text-amber-200' : event?.tone === 'bad' ? 'text-rose-300' : 'text-white'}`}
              >
                {event ? `${event.emoji} ${event.text}` : <span style={{ color: color.hex }}>התור של {player.name}</span>}
              </motion.div>
            </AnimatePresence>
            <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              {player.isBot && <Bot size={12} />}
              {hint}
              {nearEnd && phase === 'IDLE' && <span className="text-amber-300 font-bold">· צריך ה׳ או פ׳!</span>}
            </div>
          </div>

          <div className="flex items-center gap-2 min-h-[3rem]">
            {phase === 'IDLE' && !player.isBot && !physical && (
              <motion.button
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onSpin}
                className="btn-primary flex-1 py-3 text-lg"
              >
                <RotateCw size={20} />
                סובב סביבון
              </motion.button>
            )}

            {phase === 'IDLE' && physical && (
              <div className="grid grid-cols-4 gap-2 flex-1">
                {DREIDEL_LETTERS.map(l => (
                  <motion.button
                    key={l}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => onManual(l)}
                    className="h-12 rounded-2xl bg-gradient-to-b from-violet-500/40 to-indigo-900/60 ring-1 ring-amber-300/50 font-display text-2xl font-black text-amber-200 hover:ring-amber-300"
                  >
                    {l}
                  </motion.button>
                ))}
              </div>
            )}

            {phase === 'NOMOVE' && !player.isBot && (
              <>
                {canReroll && (
                  <motion.button initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} whileTap={{ scale: 0.95 }} onClick={onReroll} className="btn-primary flex-1 py-3">
                    <RefreshCcw size={18} />
                    סיבוב חוזר · {REROLL_COST}🪙
                  </motion.button>
                )}
                {canReroll && (
                  <button onClick={onSkip} className="btn-ghost px-4 py-3">
                    <SkipForward size={18} />
                    דלג
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlDock;
