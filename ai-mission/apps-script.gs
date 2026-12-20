// AI 리터러시 진단 응답 저장용 (구글 시트 > 확장 프로그램 > Apps Script 에 붙여넣기)
const HEADERS = ['제출시각','이름','그룹','연령대','기수','회차','총점','반','사용습관%','질문하는힘%','안전하게쓰기%','만들기자동화%','문항별점수','관심분야','사용도구','선호방식','궁금한것'];
const KEYS    = ['time','name','group','age','gen','round','total','level','a1','a2','a3','a4','answers','interests','tools','ways','ask'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    const d = JSON.parse(e.postData.contents);
    // 수식으로 해석되지 않도록 = + - @ 로 시작하는 글자 앞에 ' 를 붙임
    sh.appendRow(KEYS.map(k => {
      const v = d[k] == null ? '' : String(d[k]).slice(0, 2000);
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
