// [하고 싶은 일, Rhino, SketchUp, Blender, 분류]
export const COMMANDS = [
 ["선 긋기","Line","Line (L)","E 로 점 연장","그리기"],["연속선","Polyline","Line 연속 클릭","E 반복","그리기"],["부드러운 곡선","InterpCrv","Freehand / Arc","Shift+A > Curve > Bezier","그리기"],["원","Circle","Circle (C)","Shift+A > Mesh > Circle","그리기"],["다각형","Polygon","Polygon","Circle 의 Vertices 수","그리기"],["사각형","Rectangle","Rectangle (R)","Shift+A > Plane","그리기"],
 ["면 밀어 올리기","ExtrudeCrv","Push/Pull (P)","E (Extrude)","입체"],["상자","Box","Rectangle 후 Push/Pull","Shift+A > Cube","입체"],["구","Sphere","Follow Me (원 2개)","Shift+A > UV Sphere","입체"],["회전체","Revolve","Follow Me","Screw / Spin","입체"],["경로 따라 밀기","Sweep1","Follow Me","Curve 의 Bevel Object","입체"],["단면 잇기","Loft","확장 필요","Bridge Edge Loops","입체"],["파이프","Pipe","원 + Follow Me","Curve Bevel Depth","입체"],["두께 주기","OffsetSrf","Push/Pull","Solidify","입체"],
 ["합치기","BooleanUnion","Outer Shell / Union(Pro)","Boolean Modifier (Union)","편집"],["빼기","BooleanDifference","Subtract (Pro)","Boolean Modifier (Difference)","편집"],["자르기","Split / Trim","Intersect Faces","Knife (K) / Bisect","편집"],["모서리 둥글게","FilletEdge","2D 호 후 Follow Me","Bevel (Ctrl+B)","편집"],["안쪽으로 띄우기","Offset","Offset (F)","Inset (I)","편집"],["연결해서 하나로","Join","Make Group (G)","Ctrl+J","편집"],["분해","Explode","Explode","P (Separate)","편집"],["속 막기","Cap","선을 다시 그어 면 생성","F","편집"],
 ["이동","Move","Move (M)","G","변형"],["회전","Rotate","Rotate (Q)","R","변형"],["크기","Scale","Scale (S)","S","변형"],["복사","Copy","Move + Ctrl","Shift+D","변형"],["연결 복제","Block","Component","Alt+D","변형"],["직선 배열","Array","Move+Ctrl 후 '8x'","Array Modifier","변형"],["원형 배열","ArrayPolar","Rotate+Ctrl 후 '8x'","Alt+D, R, Shift+R","변형"],["대칭","Mirror","Flip (Ctrl 복사)","Mirror Modifier","변형"],["비틀기","Twist","확장 필요","Simple Deform > Twist","변형"],["휘기","Bend","확장 필요","Simple Deform > Bend","변형"],["곡면에 붙이기","FlowAlongSrf","확장 필요","Shrinkwrap / Curve","변형"],
 ["거리 재기","Distance","Tape Measure (T)","Measure 도구","측정"],["각도 재기","Angle","Protractor","Measure(3점)","측정"],["면적","Area","Entity Info","3D-Print Toolbox","측정"],
 ["전체 보기","Zoom Extents","Shift+Z","Home","화면"],["선택만 보기","Isolate","그룹 편집 모드","/ (Local View)","화면"],["숨기기","Hide","Hide","H","화면"],["되돌리기","Ctrl+Z","Ctrl+Z","Ctrl+Z","화면"],["X-레이","XrayViewport","X-Ray","Alt+Z","화면"],["단면 보기","ClippingPlane","Section Plane","Viewport Clipping (Alt+B)","화면"],["장면 저장","NamedView","Scenes","Camera + Marker","화면"],
 ["레이어","Layer","Tags","Collections","관리"],["스냅","Osnap","자동 추정(축 색)","Shift+Tab","관리"],["단위","Units","Model Info > Units","Scene > Units","관리"],["파라메트릭","Grasshopper","Dynamic Components","Geometry Nodes","자동화"],["스크립트","ScriptEditor (Python)","Ruby Console","Scripting (Python)","자동화"],["도면 뽑기","Make2D","LayOut","Grease Pencil Line Art","출력"],["렌더","Render (Cycles)","확장 (V-Ray 등)","F12 (Cycles/EEVEE)","출력"],
];
export const MISSIONS = {
  kresge: ["두께 12cm 솔리드로 만들고 가운데 단면도 뽑기 (Section → Make2D / LayOut)","지붕 아래 1.5m 간격 유리 커튼월과 멀리언 설계","1:200 모형용 리브 10장을 평면에 펼쳐 레이저컷 도면 만들기"],
  manantiales: ["p, q 값을 바꾼 대안 3개를 만들고 처짐·높이를 표로 비교","셸 아래에 테이블 24석 배치, 눈높이 투시도 2장","가장자리 곡선의 높이를 도면에 치수 기입"],
  sydney: ["모든 리브가 같은 반지름인지 증명하는 다이어그램 1장","타일 모듈 1.2m 로 곡면 분할해 종류 수 세기","돛 배치 대안 3개를 같은 카메라로 렌더 비교"],
  torso: ["층별 면적표 만들기 (연면적 계산)","비틀림 45°/90°/180° 대안과 외벽 경사 비교","기준층 평면에 코어·복도·세대 배치"],
  gherkin: ["층별 바닥면적과 외피면적 비율 계산","유리 패널 종류를 몇 가지로 줄일 수 있는지 분석","저층부 진입 광장과 필로티 설계"],
  greatcourt: ["삼각 패널 길이를 색으로 분류해 종류 줄이기","격자 밀도를 바꾼 3안의 강재 총길이 비교","지붕 상세 노드 1개를 1:5 로 모델링"],
  albahar: ["하지·동지 태양각으로 개폐 상태 2컷 비교","내 건물 한 면에 다른 접이 패턴 고안","개폐 20초 애니메이션 만들기"],
  watercube: ["거품 크기 3종의 부재 수 비교표","한 구획(14×14m)만 3D프린트 가능한 두께로","야경·주간 렌더 2컷 + 재료 설명 패널"],
};
export const PATH = [
  ["입문","화면 조작 · 기본 도형 · 정확한 입력","강의실 · 기초 · ● 건물"],["모델러","곡선·곡면·불리언으로 형태 만들기","●● 근대건축 명작"],["설계자","파라메트릭 사고와 규칙","●●● 곡면·모듈·나선"],["전문가","알고리즘·환경 대응·제작","●●●●~●●●●● 건물"],["현업","면적표·패널 분류·도면·렌더·프로그램 연계","건물마다 실무 미션 3개"],
];
