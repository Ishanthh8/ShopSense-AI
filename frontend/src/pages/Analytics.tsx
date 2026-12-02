import React, { useEffect, useState } from 'react';
import { 
  BarChart2, TrendingUp, AlertTriangle, Info, 
  HelpCircle, ChevronRight, Layers, Table as TableIcon, 
  Radar as RadarIcon, Compass, Activity, Eye, Sparkles 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, ZAxis, CartesianGrid, Legend, 
  AreaChart, Area, ComposedChart, Line, 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  Cell 
} from 'recharts';

export const Analytics: React.FC = () => {
  const [summary, setSummary] = useState<any>(null);
  const [distributions, setDistributions] = useState<any>(null);
  const [correlations, setCorrelations] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'radar' | 'distributions' | 'segments' | 'correlations' | 'summary'>('overview');
  const [loading, setLoading] = useState(true);
  const [selectedCorrelationPair, setSelectedCorrelationPair] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const [sumRes, distRes, corrRes] = await Promise.all([
          fetch('/api/analytics/summary'),
          fetch('/api/analytics/distributions'),
          fetch('/api/analytics/correlations'),
        ]);

        const [sumData, distData, corrData] = await Promise.all([
          sumRes.json(),
          distRes.json(),
          corrRes.json(),
        ]);

        setSummary(sumData);
        setDistributions(distData);
        setCorrelations(corrData);
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-500 font-medium">Computing empirical distributions and multi-metric visual tensors...</span>
      </div>
    );
  }

  // Prepare normalized Radar Chart Data across Top Categories
  const categoryMetrics = distributions?.category_metrics?.slice(0, 4) || [];
  const maxPrice = Math.max(...categoryMetrics.map((c: any) => c.avg_price), 1);
  const maxReviews = Math.max(...categoryMetrics.map((c: any) => c.avg_reviews), 1);

  const radarData = [
    {
      metric: 'Price Tier',
      ...Object.fromEntries(categoryMetrics.map((c: any) => [c.category, Math.round((c.avg_price / maxPrice) * 100)]))
    },
    {
      metric: 'Discount %',
      ...Object.fromEntries(categoryMetrics.map((c: any) => [c.category, Math.round(c.avg_discount)]))
    },
    {
      metric: 'Rating (x20)',
      ...Object.fromEntries(categoryMetrics.map((c: any) => [c.category, Math.round(c.avg_rating * 20)]))
    },
    {
      metric: 'Review Volume',
      ...Object.fromEntries(categoryMetrics.map((c: any) => [c.category, Math.round((c.avg_reviews / maxReviews) * 100)]))
    },
    {
      metric: 'Reward Score',
      ...Object.fromEntries(categoryMetrics.map((c: any) => [c.category, Math.round(c.avg_reward * 100)]))
    },
  ];

  const radarColors: Record<string, string> = {
    'Electronics': '#ff9900',
    'Computers&Accessories': '#6366f1',
    'Home&Kitchen': '#10b981',
    'OfficeProducts': '#ec4899',
  };

  // Color mapping for scatter points
  const getCategoryColor = (cat: string) => {
    if (cat.includes('Electronics')) return '#ff9900';
    if (cat.includes('Computers')) return '#6366f1';
    if (cat.includes('Home')) return '#10b981';
    if (cat.includes('Office')) return '#ec4899';
    return '#3b82f6';
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              Phase 3 of Pipeline
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-mono">Multi-Modal Visualization Suite</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Exploratory Data Analytics (EDA) Dashboard
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Multi-technique data visualizer employing <strong>Radar Charts</strong>, <strong>Gradient Area Densities</strong>, 
            <strong>Composed Multi-Axis Projections</strong>, and an interactive <strong>Correlation Tensor</strong>.
          </p>
        </div>

        {/* View Switcher Pills */}
        <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-xl self-start md:self-auto text-xs font-semibold flex-wrap">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'radar', label: 'Category Radar' },
            { id: 'distributions', label: 'Density Curves' },
            { id: 'segments', label: 'Composed Segments' },
            { id: 'correlations', label: 'Correlation Heatmap' },
            { id: 'summary', label: 'Statistics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-gray-900 shadow-xs font-bold'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Correlation vs Causation Scientific Notice */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-950 p-4 rounded-xl text-xs flex items-start gap-3 shadow-xs">
        <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block font-bold">Scientific Methodology Notice: Correlation ≠ Causation</strong>
          <p className="leading-relaxed text-amber-900 text-[11px]">
            Statistical patterns shown below reflect equilibrium cross-sectional distributions in the scraped Amazon dataset. 
            For example, high discounts in consumer accessories reflect manufacturer price-anchoring conventions, 
            <strong> not a causal law</strong> that slashing a product's price causes customer ratings to rise. 
            This motivates our offline Contextual Bandit policy formulation in Phase 4.
          </p>
        </div>
      </div>

      {/* TAB 1: OVERVIEW (Key High-Level Insights) */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Catalog Median Price</span>
              <div className="text-2xl font-black text-gray-900">₹{summary?.statistics?.discounted_price?.median?.toLocaleString() || '799'}</div>
              <span className="text-[10px] text-gray-500">Mean: ₹{summary?.statistics?.discounted_price?.mean?.toLocaleString() || '3,125'} (Right-skewed)</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Average Discount</span>
              <div className="text-2xl font-black text-rose-600">{summary?.statistics?.discount_percentage?.mean || '51.5'}%</div>
              <span className="text-[10px] text-gray-500">Median: {summary?.statistics?.discount_percentage?.median || '53.0'}% OFF</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Customer Rating Mean</span>
              <div className="text-2xl font-black text-amber-500">{summary?.statistics?.rating?.mean || '4.1'} ★</div>
              <span className="text-[10px] text-gray-500">Interquartile Range: 4.0 - 4.3 ★</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs space-y-1">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Median Review Volume</span>
              <div className="text-2xl font-black text-indigo-600">{summary?.statistics?.rating_count?.median?.toLocaleString() || '5,179'}</div>
              <span className="text-[10px] text-gray-500">Max listing: 426,973 reviews</span>
            </div>
          </div>

          {/* Side by Side: Quick Radar Preview & Scatter Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Multi-Dimensional Radar Preview */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                    <RadarIcon className="w-4 h-4 text-amber-500" />
                    <span>Multi-Dimensional Category Profiling (Radar Chart)</span>
                  </h3>
                  <p className="text-[11px] text-gray-400">Comparing top 4 categories across 5 standardized dimensions</p>
                </div>
                <button 
                  onClick={() => setActiveTab('radar')}
                  className="text-xs text-amber-600 hover:text-amber-700 font-bold flex items-center gap-0.5"
                >
                  <span>Expand</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#4b5563', fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8 }} />
                    {categoryMetrics.slice(0, 3).map((c: any) => (
                      <Radar
                        key={c.category}
                        name={c.category}
                        dataKey={c.category}
                        stroke={radarColors[c.category] || '#6366f1'}
                        fill={radarColors[c.category] || '#6366f1'}
                        fillOpacity={0.25}
                      />
                    ))}
                    <Legend wrapperStyle={{ fontSize: '10px' }} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Smooth Discount Density Area Preview */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-indigo-500" />
                    <span>Catalog Discount Density Profile (Gradient Area Curve)</span>
                  </h3>
                  <p className="text-[11px] text-gray-400">Continuous density curve replacing discrete histogram blocks</p>
                </div>
                <button 
                  onClick={() => setActiveTab('distributions')}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-0.5"
                >
                  <span>Expand</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={distributions.discount_distribution}>
                    <defs>
                      <linearGradient id="discountAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#146eb4" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#146eb4" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="bin_label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(val: any) => [`${val} products`, 'Frequency']} />
                    <Area 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#146eb4" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#discountAreaGrad)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MULTI-DIMENSIONAL RADAR PROFILES */}
      {activeTab === 'radar' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <RadarIcon className="w-5 h-5 text-amber-500" />
                <span>Multi-Dimensional Category Benchmark Spider Polygon</span>
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Visualizing trade-offs between pricing, promotional depth, customer rating, review velocity, 
                and composite reward scores across categories simultaneously.
              </p>
            </div>

            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#1f2937', fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  {categoryMetrics.map((c: any) => (
                    <Radar
                      key={c.category}
                      name={c.category}
                      dataKey={c.category}
                      stroke={radarColors[c.category] || '#6366f1'}
                      fill={radarColors[c.category] || '#6366f1'}
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '15px' }} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Explanatory cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-gray-100">
              {categoryMetrics.map((c: any) => (
                <div key={c.category} className="p-3 rounded-xl border border-gray-200 bg-gray-50/50 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: radarColors[c.category] || '#6366f1' }} />
                    <span className="font-bold text-xs text-gray-900 truncate">{c.category}</span>
                  </div>
                  <div className="text-[11px] text-gray-600 space-y-0.5 pt-1">
                    <div className="flex justify-between"><span>Avg Price:</span><strong className="font-mono">₹{c.avg_price.toLocaleString()}</strong></div>
                    <div className="flex justify-between"><span>Avg Discount:</span><strong className="font-mono text-rose-600">{c.avg_discount}%</strong></div>
                    <div className="flex justify-between"><span>Avg Rating:</span><strong className="font-mono text-amber-700">{c.avg_rating}★</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DENSITY CURVES (Smooth Gradient Area Visualizations) */}
      {activeTab === 'distributions' && distributions && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Selling Price Gradient Density */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Selling Price Gradient Distribution</h3>
                  <p className="text-[11px] text-gray-400">Smooth frequency contour across product price bins</p>
                </div>
                <span className="text-xs bg-amber-50 text-amber-800 font-mono px-2 py-0.5 rounded font-bold">INR (₹)</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={distributions.selling_price_distribution}>
                    <defs>
                      <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff9900" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#ff9900" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="bin_label" tick={{ fontSize: 9 }} textAnchor="end" />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(val: any) => [`${val} products`, 'Count']} />
                    <Area type="monotone" dataKey="count" stroke="#ff9900" strokeWidth={2.5} fill="url(#priceGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Discount Percentage Density Curve */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Discount Percentage Density Curve</h3>
                  <p className="text-[11px] text-gray-400">Shows bimodal clustering in 40%-70% promotional tiers</p>
                </div>
                <span className="text-xs bg-blue-50 text-blue-800 font-mono px-2 py-0.5 rounded font-bold">% OFF</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={distributions.discount_distribution}>
                    <defs>
                      <linearGradient id="discGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#146eb4" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#146eb4" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="bin_label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(val: any) => [`${val} products`, 'Count']} />
                    <Area type="monotone" dataKey="count" stroke="#146eb4" strokeWidth={2.5} fill="url(#discGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Rating Spline Density */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Customer Rating Curve (1.0 - 5.0 ★)</h3>
                  <p className="text-[11px] text-gray-400">Heavily clustered around 4.0 - 4.4 stars</p>
                </div>
                <span className="text-xs bg-amber-50 text-amber-800 font-mono px-2 py-0.5 rounded font-bold">Stars</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={distributions.rating_distribution}>
                    <defs>
                      <linearGradient id="ratingGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#febd69" stopOpacity={0.9}/>
                        <stop offset="95%" stopColor="#febd69" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="bin_label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(val: any) => [`${val} products`, 'Count']} />
                    <Area type="monotone" dataKey="count" stroke="#de7921" strokeWidth={2.5} fill="url(#ratingGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Log Review Engagement Density */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Log1p Review Engagement Curve</h3>
                  <p className="text-[11px] text-gray-400">Symmetric bell-curve achieved through log transformation</p>
                </div>
                <span className="text-xs bg-indigo-50 text-indigo-800 font-mono px-2 py-0.5 rounded font-bold">ln(1+rc)</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={distributions.log_rating_count_distribution}>
                    <defs>
                      <linearGradient id="logGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="bin_label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(val: any) => [`${val} products`, 'Count']} />
                    <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} fill="url(#logGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMPOSED MULTI-AXIS CHARTS & SCATTER BUBBLES */}
      {activeTab === 'segments' && distributions && (
        <div className="space-y-6">
          {/* Composed Chart: Price Segments vs Rating and Discount */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600" />
                <span>Composed Multi-Axis Analysis: Price Segments (Bar + Line Overlay)</span>
              </h3>
              <p className="text-xs text-gray-500">
                Simultaneously inspects Average Discount (Bars on Left Axis) and Customer Rating (Line on Right Axis).
              </p>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={distributions.segment_metrics} margin={{ top: 20, right: 30, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="segment" tick={{ fontSize: 11, fontWeight: 'bold' }} label={{ value: 'Price Segment Tier', position: 'insideBottom', offset: -10, fontSize: 11 }} />
                  <YAxis yAxisId="left" domain={[0, 80]} unit="%" tick={{ fontSize: 10 }} label={{ value: 'Avg Discount (%)', angle: -90, position: 'insideLeft', fontSize: 10 }} />
                  <YAxis yAxisId="right" orientation="right" domain={[3.5, 4.5]} tick={{ fontSize: 10 }} label={{ value: 'Avg Rating (★)', angle: 90, position: 'insideRight', fontSize: 10 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar yAxisId="left" dataKey="avg_discount" name="Average Discount %" fill="#ff9900" radius={[6, 6, 0, 0]} barSize={40} />
                  <Line yAxisId="right" type="monotone" dataKey="avg_rating" name="Customer Rating" stroke="#6366f1" strokeWidth={3} dot={{ r: 5, fill: '#6366f1' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Color-Coded Category Scatter Plot */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-gray-900">
                  Category Color-Coded Scatter Matrix: Discount % vs Customer Rating
                </h3>
                <p className="text-xs text-gray-500">
                  300 sampled products mapped with Category color-coding to demonstrate independence of discount and rating.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#ff9900]" /> Electronics</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" /> Computers</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Home</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#ec4899]" /> Office</span>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" dataKey="discount_percentage" name="Discount" unit="%" domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <YAxis type="number" dataKey="rating" name="Rating" unit="★" domain={[2.5, 5.0]} tick={{ fontSize: 10 }} />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ payload }) => {
                      if (!payload || payload.length === 0) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="bg-white p-2.5 rounded-lg border border-gray-200 shadow-md text-xs space-y-1">
                          <span className="font-bold text-gray-900 block truncate max-w-[200px]">{d.name}</span>
                          <div className="text-[11px] text-gray-600 flex justify-between gap-4">
                            <span>Category:</span><strong>{d.category}</strong>
                          </div>
                          <div className="text-[11px] text-gray-600 flex justify-between gap-4">
                            <span>Discount:</span><strong className="text-rose-600">{d.discount_percentage}%</strong>
                          </div>
                          <div className="text-[11px] text-gray-600 flex justify-between gap-4">
                            <span>Rating:</span><strong className="text-amber-600">{d.rating} ★</strong>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={distributions.scatter_sample}>
                    {distributions.scatter_sample.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={getCategoryColor(entry.category)} opacity={0.65} />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CORRELATION TENSOR & HEATMAP */}
      {activeTab === 'correlations' && correlations && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-base text-gray-900">Interactive Pearson Correlation Heatmap</h3>
              <p className="text-xs text-gray-500">
                Click any cell to inspect mathematical co-movement, statistical significance, and pricing implications.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                    <th className="py-2.5 px-3 text-left font-bold">Feature</th>
                    {correlations.features.map((f: string) => (
                      <th key={f} className="py-2.5 px-1 font-mono text-[10px] truncate max-w-[85px]" title={f}>
                        {f.replace('_', ' ')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
                  {correlations.features.map((fRow: string, rIdx: number) => (
                    <tr key={fRow} className="hover:bg-gray-50/70">
                      <td className="py-2.5 px-3 text-left font-bold text-gray-800 font-sans">
                        {fRow}
                      </td>
                      {correlations.matrix[rIdx].map((val: number, cIdx: number) => {
                        let bgColor = 'bg-gray-50 text-gray-700';
                        if (val > 0.7) bgColor = 'bg-emerald-600 text-white font-bold';
                        else if (val > 0.3) bgColor = 'bg-emerald-200 text-emerald-950 font-semibold';
                        else if (val > 0.05) bgColor = 'bg-emerald-50 text-emerald-800';
                        else if (val < -0.3) bgColor = 'bg-rose-200 text-rose-950 font-semibold';
                        else if (val < -0.05) bgColor = 'bg-rose-50 text-rose-800';

                        return (
                          <td 
                            key={cIdx} 
                            onClick={() => setSelectedCorrelationPair({ row: fRow, col: correlations.features[cIdx], val })}
                            className={`py-2 px-1 rounded cursor-pointer transition-transform hover:scale-105 ${bgColor}`}
                            title={`Click to view correlation between ${fRow} and ${correlations.features[cIdx]}`}
                          >
                            {val.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Selected Correlation Deep-Dive Card */}
            {selectedCorrelationPair && (
              <div className="bg-indigo-50/70 border border-indigo-200 p-4 rounded-xl text-xs space-y-1 animate-in fade-in">
                <span className="font-bold text-indigo-950">Selected Pair Correlation:</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-gray-900">{selectedCorrelationPair.row}</span>
                  <span className="text-gray-400">↔</span>
                  <span className="font-mono font-bold text-gray-900">{selectedCorrelationPair.col}</span>
                  <span className="font-mono font-black text-indigo-700 text-sm ml-2">r = {selectedCorrelationPair.val.toFixed(3)}</span>
                </div>
                <p className="text-[11px] text-gray-600 pt-1">
                  {selectedCorrelationPair.val > 0.7 
                    ? "Very strong positive relationship. Features move almost synchronously across catalog listings."
                    : selectedCorrelationPair.val < -0.1
                    ? "Negative correlation. Higher values in one feature moderately correlate with lower values in the other."
                    : "Negligible linear relationship. The variables vary largely independently of each other."}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: PARAMETRIC & NON-PARAMETRIC SUMMARY */}
      {activeTab === 'summary' && summary && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
          <div>
            <h3 className="font-bold text-base text-gray-900">Parametric & Non-Parametric Statistics Summary</h3>
            <p className="text-xs text-gray-500">
              Exact calculations of Central Tendency, Dispersion, Interquartile Ranges (IQR), and Outliers.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <th className="py-2.5 px-3 font-bold">Feature</th>
                  <th className="py-2.5 px-3 font-bold text-right">Mean</th>
                  <th className="py-2.5 px-3 font-bold text-right">Median</th>
                  <th className="py-2.5 px-3 font-bold text-right">Std Dev</th>
                  <th className="py-2.5 px-3 font-bold text-right">Min</th>
                  <th className="py-2.5 px-3 font-bold text-right">25% (Q1)</th>
                  <th className="py-2.5 px-3 font-bold text-right">75% (Q3)</th>
                  <th className="py-2.5 px-3 font-bold text-right">Max</th>
                  <th className="py-2.5 px-3 font-bold text-center">IQR Outliers</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono text-[11px]">
                {Object.entries(summary.statistics).map(([feat, stat]: [string, any]) => (
                  <tr key={feat} className="hover:bg-amber-50/30">
                    <td className="py-2.5 px-3 font-bold font-sans text-gray-900">{feat}</td>
                    <td className="py-2.5 px-3 text-right">{stat.mean.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-indigo-700 font-bold">{stat.median.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-500">{stat.std.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">{stat.min.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-600">{stat.q1.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right text-gray-600">{stat.q3.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-right">{stat.max.toLocaleString()}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-rose-600 font-sans">{stat.outliers_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
