import React from "react";
import "@fontsource/nanum-pen-script/400.css";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, clamp, ease } from "../ui";

/*
 * 「너에게 들려주고 싶은 이야기」 — 2026 감염병위기관리국 연말 워크숍 (위기관리총괄과 박영준)
 * 음악: public/story/song.mp3 의 1분 2초(후렴 "너에게 주고 싶은 세 가지")부터 끝까지.
 * 약 132BPM. 모든 컷은 마디(4박 = 54.545프레임) 경계에 맞춘다.
 * 문구·숫자 출처는 STORY.md 참조 (질병관리청 보도자료 본문에서 확인한 값).
 */

export const FPS = 30;
const NOTICE = 120; // 표지 안내문 4초 (무음)
const M0 = NOTICE; // 음악 시작 프레임
const SONG_START = 62.0; // 초
const SONG_LEN = 157.8; // 초 (62.0 → 219.8)
export const STORY_TOTAL = NOTICE + Math.round(SONG_LEN * FPS);
const BAR = 54.545;
/** 마디 번호 → 프레임 */
const B = (bar: number) => Math.round(M0 + 15.6 + BAR * bar);

const NOTICE_TEXT = "본 영상은 AI를 사용해 2026년 감염병위기관리국 주요 활동을 선정하고 제작하였습니다.";
const PEN = '"Nanum Pen Script", cursive';
const K = { cream: "#f6f0e4", ink: "#161d2b", dim: "rgba(22,29,43,0.62)", coral: "#ff5a3c", teal: "#0b9a98", yellow: "#ffc233", navy: "#0c1730", white: "#fffdf8" };

// 손글씨 글꼴 미리 불러오기
const PEN_TEXT =
  "있잖아,올해우리참많은일이있었잖아.그얘기해주고싶었어하나둘셋먼저준비했늘현장에그리고끝내지켜냈이숫자뒤에는공항게이트서있던너상황실의불을키훈련장한가운데늦은밤보도자료를고치전부였고마워내년에도같이가자기억나세가지만할게들려이야2026년0123456789.";
if (typeof document !== "undefined") {
  const h = delayRender("pen");
  document.fonts
    .load(`400 80px "Nanum Pen Script"`, PEN_TEXT)
    .catch(() => undefined)
    .then(() => continueRender(h));
}

const photo = (n: string) => staticFile(`story/photos/${n}.jpg`);
const cover = (n: string) => staticFile(`story/covers/${n}.jpg`);
const ALL_PHOTOS = ["p0122", "p0202", "p0604", "p0610", "p0714", "p0616", "p0518", "p0921", "p0602a", "pun1", "p0202b", "p0604b", "p0610b", "p0714b", "p0616b", "p0518b", "p0921b", "pun3", "p0122b", "p0202c", "p0604c", "p0610c", "p0714c", "pun4"];

/* ───────── 공통 ───────── */
const Bg: React.FC<{ tone?: "cream" | "navy" | "coral" | "teal" | "yellow" }> = ({ tone = "cream" }) => {
  const f = useCurrentFrame();
  const base = { cream: K.cream, navy: K.navy, coral: K.coral, teal: K.teal, yellow: K.yellow }[tone];
  const a = tone === "cream" ? "#ffd9a8" : tone === "navy" ? "#1d3f86" : "#ffffff";
  const b = tone === "cream" ? "#bfe6df" : tone === "navy" ? "#0b9a98" : "#000000";
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -200, background: `radial-gradient(900px 700px at ${22 + Math.sin(f / 70) * 8}% ${26 + Math.cos(f / 90) * 8}%, ${a}${tone === "cream" ? "aa" : "33"}, transparent 70%), radial-gradient(900px 700px at ${80 + Math.cos(f / 80) * 7}% ${78 + Math.sin(f / 60) * 7}%, ${b}${tone === "cream" ? "88" : "26"}, transparent 70%)` }} />
      <div style={{ position: "absolute", inset: -256, backgroundImage: `url(${staticFile("story/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 97) % 512}px ${(f * 53) % 512}px`, opacity: tone === "cream" ? 0.05 : 0.07, mixBlendMode: "multiply" }} />
    </AbsoluteFill>
  );
};

