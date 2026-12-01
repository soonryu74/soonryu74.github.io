// 청렴 백신 '맑음이' — 바탕화면 청렴 위젯 (Windows)
// 외부 라이브러리·네트워크 통신 없이 Win32 API만 사용합니다.
package main

import (
	"bytes"
	"embed"
	"encoding/json"
	"image"
	"image/draw"
	"image/png"
	"math"
	"math/rand"
	"os"
	"path/filepath"
	"runtime"
	"syscall"
	"time"
	"unsafe"
)

//go:embed assets/*.png assets/manifest.json
var assetFS embed.FS

type quizItem struct {
	Q, Ok, No, Answer string
	O, X              [4]int
}
type manifestT struct {
	BubbleW, BubbleH, CharW, CharH int
	Messages                       []string
	Quizzes                        []quizItem
}
type settingsT struct {
	X, Y        int32
	HasPos      bool
	IntervalMin int
	Antibodies  int
	Greeted     bool
}

const (
	winW    = 360
	winH    = 444
	charX   = 95
	charY   = 264
	bobAmp  = 4.0
	tickMs  = 60
	appName = "MalgeumiWidget"
)

var (
	user32   = syscall.NewLazyDLL("user32.dll")
	gdi32    = syscall.NewLazyDLL("gdi32.dll")
	kernel32 = syscall.NewLazyDLL("kernel32.dll")
	advapi32 = syscall.NewLazyDLL("advapi32.dll")
	shell32  = syscall.NewLazyDLL("shell32.dll")

	pRegisterClassEx     = user32.NewProc("RegisterClassExW")
	pCreateWindowEx      = user32.NewProc("CreateWindowExW")
	pDefWindowProc       = user32.NewProc("DefWindowProcW")
	pGetMessage          = user32.NewProc("GetMessageW")
	pTranslateMessage    = user32.NewProc("TranslateMessage")
	pDispatchMessage     = user32.NewProc("DispatchMessageW")
	pPostQuitMessage     = user32.NewProc("PostQuitMessage")
	pShowWindow          = user32.NewProc("ShowWindow")
	pUpdateLayeredWindow = user32.NewProc("UpdateLayeredWindow")
	pGetDC               = user32.NewProc("GetDC")
	pReleaseDC           = user32.NewProc("ReleaseDC")
	pSetTimer            = user32.NewProc("SetTimer")
	pSetCapture          = user32.NewProc("SetCapture")
	pReleaseCapture      = user32.NewProc("ReleaseCapture")
	pGetCursorPos        = user32.NewProc("GetCursorPos")
	pSetWindowPos        = user32.NewProc("SetWindowPos")
	pSystemParametersInf = user32.NewProc("SystemParametersInfoW")
	pGetSystemMetrics    = user32.NewProc("GetSystemMetrics")
	pCreatePopupMenu     = user32.NewProc("CreatePopupMenu")
	pAppendMenu          = user32.NewProc("AppendMenuW")
	pTrackPopupMenu      = user32.NewProc("TrackPopupMenu")
	pDestroyMenu         = user32.NewProc("DestroyMenu")
	pSetForegroundWindow = user32.NewProc("SetForegroundWindow")
	pMessageBox          = user32.NewProc("MessageBoxW")
	pLoadCursor          = user32.NewProc("LoadCursorW")
	pLoadIcon            = user32.NewProc("LoadIconW")
	pDestroyWindow       = user32.NewProc("DestroyWindow")

	pCreateCompatibleDC = gdi32.NewProc("CreateCompatibleDC")
	pCreateDIBSection   = gdi32.NewProc("CreateDIBSection")
	pSelectObject       = gdi32.NewProc("SelectObject")

	pGetModuleHandle = kernel32.NewProc("GetModuleHandleW")
	pCreateMutex     = kernel32.NewProc("CreateMutexW")

	pRegSetKeyValue    = advapi32.NewProc("RegSetKeyValueW")
	pRegDeleteKeyValue = advapi32.NewProc("RegDeleteKeyValueW")
	pRegGetValue       = advapi32.NewProc("RegGetValueW")

	pShellNotifyIcon = shell32.NewProc("Shell_NotifyIconW")
)

