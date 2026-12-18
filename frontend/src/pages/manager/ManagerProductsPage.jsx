import { useEffect, useRef, useState } from 'react'
import { useCatalog } from '../../context/CatalogContext.js'
import { useDocumentTitle } from '../../hooks/useDocumentTitle.js'
import { fetchManagerProducts, createProduct, updateProduct } from '../../api.js'
import { formatPrice } from '../../utils/format.js'

const emptyForm = {
  name: '',
  slug: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  is_active: true,
}

function ManagerProductsPage() {
  useDocumentTitle('Каталог — персонал')
  const { categories } = useCatalog()
  const [products, setProducts] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef(null)

  function loadProducts() {
    setLoading(true)
    setError(null)
    fetchManagerProducts()
      .then((data) => {
        setProducts(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadProducts()
  }, [])

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  function startCreate() {
    setEditingId(null)
    setForm(emptyForm)
    setImageFile(null)
    setPreviewUrl(null)
    setSubmitError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function startEdit(product) {
    setEditingId(product.id)
    setForm({
      name: product.title,
      slug: product.slug,
      category: String(product.category_id),
      description: product.description ?? '',
      price: String(product.price),
      stock: String(product.stock),
      is_active: product.is_active ?? true,
    })
    setImageFile(null)
    setPreviewUrl(product.image ?? null)
    setSubmitError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  function handleFile(e) {
    const file = e.target.files?.[0] || null
    setImageFile(file)
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl)
    }
    setPreviewUrl(file ? URL.createObjectURL(file) : null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      if (form.slug) fd.append('slug', form.slug)
      fd.append('category', form.category)
      fd.append('description', form.description)
      fd.append('price', form.price)
      fd.append('stock', form.stock)
      fd.append('is_active', form.is_active ? 'true' : 'false')
      if (imageFile) fd.append('image', imageFile)
      if (editingId) {
        await updateProduct(editingId, fd)
      } else {
        await createProduct(fd)
      }
      startCreate()
      loadProducts()
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <p className="empty">Загрузка товаров…</p>
  if (error) return <p className="error">Не удалось загрузить товары: {error}</p>

  return (
    <section className="details">
      <h2>Каталог товаров</h2>
      <div style={{ marginBottom: 16 }}>
        <button type="button" onClick={startCreate}>
          Добавить товар
        </button>
      </div>

      <form className="checkout" onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <h3>{editingId ? `Редактирование товара №${editingId}` : 'Новый товар'}</h3>
        <label>
          Название
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Slug (необязательно)
          <input name="slug" value={form.slug} onChange={handleChange} />
        </label>
        <label>
          Категория
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="">Выберите категорию</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Описание
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
          />
        </label>
        <label>
          Цена
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Остаток
          <input
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={handleChange}
            required
          />
        </label>
        <label className="inline">
          <input
            type="checkbox"
            name="is_active"
            checked={form.is_active}
            onChange={handleChange}
          />
          Активен
        </label>
        <label>
          Фото
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
          />
        </label>
        {previewUrl && (
          <img
            src={previewUrl}
            alt="Предпросмотр"
            style={{ maxWidth: 200, borderRadius: 6 }}
          />
        )}
        {submitError && <p className="error">{submitError}</p>}
        <div className="cart-actions">
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Сохранение…' : 'Сохранить'}
          </button>
          {editingId && (
            <button type="button" className="secondary" onClick={startCreate}>
              Отмена
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap">
        <table className="order-items">
          <thead>
            <tr>
              <th>ID</th>
              <th>Фото</th>
              <th>Название</th>
              <th>Категория</th>
              <th>Цена</th>
              <th>Остаток</th>
              <th>Активен</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>
                  {p.image && (
                    <img
                      src={p.image}
                      alt=""
                      style={{ width: 48, height: 32, objectFit: 'contain' }}
                    />
                  )}
                </td>
                <td>{p.title}</td>
                <td>{p.category}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock}</td>
                <td>{p.is_active ? 'да' : 'нет'}</td>
                <td>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => startEdit(p)}
                  >
                    Редактировать
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ManagerProductsPage