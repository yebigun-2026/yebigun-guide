// 태극기 (국기법 시행령 규격 비율): 가로:세로 = 3:2, 태극 지름 = 세로의 1/2,
// 괘 길이 = 지름의 1/2, 괘 너비 = 지름의 1/12, 괘 간격·끊김 = 지름의 1/24, 태극과 괘 사이 = 지름의 1/4
// 좌표: 세로 48 기준 (가로 72), 가운데가 (0,0)
const RED = '#CD2E3A'
const BLUE = '#0047A0'
const ANGLE = (Math.atan2(2, 3) * 180) / Math.PI // 대각선 각도 ≈ 33.69°

// 괘 하나 (안쪽 막대부터 바깥쪽으로 3개). broken: [안, 가운데, 바깥]
function Trigram({ y, broken }) {
  const dir = y < 0 ? -1 : 1
  return broken.map((b, i) => {
    const cy = dir * (19 + i * 3) // 막대 중심: 19, 22, 25
    return b ? (
      <g key={i}>
        <rect x={-6} y={cy - 1} width={5.5} height={2} />
        <rect x={0.5} y={cy - 1} width={5.5} height={2} />
      </g>
    ) : (
      <rect key={i} x={-6} y={cy - 1} width={12} height={2} />
    )
  })
}

export default function Taegukgi({ x = 0, y = 0, height = 48, title }) {
  const s = height / 48
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} role={title ? 'img' : undefined} aria-label={title}>
      <rect width={72} height={48} fill="#fff" />
      <g transform="translate(36 24)" fill="#000">
        {/* 건(좌상, ☰) · 곤(우하, ☷) */}
        <g transform={`rotate(${-(90 - ANGLE)})`}>
          <Trigram y={-1} broken={[0, 0, 0]} />
          <Trigram y={1} broken={[1, 1, 1]} />
          {/* 태극: 빨강 위 · 파랑 아래 */}
          <circle r={12} fill={RED} />
          <path fill={BLUE} d="M0,-12 A12,12 0 0,0 0,12 A6,6 0 0,0 0,0 A6,6 0 0,1 0,-12 Z" />
        </g>
        {/* 감(우상, ☵) · 리(좌하, ☲) */}
        <g transform={`rotate(${90 - ANGLE})`}>
          <Trigram y={-1} broken={[1, 0, 1]} />
          <Trigram y={1} broken={[0, 1, 0]} />
        </g>
      </g>
    </g>
  )
}
