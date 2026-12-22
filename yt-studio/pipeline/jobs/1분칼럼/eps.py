"""극동방송 1분 칼럼 — 편별 원고·장면·표지 설정 (음원은 로고송을 잘라 낸 본문, 자막 시간은 *_자막.srt).
새 컴퓨터·새 세션에서도 이 폴더만 있으면 5편을 다시 만들 수 있다: python jobs/1분칼럼/run.py"""
from pathlib import Path
HERE = Path(__file__).resolve().parent
def f(tag): return str(HERE / f"{tag[2:6] if tag.startswith('26') else tag}_voice.m4a")
OUTRO = {"lines": ["FEBC 1분 칼럼,", "100만 일터선교사 양성을 꿈꾸는 SaGA 일터선교 글로벌 네트워크 아카데미와 함께했습니다."],
         "prompt": "a city skyline at early sunrise seen from a quiet hill, soft golden morning, calm and hopeful"}
# 가로 자막은 두 줄까지만 보이므로, 긴 마무리 멘트는 네 줄로 나눈 OUTRO4 를 쓴다 (자막.srt 도 네 줄)
OUTRO4 = {"lines": ["FEBC 1분 칼럼,", "100만 일터선교사 양성을 꿈꾸는", "SaGA 일터선교 글로벌 네트워크", "아카데미와 함께했습니다."],
          "prompt": OUTRO["prompt"]}
