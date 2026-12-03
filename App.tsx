import React, { useEffect, useReducer, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, Volume2, VolumeX } from 'lucide-react';
import { Difficulty, InputMethod, PlayerConfig } from './types';
import { reducer, INITIAL_STATE, randomLetter, pickBotMove, isNearEnd } from './game';
import { sound } from './sound';
import GameSetup from './components/GameSetup';
import GameBoard from './components/GameBoard';
import ControlDock from './components/ControlDock';
import PlayerBar from './components/PlayerBar';
import WinScreen from './components/WinScreen';
import TurnBanner from './components/TurnBanner';
import { PLAYER_COLORS, PICK_COST } from './constants';

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" className="text-[#25D366]">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
  </svg>
);

const CreditsFooter = () => (
  <div className="flex items-center justify-center gap-2 py-2 text-[11px] text-slate-500 hover:text-slate-400 transition-colors">
    <span>נבנה ע״י niv</span>
    <span className="opacity-30">|</span>
    <a href="https://wa.me/972508430796" target="_blank" rel="noopener noreferrer" className="hover:opacity-80" title="שלח הודעה בוואטסאפ">
      <WhatsAppIcon />
    </a>
  </div>
);

// Timings (ms)
const SPIN_MS = 1600;
const SETTLE_MS = 1650;
const LAND_MS = 950;
const STEAL_MS = 2500; // room for the heist animation
const NOMOVE_MS = 2300;
const BOT_THINK_MS = 900;

