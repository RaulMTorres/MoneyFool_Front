import { useState, useEffect } from 'react'

const MAX_VISIBLE_PAGES = 5

export const getPageRange = (currentPage, totalPages) => {
  let startPage = Math.max(currentPage - Math.floor(MAX_VISIBLE_PAGES / 2), 1)
  let endPage = startPage + MAX_VISIBLE_PAGES - 1

  if (endPage > totalPages) {
    endPage = totalPages
    startPage = Math.max(endPage - MAX_VISIBLE_PAGES + 1, 1)
  }

  const pageNumbers = []
  for (let i = startPage; i <= endPage; i++) pageNumbers.push(i)

  return { pageNumbers, startPage, endPage }
}

/**
 * Hook de paginación genérico.
 * @param {Object} params
 * @param {Function} params.fetchFn
 * @param {Array} params.deps
 * @param {number} [params.initialPage=1]
 */
export const usePagination = ({ fetchFn, deps = [], initialPage = 1 }) => {
  const [currentPage, setCurrentPage] = useState(initialPage)
  const [data, setData] = useState([])
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setCurrentPage(1)
  }, deps)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const result = await fetchFn(currentPage)
        if (!cancelled) {
          setData(result?.content || [])
          setTotalPages(result?.totalPages || 0)
          setTotalElements(result?.totalElements || 0)
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Error al cargar los datos')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [currentPage, ...deps])

  return {
    data,
    totalPages,
    totalElements,
    currentPage,
    setCurrentPage,
    loading,
    error,
    setError,
    refetch: () => {
      setCurrentPage((p) => p)
    },
  }
}
