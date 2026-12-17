export const PROGRAMS = {
  rhino: { name: "Rhino", ko: "라이노", color: "#ff7a45", strength: "정확한 곡면·수치·알고리즘", when: "형태를 처음 정의할 때, 곡면 지붕, Grasshopper 파라메트릭, 도면" },
  sketchup: { name: "SketchUp", ko: "스케치업", color: "#59a9ff", strength: "빠른 매스·평면·실내", when: "아이디어 매스 스터디, 직각 위주 건물, 실내 배치, 클라이언트와 바로 보며 수정" },
  blender: { name: "Blender", ko: "블렌더", color: "#ffc14d", strength: "재질·빛·영상·자유형", when: "렌더 컷과 영상, 재질 표현, 반복·변형(Modifier), 유기적인 형태" },
};

// g = 3D 화면에 보여줄 정답 단계 번호(0부터)
const fromRhino = (g, extra) => [
  { t: "왜 이건 라이노에서 가져오나", g, do: ["이 형태는 수식·알고리즘으로 정의돼요. 현업에서도 <b>라이노에서 만들고 다른 도구에서 다듬는</b> 순서를 씁니다.", "위의 프로그램 탭을 <b>Rhino</b>로 바꿔 먼저 완성하세요 (이미 했다면 다음).", "아래 <b>보내기</b>로 결과를 이 프로그램에 가져오세요. 곡면은 잘게 나눈 면(메시)으로 넘어와요."], see: "라이노에서 만든 모양이 그대로 들어와요.", stuck: "보내기가 안 되면 '연결' 화면에서 두 프로그램 모두 초록불인지 확인하세요." },
  ...extra,
];