EPS = [
 {"key": "0824", "cover_scene": 1, "audio": f("260824"), "start": 0.0, "end": 0, "speaker": "오정현 총장",
  "rows": ["일은 저주다?", "아닙니다"], "hand": "\"에덴에서부터 있었던 축복\"",
  "scenes": [
   {"lines": ["일은 하나님을 온전히 닮아 가는 거룩한 도구가 될 수 있습니다."],
    "prompt": "a set of well-worn carpenter's tools (hand plane, chisels, mallet) laid neatly on a sunlit wooden workbench with curls of wood shavings, warm morning light"},
   {"lines": ["나의 일을 통하여 하나님의 창조 사역이 완성되는 것입니다."],
    "prompt": "a freshly thrown wet terracotta clay pot sitting on a potter's wheel in a sunlit pottery studio, clay tools beside it, no flowers"},
   {"lines": ["대부분 예수 믿는 분들도 이 세상의 일이라는 것은", "범죄 이후에 저주로 주어진 것이다라는 생각이 많아요."],
    "prompt": "an empty office desk at night piled with paperwork, a glowing monitor and an empty chair, cold blue light"},
   {"lines": ["일은 아담의 타락 이후 인류 역사에 끼어든 저주의 결과물이 아니라"],
    "prompt": "cracked dry ground with thorns and thistles under a heavy grey sky, muted colors, wide shot"},
   {"lines": ["창조하실 때부터 하나님의 정원 에덴에 존재했던 축복의 일부였다."],
    "prompt": "a lush garden at sunrise with fruit trees, dew on the leaves and a clear stream, golden light through the branches"},
   {"lines": ["그리고 일은 불순종의 징벌로 주어진 것이 아니라", "축복의 일부이고,"],
    "prompt": "a small green seedling sprouting from dark rich soil, macro shot, morning light"},
   {"lines": ["하나님이 지금도 일하시기 때문에 우리가 지금도 일하는 것이에요."],
    "prompt": "a city skyline at sunrise with office windows lighting up and construction cranes at work, wide shot"},
   {"lines": ["하나님이 내게 맡기신 그 일을 기쁘게, 즐겁게 하는 사람이", "믿음 좋은 사람이에요."],
    "prompt": "fresh golden loaves of bread cooling on a wooden rack in a warm sunlit bakery"},
   {"lines": ["하나님의 영광을 위하여, 일터의 온전함을 향해 달려가고", "즐겁게 예술의 경지로 창조 사역에 동참하는",
              "의로운 성도 될 수 있도록", "붙잡아 주시기를 소망합니다."],
    "prompt": "an open bible beside a laptop and a mug on an office desk, soft morning window light"},
   OUTRO]},

 {"key": "0831", "cover_scene": 4, "audio": f("260831"), "start": 0.0, "end": 0, "speaker": "오정현 총장",
  "rows": ["일은 정말 저주일까,", "*축복*일까?"], "hand": "\"일은 창조의 축복\"", "title_pt": 91,
  "scenes": [
   {"lines": ["일은 하나님을 온전히 닮아 가는 거룩한 도구가 될 수 있습니다."],
    "prompt": "a set of well-worn carpenter's tools (hand plane, chisels, mallet) laid neatly on a sunlit wooden workbench with curls of wood shavings, warm morning light"},
   {"lines": ["일은 아담의 타락 이후 인류의 역사에 끼어든 저주의 결과물이 아니라"],
    "prompt": "cracked dry ground with thorns and thistles under a heavy grey sky, muted colors, wide shot"},
   {"lines": ["창조하실 때부터 하나님의 정원 에덴에 존재했던 축복의 일부였다."],
    "prompt": "a lush garden at sunrise with fruit trees, dew on the leaves and a clear stream, golden light through the branches"},
   {"lines": ["그리고 일은 불순종의 징벌로 주어진 것이 아니라", "축복의 일부이고,"],
    "prompt": "a small green seedling sprouting from dark rich soil, macro shot, morning light"},
   {"lines": ["하나님이 지금도 일하시기 때문에", "우리가 지금도 일하는 것이에요."],
    "prompt": "a city skyline at sunrise with office windows lighting up and construction cranes at work, wide shot"},
   {"lines": ["나의 일을 통하여 하나님의 창조 사역이 완성되는 것입니다."],
    "prompt": "a freshly thrown wet terracotta clay pot sitting on a potter's wheel in a sunlit pottery studio, clay tools beside it, no flowers"},
   {"lines": ["하나님이 내게 맡기신 그 일을 기쁘게, 즐겁게 하는 사람이", "믿음 좋은 사람이에요."],
    "prompt": "fresh golden loaves of bread cooling on a wooden rack in a warm sunlit bakery"},
   {"lines": ["하나님의 영광을 위하여, 일터의 온전함을 향해 달려가고", "즐겁게 예술의 경지로 창조 사역에 동참하는",
              "의로운 성도 될 수 있도록", "붙잡아 주시기를 소망합니다."],
    "prompt": "an open bible beside a laptop and a mug on an office desk, soft morning window light"},
   OUTRO]},

 {"key": "0907", "cover_scene": 1, "audio": f("260907"), "start": 0.0, "end": 0, "speaker": "오정현 총장",
  "rows": ["예수님은 일을", "*어떻게* 보셨을까?"], "hand": "\"사명\" \"임재\" \"이타\"",
  "scenes": [
   {"lines": ["일은 하나님을 온전히 닮아 가는 거룩한 도구가 될 수 있습니다."],
    "prompt": "a set of well-worn carpenter's tools (hand plane, chisels, mallet) laid neatly on a sunlit wooden workbench with curls of wood shavings, warm morning light"},
   {"lines": ["그걸 위하여 예수님의 일 철학이 필요해요."],
    "prompt": "an old carpenter's workshop in Nazareth with a half-finished wooden table, sawdust in a beam of sunlight through the doorway, no people"},
   {"lines": ["주님의 일 철학 첫 번째는", "내가 하는 그 일이 하나님의 일이라는 사명의식이 있었어요."],
    "prompt": "a single lit candle on a wooden desk beside an open notebook and pen, dawn light through the window"},
   {"lines": ["하나님과 같이 일한다는 임재의식이 있었어요."],
    "prompt": "two wooden chairs side by side at one workbench in a sunlit workshop, tools shared between them"},
   {"lines": ["이 일을 통하여 남들을 세우고 살린다는 이타적 동기가 있었어요."],
    "prompt": "a basket of fresh bread and a jug of water left on a doorstep in warm morning light"},
   {"lines": ["나의 일을 통하여 하나님의 창조 사역이 완성되는 것입니다."],
    "prompt": "a freshly thrown wet terracotta clay pot sitting on a potter's wheel in a sunlit pottery studio, clay tools beside it, no flowers"},
   {"lines": ["하나님이 내게 맡기신 그 일을 기쁘게, 즐겁게 하는 사람이", "믿음 좋은 사람이에요."],
    "prompt": "fresh golden loaves of bread cooling on a wooden rack in a warm sunlit bakery"},
   {"lines": ["하나님의 영광을 위하여, 일터의 온전함을 향해 달려가고", "즐겁게 예술의 경지로 창조 사역에 동참하는",
              "의로운 성도 될 수 있도록", "붙잡아 주시기를 소망합니다."],
    "prompt": "an open bible beside a laptop and a mug on an office desk, soft morning window light"},
   OUTRO]},
 {"key": "0914", "cover_scene": 1, "audio": f("260914"), "start": 0.0, "end": 0, "speaker": "오정현 총장",
  "rows": ["성경 최초의 성령 충만자는", "*일꾼*이었습니다"], "hand": "\"브살렐, 출애굽기 31장\"", "title_pt": 91,
  "scenes": [
   {"lines": ["성경에서 최초로 성령 충만하다고 직접 언급된 분이", "누군지 아십니까?"],
    "prompt": "an old leather-bound bible lying open on a wooden table by a window, thin pages lit by soft daylight"},
   {"lines": ["브살렐을 지명하여 부르시고", "하나님의 영을 그에게 충만하게 하여"],
    "prompt": "an ancient goldsmith's workbench inside a desert tent: small hammer, chisels, a sheet of gold and a glowing oil lamp"},
   {"lines": ["그는 선지자도, 제사장도, 왕도, 사도도 아니었어요.", "일꾼이었어요."],
    "prompt": "a steel wood chisel and a round wooden mallet lying on a pile of curly wood shavings on a workbench, close-up, dusty sunbeam"},
   {"lines": ["하나님의 영을 그에게 충만하게 했다는 표현이", "모세도, 노아도, 아브라함도 아닌", "브살렐에게 임했다는 사실이",
              "시사하는 바가 많은 거예요."],
    "prompt": "seven small clay oil lamps burning in a row on an ancient stone table, warm flames, dark background, still life, no statues, no figures"},
   {"lines": ["지혜와 총명과 지식과 여러 가지 재주로", "정교하게, 이렇게 되어 가지고"],
    "prompt": "macro shot of intricately engraved gold with almond blossom patterns beside fine engraving tools, warm light"},
   {"lines": ["여러분과 우리 모두에게", "창조적인 일의 능력이 확산되는 것이에요."],
    "prompt": "a bright modern design studio with sketches, tablets and green plants on sunlit desks, no one in the room"},
   {"lines": ["하나님이 내게 맡기신 그 일을 기쁘게, 즐겁게 하는 사람이", "믿음 좋은 사람이에요."],
    "prompt": "a finished handmade wooden chair standing in a sunlit carpentry workshop, sawdust floating in the light"},
   {"lines": ["하나님의 영광을 위하여, 일터의 온전함을 향해 달려가고", "즐겁게 예술의 경지로 창조 사역에 동참하는",
              "의로운 성도 될 수 있도록", "붙잡아 주시기를 소망합니다."],
    "prompt": "a pair of worn leather work gloves lying beside a small closed bible on a wooden workbench, morning light, still life"},
   OUTRO]},
 {"key": "0921", "cover_scene": 2, "audio": f("260921"), "start": 0.0, "end": 0, "speaker": "이돈주 학장",
  "rows": ["나는 작은 부품일까?", "하나님은 *태도*를 보십니다"], "hand": "\"주께 하듯 하라, 골로새서 3:23\"",
  "scenes": [
   {"lines": ["오늘도 일하시는 동안 이런 생각이 들지 않으셨나요?"],
    "prompt": "a tall office window at dusk overlooking city lights, an empty chair facing the window"},
   {"lines": ["나는 왜 이 일을 하고 있을까?", "내가 하는 일이 정말 의미가 있을까?"],
    "prompt": "a desk with stacks of paperwork and a cold cup of coffee under a desk lamp, late evening"},
   {"lines": ["나는 조직 안의 작은 부품에 불과한 것은 아닐까?"],
    "prompt": "macro shot of many brass gears inside a large machine, one small gear in sharp focus"},
   {"lines": ["그러나 성경은 우리의 일을 다르게 보게 합니다.", "무슨 일을 하든지 마음을 다하여 주께 하듯 하라."],
    "prompt": "an open bible on an office desk beside a laptop, morning sunlight through window blinds"},
   {"lines": ["회사가 나를 평가하기 전에", "하나님은 나의 태도를 보십니다."],
    "prompt": "a spotless office lobby floor gleaming in early morning light, a mop and bucket standing to the side"},
   {"lines": ["사람이 알아주기 전에", "하나님은 나의 성실을 보십니다."],
    "prompt": "a single small precision metal part on a workbench under a magnifying lamp, warm light"},
   {"lines": ["작아 보이는 일도 하나님 앞에서 감당하면", "믿음의 자리가 됩니다."],
    "prompt": "wooden shelves of a small grocery shop neatly stocked with glass jars, bread and fruit, soft morning light"},
   {"lines": ["직급이 낮아도 괜찮습니다.", "눈에 띄지 않아도 괜찮습니다."],
    "prompt": "cardboard boxes stacked along a sunlit office corridor, long shadows"},
   {"lines": ["하나님께서 맡기신 자리라면", "그곳은 결코 작은 자리가 아닙니다."],
    "prompt": "a single desk and chair by a large window with morning sun, a small green plant on the desk"},
   {"lines": ["오늘 내가 선 그 일터에서", "맡겨진 일을 주께 하듯 감당하며", "믿음으로 승리하시기 바랍니다."],
    "prompt": "a modern office building entrance at sunrise, glass doors reflecting golden light, empty street"},
   OUTRO]},
 {"key": "1005", "cover_scene": 1, "audio": f("261005"), "start": 0.0, "end": 0, "speaker": "이돈주 학장",
  "rows": ["AI 시대, 내 자리는 안전한가?", "질문을 *바꾸면* 사명이 됩니다"], "hand": "\"이 때를 위함이 아닌지, 에스더 4:14\"", "title_pt": 91,
  "scenes": [
   {"lines": ["AI가 일터를 바꾸고 있습니다.", "일하는 방식도 달라지고 있습니다."],
    "prompt": "a modern open-plan office at dusk with rows of monitors glowing with data dashboards and code, empty chairs, cool blue light, wide shot"},
   {"lines": ["사람들은 묻습니다.", "내 자리는 안전한가?"],
    "prompt": "a single empty office chair at a tidy desk by a large window at night, city lights outside, one desk lamp on, quiet and uncertain mood"},
   {"lines": ["그 질문 속에는 불안이 있습니다.", "흔들리고 싶지 않은 마음입니다."],
    "prompt": "an empty office desk by a tall window at night, rain on the glass, city lights blurred outside, a single desk lamp lit, documents on the desk, moody, wide shot, no people"},
   {"lines": ["그러나 믿음의 사람은 다른 질문을 해야 합니다.", "하나님은 왜 나를 지금 이 자리에 세우셨는가?"],
    "prompt": "early morning sunlight breaking through window blinds across an office desk, dust in the light beams, warm golden tones"},
   {"lines": ["성경은 이미 답하고 있습니다.", "네가 왕후의 자리에 이른 것이 이 때를 위함이 아닌지 누가 알겠느냐?"],
    "prompt": "an ancient Persian palace hall with tall stone columns and an empty golden throne, warm torchlight and long shadows, no people"},
   {"lines": ["당신이 그 자리에 있는 것은 우연이 아닙니다."],
    "prompt": "one chair pulled out at a long empty boardroom table, morning sun through the window lighting only that seat"},
   {"lines": ["AI는 속도를 줄 수 있어도 방향은 주지 못합니다.", "AI는 정보를 줄 수 있어도 지혜는 주지 못합니다."],
    "prompt": "close-up of a round brass magnetic compass with a clear needle and dial lying on an old paper map, a glowing laptop screen blurred in the background, night, warm lamp light, still life"},
   {"lines": ["그래서 AI 시대에도 성경이 답입니다."],
    "prompt": "an open bible lying beside a sleek laptop and a smartphone on a clean white desk, soft morning window light"},
   {"lines": ["무슨 일을 하든지 마음을 다하여 주께 하듯 하라.", "일은 바뀌어도 주께 하듯 일하는 믿음은 바뀌지 않습니다."],
    "prompt": "a worn leather notebook, a fountain pen and a small wooden cross on a workbench next to a keyboard, warm desk lamp light, still life"},
   {"lines": ["오늘 그 질문 하나가 당신의 자리를 사명의 자리로 바꿉니다."],
    "prompt": "a city street at sunrise with modern office towers, golden sunlight between the buildings, empty road and sidewalks, wide shot, photorealistic, no people"},
   OUTRO]},
]


