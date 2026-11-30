import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, clamp, ease } from "../ui";
import { Airmail, BATANG, Clip, K, Marker, PEN, Paper, Postmark, Scribble, Seal, Stage, Stamp, Taped, Underline, cover, fade, photo, pop } from "./kit";

/*
 * 「너에게 들려주고 싶은 이야기」 — 2026 감염병위기관리국 연말 워크숍 (위기관리총괄과 박영준)
 * 콘셉트: 영상 전체가 한 통의 편지. 봉투 → 소인(날짜 도장) → 테이프로 붙인 사진 → 도장 → 손글씨.
 * 음악: public/story/song.mp3 의 1분 2초(후렴 "너에게 주고 싶은 세 가지")부터 끝까지.
 * 약 132BPM. 모든 컷은 마디(4박 = 54.545프레임) 경계에 맞춘다. 문구·숫자 출처는 STORY.md.
 */

export const FPS = 30;
const NOTICE = 120; // 표지 안내문 4초 (무음)
const M0 = NOTICE;
const SONG_START = 62.0;
const SONG_LEN = 157.8;
export const STORY_TOTAL = NOTICE + Math.round(SONG_LEN * FPS);
const BAR = 54.545;
const BEAT = BAR / 4;
const B = (bar: number) => Math.round(M0 + 15.6 + BAR * bar);
const NOTICE_TEXT = "본 영상은 AI를 사용해 2026년 감염병위기관리국 주요 활동을 선정하고 제작하였습니다.";

/* ───────── 0. 표지 ───────── */
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.min(fade(f, 6, 22), interpolate(f, [NOTICE - 12, NOTICE - 1], [1, 0], clamp));
  return (
    <AbsoluteFill>
      <Paper tone="night" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: o }}>
        <div style={{ width: 110, height: 3, background: K.yellow, marginBottom: 40 }} />
        <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 46, color: K.paper, letterSpacing: -0.8, lineHeight: 1.7, textAlign: "center" }}>
          본 영상은 AI를 사용해 2026년 감염병위기관리국
          <br />
          주요 활동을 선정하고 제작하였습니다.
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 1. 봉투 → 제목 ───────── */
const Envelope: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: f, fps, config: { damping: 13, stiffness: 120 } });
  const open = BEAT * 7; // 봉투가 열리는 시점
  const o = interpolate(f, [open, open + 14], [0, 1], { ...clamp, easing: ease });
  const rise = spring({ frame: f - open - 4, fps, config: { damping: 16, stiffness: 110 } });
  const parts: [string, number, string][] = [
    ["너에게", open + 10, K.red],
    ["들려주고 싶은", open + 10 + BEAT * 2, K.ink],
    ["이야기", open + 10 + BEAT * 4, K.ink],
  ];
  return (
    <AbsoluteFill>
      <Paper tone="paper" />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
      {/* 봉투 */}
      <div style={{ position: "absolute", left: 330, top: 190, width: 1260, height: 740, transform: `translateY(${(1 - drop) * -700 + o * 330}px) rotate(${-4 + drop * 2.5 - o * 1.5}deg) scale(${1 - o * 0.12})` }}>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(160deg, #d9b98a, ${K.kraft})`, borderRadius: 10, boxShadow: "0 50px 110px rgba(60,40,10,0.45)", overflow: "hidden" }}>
          <Airmail w={20} />
          <div style={{ position: "absolute", left: 90, top: 300, fontFamily: PEN, color: K.ink }}>
            <div style={{ fontSize: 50, opacity: 0.6 }}>받는 사람</div>
            <div style={{ fontSize: 150, lineHeight: 1, marginTop: -6, opacity: fade(f, 10, 20) }}>너에게</div>
            <Underline w={420} delay={18} color={K.red} style={{ marginTop: -4 }} />
          </div>
          <div style={{ position: "absolute", left: 90, bottom: 70, fontFamily: PEN, color: K.ink, opacity: fade(f, 24, 36) }}>
            <span style={{ fontSize: 44, opacity: 0.6 }}>보내는 사람&nbsp;&nbsp;</span>
            <span style={{ fontSize: 68 }}>위기관리총괄과 박영준</span>
          </div>
        </div>
        {/* 우표 + 소인 */}
        <div style={{ position: "absolute", right: 70, top: 60, transform: `scale(${pop(f, fps, Math.round(BEAT * 2), 10, 240)})` }}>
          <Stamp w={230} color={K.teal} rot={4}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: K.white, letterSpacing: -3, lineHeight: 1 }}>2026</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 17, color: K.white, marginTop: 8, letterSpacing: 1 }}>감염병위기관리국</div>
          </Stamp>
        </div>
        <Postmark date="12. 연말" size={250} delay={Math.round(BEAT * 4)} rot={-14} style={{ position: "absolute", right: 150, top: 150 }} />
      </div>
      {/* 편지지: 제목 */}
      {f >= open ? (
        <div style={{ position: "absolute", left: 210, top: 150, width: 1500, height: 560, background: K.white, boxShadow: "0 40px 100px rgba(60,40,10,0.35)", transform: `translateY(${(1 - rise) * 500}px) rotate(${-1.2 + rise * 0.6}deg)`, opacity: Math.min(1, rise * 2), backgroundImage: "linear-gradient(rgba(44,79,163,0.14) 2px, transparent 2px)", backgroundSize: "100% 92px", backgroundPosition: "0 120px" }}>
          <div style={{ display: "flex", gap: 28, alignItems: "baseline", justifyContent: "center", marginTop: 150 }}>
            {parts.map(([t, d, c], i) => (
              <div key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 132, color: c, letterSpacing: -6.5, transform: `scale(${pop(f, fps, Math.round(d), 11)})`, opacity: f >= d ? 1 : 0 }}>
                {t}
              </div>
            ))}
          </div>
          <div style={{ width: 720, margin: "0 auto" }}>
            <Underline w={720} delay={Math.round(open + 10 + BEAT * 6)} color={K.red} />
          </div>
          <div style={{ fontFamily: PEN, fontSize: 78, color: K.teal, textAlign: "center", marginTop: 22, opacity: fade(f, open + 10 + BEAT * 7, open + 20 + BEAT * 7), transform: "rotate(-1.5deg)" }}>위기관리총괄과 박영준</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ───────── 2. 도입: 손글씨 + 사진 ───────── */
