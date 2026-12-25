import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

const WIDTH = 1920;
const HEIGHT = 1080;

const SILHOUETTE = "#05070a";
const EMBER = "#ff7a3c";

// 楼顶平台线：人物站在高楼边缘（远景）
const ROOF_Y = 620;

// 人物面向左（画面左），斜对镜头，远景全身剪影。
// 关键节点坐标：
//   头顶 (1240, 270)  ·  鼻尖 (1140, 372)  ·  下巴 (1166, 425)
//   肩 (1240, 500)    ·  手放下 (1275, 545)  ·  嘴/烟 (1150, 396)

export const Rooftop: React.FC = () => {
  const frame = useCurrentFrame();

  // ===== 抽烟动作时间轴（300 帧 = 10s）=====
  //   0–70    ：叼着烟，深吸一口（烟头火星最亮）
  //   70–110  ：右手抬起，从嘴里取出香烟
  //   110–160 ：右手夹着烟，缓缓放下
  //   160–270 ：嘴里吐出烟雾，飘散
  const lift = interpolate(frame, [70, 110], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const lower = interpolate(frame, [110, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  // 手的位置：放下(1) — 嘴边(0) — 放下(1)
  const handProg = 1 - lift + lower; // 1 表示完全放下，0 表示在嘴边
  const handX = interpolate(handProg, [0, 1], [1150, 1275]);
  const handY = interpolate(handProg, [0, 1], [398, 545]);

  // 肘的位置：抬起时屈肘在身前，放下时自然下垂
  const elbowX = interpolate(handProg, [0, 1], [1205, 1282]);
  const elbowY = interpolate(handProg, [0, 1], [480, 520]);

  // 香烟位置：叼着时在嘴，取出后跟随手
  const cigHeld = interpolate(frame, [110, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cigX = interpolate(cigHeld, [0, 1], [1150, handX]);
  const cigY = interpolate(cigHeld, [0, 1], [396, handY - 8]);
  // 烟的角度：横叼(0°) → 手夹微垂
  const cigAngle = interpolate(cigHeld, [0, 1], [0, 18]);

  // 烟头火星亮度：深吸时最亮，其余时间微亮
  const inhale = interpolate(frame, [20, 50, 70], [0.6, 1, 0.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const emberPulse = interpolate(frame % 60, [0, 30, 60], [0.75, 1, 0.75], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 呼吸/颤抖（压抑的起伏）
  const bob = Math.sin(frame / 26) * 1.4;

  // 风吹头发的相位
  const wind = frame * 0.22;

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", inset: 0 }}>
      {/* 楼顶平台（人物脚下，远景） */}
      <rect x={0} y={ROOF_Y} width={WIDTH} height={HEIGHT - ROOF_Y} fill="#05070a" />
      <rect x={0} y={ROOF_Y} width={WIDTH} height={4} fill="#141a22" />
      {/* 远处护栏 */}
      <rect x={0} y={ROOF_Y - 34} width={WIDTH} height={34} fill="#0a0e14" opacity={0.85} />

      {/* 人物背后的冷色背光 */}
      <radialGradient id="backlight" cx="50%" cy="45%" r="58%">
        <stop offset="0%" stopColor="rgba(96,126,170,0.38)" />
        <stop offset="55%" stopColor="rgba(60,82,120,0.15)" />
        <stop offset="100%" stopColor="rgba(30,42,66,0)" />
      </radialGradient>
      <rect x={880} y={160} width={520} height={540} fill="url(#backlight)" />

      {/* ===== 人物（远景侧面剪影，含轻微起伏） ===== */}
      <g style={{ transform: `translateY(${bob}px)` }}>
        {/* 左臂（垂在身侧，微后摆） */}
        <path
          d={`M 1228 506 L ${1216 + Math.sin(wind) * 2} 585`}
          stroke={SILHOUETTE}
          strokeWidth={22}
          strokeLinecap="round"
          fill="none"
        />

        {/* 腿（侧身站立，两条略错开） */}
        <line x1={1202} y1={572} x2={1192} y2={ROOF_Y} stroke={SILHOUETTE} strokeWidth={28} strokeLinecap="round" />
        <line x1={1230} y1={576} x2={1238} y2={ROOF_Y} stroke={SILHOUETTE} strokeWidth={28} strokeLinecap="round" />

        {/* 躯干（侧身、驼背、低头） */}
        <path
          d="M 1228 470
             C 1202 488 1186 500 1180 512
             C 1172 528 1174 546 1184 560
             L 1200 580
             L 1252 582
             L 1272 560
             C 1278 540 1280 510 1270 492
             C 1260 474 1246 468 1228 470
             Z"
          fill={SILHOUETTE}
        />

        {/* 头 + 侧脸（面向左，微微前倾低头） */}
        <path
          d="M 1240 274
             C 1216 268 1194 272 1180 288
             C 1172 298 1168 306 1162 318
             C 1156 330 1150 340 1146 350
             C 1142 360 1138 366 1140 372
             C 1142 378 1146 382 1152 386
             C 1154 389 1156 392 1157 396
             C 1155 401 1157 406 1160 409
             C 1158 415 1160 421 1166 425
             C 1172 431 1178 435 1188 438
             C 1202 444 1216 447 1228 448
             C 1246 446 1258 436 1266 420
             C 1278 396 1280 366 1274 344
             C 1268 314 1256 288 1240 274
             Z"
          fill={SILHOUETTE}
        />

        {/* ===== 头发：被风吹着向后（右）飘 ===== */}
        <Hair wind={wind} />

        {/* 香烟：叼着 → 取出跟随手 */}
        <g
          style={{
            transform: `translate(${cigX}px, ${cigY}px) rotate(${cigAngle}deg)`,
            transformOrigin: "0px 0px",
          }}
        >
          <line x1={0} y1={0} x2={-24} y2={-7} stroke="#0f141b" strokeWidth={4.5} strokeLinecap="round" />
          {/* 火星 */}
          <circle cx={-24} cy={-7} r={3.4} fill={EMBER} opacity={emberPulse * inhale} />
          <circle cx={-24} cy={-7} r={9} fill={EMBER} opacity={0.22 * emberPulse} style={{ filter: "blur(3px)" }} />
        </g>

        {/* 右手臂（取烟动作：抬起 → 放下） */}
        <path
          d={`M 1256 500 L ${elbowX} ${elbowY} L ${handX} ${handY}`}
          fill="none"
          stroke={SILHOUETTE}
          strokeWidth={22}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 手（简化为一小段，跟随手位） */}
        <circle cx={handX} cy={handY} r={12} fill={SILHOUETTE} />
      </g>

      {/* ===== 烟雾：嘴里吐出（取烟后） ===== */}
      <Exhale frame={frame} originX={1150} originY={400} />
    </svg>
  );
};

// 被风吹向后飘的几绺头发
const Hair: React.FC<{ wind: number }> = ({ wind }) => {
  // 每绺从头顶/后脑勺出发，向右后飘，幅度随相位不同
  const strands = [
    { fx: 1240, fy: 276, len: 78, amp: 6, phase: 0 },
    { fx: 1252, fy: 302, len: 104, amp: 10, phase: 1.3 },
    { fx: 1268, fy: 342, len: 92, amp: 8, phase: 2.6 },
    { fx: 1256, fy: 362, len: 70, amp: 5, phase: 3.9 },
  ];

  return (
    <g>
      {strands.map((s, i) => {
        const sway = Math.sin(wind + s.phase) * s.amp;
        const x1 = s.fx + s.len * 0.5;
        const x2 = s.fx + s.len;
        const y1 = s.fy - 6 + sway * 0.4;
        const y2 = s.fy + 10 + sway;
        return (
          <path
            key={i}
            d={`M ${s.fx} ${s.fy} Q ${x1} ${y1} ${x2} ${y2}`}
            fill="none"
            stroke={SILHOUETTE}
            strokeWidth={13 - i * 1.5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

// 从嘴里吐出的烟雾，取烟后缓缓升起、向右飘散
const Exhale: React.FC<{ frame: number; originX: number; originY: number }> = ({
  frame,
  originX,
  originY,
}) => {
  const start = 160; // 开始吐烟
  const cycle = 150;
  const puffs = [0, 1, 2, 3, 4];

  return (
    <g>
      {puffs.map((p) => {
        const local = frame - start - p * (cycle / puffs.length);
        if (local < 0) return null;
        const progress = Math.min(local / cycle, 1);
        const rise = Easing.out(Easing.quad)(progress) * 170;
        const drift = progress * 150;
        const size = 6 + progress * 40;
        const opacity = interpolate(
          progress,
          [0, 0.15, 0.75, 1],
          [0, 0.2, 0.09, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );

        return (
          <circle
            key={p}
            cx={originX + drift}
            cy={originY - rise}
            r={size}
            fill="#9fb3c8"
            opacity={opacity}
            style={{ filter: "blur(6px)" }}
          />
        );
      })}
    </g>
  );
};
