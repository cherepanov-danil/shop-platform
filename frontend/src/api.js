import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from './utils/tokenStorage.js'

const API_URL = import.meta.env.VITE_API_URL ?? ''
const UNAVAILABLE = 'Сервер недоступен. Проверьте, что запущен Django: python manage.py runserver'

let onUnauthorized = () => {}
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler
}

async function send(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const headers = {}
  if (body !== undefined && !isForm) {
    headers['Content-Type'] = 'application/json'
  }
  const token = getAccessToken()
  if (auth && token) {
    headers.Authorization = `Bearer ${token}`
  }
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new Error(UNAVAILABLE)
  }
  if (response.status === 502) {
    throw new Error(UNAVAILABLE)
  }
  return response
}

async function refreshAccessToken() {
  const response = await send('/api/auth/token/refresh/', {
    method: 'POST',
    body: { refresh: getRefreshToken() },
    auth: false,
  })
  if (!response.ok) {
    return false
  }
  saveTokens(await response.json())
  return true
}

function errorMessage(data) {
  if (typeof data.detail === 'string') {
    return data.detail
  }
  return Object.entries(data)
    .map(([field, messages]) => `${field}: ${[].concat(messages).join(' ')}`)
    .join('; ')
}

async function request(path, options) {
  let response = await send(path, options)

  if (response.status === 401 && getRefreshToken()) {
    const refreshed = await refreshAccessToken()
    if (!refreshed) {
      clearTokens()
      onUnauthorized()
    }
    response = await send(path, options)
  }

  if (!response.ok) {
    let data = null
    try {
      data = await response.json()
    } catch {
      // тело ответа не JSON
    }
    const message = data ? errorMessage(data) : `Сервер ответил ошибкой ${response.status}`
    const error = new Error(message)
    error.status = response.status
    error.data = data
    throw error
  }
  return response.json()
}

export function fetchProducts(params = {}) {
  const query = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value)
    }
  })
  const qs = query.toString()
  return request(`/api/catalog/products/${qs ? `?${qs}` : ''}`)
}

export function fetchCategories() {
  return request('/api/catalog/categories/')
}

export function fetchProductsByIds(ids) {
  return request('/api/catalog/products/by-ids/', { method: 'POST', body: { ids } })
}

export function fetchProduct(id) {
  return request(`/api/catalog/products/${id}/`)
}

export function login(username, password) {
  return request('/api/auth/token/', {
    method: 'POST',
    body: { username, password },
    auth: false,
  })
}

export function register(data) {
  return request('/api/auth/register/', { method: 'POST', body: data, auth: false })
}

export function fetchMe() {
  return request('/api/auth/me/')
}

export function updateMe(data) {
  return request('/api/auth/me/', { method: 'PATCH', body: data })
}

export function createOrder(order) {
  return request('/api/orders/', { method: 'POST', body: order })
}

export function fetchOrders() {
  return request('/api/orders/')
}

export function fetchOrder(id) {
  return request(`/api/orders/${id}/`)
}

export function cancelOrder(id) {
  return request(`/api/orders/${id}/cancel/`, { method: 'POST' })
}

// --- Промокоды ---

export function checkPromo(code, items) {
  return request('/api/promo/check/', {
    method: 'POST',
    body: { code, items },
    auth: false,
  })
}

// --- Рабочее место персонала ---

export function fetchManagerOrders(params = {}) {
  const query = new URLSearchParams()
  if (params.status) query.set('status', params.status)
  const qs = query.toString()
  return request(`/api/manager/orders/${qs ? `?${qs}` : ''}`)
}

export function changeOrderStatus(id, status) {
  return request(`/api/manager/orders/${id}/status/`, {
    method: 'POST',
    body: { status },
  })
}

export function fetchManagerProducts() {
  return request('/api/manager/products/')
}

export function createProduct(formData) {
  return request('/api/manager/products/', {
    method: 'POST',
    body: formData,
    isForm: true,
  })
}

export function updateProduct(id, formData) {
  return request(`/api/manager/products/${id}/`, {
    method: 'PATCH',
    body: formData,
    isForm: true,
  })
}

export function fetchManagerPromos() {
  return request('/api/manager/promos/')
}

export function createPromo(data) {
  return request('/api/manager/promos/', { method: 'POST', body: data })
}

export function updatePromo(id, data) {
  return request(`/api/manager/promos/${id}/`, { method: 'PATCH', body: data })
}