// src/context/CatalogProvider.jsx
import { useEffect, useState } from 'react'
import { Alert } from 'react-native'
import * as api from '../api.js'
import { CatalogContext } from './CatalogContext.js'

function CatalogProvider({ children }) {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    let ignore = false
    setHasMore(true)
    api.fetchProductsPage(1)
      .then((data) => {
        if (!ignore) {
          setProducts(data.results)
          setPage(1)
          setHasMore(data.next !== null)
          setStatus('ready')
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message)
          setStatus('error')
        }
      })
    return () => { ignore = true }
  }, [attempt])

  function retry() {
    setStatus('loading')
    setAttempt((prev) => prev + 1)
  }

  async function refresh() {
    setRefreshing(true)
    try {
      const data = await api.fetchProductsPage(1)
      setProducts(data.results)
      setPage(1)
      setHasMore(data.next !== null)
    } catch (err) {
      Alert.alert('Не удалось обновить каталог', err.message)
    } finally {
      setRefreshing(false)
    }
  }

  async function loadMore() {
    if (loadingMore || !hasMore || status !== 'ready') return
    setLoadingMore(true)
    try {
      const nextPage = page + 1
      const data = await api.fetchProductsPage(nextPage)
      setProducts((prev) => [...prev, ...data.results])
      setPage(nextPage)
      setHasMore(data.next !== null)
    } catch (err) {
      Alert.alert('Не удалось загрузить следующую страницу', err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  const value = {
    products,
    status,
    error,
    refreshing,
    loadingMore,
    hasMore,
    retry,
    refresh,
    loadMore,
  }
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export default CatalogProvider