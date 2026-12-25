# 공모전 상황판 자동 갱신

노션 공개 DB(AI 공모전 자동 수집)와 콘테스트코리아 공모전 목록을 매일 읽어 claude.ai 상황판(Artifact)의 데이터를 바꿉니다.
노션 DB는 2026-10 말부터 새 행이 들어오지 않아, 콘테스트코리아를 주 수집원으로 더했습니다.
`_tools/`는 밑줄로 시작해서 지킬 사이트에는 게시되지 않습니다.

## 흐름

1. `scrape_notion.mjs` — 헤드리스 크로미움으로 노션 표를 열고, 화면에 보이는 30줄씩 스크롤하며
   줄(block id)별로 열 이름 기준으로 모읍니다. 10줄 미만이면 실패로 끝나 기존 데이터를 지킵니다.
2. `scrape_contestkorea.py` — 콘테스트코리아 공모전 8개 분야 목록(분야당 최대 8쪽)에서 접수 중인 것만 골라
   상세 페이지의 접수기간·시상내역·참가대상·대회지역·AI 3줄 요약을 읽습니다. `--merge`로 노션 rows 뒤에 붙입니다.
   20건 미만이면 실패로 끝나 기존 데이터를 지킵니다.
3. `scrape_aifilmcontests.py` — 해외 AI 영상·영화제 모음 사이트(aifilmcontests.com, robots.txt가 AI 에이전트 읽기 허용)의
   첫 화면 데이터에서 마감 전 공모전을 읽어 `--merge`로 붙입니다. 상금은 원화(만원)로 어림해 적고,
   참가비가 있거나 자격 제한(거주·국적·학생 전용·나이 상한·초연 조건)이 보이면 '확인 필요'로 미리 판정합니다.
   모음 사이트 정보이므로 지원 전 공식 요강 확인이 필요합니다. 5건 미만이면 실패로 끝나 기존 데이터를 지킵니다.
   (FilmFreeway·Festhome 검색은 자동 접근을 막아 쓰지 않습니다.)
4. `classify.py` — 마감 지난 것 제거, 중복 제거, 상금 최대 표기(만원), 1차 판정
   (지원 가능 · 확인 필요 · 제외), 태그(AI 명시 · 숏폼 · 직접 촬영 · 큰 상금), 추천 표시,
   처음 본 날(`firstSeen`, 최근 3일 = 신규)을 붙여 `feed.json`을 만듭니다.
5. 결과를 상황판 데이터베이스의 `feed/latest` 문서 하나에 통째로 씁니다.
   우리 진행 현황은 `ops/pipeline` 문서이며, 자동 갱신은 이 문서를 건드리지 않습니다.

```bash
node _tools/contests/scrape_notion.mjs notion_raw.json
python3 _tools/contests/scrape_contestkorea.py merged_raw.json --merge notion_raw.json
python3 _tools/contests/scrape_aifilmcontests.py merged_raw.json --merge merged_raw.json
python3 _tools/contests/classify.py merged_raw.json feed.json --prev prev_feed.json
```

## 인증서

크로미움은 리눅스에서 NSS 저장소(`~/.pki/nssdb`)의 인증서를 씁니다. 원격 세션의 프록시 인증서는
바뀔 수 있으니 실행 전에 현재 인증서를 등록합니다. 인증서 검사를 끄는 옵션은 쓰지 않습니다.

```bash
command -v certutil || apt-get install -y -q libnss3-tools
certutil -A -d sql:$HOME/.pki/nssdb -n "ccr-agent-proxy-$(date +%Y%m%d%H%M)" -t "C,," -i /root/.ccr/agent-proxy-ca.crt
```

## 사람 확인 판정

요강 원문으로 확인한 결과는 `overrides.json`에 `match`(이름 일부)·`status`·`reasons`로 적습니다.
`classify.py`가 자동 판정 뒤에 덮어써서, 다음 날 갱신에도 유지됩니다.

## 판정의 한계

판정은 공모전 이름과 요약에 나온 낱말만 봅니다. '확인 필요'와 신규 고액 공모전은 요강 원문을 열어
나이·지역·직업 제한과 직접 촬영 필수 여부를 사람이(또는 매일 도는 세션이) 확인해야 합니다.
