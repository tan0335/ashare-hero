import React from "react";
import { useCurrentFrame } from "remotion";

const WIDTH = 1920;
const HEIGHT = 1080;

// 固定生成一批雨丝，按帧做下落循环，营造压抑氛围。
const DROPS = (() => {
  const arr: { x: number; y: number; len: number; speed: number; opacity: number }[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 90; i++) {
    arr.push({
      x: rand() * WIDTH,
      y: rand() * HEIGHT,
      len: 18 + rand() * 40,
      speed: 9 + rand() * 16,
      opacity: 0.05 + rand() * 0.12,
    });
  }
  return arr;
})();

export const Rain: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
      {DROPS.map((d, i) => {
        const offset = (frame * d.speed) % (HEIGHT + 200);
        const y = d.y + offset - 100;
        return (
          <line
            key={i}
            x1={d.x}
            y1={y}
            x2={d.x - d.len * 0.18}
            y2={y + d.len}
            stroke="rgba(160,190,215,1)"
            strokeWidth={1.1}
            opacity={d.opacity}
          />
        );
      })}
    </svg>
  );
};
