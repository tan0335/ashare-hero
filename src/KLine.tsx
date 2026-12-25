import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Candle, priceBounds } from "./data";

const WIDTH = 1920;
const HEIGHT = 1080;

const GREEN = "#34d399"; // A股：绿=跌
const RED = "#f87171"; // 红=涨
const GRID = "rgba(148,163,184,0.12)";

type Props = {
  candles: Candle[];
};

export const KLine: React.FC<Props> = ({ candles }) => {
  const frame = useCurrentFrame();

  const { max, min } = priceBounds(candles);
  const pad = (max - min) * 0.04;
  const yMax = max + pad;
  const yMin = min - pad * 0.2;

  // 图表压在天空上部，底部紧贴城市天际线（最后一根K线砸向城市底板）
  const left = 140;
  const right = WIDTH - 130;
  const top = 80;
  const bottom = 432;
  const chartW = right - left;
  const chartH = bottom - top;

  const xFor = (i: number) => left + (i / (candles.length - 1)) * chartW;
  const yFor = (p: number) => top + ((yMax - p) / (yMax - yMin)) * chartH;

  const candleW = Math.min(30, (chartW / candles.length) * 0.5);

  const floorY = yFor(min);
  const revealStep = 4.2;
  const revealStart = 8;

  // 最后一根（细长崩盘阴线）出现后向下砸向城市底板
  const crashIndex = candles.length - 1;
  const crashAppear = revealStart + crashIndex * revealStep;
  const crashDrop = interpolate(
    frame,
    [crashAppear, crashAppear + 30],
    [-52, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    },
  );

  // 砸中城市底板时的闪光
  const floorFlash = interpolate(
    frame,
    [crashAppear + 24, crashAppear + 36, crashAppear + 62],
    [0, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
      {/* 网格横线 */}
      {[0, 1, 2, 3, 4].map((k) => {
        const y = top + (k / 4) * chartH;
        const price = yMax - (k / 4) * (yMax - yMin);
        return (
          <g key={k}>
            <line x1={left} y1={y} x2={right} y2={y} stroke={GRID} strokeWidth={1} />
            <text
              x={right + 18}
              y={y + 4}
              fill="rgba(148,163,184,0.45)"
              fontSize={20}
              fontFamily="SimHei, sans-serif"
            >
              {price.toFixed(0)}
            </text>
          </g>
        );
      })}

      {/* K线 */}
      {candles.map((c, i) => {
        const appearFrame = revealStart + i * revealStep;
        const opacity = interpolate(frame, [appearFrame, appearFrame + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const scaleY = interpolate(
          frame,
          [appearFrame, appearFrame + 8],
          [0.15, 1],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.out(Easing.cubic),
          },
        );

        const isUp = c.close >= c.open;
        const color = isUp ? RED : GREEN;
        const bodyTop = yFor(Math.max(c.open, c.close));
        const bodyBottom = yFor(Math.min(c.open, c.close));
        const bodyH = Math.max(1.5, bodyBottom - bodyTop);
        const cx = xFor(i);
        const cy = (bodyTop + bodyBottom) / 2;

        const isCrash = i === crashIndex;
        const translateY = isCrash ? crashDrop : 0;
        // 最后一根：细长箱体（更窄、更长）
        const thisW = isCrash ? candleW * 0.5 : candleW;

        return (
          <g
            key={i}
            opacity={opacity}
            style={{
              transform: `translateY(${translateY}px)`,
              transformBox: "fill-box",
              transformOrigin: "center",
              filter: `drop-shadow(0 0 3px ${color})`,
            }}
          >
            {/* 影线——崩盘大阴线加粗，下影线砸向底板 */}
            <line
              x1={cx}
              y1={yFor(c.high)}
              x2={cx}
              y2={yFor(c.low)}
              stroke={color}
              strokeWidth={isCrash ? thisW * 0.5 : thisW * 0.22}
              opacity={0.9}
              strokeLinecap="round"
            />
            {/* 实体 */}
            <rect
              x={cx - thisW / 2}
              y={cy - (bodyH * scaleY) / 2}
              width={thisW}
              height={bodyH * scaleY}
              rx={1.5}
              fill={color}
            />
          </g>
        );
      })}

      {/* 城市底板（支撑线），被砸中时闪光 */}
      <g>
        <line
          x1={left}
          y1={floorY}
          x2={right}
          y2={floorY}
          stroke="rgba(239,68,68,0.85)"
          strokeWidth={2.5}
          strokeDasharray="10 8"
          opacity={0.5 + floorFlash * 0.5}
        />
        <line
          x1={left}
          y1={floorY}
          x2={right}
          y2={floorY}
          stroke="rgba(255,80,80,0.9)"
          strokeWidth={5}
          opacity={floorFlash * 0.5}
          style={{ filter: "blur(2px)" }}
        />
        <rect
          x={left}
          y={floorY + 2}
          width={right - left}
          height={bottom - floorY}
          fill="rgba(239,68,68,0.12)"
          opacity={floorFlash}
        />
      </g>
    </svg>
  );
};
