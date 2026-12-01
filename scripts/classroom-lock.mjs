// 강의실 잠금 도구 — 강의실 원고(HTML)를 암호로 잠가 coach/classroom.html 에 넣는다.
//
// 이 저장소는 공개라서, 원고를 그대로 올리면 암호 화면이 있어도 누구나 볼 수 있다.
// 그래서 원고는 올리지 않고(.gitignore), 암호로 잠근 결과만 올린다.
//
//   잠그기:  CLASSROOM_PW='암호' node scripts/classroom-lock.mjs lock
//   풀기:    CLASSROOM_PW='암호' node scripts/classroom-lock.mjs unlock
//            (원고를 잃어버렸을 때 classroom.html 에서 원고를 되살린다)
//
// Windows PowerShell 에서는:  $env:CLASSROOM_PW='암호'; node scripts/classroom-lock.mjs lock
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = 'coach/classroom-src.html';   // 원고 (올리지 않음)
const PAGE = 'coach/classroom.html';      // 공개되는 잠금 페이지
const ITER = 600000;                      // 페이지의 값과 같아야 한다
const MARK = /(<script id="vault" type="text\/plain">)([\s\S]*?)(<\/script>)/;

const pw = process.env.CLASSROOM_PW;
const mode = process.argv[2];
if (!pw || !['lock', 'unlock'].includes(mode)) {
  console.error("사용법: CLASSROOM_PW='암호' node scripts/classroom-lock.mjs lock|unlock");
  process.exit(1);
}

async function key(salt) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

const page = readFileSync(PAGE, 'utf8');
if (!MARK.test(page)) { console.error(PAGE + ' 에 vault 자리가 없습니다.'); process.exit(1); }

if (mode === 'lock') {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(salt), readFileSync(SRC)));
  const out = Buffer.concat([salt, iv, body]).toString('base64');
  writeFileSync(PAGE, page.replace(MARK, (_, a, _old, b) => a + out + b));
  console.log(`잠금 완료: ${SRC} → ${PAGE}`);
} else {
  const raw = Buffer.from(page.match(MARK)[2].trim(), 'base64');
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.subarray(16, 28) }, await key(raw.subarray(0, 16)), raw.subarray(28));
    writeFileSync(SRC, Buffer.from(plain));
    console.log(`원고 복원: ${PAGE} → ${SRC}`);
  } catch { console.error('암호가 맞지 않습니다.'); process.exit(1); }
}
