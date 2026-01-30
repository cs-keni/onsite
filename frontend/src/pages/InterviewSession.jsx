import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../services/api'
import { useTimer } from '../hooks/useTimer'
import styles from '../styles/InterviewSession.module.css'

const SAVE_DEBOUNCE_MS = 1500

export default function InterviewSession() {
  const { sessionId } = useParams()
  const [session, setSession] = useState(null)
  const [problem, setProblem] = useState(null)
  const [attempt, setAttempt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [draft, setDraft] = useState({
    approach: '',
    solution: '',
    complexity_analysis: '',
    edge_cases: '',
  })
  const [saving, setSaving] = useState(false)

  const timeLimitSeconds = session?.time_limit_minutes
    ? session.time_limit_minutes * 60
    : 45 * 60
  const { formatted: timeRemaining, isExpired } = useTimer(
    timeLimitSeconds,
    !!session
  )

  const loadSession = useCallback(() => {
    api.interviews
      .getSession(sessionId)
      .then(setSession)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [sessionId])

  useEffect(() => {
    loadSession()
  }, [loadSession])

  useEffect(() => {
    if (!session) return
    api.interviews.getOrCreateAttempt(sessionId).then((a) => {
      setAttempt(a)
      setDraft({
        approach: a.approach ?? '',
        solution: a.solution ?? '',
        complexity_analysis: a.complexity_analysis ?? '',
        edge_cases: a.edge_cases ?? '',
      })
    })
  }, [session, sessionId])

  useEffect(() => {
    if (!session?.problem_id) return
    api.problems.get(session.problem_id).then(setProblem)
  }, [session?.problem_id])

  const saveAttempt = useCallback(
    (updates) => {
      setSaving(true)
      api.interviews
        .updateAttempt(sessionId, updates)
        .then(setAttempt)
        .finally(() => setSaving(false))
    },
    [sessionId]
  )

  useEffect(() => {
    if (!attempt || saving) return
    const t = setTimeout(() => {
      saveAttempt(draft)
    }, SAVE_DEBOUNCE_MS)
    return () => clearTimeout(t)
  }, [draft.approach, draft.solution, draft.complexity_analysis, draft.edge_cases])

  const handleChange = (field) => (e) => {
    setDraft((prev) => ({ ...prev, [field]: e.target.value }))
  }

  if (loading) return <div className={styles.state}>Loading session…</div>
  if (error) return <div className={styles.error}>Error: {error.message}</div>
  if (!session) return null

  return (
    <div className={styles.wrapper}>
      <div className={styles.topBar}>
        <Link to={`/problems/${session.problem_id}`} className={styles.back}>
          ← Problem
        </Link>
        <div className={styles.timerWrapper}>
          <span className={styles.timerLabel}>Time</span>
          <span className={isExpired ? styles.timerExpired : styles.timer}>
            {timeRemaining}
          </span>
        </div>
        {saving && <span className={styles.saving}>Saving…</span>}
      </div>

      {problem && (
        <div className={styles.prompt}>
          <h1>{problem.title}</h1>
          <div className={styles.promptBody}>
            {problem.description && (
              <section>
                <h3>Description</h3>
                <div className={styles.content}>{problem.description}</div>
              </section>
            )}
            {problem.requirements && (
              <section>
                <h3>Requirements</h3>
                <div className={styles.content}>{problem.requirements}</div>
              </section>
            )}
          </div>
        </div>
      )}

      <div className={styles.answers}>
        <section className={styles.field}>
          <label>Approach</label>
          <textarea
            value={draft.approach}
            onChange={handleChange('approach')}
            placeholder="Clarifying questions, high-level plan, then steps…"
            rows={4}
            disabled={isExpired}
          />
        </section>
        <section className={styles.field}>
          <label>Solution</label>
          <textarea
            value={draft.solution}
            onChange={handleChange('solution')}
            placeholder="Code or pseudocode, key data structures…"
            rows={10}
            disabled={isExpired}
          />
        </section>
        <section className={styles.field}>
          <label>Complexity</label>
          <textarea
            value={draft.complexity_analysis}
            onChange={handleChange('complexity_analysis')}
            placeholder="Time and space complexity, Big-O…"
            rows={3}
            disabled={isExpired}
          />
        </section>
        <section className={styles.field}>
          <label>Edge cases / follow-ups</label>
          <textarea
            value={draft.edge_cases}
            onChange={handleChange('edge_cases')}
            placeholder="Empty input, duplicates, overflow, etc."
            rows={3}
            disabled={isExpired}
          />
        </section>
      </div>

      {isExpired && (
        <div className={styles.expiredBanner}>
          Time’s up. Your responses have been saved. Review and refine offline.
        </div>
      )}
    </div>
  )
}
