// 「너에게 들려주고 싶은 이야기」 — 2026 감염병위기관리국 연말 워크숍 영상
// 모든 문구·숫자는 질병관리청 보도자료(kdca.go.kr) 본문에서 확인한 값입니다. 출처 글번호는 src 필드.

export const FPS = 30;

export const NOTICE_TEXT = "본 영상은 AI를 사용해 2026년 감염병위기관리국 주요 활동을 선정하고 제작하였습니다.";
export const TITLE = "너에게 들려주고 싶은 이야기";
export const AUTHOR = "위기관리총괄과 박영준";

export type Ev = {
  key: string; // public/story/covers/{key}.jpg
  date: string; // 화면 표기
  month: number;
  dept: string;
  head: string; // \n 으로 줄바꿈
  body: string;
  metric?: [string, string]; // [큰 숫자, 설명]
  photos?: { file: string; caption: string }[]; // 질병관리청 포토뉴스·보도자료 사진 (원본 그대로 사용)
  dur?: number;
  src: number; // 보도자료 글번호
};

export const EVENTS: Ev[] = [
  {
    key: "e0122",
    date: "1. 22.",
    month: 1,
    dept: "위기관리총괄과",
    head: "다음 팬데믹을\n먼저 물었습니다",
    body: "민·관 합동포럼으로 한 해를 열고, 위기관리체계 고도화의 방향을 함께 그렸습니다.",
    metric: ["3개 세션", "공중보건 대응 · 백신·치료제 · 국제협력"],
    photos: [
      { file: "p0122.jpg", caption: "1. 22. 민·관 합동포럼 개회사" },
    ],
    src: 309835,
  },
  {
    key: "e0202",
    date: "2. 2.",
    month: 2,
    dept: "검역정책과",
    head: "설 연휴를 앞둔\n공항의 긴장",
    body: "청장이 청주국제공항 입국장을 찾아 발열 감시부터 격리 이송까지 검역 현장을 점검했습니다.",
    metric: ["13개 공항·항만", "여행자 호흡기 감염병 검사 서비스 확대"],
    photos: [
      { file: "p0202.jpg", caption: "2. 2. 청주공항 입국 검역 현장 점검" },
      { file: "p0202c.jpg", caption: "설 연휴 대비 업무보고" },
    ],
    src: 309974,
  },
  {
    key: "e0417",
    date: "4. 17.",
    month: 4,
    dept: "비축물자관리과",
    head: "비축은,\n준비의 다른 이름",
    body: "차장이 방역물자 비축센터를 방문해 개인보호구 비축·관리 현황과 공급망을 점검했습니다.",
    metric: ["전국 3개소 · 24시간", "방역물자 비축센터 · 24시간 내 신속 배송 체계"],
    src: 310779,
  },
  {
    key: "e0517",
    date: "5. 17.",
    month: 5,
    dept: "신종감염병대응과",
    head: "에볼라, 그날\n바로 움직였습니다",
    body: "WHO가 국제공중보건비상사태를 선언한 날, 위기경보 ‘관심’을 발령하고 대책반을 꾸렸습니다.",
    metric: ["위기경보 ‘관심’", "5. 17. 발령 · 에볼라바이러스병 대책반 구성"],
    src: 311111,
  },
  {
    key: "e0604",
    date: "6. 4.",
    month: 6,
    dept: "검역정책과",
    head: "국경 안팎에서,\n같은 마음으로",
    body: "청장이 인천공항검역소에서 에볼라 검역대응체계를 점검했고, 아프리카CDC와도 공조를 넓혔습니다.",
    metric: ["5개국", "에볼라 중점검역관리지역 지정 (5. 26.)"],
    photos: [
      { file: "p0604.jpg", caption: "6. 4. 인천공항 T1 입국장 검역 현장 점검" },
      { file: "p0602a.jpg", caption: "6. 2. 질병관리청–아프리카CDC 고위급 회의" },
    ],
    src: 311314,
  },
  {
    key: "e0610",
    date: "6. 10.",
    month: 6,
    dept: "감염병 위기관리체계 고도화 추진단",
    head: "어떤 감염병\n위기에도",
    body: "예방부터 회복까지, 「감염병 위기관리체계 고도화 방안」을 발표했습니다.",
    metric: ["4대 전략 · 17개 과제", "방역·사회대응 · 의료대응 · 접종대응 · 연구개발"],
    dur: 330,
    photos: [
      { file: "p0610.jpg", caption: "6. 10. 감염병 위기관리체계 고도화 방안 발표" },
      { file: "p0518.jpg", caption: "5. 18. 제2차 민·관 합동포럼" },
    ],
    src: 311376,
  },
  {
    key: "e0714",
    date: "7. 14.",
    month: 7,
    dept: "의료대응지원과",
    head: "의료대응의\n최전선에서",
    body: "청장이 수도권 감염병전문병원(분당서울대병원)을 찾아 신종·고위험 감염병 의료대응체계를 점검했습니다.",
    metric: ["38개 기관 · 270병상", "국가지정 입원치료병상"],
    photos: [
      { file: "p0714.jpg", caption: "7. 14. 국가지정 입원치료병상 점검" },
      { file: "p0714b.jpg", caption: "주요 참석자 단체사진" },
    ],
    src: 311768,
  },
  {
    key: "e0818",
    date: "8. 18.",
    month: 8,
    dept: "위기관리총괄과",
    head: "방역과 일상을\n함께 지키는 법",
    body: "「감염병 위기 사회대응 매뉴얼」을 제정해 조치의 원칙과 의사결정 절차를 세웠습니다.",
    metric: ["7개 수단 · 4단계", "권고 · 권고 강화 · 제한 · 금지"],
    photos: [
      { file: "p0616.jpg", caption: "6. 16. 방역 및 사회대응 분과위원회 간담회" },
      { file: "p0921.jpg", caption: "9. 21. 감염병 위기 사회대응 정례포럼" },
    ],
    src: 312212,
  },
  {
    key: "e0827",
    date: "8. 27.",
    month: 8,
    dept: "에볼라바이러스병 대책반",
    head: "100일의\n총력 대응",
    body: "민·관이 함께한 100일. 검역과 21일 증상 감시를 이어 가며 국내 유입을 막았습니다.",
    metric: ["의사환자 3건 모두 음성", "위기경보 ‘관심’ · 종합위험도 ‘낮음’ 유지"],
    src: 312373,
  },
  {
    key: "e0915",
    date: "9. 15.",
    month: 9,
    dept: "위기관리총괄과 · 종합상황실",
    head: "훈련은,\n실전처럼",
    body: "에볼라 국내 유입을 가정한 안전한국훈련(9. 15.)과 관계기관 합동훈련(11. 20.)을 실시했습니다.",
    metric: ["14개 기관 · 약 70명", "안전한국훈련 · 합동훈련에는 80여 명 참여"],
    src: 312629,
  },
  {
    key: "e1001",
    date: "10. 1.",
    month: 10,
    dept: "검역정책과",
    head: "검역은, 더\n똑똑해졌습니다",
    body: "‘여행건강알림e’ 통합 운영, 주한미군 군용기 검역 MOU, 무작위 표본 검역조사 법제화까지.",
    metric: ["여행건강알림e", "해외여행 감염병·건강·검역 정보를 한곳에서"],
    src: 312807,
  },
  {
    key: "e1127",
    date: "11. 27.",
    month: 11,
    dept: "검역정책과",
    head: "그리고 오늘도,\n현장에서",
    body: "청장이 제주공항 검역 현장을 찾아 조류인플루엔자 인체감염증 유입 대비 태세를 점검했습니다.",
    metric: ["입국자 172만 명", "제주공항지소 검역 (2026년 10월 말 기준)"],
    src: 313572,
  },
];

