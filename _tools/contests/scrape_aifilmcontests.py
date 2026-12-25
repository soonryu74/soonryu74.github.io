#!/usr/bin/env python3
"""aifilmcontests.com(해외 AI 영상·영화제 모음) → notion_raw.json과 같은 형식의 rows

사용: python3 scrape_aifilmcontests.py out.json [--merge 기존_merged_raw.json]
- 첫 화면에 들어 있는 공모전 데이터(이름·주최·마감·상금·참가비·참가 자격·공식 링크)를 읽습니다.
  robots.txt가 AI 에이전트의 읽기를 허용합니다(2026-12-23 확인).
- 마감이 지나지 않은 것만 남기고, 상금은 원화(만원)로 어림해 함께 적어 classify.py가 읽게 합니다.
- 참가비가 있거나 자격 제한(학생·나이·국적·거주)이 보이면 '판정'을 check로 미리 적습니다.
- --merge 를 주면 그 파일의 rows 뒤에 붙여 씁니다. 5건 미만이면 실패로 끝나 기존 데이터를 지킵니다.
"""
import json, re, sys, html, time, datetime as dt, urllib.request

URL = 'https://aifilmcontests.com/'
KST = dt.timezone(dt.timedelta(hours=9))
TODAY = dt.datetime.now(KST).date()
RATE = {'$': 1400, 'US$': 1400, 'USD': 1400, '€': 1500, 'EUR': 1500, '£': 1750, 'GBP': 1750,
        '¥': 9.5, 'JPY': 9.5, 'CNY': 195, 'RMB': 195, 'CAD': 1000, 'AUD': 900, '₩': 1, 'KRW': 1}

def get(url, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            return urllib.request.urlopen(req, timeout=40).read().decode('utf-8', 'ignore')
        except Exception:
            if k == tries - 1: raise
            time.sleep(2 * (k + 1))

def flight_records(page):
    """Next.js 스트림(self.__next_f.push)에 실린 'id:값' 줄을 풀어 사전으로 돌려줍니다."""
    pushes = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)</script>', page, re.S)
    s = ''.join(json.loads('"' + p + '"') for p in pushes)
    refs, recs = {}, []
    for line in s.split('\n'):
        m = re.match(r'^([0-9a-z]+):(.*)$', line)
        if not m: continue
        try: v = json.loads(m[2])
        except ValueError: continue
        refs[m[1]] = v
        stack = [v]                                   # 공모전 기록은 화면 구성 트리 안 깊숙이 들어 있음
        while stack:
            x = stack.pop()
            if isinstance(x, dict):
                if 'deadline' in x and 'name' in x and 'id' in x: recs.append(x)
                stack.extend(x.values())
            elif isinstance(x, list): stack.extend(x)
    def res(x):
        if isinstance(x, str) and x.startswith('$') and x[1:] in refs: return refs[x[1:]]
        return x
    for r in recs:
        for k in list(r): r[k] = res(r[k])
    return recs

def krw_man(text):
    """'$450,000+', '€1,500', '¥1,000,000' 같은 표기에서 가장 큰 금액을 만원으로 어림합니다."""
    best = 0.0
    for cur, num, mult in re.findall(r'(US\$|\$|€|£|¥|₩|USD|EUR|GBP|JPY|CNY|RMB|CAD|AUD|KRW)\s*\$?\s*(\d[\d,\.]*)\s*(k\b|K\b|million\b|M\b)?', text or ''):
        try: v = float(num.replace(',', ''))
        except ValueError: continue
        v *= {'k': 1e3, 'K': 1e3, 'million': 1e6, 'M': 1e6}.get(mult, 1)
        best = max(best, v * RATE.get(cur, 0) / 10000)
    return int(round(best))

def kdate(iso):
    try: d = dt.date.fromisoformat((iso or '')[:10])
    except ValueError: return '', None
    return f'{d.year}년 {d.month}월 {d.day}일', d

