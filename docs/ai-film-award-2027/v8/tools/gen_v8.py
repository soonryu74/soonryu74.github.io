#!/usr/bin/env python3
"""《입구》 v8 단일 진실 소스 생성기. v7 샷 정의(../v7/tools/gen_v7.py)를 가져와 바꾸고 새 샷을 더한다.
실행: python3 tools/gen_v8.py  (v8 폴더에서) -> 02 샷리스트, 03 프롬프트, 05 자막, 09 예산"""
import csv, math, os, copy, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..")
sp = importlib.util.spec_from_file_location("g7", os.path.join(HERE, "..", "..", "v7", "tools", "gen_v7.py")); g7 = importlib.util.module_from_spec(sp); sp.loader.exec_module(g7)
V7 = {s["shot_id"]: s for s in g7.S}; CH = dict(g7.CH); STYLE = g7.STYLE; CAVE = "lit only by the warm orange headlamps on their hard hats; pitch-black cave beyond the beams; no ambient fill"
INTRO_SEC, CREDIT_SEC, PRICE = 20, 20, 0.39   # 공식 요금표(2026-11-17 화면 확인): Seedance 2.0 1080p $0.39/초
ALLOWED = (4, 5, 6, 8, 10, 12, 15)                # 생성 화면에서 고를 수 있는 길이(초)
genlen = lambda d: next(a for a in ALLOWED if a >= math.ceil(d) + (0 if math.ceil(d) in ALLOWED and d >= 8 else 1)) if d < 15 else 15
NEG = g7.NEG + ", banners, posters, signs, printed letters on props, audience behind the speaker, hand touching cave wall, black bars, lantern or lamp fixture visible in frame, third hand"
CH["H34"] = "Kim Hae-in, 27, Korean woman cave surveyor, black hair tied back in a low ponytail, dark green field jacket, wearing a white hard hat with a small headlamp, calm guarded expression"
CH["D64"] = "Kim Dong-su at 64, grey cropped hair, weathered face, faded navy work jacket, wearing an old yellowed white hard hat with a small headlamp, avoids eye contact"
OLD_H34 = g7.CH["H34"]; OLD_D64 = g7.CH["D64"]
CH["D44"] = "Kim Dong-su at 44, lean Korean electrical line worker, bare-headed with short black hair, rain-soaked navy work jacket, bare hands with no gloves"   # 2005년: 안전모와 장갑은 아이가 쓰고 있다
CH["H07"] = "Kim Hae-in at 7, a small Korean girl with a short black bob, dark navy raincoat and navy rain boots, wearing her father's oversized white hard hat and oversized yellow rubber-coated work gloves"
RAIN = "grey overcast rain, flat daylight"; LAKE = CAVE + "; still black water"
HALL_BG = " Behind her is only a plain wall with a dim projected photo of a dark cave; no audience visible behind her, no banners, no signs, no posters."
SIL = ("Exactly the same shot as image 1: same framing, same boat, same two black silhouettes, same single warm light far behind them between the two figures, same darkness. "
       "Medium-wide static shot in almost total darkness on a black underground lake. An old man in a cap on the left and a woman with her hair tied back on the right sit at opposite ends "
       "of a small inflatable boat as pure black silhouettes with only a thin rim of light on their heads and shoulders. Their arms stay folded in against their own bodies; "
       "nothing extends into the gap between them. No faces visible, no hands visible. Full-frame 16:9, no black bars.")
S = []
def _add(s, scene, dur):
    s = copy.deepcopy(s); s["scene_id"] = scene; s["duration_sec"] = dur
    s["shot_id"] = f"{scene}-{sum(1 for x in S if x['scene_id']==scene)+1:02d}"
    if s["ai_tool"] == "Seedance": s["negative_prompt"] = NEG
    S.append(s); return s
OLD_D44 = "Kim Dong-su at 44, lean Korean electrical line worker, short black hair, rain-soaked navy work jacket, white hard hat"
def take(v7id, scene, dur, **over):          # v7 샷 재사용
    s = dict(V7[v7id]); s.update(over); s["prompt"] = s["prompt"].replace(OLD_D44, CH["D44"])
    if scene in ("S6","S7","S8","S9","S10"): s["prompt"] = s["prompt"].replace(OLD_H34, CH["H34"]).replace(OLD_D64, CH["D64"])
    else: s["prompt"] = s["prompt"].replace("Kim Hae-in, 34,", "Kim Hae-in, 27,")
    return _add(s, scene, dur)