# ── 주차판 (2026-10-10, 사가 설명텍스트 문서 기준) ──────────────────────────
# 음성은 극동방송 원본 녹음(로고송 → 아나운서 멘트 → 본문 → 마무리)을 그대로 쓴다. 앞 1.5초는 시작 자막(문서의 검정 머리글)만 뜨는 무음.
INTRO_PROMPT = "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"
TOOLS_PROMPT = "a set of well-worn carpenter's tools (hand plane, chisels, mallet) laid neatly on a sunlit wooden workbench with curls of wood shavings, warm morning light"


def _intro(start_caption):
    return {"lines": [start_caption, "FEBC 1분 칼럼!", "사랑글로벌아카데미와 함께합니다.", "말씀에는 오정현 총장입니다."], "prompt": INTRO_PROMPT}


def _week(src_key, key, start_caption, extra=(), **over):
    base = next(e for e in EPS if e["key"] == src_key)
    ep = dict(base, key=key, audio=str(HERE / f"{key}_voice.m4a"), scenes=[_intro(start_caption), *extra] + base["scenes"],
              cover_scene=base["cover_scene"] + 1 + len(extra))
    ep.update(over)
    return ep


EPS += [
 _week("0824", "w1", "[사가일터선교 1분 칼럼] 예수님의 일 철학 세 가지",   # 1번: 문서 순서 = 8/24 음원
       rows=["[사가일터선교 1분 칼럼]", "일은 정말 저주일까,", "*축복*일까?"], hand="\"일은 창조의 축복\"", title_pt=91, cover_scene=7),
 _week("0907", "w2", "[사가일터선교 1분 칼럼] 예수님의 일터 철학",
       rows=["[사가일터선교 1분 칼럼]", "예수님은 일을", "*어떻게* 보셨을까?"]),
 _week("0914", "w3", "[사가일터선교 1분 칼럼] 예수님의 일 철학 세 가지",   # 9/14 원본에는 첫 문장이 있다 (예전 본문 음원에서 잘려 있었음)
       extra=[{"lines": ["일은 하나님을 온전히 닮아 가는 거룩한 도구가 될 수 있습니다."], "prompt": TOOLS_PROMPT}],
       rows=["[사가일터선교 1분 칼럼]", "성경 최초의 성령 충만자는", "*일꾼*이었습니다"], title_pt=91),
]


