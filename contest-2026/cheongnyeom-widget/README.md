# 청렴 백신 '맑음이' 소스 파일

바탕화면 청렴 위젯 `청렴백신_맑음이.exe`의 원본 소스입니다.

## 구성

| 파일·폴더 | 내용 |
|---|---|
| `main.go` | 위젯 프로그램 본체 (Go 언어, Windows 기본 API만 사용, 외부 라이브러리·네트워크 통신 없음) |
| `go.mod` | Go 프로젝트 설정 |
| `assets/` | 프로그램에 들어가는 그림 (캐릭터 5종, 말풍선 59종)과 목록 파일 `manifest.json` |
| `gen/content.json` | 청렴 한마디 22종, OX 퀴즈 12문항의 원문 |
| `gen/render.js` | 캐릭터(벡터 그림)와 말풍선을 그림 파일로 만드는 스크립트 |

## 만드는 순서

1. `gen/content.json`에 문구와 퀴즈를 적습니다.
2. `gen/render.js`가 캐릭터와 말풍선 그림을 `assets/`에 만듭니다. (Node.js, Playwright 필요)
3. Go 컴파일러로 `main.go`와 `assets/`를 실행 파일 하나로 묶습니다.

실행 파일 빌드 명령 (Go 1.24 이상)

Windows (PowerShell)

```powershell
$env:GOOS="windows"; $env:GOARCH="amd64"; go build -trimpath -ldflags "-H windowsgui -s -w" -o "청렴백신_맑음이.exe" .
```

Mac · Linux (터미널)

```bash
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-H windowsgui -s -w" -o "청렴백신_맑음이.exe" .
```

## 제작 방법

생성형 AI(Claude)와 대화하며 캐릭터 디자인, 문구·퀴즈, 프로그램 코드를 만들었습니다.
캐릭터와 말풍선은 새로 그린 창작물이며, 글꼴은 나눔스퀘어라운드(오픈 폰트 라이선스)를 사용했습니다.

## 보안성 검토 참고

프로그램이 시스템에서 하는 일을 소스 기준으로 정리했습니다. 괄호 안은 `main.go`에서 확인할 수 있는 위치입니다.

| 항목 | 내용 |
|---|---|
| 네트워크 통신 | 없음. 네트워크 관련 패키지를 사용하지 않습니다 (`import` 목록) |
| 외부 라이브러리 | 없음. Go 표준 라이브러리만 사용합니다 (`go.mod`에 의존성 없음) |
| 사용하는 Windows 구성 요소 | user32, gdi32, kernel32, advapi32, shell32 (창 표시, 그리기, 메뉴, 알림 영역 아이콘, 레지스트리) |
| 관리자 권한 | 필요 없음. 일반 사용자 권한으로 실행됩니다 |
| 만드는 파일 | `%APPDATA%\MalgeumiWidget\settings.json` 1개. 위젯 위치, 알림 간격, 퀴즈 정답 수, 첫 인사 표시 여부만 저장합니다 (`saveCfg`) |
| 읽는 파일 | 위 설정 파일 1개 (`loadCfg`). 그림은 실행 파일 안에 들어 있어 따로 읽지 않습니다 |
| 레지스트리 | 사용자가 메뉴에서 '윈도우 시작 시 자동 실행'을 켤 때만 `HKCU\Software\Microsoft\Windows\CurrentVersion\Run`에 값 1개(`MalgeumiWidget`)를 쓰고, 끄면 지웁니다 (`setAutoRun`). 기본값은 꺼짐입니다 |
| 수집하는 정보 | 없음. 키보드 입력, 화면, 클립보드, 다른 프로그램의 정보를 읽지 않습니다 |
| 다른 프로그램 실행 | 없음 |
| 중복 실행 방지 | 이름 있는 뮤텍스 1개를 만듭니다 (`main`) |
| 삭제 방법 | 실행 파일과 위 설정 폴더를 지우면 됩니다. 자동 실행을 켰다면 먼저 메뉴에서 끄세요 |

제출한 실행 파일 정보

- 파일: `청렴백신_맑음이.exe` (3540992바이트, 64비트 Windows용)
- SHA-256: `7e7841de33f2a6be3fff4f57559938bba8b78e0a3ec5e78a9065abc21c0bd777`
- 빌드 도구: go1.24.7, 코드 서명 없음 (실행 시 Windows SmartScreen 경고가 표시될 수 있음)