/** 장면 진입: 빠르게 밀려 들어온다 */
const Whip: React.FC<{ dir?: number; children: React.ReactNode }> = ({ dir = 1, children }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: ease });
  return <AbsoluteFill style={{ transform: `translateX(${(1 - p) * dir * 140}px) scale(${1.05 - p * 0.05})`, opacity: interpolate(f, [0, 4], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};

const pop = (f: number, fps: number, delay = 0, damping = 13) => spring({ frame: f - delay, fps, config: { damping, stiffness: 170 } });

/** 사진 카드: 원본을 자르거나 고치지 않고 그대로 보여 준다 */
const Polaroid: React.FC<{ file: string; w: number; rot?: number; style?: React.CSSProperties }> = ({ file, w, rot = 0, style }) => (
  <div style={{ background: K.white, padding: Math.round(w * 0.016), borderRadius: 6, boxShadow: "0 30px 80px rgba(20,24,40,0.35), 0 2px 0 rgba(255,255,255,0.6) inset", transform: `rotate(${rot}deg)`, ...style }}>
    <Img src={photo(file)} style={{ width: w, display: "block" }} />
  </div>
);

const Big: React.FC<{ text: string; size: number; color?: string; delay?: number; align?: "left" | "center"; lh?: number }> = ({ text, size, color = K.ink, delay = 0, align = "left", lh = 1.14 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div>
      {text.split("\n").map((l, i) => {
        const p = spring({ frame: f - delay - i * 5, fps, config: { damping: 200 } });
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: "0.1em", textAlign: align }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color, letterSpacing: -size * 0.045, lineHeight: lh, transform: `translateY(${(1 - p) * 105}%)`, wordBreak: "keep-all" }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────── 장면 종류 ───────── */
type PhotoShotP = { file: string; date: string; head: string; sub: string; flip?: boolean; tone?: string };
const PhotoShot: React.FC<PhotoShotP & { dur: number }> = ({ file, date, head, sub, flip, dur, tone = K.coral }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = 1 + (f / dur) * 0.045;
  return (
    <AbsoluteFill>
      <Bg />
      <Whip dir={flip ? -1 : 1}>
        <div style={{ position: "absolute", left: flip ? 716 : 70, top: 178, transform: `scale(${z})`, transformOrigin: flip ? "right center" : "left center" }}>
          <Polaroid file={file} w={1100} rot={flip ? 1.3 : -1.3} />
        </div>
        <div style={{ position: "absolute", left: flip ? 90 : 1278, top: 250, width: 590 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, color: tone, letterSpacing: -6, lineHeight: 1, transform: `scale(${pop(f, fps, 3)})`, transformOrigin: "left bottom" }}>{date}</div>
          <div style={{ marginTop: 26 }}>
            <Big text={head} size={70} delay={7} />
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 29, color: K.dim, marginTop: 22, lineHeight: 1.45, letterSpacing: -0.5, wordBreak: "keep-all", opacity: interpolate(f, [16, 28], [0, 1], clamp) }}>{sub}</div>
        </div>
      </Whip>
    </AbsoluteFill>
  );
};

type PaperShotP = { cv: string; date: string; head: string; big: string; small: string; flip?: boolean; tone?: string };
const PaperShot: React.FC<PaperShotP & { dur: number }> = ({ cv, date, head, big, small, flip, dur, tone = K.teal }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 2, fps, config: { damping: 18 } });
  return (
    <AbsoluteFill>
      <Bg />
      <Whip dir={flip ? -1 : 1}>
        <div style={{ position: "absolute", left: flip ? 1150 : 150, top: 120, perspective: 1500 }}>
          <div style={{ width: 600, height: 848, background: "#fff", overflow: "hidden", borderRadius: 6, boxShadow: "0 40px 100px rgba(20,24,40,0.4)", transform: `rotateY(${(flip ? -1 : 1) * (16 - (f / dur) * 6)}deg) rotateZ(${(flip ? 1 : -1) * 2.5}deg) translateY(${(1 - p) * 100}px)` }}>
            <Img src={cover(cv)} style={{ width: 600, display: "block" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: flip ? 130 : 900, top: 190, width: 920 }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, color: tone, letterSpacing: -6, lineHeight: 1, transform: `scale(${pop(f, fps, 3)})`, transformOrigin: "left bottom" }}>{date}</div>
          <div style={{ marginTop: 24 }}>
            <Big text={head} size={78} delay={7} />
          </div>
          <div style={{ display: "inline-block", marginTop: 34, background: K.ink, color: K.cream, fontFamily: FONT, fontWeight: 900, fontSize: 60, padding: "14px 30px 16px", borderRadius: 10, letterSpacing: -2.5, transform: `scale(${pop(f, fps, 20)}) rotate(-1.5deg)`, transformOrigin: "left center", whiteSpace: "nowrap" }}>{big}</div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 28, color: K.dim, marginTop: 24, letterSpacing: -0.5, wordBreak: "keep-all", opacity: interpolate(f, [24, 36], [0, 1], clamp) }}>{small}</div>
        </div>
      </Whip>
    </AbsoluteFill>
  );
};