const PenFlash: React.FC<{ file: string; line: string; flip?: boolean; tape?: string }> = ({ file, line, flip, tape }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper lines />
      <Stage dir={flip ? -1 : 1} dur={60}>
        <div style={{ position: "absolute", left: flip ? 800 : 90, top: 130, transform: `scale(${0.92 + pop(f, fps, 0, 14) * 0.08})` }}>
          <Taped file={file} w={1000} rot={flip ? 2.4 : -2.4} tape={tape} />
        </div>
        <div style={{ position: "absolute", left: flip ? 90 : 1140, top: 610, width: 740 }}>
          <div style={{ fontFamily: PEN, fontSize: 158, color: K.ink, lineHeight: 1.02, transform: `rotate(${flip ? 2 : -2}deg) scale(${pop(f, fps, 5, 12)})`, transformOrigin: "left center" }}>{line}</div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────── 3. 업무계획 ───────── */
const PILLARS = ["새로운 감염병 재난에 대비하는 질병관리청", "국민의 건강한 일상을 보호하는 질병관리청", "미래 환경변화에 대응하는 질병관리청"];
const DEPTS = ["위기관리총괄과", "검역정책과", "의료대응지원과", "비축물자관리과", "신종감염병대응과"];

const IntroA: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const hlAt = Math.round(dur * 0.52);
  return (
    <AbsoluteFill>
      <Paper tone="kraft" />
      <Stage dur={dur}>
        {/* 업무계획 문서 */}
        <div style={{ position: "absolute", left: 250, top: 70, width: 1420, height: 960, background: K.white, boxShadow: "0 50px 120px rgba(40,25,5,0.5)", transform: "rotate(-1.4deg)", padding: "70px 90px", boxSizing: "border-box" }}>
          <Clip style={{ left: 60, top: -46 }} />
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: K.blue, letterSpacing: 8 }}>2026년 질병관리청 업무계획</div>
          <div style={{ height: 4, background: K.ink, margin: "18px 0 30px" }} />
          <Marker text={"‘건강한 국민,\n안전한 사회’"} size={138} delay={4} />
          <div style={{ marginTop: 34 }}>
            {PILLARS.map((p, i) => (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 22, padding: "13px 0", borderTop: "1.5px solid rgba(27,34,51,0.18)", opacity: fade(f, 30 + i * 9, 40 + i * 9) }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: K.red, width: 50 }}>0{i + 1}</div>
                <div style={{ position: "relative" }}>
                  {i === 0 ? <div style={{ position: "absolute", left: -10, top: 6, bottom: 2, width: `${interpolate(f, [hlAt, hlAt + 16], [0, 104], { ...clamp, easing: ease })}%`, background: K.yellow, transform: "skewX(-8deg)" }} /> : null}
                  <div style={{ position: "relative", fontFamily: BATANG, fontWeight: 700, fontSize: 46, color: K.ink, letterSpacing: -1.5 }}>{p}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", right: 140, top: 110, transform: `rotate(9deg) scale(${pop(f, fps, hlAt + 14, 10, 220)})`, opacity: f > hlAt + 14 ? 1 : 0 }}>
          <div style={{ fontFamily: PEN, fontSize: 96, color: K.red, lineHeight: 0.95, textAlign: "center" }}>
            여기,
            <br />
            첫 번째!
          </div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