# ── 11/2 김재원 아나운서 편 (9:16 쇼츠) — 방송 원본 음성 그대로(앞 1.5초 무음 + 로고송 + 멘트 + 본문 + 마무리) ──
EPS += [
 {"key": "1102", "cover_scene": 1, "audio": str(HERE / "1102_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "일터를 주시기 전", "*사람*을 먼저", "준비시키십니다"], "hand": "\"각각 은사를 받은 대로, 베드로전서 4:10\"",
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 아나운서가 되기까지의 훈련", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life, vertical composition"},
   {"lines": ["안녕하십니까, 김재원입니다."],
    "prompt": "an empty radio announcer booth with a microphone, headphones and an on-air lamp glowing, warm light, vertical"},
   {"lines": ["청년 시절 저는 농촌 마을 무교회 지역을 다니며", "복음을 전하는 선교 단체를 섬겼습니다."],
    "prompt": "a narrow dirt road through a quiet Korean farming village at golden hour, rice fields and low tiled roofs, no church in sight, vertical"},
   {"lines": ["복음을 전하려면 먼저 말씀으로 무장되어야 한다는 기치 하에", "매년 여름과 겨울, 5박 6일 하루 종일 성경을 읽는", "성경 통독 사경회에 참가했습니다."],
    "prompt": "a long wooden table in a retreat hall with many open bibles and notebooks, morning light through tall windows, no people, vertical"},
   {"lines": ["저는 통독사를 맡아 빠른 속도로", "창세기부터 계시록까지 읽을 기회가 있었습니다."],
    "prompt": "an open bible on a reading stand under a single warm lamp, pages mid-turn in motion blur, dark room, vertical"},
   {"lines": ["이 시간은 제게 아나운서가 되기 위한 훈련의 시간이었습니다."],
    "prompt": "a vintage studio microphone and a script on a stand, red on-air light reflected on a glass window, vertical"},
   {"lines": ["이 달란트를 주셨다면 언젠가 갚을 기회가 있으면 좋겠다,", "저는 생각했습니다."],
    "prompt": "a small wooden box with a few old gold coins on a desk by a window, soft morning light, still life, vertical"},
   {"lines": ["성경은 말씀합니다.", "각각 은사를 받은 대로 서로 봉사하라."],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight, vertical"},
   {"lines": ["하나님은 일터를 주시기 전 사람을 먼저 준비시키십니다."],
    "prompt": "a potter's hands-free wheel with a shaped clay vessel drying in warm sunlight, pottery studio, no people, vertical"},
   {"lines": ["지금 여러분이 감당하는 훈련도", "언젠가 여러분의 일터에서 열매가 될 겁니다."],
    "prompt": "a young fruit tree heavy with ripe fruit in an orchard at sunrise, dew on leaves, vertical"},
   {"lines": ["아나운서 김재원입니다."],
    "prompt": "a radio studio window at dusk with the city lights beyond and a microphone silhouette, calm, vertical"},
   OUTRO]},
]