RE_LIMIT = re.compile(r'residents?\s+of|citizens?\s+of|nationals\s+of|(open|limited|restricted)\s+(only\s+)?to\s+(students|residents|citizens|members)|students?\s+only|only\s+(for\s+)?students|must\s+be\s+(a\s+)?(student|resident|citizen|enrolled)|members?\s+only|invitation\s+only|by\s+invitation|aged?\s*\d+\s*[-–~]\s*\d+|under\s+\d+\s*(years|yrs)|premieres?\b', re.I)

def to_row(r):
    due_k, due = kdate(r.get('deadline'))
    if due is None or due < TODAY: return None
    if str(r.get('status', '')).lower() in ('closed', 'ended', 'past'): return None
    prize = re.sub(r'^\$\$', '$', str(r.get('prize') or ''))
    details = r.get('prizeDetails') if isinstance(r.get('prizeDetails'), list) else []
    man = krw_man(prize + ' ' + ' '.join(map(str, details)))
    fee = str(r.get('entryFee') or '').strip()
    elig = str(r.get('eligibility') or '').strip()
    cats = r.get('categories') if isinstance(r.get('categories'), list) else []
    tools = r.get('aiToolsAllowed') if isinstance(r.get('aiToolsAllowed'), list) else []
    reasons = []
    if fee and not re.match(r'(free|none|no\s*fee|\$?0\b)', fee, re.I): reasons.append(f'참가비 있음({fee[:40]})')
    if elig and RE_LIMIT.search(elig): reasons.append(f'자격 제한 확인({elig[:60]})')
    summary = (f"[해외·모음 사이트 정보, 공식 요강 확인 전] {html.unescape(str(r.get('description') or ''))[:300]} "
               f"참가비: {fee or '표기 없음'}. 참가 자격: {elig or '표기 없음'}. "
               f"부문: {', '.join(map(str, cats)) or '-'}. AI 도구: {', '.join(map(str, tools)) or '-'}. 생성형 AI 영상.")
    row = {
        'id': 'af-' + str(r['id']), '공모전명': str(r['name']).strip(), '등록일': kdate(r.get('createdAt'))[0],
        '링크__href': r.get('url') or URL, '링크': r.get('url') or URL,
        '마감일': due_k, '시작일': kdate(r.get('submissionOpen'))[0], '분야': 'AI영상(해외)',
        '상금': (prize + (f' (약 {man:,}만원)' if man else '')).strip(), '주최': str(r.get('organizer') or ''),
        '출처': 'aifilmcontests.com', '요약': summary, '지역': '해외',
    }
    if reasons: row['판정'], row['사유'] = 'check', reasons
    return row

def main():
    a = sys.argv[1:]
    out = a[0]
    recs = flight_records(get(URL))
    rows = [x for x in (to_row(r) for r in recs) if x]
    uniq = {r['id']: r for r in rows}
    rows = list(uniq.values())
    if len(rows) < 5:
        sys.exit(f'해외 {len(rows)}건 — 5건 미만이라 중단(기존 데이터 유지)')
    data = {'scrapedAt': dt.datetime.now(KST).isoformat(timespec='minutes'), 'source': 'aifilmcontests.com', 'rows': rows}
    if '--merge' in a:
        try:
            base = json.load(open(a[a.index('--merge') + 1], encoding='utf-8'))
            data['rows'] = [r for r in base.get('rows', []) if not str(r.get('id', '')).startswith('af-')] + rows
            data['source'] = (base.get('source') or '') + ' + 해외 AI 영상(aifilmcontests.com)'
        except (OSError, ValueError, IndexError) as e:
            print(f'합치기 건너뜀: {e}', file=sys.stderr)
    json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'해외 AI 영상·영화제 {len(rows)}건(마감 전, 기록 {len(recs)}건 중) · 합계 {len(data["rows"])}행 → {out}')

if __name__ == '__main__':
    main()