def new(scene, dur, typ, chars, action, camera, light, audio, prompt, cont, claim, tool="Seedance", tries=4):
    return _add(dict(shot_type=typ, characters=chars, action=action, camera=camera, lighting=light, audio=audio, ai_tool=tool,
                     prompt=prompt, negative_prompt="n/a", continuity_id=cont, source_claim_id=claim, tries=tries), scene, dur)
r = lambda s, a, b: s.replace(a, b)

take("S0-01", "S0", INTRO_SEC)
# S1 꿈 14
new("S1",5,"dream wide","-","꿈: 온통 흰 벽, 아이의 숨소리","slow drift, soft focus","soft white glow, no visible source","아이 숨소리",
    "Dreamlike shot, a vast snow-white mineral cave wall filling the frame, soft glowing haze, shallow focus drifting slowly, quiet and unreal.","LOC_CAVE_WALL","C31")
new("S1",6,"dream close","H07","너무 큰 노란 장갑을 낀 작은 손이 흰 쪽으로 뻗는다. 화면 밖 '해인아!'","close on small hand, soft focus","soft white glow","숨소리, 화면 밖 남자 목소리",
    "Dreamlike close shot, a small child's hand wearing a far too large bright yellow rubber-coated work glove reaches slowly toward a glowing white wall, soft haze, shallow focus; the hand stops and the image begins to fade.","CH_H07;PR_GLOVE_NEW;LOC_CAVE_WALL","C31",tries=8)
new("S1",3,"black","-","암전","black frame","none","정적","n/a (black frame, edit)","EDIT_BLACK","C31",tool="NONE",tries=0)
# S2 2005 (무엇을 끌어안았는지는 숨긴다) 30
take("S1-01","S2",5, continuity_id="CH_D44;LOC_FIELD", action="비 오는 밭, 돌담 옆 전신주. 동수가 혼자 삽질을 한다",
     prompt=f"Wide shot in grey rain on an open bare muddy field in Jeju, a low black basalt stone wall behind and a single wooden utility pole standing in the field. {CH['D44']}, in dark work trousers and muddy work boots, works alone with a shovel at the base of the pole, small in the frame. No other people, no vehicles.")
take("S1-03","S2",4)
new("S2",4,"close","-","구멍: 바닥 없는 검은 허공, 찬 김","locked close",RAIN,"낮은 바람",
    "Close shot in rain of a narrow ragged break in muddy ground that opens into a vast black void below, like the roof of a cave; only pure darkness inside, no bottom, no soil walls, no roots; faint cold mist rising.","LOC_FIELD","F01")
new("S2",3,"close","D44","구멍 가장자리로 다급하게 뻗어 버티는 어른의 팔","close on forearm",RAIN,"거친 숨, 빗소리",
    "Close shot in rain, a man's forearm in a rain-soaked navy sleeve thrust down over the muddy edge of a hole, straining hard, his grip hidden below the frame edge; nothing below the edge is shown.","CH_D44;LOC_FIELD","C30",tries=6)
new("S2",4,"top-down","-","노란 장갑 한 짝이 어둠으로 떨어진다","top-down into the hole","weak daylight from above","장갑이 늦게 떨어지는 울림",
    "Top-down shot into a black void, a single clean bright yellow rubber-coated work glove tumbling down away from camera, shrinking until the darkness swallows it.","PR_GLOVE_NEW","C02",tries=8)
take("S1-06","S2",5, action="동수 얼굴: 공포, 거친 숨. 화면 아래의 무언가를 끌어안고 있다. 타이틀 합성",
     prompt=f"Close-up, {CH['D44']}, rain on his face, breathing hard, terrified, looking down at something he clutches against his chest just below the frame; the frame never shows what he holds.", tries=8)
new("S2",5,"wide from behind","D44","빗속에 웅크린 동수의 뒷모습. 주위엔 아무도 없다","static wide from behind",RAIN,"빗소리",
    f"Wide shot from behind in grey rain on an open bare muddy field, a low black basalt stone wall in the background and a wooden utility pole standing right beside him. {CH['D44']}, wearing dark work trousers and muddy work boots, kneels hunched over beside a ragged hole of collapsed soil, his back to the camera, his body completely hiding whatever he holds against his chest. He glances back over his shoulder, afraid of being seen, then turns away again. Nobody else around. No fence, no barbed wire, no bare feet.","CH_D44;LOC_FIELD","C30",tries=6)