const (
	wmDestroy     = 0x0002
	wmTimer       = 0x0113
	wmCommand     = 0x0111
	wmLButtonDown = 0x0201
	wmLButtonUp   = 0x0202
	wmMouseMove   = 0x0200
	wmRButtonUp   = 0x0205
	wmTray        = 0x0400 + 1

	idMsg, idQuiz, idInt10, idInt30, idInt60, idIntOff, idAuto, idInfo, idExit = 1, 2, 10, 11, 12, 13, 20, 30, 99
)

type point struct{ X, Y int32 }
type size struct{ CX, CY int32 }
type rect struct{ L, T, R, B int32 }
type msgT struct {
	Hwnd    uintptr
	Message uint32
	WParam  uintptr
	LParam  uintptr
	Time    uint32
	Pt      point
}
type wndClassEx struct {
	Size                 uint32
	Style                uint32
	WndProc              uintptr
	ClsExtra, WndExtra   int32
	Instance, Icon       uintptr
	Cursor, Background   uintptr
	MenuName, ClassName  *uint16
	IconSm               uintptr
}
type bitmapInfoHeader struct {
	Size                         uint32
	Width, Height                int32
	Planes, BitCount             uint16
	Compression, SizeImage       uint32
	XPels, YPels                 int32
	ClrUsed, ClrImportant        uint32
}
type notifyIconData struct {
	Size             uint32
	Hwnd             uintptr
	ID               uint32
	Flags            uint32
	CallbackMessage  uint32
	Icon             uintptr
	Tip              [128]uint16
	State, StateMask uint32
	Info             [256]uint16
	Version          uint32
	InfoTitle        [64]uint16
	InfoFlags        uint32
	Guid             [16]byte
	BalloonIcon      uintptr
}

// ---- 상태 ----
var (
	man      manifestT
	imgs     = map[string]*image.RGBA{}
	cfg      = settingsT{IntervalMin: 30}
	hwnd     uintptr
	hIcon    uintptr
	memDC    uintptr
	dibBits  unsafe.Pointer
	canvas   *image.RGBA
	posX     int32
	posY     int32
	start    = time.Now()
	lastSig  string

	bubble      string // 현재 말풍선 이미지 이름 ("" = 없음)
	bubbleSince time.Time
	bubbleUntil time.Time
	quizIdx     = -1 // 문제 풀이 중인 퀴즈 번호
	mood        = "idle"
	moodUntil   time.Time
	nextAuto    time.Time
	msgOrder    []int
	quizOrder   []int

	pressed   bool
	dragging  bool
	pressPt   point
	pressPos  point
)

func u16(s string) *uint16 { p, _ := syscall.UTF16PtrFromString(s); return p }

func loadAssets() {
	b, _ := assetFS.ReadFile("assets/manifest.json")
	json.Unmarshal(b, &man)
	entries, _ := assetFS.ReadDir("assets")
	for _, e := range entries {
		if filepath.Ext(e.Name()) != ".png" {
			continue
		}
		data, _ := assetFS.ReadFile("assets/" + e.Name())
		src, err := png.Decode(bytes.NewReader(data))
		if err != nil {
			continue
		}
		dst := image.NewRGBA(src.Bounds())
		draw.Draw(dst, dst.Bounds(), src, src.Bounds().Min, draw.Src) // 프리멀티플라이드 RGBA
		imgs[e.Name()] = dst
	}
}

func cfgPath() string {
	dir := filepath.Join(os.Getenv("APPDATA"), appName)
	os.MkdirAll(dir, 0o755)
	return filepath.Join(dir, "settings.json")
}
func loadCfg() {
	if b, err := os.ReadFile(cfgPath()); err == nil {
		json.Unmarshal(b, &cfg)
	}
}
func saveCfg() {
	cfg.X, cfg.Y, cfg.HasPos = posX, posY, true
	if b, err := json.Marshal(cfg); err == nil {
		os.WriteFile(cfgPath(), b, 0o644)
	}
}

