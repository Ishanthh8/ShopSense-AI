import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetailsModal } from './pages/ProductDetailsModal';
import { DataQuality } from './pages/DataQuality';
import { FeatureEngineering } from './pages/FeatureEngineering';
import { Analytics } from './pages/Analytics';
import { Recommendations } from './pages/Recommendations';
import { FederatedLearning } from './pages/FederatedLearning';
import { Experiments } from './pages/Experiments';
import { Insights } from './pages/Insights';
import { Cart } from './pages/Cart';
import { Product, CartData, CategoryCount } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [cart, setCart] = useState<CartData>({
    items: [],
    total_items: 0,
    subtotal: 0,
    original_total: 0,
    total_savings: 0,
  });

  // Modal / Context state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeBanditProduct, setActiveBanditProduct] = useState<Product | null>(null);

  // Search state passed from Header
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Load initial categories & cart
  useEffect(() => {
    const initApp = async () => {
      try {
        const [catRes, cartRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/cart'),
        ]);
        const catData = await catRes.json();
        const cartData = await cartRes.json();
        setCategories(catData || []);
        setCart(cartData || { items: [], total_items: 0, subtotal: 0, original_total: 0, total_savings: 0 });
      } catch (err) {
        console.error('Error initializing application state:', err);
      }
    };
    initApp();
  }, []);

  const handleSearch = (query: string, category: string) => {
    setSearchQuery(query);
    setSelectedCategory(category);
    setActiveTab('products');
  };

  const handleAddToCart = async (product: Product) => {
    try {
      const res = await fetch('/api/cart/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: product.product_id, quantity: 1 }),
      });
      const updatedCart: CartData = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error('Error adding item to cart:', err);
    }
  };

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    try {
      const res = await fetch(`/api/cart/items/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      const updatedCart: CartData = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error('Error updating cart item quantity:', err);
    }
  };

  const handleRemoveFromCart = async (productId: string) => {
    try {
      const res = await fetch(`/api/cart/items/${productId}`, {
        method: 'DELETE',
      });
      const updatedCart: CartData = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error('Error removing item from cart:', err);
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await fetch('/api/cart', {
        method: 'DELETE',
      });
      const updatedCart: CartData = await res.json();
      setCart(updatedCart);
    } catch (err) {
      console.error('Error clearing cart:', err);
    }
  };

  const handleSimulateCheckout = async (customerName: string) => {
    try {
      const res = await fetch('/api/cart/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer_name: customerName }),
      });
      const order = await res.json();
      const updatedCart = await fetch('/api/cart').then((r) => r.json());
      setCart(updatedCart);
      return order;
    } catch (err) {
      console.error('Error simulating checkout:', err);
      return { success: false, message: 'Checkout simulation failed.' };
    }
  };

  const handleInspectAI = (product: Product) => {
    setActiveBanditProduct(product);
    setActiveTab('recommendations');
  };

  return (
    <div className="min-h-screen bg-[#eaeded] flex flex-col justify-between">
      {/* Top Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cartCount={cart.total_items}
        onSearch={handleSearch}
        categories={categories}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 flex-1">
        {activeTab === 'home' && (
          <Home
            setActiveTab={setActiveTab}
            onAddToCart={handleAddToCart}
            onViewDetails={setSelectedProduct}
            onInspectAI={handleInspectAI}
            onSelectCategory={(cat) => {
              setSelectedCategory(cat);
              setActiveTab('products');
            }}
          />
        )}

        {activeTab === 'products' && (
          <Products
            initialCategory={selectedCategory}
            initialSearch={searchQuery}
            onAddToCart={handleAddToCart}
            onViewDetails={setSelectedProduct}
            onInspectAI={handleInspectAI}
            categories={categories}
          />
        )}

        {activeTab === 'data-quality' && <DataQuality />}

        {activeTab === 'features' && <FeatureEngineering />}

        {activeTab === 'analytics' && <Analytics />}

        {activeTab === 'recommendations' && (
          <Recommendations
            categories={categories}
            activeProductContext={activeBanditProduct}
          />
        )}

        {activeTab === 'federated' && <FederatedLearning />}

        {activeTab === 'experiments' && <Experiments />}

        {activeTab === 'insights' && <Insights />}

        {activeTab === 'cart' && (
          <Cart
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onSimulateCheckout={handleSimulateCheckout}
            setActiveTab={setActiveTab}
          />
        )}
      </main>

      {/* Global Product Details Modal */}
      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onNavigateToBandit={(prod) => {
            setSelectedProduct(null);
            handleInspectAI(prod);
          }}
        />
      )}

      {/* Footer */}
      <footer className="bg-[#131921] text-gray-400 text-xs mt-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-gray-800 pb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-white p-0.5 flex items-center justify-center overflow-hidden flex-shrink-0">
                <img src="/vit-logo.png" alt="VIT Logo" className="w-full h-full object-contain" />
              </div>
              <span className="font-bold text-white text-sm">VITmart AI</span>
              <span className="text-[11px] text-gray-400">
                • Smarter shopping through product intelligence & adaptive discount optimization
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px]">
              <button onClick={() => setActiveTab('data-quality')} className="hover:text-amber-400">
                Data Quality Audit
              </button>
              <button onClick={() => setActiveTab('features')} className="hover:text-amber-400">
                Feature Engineering
              </button>
              <button onClick={() => setActiveTab('analytics')} className="hover:text-amber-400">
                EDA Dashboard
              </button>
              <button onClick={() => setActiveTab('recommendations')} className="hover:text-amber-400">
                Contextual Bandit
              </button>
              <button onClick={() => setActiveTab('federated')} className="hover:text-amber-400">
                Federated Learning
              </button>
              <button onClick={() => setActiveTab('experiments')} className="hover:text-amber-400">
                Performance Evaluation
              </button>
              <button onClick={() => setActiveTab('insights')} className="hover:text-amber-400">
                Business Insights
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-2">
            <span>
              VITmart AI • Production-grade e-commerce intelligence & pricing analytics
            </span>
            <span>
              All catalog records sourced from Kaggle Amazon dataset • Real-time Thompson Sampling & FedAvg
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