# ── 11/16 김재원 아나운서 편 2차 (9:16 쇼츠) — 방송 원본 음성 그대로 ──
EPS += [
 {"key": "1116", "cover_scene": 1, "audio": str(HERE / "1116_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "내 달란트는", "*내 것*이", "아닙니다"],
  "rows_wide": ["[사가일터선교 1분 칼럼]", "내 달란트는", "*내 것*이 아닙니다"], "hand": "\"거저 받았으니 거저 주라, 마태복음 10:8\"",
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 거저 받았으니 거저 주라", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까? 아나운서 김재원입니다.", "저는 30년 넘게 아나운서로 방송 일을 하며 살아왔습니다."],
    "prompt": "an empty television news studio desk with a microphone and soft studio lights, a wall clock, calm warm tones"},
   {"lines": ["그런데 방송 일을 오래 하면 할수록", "깨닫는 것이 한 가지 있습니다."],
    "prompt": "old reel-to-reel tapes and a stack of broadcast scripts on a shelf in warm lamp light, still life"},
   {"lines": ["제가 내는 이 목소리는, 제가 짓는 이 표정은,", "제가 건네는 위로의 말은", "제가 만든 것이 아니라는 것입니다."],
    "prompt": "a vintage microphone in front of a softly glowing sound wave on a studio monitor, dark warm room"},
   {"lines": ["여러분도 다르지 않으실 겁니다."],
    "prompt": "a quiet open-plan office at sunrise with rows of empty desks, golden light through tall windows"},
   {"lines": ["숫자에 밝은 것도, 사람 마음을 잘 헤아리는 것도,", "손끝이 야무진 것도"],
    "prompt": "a calculator and ledger, a cup of tea for two, and neat sewing tools arranged on one wooden table, soft daylight, still life"},
   {"lines": ["우리가 스스로 만든 능력이 아니라", "하나님이 맡겨 주신 것입니다."],
    "prompt": "a small wooden box with a few old gold coins on a desk by a window, soft morning light, still life"},
   {"lines": ["성경은 말씀합니다.", "너희가 거저 받았으니 거저 주라."],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight"},
   {"lines": ["내 달란트가 내 것이 아니라는 것을 아는 사람은", "그것으로 나를 높이지 않습니다."],
    "prompt": "a single lit candle on a low wooden table in a dim room, humble and quiet"},
   {"lines": ["오늘 여러분의 일터에서 그 달란트로", "누군가를 살리고 세우십시오."],
    "prompt": "a young sapling tied gently to a wooden support stake in a garden at sunrise, dew"},
   {"lines": ["값없이 받았으니 값없이 흘려보내시기 바랍니다."],
    "prompt": "a clear mountain stream flowing over stones through a green valley in morning light"},
   OUTRO]},
]