# S3 행사장 26
take("S2-01","S3",4); take("S2-02","S3",4)
take("S2-03","S3",6, action="화면 밖 주민의 질문을 듣는 해인. 표정이 굳는다", prompt=f"Medium shot, {CH['H31']} on a low stage listening to a hostile question from an unseen man in the audience; she does not speak; her composed expression slowly tightens and her eyes drop."+HALL_BG)
take("S2-04","S3",3, prompt=f"Close-up, {CH['H31']} looks past the camera toward the back of the room and goes very still, without widening her eyes."+HALL_BG)
take("S2-05","S3",3)
take("S2-06","S3",3, prompt=f"Close-up, {CH['H31']} lowers her eyes and says one short flat sentence, face controlled, almost blank."+HALL_BG)
take("S2-07","S3",3); take("S2-08","S3",2)
# S4 사무실 18
take("S3-01","S4",3); take("S3-02","S4",4)
new("S4",4,"insert","-","보고서 표지의 붉은 도장(후반 합성 텍스트)","top-down insert","cool overcast window light","정적",
    "Top-down insert of a worn grey report cover on a desk with a blank rectangular area where a stamp will be composited. No readable text.","LOC_OFFICE;TXT_05","C32")
take("S3-03","S4",4); take("S3-04","S4",3)
# S5 집 38
take("S4-01","S5",5); take("S4-02","S5",3); take("S4-03","S5",4); take("S4-04","S5",5); take("S4-05","S5",3); take("S4-06","S5",5)
take("S4-07","S5",6, prompt=f"Medium shot, {CH['H34']} places a sheet of paper on the dining table and says two short quiet sentences.")
take("S4-08","S5",5); take("S4-09","S5",2)
# S6 입구 18
take("S5-01","S6",3); take("S5-02","S6",6); take("S5-03","S6",4); take("S5-04","S6",5)
# S7 흰 벽 28
take("S6-01","S7",5); take("S6-02","S7",3)
new("S7",7,"side-on medium close","D64","옆얼굴의 동수가 벽에 손을 뻗다 한 뼘 앞에서 멈추고 거둔다. 화면 밖 '만지면 안 돼요.'","static side-on",CAVE,"대사(화면 밖), 물방울",
    f"Side-on medium close shot: {CH['D64']} in profile on the left, wearing an old yellowed white hard hat with a small black headlamp glowing warm orange, no letters on the strap. A white mineral cave wall on the right, also side-on, so the dark air between his fingertips and the wall is clearly visible as a gap. He raises his bare hand toward the wall, absorbed; the hand stops a hand's width short and holds; the gap stays visible the whole time and the fingertips never make contact. Then he slowly lowers the hand and looks down.","CH_D64;PR_HELMET;PR_LAMP;LOC_CAVE_WALL","C13",tries=8)
take("S6-05","S7",3)
new("S7",3,"close-up","H34","이번엔 해인이 벽을 너무 오래 본다","slow push-in",CAVE,"물방울",
    f"Close-up, {CH['H34']} in a helmet with a headlamp, staring at a white cave wall off-screen for too long, a flicker of recognition and unease.","CH_H34;LOC_CAVE_WALL","C31")
new("S7",4,"close-up","H34","해인 대사: 꿈에서 본 것 같다","static close-up",CAVE,"대사",
    f"Close-up, {CH['H34']} still looking at the wall, says one hesitant sentence almost to herself.","CH_H34;LOC_CAVE_WALL","C31",tries=6)
new("S7",3,"close-up","D64","동수가 딸을 돌아본다. 입을 열었다가 닫는다","static close-up",CAVE,"정적",
    f"Close-up, {CH['D64']} turns his head toward his daughter, opens his mouth to speak, then closes it and looks away.","CH_D64","C30",tries=6)
# S8 호수 34
take("S7-01","S8",6); take("S7-02","S8",4); take("S7-03","S8",5); take("S7-04","S8",5); take("S7-05","S8",5)
take("S7-06","S8",5, action="동수가 노를 잡은 딸의 오른손을 본다", prompt="Close shot of a woman's right hand gripping an oar, tilt up to an old man's eyes watching that hand, unable to speak.")
take("S7-07","S8",4)
# S9 장갑·회상 64
new("S9",5,"wide","-","랜턴 빛이 검은 바위를 훑다가 노란색에 멈춘다","beam drifts right and stops","one narrow warm orange headlamp beam; nothing outside the beam visible","물방울, 숨 멎는 소리",
    "Inside a completely black lava tube cave, the only light is one narrow warm orange headlamp beam, a small moving circle; no ambient light, no cool or green tones. The beam starts on bare wet black rock, drifts slowly to the right, catches a patch of dull yellow and stops on it: a single old rubber-coated work glove lying in a rock crevice, clearly empty, flat and collapsed, faded ochre yellow, more than half covered by a hard white mineral crust.","LOC_CREVICE;PR_GLOVE_AGED","C16",tries=8)