export const NOTICE = 150;
export const TITLE_DUR = 360;
export const INTRO = 720;
export const EV_DUR = 270;
export const CLOSING = 870;

export const EV_FROM: number[] = [];
{
  let t = NOTICE + TITLE_DUR + INTRO;
  for (const e of EVENTS) {
    EV_FROM.push(t);
    t += e.dur ?? EV_DUR;
  }
}
export const CLOSING_FROM = EV_FROM[EV_FROM.length - 1] + (EVENTS[EVENTS.length - 1].dur ?? EV_DUR);
export const TOTAL = CLOSING_FROM + CLOSING;

export const PILLARS = ["새로운 감염병 재난에\n대비하는 질병관리청", "국민의 건강한 일상을\n보호하는 질병관리청", "미래 환경변화에\n대응하는 질병관리청"];
export const DEPTS = ["위기관리총괄과", "검역정책과", "의료대응지원과", "비축물자관리과", "신종감염병대응과"];

export const STATS: [string, string][] = [
  ["4대 전략 · 17개 과제", "감염병 위기관리체계 고도화 방안"],
  ["확진 0명", "에볼라 국내 유입 · 의사환자 3건 모두 음성 (11. 20. 기준)"],
  ["2회 · 150여 명", "에볼라 대비 훈련 (안전한국훈련 · 합동훈련)"],
  ["13개 공항·항만", "여행자 호흡기 감염병 검사"],
];
