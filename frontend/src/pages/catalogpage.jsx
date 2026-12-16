import { useSearchParams } from 'react-router'
import CatalogStatus from '../components/CatalogStatus.jsx'
import Filters from '../components/Filters.jsx'
import ProductList from '../components/ProductList.jsx'
import { useCatalog } from '../context/CatalogContext.js'
import {
  filterProducts,
  filtersFromSearchParams,
  filtersToSearchParams,
  sortProducts,
} from '../utils/catalog.js'

function CatalogPage() {
  const { products, status } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = filtersFromSearchParams(searchParams)
  
  const categories = [...new Set(products.map((product) => product.category))].toSorted()
  const visibleProducts = sortProducts(filterProducts(products, filters), filters.sort)

  function updateFilter(name, value) {
    const nextFilters = { ...filters, [name]: value }
    setSearchParams(filtersToSearchParams(nextFilters), { replace: name === 'query' })
  }

  if (status !== 'success') {
    return <CatalogStatus />
  }

  return (
    <>
      <Filters
        filters={filters}
        categories={categories}
        onChange={updateFilter}
        onReset={() => setSearchParams({})}
      />
      <ProductList products={visibleProducts} />
    </>
  )
}

export default CatalogPage