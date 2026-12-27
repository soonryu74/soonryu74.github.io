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