const IntroB: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper lines airmail />
      <Stage dir={-1} dur={dur}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 40, color: K.dim, letterSpacing: 6 }}>그 첫 번째 과제</div>
          <div style={{ position: "relative", marginTop: 16 }}>
            <Marker text={"감염병 위기대응체계\n고도화"} size={150} delay={4} align="center" hl={[1]} />
            <Scribble w={560} h={250} delay={26} style={{ left: "50%", marginLeft: -280, bottom: -34 }} />
          </div>
          <div style={{ fontFamily: PEN, fontSize: 138, color: K.red, marginTop: 34, transform: `scale(${pop(f, fps, Math.round(dur * 0.42), 10)}) rotate(-3deg)`, opacity: f > dur * 0.42 ? 1 : 0 }}>그게, 우리 일이었어.</div>
          <div style={{ display: "flex", gap: 16, marginTop: 30 }}>
            {DEPTS.map((d, i) => {
              const at = Math.round(dur * 0.6) + i * 7;
              return (
                <div key={d} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 33, color: K.ink, background: K.white, border: `3px solid ${K.ink}`, padding: "12px 24px", boxShadow: `6px 6px 0 ${i % 2 ? K.red : K.blue}`, transform: `scale(${pop(f, fps, at, 12)}) rotate(${(i % 2 ? 1 : -1) * 2}deg)`, opacity: f > at ? 1 : 0, letterSpacing: -1 }}>
                  {d}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────── 장면 틀: 장 표지 / 사진 / 보도자료 / 숫자 ───────── */
const Chapter: React.FC<{ no: string; title: string; color: string; sub: string }> = ({ no, title, color, sub }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 10, stiffness: 200 } });
  return (
    <AbsoluteFill>
      <Paper tone="kraft" airmail />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 6], [0.9, 0], clamp) }} />
      <div style={{ position: "absolute", left: 250, top: 250, transform: `scale(${2.2 - p * 1.2}) rotate(${-8 + p * 2}deg)`, opacity: Math.min(1, p * 2) }}>
        <Stamp w={430} color={color}>
          <div style={{ fontFamily: PEN, fontSize: 230, color: K.white, lineHeight: 0.9 }}>{no}</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, color: K.white, letterSpacing: 5, marginTop: 6 }}>세 가지 이야기</div>
        </Stamp>
      </div>
      <Postmark date="2026" size={270} delay={8} rot={-16} color={K.ink} style={{ position: "absolute", left: 150, top: 650 }} />
      <div style={{ position: "absolute", left: 830, top: 330 }}>
        <Marker text={title} size={132} delay={7} hl={[1]} hlColor={K.white} />
        <div style={{ fontFamily: PEN, fontSize: 74, color: K.ink, marginTop: 22, opacity: fade(f, 20, 30), transform: "rotate(-1.5deg)" }}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

