import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import styles from '../styles/ProblemDetail.module.css'

export default function ProblemDetail() {
  const { problemId } = useParams()
  const navigate = useNavigate()
  const [problem, setProblem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [starting, setStarting] = useState(false)

  useEffect(() => {
    api.problems
      .get(problemId)
      .then(setProblem)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [problemId])

  const startInterview = () => {
    setStarting(true)
    api.interviews
      .startSession(Number(problemId), problem?.expected_minutes ?? null)
      .then((session) => {
        navigate(`/interview/${session.id}`)
      })
      .catch((e) => {
        setError(e)
        setStarting(false)
      })
  }

  if (loading) return <div className={styles.state}>Loading…</div>
  if (error) return <div className={styles.error}>Error: {error.message}</div>
  if (!problem) return null

  const isAlgorithm = problem.type === 'algorithm'

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <h1>{problem.title}</h1>
        <div className={styles.meta}>
          {problem.difficulty && (
            <span className={`${styles.badge} ${styles[problem.difficulty.toLowerCase()]}`}>
              {problem.difficulty}
            </span>
          )}
          {problem.pattern && <span>{problem.pattern}</span>}
          {problem.expected_minutes && (
            <span>~{problem.expected_minutes} min</span>
          )}
        </div>
      </div>

      {isAlgorithm ? (
        <>
          {problem.description && (
            <section className={styles.section}>
              <h2>Description</h2>
              <div className={styles.content}>{problem.description}</div>
            </section>
          )}
          {problem.examples && (
            <section className={styles.section}>
              <h2>Examples</h2>
              <pre className={styles.pre}>{problem.examples}</pre>
            </section>
          )}
          {problem.constraints && (
            <section className={styles.section}>
              <h2>Constraints</h2>
              <div className={styles.content}>{problem.constraints}</div>
            </section>
          )}
        </>
      ) : (
        <>
          {problem.requirements && (
            <section className={styles.section}>
              <h2>Requirements</h2>
              <div className={styles.content}>{problem.requirements}</div>
            </section>
          )}
          {problem.scope_constraints && (
            <section className={styles.section}>
              <h2>Scope (e.g. junior / new-grad)</h2>
              <div className={styles.content}>{problem.scope_constraints}</div>
            </section>
          )}
        </>
      )}

      <div className={styles.actions}>
        <button
          className={styles.primaryButton}
          onClick={startInterview}
          disabled={starting}
        >
          {starting ? 'Starting…' : 'Start timed interview'}
        </button>
      </div>
    </div>
  )
}