const App: React.FC = () => {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [muted, setMuted] = useState(sound.isMuted());
  const { phase } = state;
  const player = state.players[state.currentPlayerIndex];
  const playing = phase !== 'SETUP';
  const color = player ? PLAYER_COLORS[player.colorIndex] : null;

  // Announce every new turn with a big banner
  const [banner, setBanner] = useState<{ turn: number; extra: boolean } | null>(null);
  useEffect(() => {
    if (!playing || !state.turn) return;
    const extra = state.event?.emoji === '🍩';
    setBanner({ turn: state.turn, extra });
    sound.turn();
    const t = window.setTimeout(() => setBanner(null), player?.isBot ? 1000 : 1400);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.turn, state.round, playing]);

  // ---- Phase machine timers ----
  useEffect(() => {
    let t: number | undefined;
    const after = (ms: number, fn: () => void) => { t = window.setTimeout(fn, ms); };
    const canReroll = player && player.coins >= 2;

    switch (phase) {
      case 'SPINNING': after(SPIN_MS, () => dispatch({ type: 'SETTLE' })); break;
      case 'SETTLING': after(SETTLE_MS, () => dispatch({ type: 'RESOLVE' })); break;
      case 'LANDED': after(state.steal ? STEAL_MS : LAND_MS, () => dispatch({ type: 'NEXT_TURN' })); break;
      case 'IDLE':
        if (player?.isBot) {
          // Bots buy the winning letter when standing at the menorah's gate
          const buy = player.coins >= PICK_COST && isNearEnd(state.maze, player.currentNodeId);
          after(BOT_THINK_MS + 900, () => dispatch(buy ? { type: 'BUY_LETTER', letter: 'ה' } : { type: 'SPIN', result: randomLetter() }));
        }
        break;
      case 'CHOOSE':
        if (player?.isBot) after(BOT_THINK_MS, () => dispatch({ type: 'MOVE', nodeId: pickBotMove(state) }));
        break;
      case 'NOMOVE':
        if (player?.isBot) after(BOT_THINK_MS + 400, () => dispatch(canReroll && Math.random() < 0.7 ? { type: 'REROLL' } : { type: 'NEXT_TURN' }));
        else if (!canReroll) after(NOMOVE_MS, () => dispatch({ type: 'NEXT_TURN' }));
        break;
    }
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, state.currentPlayerIndex, state.event?.id]);

  // ---- Sound effects ----
  const lastEvent = useRef<number | undefined>();
  useEffect(() => {
    if (phase === 'SPINNING') sound.spin();
    if (phase === 'NOMOVE') sound.fail();
    if (phase === 'FINISHED') sound.win();
    if (phase === 'LANDED') {
      sound.step();
      const e = state.event;
      if (state.steal) sound.steal();
      else if (e && e.id !== lastEvent.current && e.tone === 'good') setTimeout(() => (state.extraTurn ? sound.bonus() : sound.coin()), 120);
    }
    lastEvent.current = state.event?.id;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // ---- Back button leaves the game ----
  useEffect(() => {
    if (window.location.hash === '#game') window.history.replaceState(null, '', window.location.pathname);
    const onPop = () => dispatch({ type: 'RESET' });
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const start = (players: PlayerConfig[], difficulty: Difficulty, inputMethod: InputMethod) => {
    window.history.pushState({ game: true }, '', '#game');
    dispatch({ type: 'START', players, difficulty, inputMethod });
  };

  const goHome = () => {
    if (window.location.hash === '#game') window.history.back();
    else dispatch({ type: 'RESET' });
  };

  const toggleMute = () => {
    sound.setMuted(!muted);
    setMuted(!muted);
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden flex flex-col">
      <Backdrop />
      {playing && color && (
        <div
          className="pointer-events-none absolute inset-0 transition-[background] duration-700"
          style={{ background: `radial-gradient(ellipse at bottom, ${color.glow.replace('.65', '.28')}, transparent 60%)` }}
        />
      )}

      {!playing ? (
          <main className="relative z-10 flex-1 overflow-y-auto flex flex-col">
            <div className="flex-1 flex items-center">
              <GameSetup onStart={start} />
            </div>
            <CreditsFooter />
          </main>
        ) : (
          <motion.main
            key={`game-${state.round}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative z-10 flex-1 min-h-0 flex flex-col"
          >
            {/* HUD */}
            <header className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
              <div className="flex-1 min-w-0">
                <PlayerBar players={state.players} currentId={player?.id ?? -1} />
              </div>
              <button onClick={toggleMute} className="icon-btn" title={muted ? 'הפעל צליל' : 'השתק'}>
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button onClick={goHome} className="icon-btn" title="מסך ראשי">
                <Home size={18} />
              </button>
            </header>

            <div className="flex-1 min-h-0 px-2 md:px-6">
              <div className="w-full h-full max-w-6xl mx-auto">
                <GameBoard
                  maze={state.maze}
                  players={state.players}
                  currentPlayerId={player?.id ?? -1}
                  validNextNodes={state.validNextNodes}
                  choosing={phase === 'CHOOSE' && !player?.isBot}
                  steal={phase === 'LANDED' ? state.steal : null}
                  onNodeClick={id => dispatch({ type: 'MOVE', nodeId: id })}
                />
              </div>
            </div>

            <div className="md:pb-4 md:px-4">
              {player && (
                <ControlDock
                  state={state}
                  onSpin={() => dispatch({ type: 'SPIN', result: randomLetter() })}
                  onManual={l => dispatch({ type: 'MANUAL', result: l })}
                  onReroll={() => { sound.coin(); dispatch({ type: 'REROLL' }); }}
                  onBuy={l => { sound.bonus(); dispatch({ type: 'BUY_LETTER', letter: l }); }}
                  onSkip={() => dispatch({ type: 'NEXT_TURN' })}
                />
              )}
            </div>

            <AnimatePresence>
              {banner && player && phase !== 'FINISHED' && <TurnBanner key={banner.turn} player={player} extra={banner.extra} />}
            </AnimatePresence>

            {phase === 'FINISHED' && state.winner && (
              <WinScreen winner={state.winner} players={state.players} onRematch={() => dispatch({ type: 'REMATCH' })} onHome={goHome} />
            )}
          </motion.main>
        )}
    </div>
  );
};

// Animated aurora + twinkling stars
const Backdrop = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#1e1b4b_0%,#0b0a1f_55%,#05040d_100%)]" />
    <div className="aurora aurora-1" />
    <div className="aurora aurora-2" />
    <div className="aurora aurora-3" />
    <div className="stars" />
    <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><filter id=%22n%22><feTurbulence baseFrequency=%22.9%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22 opacity=%22.05%22/></svg>')] opacity-60 mix-blend-overlay" />
  </div>
);

export default App;