take("S8-02","S9",3, prompt="Macro shot, a single old right work glove lying flat and collapsed in a rock crevice, clearly empty, dull faded ochre yellow, a hard white mineral crust like limescale fusing it to the black rock, beige knit cuff frayed; lit only by one warm orange headlamp beam.")
take("S8-03","S9",4); take("S8-04","S9",3)
take("S8-05","S9",5); take("S8-06","S9",3); take("S8-07","S9",2)
new("S9",5,"close-up","D64","'그건 내 손에서 빠진 게 아니다.'","very slow push-in",CAVE,"대사",
    f"Close-up, {CH['D64']} eyes fixed on the crevice, says one slow heavy sentence.","CH_D64","C30",tries=6)
new("S9",4,"flashback wide","H07","2005년: 아빠 안전모와 큰 장갑을 낀 일곱 살 해인이 도시락 보자기를 들고 걸어온다","static wide",RAIN,"빗소리, 아이 발소리",
    f"Wide shot in light rain on a bare wet muddy field in Jeju with no crops, black basalt stone walls behind and a utility pole nearby, {CH['H07']}, carrying a cloth-wrapped lunch bundle, walking toward camera, smiling. The yellow gloves are the only yellow in the frame.","CH_H07;PR_GLOVE_NEW;PR_HELMET;LOC_FIELD","C30",tries=8)
new("S9",2,"flashback close","H07","아이 발밑의 흙이 꺼진다","close on small rain boots",RAIN,"흙 무너지는 소리",
    "Low close shot at ground level in steady rain: a child's small navy rain boots standing in wet, dark, churned mud with shallow puddles. The boots are dirty: splattered and caked with mud up to the ankles, wet and dull, not clean and not glossy; raindrops hit the mud and the boots. For the first second nothing moves. Then the mud under the boots suddenly sinks: the ground drops a few centimetres, wet soil slumps and slides inward, a dark gap tears open beside the heels and the boots tilt and slip. The shot ends at that instant, before any fall is seen.","CH_H07;LOC_FIELD","C30",tries=6)
new("S9",4,"flashback close","D44;H07","동수의 손이 아이 손목을 붙잡는다. 아이 손에서 장갑만 미끄러져 떨어진다","close on hands",RAIN,"거친 숨, 빗소리",
    "Close shot in rain at the muddy edge of a ragged hole in the ground; inside the hole is only black darkness. Only two arms are in frame, no faces: from the top, a man's strong bare hand in a rain-soaked navy work jacket sleeve grips a small child's wrist tightly; the child's small forearm in a dark navy raincoat sleeve reaches up from below, her hand inside an oversized bright yellow rubber-coated work glove with a beige knit cuff. The glove is far too big: it slides off the child's small hand and drops away into the darkness, leaving her small bare hand; the man's grip on her wrist holds firm and he pulls upward. The yellow glove is the only yellow in the frame.","CH_D44;CH_H07;PR_GLOVE_NEW","C30",tries=10)
new("S9",4,"flashback medium","D44;H07","아이가 아버지 목을 끌어안고 어깨에 얼굴을 묻는다(얼굴 안 보임). 아이 어깨 너머로 눈 감은 아버지 얼굴","static medium",RAIN,"숨소리",
    "Medium shot in grey rain on an open bare muddy field, a low black basalt stone wall and a utility pole far behind, overcast sky. A lean Korean line worker aged 44, bare-headed with short black hair and a rain-soaked navy work jacket, kneels in the mud holding a small girl. The girl faces him, not the camera: she clings to him chest to chest with her arms around his neck and her face buried in his shoulder, so the camera sees only the back of her head, her short black bob and the back of her dark navy raincoat. Her face is not visible. We see the man's face over her shoulder: eyes shut, jaw tight, breathing hard, one bare hand cradling the back of her head and the other arm wrapped around her back. His hands are bare: he wears no gloves. Exactly one yellow glove exists in the frame: an oversized bright yellow work glove on the girl's left hand, resting on his back; her small right hand is bare and grips his jacket collar tightly. An oversized white hard hat lies upturned in the mud beside them. No other people.","CH_D44;CH_H07;PR_GLOVE_NEW;LOC_FIELD","C30",tries=8)
