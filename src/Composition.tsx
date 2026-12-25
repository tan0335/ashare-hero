import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { generateCandles } from "./data";
import { KLine } from "./KLine";
import { Skyline } from "./Skyline";
import { Rooftop } from "./Rooftop";
import { Rain } from "./Rain";

const WIDTH = 1920;
const HEIGHT = 1080;
const FPS = 30;
const DURATION = 300; // 10 秒

const candles = generateCandles();

const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const fontFace = `
@font-face {
  font-family: 'SimHei';
  src: url('${staticFile("fonts/simhei.ttf")}') format('truetype');
  font-weight: normal;
  font-style: normal;
}
`;

export const MainVideo: React.FC = () => {
  const frame = useCurrentFrame();

  // 孤独悲凉：镜头极缓慢拉远，人物渐小、高楼渐显，最后定格
  const zoom = interpolate(frame, [0, DURATION], [1.12, 1.0], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const panY = interpolate(frame, [0, DURATION], [0, 8], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });

  // 开场淡入 / 结尾淡出
  const fadeIn = interpolate(frame, [0, 28], [0, 1], clamp);
  const fadeOut = interpolate(frame, [286, 300], [0, 1], clamp);
  const blackOverlay = Math.max(1 - fadeIn, fadeOut);

  // 左上指数标签
  const labelOpacity = interpolate(frame, [18, 40], [0, 1], clamp);

  // 冷色滤镜随剧情加重（悲凉）
  const gradeOpacity = interpolate(frame, [0, DURATION], [0.08, 0.22], clamp);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06090f",
        fontFamily: "SimHei, sans-serif",
      }}
    >
      <style>{fontFace}</style>

      {/* 主场景（相机运动） */}
      <AbsoluteFill
        style={{
          transform: `scale(${zoom}) translateY(${panY}px)`,
          transformOrigin: "52% 58%",
        }}
      >
        {/* 天空渐变 */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, #1b2942 0%, #111b2d 45%, #0e1726 100%)",
          }}
        />

        {/* K线背景（最后一根砸向城市底板） */}
        <KLine candles={candles} />

        {/* 城市高楼大厦剪影 */}
        <Skyline />

        {/* 楼顶 + 抽烟的人（远景、斜对镜头） */}
        <Rooftop />

        {/* 雨 */}
        <Rain />

        {/* 地平线薄雾 */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(15,23,42,0) 55%, rgba(15,23,42,0.55) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(8,12,20,0) 52%, rgba(1,3,6,0.74) 100%)",
        }}
      />

      {/* 冷色滤镜 */}
      <AbsoluteFill
        style={{
          background: "rgba(22,38,66,1)",
          mixBlendMode: "multiply",
          opacity: gradeOpacity,
        }}
      />

      {/* 黑场淡入淡出 */}
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: blackOverlay }} />

      {/* 左上：指数标签 */}
      <div
        style={{
          position: "absolute",
          top: 88,
          left: 110,
          opacity: labelOpacity,
          display: "flex",
          alignItems: "baseline",
          gap: 18,
        }}
      >
        <span
          style={{
            fontSize: 42,
            color: "#e2e8f0",
            letterSpacing: 5,
            fontWeight: 700,
          }}
        >
          上证指数
        </span>
        <span style={{ fontSize: 26, color: "#64748b", letterSpacing: 2 }}>
          SH.000001
        </span>
      </div>

      {/* 背景音乐《真英雄》：把 mp3 放到 public/audio/zhenyingxiong.mp3 后取消注释 */}
      {/* <Audio src={staticFile("audio/zhenyingxiong.mp3")} volume={0.85} /> */}
    </AbsoluteFill>
  );
};

export const MyComposition: React.FC = () => {
  return (
    <Composition
      id="AShareRooftop"
      component={MainVideo}
      durationInFrames={DURATION}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