type PhotoP = { file: string; date: string; head: string; sub: string; note?: string; flip?: boolean; color?: string; hl?: number[] };
const PhotoShot: React.FC<PhotoP & { dur: number }> = ({ file, date, head, sub, note, flip, dur, color = K.blue, hl = [1] }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper lines />
      <Stage dir={flip ? -1 : 1} dur={dur}>
        <div style={{ position: "absolute", left: flip ? 760 : 70, top: 150 }}>
          <Taped file={file} w={1060} rot={flip ? 1.6 : -1.6} tape={flip ? "rgba(216,65,47,0.72)" : undefined} />
          <Postmark date={date} size={250} delay={6} rot={flip ? 12 : -12} color={color} style={{ position: "absolute", [flip ? "left" : "right"]: -150, bottom: -110 } as React.CSSProperties} />
        </div>
        <div style={{ position: "absolute", left: flip ? 90 : 1235, top: 235, width: 640 }}>
          <Marker text={head} size={82} delay={6} hl={hl} />
          <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 31, color: K.dim, marginTop: 26, lineHeight: 1.5, letterSpacing: -0.8, wordBreak: "keep-all", opacity: fade(f, 18, 30) }}>{sub}</div>
          {note ? <div style={{ fontFamily: PEN, fontSize: 84, color: K.red, marginTop: 30, lineHeight: 1, transform: `rotate(-3deg) scale(${pop(f, fps, 30, 11)})`, transformOrigin: "left center", opacity: f > 30 ? 1 : 0 }}>{note}</div> : null}
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

type DocP = { cv: string; date: string; head: string; big: string; small: string; flip?: boolean; color?: string };
const DocShot: React.FC<DocP & { dur: number }> = ({ cv, date, head, big, small, flip, dur, color = K.blue }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - 2, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill>
      <Paper tone="kraft" />
      <Stage dir={flip ? -1 : 1} dur={dur}>
        <div style={{ position: "absolute", left: flip ? 1130 : 130, top: 110, transform: `rotate(${flip ? 3 : -3}deg) translateY(${(1 - p) * 120}px)` }}>
          <div style={{ position: "absolute", left: 22, top: 22, width: 620, height: 876, background: "#efe8d8", transform: "rotate(3deg)", boxShadow: "0 20px 50px rgba(40,25,5,0.3)" }} />
          <div style={{ position: "relative", width: 620, height: 876, background: "#fff", overflow: "hidden", boxShadow: "0 40px 100px rgba(40,25,5,0.5)" }}>
            <Img src={cover(cv)} style={{ width: 620, display: "block" }} />
          </div>
          <Clip style={{ left: 50, top: -44 }} />
          <Postmark date={date} size={250} delay={6} rot={flip ? 14 : -14} color={color} style={{ position: "absolute", [flip ? "left" : "right"]: -210, top: 40 } as React.CSSProperties} />
        </div>
        <div style={{ position: "absolute", left: flip ? 110 : 900, top: 330, width: 920 }}>
          <Marker text={head} size={92} delay={6} color={K.ink} hl={[]} />
          <div style={{ position: "relative", display: "inline-block", marginTop: 40, padding: "6px 14px" }}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, color: K.red, letterSpacing: -4, whiteSpace: "nowrap", transform: `scale(${pop(f, fps, 18, 11)})`, transformOrigin: "left center", opacity: f > 18 ? 1 : 0 }}>{big}</div>
            <Scribble w={"100%" as unknown as number} h={170} delay={26} color={K.ink} stroke={7} style={{ left: "-6%", top: -22, width: "112%" }} />
          </div>
          <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 30, color: K.ink, opacity: 0.72 * fade(f, 28, 40), marginTop: 34, letterSpacing: -0.8, wordBreak: "keep-all", lineHeight: 1.5 }}>{small}</div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

