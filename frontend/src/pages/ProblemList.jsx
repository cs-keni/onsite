import { Link } from 'react-router-dom'
import { useProblems } from '../hooks/useProblems'
import styles from '../styles/ProblemList.module.css'

function DifficultyBadge({ difficulty }) {
  if (!difficulty) return null
  const c = difficulty.toLowerCase()
  const cls = c === 'easy' ? styles.easy : c === 'medium' ? styles.medium : styles.hard
  return <span className={`${styles.badge} ${cls}`}>{difficulty}</span>
}

export default function ProblemList() {
  const { problems, loading, error } = useProblems()

  if (loading) return <div className={styles.state}>Loading problems…</div>
  if (error) return <div className={styles.error}>Failed to load: {error.message}</div>

  return (
    <div className={styles.wrapper}>
      <h1>Problems</h1>
      <p className={styles.subtitle}>
        Algorithm and system design prompts. Start a timed session to simulate an onsite.
      </p>
      {problems.length === 0 ? (
        <div className={styles.empty}>
          No problems yet. Add problems via the API or seed script.
          {/* TODO: Admin / seed flow when needed */}
        </div>
      ) : (
        <ul className={styles.list}>
          {problems.map((p) => (
            <li key={p.id} className={styles.item}>
              <Link to={`/problems/${p.id}`} className={styles.link}>
                <span className={styles.title}>{p.title}</span>
                <span className={styles.meta}>
                  <DifficultyBadge difficulty={p.difficulty} />
                  {p.pattern && <span className={styles.pattern}>{p.pattern}</span>}
                  {p.expected_minutes && (
                    <span className={styles.time}>~{p.expected_minutes} min</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