# ── 11/23 김재원 아나운서 편 3차 (16:9) — 방송 원본 음성 그대로 ──
EPS += [
 {"key": "1123", "cover_scene": 4, "audio": str(HERE / "1123_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "부르심은", "*지나고 나서야* 보입니다"], "hand": "\"마음을 다하여 주께 하듯, 골로새서 3:23\"", "title_pt": 100,
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 부르심은 지나고 나서야 보입니다", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까? 아나운서 김재원입니다.", "30년 6개월 동안 아나운서로 살아왔습니다."],
    "prompt": "an empty television news studio desk with a microphone and soft studio lights, a wall clock, calm warm tones"},
   {"lines": ["이 직업이 소명이라는 것을", "드라마틱하게 깨달은 순간은 제게 없었습니다."],
    "prompt": "an ordinary office desk with a desk calendar, a mug and a stack of scripts in plain daylight, quiet everyday mood, still life"},
   {"lines": ["하지만 회사를 떠나던 날,", "아쉬워하는 시청자들의 댓글과 전화를 받으며", "저는 비로소 알게 됐습니다."],
    "prompt": "a cardboard box of personal belongings and a bouquet of flowers on an emptied office desk at dusk, a desk phone beside it, warm window light"},
   {"lines": ["아, 하나님이 이 일터를 내게 주신 이유가", "여기 있었구나."],
    "prompt": "golden sunset light pouring through the window of an empty broadcast studio onto a microphone, dust in the light beams"},
   {"lines": ["여러분도 마찬가지일 수 있습니다.", "지금 일이 사명인지 확신이 없을 때가 있을 겁니다."],
    "prompt": "a quiet open-plan office in the early morning fog light with rows of empty desks and one desk lamp on"},
   {"lines": ["하지만 부르심은 대개", "그 자리를 지나고 나서야 보입니다."],
    "prompt": "a winding mountain trail seen from a summit looking back over the valley it climbed through, sunrise, wide shot"},
   {"lines": ["성경은 말씀합니다.", "무엇을 하든지 마음을 다하여 주께 하듯 하고", "사람에게 하듯 하지 말라."],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight"},
   {"lines": ["지금은 몰라도 괜찮습니다."],
    "prompt": "a small green seedling sprouting from dark rich soil, macro shot, morning light"},
   {"lines": ["하지만 오늘 그 일터에서 마음을 다해 보십시오."],
    "prompt": "a tidy workbench with well-used tools laid out carefully in warm morning light, still life"},
   {"lines": ["그 이유는 반드시 나중에 보일 겁니다."],
    "prompt": "a wide field of ripe golden wheat at sunrise under a clear sky, a path leading through it"},
   OUTRO]},
]


# ── 11/30 김재원 아나운서 편 4차 (16:9) — 방송 원본 음성 그대로 ──
EPS += [
 {"key": "1130", "cover_scene": 3, "audio": str(HERE / "1130_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "들러리의 자리도", "*사명의 자리*입니다"], "hand": "\"누군가를 빛나게 하고, 누군가를 세우는 자리\"", "title_pt": 100,
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 들러리의 자리도 사명의 자리입니다", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까, 아나운서 김재원입니다.", "저는 방송 일을 하는 사람입니다만", "아직도 박수 받는 것이 어색합니다."],
    "prompt": "an empty theater auditorium with rows of red velvet seats facing a softly lit empty stage, warm light"},
   {"lines": ["박수가 제 것이 아니라고 생각하기 때문입니다.", "저는 그저 들러리일 뿐입니다."],
    "prompt": "a single spotlight on an empty stage center, seen from the dark wings beside a heavy curtain, theater backstage"},
   {"lines": ["출연자의 이야기를 잘 끌어내고", "그 이야기가 시청자에게 가닿도록", "돕는 역할을 맡았을 뿐입니다."],
    "prompt": "a talk show set with two empty armchairs and a small table with two glasses of water under warm studio lights, a host microphone in the foreground"},
   {"lines": ["주인공은 제가 아닙니다.", "그러니 그 박수는 제 것이 아니겠지요."],
    "prompt": "a television camera in the foreground pointed at a brightly lit empty guest chair, the host side left in soft shadow, studio"},
   {"lines": ["저는 그 자리를 은혜의 자리로 받아들였을 뿐입니다."],
    "prompt": "soft golden morning light falling across an empty chair and a desk in a quiet studio, dust in the light beams, peaceful"},
   {"lines": ["저는 그 은혜를 함께 받고", "오히려 박수를 보내는 사람입니다."],
    "prompt": "a bouquet of flowers lying on the edge of an empty stage with warm footlights, seen from the audience, theater"},
   {"lines": ["여러분의 일터도 다르지 않을 겁니다.", "모두가 주인공일 수는 없습니다."],
    "prompt": "a bright open-plan office in the morning with many identical desks, one in soft focus, wide shot, no one in the room"},
   {"lines": ["누군가를 빛나게 하고 누군가를 세우는 그 자리도", "하나님이 맡기신 사명의 자리입니다."],
    "prompt": "a tall stage lighting rig with warm lamps glowing in the dark above a stage, seen from below, the lights that make others shine"},
   {"lines": ["오늘 여러분이 선 그 자리가", "누군가를 세우는 들러리의 자리라면", "그 또한 하나님이 기뻐하시는 일터입니다."],
    "prompt": "a young tree held up by wooden support stakes in a sunlit garden at sunrise, dew on the leaves"},
   OUTRO]},
]