const NumShot: React.FC<{ big: string; small: string; tone: "coral" | "teal" | "yellow" | "navy" }> = ({ big, small, tone }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fg = tone === "yellow" ? K.ink : K.white;
  return (
    <AbsoluteFill>
      <Bg tone={tone} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${0.82 + pop(f, fps, 0, 11) * 0.18})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 188, color: fg, letterSpacing: -9, lineHeight: 1.05, textAlign: "center", whiteSpace: "pre-line" }}>{big}</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: fg, opacity: 0.85 * interpolate(f, [8, 18], [0, 1], clamp), marginTop: 26, letterSpacing: -1 }}>{small}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Chapter: React.FC<{ no: string; title: string; tone: "coral" | "teal" | "navy" }> = ({ no, title, tone }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg tone={tone} />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.85, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 190, color: K.yellow, lineHeight: 1, transform: `scale(${pop(f, fps, 0, 10)}) rotate(-4deg)` }}>{no}.</div>
        <div style={{ marginTop: 10 }}>
          <Big text={title} size={118} color={K.white} delay={8} align="center" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 손글씨 한 줄 + 사진 한 장 (도입부) */
const PenFlash: React.FC<{ file: string; line: string; flip?: boolean }> = ({ file, line, flip }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg />
      <Whip dir={flip ? -1 : 1}>
        <div style={{ position: "absolute", left: flip ? 760 : 110, top: 150, transform: `scale(${0.94 + pop(f, fps, 0, 14) * 0.06})` }}>
          <Polaroid file={file} w={1040} rot={flip ? 2.2 : -2.2} />
        </div>
        <div style={{ position: "absolute", left: flip ? 90 : 1200, top: 640, width: 700, fontFamily: PEN, fontSize: 150, color: K.ink, lineHeight: 1.05, transform: `rotate(${flip ? 2 : -2}deg) scale(${pop(f, fps, 6, 12)})`, transformOrigin: "left center" }}>{line}</div>
      </Whip>
    </AbsoluteFill>
  );
};

/* ───────── 개별 장면 ───────── */
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [6, 22], [0, 1], clamp), interpolate(f, [NOTICE - 12, NOTICE - 1], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ background: K.navy, alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: o }}>
      <div style={{ width: 110, height: 3, background: K.yellow, marginBottom: 40 }} />
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 44, color: K.cream, letterSpacing: -0.8, lineHeight: 1.65, textAlign: "center" }}>
        본 영상은 AI를 사용해 2026년 감염병위기관리국
        <br />
        주요 활동을 선정하고 제작하였습니다.
      </div>
    </AbsoluteFill>
  );
};

