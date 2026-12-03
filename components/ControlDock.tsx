import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, SkipForward, RefreshCcw, Bot, Wand2, X } from 'lucide-react';
import { GameState, DREIDEL_LETTERS, DreidelLetter } from '../types';
import { PLAYER_COLORS, REROLL_COST, PICK_COST } from '../constants';
import { isNearEnd } from '../game';
import Dreidel from './Dreidel';

interface Props {
  state: GameState;
  onSpin: () => void;
  onManual: (l: DreidelLetter) => void;
  onReroll: () => void;
  onSkip: () => void;
  onBuy: (l: DreidelLetter) => void;
}

const ControlDock: React.FC<Props> = ({ state, onSpin, onManual, onReroll, onSkip, onBuy }) => {
  const { phase, players, currentPlayerIndex, event, maze, inputMethod, lastSpinResult } = state;
  const player = players[currentPlayerIndex];
  const color = PLAYER_COLORS[player.colorIndex];
  const physical = inputMethod === 'PHYSICAL' && !player.isBot;
  const nearEnd = isNearEnd(maze, player.currentNodeId);
  const human = !player.isBot;
  const canReroll = (phase === 'NOMOVE' || phase === 'CHOOSE') && player.coins >= REROLL_COST && human;
  const canPick = phase === 'IDLE' && player.coins >= PICK_COST && human;
  const [picking, setPicking] = useState(false);
  useEffect(() => setPicking(false), [state.turn, phase]);

  let hint = '';
  if (phase === 'IDLE') hint = player.isBot ? 'המחשב חושב...' : physical ? 'סובבו סביבון אמיתי ובחרו מה יצא' : 'לחצו לסובב!';
  else if (phase === 'SPINNING' || phase === 'SETTLING') hint = 'הסביבון מסתובב...';
  else if (phase === 'CHOOSE') hint = player.isBot ? 'המחשב בוחר...' : 'בחרו משבצת זוהרת';
  else if (phase === 'NOMOVE') hint = canReroll ? `אפשר לקנות סיבוב חוזר ב־${REROLL_COST}🪙 או לדלג` : 'התור עובר...';
  if (picking) hint = nearEnd ? 'ה׳ או פ׳ = נכנסים לחנוכייה!' : 'בחרו את האות שתרצו';

  return (
    <motion.div
      animate={{ borderColor: color.hex, boxShadow: `0 -8px 40px -6px ${color.glow}` }}
      transition={{ duration: 0.5 }}
      className="glass-strong border-2! rounded-t-[2rem] md:rounded-[2rem] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-4 w-full max-w-3xl mx-auto"
    >
      {/* Whose turn – big and unmistakable */}
      <motion.div
        key={`${state.turn}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2.5 mb-2"
      >
        <div
          className={`w-9 h-9 shrink-0 rounded-full bg-gradient-to-br ${color.grad} grid place-items-center font-bold text-white ring-2 ring-white`}
          style={{ boxShadow: `0 0 16px ${color.glow}` }}
        >
          {player.isBot ? '🤖' : player.name.charAt(0)}
        </div>
        <div className="text-xl md:text-2xl font-black leading-tight min-w-0">
          <span className="text-white/70 text-base md:text-lg font-bold">התור של </span>
          <span style={{ color: color.hex, textShadow: `0 0 18px ${color.glow}` }}>{player.name}</span>
        </div>
        <motion.div
          key={player.coins}
          initial={{ scale: 1.4 }}
          animate={{ scale: 1 }}
          className="ms-auto shrink-0 flex items-center gap-1 rounded-full bg-amber-400/15 ring-1 ring-amber-300/50 px-3 py-1 text-amber-200 font-black"
          title="המטבעות שלך"
        >
          🪙 <span className="tabular-nums">{player.coins}</span>
        </motion.div>
      </motion.div>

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
                {event ? `${event.emoji} ${event.text}` : '🎲 מוכנים?'}
              </motion.div>
            </AnimatePresence>
            <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              {player.isBot && <Bot size={12} />}
              {hint}
              {nearEnd && phase === 'IDLE' && <span className="text-amber-300 font-bold">· צריך ה׳ או פ׳!</span>}
            </div>
          </div>

          <div className="flex items-center gap-2 min-h-[3rem]">
            {picking ? (
              <>
                <div className="grid grid-cols-4 gap-2 flex-1">
                  {DREIDEL_LETTERS.map(l => {
                    const wins = nearEnd && (l === 'ה' || l === 'פ');
                    return (
                      <motion.button
                        key={l}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => onBuy(l)}
                        className={`h-12 rounded-2xl font-display text-2xl font-black ring-2 ${wins ? 'bg-amber-300 text-slate-950 ring-amber-100 shadow-[0_0_20px_rgba(251,191,36,.6)]' : 'bg-violet-600/40 text-amber-200 ring-amber-300/50'}`}
                      >
                        {l}
                      </motion.button>
                    );
                  })}
                </div>
                <button onClick={() => setPicking(false)} className="btn-ghost w-12 h-12 shrink-0" title="ביטול">
                  <X size={18} />
                </button>
              </>
            ) : (
              <>
                {phase === 'IDLE' && human && !physical && (
                  <motion.button
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onSpin}
                    className="btn-primary flex-1 py-3 text-lg min-w-0"
                    style={{ background: `linear-gradient(180deg, #fff 0%, ${color.hex} 60%)`, boxShadow: `0 10px 30px -8px ${color.glow}, inset 0 -3px 0 rgba(0,0,0,.25)` }}
                  >
                    <RotateCw size={20} className="shrink-0" />
                    <span className="truncate">{player.name}, סובב/י!</span>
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

                {phase === 'NOMOVE' && canReroll && (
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

      {/* Coin shop – always visible to humans so it's obvious what coins are for */}
      {human && !picking && (phase === 'IDLE' || phase === 'CHOOSE' || phase === 'NOMOVE') && (
        <div className="grid grid-cols-2 gap-2 mt-2.5">
          <CoinAction
            icon={<RefreshCcw size={15} />}
            label="סיבוב חוזר"
            cost={REROLL_COST}
            coins={player.coins}
            enabled={canReroll}
            when={phase === 'IDLE' ? 'אחרי הסיבוב' : undefined}
            onClick={onReroll}
          />
          <CoinAction
            icon={<Wand2 size={15} />}
            label={nearEnd ? 'לקנות ה׳ ולנצח' : 'לבחור אות'}
            cost={PICK_COST}
            coins={player.coins}
            enabled={canPick}
            highlight={canPick && nearEnd}
            when={phase !== 'IDLE' ? 'לפני הסיבוב' : undefined}
            onClick={() => setPicking(true)}
          />
        </div>
      )}
    </motion.div>
  );
};

interface CoinActionProps {
  icon: React.ReactNode;
  label: string;
  cost: number;
  coins: number;
  enabled: boolean;
  highlight?: boolean;
  when?: string; // shown when the action exists but not in this phase
  onClick: () => void;
}

const CoinAction: React.FC<CoinActionProps> = ({ icon, label, cost, coins, enabled, highlight, when, onClick }) => {
  const missing = cost - coins;
  const sub = enabled ? 'לחצו לקנות' : when ? when : missing > 0 ? `חסרים ${missing}` : '';
  return (
    <motion.button
      whileTap={enabled ? { scale: 0.95 } : undefined}
      disabled={!enabled}
      onClick={onClick}
      animate={highlight ? { scale: [1, 1.04, 1] } : { scale: 1 }}
      transition={highlight ? { duration: 1, repeat: Infinity } : undefined}
      className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-right transition ${
        enabled
          ? highlight
            ? 'bg-amber-300 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,.55)]'
            : 'bg-amber-400/20 text-amber-100 ring-1 ring-amber-300/60 hover:bg-amber-400/30'
          : 'bg-white/[.04] text-slate-400 ring-1 ring-white/10'
      }`}
    >
      <span className="shrink-0 opacity-80">{icon}</span>
      <span className="flex-1 min-w-0 leading-tight">
        <span className="block text-[13px] font-bold truncate">{label}</span>
        <span className={`block text-[11px] truncate ${enabled ? 'opacity-80' : 'text-slate-500'}`}>{sub}</span>
      </span>
      <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-black ${enabled ? (highlight ? 'bg-slate-950/15' : 'bg-amber-300/25') : 'bg-white/5 text-slate-500'}`}>
        {cost}🪙
      </span>
    </motion.button>
  );
};

export default ControlDock;