# ── 12/7 김재원 아나운서 편 5차 (16:9) — 방송 원본 음성 그대로. 표지는 짙은 초록 단색 톤(이전 편에 안 쓴 색) ──
EPS += [
 {"key": "1207", "cover_scene": 5, "audio": str(HERE / "1207_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "달란트는 내가 빛나기 위한", "*도구*가 아닙니다"], "hand": "\"선한 청지기 같이 서로 봉사하라, 베드로전서 4:10\"", "title_pt": 100,
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 달란트는 누군가를 세우라고 주신 선물", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까, 아나운서 김재원입니다.", "여러분은 하나님께서 내게 주신 달란트를", "어디에 쓰고 계십니까?"],
    "prompt": "a small wooden box with a few old gold coins on a desk by a window, soft morning light, still life"},
   {"lines": ["말을 잘하는 사람도 있고,", "사람을 잘 돕는 사람도 있고,"],
    "prompt": "a lectern with a microphone in an empty seminar room and two cups of tea on a side table, warm daylight"},
   {"lines": ["조용히 맡은 일을 끝까지 해내는 사람도 있습니다."],
    "prompt": "a single desk lamp lit over neatly finished paperwork in a quiet office at night, everything else dark, still life"},
   {"lines": ["달란트는 내가 빛나기 위한 도구는 아닙니다."],
    "prompt": "an unlit ornate golden trophy standing in shadow on a shelf while soft light falls on plain working tools beside it"},
   {"lines": ["하나님께서 맡기신 사람을 섬기고", "오늘의 자리에서 충성하라고 주신 선물입니다."],
    "prompt": "a simple gift box tied with a ribbon on a wooden desk, the whole image in a deep emerald green monochrome palette, dark green background, green tones only, soft light, still life"},
   {"lines": ["성경은 말씀합니다.", "각각 은사를 받은 대로", "선한 청지기 같이 서로 봉사하라."],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight"},
   {"lines": ["오늘의 책상, 회의실, 현장,", "그리고 내가 건네는 작은 친절도"],
    "prompt": "a tidy wooden office desk with a notebook and pen in the foreground, a glass meeting room with an empty table behind it and a construction site visible through the window, morning light, no people, no computers, no laptops, no screens, no logos"},
   {"lines": ["하나님께서 맡기신 달란트의 자리입니다."],
    "prompt": "a cup of warm coffee left beside a small blank note card on a plain wooden desk next to a stack of paper files, soft morning window light, kindness, still life, no computers, no screens, no logos, no text"},
   {"lines": ["사람에게는 진심으로, 하나님께는 전심으로,", "사역에는 중심으로,"],
    "prompt": "three candles of different heights burning steadily in a row on a wooden table, dark warm background, still life"},
   {"lines": ["오늘 그 달란트로 누군가를 세우는 것,", "그것이 청지기의 삶입니다."],
    "prompt": "a young tree held up by wooden support stakes in a sunlit garden at sunrise, dew on the leaves"},
   OUTRO]},
]


# ── 12/14 김재원 아나운서 편 6차 (16:9) — 방송 원본 음성 그대로. 표지는 짙은 보라 톤(이전 편에 안 쓴 색) ──
EPS += [
 {"key": "1214", "cover_scene": 9, "audio": str(HERE / "1214_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "사람을 살리는", "*말 한마디*를 선택하십시오"], "hand": "\"덕을 세우는 선한 말, 에베소서 4:29\"", "title_pt": 100,
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 사람을 살리는 말 한마디", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까, 아나운서 김재원입니다.", "오늘 일터에서 나는", "어떤 말을 가장 많이 하고 있습니까?"],
    "prompt": "an empty office meeting table with several chairs and a speakerphone in the center, morning light through blinds, no people, no screens, no logos"},
   {"lines": ["재촉하는 말입니까? 비교하는 말입니까?", "아니면 사람을 세우는 말입니까?"],
    "prompt": "a wall clock and an hourglass on an office shelf beside a row of identical trophies, cool daylight, still life, no text"},
   {"lines": ["말은 단순한 소리가 아닙니다."],
    "prompt": "a vintage microphone in front of a softly glowing sound wave on a studio monitor, dark warm room, no logos"},
   {"lines": ["마음을 움직이고 관계를 세우고", "지친 사람을 다시 일으킵니다."],
    "prompt": "a wilted potted plant on a windowsill being revived, fresh green shoots rising toward warm sunlight, water drops, close-up"},
   {"lines": ["성경은 말씀합니다.", "덕을 세우는 선한 말을 하여", "듣는 자들에게 은혜를 끼치게 하라."],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight"},
   {"lines": ["회의실의 한마디, 전화 한 통,", "출근길의 짧은 인사도"],
    "prompt": "a classic desk telephone on a tidy office desk with a glass meeting room behind it and a morning street seen through the window, no people, no screens, no logos"},
   {"lines": ["하나님께서 맡기신 말의 자리입니다."],
    "prompt": "soft golden morning light falling across an empty chair and a desk in a quiet office, dust in the light beams, peaceful"},
   {"lines": ["오늘 누군가를 무너뜨리는 말 대신", "사람을 살리는 말 한마디를 선택하십시오."],
    "prompt": "a quiet garden footpath that splits into two separate paths at sunrise, the left path dry with bare thorny bushes, the right path lined with blooming flowers, wide landscape shot, no objects on the path, no cutlery"},
   {"lines": ["당신의 말은 하나님이 주신 말꽃,", "타인을 향한 선물입니다."],
    "prompt": "a small bouquet of flowers tied with a ribbon lying on a desk, the whole image in a deep violet purple monochrome palette, dark purple background, purple tones only, soft light, still life"},
   {"lines": ["그 한마디가 당신의 일터를 다르게 만듭니다."],
    "prompt": "a bright welcoming office at sunrise with flowers on several desks and warm light flooding in, no people, no screens, no logos"},
   OUTRO4]},
]