const TitleScene: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = 13.64;
  // 가사 "너에게 / 주고 싶은 / 세 가지"에 맞춰 세 덩어리가 차례로 나온다
  const parts: [string, number, string][] = [
    ["너에게", 4, K.coral],
    ["들려주고 싶은", 4 + beat * 3, K.ink],
    ["이야기", 4 + beat * 6, K.ink],
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
      {/* 흩어진 사진들 */}
      {["p0604", "p0714", "p0202", "p0610", "p0122", "p0616"].map((n, i) => {
        const p = pop(f, fps, 6 + i * 7, 15);
        const pos = [
          [60, 60, -7],
          [1440, 50, 6],
          [40, 700, 5],
          [1470, 720, -6],
          [760, -40, 3],
          [770, 830, -3],
        ][i];
        return (
          <div key={n} style={{ position: "absolute", left: pos[0], top: pos[1], opacity: 0.92, transform: `scale(${p}) translateY(${Math.sin(f / 30 + i) * 6}px)` }}>
            <Polaroid file={n} w={400} rot={pos[2]} />
          </div>
        );
      })}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ background: "rgba(246,240,228,0.9)", padding: "40px 80px 46px", borderRadius: 26, boxShadow: "0 30px 90px rgba(20,24,40,0.18)", textAlign: "center" }}>
          <div style={{ display: "flex", gap: 26, alignItems: "baseline", justifyContent: "center" }}>
            {parts.map(([t, d, c], i) => (
              <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 116, color: c, letterSpacing: -5.5, transform: `scale(${pop(f, fps, d, 11)})`, opacity: f >= d ? 1 : 0 }}>
                {t}
              </div>
            ))}
          </div>
          <div style={{ fontFamily: PEN, fontSize: 64, color: K.teal, marginTop: 6, opacity: interpolate(f, [beat * 9, beat * 9 + 10], [0, 1], clamp), transform: "rotate(-1.5deg)" }}>위기관리총괄과 박영준</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PILLARS = ["새로운 감염병 재난에 대비", "국민의 건강한 일상을 보호", "미래 환경변화에 대응"];
const DEPTS = ["위기관리총괄과", "검역정책과", "의료대응지원과", "비축물자관리과", "신종감염병대응과"];

const IntroA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <Whip>
        <div style={{ position: "absolute", left: 120, top: 150 }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: K.yellow, letterSpacing: 8 }}>2026년 질병관리청 업무계획</div>
          <div style={{ marginTop: 22 }}>
            <Big text={"‘건강한 국민,\n안전한 사회’"} size={150} color={K.white} delay={4} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 120, right: 120, top: 700, display: "flex", gap: 24 }}>
          {PILLARS.map((p, i) => {
            const s = pop(f, fps, 40 + i * 10, 14);
            const hot = i === 0 && f > 110;
            return (
              <div key={i} style={{ flex: 1, padding: "26px 30px", borderRadius: 14, background: hot ? K.yellow : "rgba(255,255,255,0.1)", transform: `scale(${s}${hot ? ` , ${s}` : ""}) translateY(${hot ? -10 : 0}px)`, opacity: i === 0 || f < 110 ? 1 : 0.4 }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: hot ? K.ink : K.yellow }}>0{i + 1}</div>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 42, color: hot ? K.ink : K.white, marginTop: 6, letterSpacing: -1.5 }}>{p}</div>
              </div>
            );
          })}
        </div>
      </Whip>
    </AbsoluteFill>
  );
};

