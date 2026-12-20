// AI 미션 그룹 - 진단 응답 저장 + 운영진 라운지 (구글 시트 > 확장 프로그램 > Apps Script 에 붙여넣기)

const TEAM_CODE = '0000';            // 운영진끼리만 아는 비밀번호로 바꾸세요
const OP_COUNT = 5;                  // 운영진 수
const BUNDLE_SIZES = [3, 3, 3, 2, 2];// 13개 그룹을 나누는 방식 (합이 13)
const RUNG_ROWS = 12;                // 사다리 가로줄 수

const HEADERS = ['제출시각','이름','그룹','연령대','기수','회차','총점','반','사용습관%','질문하는힘%','안전하게쓰기%','만들기자동화%','문항별점수','관심분야','사용도구','선호방식','궁금한것'];
const KEYS    = ['time','name','group','age','gen','round','total','level','a1','a2','a3','a4','answers','interests','tools','ways','ask'];

function prop(k, v) {
  const p = PropertiesService.getScriptProperties();
  if (v === undefined) { const s = p.getProperty(k); return s ? JSON.parse(s) : null; }
  p.setProperty(k, JSON.stringify(v));
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function txt(v, n) { v = v == null ? '' : String(v).slice(0, n || 200); return /^[=+\-@]/.test(v) ? "'" + v : v; }

function defaultOps() {
  return Array.from({ length: OP_COUNT }, (_, i) => ({ id: i, name: '운영진 ' + (i + 1), avatar: { skin: i % 4, hair: i % 4, hairColor: 0, outfit: i, acc: 0 }, intro: '', status: '', checks: { week: '', items: [false, false, false, false] }, groups: [] }));
}

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function makeLadder() {
  const groups = shuffle(Array.from({ length: 13 }, (_, i) => (i + 1) + '그룹'));
  const sizes = shuffle(BUNDLE_SIZES.slice());
  let k = 0;
  const bundles = sizes.map(n => groups.slice(k, k += n).sort((a, b) => parseInt(a) - parseInt(b)));
  const rungs = Array.from({ length: RUNG_ROWS }, () => Math.floor(Math.random() * (OP_COUNT - 1)));
  return { rungs, bundles, revealed: Array(OP_COUNT).fill(false) };
}
function endCol(rungs, c) { rungs.forEach(a => { if (a === c) c = a + 1; else if (a + 1 === c) c = a; }); return c; }

function state(code) {
  const ops = prop('ops') || defaultOps();
  let L = prop('ladder');
  if (!L) { L = makeLadder(); prop('ladder', L); }
  const ladder = { rungs: L.rungs, revealed: L.revealed, bundles: L.bundles.map((b, end) => L.revealed.some((r, c) => r && endCol(L.rungs, c) === end) ? b : null) };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const n = sh.getLastRow() - 1;
  const stats = {};
  if (n > 0) sh.getRange(2, 1, n, 17).getValues().forEach(r => {
    const g = String(r[2]); stats[g] = stats[g] || { resp: 0, asks: 0 };
    stats[g].resp++; if (String(r[16]).trim()) stats[g].asks++;
  });
  return { ops, ladder, stats, codeOk: code === TEAM_CODE };
}

function doGet(e) { return out(state(e && e.parameter ? e.parameter.code : '')); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);

    // 1) 진단 응답 (action 없음)
    if (!d.action) {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
      sh.appendRow(KEYS.map(k => txt(d[k], 2000)));
      return out({ ok: true });
    }

    // 2) 운영진 기능 (비밀번호 필요)
    if (d.code !== TEAM_CODE) return out({ ok: false, error: 'code' });
    const ops = prop('ops') || defaultOps();

    if (d.action === 'saveOp') {
      const o = ops[d.op.id]; if (!o) return out({ ok: false });
      const a = d.op.avatar || {};
      o.name = txt(d.op.name, 20) || o.name;
      o.avatar = { skin: +a.skin || 0, hair: +a.hair || 0, hairColor: +a.hairColor || 0, outfit: +a.outfit || 0, acc: +a.acc || 0 };
      o.intro = txt(d.op.intro, 300);
      o.status = txt(d.op.status, 60);
      o.checks = { week: txt(d.op.checks && d.op.checks.week, 10), items: [0, 1, 2, 3].map(i => !!(d.op.checks && d.op.checks.items && d.op.checks.items[i])) };
      prop('ops', ops);
    }
    if (d.action === 'reveal') {
      const L = prop('ladder') || makeLadder();
      const c = +d.col;
      if (!L.revealed[c]) { L.revealed[c] = true; ops[c].groups = L.bundles[endCol(L.rungs, c)]; prop('ladder', L); prop('ops', ops); }
    }
    if (d.action === 'resetLadder') {
      prop('ladder', makeLadder());
      ops.forEach(o => o.groups = []);
      prop('ops', ops);
    }
    return out({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