# ── 12/21 김재원 아나운서 편 7차 (16:9) — 방송 원본 음성 그대로. 표지는 짙은 청록 톤(이전 편에 안 쓴 색) ──
EPS += [
 {"key": "1221", "cover_scene": 4, "audio": str(HERE / "1221_voice.m4a"), "start": 0.0, "end": 0, "speaker": "김재원 아나운서",
  "rows": ["[사가일터선교 1분 칼럼]", "하나님은", "*작은 성실*을 보고 계십니다"], "hand": "\"지극히 작은 것에 충성된 자, 누가복음 16:10\"", "title_pt": 100,
  "scenes": [
   {"lines": ["[사가일터선교 1분 칼럼] 하나님은 작은 성실을 보고 계십니다", "FEBC 1분 칼럼, 사랑글로벌아카데미와 함께합니다."],
    "prompt": "a classic broadcast studio microphone on a wooden desk in warm morning light, soft bokeh, radio station, still life"},
   {"lines": ["안녕하십니까, 아나운서 김재원입니다.", "일터의 하루는 대단한 순간보다", "작은 반복으로 채워질 때가 많습니다."],
    "prompt": "a desk calendar with many days crossed off beside a coffee mug and a pen on an office desk, soft morning light, still life, no screens, no logos, no readable text"},
   {"lines": ["같은 시간에 출근하고 같은 일을 확인하고", "비슷한 회의를 반복합니다."],
    "prompt": "an empty subway platform early in the morning with a wall clock, soft light, no people, no logos, no readable text"},
   {"lines": ["그래서 때로는 내 수고가", "아무도 모르게 지나가는 것처럼 느껴집니다."],
    "prompt": "a single desk lamp lit over neatly finished paperwork in a dark empty office late at night, everything else in shadow, still life, no screens"},
   {"lines": ["그러나 하나님은 작은 성실을 보고 계십니다."],
    "prompt": "a single small seed sprouting in a clay pot on a windowsill, the whole image in a deep teal blue-green monochrome palette, dark teal background, teal tones only, soft light, still life"},
   {"lines": ["성경은 말씀합니다.", "지극히 작은 것에 충성된 자는", "큰 것에도 충성되나니"],
    "prompt": "an old leather bible lying open on a plain wooden table with a ribbon marker, soft daylight"},
   {"lines": ["아무도 보지 않는 자리에서", "정직하게 일하는 태도,"],
    "prompt": "a tidy back storeroom with carefully labeled blank boxes neatly stacked on shelves and a broom leaning in the corner, one small window, quiet light, no people, no readable text"},
   {"lines": ["작은 약속을 지키는 마음,", "그 안에 믿음이 드러납니다."],
    "prompt": "a handwritten-style checklist notebook with every small box ticked and a pen resting on it, warm desk light, close-up, no readable text"},
   {"lines": ["오늘의 작은 성실 하나가", "내일의 큰 신뢰가 됩니다."],
    "prompt": "a sturdy stone wall being built from many small stones, one small stone being the newest on top, golden hour, close-up, no people"},
   {"lines": ["아무도 보고 있지 않은 그 자리,", "그 자리도 하나님은 보고 계십니다."],
    "prompt": "soft golden morning light falling from a high window onto one empty chair at a desk in a quiet office, dust in the light beams, peaceful, no screens"},
   {"lines": ["그것이 바로 하나님이 여러분을", "그 자리에 세운 *이유*이기도 합니다."],
    "prompt": "a lighthouse standing steady on a rocky shore at dawn, calm sea, warm light in the lantern room, wide shot"},
   OUTRO4]},
]