const IntroB: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg tone="yellow" />
      <Whip dir={-1}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 38, color: K.ink, letterSpacing: 4, opacity: 0.7 }}>그 첫 번째 과제</div>
          <div style={{ marginTop: 14 }}>
            <Big text={"감염병 위기대응체계\n고도화"} size={150} delay={4} align="center" />
          </div>
          <div style={{ fontFamily: PEN, fontSize: 120, color: K.coral, marginTop: 20, transform: `scale(${pop(f, fps, 62, 10)}) rotate(-3deg)` }}>그게, 우리 일이었어.</div>
          <div style={{ display: "flex", gap: 14, marginTop: 30 }}>
            {DEPTS.map((d, i) => (
              <div key={d} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 32, color: K.cream, background: K.ink, padding: "12px 24px", borderRadius: 99, transform: `scale(${pop(f, fps, 96 + i * 7, 12)})`, letterSpacing: -1 }}>
                {d}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Whip>
    </AbsoluteFill>
  );
};

/** 아프리카 확진자 수 (보도자료에 인용된 WHO 집계) */
const COUNTS: [string, string][] = [
  ["6. 1.", "291"],
  ["7월 중순", "1,926"],
  ["8. 24.", "5,514"],
  ["9. 10.", "7,043"],
  ["10. 28.", "10,000+"],
  ["11. 16.", "11,376"],
];
const Counter: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = dur / COUNTS.length;
  const i = Math.min(COUNTS.length - 1, Math.floor(f / step));
  const lf = f - i * step;
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <AbsoluteFill style={{ background: K.coral, opacity: 0.06 + (i / COUNTS.length) * 0.3 }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: K.cream, opacity: 0.8, letterSpacing: 2 }}>아프리카 에볼라 확진자 · WHO 집계</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 56, color: K.yellow, marginTop: 30 }}>{COUNTS[i][0]}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: COUNTS[i][1].length > 6 ? 250 : 330, color: K.white, letterSpacing: -14, lineHeight: 1.1, fontVariantNumeric: "tabular-nums", transform: `scale(${0.86 + pop(lf, fps, 0, 10) * 0.14})` }}>
          {COUNTS[i][1]}
          <span style={{ fontSize: 110, letterSpacing: -4 }}>명</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Domestic: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const items: [string, string][] = [
    ["58건", "의심신고"],
    ["3건", "의사환자"],
    ["모두 음성", "진단검사 결과"],
  ];
  return (
    <AbsoluteFill>
      <Bg tone="navy" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 110, color: K.yellow }}>같은 시간, 우리는</div>
        <div style={{ display: "flex", gap: 60, marginTop: 40 }}>
          {items.map(([a, b], i) => (
            <div key={i} style={{ textAlign: "center", transform: `scale(${pop(f, fps, 14 + i * 14, 12)})` }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 124, color: i === 2 ? K.yellow : K.white, letterSpacing: -5 }}>{a}</div>
              <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: K.cream, opacity: 0.75 }}>{b}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Zero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 9, stiffness: 90 } });
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 12], [1, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: K.dim, letterSpacing: 6 }}>국내 확진</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 620, color: K.coral, lineHeight: 0.95, letterSpacing: -20, transform: `scale(${(0.5 + p * 0.5) * (1 + (f / dur) * 0.06)})` }}>0</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: K.ink, letterSpacing: -1, opacity: interpolate(f, [26, 40], [0, 1], clamp) }}>5월 17일부터 187일 · 11. 20. 발표 기준</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Together: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg />
      <Whip>
        <div style={{ position: "absolute", left: 80, top: 250 }}>
          <Polaroid file="p0602a" w={1000} rot={-1.6} />
        </div>
        <div style={{ position: "absolute", left: 1140, top: 120, perspective: 1400 }}>
          <div style={{ width: 380, height: 537, background: "#fff", overflow: "hidden", borderRadius: 4, boxShadow: "0 30px 80px rgba(20,24,40,0.35)", transform: `rotateZ(4deg) scale(${pop(f, fps, 10, 14)})` }}>
            <Img src={cover("e0827")} style={{ width: 380 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 1150, top: 700, width: 700 }}>
          <div style={{ fontFamily: PEN, fontSize: 124, color: K.coral, lineHeight: 1, transform: "rotate(-2deg)" }}>혼자가 아니었어</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 31, color: K.dim, marginTop: 20, letterSpacing: -0.6, lineHeight: 1.45 }}>
            아프리카CDC와의 공조 (6. 2.)
            <br />
            민·관이 함께한 100일의 총력 대응 (8. 27.)
          </div>
        </div>
      </Whip>
    </AbsoluteFill>
  );
};