func scheduleAuto() {
	if cfg.IntervalMin <= 0 {
		nextAuto = time.Time{}
		return
	}
	nextAuto = time.Now().Add(time.Duration(cfg.IntervalMin) * time.Minute)
}

func nextFrom(order *[]int, n int) int {
	if len(*order) == 0 {
		*order = rand.Perm(n)
	}
	v := (*order)[0]
	*order = (*order)[1:]
	return v
}

func showBubble(name string, dur time.Duration) {
	bubble, bubbleSince, bubbleUntil = name, time.Now(), time.Now().Add(dur)
}
func showMessage() {
	quizIdx = -1
	showBubble(man.Messages[nextFrom(&msgOrder, len(man.Messages))], 12*time.Second)
	mood, moodUntil = "talk", time.Now().Add(1800*time.Millisecond)
	scheduleAuto()
}
func showQuiz() {
	quizIdx = nextFrom(&quizOrder, len(man.Quizzes))
	showBubble(man.Quizzes[quizIdx].Q, 90*time.Second)
	mood, moodUntil = "talk", time.Now().Add(1800*time.Millisecond)
	scheduleAuto()
}
func answerQuiz(ans string) {
	q := man.Quizzes[quizIdx]
	quizIdx = -1
	if ans == q.Answer {
		cfg.Antibodies++
		saveCfg()
		showBubble(q.Ok, 14*time.Second)
		mood, moodUntil = "happy", time.Now().Add(4*time.Second)
	} else {
		showBubble(q.No, 14*time.Second)
		mood, moodUntil = "oops", time.Now().Add(4*time.Second)
	}
}
func closeBubble() { bubble, quizIdx = "", -1 }

func bobOffset() int {
	t := time.Since(start).Seconds()
	return int(math.Round(bobAmp * math.Sin(t*2*math.Pi/2.6)))
}

func currentFrame() string {
	now := time.Now()
	if now.Before(moodUntil) {
		if mood == "talk" && (now.UnixMilli()/170)%2 == 0 {
			return "char_idle.png"
		}
		return "char_" + mood + ".png"
	}
	if time.Since(start).Milliseconds()%4200 < 140 { // 깜빡임
		return "char_blink.png"
	}
	return "char_idle.png"
}

func render(force bool) {
	now := time.Now()
	if bubble != "" && now.After(bubbleUntil) {
		closeBubble()
	}
	fade := 255
	if bubble != "" {
		if e := now.Sub(bubbleSince).Milliseconds(); e < 240 {
			fade = int(e * 255 / 240)
		}
	}
	frame, bob := currentFrame(), bobOffset()
	sig := frame + bubble + string(rune(bob+100)) + string(rune(fade))
	if !force && sig == lastSig {
		return
	}
	lastSig = sig

	for i := range canvas.Pix {
		canvas.Pix[i] = 0
	}
	if b := imgs[bubble]; b != nil {
		rise := (255 - fade) * 8 / 255
		blit(b, 0, rise, fade)
	}
	if c := imgs[frame]; c != nil {
		blit(c, charX, charY+bob, 255)
	}
	// RGBA(프리멀티플라이드) → BGRA DIB
	n := winW * winH
	dst := unsafe.Slice((*byte)(dibBits), n*4)
	src := canvas.Pix
	for i := 0; i < n*4; i += 4 {
		dst[i], dst[i+1], dst[i+2], dst[i+3] = src[i+2], src[i+1], src[i], src[i+3]
	}
	pt := point{posX, posY}
	sz := size{winW, winH}
	zero := point{}
	blend := [4]byte{0, 0, 255, 1} // AC_SRC_OVER, 0, 전체 알파 255, AC_SRC_ALPHA
	pUpdateLayeredWindow.Call(hwnd, 0, uintptr(unsafe.Pointer(&pt)), uintptr(unsafe.Pointer(&sz)),
		memDC, uintptr(unsafe.Pointer(&zero)), 0, uintptr(unsafe.Pointer(&blend)), 2)
}

