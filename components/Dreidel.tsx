import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { DreidelLetter } from '../types';

interface DreidelProps {
  spinning: boolean;
  result: DreidelLetter | null;
  size?: number;
  idle?: boolean;
  showcase?: boolean; // slow continuous twirl for the home screen
}

const FACES: { letter: DreidelLetter; angle: number }[] = [
  { letter: 'נ', angle: 0 },
  { letter: 'ג', angle: 90 },
  { letter: 'ה', angle: 180 },
  { letter: 'פ', angle: 270 },
];

const targetFor = (letter: DreidelLetter) => -FACES.find(f => f.letter === letter)!.angle;

const Dreidel: React.FC<DreidelProps> = ({ spinning, result, size = 64, idle = true, showcase = false }) => {
  const [rotation, setRotation] = useState(0);
  const [duration, setDuration] = useState(0);
  const rotationRef = useRef(0);

  useEffect(() => {
    if (spinning) {
      // Wind up: many fast turns
      const next = rotationRef.current - 360 * 7;
      rotationRef.current = next;
      setDuration(1.6);
      setRotation(next);
    } else if (result) {
      // Ease out and land exactly on the result face
      const cur = rotationRef.current;
      const rem = ((cur % 360) + 360) % 360; // 0..359 (positive)
      const want = ((targetFor(result) % 360) + 360) % 360;
      let diff = want - rem;
      if (diff > 0) diff -= 360;
      const next = cur + diff - 720;
      rotationRef.current = next;
      setDuration(1.6);
      setRotation(next);
    }
  }, [spinning, result]);

  const half = size / 2;
  const tip = size * 0.8;
  const triH = Math.sqrt(half * half + tip * tip);
  const tilt = (Math.atan(half / tip) * 180) / Math.PI;

  const face: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: size,
    height: size,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: size * 0.08,
    background: 'linear-gradient(145deg, #6d28d9 0%, #4c1d95 45%, #2e1065 100%)',
    boxShadow: 'inset 0 0 0 2px #fcd34d, inset 0 0 18px rgba(0,0,0,0.55)',
    backfaceVisibility: 'hidden',
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size * 1.8, height: size * 2.5, perspective: 700 }}>
      <motion.div
        className="relative"
        style={{ width: size, height: size, transformStyle: 'preserve-3d', marginTop: -size * 0.3 }}
        animate={{
          rotateY: showcase ? [0, -360] : rotation,
          rotateX: -14,
          rotateZ: spinning ? [0, 5, -5, 0] : 0,
          y: !spinning && !result && idle ? [0, -size * 0.12, 0] : 0,
        }}
        transition={{
          rotateY: showcase ? { duration: 9, repeat: Infinity, ease: 'linear' } : { duration, ease: spinning ? [0.4, 0, 0.8, 0.6] : [0.1, 0.8, 0.25, 1] },
          rotateZ: spinning ? { duration: 0.18, repeat: Infinity } : { duration: 0.4 },
          y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
          rotateX: { duration: 0.4 },
        }}
      >
        {/* Handle (two crossed planes so it keeps its volume while turning) */}
        {[0, 90].map(a => (
          <div
            key={a}
            className="absolute left-1/2 top-0 rounded-t-full"
            style={{
              width: size * 0.2,
              height: size * 0.62,
              marginLeft: -size * 0.1,
              transform: `translateY(${-size * 0.55}px) rotateY(${a}deg)`,
              background: 'linear-gradient(90deg, #a16207, #fde68a 45%, #ca8a04)',
            }}
          />
        ))}
        {/* Lid */}
        <div
          style={{
            position: 'absolute', width: size, height: size,
            transform: `rotateX(90deg) translateZ(${half}px)`,
            background: 'radial-gradient(circle, #fde68a 0 18%, #7c3aed 22%, #3b0764 100%)',
            boxShadow: 'inset 0 0 0 2px #fcd34d',
          }}
        />
        {/* Letter faces */}
        {FACES.map(f => (
          <div key={f.letter} style={{ ...face, transform: `rotateY(${f.angle}deg) translateZ(${half}px)` }}>
            <span
              style={{
                fontSize: size * 0.56,
                fontWeight: 900,
                fontFamily: '"Frank Ruhl Libre", serif',
                background: 'linear-gradient(180deg, #fffbeb 0%, #fcd34d 50%, #b45309 100%)',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 1px 0 rgba(0,0,0,.5))',
                lineHeight: 1,
              }}
            >
              {f.letter}
            </span>
            <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-[inherit] bg-gradient-to-b from-white/25 to-transparent" />
          </div>
        ))}
        {/* Pyramid tip */}
        {FACES.map(f => (
          <div
            key={`t-${f.letter}`}
            style={{
              position: 'absolute', top: size, left: 0, width: size, height: triH,
              transformOrigin: 'top center',
              transform: `rotateY(${f.angle}deg) translateZ(${half}px) rotateX(-${tilt}deg)`,
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              background: 'linear-gradient(180deg, #5b21b6, #1e0a3c)',
              borderTop: '2px solid #fcd34d',
            }}
          />
        ))}
      </motion.div>
      {/* Floor glow / shadow */}
      <div
        className={`absolute rounded-[100%] blur-md transition-all duration-300 ${spinning ? 'scale-125 opacity-50' : 'opacity-70'}`}
        style={{ bottom: size * 0.1, width: size * 1.1, height: size * 0.22, background: 'radial-gradient(closest-side, rgba(250,204,21,.45), transparent)' }}
      />
    </div>
  );
};

export default Dreidel;
