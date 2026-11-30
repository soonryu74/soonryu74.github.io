import React from "react";
import "@fontsource/nanum-pen-script/400.css";
import "@fontsource/gowun-batang/400.css";
import "@fontsource/gowun-batang/700.css";
import { AbsoluteFill, Img, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, clamp, ease } from "../ui";

/* 편지·우편 콘셉트 디자인 부품 */

export const PEN = '"Nanum Pen Script", cursive';
export const BATANG = '"Gowun Batang", serif';
export const K = {
  paper: "#f1e7d2",
  paper2: "#e7dabf",
  kraft: "#c7a070",
  ink: "#1b2233",
  dim: "rgba(27,34,51,0.64)",
  red: "#d8412f",
  blue: "#2c4fa3",
  teal: "#0d8f8c",
  yellow: "#ffd23f",
  night: "#0b1530",
  white: "#fffdf7",
};

// 손글씨·바탕 글꼴은 유니코드 구간별 파일이라, 렌더 전에 전부 불러 둔다
if (typeof document !== "undefined") {
  const h = delayRender("letter-fonts");
  document.fonts.ready
    .then(() => Promise.all(Array.from(document.fonts).filter((f) => /Nanum Pen|Gowun/.test(f.family)).map((f) => f.load().catch(() => undefined))))
    .catch(() => undefined)
    .then(() => continueRender(h));
}

export const photo = (n: string) => staticFile(`story/photos/${n}.jpg`);
export const cover = (n: string) => staticFile(`story/covers/${n}.jpg`);
export const pop = (f: number, fps: number, delay = 0, damping = 13, stiffness = 170) => spring({ frame: f - delay, fps, config: { damping, stiffness } });
export const fade = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

/** 종이 배경 */
export const Paper: React.FC<{ tone?: "paper" | "kraft" | "night" | "red" | "teal"; lines?: boolean; airmail?: boolean }> = ({ tone = "paper", lines, airmail }) => {
  const f = useCurrentFrame();
  const base = { paper: K.paper, kraft: K.kraft, night: K.night, red: K.red, teal: K.teal }[tone];
  const dark = tone === "night";
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -200, background: dark ? `radial-gradient(1000px 800px at ${30 + Math.sin(f / 80) * 8}% 30%, #1d3c8055, transparent 70%)` : `radial-gradient(1100px 800px at ${28 + Math.sin(f / 90) * 6}% 22%, rgba(255,255,255,0.55), transparent 70%), radial-gradient(1000px 800px at 85% 90%, rgba(120,80,30,0.16), transparent 70%)` }} />
      {lines ? <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(44,79,163,0.13) 2px, transparent 2px)", backgroundSize: "100% 92px", backgroundPosition: "0 150px" }} /> : null}
      {tone === "red" || tone === "teal" ? <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(0,0,0,0.16) 2.4px, transparent 2.8px)", backgroundSize: "16px 16px", maskImage: "linear-gradient(120deg, transparent 20%, black 100%)", WebkitMaskImage: "linear-gradient(120deg, transparent 20%, black 100%)" }} /> : null}
      <div style={{ position: "absolute", inset: -256, backgroundImage: `url(${staticFile("story/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(Math.floor(f / 2) * 97) % 512}px ${(Math.floor(f / 2) * 53) % 512}px`, opacity: dark ? 0.1 : 0.13, mixBlendMode: dark ? "screen" : "multiply" }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: dark ? "inset 0 0 300px 60px rgba(0,0,0,0.6)" : "inset 0 0 260px 40px rgba(110,70,20,0.22)" }} />
      {airmail ? <Airmail /> : null}
    </AbsoluteFill>
  );
};

/** 항공우편 줄무늬 테두리 */
export const Airmail: React.FC<{ w?: number }> = ({ w = 22 }) => {
  const g = `repeating-linear-gradient(135deg, ${K.red} 0 26px, ${K.white} 26px 52px, ${K.blue} 52px 78px, ${K.white} 78px 104px)`;
  const s: React.CSSProperties = { position: "absolute", background: g };
  return (
    <>
      <div style={{ ...s, left: 0, right: 0, top: 0, height: w }} />
      <div style={{ ...s, left: 0, right: 0, bottom: 0, height: w }} />
      <div style={{ ...s, left: 0, top: 0, bottom: 0, width: w }} />
      <div style={{ ...s, right: 0, top: 0, bottom: 0, width: w }} />
    </>
  );
};