// 프리멀티플라이드 알파 합성 (alpha: 0~255 전체 투명도)
func blit(src *image.RGBA, ox, oy, alpha int) {
	sb := src.Bounds()
	for y := 0; y < sb.Dy(); y++ {
		dy := oy + y
		if dy < 0 || dy >= winH {
			continue
		}
		for x := 0; x < sb.Dx(); x++ {
			dx := ox + x
			if dx < 0 || dx >= winW {
				continue
			}
			si := y*src.Stride + x*4
			sa := int(src.Pix[si+3]) * alpha / 255
			if sa == 0 {
				continue
			}
			di := dy*canvas.Stride + dx*4
			inv := 255 - sa
			for k := 0; k < 3; k++ {
				canvas.Pix[di+k] = byte(int(src.Pix[si+k])*alpha/255 + int(canvas.Pix[di+k])*inv/255)
			}
			canvas.Pix[di+3] = byte(sa + int(canvas.Pix[di+3])*inv/255)
		}
	}
}

func inRect(x, y int, r [4]int) bool { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3] }

func onClick(x, y int) {
	if bubble != "" && y < man.BubbleH {
		if quizIdx >= 0 {
			q := man.Quizzes[quizIdx]
			if inRect(x, y, q.O) {
				answerQuiz("O")
			} else if inRect(x, y, q.X) {
				answerQuiz("X")
			}
			return
		}
		closeBubble()
		return
	}
	if quizIdx >= 0 {
		return // 문제 풀이 중에는 유지
	}
	showMessage()
}

func autoRunEnabled() bool {
	var typ, sz uint32
	r, _, _ := pRegGetValue.Call(0x80000001, uintptr(unsafe.Pointer(u16(`Software\Microsoft\Windows\CurrentVersion\Run`))),
		uintptr(unsafe.Pointer(u16(appName))), 0x2, uintptr(unsafe.Pointer(&typ)), 0, uintptr(unsafe.Pointer(&sz)))
	return r == 0
}
func setAutoRun(on bool) {
	key := uintptr(unsafe.Pointer(u16(`Software\Microsoft\Windows\CurrentVersion\Run`)))
	name := uintptr(unsafe.Pointer(u16(appName)))
	if !on {
		pRegDeleteKeyValue.Call(0x80000001, key, name)
		return
	}
	exe, err := os.Executable()
	if err != nil {
		return
	}
	v, _ := syscall.UTF16FromString(`"` + exe + `"`)
	pRegSetKeyValue.Call(0x80000001, key, name, 1, uintptr(unsafe.Pointer(&v[0])), uintptr(len(v)*2))
}

func showMenu() {
	m, _, _ := pCreatePopupMenu.Call()
	add := func(id int, text string, flags uintptr) {
		pAppendMenu.Call(m, flags, uintptr(id), uintptr(unsafe.Pointer(u16(text))))
	}
	chk := func(b bool) uintptr {
		if b {
			return 0x8
		}
		return 0
	}
	add(idMsg, "청렴 한마디 듣기", 0)
	add(idQuiz, "청렴 OX 퀴즈 풀기", 0)
	add(0, "", 0x800)
	add(0, "청렴 항체 "+itoa(cfg.Antibodies)+"개 획득", 0x1|0x2)
	add(0, "", 0x800)
	add(idInt10, "알림 간격: 10분", chk(cfg.IntervalMin == 10))
	add(idInt30, "알림 간격: 30분", chk(cfg.IntervalMin == 30))
	add(idInt60, "알림 간격: 1시간", chk(cfg.IntervalMin == 60))
	add(idIntOff, "알림 끄기 (누를 때만 말하기)", chk(cfg.IntervalMin <= 0))
	add(0, "", 0x800)
	add(idAuto, "윈도우 시작 시 자동 실행", chk(autoRunEnabled()))
	add(idInfo, "맑음이 소개", 0)
	add(idExit, "종료", 0)
	var pt point
	pGetCursorPos.Call(uintptr(unsafe.Pointer(&pt)))
	pSetForegroundWindow.Call(hwnd)
	pTrackPopupMenu.Call(m, 0x0020, uintptr(pt.X), uintptr(pt.Y), 0, hwnd, 0)
	pDestroyMenu.Call(m)
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	s := ""
	for n > 0 {
		s = string(rune('0'+n%10)) + s
		n /= 10
	}
	return s
}