const LETTER = ["이 숫자 뒤에는,", "공항 게이트에 서 있던 너,", "상황실의 불을 지키던 너,", "훈련장 한가운데 있던 너,", "늦은 밤 보도자료를 고치던 너."];
const Letter: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = dur / LETTER.length;
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 6 }}>
        {LETTER.map((l, i) => {
          const p = pop(f, fps, Math.round(i * step), 14);
          return (
            <div key={i} style={{ fontFamily: PEN, fontSize: i === 0 ? 96 : 118, color: i === 0 ? K.dim : K.ink, lineHeight: 1.12, opacity: f >= i * step ? 1 : 0, transform: `scale(${0.9 + p * 0.1}) rotate(${i % 2 ? 0.8 : -0.8}deg)` }}>
              {l}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const AllYou: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg tone="coral" />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [0.9, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: PEN, fontSize: 330, color: K.white, transform: `scale(${pop(f, fps, 0, 9)}) rotate(-3deg)` }}>전부, 너였어.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const STATS: [string, string][] = [
  ["4대 전략 · 17개 과제", "위기관리체계 고도화 방안"],
  ["국내 확진 0명", "에볼라 대응 187일"],
  ["훈련 2회 · 150여 명", "안전한국훈련 · 합동훈련"],
  ["13개 공항·항만", "여행자 호흡기 검사"],
];
const Grown: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const statAt = Math.round(dur * 0.36);
  return (
    <AbsoluteFill>
      <Bg />
      {/* 사진 모자이크 */}
      <AbsoluteFill style={{ opacity: 0.55 }}>
        {ALL_PHOTOS.map((n, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const p = pop(f, fps, i * 2, 16);
          return <Img key={n} src={photo(n)} style={{ position: "absolute", left: col * 320, top: row * 270, width: 320, height: 270, objectFit: "contain", background: "#e9e2d4", transform: `scale(${p})` }} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(246,240,228,0.96) 0%, rgba(246,240,228,0.9) 45%, rgba(246,240,228,0.35) 100%)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Big text={"올 한 해 우리는\n이만큼 성장했습니다"} size={136} delay={6} align="center" />
        <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "16px 22px", marginTop: 44 }}>
          {STATS.map(([a, b], i) => (
            <div key={i} style={{ background: i % 3 === 0 ? K.ink : K.coral, color: K.white, borderRadius: 14, padding: "16px 30px 18px", transform: `scale(${pop(f, fps, statAt + i * 9, 12)})`, textAlign: "center" }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 54, letterSpacing: -2.2, whiteSpace: "nowrap" }}>{a}</div>
              <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 25, opacity: 0.85, marginTop: 2 }}>{b}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Thanks: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Bg tone="teal" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 250, color: K.white, lineHeight: 1, transform: `scale(${pop(f, fps, 0, 10)}) rotate(-3deg)` }}>고마워.</div>
        <div style={{ fontFamily: PEN, fontSize: 150, color: K.yellow, marginTop: 10, opacity: f > 30 ? 1 : 0, transform: `scale(${pop(f, fps, 30, 11)}) rotate(-1deg)` }}>내년에도, 같이 가자.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 16], [0, 1], clamp), interpolate(f, [dur - 36, dur - 6], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ background: K.navy }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: o }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 104, color: K.cream, letterSpacing: -4.5 }}>
          <span style={{ color: K.coral }}>너에게</span> 들려주고 싶은 이야기
        </div>
        <div style={{ fontFamily: PEN, fontSize: 64, color: K.yellow, marginTop: 12 }}>위기관리총괄과 박영준</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 28, color: "rgba(246,240,228,0.5)", marginTop: 6, letterSpacing: 6 }}>2026 감염병위기관리국 연말 워크숍</div>
        <div style={{ position: "absolute", bottom: 80, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 30, color: "rgba(246,240,228,0.82)", lineHeight: 1.7 }}>
          {NOTICE_TEXT}
          <br />
          <span style={{ fontSize: 22, color: "rgba(246,240,228,0.5)" }}>자료·사진 출처: 질병관리청 누리집 보도자료 · 포토뉴스</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 편집표: [시작 마디, 끝 마디, 장면] ───────── */