/** 장면 진입 + 느린 카메라 움직임 */
export const Stage: React.FC<{ dir?: number; dur?: number; children: React.ReactNode }> = ({ dir = 1, dur = 120, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: ease });
  const t = f / dur;
  return <AbsoluteFill style={{ transform: `translateX(${(1 - p) * dir * 150}px) scale(${1.06 - p * 0.06 + t * 0.03}) rotate(${(1 - p) * dir * 1.2 + (t - 0.5) * dir * 0.5}deg)`, opacity: fade(f, 0, 4) }}>{children}</AbsoluteFill>;
};

/** 우체국 소인: 날짜 도장 */
export const Postmark: React.FC<{ date: string; size?: number; color?: string; delay?: number; rot?: number; style?: React.CSSProperties }> = ({ date, size = 280, color = K.blue, delay = 0, rot = -12, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 11, stiffness: 260 } });
  const id = React.useId().replace(/:/g, "");
  if (f < delay) return null;
  return (
    <div style={{ width: size * 1.7, height: size, transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: Math.min(1, p * 2) * 0.86, mixBlendMode: "multiply", ...style }}>
      <svg width={size * 1.7} height={size} viewBox="0 0 340 200">
        <defs>
          <path id={`t${id}`} d="M 22 100 A 78 78 0 0 1 178 100" />
          <path id={`b${id}`} d="M 30 100 A 70 70 0 0 0 170 100" />
        </defs>
        <circle cx={100} cy={100} r={92} fill="none" stroke={color} strokeWidth={5} />
        <circle cx={100} cy={100} r={60} fill="none" stroke={color} strokeWidth={2.5} />
        <text fontFamily={FONT} fontWeight={900} fontSize={17} fill={color} letterSpacing={3}>
          <textPath href={`#t${id}`} startOffset="50%" textAnchor="middle">
            감염병위기관리국
          </textPath>
        </text>
        <text fontFamily={FONT} fontWeight={900} fontSize={16} fill={color} letterSpacing={6}>
          <textPath href={`#b${id}`} startOffset="50%" textAnchor="middle">
            2026
          </textPath>
        </text>
        <text x={100} y={114} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={date.length > 5 ? 34 : 42} fill={color} letterSpacing={-1.5}>
          {date}
        </text>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M 200 ${56 + i * 22} q 18 -12 36 0 t 36 0 t 36 0 t 30 0`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
        ))}
      </svg>
    </div>
  );
};

/** 마스킹테이프 */
const Tape: React.FC<{ style: React.CSSProperties; color?: string }> = ({ style, color = "rgba(255,210,63,0.82)" }) => (
  <div style={{ position: "absolute", width: 150, height: 44, background: color, boxShadow: "0 2px 6px rgba(0,0,0,0.12)", backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0 6px, transparent 6px 12px)", ...style }} />
);

/** 테이프로 붙인 사진 (원본을 자르거나 고치지 않는다) */
export const Taped: React.FC<{ file: string; w: number; rot?: number; tape?: string; style?: React.CSSProperties }> = ({ file, w, rot = 0, tape, style }) => (
  <div style={{ position: "relative", transform: `rotate(${rot}deg)`, ...style }}>
    <div style={{ background: K.white, padding: Math.round(w * 0.018), paddingBottom: Math.round(w * 0.018), boxShadow: "0 28px 70px rgba(60,40,10,0.38), 0 2px 4px rgba(60,40,10,0.2)" }}>
      <Img src={photo(file)} style={{ width: w, display: "block" }} />
    </div>
    <Tape color={tape} style={{ left: -46, top: -14, transform: "rotate(-32deg)", width: w * 0.16, height: w * 0.045 }} />
    <Tape color={tape} style={{ right: -46, top: -14, transform: "rotate(30deg)", width: w * 0.16, height: w * 0.045 }} />
  </div>
);

/** 형광펜으로 칠한 굵은 제목 */
export const Marker: React.FC<{ text: string; size: number; delay?: number; color?: string; hl?: number[]; hlColor?: string; align?: "left" | "center" }> = ({ text, size, delay = 0, color = K.ink, hl = [], hlColor = K.yellow, align = "left" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ textAlign: align }}>
      {text.split("\n").map((l, i) => {
        const p = spring({ frame: f - delay - i * 5, fps, config: { damping: 200 } });
        const w = interpolate(f, [delay + 12 + i * 5, delay + 24 + i * 5], [0, 100], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: "0.12em" }}>
            <span style={{ position: "relative", display: "inline-block", transform: `translateY(${(1 - p) * 106}%)` }}>
              {hl.includes(i) ? <span style={{ position: "absolute", left: "-3%", bottom: "8%", height: "44%", width: `${w * 1.06}%`, background: hlColor, transform: "skewX(-10deg) rotate(-0.8deg)", borderRadius: 4 }} /> : null}
              <span style={{ position: "relative", fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -size * 0.047, lineHeight: 1.16, whiteSpace: "nowrap" }}>{l}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
};

/** 손으로 그린 동그라미 (그려지는 애니메이션) */
export const Scribble: React.FC<{ w: number; h: number; delay?: number; color?: string; stroke?: number; style?: React.CSSProperties }> = ({ w, h, delay = 0, color = K.red, stroke = 9, style }) => {
  const f = useCurrentFrame();
  const len = 2400;
  const d = interpolate(f, [delay, delay + 16], [len, 0], { ...clamp, easing: ease });
  return (
    <svg width={w} height={h} viewBox="0 0 400 200" preserveAspectRatio="none" style={{ position: "absolute", overflow: "visible", ...style }}>
      <path d="M 372 86 C 392 28 268 6 176 12 C 82 18 10 52 14 106 C 18 168 132 192 226 186 C 322 180 396 146 384 86 C 376 46 330 24 284 18" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

/** 손으로 그은 밑줄 */
export const Underline: React.FC<{ w: number; delay?: number; color?: string; style?: React.CSSProperties }> = ({ w, delay = 0, color = K.red, style }) => {
  const f = useCurrentFrame();
  const len = 900;
  const d = interpolate(f, [delay, delay + 12], [len, 0], { ...clamp, easing: ease });
  return (
    <svg width={w} height={36} viewBox="0 0 400 36" preserveAspectRatio="none" style={{ display: "block", overflow: "visible", ...style }}>
      <path d="M 6 18 C 80 4 150 30 220 14 S 340 10 394 20 M 30 30 C 140 20 260 30 370 26" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={d} vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

/** 우표 */
export const Stamp: React.FC<{ w: number; color: string; children: React.ReactNode; rot?: number }> = ({ w, color, children, rot = 0 }) => {
  const h = w * 1.22;
  const r = 13;
  return (
    <div style={{ width: w, height: h, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 18px 30px rgba(60,40,10,0.4))" }}>
      <div
        style={{
          width: w,
          height: h,
          background: K.white,
          padding: 26,
          boxSizing: "border-box",
          WebkitMaskImage: `radial-gradient(circle ${r}px at ${r * 2}px ${r * 2}px, transparent 98%, black 100%)`,
          WebkitMaskSize: `${r * 4}px ${r * 4}px`,
          WebkitMaskPosition: `-${r * 2}px -${r * 2}px`,
          maskImage: `radial-gradient(circle ${r}px at ${r * 2}px ${r * 2}px, transparent 98%, black 100%)`,
          maskSize: `${r * 4}px ${r * 4}px`,
          maskPosition: `-${r * 2}px -${r * 2}px`,
        }}
      >
        <div style={{ width: "100%", height: "100%", background: color, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.2) 2px, transparent 2.6px)", backgroundSize: "14px 14px" }} />
          <div style={{ position: "relative", textAlign: "center" }}>{children}</div>
        </div>
      </div>
    </div>
  );
};

/** 종이 클립 */
export const Clip: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <svg width={54} height={130} viewBox="0 0 54 130" style={{ position: "absolute", ...style }}>
    <path d="M 14 34 V 96 a 13 13 0 0 0 26 0 V 26 a 20 20 0 0 0 -40 0 V 100" fill="none" stroke="#8c94a3" strokeWidth={6} strokeLinecap="round" transform="translate(7,6)" />
  </svg>
);

/** 붉은 도장 */
export const Seal: React.FC<{ size: number; delay?: number; rot?: number; children: React.ReactNode }> = ({ size, delay = 0, rot = -9, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 9, stiffness: 240 } });
  if (f < delay) return null;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", border: `${size * 0.035}px solid ${K.red}`, boxShadow: `inset 0 0 0 ${size * 0.022}px ${K.paper}, inset 0 0 0 ${size * 0.034}px ${K.red}`, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", color: K.red, transform: `rotate(${rot}deg) scale(${2.4 - p * 1.4})`, opacity: Math.min(1, p * 1.6) * 0.92, mixBlendMode: "multiply" }}>
      {children}
    </div>
  );
};
