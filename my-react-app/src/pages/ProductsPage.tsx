import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/api';
import ProductCard from '../components/ProductCard';
import '../styles/ProductsPage.css';

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  images: Array<{ url: string }>;
  rating: { average: number; count: number };
}

interface AppliedFilters {
  category: string;
  minPrice?: number;
  maxPrice?: number;
  search: string;
}

const categories = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports'];

const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterError, setFilterError] = useState('');
  const [filterDraft, setFilterDraft] = useState({ minPrice: '', maxPrice: '' });
  const [searchDraft, setSearchDraft] = useState('');
  const [filters, setFilters] = useState<AppliedFilters>({ category: '', search: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await productService.getAll({
          page,
          limit: 12,
          ...(filters.category ? { category: filters.category } : {}),
          ...(filters.minPrice !== undefined ? { minPrice: filters.minPrice } : {}),
          ...(filters.maxPrice !== undefined ? { maxPrice: filters.maxPrice } : {}),
          ...(filters.search ? { search: filters.search } : {}),
        });
        if (!active) return;
        setProducts(response.data?.data || []);
        setTotalPages(response.data?.pagination?.pages || 1);
        setTotalCount(response.data?.pagination?.total || 0);
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || 'We couldn’t load the collection right now.');
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => { active = false; };
  }, [filters, page]);

  const applyPriceFilters = (event: React.FormEvent) => {
    event.preventDefault();
    const minValue = filterDraft.minPrice.trim() ? Number(filterDraft.minPrice) : undefined;
    const maxValue = filterDraft.maxPrice.trim() ? Number(filterDraft.maxPrice) : undefined;
    if (minValue !== undefined && maxValue !== undefined && minValue > maxValue) {
      setFilterError('The starting price needs to be lower than the maximum.');
      return;
    }
    setFilterError('');
    setFilters((current) => ({ ...current, minPrice: minValue, maxPrice: maxValue }));
    setPage(1);
  };

  const applySearch = (event: React.FormEvent) => {
    event.preventDefault();
    setFilters((current) => ({ ...current, search: searchDraft.trim() }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilterDraft({ minPrice: '', maxPrice: '' });
    setSearchDraft('');
    setFilters({ category: '', search: '' });
    setPage(1);
  };

  const activeFilterCount = Number(Boolean(filters.category)) + Number(filters.minPrice !== undefined || filters.maxPrice !== undefined) + Number(Boolean(filters.search));

  return (
    <div className="products-page">
      <header className="catalog-heading">
        <div>
          <span className="catalog-kicker">THE SHOPHUB COLLECTION</span>
          <h1>Find your next <em>favorite.</em></h1>
          <p>Useful, lovely things for the everyday.</p>
        </div>
        <span className="catalog-index" aria-hidden="true">A GOOD FIND IS AROUND THE CORNER</span>
      </header>

      <div className="catalog-layout">
        <aside className="product-filters" aria-labelledby="filter-title">
          <div className="filter-heading">
            <div><span className="catalog-kicker">MAKE IT YOURS</span><h2 id="filter-title">Filters</h2></div>
            {activeFilterCount > 0 && <span className="filter-count">{activeFilterCount} active</span>}
          </div>

          <div className="filter-group category-filter">
            <h3>Category</h3>
            <div className="category-options">
              <button type="button" className={!filters.category ? 'selected' : ''} aria-pressed={!filters.category} onClick={() => { setFilters((current) => ({ ...current, category: '' })); setPage(1); }}>All finds</button>
              {categories.map((category) => (
                <button key={category} type="button" className={filters.category === category ? 'selected' : ''} aria-pressed={filters.category === category} onClick={() => { setFilters((current) => ({ ...current, category })); setPage(1); }}>
                  {category}
                </button>
              ))}
            </div>
          </div>

          <form className="filter-group price-filter" onSubmit={applyPriceFilters}>
            <h3>Price range</h3>
            <div className="price-inputs">
              <label>From
                <span className="price-input-wrap"><span>$</span><input type="number" min="0" step="1" inputMode="decimal" aria-label="Minimum price" placeholder="0" value={filterDraft.minPrice} onChange={(event) => setFilterDraft({ ...filterDraft, minPrice: event.target.value })} /></span>
              </label>
              <label>To
                <span className="price-input-wrap"><span>$</span><input type="number" min="0" step="1" inputMode="decimal" aria-label="Maximum price" placeholder="Any" value={filterDraft.maxPrice} onChange={(event) => setFilterDraft({ ...filterDraft, maxPrice: event.target.value })} /></span>
              </label>
            </div>
            {filterError && <p className="filter-error" role="alert">{filterError}</p>}
            <button type="submit" className="apply-filter-btn">Apply price</button>
          </form>

          {activeFilterCount > 0 && <button type="button" className="reset-filters-btn" onClick={resetFilters}>Clear all filters <span aria-hidden="true">×</span></button>}
        </aside>

        <section className="catalog-results" aria-labelledby="results-title">
          <div className="catalog-toolbar">
            <div className="catalog-result-count" id="results-title">
              {loading ? 'Finding good things…' : `${totalCount} ${totalCount === 1 ? 'find' : 'finds'}`}
            </div>
            <form className="catalog-search" onSubmit={applySearch} role="search">
              <label className="sr-only" htmlFor="catalog-search">Search products</label>
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13.2 13.2 4 4" /></svg>
              <input id="catalog-search" type="search" placeholder="Search the collection" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} />
              <button type="submit" aria-label="Search products">Go</button>
            </form>
          </div>

          {error ? (
            <div className="catalog-message catalog-error" role="alert">{error}</div>
          ) : loading ? (
            <div className="catalog-grid" aria-label="Loading products">
              {Array.from({ length: 6 }).map((_, index) => <div className="product-skeleton" key={index}><div /><span /><span /></div>)}
            </div>
          ) : products.length === 0 ? (
            <div className="catalog-message catalog-empty">
              <span className="empty-spark" aria-hidden="true">✳</span>
              <h2>No finds just yet.</h2>
              <p>Try another search or clear a filter to see more of the collection.</p>
              <button type="button" className="apply-filter-btn" onClick={resetFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="catalog-grid">
              {products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          )}

          {!loading && !error && products.length > 0 && totalPages > 1 && (
            <nav className="catalog-pagination" aria-label="Product pages">
              <button type="button" className="page-arrow" disabled={page === 1} onClick={() => setPage(page - 1)}><span aria-hidden="true">←</span> Previous</button>
              <span>Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
              <button type="button" className="page-arrow" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next <span aria-hidden="true">→</span></button>
            </nav>
          )}
        </section>
      </div>
      <div className="catalog-help"><span>✳</span> Need a little inspiration? <Link to="/">See what we picked for you.</Link></div>
    </div>
  );
};

export default ProductsPage;