type Cut = [number, number, (dur: number) => React.ReactNode];
const P = (p: PhotoShotP) => (dur: number) => <PhotoShot {...p} dur={dur} />;
const D = (p: PaperShotP) => (dur: number) => <PaperShot {...p} dur={dur} />;

const CUTS: Cut[] = [
  // 후렴 1 (0~16.5마디): 제목 → 도입 → 업무계획
  [-0.3, 4, () => <TitleScene />],
  [4, 5, () => <PenFlash file="p0604b" line="있잖아," />],
  [5, 6, () => <PenFlash file="p0714c" line="올해 우리," flip />],
  [6, 7, () => <PenFlash file="p0202b" line="참 많은 일이 있었잖아." />],
  [7, 8.5, () => <PenFlash file="p0616c" line="그 얘기, 해 주고 싶었어." flip />],
  [8.5, 12.5, () => <IntroA />],
  [12.5, 16.7, () => <IntroB />],
  // 2절 (16.7~33.5): 하나. 준비
  [16.7, 18, () => <Chapter no="하나" title={"우리는 먼저,\n준비했어"} tone="teal" />],
  [18, 20, P({ file: "p0122", date: "1. 22.", head: "다음 팬데믹을\n먼저 물었지", sub: "팬데믹 대응 전략 민·관 합동포럼 · 위기관리총괄과", tone: K.teal })],
  [20, 22, P({ file: "p0518", date: "5. 18.", head: "두 번째 포럼,\n의료대응까지", sub: "위기관리체계 고도화 제2차 민·관 합동포럼", flip: true, tone: K.teal })],
  [22, 24, P({ file: "p0610", date: "6. 10.", head: "그리고 마침내\n세상에 내놨어", sub: "「감염병 위기관리체계 고도화 방안」 발표", tone: K.teal })],
  [24, 25.5, () => <NumShot big={"4대 전략\n17개 과제"} small="예방부터 회복까지, 감염병 위기관리체계 고도화 방안" tone="teal" />],
  [25.5, 27.5, P({ file: "p0616", date: "6. 16.", head: "전문가들과\n머리를 맞대고", sub: "방역 및 사회대응 분과위원회 간담회", flip: true, tone: K.teal })],
  [27.5, 30, D({ cv: "e0818", date: "8. 18.", head: "방역과 일상을\n함께 지키는 법", big: "7개 수단 · 4단계", small: "「감염병 위기 사회대응 매뉴얼」 제정 · 위기관리총괄과" })],
  [30, 32, P({ file: "p0921", date: "9. 21.", head: "논의는 지금도\n이어지고 있어", sub: "감염병 위기 사회대응 정례포럼", flip: true, tone: K.teal })],
  [32, 33.5, () => <NumShot big={"준비는,\n끝났어"} small="2026년 업무계획 첫 번째 과제 — 감염병 위기대응체계 고도화" tone="yellow" />],
  // 후렴 2 (33.5~49.5): 둘. 현장
  [33.5, 34.5, () => <Chapter no="둘" title={"우리는 늘,\n현장에 있었어"} tone="coral" />],
  [34.5, 36.5, P({ file: "p0202", date: "2. 2.", head: "설 연휴 앞둔\n청주공항", sub: "청장 검역 현장 점검 · 검역정책과" })],
  [36.5, 37.5, () => <NumShot big={"13개\n공항·항만"} small="여행자 호흡기 감염병 검사 서비스 확대" tone="coral" />],
  [37.5, 39, D({ cv: "e0417", date: "4. 17.", head: "비축은, 준비의\n다른 이름", big: "전국 3개소 · 24시간", small: "방역물자 비축센터 점검 · 비축물자관리과", flip: true, tone: K.coral })],
  [39, 41, P({ file: "p0604", date: "6. 4.", head: "에볼라 앞의\n인천공항", sub: "청장 검역대응체계 점검 · 검역정책과", flip: true })],
  [41, 43, P({ file: "p0714", date: "7. 14.", head: "의료대응의\n최전선", sub: "수도권 감염병전문병원 방문 · 의료대응지원과" })],
  [43, 44, () => <NumShot big={"38개 기관\n270병상"} small="국가지정 입원치료병상" tone="navy" />],
  [44, 45.5, D({ cv: "e0915", date: "9. 15.", head: "훈련은\n실전처럼", big: "14개 기관 · 약 70명", small: "에볼라 대비 안전한국훈련 · 위기관리총괄과", tone: K.coral })],
  [45.5, 47, D({ cv: "e1120", date: "11. 20.", head: "오송에 모인\n80여 명", big: "관계기관 합동훈련", small: "감염병 위기대응 합동훈련 · 종합상황실", flip: true, tone: K.coral })],
  [47, 49.5, D({ cv: "e1127", date: "11. 27.", head: "11월의 끝에도,\n제주공항", big: "입국자 172만 명", small: "제주공항지소 검역 (10월 말 기준) · 청장 현장 점검 · 검역정책과", tone: K.coral })],
  // 간주 (49.5~71): 셋. 지켜냈어
  [49.5, 51, () => <Chapter no="셋" title={"그리고 끝내,\n지켜냈어"} tone="navy" />],
  [51, 53.5, D({ cv: "e0517", date: "5. 17.", head: "에볼라,\n그날 바로", big: "위기경보 ‘관심’ 발령", small: "WHO 국제공중보건비상사태 선언 당일 · 대책반 구성 · 신종감염병대응과", tone: K.coral })],
  [53.5, 59, (d) => <Counter dur={d} />],
  [59, 61, () => <Domestic />],
  [61, 64.5, (d) => <Zero dur={d} />],
  [64.5, 66.5, () => <Together />],
  [66.5, 71.2, (d) => <Letter dur={d} />],
  // 마지막 후렴 (71.2~80.8)
  [71.2, 72.9, () => <AllYou />],
  [72.9, 78.6, (d) => <Grown dur={d} />],
  [78.6, 80.9, () => <Thanks />],
];
const END_FROM = B(80.9);

export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: K.navy }}>
    <Sequence durationInFrames={NOTICE}>
      <Cover />
    </Sequence>
    {CUTS.map(([a, b, render], i) => {
      const from = i === 0 ? M0 : B(a);
      const dur = B(b) - from;
      return (
        <Sequence key={i} from={from} durationInFrames={dur}>
          {render(dur)}
        </Sequence>
      );
    })}
    <Sequence from={END_FROM} durationInFrames={STORY_TOTAL - END_FROM}>
      <EndCard dur={STORY_TOTAL - END_FROM} />
    </Sequence>
    <Sequence from={M0} layout="none">
      <Audio src={staticFile("story/song.mp3")} startFrom={Math.round(SONG_START * FPS)} volume={(f) => Math.min(interpolate(f, [0, 6], [0, 1], clamp), interpolate(f, [STORY_TOTAL - M0 - 60, STORY_TOTAL - M0 - 4], [1, 0], clamp))} />
    </Sequence>
  </AbsoluteFill>
);
