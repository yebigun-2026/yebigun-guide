// 예비군 훈련 일반 안내 (로그인·개인정보 없이 제공하는 공개 정보, 시연용)
// 실제 훈련 유형·일정·금액은 개인 통지서와 예비군 홈페이지/앱 공지를 기준으로 수정하세요.

export const trainingMeta = {
  basedOn: '2026년 언론 보도·공개 자료 기준 일반 안내 (시연용)',
  updatedAt: '2026-10-26',
}

// 연차별 훈련 종류
export const trainingGroups = [
  {
    id: 'y1-4',
    label: '1~4년차',
    desc: '동원 지정 여부에 따라 훈련 형태가 달라요',
    items: [
      { name: '동원훈련 Ⅰ형', who: '동원 지정자', form: '2박 3일 · 입영(숙영)', pay: '훈련비 약 9.5만원' },
      { name: '동원훈련 Ⅱ형', who: '동원 미지정자', form: '4일 · 출퇴근', pay: '훈련비 1일 1만원 (총 4만원)' },
    ],
  },
  {
    id: 'y5-6',
    label: '5~6년차',
    desc: '거주지 지역예비군훈련장에서 받아요',
    items: [
      { name: '기본훈련', who: '지역예비군', form: '출퇴근 · 지역/과학화 훈련장', pay: '세부 기준은 통지서 확인' },
      { name: '작계훈련', who: '지역예비군', form: '출퇴근 · 작전지역 또는 유사지역', pay: '교통비 6,000원' },
    ],
  },
  {
    id: 'student',
    label: '학생예비군',
    desc: '대학 단위로 기본훈련을 받아요',
    items: [
      { name: '학생예비군 기본훈련', who: '재학 중인 예비군', form: '1일 · 학교 단위 집결', pay: '훈련비 1만원 (2026 신설)' },
    ],
  },
]

// 준비물 체크리스트
// required: true → 필수 (이것만 다 체크하면 '준비 완료'). 나머지는 선택(상황에 따라)
export const checklist = [
  { id: 'id', required: true, group: '필수', label: '신분증', desc: '없으면 입소가 안 될 수 있어요', icon: 'IdCard' },
  { id: 'uniform', required: true, group: '필수', label: '전투복', desc: '복장 미비 시 입소 제한 가능', icon: 'Shirt' },
  { id: 'boots', required: true, group: '필수', label: '전투화 · 고무링', desc: '운동화는 안 돼요 · 바지 끝 고정용 고무링도 함께', icon: 'Footprints' },
  { id: 'cap', group: '공지 확인', label: '전투모 · 요대(벨트)', desc: '훈련장·학교 공지에 따라 달라요', icon: 'ClipboardList' },
  { id: 'battery', group: '있으면 좋아요', label: '보조배터리', desc: '쉬는 시간이 생각보다 길어요', icon: 'BatteryCharging' },
  { id: 'medicine', group: '있으면 좋아요', label: '개인 상비약', desc: '복용 중인 약이 있다면', icon: 'Pill' },
  { id: 'wash', group: '2박 3일 숙영 시', label: '세면도구 · 수건', desc: '동원훈련 Ⅰ형 대상자', icon: 'Backpack', only: 'y1-4' },
  { id: 'clothes', group: '2박 3일 숙영 시', label: '속옷 · 양말 여벌', desc: '동원훈련 Ⅰ형 대상자', icon: 'Backpack', only: 'y1-4' },
]

// 훈련 당일 팁
export const tips = [
  { icon: 'Clock', title: '20~30분 일찍 도착', desc: '지각하면 입소가 안 되거나 불참 처리될 수 있어요.' },
  { icon: 'Shirt', title: '군복이 없다면 미리 대여', desc: '피복 대여는 최소 일주일 전에 확인하세요.' },
  { icon: 'Utensils', title: '점심은 훈련장에서', desc: '급식(도시락·식권 등)이 제공돼요. 2026년 급식비 기준 9천원.' },
  { icon: 'Info', title: '최종 기준은 통지서', desc: '훈련 시간·감면 여부는 본인 소집 통지서를 우선하세요.' },
]

// 로그인이 필요한 서비스 (예비군 앱/홈페이지 연동 시 제공 예정 — 지금은 버튼만)
export const loginServices = [
  { id: 'schedule', icon: 'CalendarCheck', title: '내 훈련 일정 조회', desc: '날짜 · 장소 · 입소 시간' },
  { id: 'lunch', icon: 'Utensils', title: '훈련장 점심 메뉴', desc: '당일 급식 정보' },
  { id: 'pledge', icon: 'PenLine', title: '서약서 제출', desc: '보안 · 안전 서약 전자 제출' },
  { id: 'pay', icon: 'Wallet', title: '훈련비 지급 확인', desc: '지급 내역 · 일자' },
  { id: 'bell', icon: 'Bell', title: '훈련 알림 받기', desc: '전날 · 당일 알림' },
]

// 전자 문진 (로그인 없이 작성 — 실제 서비스 연결은 추후, 지금은 버튼과 안내만)
export const eHealth = {
  title: '사전 전자 문진표',
  desc: '훈련 전 건강 상태를 휴대폰으로 미리 작성해요',
  points: ['로그인 없이 작성', '훈련 전날까지 미리', '현장 대기 시간 단축'],
  note: '실제 전자 문진 서비스와 연결할 예정이에요. 시연 버전에서는 안내만 보여드려요.',
}
