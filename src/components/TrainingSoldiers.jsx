/**
 * 보상 계산기 훈련 군인 — 참조 시트·훈련 동작 특징으로 SVG 재작성.
 * (임시 참조 이미지는 저장하지 않음 / 생성 후 삭제)
 *
 * 공통 특징: 위장헬멧·턱끈, 회색 조끼 파우치, 탄색 전투화, 굵은 외곽선, 무표정 살색
 * 동작 특징은 각 pose 주석 참고.
 */

const L = '#1a1f1c'
const Helm = '#3f4f35'
const Blotch = '#c4a86a'
const Blotch2 = '#2a3526'
const Skin = '#e6c4a0'
const Uni = '#455540'
const UniD = '#354332'
const Vest = '#6a6e68'
const VestD = '#555955'
const Gun = '#2c2c2c'
const Boot = '#9a7b55'
const Shell = '#8a8e87'
const Red = '#b54848'

function CamoHelm({ cx, cy, r = 7, side = false }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 0.6} rx={r * 0.82} ry={r * 0.92} fill={Skin} stroke={L} strokeWidth="1.15" />
      <path
        d={
          side
            ? `M${cx - r * 0.95} ${cy + 1} Q${cx - r * 0.15} ${cy - r * 1.12} ${cx + r * 0.92} ${cy} L${cx + r * 0.7} ${cy + 2.2} Q${cx} ${cy + r * 0.55} ${cx - r * 0.68} ${cy + 2.6} Z`
            : `M${cx - r} ${cy + 1.6} Q${cx - r * 0.88} ${cy - r * 0.88} ${cx} ${cy - r * 1.05} Q${cx + r * 0.88} ${cy - r * 0.88} ${cx + r} ${cy + 1.6} Q${cx} ${cy + r * 0.32} ${cx - r} ${cy + 1.6} Z`
        }
        fill={Helm}
        stroke={L}
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <ellipse cx={cx - r * 0.28} cy={cy - r * 0.32} rx={r * 0.32} ry={r * 0.2} fill={Blotch} />
      <ellipse cx={cx + r * 0.28} cy={cy - r * 0.12} rx={r * 0.26} ry={r * 0.16} fill={Blotch2} />
      <path
        d={`M${cx - r * 0.55} ${cy + r * 0.32} Q${cx} ${cy + r * 0.82} ${cx + r * 0.55} ${cy + r * 0.32}`}
        fill="none"
        stroke={L}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </g>
  )
}

function VestFront({ x, y, w = 14, h = 11 }) {
  const pw = (w - 4) / 3
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="1.4" fill={Vest} stroke={L} strokeWidth="1.15" />
      <path d={`M${x + 2} ${y} v${h * 0.42} M${x + w - 2} ${y} v${h * 0.42}`} stroke={VestD} strokeWidth="1.35" strokeLinecap="round" />
      <rect x={x + 1.4} y={y + h * 0.4} width={pw} height={h * 0.46} rx="0.55" fill={VestD} stroke={L} strokeWidth="0.65" />
      <rect x={x + 1.4 + pw + 0.45} y={y + h * 0.4} width={pw} height={h * 0.46} rx="0.55" fill={VestD} stroke={L} strokeWidth="0.65" />
      <rect x={x + 1.4 + 2 * (pw + 0.45)} y={y + h * 0.4} width={pw} height={h * 0.46} rx="0.55" fill={VestD} stroke={L} strokeWidth="0.65" />
    </g>
  )
}

function Rifle({ x, y, len = 24, tip = 1 }) {
  const d = tip
  const X = (n) => x + n * d
  return (
    <g>
      <path d={`M${X(0)} ${y} h${7 * d} v2.8 h${-7 * d} z`} fill={Gun} stroke={L} strokeWidth="0.85" />
      <path d={`M${X(6)} ${y - 0.4} h${len * d} v2.2 h${-len * d} z`} fill={Gun} stroke={L} strokeWidth="0.85" />
      <path d={`M${X(10)} ${y + 1.8} v4.8 h${2 * d} v-4.8`} fill={Gun} stroke={L} strokeWidth="0.75" />
      <path d={`M${X(len + 4)} ${y - 1.3} v1.8`} stroke={L} strokeWidth="1.15" strokeLinecap="round" />
    </g>
  )
}