const NumShot: React.FC<{ big: string; small: string; tone?: "red" | "teal" | "paper" | "night"; pen?: string }> = ({ big, small, tone = "paper", pen }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const light = tone === "paper";
  const fg = light ? K.ink : K.white;
  return (
    <AbsoluteFill>
      <Paper tone={tone} lines={light} airmail={light} />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.7, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${0.8 + pop(f, fps, 0, 10, 220) * 0.2}) rotate(-2deg)` }}>
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 196, color: fg, letterSpacing: -10, lineHeight: 1.04, textAlign: "center", whiteSpace: "pre-line" }}>{big}</div>
          <Scribble w={100} h={100} delay={8} color={light ? K.red : K.yellow} stroke={10} style={{ left: "-9%", top: "-10%", width: "118%", height: "120%" }} />
        </div>
        <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 40, color: fg, opacity: 0.85 * fade(f, 8, 18), marginTop: 46, letterSpacing: -1 }}>{small}</div>
        {pen ? <div style={{ fontFamily: PEN, fontSize: 100, color: light ? K.red : K.yellow, marginTop: 6, transform: "rotate(-2deg)", opacity: fade(f, 14, 22) }}>{pen}</div> : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 셋: 에볼라 ───────── */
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
      <Paper tone="night" />
      {/* 번져 가는 원 */}
      {[0, 1, 2, 3].map((k) => {
        const t = ((f + k * 22) % 88) / 88;
        return <div key={k} style={{ position: "absolute", left: 960 - 700, top: 540 - 700, width: 1400, height: 1400, borderRadius: "50%", border: `3px solid ${K.red}`, transform: `scale(${0.15 + t * (0.5 + i * 0.1)})`, opacity: (1 - t) * (0.25 + i * 0.1) }} />;
      })}
      <AbsoluteFill style={{ background: K.red, opacity: (i / COUNTS.length) * 0.26, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 42, color: K.paper, opacity: 0.8, letterSpacing: 2 }}>아프리카 에볼라 확진자 · WHO 집계</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: K.yellow, marginTop: 26, transform: `scale(${pop(lf, fps, 0, 12)})` }}>{COUNTS[i][0]}</div>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: COUNTS[i][1].length > 6 ? 260 : 340, color: K.white, letterSpacing: -15, lineHeight: 1.06, fontVariantNumeric: "tabular-nums", transform: `scale(${0.84 + pop(lf, fps, 0, 9, 240) * 0.16})`, textShadow: `0 0 80px ${K.red}` }}>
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
      <Paper tone="night" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 130, color: K.yellow, transform: "rotate(-2deg)" }}>같은 시간, 우리는</div>
        <div style={{ display: "flex", gap: 70, marginTop: 40 }}>
          {items.map(([a, b], i) => (
            <div key={i} style={{ textAlign: "center", transform: `scale(${pop(f, fps, 12 + i * 13, 11)})`, opacity: f > 12 + i * 13 ? 1 : 0 }}>
              <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 136, color: i === 2 ? K.yellow : K.white, letterSpacing: -6 }}>{a}</div>
              <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 36, color: K.paper, opacity: 0.78 }}>{b}</div>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Zero: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = 6;
  const shake = f >= hit && f < hit + 8 ? Math.sin(f * 2.4) * (hit + 8 - f) * 1.6 : 0;
  return (
    <AbsoluteFill>
      <Paper lines airmail />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [hit, hit + 10], [0.9, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translate(${shake}px, ${-shake * 0.6}px) scale(${1 + (f / dur) * 0.05})` }}>
        <Seal size={760} delay={hit}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 62, letterSpacing: 14 }}>국내 확진</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 420, lineHeight: 0.92, letterSpacing: -10 }}>0</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 40, letterSpacing: 2 }}>5. 17. ~ 11. 20. · 187일</div>
        </Seal>
      </AbsoluteFill>
      <div style={{ position: "absolute", right: 150, bottom: 110, fontFamily: PEN, fontSize: 120, color: K.ink, transform: "rotate(-4deg)", opacity: fade(f, 40, 52) }}>단 한 명도.</div>
    </AbsoluteFill>
  );
};

const Together: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper lines />
      <Stage dur={dur}>
        <div style={{ position: "absolute", left: 70, top: 230 }}>
          <Taped file="p0602a" w={1000} rot={-1.8} />
          <Postmark date="6. 2." size={230} delay={5} style={{ position: "absolute", right: -130, bottom: -80 }} />
        </div>
        <div style={{ position: "absolute", left: 1210, top: 90, transform: `rotate(5deg) scale(${pop(f, fps, 10, 14)})` }}>
          <div style={{ width: 360, height: 509, background: "#fff", overflow: "hidden", boxShadow: "0 30px 80px rgba(40,25,5,0.4)" }}>
            <Img src={cover("e0827")} style={{ width: 360 }} />
          </div>
          <Clip style={{ left: 30, top: -44 }} />
        </div>
        <div style={{ position: "absolute", left: 1130, top: 680, width: 760 }}>
          <div style={{ fontFamily: PEN, fontSize: 138, color: K.red, lineHeight: 1, transform: "rotate(-2deg)" }}>혼자가 아니었어</div>
          <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 31, color: K.dim, marginTop: 18, letterSpacing: -0.6, lineHeight: 1.5 }}>
            아프리카CDC와의 공조 (6. 2.)
            <br />
            민·관이 함께한 100일의 총력 대응 (8. 27.)
          </div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

