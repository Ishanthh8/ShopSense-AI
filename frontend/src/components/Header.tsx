import React, { useState } from 'react';
import { 
  ShoppingCart, Search, Sparkles, Database, BarChart2, 
  GitMerge, FlaskConical, Lightbulb, Sliders, CheckCircle2, ChevronDown 
} from 'lucide-react';
import { CategoryCount } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  onSearch: (query: string, category: string) => void;
  categories: CategoryCount[];
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cartCount,
  onSearch,
  categories,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery, selectedCategory);
    setActiveTab('products');
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: null },
    { id: 'products', label: 'All Products', icon: null },
    { id: 'data-quality', label: 'Data Quality Audit', icon: Database },
    { id: 'features', label: 'Feature Engineering', icon: Sliders },
    { id: 'analytics', label: 'EDA Analytics', icon: BarChart2 },
    { id: 'recommendations', label: 'AI Recommender (Bandit)', icon: Sparkles },
    { id: 'federated', label: 'Federated Learning', icon: GitMerge },
    { id: 'experiments', label: 'Experiments & Evaluation', icon: FlaskConical },
    { id: 'insights', label: 'Business Insights', icon: Lightbulb },
  ];

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Main Top Header: Amazon Dark Blue Navy */}
      <div className="bg-[#131921] text-white px-4 py-2.5 flex items-center justify-between gap-4">
        {/* Logo */}
        <div 
          onClick={() => setActiveTab('home')} 
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity flex-shrink-0"
        >
          <div className="w-10 h-10 rounded-full bg-white p-0.5 flex items-center justify-center shadow-md overflow-hidden flex-shrink-0">
            <img 
              src="/vit-logo.png" 
              alt="VIT Logo" 
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-1 font-bold text-lg tracking-tight">
              <span>VITmart</span>
              <span className="text-amber-400 text-xs px-1.5 py-0.5 rounded bg-amber-400/20 font-semibold border border-amber-400/30">AI</span>
            </div>
            <div className="text-[10px] text-gray-300 tracking-wide font-normal">
              Product Intelligence & Adaptive Pricing
            </div>
          </div>
        </div>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl flex items-center">
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-100 text-gray-800 text-xs font-medium py-2.5 pl-3 pr-7 rounded-l-md border-r border-gray-300 focus:outline-none focus:ring-1 focus:ring-amber-500 appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category} ({c.count})
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-3 pointer-events-none text-gray-500" />
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 1,351 Amazon products by title, category, or features..."
            className="w-full py-2 px-3 text-sm text-gray-900 bg-white focus:outline-none"
          />

          <button
            type="submit"
            className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-5 py-2.5 rounded-r-md transition-colors flex items-center justify-center font-semibold"
            title="Search Products"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>

        {/* Right Section: Dataset Badge & Cart */}
        <div className="flex items-center gap-4 flex-shrink-0 text-xs">
          <div className="hidden lg:flex flex-col text-right">
            <span className="text-gray-400 text-[10px]">Verified Catalog</span>
            <span className="font-bold text-white flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> 1,465 Records
            </span>
          </div>

          {/* Cart Pill */}
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-md border transition-all ${
              activeTab === 'cart'
                ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                : 'border-gray-700 hover:border-gray-500 text-white'
            }`}
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] font-black rounded-full h-4 w-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="hidden sm:inline font-medium">Cart</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Header: Amazon Dark Slate */}
      <nav className="bg-[#232f3e] text-gray-200 px-4 py-1.5 flex items-center gap-1 overflow-x-auto text-xs font-medium scrollbar-thin">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                  : 'hover:bg-slate-700 text-gray-200'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
