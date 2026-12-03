import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Bot, User, ChevronDown } from 'lucide-react';
import { PLAYER_COLORS, BOT_NAMES, BONUS_INFO, REROLL_COST, PICK_COST } from '../constants';
import { Difficulty, InputMethod, PlayerConfig } from '../types';
import Dreidel from './Dreidel';
import { sound } from '../sound';

interface GameSetupProps {
  onStart: (players: PlayerConfig[], difficulty: Difficulty, inputMethod: InputMethod) => void;
}

const STORAGE_KEY = 'svivon-setup';

interface Saved {
  count: number;
  names: string[];
  bots: boolean[];
  difficulty: Difficulty;
  inputMethod: InputMethod;
}

const load = (): Saved => {
  const fallback: Saved = { count: 2, names: ['', '', '', ''], bots: [false, true, false, false], difficulty: 'EASY', inputMethod: 'DIGITAL' };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return fallback;
  }
};

function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { value: T; label: React.ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div className="relative grid rounded-2xl bg-white/5 p-1 ring-1 ring-white/10" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map(o => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => { sound.click(); onChange(o.value); }}
          className={`relative z-10 py-2.5 text-sm font-bold transition-colors ${value === o.value ? 'text-slate-950' : 'text-slate-300 hover:text-white'}`}
        >
          {value === o.value && (
            <motion.span layoutId={`seg-${options.map(x => x.value).join()}`} className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-br from-amber-200 to-amber-400 shadow-[0_4px_20px_rgba(251,191,36,.35)]" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
          )}
          {o.label}
        </button>
      ))}
    </div>
  );
}

const GameSetup: React.FC<GameSetupProps> = ({ onStart }) => {
  const saved = load();
  const [count, setCount] = useState(saved.count);
  const [names, setNames] = useState<string[]>(saved.names);
  const [bots, setBots] = useState<boolean[]>(saved.bots);
  const [difficulty, setDifficulty] = useState<Difficulty>(saved.difficulty);
  const [inputMethod, setInputMethod] = useState<InputMethod>(saved.inputMethod);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ count, names, bots, difficulty, inputMethod }));
  }, [count, names, bots, difficulty, inputMethod]);

  const humans = bots.slice(0, count).filter(b => !b).length;

  const start = () => {
    const players = Array.from({ length: count }, (_, i) => ({
      name: names[i].trim() || (bots[i] ? BOT_NAMES[i] : `שחקן ${i + 1}`),
      isBot: bots[i],
    }));
    onStart(players, difficulty, inputMethod);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 md:py-10 grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-6 md:gap-10 items-center">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center md:text-right flex flex-col items-center md:items-start">
        <div className="-my-4 md:-my-2">
          <Dreidel spinning={false} result={null} size={70} showcase />
        </div>
        <h1 className="font-display text-5xl md:text-7xl font-black leading-[1.05] bg-gradient-to-b from-amber-100 via-amber-300 to-amber-600 bg-clip-text text-transparent drop-shadow-[0_4px_30px_rgba(251,191,36,.35)]">
          מבוך<br className="hidden md:block" /> הסביבונים
        </h1>
        <p className="mt-3 text-slate-300/90 text-base md:text-lg max-w-sm">
          סובבו את הסביבון, דלגו בין האותיות, אספו דמי חנוכה – והראשון שמגיע לחנוכייה מנצח!
        </p>

        <button onClick={() => setShowRules(s => !s)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200">
          איך משחקים?
          <ChevronDown size={16} className={`transition-transform ${showRules ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {showRules && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-2 space-y-1.5 text-sm text-slate-300 text-right glass rounded-2xl px-4 py-3 w-full max-w-sm"
            >
              <li>🎲 סובבו – וזוזו למשבצת שכנה עם האות שיצאה.</li>
              <li>🃏 <b className="text-amber-200">ג׳</b> היא ג׳וקר – אפשר לזוז לכל שכן.</li>
              <li>🕎 לחנוכייה נכנסים רק עם <b className="text-amber-200">ה׳</b> או <b className="text-amber-200">פ׳</b>.</li>
              <li>{BONUS_INFO.GELT.emoji} {BONUS_INFO.GELT.label}</li>
              <li>{BONUS_INFO.JAR.emoji} {BONUS_INFO.JAR.label}</li>
              <li>{BONUS_INFO.SUFGANIYA.emoji} {BONUS_INFO.SUFGANIYA.label}</li>
              <li>💥 נוחתים על יריב? חוטפים ממנו מטבע.</li>
              <li className="pt-1 font-bold text-amber-200">💰 מה קונים במטבעות?</li>
              <li>🔄 {REROLL_COST}🪙 – סיבוב חוזר: לא אהבתם את האות? מסובבים שוב.</li>
              <li>🪄 {PICK_COST}🪙 – בוחרים אות בלי לסובב (ליד החנוכייה = ה׳ וניצחון!).</li>
            </motion.ul>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Settings card */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-[2rem] p-5 md:p-7 space-y-6">
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-400 tracking-wide">שחקנים</h2>
            <Segmented value={count} onChange={setCount} options={[2, 3, 4].map(n => ({ value: n, label: <span className="px-3">{n}</span> }))} />
          </div>
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {Array.from({ length: count }).map((_, i) => {
                const c = PLAYER_COLORS[i];
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-3 rounded-2xl bg-white/5 ring-1 ring-white/10 focus-within:ring-amber-300/60 px-3 py-2 transition">
                      <div className={`w-9 h-9 shrink-0 rounded-full bg-gradient-to-br ${c.grad} grid place-items-center text-white font-bold ring-2 ring-white/70`} style={{ boxShadow: `0 0 16px ${c.glow}` }}>
                        {bots[i] ? '🤖' : (names[i].trim().charAt(0) || i + 1)}
                      </div>
                      <input
                        type="text"
                        value={names[i]}
                        placeholder={bots[i] ? BOT_NAMES[i] : `שחקן ${i + 1}`}
                        onChange={e => setNames(ns => ns.map((n, j) => (j === i ? e.target.value : n)))}
                        maxLength={12}
                        className="flex-1 min-w-0 bg-transparent outline-none text-base text-white placeholder:text-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          // Keep at least one human at the table
                          if (!bots[i] && humans <= 1) return;
                          sound.click();
                          setBots(bs => bs.map((b, j) => (j === i ? !b : b)));
                        }}
                        className={`shrink-0 flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${bots[i] ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50' : 'bg-white/5 text-slate-400 ring-1 ring-white/10 hover:text-white'}`}
                        title="שחקן אנושי / מחשב"
                      >
                        {bots[i] ? <Bot size={14} /> : <User size={14} />}
                        {bots[i] ? 'מחשב' : 'אדם'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-400 tracking-wide mb-3">רמת קושי</h2>
          <Segmented
            value={difficulty}
            onChange={setDifficulty}
            options={[
              { value: 'EASY', label: 'קל' },
              { value: 'MEDIUM', label: 'בינוני' },
              { value: 'HARD', label: 'קשה' },
            ]}
          />
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-400 tracking-wide mb-3">סביבון</h2>
          <Segmented
            value={inputMethod}
            onChange={setInputMethod}
            options={[
              { value: 'DIGITAL', label: '📱 במשחק' },
              { value: 'PHYSICAL', label: '🪀 סביבון אמיתי' },
            ]}
          />
        </section>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => { sound.bonus(); start(); }}
          className="btn-primary w-full py-4 text-xl"
        >
          <Play size={22} fill="currentColor" />
          יאללה מתחילים!
        </motion.button>
      </motion.div>
    </div>
  );
};

export default GameSetup;