/* ───────── 편지 ───────── */
const LETTER = ["이 숫자 뒤에는,", "공항 게이트에 서 있던 너,", "상황실의 불을 지키던 너,", "훈련장 한가운데 있던 너,", "늦은 밤 보도자료를 고치던 너."];
const Letter: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const step = dur / LETTER.length;
  return (
    <AbsoluteFill>
      <Paper tone="kraft" />
      <div style={{ position: "absolute", left: 250, top: 50, width: 1420, height: 1000, background: K.white, boxShadow: "0 50px 120px rgba(40,25,5,0.5)", transform: `rotate(-1deg) scale(${1 + (f / dur) * 0.03})`, backgroundImage: "linear-gradient(rgba(44,79,163,0.16) 2px, transparent 2px)", backgroundSize: "100% 172px", backgroundPosition: "0 190px" }}>
        <div style={{ position: "absolute", left: 96, top: 0, bottom: 0, width: 3, background: "rgba(216,65,47,0.4)" }} />
        {LETTER.map((l, i) => {
          const w = interpolate(f, [i * step, i * step + step * 0.62], [0, 100], { ...clamp, easing: (t) => t });
          return (
            <div key={i} style={{ position: "absolute", left: 140, top: 62 + i * 172, height: 150, overflow: "hidden", whiteSpace: "nowrap", width: `${w * 0.88}%` }}>
              <span style={{ fontFamily: PEN, fontSize: i === 0 ? 112 : 134, color: i === 0 ? K.dim : K.ink, lineHeight: "150px" }}>{l}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const AllYou: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <Paper tone="red" />
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [0.95, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 350, color: K.white, lineHeight: 1, transform: `scale(${pop(f, fps, 0, 9)}) rotate(-3deg)` }}>전부, 너였어.</div>
        <div style={{ width: 1100, transform: "rotate(-3deg)" }}>
          <Underline w={1100} delay={10} color={K.yellow} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SCRAP: [string, number, number, number, number][] = [
  ["p0604", 30, 40, 400, -6],
  ["p0714", 1490, 30, 400, 5],
  ["p0202", 20, 770, 400, 4],
  ["p0610", 1500, 780, 400, -5],
  ["p0122", 470, -30, 330, 3],
  ["p0616", 1120, -20, 330, -3],
  ["p0518", 460, 850, 330, -4],
  ["p0921", 1130, 860, 330, 4],
  ["p0602a", -60, 400, 330, -3],
  ["pun1", 1640, 420, 330, 3],
];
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
      <Paper lines />
      <AbsoluteFill style={{ transform: `scale(${1 + (f / dur) * 0.035})` }}>
        {SCRAP.map(([n, x, y, w, r], i) => (
          <div key={n} style={{ position: "absolute", left: x, top: y, transform: `scale(${pop(f, fps, i * 3, 14)})`, opacity: 0.96 }}>
            <Taped file={n} w={w} rot={r} tape={i % 2 ? "rgba(216,65,47,0.7)" : undefined} />
          </div>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ background: "rgba(241,231,210,0.93)", padding: "34px 70px 40px", boxShadow: "0 30px 90px rgba(60,40,10,0.25)", transform: "rotate(-0.6deg)" }}>
          <Marker text={"올 한 해 우리는\n이만큼 성장했습니다"} size={128} delay={6} align="center" hl={[1]} />
          <div style={{ display: "grid", gridTemplateColumns: "auto auto", gap: "18px 22px", marginTop: 34, justifyContent: "center" }}>
            {STATS.map(([a, b], i) => (
              <div key={i} style={{ background: K.white, border: `3px solid ${K.ink}`, boxShadow: `7px 7px 0 ${i % 3 === 0 ? K.blue : K.red}`, padding: "12px 28px 14px", transform: `scale(${pop(f, fps, statAt + i * 9, 12)}) rotate(${(i % 2 ? 1 : -1) * 1.2}deg)`, opacity: f > statAt + i * 9 ? 1 : 0, textAlign: "center" }}>
                <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: K.ink, letterSpacing: -2.2, whiteSpace: "nowrap" }}>{a}</div>
                <div style={{ fontFamily: BATANG, fontWeight: 700, fontSize: 25, color: K.dim, marginTop: 2 }}>{b}</div>
              </div>
            ))}
          </div>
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
      <Paper tone="teal" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: PEN, fontSize: 280, color: K.white, lineHeight: 1, transform: `scale(${pop(f, fps, 0, 10)}) rotate(-3deg)` }}>고마워.</div>
        <div style={{ fontFamily: PEN, fontSize: 164, color: K.yellow, marginTop: 6, opacity: f > 28 ? 1 : 0, transform: `scale(${pop(f, fps, 28, 11)}) rotate(-1deg)` }}>내년에도, 같이 가자.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = Math.min(fade(f, 0, 14), interpolate(f, [dur - 36, dur - 6], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ background: K.night }}>
      <AbsoluteFill style={{ opacity: o }}>
        <Paper tone="kraft" airmail />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 116, color: K.ink, letterSpacing: -5.5 }}>
            <span style={{ color: K.red }}>너에게</span> 들려주고 싶은 이야기
          </div>
          <div style={{ fontFamily: PEN, fontSize: 80, color: K.ink, marginTop: 4, transform: "rotate(-1.5deg)" }}>— 위기관리총괄과 박영준 드림</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 28, color: K.dim, marginTop: 14, letterSpacing: 7 }}>2026 감염병위기관리국 연말 워크숍</div>
        </AbsoluteFill>
        <div style={{ position: "absolute", right: 150, top: 110, transform: `scale(${pop(f, fps, 10, 10, 220)})` }}>
          <Stamp w={190} color={K.teal} rot={5}>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: K.white, letterSpacing: -2 }}>2026</div>
          </Stamp>
        </div>
        <Postmark date="12. 연말" size={230} delay={18} style={{ position: "absolute", right: 250, top: 190 }} />
        <div style={{ position: "absolute", bottom: 74, left: 0, right: 0, textAlign: "center", fontFamily: BATANG, fontWeight: 700, fontSize: 31, color: K.ink, lineHeight: 1.7 }}>
          {NOTICE_TEXT}
          <br />
          <span style={{ fontSize: 22, color: K.dim }}>자료·사진 출처: 질병관리청 누리집 보도자료 · 포토뉴스</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 편집표: [시작 마디, 끝 마디, 장면] ───────── */
