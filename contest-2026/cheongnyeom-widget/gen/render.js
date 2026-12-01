// 캐릭터·말풍선 이미지를 투명 PNG로 렌더링 (글자는 코드로 렌더링 → 뭉개짐 없음)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'content.json'), 'utf8'));
const OUT = path.join(__dirname, '..', 'assets');
const BW = 360, BH = 260, CW = 170, CH = 172;

const tagColor = { '청탁금지': '#1f8a70', '이해충돌방지': '#2f6fd0', '관행 근절': '#d9822b', '청렴 면역': '#7a5cd6', '안녕하세요': '#1f8a70' };

const css = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent;font-family:'NanumSquareRound',sans-serif}
.stage{width:${BW}px;height:${BH}px;position:relative}
.bubble{position:absolute;left:8px;right:8px;bottom:16px;background:#fff;border:2.5px solid #2b6f8f;border-radius:20px;
 padding:13px 16px 14px;box-shadow:0 4px 0 rgba(43,111,143,.18)}
.bubble:after{content:'';position:absolute;left:50%;bottom:-11px;width:18px;height:18px;background:#fff;
 border-right:2.5px solid #2b6f8f;border-bottom:2.5px solid #2b6f8f;transform:translateX(-50%) rotate(45deg);border-radius:0 0 4px 0}
.tag{display:inline-block;color:#fff;font-weight:800;font-size:12px;padding:4px 10px;border-radius:999px;margin-bottom:8px;letter-spacing:.2px}
.txt{font-size:15.5px;line-height:1.5;color:#17323f;font-weight:700;white-space:pre-line;word-break:keep-all}
.q .txt{font-size:15px}
.btns{display:flex;gap:12px;margin-top:11px;position:relative;z-index:2}
.btn{flex:1;height:38px;border-radius:12px;font-weight:800;font-size:19px;display:flex;align-items:center;justify-content:center;color:#fff}
.o{background:#2f6fd0;box-shadow:0 3px 0 #1f4f9c}.x{background:#e2574c;box-shadow:0 3px 0 #a93a31}
.res{font-weight:800;font-size:16.5px;margin-bottom:5px}
.ok .res{color:#1f8a70}.no .res{color:#d9822b}
.ans{display:inline-block;font-size:12px;font-weight:800;color:#2b6f8f;background:#e6f4f8;border-radius:8px;padding:3px 8px;margin-left:6px;vertical-align:2px}
.small .txt{font-size:14.5px}
`;

function bubble(kind, tag, text, extra = '') {
  const tc = tagColor[tag] || '#1f8a70';
  return `<div class="stage"><div class="bubble ${kind}">
  ${extra}<span class="tag" style="background:${tc}">${tag}</span>
  <div class="txt">${text}</div>
  ${kind === 'q' ? '<div class="btns"><div class="btn o">O</div><div class="btn x">X</div></div>' : ''}
  </div></div>`;
}
function result(ok, ans, text) {
  return `<div class="stage"><div class="bubble small ${ok ? 'ok' : 'no'}">
  <div class="res">${ok ? '정답! 청렴 항체 +1' : '아쉬워요, 다시 접종!'}<span class="ans">정답은 ${ans}</span></div>
  <div class="txt">${text}</div></div></div>`;
}

// 캐릭터: 맑은 물방울 모양의 청렴 백신 '맑음이' (직접 그린 벡터)
function character(mood) {
  const eyes = {
    idle: `<ellipse cx="66" cy="92" rx="7" ry="9" fill="#17323f"/><ellipse cx="104" cy="92" rx="7" ry="9" fill="#17323f"/>
           <circle cx="68.5" cy="88.5" r="2.6" fill="#fff"/><circle cx="106.5" cy="88.5" r="2.6" fill="#fff"/>`,
    blink: `<path d="M58 93 q8 5 16 0" stroke="#17323f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
            <path d="M96 93 q8 5 16 0" stroke="#17323f" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    happy: `<path d="M58 94 q8 -10 16 0" stroke="#17323f" stroke-width="3.6" fill="none" stroke-linecap="round"/>
            <path d="M96 94 q8 -10 16 0" stroke="#17323f" stroke-width="3.6" fill="none" stroke-linecap="round"/>`,
    oops: `<ellipse cx="66" cy="93" rx="6.5" ry="8" fill="#17323f"/><ellipse cx="104" cy="93" rx="6.5" ry="8" fill="#17323f"/>
           <circle cx="68" cy="90" r="2.3" fill="#fff"/><circle cx="106" cy="90" r="2.3" fill="#fff"/>
           <path d="M56 84 l14 -5" stroke="#17323f" stroke-width="3" stroke-linecap="round"/><path d="M114 84 l-14 -5" stroke="#17323f" stroke-width="3" stroke-linecap="round"/>`
  };
  eyes.talk = eyes.idle;
  const mouth = {
    idle: `<path d="M77 106 q8 7 16 0" stroke="#17323f" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    blink: `<path d="M77 106 q8 7 16 0" stroke="#17323f" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    talk: `<ellipse cx="85" cy="109" rx="6.5" ry="7" fill="#17323f"/><ellipse cx="85" cy="112" rx="3.6" ry="3" fill="#ff8f8f"/>`,
    happy: `<path d="M74 104 q11 15 22 0 z" fill="#17323f"/><path d="M79 110 q6 5 12 0 z" fill="#ff8f8f"/>`,
    oops: `<path d="M78 110 q7 -6 14 0" stroke="#17323f" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
  };
  const armR = mood === 'happy'
    ? `<path d="M128 104 q20 -16 18 -34" stroke="#3aa6c9" stroke-width="10" fill="none" stroke-linecap="round"/>`
    : `<path d="M128 112 q16 4 18 18" stroke="#3aa6c9" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  const sweat = mood === 'oops' ? `<path d="M132 62 q6 9 0 13 q-6 -4 0 -13z" fill="#9fdcf0" stroke="#3aa6c9" stroke-width="1.5"/>` : '';
  const spark = mood === 'happy' ? `<g fill="#ffd34d"><path d="M150 44 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"/><path d="M22 58 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 170 172">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f1fb"/><stop offset=".55" stop-color="#7fd3ec"/><stop offset="1" stop-color="#4fb6d8"/></linearGradient>
    <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fbf9a"/><stop offset="1" stop-color="#1f8a70"/></linearGradient>
  </defs>
  <ellipse cx="85" cy="163" rx="46" ry="6.5" fill="rgba(23,50,63,.16)"/>
  ${armR}
  <path d="M42 112 q-16 4 -18 18" stroke="#3aa6c9" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M85 10 C 100 34, 140 62, 140 104 C 140 138, 116 158, 85 158 C 54 158, 30 138, 30 104 C 30 62, 70 34, 85 10 Z" fill="url(#g)" stroke="#2b6f8f" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M60 60 C 50 72, 44 86, 44 98" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>
  <circle cx="50" cy="110" r="3.2" fill="#fff" opacity=".7"/>
  <ellipse cx="54" cy="106" rx="8" ry="5" fill="#ff9aa2" opacity=".55"/><ellipse cx="116" cy="106" rx="8" ry="5" fill="#ff9aa2" opacity=".55"/>
  ${eyes[mood]}${mouth[mood]}
  <g transform="translate(14,118)">
    <path d="M22 0 L42 6 V22 C42 34 33 42 22 46 C11 42 2 34 2 22 V6 Z" fill="url(#s)" stroke="#14604e" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 22 l7 8 13 -15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  ${sweat}${spark}
  </svg>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const manifest = { bubbleW: BW, bubbleH: BH, charW: CW, charH: CH, messages: [], quizzes: [] };
  const shot = async (html, w, h, file) => {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(`<style>${css}</style>${html}`);
    await page.evaluate(() => document.fonts.ready);
    let rects = null;
    if (await page.$('.btn.o')) {
      const o = await (await page.$('.btn.o')).boundingBox(), x = await (await page.$('.btn.x')).boundingBox();
      rects = { o: [o.x, o.y, o.x + o.width, o.y + o.height].map(Math.round), x: [x.x, x.y, x.x + x.width, x.y + x.height].map(Math.round) };
    }
    const bb = await page.$('.bubble');
    if (bb) { const b = await bb.boundingBox(); if (b.y < 0) throw new Error('말풍선이 넘칩니다: ' + file); }
    await page.screenshot({ path: path.join(OUT, file), omitBackground: true });
    await page.close();
    return rects;
  };
  for (const m of ['idle', 'blink', 'talk', 'happy', 'oops']) await shot(character(m), CW, CH, `char_${m}.png`);
  await shot(bubble('m', C.greeting[0], C.greeting[1]), BW, BH, 'greeting.png');
  for (let i = 0; i < C.messages.length; i++) {
    const f = `msg_${String(i).padStart(2, '0')}.png`;
    await shot(bubble('m', C.messages[i][0], C.messages[i][1]), BW, BH, f);
    manifest.messages.push(f);
  }
  for (let i = 0; i < C.quizzes.length; i++) {
    const [tag, q, ans, exp] = C.quizzes[i], n = String(i).padStart(2, '0');
    const r = await shot(bubble('q', tag, q, ''), BW, BH, `quiz_${n}_q.png`);
    await shot(result(true, ans, exp), BW, BH, `quiz_${n}_ok.png`);
    await shot(result(false, ans, exp), BW, BH, `quiz_${n}_no.png`);
    manifest.quizzes.push({ q: `quiz_${n}_q.png`, ok: `quiz_${n}_ok.png`, no: `quiz_${n}_no.png`, answer: ans, o: r.o, x: r.x });
  }
  // 아이콘용 256px
  const page = await browser.newPage({ viewport: { width: 256, height: 256 } });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{width:256px;height:256px}</style>${character('happy')}`);
  await page.screenshot({ path: path.join(OUT, 'icon_256.png'), omitBackground: true });
  fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1));
  await browser.close();
  console.log('ok', manifest.messages.length, manifest.quizzes.length);
})();