export const ALT = {
  kresge: {
    sketchup: [
      { t: "1/4 원판 만들기 (단면)", g: 2, do: ["새 파일 템플릿은 <b>Architectural - Meters</b>", "`A`(호) 도구 중 <b>Pie</b> 선택", "중심 = 원점, 빨강(X) 방향으로 `34.29` 입력, 파랑(Z) 방향으로 90° 돌려 클릭"], see: "세로로 선 부채꼴 면.", stuck: "바닥에 눕는다면 호 도구 사용 중 <b>←/→ 화살표 키</b>로 축을 잠그세요." },
      { t: "Follow Me로 1/8 구 만들기", g: 2, do: ["바닥(XY)에 같은 중심·반지름의 90° <b>Arc</b>를 X에서 Y 방향으로 그려요 (경로)", "그 호를 `Select`로 먼저 선택", "`Follow Me` 도구 → 세로 부채꼴 면 클릭", "평평한 면 3개를 지워 둥근 면만 남기고, 전체 선택 → `G`(Make Group)"], see: "휘어진 삼각형 곡면.", stuck: "Follow Me가 면 일부만 만들면 경로를 선택하지 않고 면을 클릭한 거예요." },
      { t: "45° 돌리고 54.74° 눕히기", g: 4, do: ["그룹 선택 → `Q`(Rotate) → 바닥에 각도기 놓기(파랑 축) → 원점 → `45` Enter", "`Q` → <b>→ 화살표</b>(빨강 축 잠금) → 원점 → 꼭대기 점이 내려가는 방향 → `54.7356` Enter", "`M`(Move) → 지지점 하나를 잡고 파랑 축으로 바닥까지 (19.8m 아래)", "왜 54.74°? 삼각형 면을 수평으로 만드는 각도예요: tan⁻¹(√2)"], see: "세 모서리가 모두 바닥에, 가운데 높이 14.49m.", stuck: "한 점만 뜨면 반대 방향으로 돌린 거예요. Ctrl+Z 후 `-54.7356`." },
    ],
    blender: [
      { t: "UV Sphere 추가", g: 0, do: ["Object Mode에서 `Shift+A` → Mesh → UV Sphere", "왼쪽 아래 패널: <b>Segments 64, Rings 32, Radius 34.29</b>", "안 보이면 `Home` 키"], see: "큰 공.", stuck: "패널이 사라졌으면 `F9`." },
      { t: "Bisect 3번으로 1/8 남기기", g: 2, do: ["`Tab`(Edit Mode) → `A`(전체 선택)", "메뉴 Mesh → <b>Bisect</b> → 아무 방향으로 드래그", "왼쪽 아래: Plane Point `0,0,0`, Plane Normal <b>X=1</b>, <b>Clear Inner</b> 체크", "`A` 후 두 번 더: Normal <b>Y=1</b>, 그다음 <b>Z=1</b> (모두 Clear Inner)", "`Tab`으로 나오기"], see: "+X +Y +Z 구석의 곡면만 남아요.", stuck: "Normal에 이전 값이 남아 있지 않게 나머지 두 칸은 0." },
      { t: "회전 두 번, 이동 한 번", g: 4, do: ["`R` `Z` `45` Enter", "`R` `X` `54.7356` Enter", "`G` `Z` `-19.797` Enter", "두께: Modifier → <b>Solidify</b> Thickness `0.12`"], see: "세 점이 바닥에, 꼭대기 14.49m.", stuck: "회전 중심이 원점이 아니면 상단 Pivot을 <b>Individual Origins</b>가 아닌 3D Cursor(원점)로." },
    ],
  },
  manantiales: {
    sketchup: fromRhino(4, [{ t: "지면과 사람을 넣어 스케일 확인", g: 4, do: ["`R`(사각형)로 지면 60×60m", "3D Warehouse 대신 1.7m 사각 기둥을 사람 대용으로", "`Scenes` 탭에서 눈높이 장면 저장 (`Camera → Position Camera`, 높이 1.6)"], see: "곡면 아래에 선 사람의 시점.", stuck: "" }]),
    blender: [
      { t: "잎 한 장 만들기 (스크립트)", g: 3, do: ["상단 <b>Scripting</b> 탭 → New", "앱 폴더 `scripts/bl_manantiales_leaf.py` 내용을 붙여넣고 ▶", "코드의 `p, q` 숫자가 위·아래로 휘는 정도예요. 바꿔 보세요."], see: "면적 약 204㎡의 잎 한 장.", stuck: "이전에 만든 큐브는 지우고 실행하세요." },
      { t: "Alt+D로 8장 (연결 복제)", g: 4, do: ["잎 선택 → `Alt+D` → 우클릭(제자리) → `R` `Z` `45` Enter", "`Shift+R`(반복)을 6번", "Alt+D는 <b>연결 복제</b>라 한 장을 Edit Mode에서 고치면 8장이 같이 바뀌어요"], see: "8잎 꽃 모양 셸.", stuck: "Shift+R이 이동만 반복하면 회전 직후에 눌러야 해요." },
    ],
  },
  sydney: {
    sketchup: fromRhino(5, [{ t: "타일 색과 그림자", g: 5, do: ["`B`(Paint Bucket)로 흰색 타일 재질", "Window → <b>Shadows</b>에서 시간 슬라이더", "장면 3개 저장 (오전·정오·저녁)"], see: "시간에 따라 달라지는 돛 그림자.", stuck: "면이 회청색이면 뒷면이에요. 우클릭 → Reverse Faces." }]),
    blender: [
      { t: "중심 O에 공 만들기", g: 2, do: ["`Shift+A` → UV Sphere: Segments <b>256</b>, Rings <b>128</b>, Radius <b>75</b>", "Location: `28.51, -46.55, -10.632` (세 점을 지나는 반지름 75 구의 중심)", "`Ctrl+A` → Location (원점을 0으로)"], see: "비스듬히 아래에 중심이 있는 거대한 공.", stuck: "" },
      { t: "Bisect 3번으로 삼각 껍질", g: 3, do: ["`Tab` → `A` → Mesh → Bisect, 매번 <b>Clear Inner</b>", "① Point `0,0,0` Normal `0,1,0`", "② Point `28.51,-46.55,-10.632` Normal `-0.8785,-0.4047,0.2538`", "③ Point 같음, Normal `0.7968,0.2458,0.552`", "②③은 중심을 지나는 평면 = 대원호 리브"], see: "받침에서 부채처럼 퍼지는 삼각 곡면, 끝 높이 48m.", stuck: "전부 사라지면 Normal 부호를 확인하세요." },
      { t: "Mirror로 조개 완성", g: 4, do: ["Modifier → <b>Mirror</b>: Axis <b>Y</b>만 체크", "Object의 원점이 (0,0,0)이어야 해요"], see: "좌우가 맞물린 돛.", stuck: "이상한 곳에 복사되면 `Ctrl+A` → All Transforms." },
    ],
  },
  torso: {
    sketchup: [
      { t: "오각형 한 덩어리", g: 3, do: ["`Polygon` 도구 → `5s` Enter(변 개수) → 원점 → `15` Enter", "`P`(Push/Pull) → `19` Enter (5층 덩어리)", "전체 더블클릭 선택 → `G` 그룹"], see: "두꺼운 오각 기둥.", stuck: "" },
      { t: "8번 복사해 9덩어리", g: 3, do: ["`M`(Move) → `Ctrl` 한 번(복사 모드) → 파랑 축으로 `21.11` Enter", "바로 `8x` Enter 입력"], see: "간격 2.11m의 9단 탑.", stuck: "`8x`는 이동 직후, 다른 도구를 누르기 전에." },
      { t: "층마다 10°씩 비틀기", g: 3, do: ["둘째 덩어리 선택 → `Q` → 파랑 축 → 중심 → `10` Enter", "셋째는 `20`, 넷째 `30` … 아홉째 `80`", "코어: `C` 반지름 `5.25` → `P` `189`"], see: "나선으로 비틀린 탑.", stuck: "중심이 어긋나면 각도기를 원점(축 교차점)에 정확히." },
    ],
    blender: [
      { t: "5각 기둥", g: 3, do: ["`Shift+A` → Cylinder: Vertices <b>5</b>, Radius <b>15</b>, Depth <b>19</b>, Location Z `9.5`", "`Tab` → `Ctrl+R` → 옆면에 마우스 → 휠로 4줄 → 좌클릭·우클릭 (층 분할선) → `Tab`"], see: "층선이 있는 오각 기둥.", stuck: "루프컷이 없으면 비틀 때 면이 안 휘어요." },
      { t: "9덩어리 쌓고 합치기", g: 3, do: ["`Shift+D` `Z` `21.11` Enter → `Shift+R` 7번", "`A` → `Ctrl+J`(합치기) → `Ctrl+A` → All Transforms"], see: "9단, 높이 약 188m.", stuck: "" },
      { t: "Simple Deform으로 90° 비틀기", g: 4, do: ["Modifier → Deform → <b>Simple Deform</b>", "<b>Twist</b>, Angle `90`, Axis <b>Z</b>", "각도를 0↔180으로 끌어보며 형태 실험", "코어: Cylinder Radius `5.25` Depth `189`"], see: "비틀린 탑. 수치를 언제든 바꿀 수 있어요(비파괴).", stuck: "중심이 어긋나 비틀리면 Ctrl+A를 안 한 거예요." },
    ],
  },
  gherkin: {
    sketchup: [
      { t: "회전체 매스", g: 0, do: ["Front 뷰에서 `Arc`로 반지름 24.6(바닥) → 28.07(70m) → 15(158m) → 0(180m) 옆선 그리기", "축과 바닥선을 이어 면 만들기", "바닥에 `C` 원(경로) 선택 → `Follow Me` → 옆면 클릭"], see: "오이 모양 덩어리.", stuck: "면이 안 생기면 선 끝이 끊겨 있어요." },
      ...fromRhino(4, [{ t: "매스와 겹쳐 검토", g: 4, do: ["가져온 다이아그리드를 내 매스 위에 `M`으로 겹치기", "`X-ray` 보기로 차이 확인"], see: "손으로 만든 매스와 정밀 모델의 차이.", stuck: "" }]).slice(1),
    ],
    blender: [
      { t: "옆모습 선 만들기", g: 0, do: ["Scripting 탭 → `scripts/bl_gherkin_profile.py` 붙여넣고 ▶", "`pts`의 (반지름, 높이)를 바꾸면 배가 달라져요"], see: "세로로 선 곡선 하나.", stuck: "" },
      { t: "Screw로 회전", g: 1, do: ["Modifier → Generate → <b>Screw</b>", "Angle 360, Axis <b>Z</b>, Steps Viewport/Render <b>18</b>, <b>Merge Vertices</b> 체크"], see: "18각 회전체.", stuck: "" },
      { t: "Triangulate + Wireframe = 다이아그리드", g: 4, do: ["Modifier 추가: <b>Triangulate</b>", "Modifier 추가: <b>Wireframe</b> Thickness `0.5`, <b>Even Offset 해제</b>", "원본 유리를 남기려면 `Shift+D`로 복제해 Wireframe 없는 것을 하나 더"], see: "삼각 격자 외피.", stuck: "가시처럼 튀면 Even Offset이 켜진 거예요." },
    ],
  },
  greatcourt: { sketchup: fromRhino(4, [{ t: "실내 시점 장면", g: 4, do: ["`Position Camera`로 원통 앞 1.6m 눈높이", "`Zoom` 후 시야각 `60` 입력", "Shadows로 천창 그림자 확인"], see: "삼각 그림자가 바닥에.", stuck: "" }]), blender: fromRhino(4, [{ t: "유리와 햇빛", g: 4, do: ["재질: Principled BSDF → Transmission 1, Roughness 0.05", "`Shift+A` → Light → Sun, 각도 조절", "Render Engine <b>Cycles</b> → `F12`"], see: "격자 그림자가 떨어지는 렌더.", stuck: "" }]) },
  albahar: { sketchup: fromRhino(3, [{ t: "컴포넌트로 사고하기", g: 3, do: ["삼각 유닛 하나를 직접 만들어 `Make Component`", "3개만 배치해 보고 하나를 수정 → 전부 바뀌는지 확인"], see: "컴포넌트 연동.", stuck: "Group은 연동되지 않아요. Component여야 해요." }]), blender: fromRhino(3, [{ t: "Shape Key로 개폐 애니메이션", g: 3, do: ["삼각 유닛 하나를 만들고 Object Data → Shape Keys `+` 두 번", "Key 1에서 가운데 점을 당겨 접힌 모양 만들기", "Value에 `I`키로 키프레임 (1프레임 0, 60프레임 1)"], see: "스페이스바를 누르면 접혔다 펴져요.", stuck: "" }]) },
  watercube: { sketchup: fromRhino(4, [{ t: "선에서 면으로", g: 4, do: ["가져온 거품선 뒤에 반투명 상자 배치", "재질 Opacity 40%", "단면 도구 <b>Section Plane</b>으로 잘라 보기"], see: "파란 막 구조 느낌.", stuck: "" }]), blender: fromRhino(4, [{ t: "Wireframe·발광 재질로 야경", g: 4, do: ["가져온 선 선택 → Object → Convert → Curve → Data의 Bevel Depth `0.25`", "재질 Emission 파랑, World를 검정", "`F12` 렌더"], see: "베이징 야경 같은 컷.", stuck: "선이 1만 개가 넘어 느릴 수 있어요." }]) },
};