new("S9",4,"flashback wide","D44;H07","한 팔로 아이를 안은 채 합판을 끌어다 구멍을 덮는다","static wide",RAIN,"합판 끌리는 소리, 빗소리",
    f"Wide shot in grey rain on an open bare muddy field with a low black basalt stone wall behind. {CH['D44']} carries a small girl in a dark navy raincoat on his left arm; she clings to his neck with her face hidden against his shoulder. With his free right hand he drags a large sheet of plywood across the mud and pulls it over a ragged, irregular hole of collapsed soil in the ground beside a wooden utility pole, covering the hole completely. The hole has broken muddy edges; it is not a square hatch and has no frame. He moves fast and keeps glancing around. The man wears no gloves and no hat: both his hands are bare skin. Exactly one yellow glove exists in the frame, an oversized bright yellow work glove on the girl's left hand. No other people.","CH_D44;CH_H07;LOC_FIELD","C28",tries=8)
new("S9",4,"close","H34","해인이 자기 오른손을 내려다본다","close on her right hand, tilt to her face",CAVE,"물방울",
    f"Close shot, a woman's bare right hand slowly opening in warm headlamp light, tilt up to the face of {CH['H34']}, stunned.","CH_H34","C30",tries=6)
new("S9",4,"close-up","D64","'찾은 건 너다. 일곱 살짜리가.'","static close-up",CAVE,"대사",
    f"Close-up, {CH['D64']} finally looking straight at his daughter, says two short quiet sentences.","CH_D64","C30",tries=6)
new("S9",7,"close-up","D64","'넌 그 뒤로 일 년을 말을 안 했다. 욕은 내가 먹으면 됐다.'","static close-up",CAVE,"대사",
    f"Close-up, {CH['D64']} voice almost gone, says two slow short sentences with a pause between them, eyes wet.","CH_D64","C33",tries=6)
take("S8-13","S9",3)
# S10 어둠 52
take("S9-01","S10",3); take("S9-02","S10",3); take("S9-03","S10",3); take("S9-04","S10",8)
for dur, act, mv in ((5,"해인: '왜 말 안 했어요. 이십 년을.'","The woman lifts her head slightly toward him as she speaks; the man stays still."),
                 (7,"동수: '네가 다시 입을 뗀 날… 그걸로 됐다 싶었다.'","The man speaks slowly with his head bowed; the woman does not move."),
                 (8,"해인: '그날, 뒷문에 계신 거 봤어요.' / '보고도… 모른다고 했어요.'","The woman speaks with her head lowered, a long pause between her two sentences; the man does not move."),
                 (6,"동수: '내가 안 갔어야 했다.' 해인: '아니요.' 실루엣 하나가 조금 기운다","The man speaks with his head bowed; the woman answers with one word; then her silhouette leans a little toward him and the shot ends before they touch.")):
    new("S10",dur,"silhouette wide","H34;D64",act,"static wide, same frame for all four","distant single light, rim only","대사, 물방울",
        f"{SIL} {mv}","LOC_LAKE;SIL_FRAME","C20",tries=6)
take("S9-09","S10",6, continuity_id="LOC_LAKE;HANDS", lighting="one headlamp off-screen left, warm orange light on the hands only; background pure darkness", prompt="Close shot of exactly two hands on the rubber edge of a small boat. The very first second is pure black with nothing visible. Then a headlamp clicks on off-screen to the left; the lamp itself is never in frame, no lantern or light fixture visible; its warm orange light falls only on the hands. The old man's hand lies flat on the boat edge, underneath: large, weathered and deeply wrinkled, coming from a faded navy work jacket sleeve on the right. One single woman's hand rests on top of it, covering it: smaller and slender with smooth skin, coming from a dark green field jacket sleeve on the left. Only one hand from each person; no third hand. The hands stay completely still. Background is pure darkness with only a faint glint on black water; no lights in the distance, no visible cave walls.")
# S11 지상 30
take("S10-01","S11",3); take("S10-02","S11",2); take("S10-03","S11",3); take("S10-04","S11",4); take("S10-05","S11",3); take("S10-06","S11",3); take("S10-07","S11",4)
new("S11",2,"insert","-","뒤에서 철문이 닫히고 자물쇠가 채워진다","close on padlock","low golden evening light","철문, 자물쇠",
    "Close shot, an iron gate swings shut and a gloved hand snaps a heavy padlock closed, golden evening light.","LOC_GATE","C32")
take("S10-08","S11",3); take("S10-09","S11",3)
# S12 집 16
take("S11-01","S12",8, action="신발장: 왼쪽 장갑 옆에 오른쪽 장갑을 내려놓는다. 한 켤레. 어른 장갑이다")
take("S11-02","S12",8)
take("S12-01","S13",CREDIT_SEC)
t = 0
for s in S: s["start_sec"] = t; t += s["duration_sec"]

