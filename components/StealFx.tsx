import React from 'react';
import { motion } from 'framer-motion';

interface Pt { x: number; y: number }

interface Props {
  node: Pt;
  thief: Pt;
  victims: Pt[];
  thiefColor: string;
  nodeSize: number;
  boardW: number;
  thiefName: string;
  victimNames: string[];
}

// Timeline (s): token lands ~0.4 → impact/shockwave → coins arc to the thief ~0.65-1.45 → sparkle burst
const IMPACT = 0.4;
const FLY = 0.65;
const FLY_DUR = 0.8;

const Coin: React.FC<{ size: number }> = ({ size }) => (
  <div
    className="rounded-full grid place-items-center font-black"
    style={{
      width: size,
      height: size,
      fontSize: size * 0.5,
      color: '#78350f',
      background: 'radial-gradient(circle at 35% 30%, #fffbeb 0%, #fde047 30%, #f59e0b 70%, #b45309 100%)',
      boxShadow: '0 0 18px rgba(251,191,36,.9), inset 0 -3px 0 rgba(120,53,15,.35)',
      border: '2px solid #fef3c7',
    }}
  >
    ₪
  </div>
);

const StealFx: React.FC<Props> = ({ node, thief, victims, thiefColor, nodeSize, boardW, thiefName, victimNames }) => {
  const coin = nodeSize * 0.5;
  const arc = nodeSize * 1.8;
  const landAt = FLY + FLY_DUR + (victims.length - 1) * 0.15;

  // Keep the comic burst inside the board
  const burstW = Math.min(260, boardW - 16);
  const burstX = Math.max(8, Math.min(node.x - burstW / 2, boardW - burstW - 8));
  const burstY = Math.max(4, node.y - nodeSize * 2.6);

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {/* Impact flash */}
      <motion.div
        className="absolute rounded-full"
        style={{ left: node.x - nodeSize, top: node.y - nodeSize, width: nodeSize * 2, height: nodeSize * 2, background: 'radial-gradient(circle, #fff 0%, rgba(253,224,71,.8) 30%, transparent 70%)' }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.6, 2], opacity: [0, 1, 0] }}
        transition={{ delay: IMPACT, duration: 0.45 }}
      />
      {/* Shockwave rings */}
      {[0, 0.12].map(d => (
        <motion.div
          key={d}
          className="absolute rounded-full"
          style={{ left: node.x - nodeSize / 2, top: node.y - nodeSize / 2, width: nodeSize, height: nodeSize, border: `4px solid ${thiefColor}`, boxShadow: `0 0 20px ${thiefColor}` }}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 3.4, opacity: [0, 1, 0] }}
          transition={{ delay: IMPACT + d, duration: 0.7, ease: 'easeOut' }}
        />
      ))}
      {/* Speed lines */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.div
            key={`l${i}`}
            className="absolute h-[3px] rounded-full origin-left"
            style={{ left: node.x, top: node.y, width: nodeSize * 0.9, background: `linear-gradient(90deg, transparent, ${i % 2 ? '#fde047' : thiefColor})`, rotate: `${(a * 180) / Math.PI}deg` }}
            initial={{ x: 0, scaleX: 0, opacity: 0 }}
            animate={{ x: [nodeSize * 0.3, nodeSize * 0.9], scaleX: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={{ delay: IMPACT + 0.05, duration: 0.5, ease: 'easeOut' }}
          />
        );
      })}

      {/* Comic "חטיפה!" burst */}
      <motion.div
        className="absolute flex flex-col items-center"
        style={{ left: burstX, top: burstY, width: burstW }}
        initial={{ scale: 0, rotate: -25, opacity: 0 }}
        animate={{ scale: [0, 1.35, 1, 1, 0.6], rotate: [-25, -6, -8, -8, -8], opacity: [0, 1, 1, 1, 0] }}
        transition={{ delay: IMPACT + 0.05, duration: 2, times: [0, 0.15, 0.25, 0.85, 1] }}
      >
        <div className="relative grid place-items-center" style={{ width: nodeSize * 2.6, height: nodeSize * 1.5 }}>
          <div
            className="absolute inset-0"
            style={{
              background: '#fde047',
              clipPath: 'polygon(50% 0%,61% 22%,85% 8%,78% 33%,100% 38%,80% 55%,96% 78%,70% 72%,62% 100%,50% 78%,36% 100%,30% 72%,4% 80%,20% 55%,0% 36%,23% 32%,15% 6%,39% 22%)',
              filter: `drop-shadow(0 0 12px ${thiefColor})`,
            }}
          />
          <div className="absolute inset-[7%]" style={{ background: thiefColor, clipPath: 'polygon(50% 0%,61% 22%,85% 8%,78% 33%,100% 38%,80% 55%,96% 78%,70% 72%,62% 100%,50% 78%,36% 100%,30% 72%,4% 80%,20% 55%,0% 36%,23% 32%,15% 6%,39% 22%)' }} />
          <span
            className="relative font-display font-black text-white"
            style={{ fontSize: nodeSize * 0.48, WebkitTextStroke: '1.5px #1e1b4b', textShadow: '3px 3px 0 #1e1b4b' }}
          >
            חטיפה!
          </span>
        </div>
        <div className="mt-1 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20 whitespace-nowrap">
          🏴‍☠️ {thiefName} חטף/ה מ{victimNames.join(' ומ')}
        </div>
      </motion.div>

      {victims.map((v, i) => {
        const delay = FLY + i * 0.15;
        const midX = (v.x + thief.x) / 2;
        const topY = Math.min(v.y, thief.y) - arc;
        return (
          <React.Fragment key={i}>
            {/* -1 above the victim */}
            <motion.div
              className="absolute font-black text-rose-400 text-lg"
              style={{ left: v.x - 20, top: v.y - nodeSize * 0.5, width: 40, textAlign: 'center', textShadow: '0 2px 6px #000' }}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 1, 1, 0], y: -nodeSize * 0.9 }}
              transition={{ delay: IMPACT + 0.15, duration: 1.3 }}
            >
              -1🪙
            </motion.div>
            {/* Coin + ghost trail flying in an arc to the thief */}
            {[0.09, 0.05, 0].map((lag, k) => (
              <motion.div
                key={k}
                className="absolute"
                style={{ left: -coin / 2, top: -coin / 2, opacity: k === 2 ? 1 : 0.35 - k * 0.1 }}
                initial={{ x: v.x, y: v.y, scale: 0 }}
                animate={{
                  x: [v.x, midX, thief.x],
                  y: [v.y, topY, thief.y],
                  scale: [0.4, 1.5, 0.7],
                  rotateY: [0, 540, 1080],
                }}
                transition={{ delay: delay + lag, duration: FLY_DUR, ease: 'easeInOut', times: [0, 0.5, 1] }}
              >
                <motion.div initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: delay + lag + FLY_DUR, duration: 0.15 }}>
                  <Coin size={coin} />
                </motion.div>
              </motion.div>
            ))}
          </React.Fragment>
        );
      })}

      {/* Sparkle burst + "+N" at the thief */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const d = nodeSize * (0.7 + (i % 3) * 0.2);
        return (
          <motion.div
            key={`s${i}`}
            className="absolute rounded-full"
            style={{ left: thief.x - 4, top: thief.y - 4, width: 8, height: 8, background: i % 2 ? '#fde047' : '#fff', boxShadow: '0 0 10px #fbbf24' }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: [0, 1, 0], scale: [0, 1.4, 0.3] }}
            transition={{ delay: landAt, duration: 0.6, ease: 'easeOut' }}
          />
        );
      })}
      <motion.div
        className="absolute font-black text-amber-300 text-2xl"
        style={{ left: thief.x - 40, top: thief.y - nodeSize * 0.6, width: 80, textAlign: 'center', textShadow: '0 0 12px rgba(251,191,36,.9), 0 2px 4px #000' }}
        initial={{ opacity: 0, y: 0, scale: 0.5 }}
        animate={{ opacity: [0, 1, 1, 0], y: -nodeSize, scale: [0.5, 1.3, 1, 1] }}
        transition={{ delay: landAt, duration: 1 }}
      >
        +{victims.length}🪙
      </motion.div>
    </div>
  );
};

export default StealFx;
