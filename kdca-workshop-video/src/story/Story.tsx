import React from "react";
import "@fontsource/noto-serif-kr/400.css";
import "@fontsource/noto-serif-kr/600.css";
import "@fontsource/noto-serif-kr/900.css";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, clamp, ease } from "../ui";
import { AUTHOR, CLOSING, CLOSING_FROM, DEPTS, EVENTS, EV_DUR, EV_FROM, Ev, INTRO, NOTICE, NOTICE_TEXT, PILLARS, STATS, TITLE, TITLE_DUR, TOTAL } from "./data";

const SERIF = '"Noto Serif KR", serif';
const K = {
  bg: "#060b16",
  ink: "#f6f0e3",
  dim: "rgba(246,240,227,0.66)",
  faint: "rgba(246,240,227,0.16)",
  gold: "#e6bd72",
  goldDim: "rgba(230,189,114,0.55)",
  teal: "#4fd3c2",
};

// 세리프 글꼴: 화면에 쓰이는 모든 글자를 미리 불러온다 (유니코드 구간별로 나뉜 글꼴)
const ALL_TEXT =
  [NOTICE_TEXT, TITLE, AUTHOR, ...PILLARS, ...DEPTS, ...STATS.flat(), ...EVENTS.flatMap((e) => [e.date, e.head, e.body, e.dept, ...(e.metric ?? [])])].join("") +
  "0123456789.·‘’「」,년월일건강한국민안전사회질병관리청의약속업무계획하반기핵심추진과제신종감염위기대응체고도화그첫번째가우리일이었습니다올해는만큼성장했야를꼭너에게들려주싶함해줘서맙연말워크숍";
if (typeof document !== "undefined") {
  const h = delayRender("serif");
  Promise.all(["400", "600", "900"].map((w) => document.fonts.load(`${w} 60px "Noto Serif KR"`, ALL_TEXT)))
    .catch(() => undefined)
    .then(() => continueRender(h));
}

const sp = (frame: number, fps: number, delay = 0, damping = 200) => spring({ frame: frame - delay, fps, config: { damping } });

/** 필름 그레인 + 비네트 (전 장면 공통) */
const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: -256, backgroundImage: `url(${staticFile("story/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 97) % 512}px ${(f * 53) % 512}px`, opacity: 0.07, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 380px 110px rgba(0,0,0,0.78)" }} />
    </AbsoluteFill>
  );
};

/** 은은하게 움직이는 배경 */
const Ambient: React.FC<{ tint?: string; img?: string }> = ({ tint = "#1b3a7a", img }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>
      {img ? <Img src={img} style={{ position: "absolute", inset: -160, width: 2240, height: 1400, objectFit: "cover", filter: "blur(46px) saturate(0.7)", opacity: 0.2, transform: `scale(${1.08 + f * 0.0002}) translateX(${-f * 0.12}px)` }} /> : null}
      <div style={{ position: "absolute", inset: -200, background: `radial-gradient(1000px 760px at ${24 + Math.sin(f / 150) * 6}% ${30 + Math.cos(f / 180) * 6}%, ${tint}66, transparent 70%), radial-gradient(900px 700px at ${80 + Math.cos(f / 170) * 5}% ${78 + Math.sin(f / 140) * 5}%, #6b4a1a44, transparent 70%)` }} />
    </AbsoluteFill>
  );
};

