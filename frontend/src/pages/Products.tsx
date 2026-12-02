import React, { useState, useEffect } from 'react';
import { 
  Filter, RotateCcw, ChevronLeft, ChevronRight, 
  Search, SlidersHorizontal, Sparkles, AlertCircle 
} from 'lucide-react';
import { Product, ProductListResponse, CategoryCount } from '../types';
import { ProductCard } from '../components/ProductCard';

interface ProductsProps {
  initialCategory?: string;
  initialSearch?: string;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onInspectAI: (product: Product) => void;
  categories: CategoryCount[];
}

export const Products: React.FC<ProductsProps> = ({
  initialCategory = 'All',
  initialSearch = '',
  onAddToCart,
  onViewDetails,
  onInspectAI,
  categories,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [priceSegment, setPriceSegment] = useState('All');
  const [minRating, setMinRating] = useState<number>(0);
  const [minDiscount, setMinDiscount] = useState<number>(0);
  const [sortBy, setSortBy] = useState('best_value');
  const [deduped, setDeduped] = useState(true);

  // Sync props when user performs header search
  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
    if (initialSearch !== undefined) setSearch(initialSearch);
    setPage(1);
  }, [initialCategory, initialSearch]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: pageSize.toString(),
        sort_by: sortBy,
        deduped: deduped.toString(),
      });

      if (search.trim()) params.append('search', search.trim());
      if (category && category !== 'All') params.append('category', category);
      if (priceSegment && priceSegment !== 'All') params.append('price_segment', priceSegment);
      if (minRating > 0) params.append('min_rating', minRating.toString());
      if (minDiscount > 0) params.append('min_discount', minDiscount.toString());

      const res = await fetch(`/api/products?${params.toString()}`);
      const data: ProductListResponse = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.total_pages || 1);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page, pageSize, category, priceSegment, minRating, minDiscount, sortBy, deduped]);

  const handleResetFilters = () => {
    setSearch('');
    setCategory('All');
    setPriceSegment('All');
    setMinRating(0);
    setMinDiscount(0);
    setSortBy('best_value');
    setDeduped(true);
    setPage(1);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-gray-900 tracking-tight">
            Product Intelligence Catalog
          </h1>
          <p className="text-xs text-gray-500">
            Showing {products.length} of {total.toLocaleString()} products populated directly from <code className="text-amber-700 font-semibold">amazon.csv</code>.
          </p>
        </div>

        {/* Catalog Mode Toggle */}
        <div className="flex items-center gap-3 text-xs bg-slate-50 p-2 rounded-lg border border-gray-200 self-start md:self-auto">
          <span className="font-medium text-gray-600">Catalog Mode:</span>
          <button
            onClick={() => { setDeduped(true); setPage(1); }}
            className={`px-2.5 py-1 rounded font-bold transition-all ${
              deduped ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Unique Products (1,351)
          </button>
          <button
            onClick={() => { setDeduped(false); setPage(1); }}
            className={`px-2.5 py-1 rounded font-bold transition-all ${
              !deduped ? 'bg-amber-400 text-slate-950 shadow-xs' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            All Scrapes (1,465)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Filters Sidebar */}
        <aside className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-amber-500" />
              <span>Filters</span>
            </h2>
            <button
              onClick={handleResetFilters}
              className="text-xs text-amber-600 hover:text-amber-800 font-semibold flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Search within results */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">Search Keywords</label>
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
                placeholder="Product name, specs..."
                className="w-full text-xs py-2 pl-8 pr-3 border border-gray-300 rounded-md focus:outline-none focus:border-amber-500"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">Product Category</label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="w-full text-xs py-2 px-3 border border-gray-300 rounded-md focus:outline-none focus:border-amber-500 bg-white"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category} ({c.count})
                </option>
              ))}
            </select>
          </div>

          {/* Price Segment */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1.5">Price Segment</label>
            <div className="grid grid-cols-3 gap-1 text-xs">
              {['All', 'Low', 'Medium', 'High'].map((seg) => (
                <button
                  key={seg}
                  onClick={() => { setPriceSegment(seg); setPage(1); }}
                  className={`py-1.5 px-2 rounded border text-center font-medium transition-all ${
                    priceSegment === seg
                      ? 'bg-slate-900 text-amber-400 border-slate-900 font-bold'
                      : 'border-gray-200 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  {seg}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-gray-400 block mt-1">
              Low: &lt;₹500 | Med: ₹500-₹2k | High: &gt;₹2k
            </span>
          </div>

          {/* Minimum Rating */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-1.5">
              <span>Min Rating</span>
              <span className="text-amber-600">{minRating > 0 ? `${minRating}+ Stars` : 'Any'}</span>
            </div>
            <input
              type="range"
              min="0"
              max="4.5"
              step="0.5"
              value={minRating}
              onChange={(e) => { setMinRating(parseFloat(e.target.value)); setPage(1); }}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>All</span>
              <span>3.0★</span>
              <span>4.0★</span>
              <span>4.5★</span>
            </div>
          </div>

          {/* Minimum Discount */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-1.5">
              <span>Min Discount</span>
              <span className="text-rose-600">{minDiscount > 0 ? `${minDiscount}%+ OFF` : 'Any'}</span>
            </div>
            <input
              type="range"
              min="0"
              max="80"
              step="10"
              value={minDiscount}
              onChange={(e) => { setMinDiscount(parseInt(e.target.value)); setPage(1); }}
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1">
              <span>0%</span>
              <span>30%</span>
              <span>50%</span>
              <span>70%+</span>
            </div>
          </div>
        </aside>

        {/* Main Products Grid */}
        <div className="lg:col-span-3 space-y-4">
          {/* Sorting and Page Size Bar */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-gray-500 font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                className="py-1 px-2.5 border border-gray-300 rounded-md font-semibold text-gray-800 focus:outline-none focus:border-amber-500 bg-white"
              >
                <option value="best_value">Best Value (Algorithmic Formula)</option>
                <option value="rating">Customer Rating: High to Low</option>
                <option value="reviews">Review Count: Most Popular</option>
                <option value="discount">Discount: Highest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-gray-500">Show per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(parseInt(e.target.value)); setPage(1); }}
                className="py-1 px-2 border border-gray-300 rounded-md text-gray-800 bg-white"
              >
                <option value="12">12</option>
                <option value="24">24</option>
                <option value="48">48</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="h-96 flex flex-col items-center justify-center bg-white rounded-xl border border-gray-200 text-gray-400 gap-2">
              <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs font-medium">Loading products from dataset...</span>
            </div>
          ) : products.length === 0 ? (
            <div className="h-80 flex flex-col items-center justify-center bg-white rounded-xl border border-gray-200 text-center p-6 space-y-3">
              <AlertCircle className="w-10 h-10 text-gray-300" />
              <h3 className="font-bold text-gray-800 text-sm">No products found</h3>
              <p className="text-xs text-gray-500 max-w-sm">
                No catalog items match your search or filter criteria. Try resetting your filters.
              </p>
              <button
                onClick={handleResetFilters}
                className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-4 py-2 rounded-md font-bold text-xs"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard
                  key={p.product_id}
                  product={p}
                  onAddToCart={onAddToCart}
                  onViewDetails={onViewDetails}
                  onInspectAI={onInspectAI}
                />
              ))}
            </div>
          )}

          {/* Pagination Bar */}
          {!loading && products.length > 0 && (
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between text-xs">
              <span className="text-gray-500">
                Page <strong className="text-gray-900">{page}</strong> of <strong className="text-gray-900">{totalPages}</strong>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page <= 1}
                  className="p-1.5 rounded border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 text-gray-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="px-3 py-1 font-bold bg-amber-50 text-amber-900 border border-amber-300 rounded">
                  {page}
                </span>

                <button
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={page >= totalPages}
                  className="p-1.5 rounded border border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 text-gray-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