function BootMark({ x, y, flip = false }) {
  return flip
    ? <path d={`M${x + 10} ${y} h-8 l-2 3.1 H${x + 10} z`} fill={Boot} stroke={L} strokeWidth="0.95" strokeLinejoin="round" />
    : <path d={`M${x} ${y} h8 l2 3.1 H${x} z`} fill={Boot} stroke={L} strokeWidth="0.95" strokeLinejoin="round" />
}

/** 18포즈 — 참조 시트·훈련 동작 특징 */
export const TRAINING_POSES = [
  {
    // 구보: 전경 기울기, 반대쪽 팔·다리, 공중 보폭
    id: 'run',
    label: '구보',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M28 34l-11 12 3.2 2.8 10-11z" fill={UniD} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
          <BootMark x={14} y={48} />
        </g>
        <g className="s-leg-r">
          <path d="M34 34l12 10 3-2.8-11-11z" fill={Uni} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
          <BootMark x={45} y={44} />
        </g>
        <path d="M24 17h13l2.2 17H22.5z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={23.5} y={18.5} w={12.5} h={9} />
        <g className="s-arm-l">
          <path d="M24 19l-10 5 2 3.2 10-4.5z" fill={Uni} stroke={L} strokeWidth="1" />
        </g>
        <g className="s-arm-r">
          <path d="M36 18.5l11-5 1.8 3-11 5.2z" fill={Uni} stroke={L} strokeWidth="1" />
        </g>
        <CamoHelm cx={30} cy={11} r={6.4} side />
      </g>
    ),
  },
  {
    // 총검: 가드 스탠스 — 발 벌림·전경, 소총+총검날 전방 찌르기 (사격·기립·집총과 구분)
    id: 'bayonet',
    label: '총검',
    art: (
      <g className="s-root">
        <path d="M20 36 L10 52" fill="none" stroke={UniD} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M30 36 L42 51" fill="none" stroke={Uni} strokeWidth="3.5" strokeLinecap="round" />
        <BootMark x={7} y={52} />
        <BootMark x={39} y={51} />
        <path d="M18 17h14l2 18H17z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={18.5} y={19} w={12.5} h={9.5} />
        {/* 소총 수평 + 총검 삼각날 */}
        <Rifle x={28} y={26} len={22} tip={1} />
        <path d="M52 25.5 L61 27.2 L52 29.2 Z" fill={Shell} stroke={L} strokeWidth="1" strokeLinejoin="round" />
        <path d="M24 24l5 4.5" fill="none" stroke={Skin} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M28 30l6 2" fill="none" stroke={Skin} strokeWidth="2" strokeLinecap="round" />
        <CamoHelm cx={24} cy={11} r={6.2} side />
      </g>
    ),
  },
  {
    // 총기 기립: 차렷에 가깝게, 소총 수직 파지
    id: 'rifle-stand',
    label: '총기 기립',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M22 36h5.2v16H20.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={19} y={52} />
        </g>
        <g className="s-leg-r">
          <path d="M30.5 36h5.2v16H29z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={29} y={52} />
        </g>
        <path d="M21 16.5h14l1.6 19H19.8z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={22} y={18.5} w={13} h={10} />
        <path d="M35 18v30" fill="none" stroke={Gun} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M35 18v30" fill="none" stroke={L} strokeWidth="0.7" />
        <path d="M33.5 20h3v5h-3z" fill={Gun} stroke={L} strokeWidth="0.7" />
        <CamoHelm cx={28} cy={10} r={6.6} />
      </g>
    ),
  },
  {
    // 앉아 쏴: 다리 전방, 소총 무릎 견착
    id: 'sit-shoot',
    label: '앉아 쏴',
    art: (
      <g className="s-root">
        <path d="M18 35l-8 15 4 2.2 7.5-13.5z" fill={UniD} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
        <path d="M28 34.5l11 13 3.5-2.5-10-13z" fill={Uni} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
        <BootMark x={8} y={51} />
        <BootMark x={36} y={46} />
        <path d="M17 20h13.5l-0.6 14.5H18z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={18} y={21.5} w={11.5} h={8.5} />
        <Rifle x={28} y={24} len={24} tip={1} />
        <path d="M26 24l4 3.5" fill="none" stroke={Skin} strokeWidth="2.1" strokeLinecap="round" />
        <CamoHelm cx={24} cy={13.5} r={6} side />
      </g>
    ),
  },
  {
    // 서서 쏴: 넓은 스탠스, 견착·총구 전방
    id: 'stand-shoot',
    label: '서서 쏴',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M16 36h5v17H14.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={13} y={53} />
        </g>
        <g className="s-leg-r">
          <path d="M24 36h5v17H22.5z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={22.5} y={53} />
        </g>
        <path d="M15.5 16.5h12.5l1.6 19H14.2z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={16} y={18} w={11.5} h={9.5} />
        <Rifle x={26} y={21} len={26} tip={1} />
        <path d="M24 22.5l3.2 3.8" fill="none" stroke={Skin} strokeWidth="2.2" strokeLinecap="round" />
        <CamoHelm cx={22} cy={10} r={6.3} side />
      </g>
    ),
  },
  {
    // 진지구축: 허리 숙여 야전삽으로 파기 — 흙더미·흩날림 (총기 포즈들과 완전 구분)
    id: 'dig',
    label: '진지구축',
    art: (
      <g className="s-root">
        <path d="M22 34 L16 52" fill="none" stroke={UniD} strokeWidth="3.4" strokeLinecap="round" />
        <path d="M30 34 L36 52" fill="none" stroke={Uni} strokeWidth="3.4" strokeLinecap="round" />
        <BootMark x={13} y={52} />
        <BootMark x={33} y={52} />
        {/* 숙인 몸통 */}
        <path d="M20 20 L36 28 L34 40 L16 34 Z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <rect x="22" y="26" width="11" height="7" rx="1" transform="rotate(18 27.5 29.5)" fill={Vest} stroke={L} strokeWidth="0.95" />
        {/* 야전삽 */}
        <path d="M34 24 L52 42" fill="none" stroke={Boot} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M48 40 L58 48 L54 54 L44 46 Z" fill={Shell} stroke={L} strokeWidth="1.15" strokeLinejoin="round" />
        <path d="M28 28l6 4" fill="none" stroke={Skin} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M32 32l8 6" fill="none" stroke={Skin} strokeWidth="2" strokeLinecap="round" />
        {/* 흙더미·파편 */}
        <ellipse cx="52" cy="54" rx="9" ry="3.2" fill={Boot} stroke={L} strokeWidth="0.9" opacity=".85" />
        <circle cx="46" cy="40" r="1.4" fill={Boot} />
        <circle cx="50" cy="36" r="1.1" fill={Boot} />
        <circle cx="55" cy="39" r="1.2" fill={UniD} />
        <CamoHelm cx={22} cy={16} r={5.8} side />
      </g>
    ),
  },
  {
    // 경례: 오른손 헬멧 챙, 왼팔 옆, 발 모음
    id: 'salute',
    label: '경례',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M24 36h5.2v16H22.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={21.5} y={52} />
        </g>
        <g className="s-leg-r">
          <path d="M33 36h5.2v16H31.5z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={31.5} y={52} />
        </g>
        <path d="M23.5 16.5h13.2l1.7 19H22.2z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={24} y={18.5} w={12.5} h={10} />
        <path d="M22.5 21l-8 5.5 2.2 3 8-5z" fill={Uni} stroke={L} strokeWidth="1" />
        <g className="s-arm-r">
          <path d="M36 17.5l11.5-7.2 2.1 3.2-11.5 7.3z" fill={Skin} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
        </g>
        <CamoHelm cx={30} cy={10} r={6.6} />
      </g>
    ),
  },
  {
    // K2 흑표: 장포신 120mm·각진 포탑·사이드스커트·로드휠 6·해치 승무원
    id: 'tank',
    label: '전차 탑승',
    art: (
      <g className="s-root">
        {/* 장포신 (L/55) + 배연기 돌출 */}
        <path d="M2 28 H22" fill="none" stroke={Gun} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M2 28 H22" fill="none" stroke={L} strokeWidth="0.7" opacity=".5" />
        <rect x="8" y="25.8" width="5" height="4.4" rx="1" fill={VestD} stroke={L} strokeWidth="0.75" />
        <path d="M1.5 26.5 L4 28 L1.5 29.5 Z" fill={Shell} stroke={L} strokeWidth="0.7" />
        {/* 차체 전면 경사(글래시스) */}
        <path d="M18 36 L28 28 H58 L60 36 Z" fill={Helm} stroke={L} strokeWidth="1.15" strokeLinejoin="round" />
        {/* 차체·사이드스커트 */}
        <path d="M16 36 H60 L58 48 H14 Z" fill={UniD} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M16 40 H58" fill="none" stroke={Blotch2} strokeWidth="1.1" opacity=".55" />
        <path d="M18 43 H56" fill="none" stroke={Blotch} strokeWidth="0.9" opacity=".4" />
        {/* 각진 다각 포탑 (K2 특유 면분할) */}
        <path
          d="M26 18 L34 14 H50 L56 18 L54 30 H28 Z"
          fill={Helm}
          stroke={L}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M34 14 L36 18 H50 L48 14 Z" fill={Uni} stroke={L} strokeWidth="0.85" strokeLinejoin="round" />
        {/* 연막탄 발사기 */}
        <circle cx="30" cy="22" r="1.3" fill={Gun} stroke={L} strokeWidth="0.6" />
        <circle cx="33.2" cy="21.2" r="1.3" fill={Gun} stroke={L} strokeWidth="0.6" />
        <circle cx="36.4" cy="20.6" r="1.3" fill={Gun} stroke={L} strokeWidth="0.6" />
        {/* 포탑 공구상자·후면 */}
        <rect x="50" y="20" width="6" height="8" rx="0.8" fill={VestD} stroke={L} strokeWidth="0.85" />
        {/* 해치 + 승무원 */}
        <ellipse cx="42" cy="16" rx="4.2" ry="2.2" fill={Gun} stroke={L} strokeWidth="0.85" />
        <CamoHelm cx={42} cy={12} r={4.4} />
        {/* 궤도 + 로드휠 6 */}
        <path d="M15 48 H57 L55 54 H17 Z" fill={Gun} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
        {[18, 25, 32, 39, 46, 53].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="51" r="3.1" fill={VestD} stroke={L} strokeWidth="0.9" />
            <circle cx={cx} cy="51" r="1.1" fill={Boot} />
          </g>
        ))}
      </g>
    ),
  },
  {
    // 박격포: 무릎 꿇고 포탄을 구경으로 넣는 장전
    id: 'mortar',
    label: '박격포',
    art: (
      <g className="s-root">
        <path d="M12 36h4.5v14H11z" fill={UniD} stroke={L} strokeWidth="1" />
        <path d="M19.5 40h4.5v10H18z" fill={Uni} stroke={L} strokeWidth="1" />
        <BootMark x={10} y={50} />
        <BootMark x={18} y={50} />
        <path d="M12.5 20h13l1 15.5H12z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={13.5} y={21.5} w={11} h={8.5} />
        <path d="M27 50L49 14l3.1 2.1L30 52z" fill={Gun} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M25 50h17l-3 5.5h-3.2l1.6-3.2h-6l1.6 3.2H29z" fill={VestD} stroke={L} strokeWidth="0.95" />
        <g className="s-load">
          <ellipse cx="48" cy="11" rx="3.6" ry="4.8" fill={Shell} stroke={L} strokeWidth="1.1" />
          <path d="M30 22l9.5-7.5 1.5 2.1-9.5 7.6z" fill={Skin} stroke={L} strokeWidth="0.95" />
        </g>
        <CamoHelm cx={20} cy={14} r={5.8} side />
      </g>
    ),
  },
  {
    // 완전군장: 배낭·안테나, 보행 보폭, 소총 슬링
    id: 'march',
    label: '완전군장',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M21 35l-6.5 16 3.8 2 6.5-15z" fill={UniD} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
          <BootMark x={12} y={52} />
        </g>
        <g className="s-leg-r">
          <path d="M30 34.5l9 15.5 3.6-2.1-8.2-16z" fill={Uni} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
          <BootMark x={36} y={50} />
        </g>
        <path d="M20.5 16.5h13l1.7 18H19.5z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={21} y={18} w={11.5} h={9} />
        <path d="M33.5 17.5h11v13.5h-11z" fill={Vest} stroke={L} strokeWidth="1.15" />
        <path d="M39 5.5h1.5v12.5H39z" fill={Gun} stroke={L} strokeWidth="0.85" />
        <g className="s-arm-l">
          <Rifle x={17} y={24} len={13} tip={-1} />
        </g>
        <CamoHelm cx={27.5} cy={10} r={6.3} side />
      </g>
    ),
  },
  {
    // 경계: 쌍안경을 눈에 대고 관측
    id: 'watch',
    label: '경계',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M19 35.5h5v16.5H17.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={16} y={52} />
        </g>
        <g className="s-leg-r">
          <path d="M27.5 35.5h5v16.5H26z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={26} y={52} />
        </g>
        <path d="M18 16.5h13.5l1.6 18.5H17z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={18.5} y={18} w={12} h={9} />
        <path d="M32 18.5h16.5v3H32z" fill={Gun} stroke={L} strokeWidth="1.05" />
        <circle cx="50.5" cy="20" r="3.4" fill={Vest} stroke={L} strokeWidth="1.1" />
        <circle cx="50.5" cy="20" r="1.2" fill={L} />
        <CamoHelm cx={25} cy={10} r={6.3} side />
      </g>
    ),
  },
  {
    // 무전: 핸드셋 입가, 배낭 무전기·긴 안테나
    id: 'radio',
    label: '무전기',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M22.5 36h5v16.5H21z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={20} y={52.5} />
        </g>
        <g className="s-leg-r">
          <path d="M31.5 36h5v16.5H30z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={30} y={52.5} />
        </g>
        <path d="M21 16.5h13.5l1.7 19H20z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={21.5} y={18.5} w={12} h={10} />
        <path d="M34 17h10.5v12.5H34z" fill={Vest} stroke={L} strokeWidth="1.1" />
        <path d="M39 5h1.5v12.5H39z" fill={Gun} stroke={L} strokeWidth="0.8" />
        <rect x="35.5" y="22" width="8.5" height="10.5" rx="1.1" fill={Gun} stroke={L} strokeWidth="1.05" />
        <path d="M33.5 20l4.2 3.8" fill="none" stroke={Skin} strokeWidth="2.3" strokeLinecap="round" />
        <CamoHelm cx={28} cy={10} r={6.4} side />
      </g>
    ),
  },
  {
    // 차렷: 발 모음, 양팔 몸 옆 직선
    id: 'attention',
    label: '차렷',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M26 36h5v17H24.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={23.5} y={53} />
        </g>
        <g className="s-leg-r">
          <path d="M34.5 36h5v17H33z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={33} y={53} />
        </g>
        <path d="M24.5 16.5h15l1.5 19H23.5z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={25.5} y={18.5} w={13} h={10} />
        <path d="M24 21.5h3v12.5h-3z" fill={Uni} stroke={L} strokeWidth="0.95" />
        <path d="M37 21.5h3v12.5h-3z" fill={Uni} stroke={L} strokeWidth="0.95" />
        <CamoHelm cx={32} cy={10} r={6.6} />
      </g>
    ),
  },
  {
    // 방독면: 쌍안 렌즈·필터 캐니스터
    id: 'gasmask',
    label: '방독면',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M24.5 37h5.2v15.5H23z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={22} y={52.5} />
        </g>
        <g className="s-leg-r">
          <path d="M35.5 37h5.2v15.5H34z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={34} y={52.5} />
        </g>
        <path d="M22.5 20h19l1.7 16.5H21z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={23.5} y={22} w={17} h={10} />
        <ellipse cx="32" cy="13" rx="8" ry="7.4" fill={VestD} stroke={L} strokeWidth="1.3" />
        <ellipse cx="28.5" cy="12" rx="2.2" ry="1.55" fill={Blotch} stroke={L} strokeWidth="0.65" />
        <ellipse cx="35.5" cy="12" rx="2.2" ry="1.55" fill={Blotch} stroke={L} strokeWidth="0.65" />
        <path d="M32 15.5v4.2" stroke={Gun} strokeWidth="1.55" strokeLinecap="round" />
        <ellipse cx="32" cy="21" rx="2.4" ry="1.6" fill={Gun} stroke={L} strokeWidth="0.8" />
      </g>
    ),
  },
  {
    // 수류탄: 투척 팔 뒤로, 반대팔 균형, 넓은 스탠스
    id: 'grenade',
    label: '수류탄',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M18 36h5v16H16.5z" fill={UniD} stroke={L} strokeWidth="1.05" />
          <BootMark x={15} y={52} />
        </g>
        <g className="s-leg-r">
          <path d="M28 36h5v16H26.5z" fill={Uni} stroke={L} strokeWidth="1.05" />
          <BootMark x={26.5} y={52} />
        </g>
        <path d="M18 16.5h13.5l1.6 18.5H17z" fill={Uni} stroke={L} strokeWidth="1.2" strokeLinejoin="round" />
        <VestFront x={18.5} y={18} w={12} h={9} />
        <path d="M18 22l-9 7 2.8 2.8 8.5-6.5z" fill={Uni} stroke={L} strokeWidth="0.95" />
        <g className="s-arm-r">
          <path d="M31 18l14.5-10 2.2 3.4-14.5 10z" fill={Skin} stroke={L} strokeWidth="1.05" strokeLinejoin="round" />
          <ellipse cx="48.5" cy="6.5" rx="3.8" ry="4.8" fill={UniD} stroke={L} strokeWidth="1.1" />
          <path d="M48.5 2v2.8" stroke={L} strokeWidth="1.15" strokeLinecap="round" />
        </g>
        <CamoHelm cx={25} cy={10} r={6.2} side />
      </g>
    ),
  },
  {
    // 엄폐: 모래주머니 뒤 무릎 꿇고 총구만 노출
    id: 'cover',
    label: '엄폐',
    art: (
      <g className="s-root">
        <path d="M2 40h28v14H2z" fill={Helm} stroke={L} strokeWidth="1.2" />
        <path d="M4 43h10M4 47h14M4 51h8" stroke={Blotch2} strokeWidth="1" opacity=".45" />
        <path d="M36 43h4.5v10H34.5z" fill={UniD} stroke={L} strokeWidth="0.95" />
        <path d="M44 43h4.5v10H42.5z" fill={Uni} stroke={L} strokeWidth="0.95" />
        <BootMark x={33.5} y={53} />
        <BootMark x={42.5} y={53} />
        <path d="M35 29h13.5l1 13H34.5z" fill={Uni} stroke={L} strokeWidth="1.15" strokeLinejoin="round" />
        <VestFront x={36} y={30} w={11} h={7.5} />
        <Rifle x={47} y={33} len={12} tip={1} />
        <CamoHelm cx={42} cy={24} r={5.6} side />
      </g>
    ),
  },
  {
    // 의무: 무릎 꿇고 부상자 처치, 적십자
    id: 'medic',
    label: '의무',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M13.5 34h4.5v17H12z" fill={UniD} stroke={L} strokeWidth="1" />
          <BootMark x={11} y={51} />
        </g>
        <g className="s-leg-r">
          <path d="M20.5 34h4.5v17H19z" fill={Uni} stroke={L} strokeWidth="1" />
          <BootMark x={19} y={51} />
        </g>
        <path d="M12 17.5h13l1.2 16H11.5z" fill={Uni} stroke={L} strokeWidth="1.15" strokeLinejoin="round" />
        <VestFront x={13} y={19} w={11} h={8} />
        <rect x="12" y="22" width="5" height="4" rx="0.6" fill="#f5f5f5" stroke={L} strokeWidth="0.7" />
        <path d="M14.5 23v2M13.5 24h2" stroke={Red} strokeWidth="1.2" strokeLinecap="round" />
        <g className="s-arm-r">
          <path d="M25 28h8" fill="none" stroke={Skin} strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <CamoHelm cx={18.5} cy={12} r={5.6} />
        <path d="M30 30h22l1 8.5H31z" fill={Uni} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
        <CamoHelm cx={46} cy={27} r={4.8} side />
        <path d="M42 16.5h8M46 12.5v8" fill="none" stroke={Red} strokeWidth="2" strokeLinecap="round" />
      </g>
    ),
  },
  {
    // 열중쉬어: 발 벌림, 양손 등 뒤로
    id: 'at-ease',
    label: '열중쉬어',
    art: (
      <g className="s-root">
        <g className="s-leg-l">
          <path d="M23.5 35.5l-9 16.5 4 2 8-15.5z" fill={UniD} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
          <BootMark x={12} y={53} />
        </g>
        <g className="s-leg-r">
          <path d="M38.5 35.5l9 16.5 4-2-8-15.5z" fill={Uni} stroke={L} strokeWidth="1.1" strokeLinejoin="round" />
          <BootMark x={44} y={53} />
        </g>
        <path d="M24.5 16.5h15l1.8 18.5H23.2z" fill={Uni} stroke={L} strokeWidth="1.25" strokeLinejoin="round" />
        <VestFront x={25.5} y={18.5} w={13} h={10} />
        <path d="M24 24l-3 8h3.5z M40 24l3 8H39.5z" fill={Uni} stroke={L} strokeWidth="0.9" />
        <path d="M28 30h8" fill="none" stroke={Skin} strokeWidth="2" strokeLinecap="round" opacity=".85" />
        <CamoHelm cx={32} cy={10} r={6.6} />
      </g>
    ),
  },
]

const SQUAD_MAX = TRAINING_POSES.length

/** 참여 일수 10일마다 1명 — 해금 전은 희미하게 */
export function TrainingSquad({ days }) {
  const count = Math.min(SQUAD_MAX, Math.floor(Math.max(0, days) / 10))
  return (
    <div aria-label={`${days}일 참여 시 훈련 인원 ${count}명 시각화`}>
      <div className="grid min-h-[3rem] w-full grid-cols-[repeat(18,minmax(0,1fr))] items-end gap-px bg-transparent">
        {TRAINING_POSES.map((pose, i) => {
          const on = i < count
          return (
            <div
              key={pose.id}
              title={pose.label}
              className={`min-w-0 origin-bottom transition-opacity duration-300 ease-out ${
                on ? 'opacity-100' : 'opacity-[0.28]'
              }`}
            >
              <svg viewBox="0 0 64 64" className="block h-auto w-full" aria-hidden="true">
                {pose.art}
              </svg>
            </div>
          )
        })}
      </div>
    </div>
  )
}