SUBS = [
 ("S1-02",4.0,1.6,"dialogue","동수(화면 밖)","해인아!","Hae-in!"),
 ("S2-06",1.5,3.0,"title","","입구","THE OPENING"),
 ("S3-03",0.3,2.4,"dialogue","주민(화면 밖)","그 동굴 때문에 우리 땅이 다 묶였소.","That cave froze all our land."),
 ("S3-03",2.9,2.8,"dialogue","주민(화면 밖)","찾아낸 인부가 아버님이라던데.","They say the worker who found it\nis your father."),
 ("S3-06",0.6,2.2,"dialogue","해인","…모르는 분입니다.","...I don't know him."),
 ("S4-02",0.2,3.6,"text","","「발견 경위: 공사 인부, 성명 미상」","\"Found by: a construction worker,\nname unknown\""),
 ("S4-03",0.3,3.4,"text","","「최종 조사 · 이후 영구 폐쇄」","\"Final survey.\nPermanent closure to follow.\""),
 ("S4-04",1.0,2.5,"text","","김동수","Kim Dong-su"),
 ("S5-06",2.5,2.0,"dialogue","동수","3년 만이구나.","Three years."),
 ("S5-07",1.6,4.0,"dialogue","해인","내일이면 영영 닫혀요. 같이 가요.","Tomorrow it closes for good.\nCome with me."),
 ("S7-03",3.0,2.2,"dialogue","해인","만지면 안 돼요.","Don't touch it."),
 ("S7-06",0.4,3.4,"dialogue","해인","…여기, 꿈에서 본 것 같아요.","...I think I've seen this place.\nIn a dream."),
 ("S8-04",0.8,3.2,"dialogue","동수","눈이… 없는 건가?","It has... no eyes?"),
 ("S8-05",0.5,3.8,"dialogue","해인","여기선 다른 걸로 길을 찾겠죠.","Down here, it must find its way\nby something else."),
 ("S9-05",0.2,5.0,"dialogue","해인","이거… 아버지 거죠? 이거면 이름 넣을 수 있어요.","This... it's yours, isn't it?\nWith this, I can put your name in."),
 ("S9-06",0.5,1.8,"dialogue","동수","넣지 마라.","Don't."),
 ("S9-08",0.5,4.0,"dialogue","동수","그건 내 손에서 빠진 게 아니다.","That didn't come off my hand."),
 ("S9-15",0.3,3.4,"dialogue","동수","찾은 건 너다. 일곱 살짜리가.","You found it.\nA seven-year-old."),
 ("S9-16",0.4,3.4,"dialogue","동수","넌 그 뒤로 일 년을 말을 안 했다.","After that, you didn't speak\nfor a year."),
 ("S9-16",4.3,2.3,"dialogue","동수","욕은 내가 먹으면 됐다.","Better they blame me."),
 ("S10-05",1.0,3.4,"dialogue","해인","왜 말 안 했어요. 이십 년을.","Why didn't you tell me?\nFor twenty years."),
 ("S10-06",1.0,5.2,"dialogue","동수","네가 다시 입을 뗀 날… 그걸로 됐다 싶었다.","The day you spoke again...\nI thought, that's enough."),
 ("S10-07",0.8,2.8,"dialogue","해인","그날, 뒷문에 계신 거 봤어요.","That day, I saw you at the back door."),
 ("S10-07",4.4,3.2,"dialogue","해인","보고도… 모른다고 했어요.","I saw you...\nand I said I didn't know you."),
 ("S10-08",0.8,2.4,"dialogue","동수","내가 안 갔어야 했다.","I shouldn't have gone."),
 ("S10-08",4.2,1.4,"dialogue","해인","아니요.","No."),
 ("S11-03",0.5,2.0,"dialogue","해인","비워 두세요.","Leave it blank."),
 ("S11-04",1.6,2.2,"dialogue","팀장","그럼 이분은…","Then this gentleman is..."),
 ("S11-05",0.5,2.2,"dialogue","해인","제 아버지예요.","He's my father."),
 ("S11-09",0.3,2.5,"dialogue","해인","아빠. 밥 먹고 가요.","Dad. Stay for dinner."),
]
REF = {"CH_D44":"02b_dongsu_44_face_only.jpg","CH_D61":"03_dongsu_61_suit.jpg","CH_D64":"01_dongsu_64.jpg","CH_H31":"05_haein_hall_vest.jpg","CH_H34":"04_haein_now_green.jpg","CH_H07":"07_haein_age7.jpg","LOC_FIELD":"13_loc_field_2005.jpg","CH_LEAD":"06_leader.jpg",
       "PR_GLOVE_NEW":"10_glove_new_right.jpg","PR_GLOVE_LEFT":"11_glove_dusty_left.jpg","PR_GLOVE_AGED":"12_glove_crusted_right.jpg","PR_HELMET":"08_helmet_headlamp.jpg","PR_LAMP":"08_helmet_headlamp.jpg","SIL_FRAME":"14_silhouette_frame.jpg"}