func onCommand(id int) {
	switch id {
	case idMsg:
		showMessage()
	case idQuiz:
		showQuiz()
	case idInt10, idInt30, idInt60, idIntOff:
		cfg.IntervalMin = map[int]int{idInt10: 10, idInt30: 30, idInt60: 60, idIntOff: 0}[id]
		saveCfg()
		scheduleAuto()
	case idAuto:
		setAutoRun(!autoRunEnabled())
	case idInfo:
		pMessageBox.Call(hwnd, uintptr(unsafe.Pointer(u16(
			"청렴 백신 ‘맑음이’\n\n"+
				"맑은 물방울처럼 투명한 공직사회를 지키는 청렴 백신이에요.\n"+
				"청탁금지 · 이해충돌방지 · 불합리한 관행 근절을\n매일 한마디와 OX 퀴즈로 알려 드려요.\n\n"+
				"· 맑음이를 누르면: 청렴 한마디\n"+
				"· 오른쪽 버튼: 퀴즈, 알림 간격, 종료\n"+
				"· 끌어서 원하는 자리로 옮길 수 있어요.\n\n"+
				"인터넷에 연결하지 않으며, 어떤 정보도 외부로 보내지 않습니다.\n"+
				"법령 기준일: 2026년 12월 (청탁금지법·이해충돌방지법·공무원 행동강령)"))),
			uintptr(unsafe.Pointer(u16("맑음이 소개"))), 0x40)
	case idExit:
		pDestroyWindow.Call(hwnd)
	}
}

func wndProc(h uintptr, msg uint32, wp, lp uintptr) uintptr {
	switch msg {
	case wmTimer:
		if !nextAuto.IsZero() && time.Now().After(nextAuto) && bubble == "" && !pressed {
			showMessage()
		}
		render(false)
		return 0
	case wmLButtonDown:
		pressed, dragging = true, false
		pGetCursorPos.Call(uintptr(unsafe.Pointer(&pressPt)))
		pressPos = point{posX, posY}
		pSetCapture.Call(h)
		return 0
	case wmMouseMove:
		if pressed {
			var pt point
			pGetCursorPos.Call(uintptr(unsafe.Pointer(&pt)))
			dx, dy := pt.X-pressPt.X, pt.Y-pressPt.Y
			if dragging || dx*dx+dy*dy > 25 {
				dragging = true
				posX, posY = pressPos.X+dx, pressPos.Y+dy
				render(true)
			}
		}
		return 0
	case wmLButtonUp:
		if pressed {
			pReleaseCapture.Call()
			pressed = false
			if dragging {
				dragging = false
				saveCfg()
			} else {
				onClick(int(int16(lp&0xffff)), int(int16((lp>>16)&0xffff)))
				render(true)
			}
		}
		return 0
	case wmRButtonUp:
		showMenu()
		return 0
	case wmTray:
		if lp == wmLButtonUp {
			showMessage()
			render(true)
		} else if lp == wmRButtonUp {
			showMenu()
		}
		return 0
	case wmCommand:
		onCommand(int(wp & 0xffff))
		render(true)
		return 0
	case wmDestroy:
		tray(false)
		saveCfg()
		pPostQuitMessage.Call(0)
		return 0
	}
	r, _, _ := pDefWindowProc.Call(h, uintptr(msg), wp, lp)
	return r
}

func tray(add bool) {
	var nid notifyIconData
	nid.Size = uint32(unsafe.Sizeof(nid))
	nid.Hwnd, nid.ID = hwnd, 1
	if !add {
		pShellNotifyIcon.Call(2, uintptr(unsafe.Pointer(&nid)))
		return
	}
	nid.Flags = 0x1 | 0x2 | 0x4
	nid.CallbackMessage = wmTray
	nid.Icon = hIcon
	tip, _ := syscall.UTF16FromString("청렴 백신 맑음이")
	copy(nid.Tip[:], tip)
	pShellNotifyIcon.Call(0, uintptr(unsafe.Pointer(&nid)))
}

