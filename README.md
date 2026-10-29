# 예비군 길잡이

> 훈련 준비물부터 상비예비군 혜택, 훈령 궁금증까지 — **로그인 ✕ · 개인정보 ✕**

2026 「예비전력분야 혁신 아이디어」 공모전 **혁신 서비스 개발** 분야 출품용 시연 프로토타입입니다.

> ⚠️ 국방부 공식 서비스가 아닙니다. 금액·조건은 시연용 가정값이며 지원 자격을 판정하지 않습니다.

---

## 1. 빠르게 시작하기 (Windows)

**준비물:** [Git](https://git-scm.com/download/win). Node.js는 없어도 `1_처음_설치.bat`이 자동으로 설치를 시도합니다 (실패 시 [nodejs.org](https://nodejs.org) LTS).

```bash
git clone <저장소 주소>
cd <폴더 이름>
```

그다음 탐색기에서 더블클릭:

| 순서 | 파일 | 언제 | 하는 일 |
|:---:|------|------|---------|
| 1 | **`1_처음_설치.bat`** | 처음 한 번 (인터넷 필요) | Node 확인·자동설치 → 웹 패키지 → 빌드 → **Kanana 설치 y/n** (Y면 약 4.9GB, 10~40분) |
| 2 | **`2_시연_시작.bat`** | 실행할 때마다 | **LLM 실행 y/n** → 빌드 → 브라우저 (http://localhost:4173). **창을 닫으면 AI·웹 함께 종료** |

- AI 모델·엔진은 **저장소에 없고**, 설치 시 `ai/` 폴더 안에만 받습니다. (PC 전역 설치 없음)
- AI 없이도 사이트는 동작하고, 훈령 상담은 **검색 모드**입니다. 상단 「검색 모드」를 누르면 이 PC에서 Kanana를 켜거나, 없으면 다운로드할 수 있습니다. 「AI 연결됨」을 누르면 끕니다. *(로컬 Vite 시연 전용)*
- GPU가 없으면 자동으로 CPU 모드로 동작합니다 (느릴 수 있음).
- 같은 와이파이의 휴대폰은 실행 창에 뜨는 `Network:` 주소로 접속하면 됩니다. (휴대폰에서는 AI on/off 불가, 상담·검색만)

### 개발용 명령

| 명령 | 설명 |
|------|------|
| `npm run dev` | 개발 서버 (http://localhost:5173, 저장하면 바로 반영) |
| `npm run build` / `npm run preview` | 빌드 / 빌드 결과 미리보기 (4173) |
| `npm run ai:start` / `npm run ai:stop` / `npm run ai:setup` | 로컬 AI 켜기 / 끄기 / 설치(다운로드) |
| `npm run regs` | 훈령 HWP → 검색 데이터 다시 만들기 (Python 3 필요) |

---

## 2. 주요 기능

| 경로 | 화면 | 내용 |
|------|------|------|
| `#/` | 메인 | 로그인·개인정보 ✕ 강조, 훈련 준비물 → 상비예비군 혜택 → 훈령 AI 바로가기 |
| `#/quiz/1~3` | 혜택 찾기 | 질문 3개, 선택 즉시 다음으로 |
| `#/result` | 맞춤 결과 | 유형별 헤드라인, 혜택 카드 뒤집기, 친구에게 QR 공유 |
| `#/simulator` | 보상 계산기 | 활동 일수별 예상 보상, 체감 환산 |
| `#/training` | 훈련 가이드 | 연차별 훈련, 준비물 체크리스트, 당일 팁, 로그인 필요 서비스(연동 예정 버튼) |
| `#/qa` | 훈령 AI 상담 | 자주 묻는 질문 26종은 훈령 원문 기반 확정 답변(AI가 그 안에서만 질문에 맞게 정리), 그 밖은 훈령 검색 → 국산 로컬 AI 답변 + 근거 조항 (범위 밖·개인정보 질문 차단) |
| `#/suggest` | 개선 건의 | 로그인·개인정보 없이 분류 + 내용 작성 (시연용, 전송·저장 안 함) |
| 헤더 🔍 / Ctrl+K | 사이트 검색 | 메뉴·준비물·혜택·FAQ·훈령을 한 번에 검색 |
| 첫 접속 | 드론 현수막 | 드론 2대가 태극기 현수막을 들고 지나감 (탭당 1회, 누르면 건너뜀) |
| `#/qa-check` | 정답 점검 (개발용) | 훈령 AI 정답 문항 63개 자동 점검 — 메뉴에 없음 |

## 3. 기술 스택

| 구분 | 사용 기술 |
|------|-----------|
| 웹 | React 19 · Vite 6 · Tailwind CSS v4 · lucide-react |
| 훈령 검색 | 자체 구현 BM25 + 일상표현 사전 (`src/lib/search.js`) |
| 로컬 AI | 카카오 **Kanana 1.5 8B Instruct** (Apache 2.0) + Ollama |
| 훈령 변환 | Python 표준 라이브러리만 사용 (HWP/HWPX/HWPML) |
| 실행 | Windows 배치파일 + PowerShell |

서버·DB·로그인이 없어 **개인정보가 저장될 곳 자체가 없습니다.**

---

## 4. 폴더 구조

```
📁 (프로젝트)
├─ 1_처음_설치.bat · 2_시연_시작.bat     ← 더블클릭 실행 파일
├─ README.md                              ← 지금 이 문서
├─ docs/                                  ← 자세한 설명서
│   ├─ 협업-가이드.md                     · Git 작업 규칙, 커밋하면 안 되는 것
│   ├─ 훈령-AI.md                         · 훈령 상담 동작 방식, 모델 교체, 시연 안정화
│   ├─ 디자인.md                          · 색상·레이아웃 규칙, 이전 디자인 복원
│   └─ 마케팅-기법.md                     · 화면별 적용한 홍보 기법
│
├─ src/                                   ← 웹 앱 소스
│   ├─ pages/          화면 (Landing, Quiz, Result, Simulator, Training, RegulationQA …)
│   ├─ components/     공통 틀(Layout: 헤더·로고·버튼), 아이콘, 효과
│   ├─ lib/            동작 로직 (추천 규칙, 훈령 검색, AI 연동, 라우터)
│   ├─ data/           ★ 문구·금액·설정 — 내용 수정은 대부분 여기서
│   └─ index.css       색상 팔레트(국방색)·애니메이션
│
├─ ai/                                    ← 로컬 AI 설정·실행 스크립트
│   ├─ config.ps1      버전·모델 주소·포트(11435)
│   ├─ Modelfile       모델 대화 형식
│   └─ (runtime/ gguf/ store/ ← 설치 시 생성, Git 제외)
│
├─ data-src/훈령/                         ← 훈령 원본 HWP (본문·별표·별지)
├─ scripts/                               ← 설치·시연 스크립트, 훈령 변환기
└─ public/                                ← 파비콘
```

### 어디를 고치면 되나요?

| 바꾸고 싶은 것 | 파일 |
|----------------|------|
| 보상 금액·일수 | `src/data/rewards.json` (모든 화면에 자동 반영) |
| 문구·질문·FAQ·서비스 이름 | `src/data/content.js` |
| 훈련 준비물·팁 | `src/data/training.js` |
| 혜택 추천 규칙 | `src/lib/recommend.js` |
| 일상 표현 → 훈령 용어 사전 | `src/lib/search.js` 의 `SYNONYMS` |
| AI 답변 말투·규칙 | `src/lib/llm.js` 의 `SYSTEM` |
| 색상 | `src/index.css` 의 `@theme` |
| 로고 | `src/components/Layout.jsx` 의 `Emblem` + `public/favicon.svg` |
| 하단 관련 사이트 링크 · 개선 건의 분류 | `src/data/content.js` 의 `relatedSites`, `suggestCategories` |
| 사이트 검색에 새 항목 추가 | `src/lib/siteSearch.js` 의 `SOURCES` |
| 훈령 AI 질문 차단 규칙 | `src/lib/guard.js` (범위 밖·역할 변경 시도·개인정보·보안·위험 질문) |
| 첫 화면 드론 현수막 | `src/components/DroneBanner.jsx` |
| 준비물·보상 계산기 그림 | `src/components/Illustrations.jsx` (직접 그린 SVG, 준비물 id별) |
| 정해진 답(연차별 훈련 등) 추가 | `src/lib/facts.js` — AI 없이 훈령 표대로 답함 |
| 훈령 AI 정답 점검 문항 | `src/data/qaGolden.js` → 주소창 `#/qa-check` 에서 실행 |

---

## 5. 원칙

- 실제 국방부 시스템과 연동하지 않습니다.
- 개인정보·건강정보·주민등록번호를 수집하지 않습니다.
- 결과는 관심사 기반 정보 안내이며, 지원 자격 판정·선발 보장이 아닙니다.
- 훈령 AI 답변은 참고용이며, 최종 기준은 소집 통지서와 공식 안내입니다.