REF_EN = {"CH_D44":"the man at 44 (bare-headed, no gloves)","CH_D61":"the man at 61 in a suit jacket","CH_D64":"the old man at 64","CH_H31":"the woman in the grey vest","CH_H34":"the woman in the green field jacket",
          "CH_H07":"the 7-year-old girl","LOC_FIELD":"the 2005 field (use it only for the place: black stone walls, wooden utility pole, bare wet muddy ground)","CH_LEAD":"the team leader with glasses","PR_GLOVE_NEW":"the new bright yellow work glove","PR_GLOVE_LEFT":"the dusty faded left glove",
          "PR_GLOVE_AGED":"the mineral-crusted right glove","PR_HELMET":"the old white hard hat","PR_LAMP":"the hard hat with headlamp","SIL_FRAME":"the approved silhouette shot"}
def refids(s):
    ids = [c for c in s["continuity_id"].split(";") if c in REF]
    if "CH_H07" in ids: ids = [c for c in ids if c not in ("PR_GLOVE_NEW", "PR_HELMET")]   # 아이 시트에 장갑·안전모 포함
    if "PR_HELMET" in ids and "PR_LAMP" in ids: ids.remove("PR_HELMET")
    return ids
STYLE_DAY = ("Naturalistic live-action cinema, restrained emotion, 16:9, 1080p, 24fps, shallow depth of field, muted desaturated colors, soft film grain, "
             "no on-screen text. Outdoor or ordinary indoor scene: no lanterns, no lamps, no cave, no tunnel in the frame.")
STYLE_CAVE = ("Naturalistic live-action cinema, restrained emotion, 16:9, 1080p, 24fps, shallow depth of field, near-black cave interior with warm orange headlamp light, "
              "soft film grain, no on-screen text. The only lights are the small headlamps worn on the characters' hard hats: no lanterns, no lamp stands, no other light fixtures anywhere.")
STYLE_DREAM = ("Dreamlike live-action cinema, 16:9, 1080p, 24fps, very shallow depth of field, soft bloom and haze, almost monochrome white, soft film grain, "
               "no on-screen text. No lamps or light fixtures visible.")
def style(s):
    L = s["lighting"].lower()
    if "soft white glow" in L: return STYLE_DREAM
    if "distant single light" in L:   # 실루엣: 먼 불빛 하나가 화면에 보여야 한다
        return "Naturalistic live-action cinema, restrained emotion, 16:9, 1080p, 24fps, near-total darkness, soft film grain, no on-screen text."
    return STYLE_CAVE if "headlamp" in L else STYLE_DAY
def refline(s):   # Seedance 화면은 첨부 이미지를 프롬프트에서 image 1, image 2로 부른다
    ids = refids(s)
    if not ids: return ""
    keep = "Match it exactly. " if ids == ["SIL_FRAME"] else "Keep faces, clothes and props identical to the references. "
    return "Reference images: " + "; ".join(f"image {i} is {REF_EN[c]}" for i, c in enumerate(ids, 1)) + ". " + keep
WHO = {"동수":"The man","해인":"The woman","팀장":"The team leader","주민(화면 밖)":"An unseen older village man in the audience, off-screen, bitter and accusing,","동수(화면 밖)":"A man's voice from off-screen"}
SAY = {"이거… 아버지 거죠? 이거면 이름 넣을 수 있어요.": "이거… 아버지 꺼죠? 이거면 이름 넣을 수 있어요."}   # 자막은 맞춤법대로, 음성은 소리 나는 대로
def audioline(sid):
    ds = [(w, ko) for (i, _, _, k, w, ko, _) in SUBS if i == sid and k == "dialogue"]
    base = " Audio: natural ambient sound only, no music."
    if not ds: return base + " No speech."
    said = " Then ".join(f'{WHO.get(w, "A voice")} says in Korean, in a natural quiet voice: "{SAY.get(ko, ko)}"' for w, ko in ds)
    return base + " Dialogue: " + said + " No other speech, no subtitles on screen."
def tc(x):
    ms = round(x*1000); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000); return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
