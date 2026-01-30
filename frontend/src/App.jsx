import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProblemList from './pages/ProblemList'
import ProblemDetail from './pages/ProblemDetail'
import InterviewSession from './pages/InterviewSession'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<ProblemList />} />
          <Route path="problems/:problemId" element={<ProblemDetail />} />
          <Route path="interview/:sessionId" element={<InterviewSession />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
