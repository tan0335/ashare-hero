import React from "react";

const WIDTH = 1920;
const HEIGHT = 1080;

// 身后高楼林立的天际线：楼底与前景楼顶平台衔接，楼群向上拔起，
// 最高的摩天楼直插天际，营造「孤身立于高楼之巅」的远景感。
const BASE_Y = 640; // 楼底（与人物所站楼顶平台衔接，被前景遮住）

export const Skyline: React.FC = () => {
  // 高楼大厦：高度跨度大，密集错落
  const buildings = [
    { x: -20, w: 90, h: 210 },
    { x: 60, w: 70, h: 150 },
    { x: 140, w: 120, h: 300 },
    { x: 268, w: 62, h: 180 },
    { x: 338, w: 96, h: 260 },
    { x: 442, w: 74, h: 160 },
    { x: 524, w: 140, h: 330 },
    { x: 672, w: 80, h: 210 },
    { x: 760, w: 116, h: 290 },
    { x: 884, w: 66, h: 170 },
    { x: 958, w: 100, h: 250 },
    { x: 1066, w: 78, h: 190 },
    { x: 1152, w: 150, h: 320 },
    { x: 1310, w: 72, h: 200 },
    { x: 1390, w: 110, h: 280 },
    { x: 1508, w: 84, h: 180 },
    { x: 1600, w: 132, h: 300 },
    { x: 1740, w: 70, h: 210 },
    { x: 1818, w: 120, h: 250 },
  ];

  // 稀疏的窗灯
  const lights: { x: number; y: number }[] = [];
  for (const b of buildings) {
    const cols = Math.max(1, Math.floor(b.w / 30));
    const rows = Math.max(1, Math.floor(b.h / 36));
    for (let r = 1; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r * 7 + c * 13 + Math.floor(b.x)) % 7 < 2) {
          lights.push({
            x: b.x + 14 + c * 30 + ((b.x * 31) % 9),
            y: BASE_Y - b.h + 20 + r * 36,
          });
        }
      }
    }
  }

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
      {buildings.map((b, i) => (
        <g key={i}>
          {/* 楼体 */}
          <rect
            x={b.x}
            y={BASE_Y - b.h}
            width={b.w}
            height={b.h}
            fill="rgba(8,11,16,0.94)"
          />
          {/* 楼顶天际线微亮（轮廓光） */}
          <rect
            x={b.x}
            y={BASE_Y - b.h}
            width={b.w}
            height={3}
            fill="rgba(96,126,170,0.18)"
          />
        </g>
      ))}
      {lights.map((l, i) => (
        <rect
          key={i}
          x={l.x}
          y={l.y}
          width={3}
          height={4}
          fill="rgba(186,230,253,0.14)"
        />
      ))}
    </svg>
  );
};
