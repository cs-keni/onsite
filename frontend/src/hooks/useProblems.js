import { useState, useEffect } from 'react'
import { api } from '../services/api'

export function useProblems(filters = {}) {
  const [problems, setProblems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api.problems
      .list(filters)
      .then((data) => {
        if (!cancelled) setProblems(data)
      })
      .catch((e) => {
        if (!cancelled) setError(e)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [filters.type, filters.difficulty])

  return { problems, loading, error }
}
