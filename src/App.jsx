import { useCallback, useEffect, useRef, useState } from 'react'
import { AppFrame } from './components/Layout.jsx'
import Landing from './pages/Landing.jsx'
import Quiz from './pages/Quiz.jsx'
import Analyzing from './pages/Analyzing.jsx'
import Result from './pages/Result.jsx'
import Simulator from './pages/Simulator.jsx'
import Training from './pages/Training.jsx'
import RegulationQA from './pages/RegulationQA.jsx'
import QACheck from './pages/QACheck.jsx'
import Suggest from './pages/Suggest.jsx'
import { navigate, useHashRoute } from './lib/router.js'
import { isComplete } from './lib/recommend.js'
import { questions } from './data/content.js'

// 답변은 새로고침 대비 sessionStorage에만 임시 보관 (서버 전송 없음, 탭 닫으면 삭제)
const KEY = 'hb-answers-v3' // 혜택 전용 Q2·표 (훈령 근거)
const loadAnswers = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

export default function App() {
  const { path, query } = useHashRoute()
  const [answers, setAnswers] = useState(loadAnswers)
  const dirRef = useRef('forward')

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(answers))
    } catch {
      /* 저장 불가 환경이면 무시 */
    }
  }, [answers])

  const setAnswer = useCallback((id, value) => {
    setAnswers((a) => {
      if (id === 'life') return { life: value }
      if (id === 'interest') return { life: a.life, interest: value }
      return { ...a, [id]: value }
    })
  }, [])
  const restart = () => {
    dirRef.current = 'forward'
    setAnswers({})
    navigate('/quiz/1')
  }
  const goSimulator = (pid) => navigate(`/simulator?p=${pid}`)
  const finishAnalyzing = useCallback(() => navigate('/result', { replace: true }), [])

  // 결과 페이지에 답변 없이 들어오면 첫 질문으로
  const needsQuiz = path === '/result' && !isComplete(answers)
  useEffect(() => {
    if (needsQuiz) navigate('/quiz/1', { replace: true })
  }, [needsQuiz])

  let page
  const quizMatch = path.match(/^\/quiz\/(\d)$/)
  if (quizMatch) {
    const step = Math.min(questions.length, Math.max(1, Number(quizMatch[1])))
    page = (
      <Quiz
        step={step}
        answers={answers}
        direction={dirRef.current}
        onAnswer={setAnswer}
        onBack={() => {
          dirRef.current = 'back'
          navigate(step > 1 ? `/quiz/${step - 1}` : '/')
        }}
        onNext={() => {
          dirRef.current = 'forward'
          navigate(step < questions.length ? `/quiz/${step + 1}` : '/analyzing')
        }}
      />
    )
  } else {
    if (path === '/analyzing') {
      page = <Analyzing onDone={finishAnalyzing} />
    } else if (path === '/result' && !needsQuiz) {
      page = (
        <Result
          answers={answers}
          onBack={() => {
            dirRef.current = 'back'
            navigate(`/quiz/${questions.length}`)
          }}
          onRestart={restart}
          onSimulator={goSimulator}
          onTraining={() => navigate('/training')}
        />
      )
    } else if (path === '/simulator') {
      const done = isComplete(answers)
      page = (
        <Simulator
          key={query.get('p')}
          initialProgram={query.get('p') ?? 'long'}
          hasResult={done}
          onBack={() => (window.history.length > 1 ? window.history.back() : navigate('/'))}
          onHome={() => navigate(done ? '/result' : '/quiz/1')}
        />
      )
    } else if (path === '/training') {
      page = (
        <Training
          onBack={() => (window.history.length > 1 ? window.history.back() : navigate('/'))}
          onStart={() => navigate('/quiz/1')}
          onQA={() => navigate('/qa')}
        />
      )
    } else if (path === '/suggest') {
      page = (
        <Suggest
          key={query.get('q') || ''}
          initialCategory={query.get('c') || ''}
          initialText={query.get('q') ? `훈령 AI에 이런 질문을 했는데 답을 찾지 못했어요: "${query.get('q')}"` : ''}
          onBack={() => (window.history.length > 1 ? window.history.back() : navigate('/'))}
          onHome={() => navigate('/')}
        />
      )
    } else if (path === '/qa-check') {
      // 개발·리허설용 정답 점검 (메뉴에 없음)
      page = <QACheck onBack={() => navigate('/qa')} />
    } else if (path === '/qa') {
      page = (
        <RegulationQA
          key={query.get('q') || ''}
          initialQuestion={query.get('q') || ''}
          onBack={() => (window.history.length > 1 ? window.history.back() : navigate('/'))}
        />
      )
    } else {
      page = (
        <Landing
          onStart={() => navigate('/quiz/1')}
          onSimulator={() => goSimulator('long')}
          onTraining={() => navigate('/training')}
          onQA={() => navigate('/qa')}
        />
      )
    }
  }

  return (
    <AppFrame path={path}>
      <div key={quizMatch ? 'quiz' : path} className="animate-page-in flex flex-1 flex-col">
        {page}
      </div>
    </AppFrame>
  )
}