type Cut = [number, number, (dur: number) => React.ReactNode];
const P = (p: PhotoP) => (dur: number) => <PhotoShot {...p} dur={dur} />;
const D = (p: DocP) => (dur: number) => <DocShot {...p} dur={dur} />;

const CUTS: Cut[] = [
  // 후렴 1 (0~16.7마디): 봉투·제목 → 도입 → 업무계획
  [-0.3, 4.5, () => <Envelope />],
  [4.5, 5.5, () => <PenFlash file="p0604b" line="있잖아," />],
  [5.5, 6.5, () => <PenFlash file="p0714c" line="올해 우리," flip tape="rgba(216,65,47,0.72)" />],
  [6.5, 7.5, () => <PenFlash file="p0202b" line="참 많은 일이 있었잖아." />],
  [7.5, 8.7, () => <PenFlash file="p0616c" line="그 얘기, 해 주고 싶었어." flip tape="rgba(44,79,163,0.6)" />],
  [8.7, 12.7, (d) => <IntroA dur={d} />],
  [12.7, 16.7, (d) => <IntroB dur={d} />],
  // 2절 (16.7~33.5): 하나. 준비
  [16.7, 18.2, () => <Chapter no="하나" title={"우리는 먼저,\n준비했어"} color={K.teal} sub="다음 위기를, 미리" />],
  [18.2, 20, P({ file: "p0122", date: "1. 22.", head: "다음 팬데믹을\n먼저 물었지", sub: "팬데믹 대응 전략 민·관 합동포럼 · 위기관리총괄과", note: "한 해의 시작!" })],
  [20, 22, P({ file: "p0518", date: "5. 18.", head: "두 번째 포럼,\n의료대응까지", sub: "위기관리체계 고도화 제2차 민·관 합동포럼", flip: true, color: K.red })],
  [22, 24, P({ file: "p0610", date: "6. 10.", head: "그리고 마침내\n세상에 내놨어", sub: "「감염병 위기관리체계 고도화 방안」 발표", note: "드디어!" })],
  [24, 25.5, () => <NumShot big={"4대 전략\n17개 과제"} small="예방부터 회복까지 · 감염병 위기관리체계 고도화 방안" tone="teal" />],
  [25.5, 27.5, P({ file: "p0616", date: "6. 16.", head: "전문가들과\n머리를 맞대고", sub: "방역 및 사회대응 분과위원회 간담회", flip: true, color: K.red })],
  [27.5, 30, D({ cv: "e0818", date: "8. 18.", head: "방역과 일상을\n함께 지키는 법", big: "7개 수단 · 4단계", small: "「감염병 위기 사회대응 매뉴얼」 제정 · 위기관리총괄과" })],
  [30, 32, P({ file: "p0921", date: "9. 21.", head: "논의는 지금도\n이어지고 있어", sub: "감염병 위기 사회대응 정례포럼", flip: true, color: K.red })],
  [32, 33.5, () => <NumShot big={"준비는,\n끝났어"} small="2026년 업무계획 첫 번째 과제 — 감염병 위기대응체계 고도화" pen="그리고," />],
  // 후렴 2 (33.5~49.5): 둘. 현장
  [33.5, 34.6, () => <Chapter no="둘" title={"우리는 늘,\n현장에 있었어"} color={K.red} sub="공항에서, 병원에서, 훈련장에서" />],
  [34.6, 36.5, P({ file: "p0202", date: "2. 2.", head: "설 연휴 앞둔\n청주공항", sub: "청장 검역 현장 점검 · 검역정책과", color: K.red })],
  [36.5, 37.5, () => <NumShot big={"13개\n공항·항만"} small="여행자 호흡기 감염병 검사 서비스 확대" tone="red" />],
  [37.5, 39, D({ cv: "e0417", date: "4. 17.", head: "비축은, 준비의\n다른 이름", big: "전국 3개소 · 24시간", small: "방역물자 비축센터 점검 · 비축물자관리과", flip: true, color: K.red })],
  [39, 41, P({ file: "p0604", date: "6. 4.", head: "에볼라 앞의\n인천공항", sub: "청장 검역대응체계 점검 · 검역정책과", flip: true, color: K.red, note: "가장 먼저 닿는 곳" })],
  [41, 43, P({ file: "p0714", date: "7. 14.", head: "의료대응의\n최전선", sub: "수도권 감염병전문병원 방문 · 의료대응지원과", color: K.red })],
  [43, 44, () => <NumShot big={"38개 기관\n270병상"} small="국가지정 입원치료병상" tone="night" />],
  [44, 45.5, D({ cv: "e0915", date: "9. 15.", head: "훈련은\n실전처럼", big: "14개 기관 · 약 70명", small: "에볼라 대비 안전한국훈련 · 위기관리총괄과", color: K.red })],
  [45.5, 47, D({ cv: "e1120", date: "11. 20.", head: "오송에 모인\n80여 명", big: "관계기관 합동훈련", small: "감염병 위기대응 합동훈련 · 종합상황실", flip: true, color: K.red })],
  [47, 49.5, D({ cv: "e1127", date: "11. 27.", head: "11월의 끝에도,\n제주공항", big: "입국자 172만 명", small: "제주공항지소 검역 (10월 말 기준) · 청장 현장 점검 · 검역정책과", color: K.red })],
  // 간주 (49.5~71.2): 셋. 지켜냈어
  [49.5, 51, () => <Chapter no="셋" title={"그리고 끝내,\n지켜냈어"} color={K.blue} sub="2026년, 에볼라" />],
  [51, 53.5, D({ cv: "e0517", date: "5. 17.", head: "에볼라,\n그날 바로", big: "위기경보 ‘관심’ 발령", small: "WHO 국제공중보건비상사태 선언 당일 · 대책반 구성 · 신종감염병대응과", color: K.red })],
  [53.5, 59, (d) => <Counter dur={d} />],
  [59, 61, () => <Domestic />],
  [61, 64.5, (d) => <Zero dur={d} />],
  [64.5, 66.5, (d) => <Together dur={d} />],
  [66.5, 71.2, (d) => <Letter dur={d} />],
  // 마지막 후렴 (71.2~80.9)
  [71.2, 72.9, () => <AllYou />],
  [72.9, 78.6, (d) => <Grown dur={d} />],
  [78.6, 80.9, () => <Thanks />],
];
const END_FROM = B(80.9);

export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: K.night }}>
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

void photo;
void spring;
void ease;
