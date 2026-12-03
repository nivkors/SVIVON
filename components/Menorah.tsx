import React from 'react';
import { motion } from 'framer-motion';

// Nine-branch hanukkiah. `lit` = how many candles are burning (shamash counts as one).
const Menorah: React.FC<{ className?: string; lit?: number; animate?: boolean }> = ({ className = '', lit = 9, animate = false }) => {
  const xs = [10, 20, 30, 40, 50, 60, 70, 80, 90];
  // Light the shamash first, then from right to left
  const order = [4, 8, 7, 6, 5, 3, 2, 1, 0];
  const isLit = (i: number) => order.indexOf(i) < lit;
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none">
      <defs>
        <linearGradient id="gold" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fef3c7" />
          <stop offset=".5" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id="flame" cx=".5" cy=".7" r=".6">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".4" stopColor="#fde047" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* Arms */}
      {[10, 20, 30, 40].map((x, i) => (
        <path key={x} d={`M${x} 46 Q${x} ${70 - i * 4} 50 ${70 - i * 4}`} stroke="url(#gold)" strokeWidth="3" strokeLinecap="round" />
      ))}
      {[60, 70, 80, 90].map((x, i) => (
        <path key={x} d={`M${x} 46 Q${x} ${58 + i * 4} 50 ${58 + i * 4}`} stroke="url(#gold)" strokeWidth="3" strokeLinecap="round" />
      ))}
      <path d="M50 30 V84 M34 92 H66 M40 84 H60" stroke="url(#gold)" strokeWidth="4" strokeLinecap="round" />
      {/* Cups + flames */}
      {xs.map((x, i) => {
        const top = i === 4 ? 30 : 46;
        return (
          <g key={x}>
            <rect x={x - 4} y={top - 3} width="8" height="4" rx="1.5" fill="url(#gold)" />
            {isLit(i) && (
              <motion.ellipse
                cx={x} cy={top - 10} rx="4" ry="8" fill="url(#flame)"
                initial={animate ? { scale: 0, opacity: 0 } : false}
                animate={{ scale: [1, 1.12, 0.95, 1], opacity: 1 }}
                transition={{
                  scale: { duration: 1.2 + (i % 3) * 0.3, repeat: Infinity, ease: 'easeInOut' },
                  opacity: { delay: animate ? 0.3 + order.indexOf(i) * 0.18 : 0 },
                }}
                style={{ transformOrigin: `${x}px ${top - 3}px`, filter: 'drop-shadow(0 0 4px #fbbf24)' }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default Menorah;