/** 줄 단위로 아래에서 올라오는 글 */
const Lines: React.FC<{ text: string; delay: number; style: React.CSSProperties; gap?: number }> = ({ text, delay, style, gap = 7 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div>
      {text.split("\n").map((l, i) => {
        const p = sp(f, fps, delay + i * gap);
        return (
          <div key={i} style={{ overflow: "hidden", paddingBottom: "0.14em" }}>
            <div style={{ ...style, transform: `translateY(${(1 - p) * 108}%)`, opacity: Math.min(1, p * 2) }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────────── 0. 표지 안내문 ───────────── */
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [8, 30], [0, 1], clamp), interpolate(f, [NOTICE - 22, NOTICE - 2], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ background: K.bg, alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: o }}>
      <div style={{ width: interpolate(f, [8, 50], [0, 120], { ...clamp, easing: ease }), height: 2, background: K.gold, marginBottom: 44 }} />
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 44, color: K.ink, letterSpacing: -0.8, lineHeight: 1.65, textAlign: "center", wordBreak: "keep-all", width: 1300 }}>
        본 영상은 AI를 사용해 2026년 감염병위기관리국
        <br />
        주요 활동을 선정하고 제작하였습니다.
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── 1. 제목 ───────────── */
const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [TITLE_DUR - 26, TITLE_DUR], [1, 0], clamp);
  const chars = TITLE.split("");
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Ambient tint="#1a2f66" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${1 + f * 0.00018})` }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 30, letterSpacing: 16, color: K.gold, opacity: interpolate(f, [16, 46], [0, 1], clamp) }}>2026 감염병위기관리국 연말 워크숍</div>
        <div style={{ display: "flex", marginTop: 46, fontFamily: SERIF, fontWeight: 900, fontSize: 132, color: K.ink, letterSpacing: -5 }}>
          {chars.map((c, i) => {
            const p = sp(f, fps, 40 + i * 4, 26);
            return (
              <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${(1 - p) * 46}px)`, opacity: Math.min(1, p * 1.6), filter: `blur(${(1 - Math.min(1, p)) * 10}px)`, color: i < 3 ? K.gold : K.ink }}>
                {c}
              </span>
            );
          })}
        </div>
        <div style={{ width: interpolate(f, [120, 190], [0, 880], { ...clamp, easing: ease }), height: 2, background: `linear-gradient(90deg, transparent, ${K.gold}, transparent)`, marginTop: 40 }} />
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 38, color: K.dim, marginTop: 40, letterSpacing: 2, opacity: interpolate(f, [170, 205], [0, 1], clamp), transform: `translateY(${interpolate(f, [170, 205], [14, 0], clamp)}px)` }}>{AUTHOR}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── 2. 인트로: 2026년 업무계획 ───────────── */
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const A = 250; // 1부 길이: 2026년 업무계획
  const B = 480; // 2부 끝: 하반기 핵심 추진과제
  const o1 = interpolate(f, [0, 18, A - 18, A], [0, 1, 1, 0], clamp);
  const o2 = interpolate(f, [A, A + 20, B - 18, B], [0, 1, 1, 0], clamp);
  const o3 = interpolate(f, [B, B + 20, INTRO - 22, INTRO], [0, 1, 1, 0], clamp);
  const zoom = interpolate(f, [A + 50, B - 40], [1, 1.55], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Ambient tint="#16407a" />
      {/* 1부 */}
      <AbsoluteFill style={{ opacity: o1, padding: "150px 120px" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: K.gold }}>2026년 질병관리청 업무계획</div>
        <div style={{ marginTop: 26 }}>
          <Lines text={"‘건강한 국민,\n안전한 사회’"} delay={10} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 124, color: K.ink, letterSpacing: -4, lineHeight: 1.18 }} />
        </div>
        <div style={{ display: "flex", gap: 28, marginTop: 70 }}>
          {PILLARS.map((p, i) => {
            const s = sp(f, fps, 60 + i * 12);
            const hot = i === 0 ? interpolate(f, [130, 160], [0, 1], clamp) : 0;
            const cold = i === 0 ? 1 : interpolate(f, [130, 160], [1, 0.35], clamp);
            return (
              <div key={i} style={{ flex: 1, padding: "30px 34px", border: `1.5px solid ${i === 0 ? K.gold : K.faint}`, borderRadius: 10, background: `rgba(230,189,114,${0.12 * hot})`, opacity: s * cold, transform: `translateY(${(1 - s) * 40}px)` }}>
                <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: K.gold, letterSpacing: 4 }}>0{i + 1}</div>
                <div style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 40, color: K.ink, marginTop: 10, lineHeight: 1.35, whiteSpace: "pre-line", letterSpacing: -1 }}>{p}</div>
                {i === 0 ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: K.gold, marginTop: 18, opacity: hot, letterSpacing: -0.5 }}>→ 감염병 위기대응체계 고도화</div> : null}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* 2부: 하반기 핵심 추진과제 요약 */}
      <AbsoluteFill style={{ opacity: o2, alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", top: 86, left: 120, fontFamily: FONT, fontWeight: 700, fontSize: 30, letterSpacing: 8, color: K.gold }}>2026년 하반기 핵심 추진과제 · 7. 16.</div>
        <div style={{ width: 1280, height: 700, marginTop: 10, overflow: "hidden", borderRadius: 12, boxShadow: "0 40px 120px rgba(0,0,0,0.7)", background: "#fff" }}>
          <Img src={staticFile("story/plan.jpg")} style={{ width: 1280, transform: `scale(${zoom})`, transformOrigin: "0% 62%" }} />
        </div>
        <div style={{ position: "absolute", bottom: 56, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontWeight: 600, fontSize: 46, color: K.ink, letterSpacing: -1, opacity: interpolate(f, [A + 110, A + 140], [0, 1], clamp), textShadow: "0 4px 30px #000" }}>
          첫 번째 과제, <span style={{ color: K.gold }}>신종감염병 위기대응체계 고도화</span>
        </div>
      </AbsoluteFill>
      {/* 3부 */}
      <AbsoluteFill style={{ opacity: o3, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Lines text={"그 첫 번째 과제가,\n우리의 일이었습니다"} delay={B + 14} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: K.ink, letterSpacing: -3.5, lineHeight: 1.25, textAlign: "center" }} />
        <div style={{ display: "flex", gap: 18, marginTop: 64 }}>
          {DEPTS.map((d, i) => {
            const s = sp(f, fps, B + 70 + i * 9);
            return (
              <div key={d} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: K.ink, padding: "14px 28px", border: `1.5px solid ${K.goldDim}`, borderRadius: 99, opacity: s, transform: `translateY(${(1 - s) * 24}px)`, letterSpacing: -0.5 }}>
                {d}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 28, color: K.dim, marginTop: 30, letterSpacing: 8, opacity: interpolate(f, [B + 130, B + 160], [0, 1], clamp) }}>감염병위기관리국</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── 3. 활동 장면 ───────────── */
const MONTHS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

const EventScene: React.FC<{ e: Ev; dur: number; idx: number }> = ({ e, dur, idx }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = interpolate(f, [0, 16], [0, 1], clamp);
  const out = interpolate(f, [dur - 14, dur], [1, 0], clamp);
  const cover = staticFile(`story/covers/${e.key}.jpg`);
  const paper = sp(f, fps, 6, 22);
  const drift = f / dur;
  const flip = idx % 2 === 1; // 장면마다 좌우 배치를 바꿔 리듬을 준다
  const textX = flip ? 1010 : 120;
  const paperX = flip ? 170 : 1180;
  return (
    <AbsoluteFill style={{ opacity: inn * out }}>
      <Ambient img={cover} tint={idx % 3 === 0 ? "#1b3a7a" : idx % 3 === 1 ? "#12465a" : "#3a2a6a"} />

      {/* 보도자료 표지 + 사진 */}
      {e.photos ? (
        <div style={{ position: "absolute", left: flip ? 80 : 960, top: 80, width: 880, height: 880 }}>
          {/* 표지는 뒤에 작게 */}
          <div style={{ position: "absolute", left: flip ? 20 : 500, top: 0, width: 360, perspective: 1400 }}>
            <div style={{ width: 360, height: 509, background: "#fff", borderRadius: 4, overflow: "hidden", boxShadow: "0 30px 90px rgba(0,0,0,0.7)", transform: `translateY(${(1 - paper) * 90 - drift * 12}px) rotateY(${(flip ? 1 : -1) * 12}deg) rotateZ(${(flip ? -1 : 1) * 3}deg)`, opacity: Math.min(1, paper * 1.4) * 0.92 }}>
              <Img src={cover} style={{ width: 360, display: "block" }} />
            </div>
          </div>
          {/* 사진: 자르거나 고치지 않고 원본 그대로 보여 준다 */}
          {e.photos.map((ph, k) => {
            const p = sp(f, fps, k === 0 ? 30 : 128, 20);
            const w = k === 0 ? 800 : 440;
            return (
              <div key={ph.file} style={{ position: "absolute", left: k === 0 ? (flip ? 70 : 10) : flip ? 0 : 430, top: k === 0 ? 250 : 610, width: w + 28, background: "#fbf8f1", padding: "14px 14px 10px", borderRadius: 4, boxShadow: "0 40px 110px rgba(0,0,0,0.78)", transform: `translateY(${(1 - p) * 70 - drift * (k === 0 ? 10 : 22)}px) rotate(${(k === 0 ? -1 : 1) * (flip ? -1 : 1) * (1.6 - p * 0.6)}deg) scale(${0.92 + p * 0.08})`, opacity: Math.min(1, p * 1.5) }}>
                <Img src={staticFile(`story/photos/${ph.file}`)} style={{ width: w, display: "block" }} />
                <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: k === 0 ? 22 : 18, color: "#3a3428", marginTop: 8, textAlign: "center", letterSpacing: -0.3 }}>{ph.caption}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ position: "absolute", left: paperX, top: 96, width: 590, perspective: 1600 }}>
          <div
            style={{
              width: 590,
              height: 834,
              background: "#fff",
              borderRadius: 6,
              overflow: "hidden",
              boxShadow: "0 50px 130px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.08)",
              transform: `translateY(${(1 - paper) * 120 - drift * 18}px) rotateY(${(flip ? 1 : -1) * (15 - drift * 5)}deg) rotateZ(${(flip ? -1 : 1) * (2.2 - drift)}deg) scale(${0.9 + paper * 0.1})`,
              opacity: Math.min(1, paper * 1.4),
            }}
          >
            <Img src={cover} style={{ width: 590, display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${flip ? 250 : 110}deg, rgba(255,255,255,0.22), transparent 38%)` }} />
          </div>
        </div>
      )}

      {/* 글 */}
      <div style={{ position: "absolute", left: textX, top: 138, width: 770 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 138, color: K.gold, letterSpacing: -5, lineHeight: 1, transform: `translateX(${(1 - sp(f, fps, 4)) * -40}px)`, opacity: sp(f, fps, 4) }}>{e.date}</div>
          <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: K.dim, letterSpacing: 6, opacity: interpolate(f, [18, 36], [0, 1], clamp) }}>2026</div>
        </div>
        <div style={{ display: "inline-block", marginTop: 26, fontFamily: FONT, fontWeight: 700, fontSize: 26, color: K.bg, background: K.gold, padding: "7px 18px", borderRadius: 4, letterSpacing: -0.3, opacity: interpolate(f, [16, 32], [0, 1], clamp) }}>{e.dept}</div>
        <div style={{ marginTop: 30 }}>
          <Lines text={e.head} delay={22} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 88, color: K.ink, letterSpacing: -3.5, lineHeight: 1.2 }} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: K.dim, lineHeight: 1.55, letterSpacing: -0.6, marginTop: 28, wordBreak: "keep-all", opacity: interpolate(f, [52, 76], [0, 1], clamp), transform: `translateY(${interpolate(f, [52, 76], [16, 0], clamp)}px)` }}>{e.body}</div>
        {e.metric ? (
          <div style={{ marginTop: 40, paddingTop: 26, borderTop: `1.5px solid ${K.goldDim}`, width: interpolate(f, [84, 124], [0, 800], { ...clamp, easing: ease }), overflow: "hidden" }}>
            <div style={{ width: 800, opacity: interpolate(f, [96, 120], [0, 1], clamp) }}>
              <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 62, color: K.gold, letterSpacing: -2, lineHeight: 1.15 }}>{e.metric[0]}</div>
              <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 27, color: K.dim, marginTop: 8, letterSpacing: -0.4 }}>{e.metric[1]}</div>
            </div>
          </div>
        ) : null}
      </div>

      <div style={{ position: "absolute", left: flip ? 80 : 960, bottom: 92, width: 880, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 19, color: "rgba(246,240,227,0.45)", letterSpacing: 0.5 }}>{e.photos ? "자료·사진: 질병관리청 보도자료 · 포토뉴스" : "자료: 질병관리청 보도자료"}</div>
    </AbsoluteFill>
  );
};

/** 열두 달 진행 표시 (활동 장면 전체에 걸쳐 고정) */
const YearBar: React.FC = () => {
  const f = useCurrentFrame(); // 0 = 첫 활동 장면 시작
  const abs = f + EV_FROM[0];
  let m = EVENTS[0].month;
  for (let i = 0; i < EVENTS.length; i++) {
    if (abs >= EV_FROM[i]) {
      const prev = i === 0 ? EVENTS[0].month : EVENTS[i - 1].month;
      m = interpolate(abs, [EV_FROM[i], EV_FROM[i] + 24], [prev, EVENTS[i].month], { ...clamp, easing: ease });
    }
  }
  const o = Math.min(interpolate(f, [0, 20], [0, 1], clamp), interpolate(abs, [CLOSING_FROM - 14, CLOSING_FROM], [1, 0], clamp));
  return (
    <div style={{ position: "absolute", left: 120, right: 120, bottom: 44, height: 40, opacity: o }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 2, background: K.faint }} />
      <div style={{ position: "absolute", left: 0, width: `${((m - 1) / 11) * 100}%`, top: 8, height: 2, background: K.gold }} />
      <div style={{ position: "absolute", left: `${((m - 1) / 11) * 100}%`, top: 2, width: 14, height: 14, marginLeft: -7, borderRadius: 99, background: K.gold, boxShadow: `0 0 20px ${K.gold}` }} />
      {MONTHS.map((x, i) => (
        <div key={x} style={{ position: "absolute", left: `${(i / 11) * 100}%`, top: 20, transform: "translateX(-50%)", fontFamily: FONT, fontWeight: Math.abs(m - 1 - i) < 0.5 ? 700 : 500, fontSize: 18, whiteSpace: "nowrap", color: Math.abs(m - 1 - i) < 0.5 ? K.ink : "rgba(246,240,227,0.38)" }}>
          {x}월
        </div>
      ))}
    </div>
  );
};

/* ───────────── 4. 마무리 ───────────── */
const Closing: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o1 = interpolate(f, [0, 20, 300, 326], [0, 1, 1, 0], clamp);
  const o2 = interpolate(f, [318, 344, 590, 614], [0, 1, 1, 0], clamp);
  const o3 = interpolate(f, [606, 636, 770, 794], [0, 1, 1, 0], clamp);
  const o4 = interpolate(f, [786, 812, CLOSING - 34, CLOSING - 6], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill>
      <Ambient tint="#1a3d7a" />
      {/* 표지 벽 */}
      <AbsoluteFill style={{ opacity: o1 }}>
        <div style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
          {EVENTS.map((e, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const p = sp(f, fps, 6 + i * 5, 20);
            return (
              <Img
                key={e.key}
                src={staticFile(`story/covers/${e.key}.jpg`)}
                style={{ position: "absolute", left: 96 + col * 296, top: 70 + row * 480 - f * 0.12, width: 250, height: 353, objectFit: "cover", objectPosition: "top", borderRadius: 4, boxShadow: "0 20px 60px rgba(0,0,0,0.6)", transform: `translateY(${(1 - p) * 160}px) rotate(${((i * 37) % 7) - 3}deg)`, opacity: Math.min(1, p * 1.4) }}
              />
            );
          })}
        </div>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(6,11,22,0.88) 0%, rgba(6,11,22,0.55) 55%, rgba(6,11,22,0.2) 100%)" }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <Lines text={"올 한 해 우리는\n이만큼 성장했습니다"} delay={70} style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 122, color: K.ink, letterSpacing: -4.5, lineHeight: 1.22, textAlign: "center", textShadow: "0 8px 50px #000" }} />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* 숫자 */}
      <AbsoluteFill style={{ opacity: o2, alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "grid", gridTemplateColumns: "760px 760px", gap: "44px 60px" }}>
          {STATS.map(([big, small], i) => {
            const s = sp(f, fps, 336 + i * 16);
            return (
              <div key={i} style={{ borderTop: `2px solid ${K.gold}`, paddingTop: 26, opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
                <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 92, color: K.ink, letterSpacing: -3, lineHeight: 1.1 }}>{big}</div>
                <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: K.dim, marginTop: 14, letterSpacing: -0.5 }}>{small}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      {/* 편지 */}
      <AbsoluteFill style={{ opacity: o3, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <Lines text={"이 이야기를, 꼭\n너에게 들려주고 싶었습니다"} delay={622} style={{ fontFamily: SERIF, fontWeight: 600, fontSize: 92, color: K.ink, letterSpacing: -3, lineHeight: 1.32, textAlign: "center" }} />
      </AbsoluteFill>
      {/* 끝 */}
      <AbsoluteFill style={{ opacity: o4, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.ink, letterSpacing: -3.5 }}>
          <span style={{ color: K.gold }}>너에게</span> 들려주고 싶은 이야기
        </div>
        <div style={{ width: 620, height: 2, background: `linear-gradient(90deg, transparent, ${K.gold}, transparent)`, marginTop: 34 }} />
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, color: K.dim, marginTop: 30, letterSpacing: 2 }}>{AUTHOR}</div>
        <div style={{ position: "absolute", bottom: 78, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 26, color: "rgba(246,240,227,0.7)", lineHeight: 1.7 }}>
          {NOTICE_TEXT}
          <br />
          <span style={{ fontSize: 21, color: "rgba(246,240,227,0.45)" }}>자료·사진 출처: 질병관리청 누리집 보도자료 · 포토뉴스</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── 전체 ───────────── */
export const Story: React.FC = () => {
  const T0 = NOTICE;
  const T1 = NOTICE + TITLE_DUR;
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      <Sequence durationInFrames={NOTICE}>
        <Cover />
      </Sequence>
      <Sequence from={T0} durationInFrames={TITLE_DUR}>
        <TitleCard />
      </Sequence>
      <Sequence from={T1} durationInFrames={INTRO}>
        <Intro />
      </Sequence>
      {EVENTS.map((e, i) => (
        <Sequence key={e.key} from={EV_FROM[i]} durationInFrames={e.dur ?? EV_DUR}>
          <EventScene e={e} dur={e.dur ?? EV_DUR} idx={i} />
        </Sequence>
      ))}
      <Sequence from={EV_FROM[0]} durationInFrames={CLOSING_FROM - EV_FROM[0]} layout="none">
        <YearBar />
      </Sequence>
      <Sequence from={CLOSING_FROM} durationInFrames={CLOSING}>
        <Closing />
      </Sequence>
      <Finish />
      {/* 배경음악: public/story/bgm.mp3 를 바꿔 넣으면 됩니다 */}
      <Audio src={staticFile("story/bgm.mp3")} volume={(f) => 0.9 * Math.min(interpolate(f, [NOTICE - 30, NOTICE + 30], [0, 1], clamp), interpolate(f, [TOTAL - 120, TOTAL - 10], [1, 0], clamp))} />
    </AbsoluteFill>
  );
};
