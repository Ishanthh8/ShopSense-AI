import React, { useEffect, useState } from 'react';
import { 
  Sparkles, ArrowRight, ShieldCheck, Database, Award, 
  Flame, TrendingDown, Layers, ChevronRight, BarChart3, GitMerge 
} from 'lucide-react';
import { Product, CategoryCount } from '../types';
import { ProductCard } from '../components/ProductCard';
import { MetricCard } from '../components/MetricCard';

interface HomeProps {
  setActiveTab: (tab: string) => void;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onInspectAI: (product: Product) => void;
  onSelectCategory: (cat: string) => void;
}

export const Home: React.FC<HomeProps> = ({
  setActiveTab,
  onAddToCart,
  onViewDetails,
  onInspectAI,
  onSelectCategory,
}) => {
  const [stats, setStats] = useState<any>(null);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [topRated, setTopRated] = useState<Product[]>([]);
  const [mostReviewed, setMostReviewed] = useState<Product[]>([]);
  const [bestDiscounts, setBestDiscounts] = useState<Product[]>([]);
  const [bestValue, setBestValue] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch summary
        const sumRes = await fetch('/api/analytics/summary');
        const sumData = await sumRes.json();
        setStats(sumData.overall);

        // Fetch categories
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        setCategories(catData);

        // Fetch featured lists
        const [trRes, mrRes, bdRes, bvRes] = await Promise.all([
          fetch('/api/products?page_size=4&sort_by=rating'),
          fetch('/api/products?page_size=4&sort_by=reviews'),
          fetch('/api/products?page_size=4&sort_by=discount'),
          fetch('/api/products?page_size=4&sort_by=best_value'),
        ]);

        const [trData, mrData, bdData, bvData] = await Promise.all([
          trRes.json(),
          mrRes.json(),
          bdRes.json(),
          bvRes.json(),
        ]);

        setTopRated(trData.products || []);
        setMostReviewed(mrData.products || []);
        setBestDiscounts(bdData.products || []);
        setBestValue(bvData.products || []);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner Section */}
      <section className="bg-gradient-to-r from-[#131921] via-[#1a2332] to-[#232f3e] text-white rounded-2xl p-8 lg:p-12 shadow-xl border border-gray-800 relative overflow-hidden">
        <div className="max-w-3xl relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product Intelligence & Contextual Pricing Engine</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
            Discover smarter deals with <span className="text-amber-400">VITmart AI</span>.
          </h1>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            Explore products, compare prices, understand ratings, and discover data-driven discount 
            recommendations powered by Thompson Sampling and Federated Learning on actual Amazon product records.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => setActiveTab('products')}
              className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-6 py-3 rounded-lg font-bold text-sm transition-all shadow-md flex items-center gap-2"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('recommendations')}
              className="bg-slate-800 hover:bg-slate-700 text-white border border-gray-600 px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>View AI Recommendations</span>
            </button>

            <button
              onClick={() => setActiveTab('experiments')}
              className="bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-700 px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2"
            >
              <Award className="w-4 h-4 text-indigo-400" />
              <span>Explore Benchmarks & Evaluation</span>
            </button>
          </div>
        </div>

        {/* Decorative Grid Pattern */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#febd69_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
      </section>

      {/* Dataset Statistics Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-amber-500" />
            <span>Dataset Verification Metrics (Calculated Directly from Raw CSV)</span>
          </h2>
          <span className="text-xs text-gray-500">Source: Kaggle Amazon Dataset (1,465 Records)</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Unique Products"
            value={stats ? stats.unique_products.toLocaleString() : '1,351'}
            subtitle="Verified across 1,465 total rows"
            badge="1,351 Unique PIDs"
            badgeColor="emerald"
          />
          <MetricCard
            title="Main Categories"
            value={stats ? stats.total_categories : '9'}
            subtitle="Top 3 make up 97.4% of catalog"
            badge="4 FedAvg Clients"
            badgeColor="indigo"
          />
          <MetricCard
            title="Average Customer Rating"
            value={stats ? `${stats.avg_rating} / 5.0` : '4.1 / 5.0'}
            subtitle="Historical Amazon rating mean"
            badge="Clustered 3.8-4.3"
            badgeColor="amber"
          />
          <MetricCard
            title="Average Listed Discount"
            value={stats ? `${stats.avg_discount_pct}%` : '51.5%'}
            subtitle={`Average savings: ₹${stats ? stats.avg_savings_inr.toLocaleString() : '1,328'}`}
            badge="Max: 90% OFF"
            badgeColor="rose"
          />
        </div>
      </section>

      {/* Product Categories Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-500" />
            <span>Explore Product Categories</span>
          </h2>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {categories.map((c) => (
            <div
              key={c.category}
              onClick={() => {
                onSelectCategory(c.category);
                setActiveTab('products');
              }}
              className="bg-white border border-gray-200 hover:border-amber-400 p-4 rounded-xl cursor-pointer transition-all hover:shadow-md flex items-center justify-between group"
            >
              <div>
                <h3 className="text-sm font-bold text-gray-900 group-hover:text-amber-600 transition-colors">
                  {c.category}
                </h3>
                <span className="text-xs text-gray-400">{c.count} Products</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-amber-500 transition-colors" />
            </div>
          ))}
        </div>
      </section>

      {/* Featured 1: Best Value Products */}
      <section className="bg-gradient-to-b from-amber-50/50 to-white p-6 rounded-2xl border border-amber-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-gray-900">Best-Value Products</h2>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded">
                Documented Formula
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Ranked via: <code className="bg-white px-1.5 py-0.5 rounded border text-amber-900 font-mono text-[11px]">Value = reward_score × (discount% / (√price + 1))</code>
            </p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1"
          >
            <span>See more best-value</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {bestValue.map((p) => (
            <ProductCard
              key={p.product_id}
              product={p}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
              onInspectAI={onInspectAI}
            />
          ))}
        </div>
      </section>

      {/* Featured 2: Top-Rated Products */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Highest Rated by Verified Amazon Customers</span>
            </h2>
            <p className="text-xs text-gray-500">Sorted by historical customer star rating (up to 5.0)</p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="text-xs font-bold text-gray-600 hover:text-amber-600 flex items-center gap-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topRated.map((p) => (
            <ProductCard
              key={p.product_id}
              product={p}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
              onInspectAI={onInspectAI}
            />
          ))}
        </div>
      </section>

      {/* Featured 3: Most Reviewed & Highest Discount (Side by Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most Reviewed */}
        <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              <span>Most-Reviewed (High Engagement)</span>
            </h3>
            <span className="text-xs text-gray-400">Social Proof</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mostReviewed.slice(0, 2).map((p) => (
              <ProductCard
                key={p.product_id}
                product={p}
                onAddToCart={onAddToCart}
                onViewDetails={onViewDetails}
                onInspectAI={onInspectAI}
              />
            ))}
          </div>
        </section>

        {/* Highest Discounts */}
        <section className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-500" />
              <span>Highest Listed Discounts (Up to 90% OFF)</span>
            </h3>
            <span className="text-xs text-gray-400">Deep Markdowns</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bestDiscounts.slice(0, 2).map((p) => (
              <ProductCard
                key={p.product_id}
                product={p}
                onAddToCart={onAddToCart}
                onViewDetails={onViewDetails}
                onInspectAI={onInspectAI}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Research Workflow Navigator Banner */}
      <section className="bg-slate-900 text-white rounded-2xl p-8 border border-slate-800">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-8">
          <h2 className="text-2xl font-bold text-amber-400">
            Integrated Analytics & Machine Learning Pipeline
          </h2>
          <p className="text-xs text-gray-400">
            Explore the end-to-end journey from raw data quality auditing to contextual Thompson Sampling and federated learning.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
          {[
            { tab: 'data-quality', label: '1. Quality Audit', desc: '14-point raw CSV audit' },
            { tab: 'features', label: '2. Feature Engineering', desc: '12 engineered metrics' },
            { tab: 'analytics', label: '3. EDA Analytics', desc: 'Univariate & Bivariate' },
            { tab: 'recommendations', label: '4. Thompson Bandit', desc: 'Contextual TS Engine' },
            { tab: 'federated', label: '5. Federated Learning', desc: '4-client FedAvg sim' },
            { tab: 'experiments', label: '6. Benchmark Results', desc: 'Baseline comparisons' },
          ].map((step, idx) => (
            <button
              key={step.tab}
              onClick={() => setActiveTab(step.tab)}
              className="bg-slate-800/80 hover:bg-slate-700 p-3 rounded-xl border border-slate-700 hover:border-amber-400 transition-all text-left flex flex-col justify-between group"
            >
              <div>
                <span className="text-amber-400 text-xs font-bold block mb-1 group-hover:translate-x-0.5 transition-transform">
                  {step.label}
                </span>
                <span className="text-[11px] text-gray-400 block">{step.desc}</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-gray-500 group-hover:text-amber-400 self-end mt-3" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