func main() {
	runtime.LockOSThread()
	// 중복 실행 방지
	if _, _, e := pCreateMutex.Call(0, 0, uintptr(unsafe.Pointer(u16("Local\\"+appName)))); e == syscall.Errno(183) {
		return
	}
	loadAssets()
	loadCfg()
	if len(man.Messages) == 0 {
		return
	}

	inst, _, _ := pGetModuleHandle.Call(0)
	hIcon, _, _ = pLoadIcon.Call(inst, 1) // 리소스 아이콘
	if hIcon == 0 {
		hIcon, _, _ = pLoadIcon.Call(0, 32512)
	}
	cursor, _, _ := pLoadCursor.Call(0, 32649) // 손 모양
	cls := u16("MalgeumiWidgetWindow")
	wc := wndClassEx{WndProc: syscall.NewCallback(wndProc), Instance: inst, Cursor: cursor, ClassName: cls, Icon: hIcon, IconSm: hIcon}
	wc.Size = uint32(unsafe.Sizeof(wc))
	pRegisterClassEx.Call(uintptr(unsafe.Pointer(&wc)))

	// 기본 위치: 작업 영역 오른쪽 아래
	var wa rect
	pSystemParametersInf.Call(0x0030, 0, uintptr(unsafe.Pointer(&wa)), 0)
	posX, posY = wa.R-winW-24, wa.B-winH-8
	if cfg.HasPos {
		vx, _, _ := pGetSystemMetrics.Call(76)
		vy, _, _ := pGetSystemMetrics.Call(77)
		vw, _, _ := pGetSystemMetrics.Call(78)
		vh, _, _ := pGetSystemMetrics.Call(79)
		if cfg.X > int32(vx)-winW+80 && cfg.X < int32(vx)+int32(vw)-80 && cfg.Y > int32(vy)-winH+80 && cfg.Y < int32(vy)+int32(vh)-80 {
			posX, posY = cfg.X, cfg.Y
		}
	}

	// WS_EX_LAYERED | WS_EX_TOPMOST | WS_EX_TOOLWINDOW, WS_POPUP
	hwnd, _, _ = pCreateWindowEx.Call(0x00080000|0x00000008|0x00000080, uintptr(unsafe.Pointer(cls)),
		uintptr(unsafe.Pointer(u16("청렴 백신 맑음이"))), 0x80000000,
		uintptr(posX), uintptr(posY), winW, winH, 0, 0, inst, 0)
	if hwnd == 0 {
		return
	}

	screen, _, _ := pGetDC.Call(0)
	memDC, _, _ = pCreateCompatibleDC.Call(screen)
	bi := bitmapInfoHeader{Width: winW, Height: -winH, Planes: 1, BitCount: 32}
	bi.Size = uint32(unsafe.Sizeof(bi))
	dib, _, _ := pCreateDIBSection.Call(screen, uintptr(unsafe.Pointer(&bi)), 0, uintptr(unsafe.Pointer(&dibBits)), 0, 0)
	pReleaseDC.Call(0, screen)
	if dib == 0 || dibBits == nil {
		return
	}
	pSelectObject.Call(memDC, dib)
	canvas = image.NewRGBA(image.Rect(0, 0, winW, winH))

	if !cfg.Greeted {
		cfg.Greeted = true
		showBubble("greeting.png", 15*time.Second)
		mood, moodUntil = "happy", time.Now().Add(3*time.Second)
	} else {
		showMessage()
	}
	scheduleAuto()
	render(true)
	pShowWindow.Call(hwnd, 8) // SW_SHOWNA
	tray(true)
	pSetTimer.Call(hwnd, 1, tickMs, 0)
	saveCfg()

	var m msgT
	for {
		r, _, _ := pGetMessage.Call(uintptr(unsafe.Pointer(&m)), 0, 0, 0)
		if int32(r) <= 0 {
			break
		}
		pTranslateMessage.Call(uintptr(unsafe.Pointer(&m)))
		pDispatchMessage.Call(uintptr(unsafe.Pointer(&m)))
	}
}