def main():
    by = {s["shot_id"]: s for s in S}; subs = []
    for sid, off, dur, kind, who, ko, en in SUBS:
        st = by[sid]["start_sec"] + off; subs.append(dict(shot_id=sid, start=st, end=st+dur, ko=ko, en=en, who=who))
    for s in S: s["subtitle"] = " / ".join(x["en"].replace("\n", " ") for x in subs if x["shot_id"] == s["shot_id"])
    cols = ["shot_id","scene_id","start_sec","duration_sec","shot_type","characters","action","camera","lighting","audio","subtitle","ai_tool","prompt","negative_prompt","continuity_id","source_claim_id"]
    with open(f"{OUT}/02_shotlist_v8.csv","w",newline="",encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore"); w.writeheader(); w.writerows(S)
    for name, both in (("05_subtitles_ko_en_v8.srt",True),("05b_subtitles_en_burnin_v8.srt",False)):
        with open(f"{OUT}/{name}","w",encoding="utf-8") as f:
            for i, x in enumerate(subs, 1):
                f.write(f"{i}\n{tc(x['start'])} --> {tc(x['end'])}\n{(x['ko'].replace(chr(10),' ')+chr(10)+x['en']) if both else x['en']}\n\n")
    with open(f"{OUT}/09_production_budget_v8.csv","w",newline="",encoding="utf-8-sig") as f:
        w = csv.writer(f); w.writerow(["shot_id","edit_sec","gen_sec_per_try","tries_assumed","gen_sec_total","usd_per_sec_ASSUMED","usd_est"]); ts = tu = 0
        for s in S:
            if s["ai_tool"] != "Seedance": continue
            g = genlen(s["duration_sec"]); gs = g*s["tries"]; u = round(gs*PRICE, 2); ts += gs; tu += u
            w.writerow([s["shot_id"], s["duration_sec"], g, s["tries"], gs, PRICE, u])
        w.writerow(["TOTAL_SEEDANCE","","","",ts,PRICE,round(tu,2)]); w.writerow(["CONTINGENCY_30PCT","","","","","",round(tu*0.3,2)])
    lines = {}
    for x in subs: lines.setdefault(x["shot_id"], []).append(f"{x['who']}: {x['ko']}" if x["who"] else x["ko"])
    with open(f"{OUT}/03_seedance_prompts_v8.md","w",encoding="utf-8") as f:
        f.write("# 《입구》 v8 — Seedance 프롬프트 (제작용)\n\n> `tools/gen_v8.py`가 생성. 화면 비율 16:9, 1080p. 샷마다 '첨부'에 적힌 시트를 참고 이미지로 넣고 프롬프트를 그대로 붙여넣는다.\n"
                "> 글자(문서·도장·자막·타이틀)는 생성하지 않고 편집에서 합성한다. 생성할 때마다 날짜·계정·모델 버전·프롬프트·결과 파일명을 기록한다(약관 5.5).\n\n"
                f"## 공통 부정 프롬프트\n```\n{NEG}\n```\n\n## Veo 테스트에서 얻은 규칙\n- '닿지 않는다'는 부정문 대신 손과 벽 사이의 **보이는 간격**을 묘사한다.\n- 글자 금지는 현수막·포스터·간판까지 직접 적는다.\n- 물건이 떨어질 때는 누가 놓는지까지 적는다.\n- 빈 장갑은 '납작하게 누운, 비어 있는'이라고 적는다.\n- 실루엣은 두 사람 사이를 비우고 팔이 가운데로 나오지 않게 적는다.\n\n## 샷별 프롬프트\n")
        for s in S:
            if s["ai_tool"] != "Seedance": continue
            refs = [REF[c] for c in refids(s)]
            g = genlen(s["duration_sec"])
            f.write(f"\n### {s['shot_id']} · 편집 {s['duration_sec']}초 · 생성 {g}초 · {s['shot_type']}\n- 내용: {s['action']}\n- 첨부(이 순서대로 올린다): {', '.join(f'image {i} = {x}' for i, x in enumerate(refs, 1)) if refs else '없음'}\n"
                    + (f"- 대사(한국어 음성): {' / '.join(lines[s['shot_id']])}\n" if s['shot_id'] in lines and 'dialogue' in [k for (i,_,_,k,_,_,_) in SUBS if i==s['shot_id']] else "")
                    + f"```\n{refline(s)}{style(s)} {s['prompt']} Camera: {s['camera']}. Lighting: {s['lighting']}.{audioline(s['shot_id'])}\n```\n")
    print(f"rows={len(S)} total={t}s subs={len(subs)}")
if __name__ == "__main__": main()
