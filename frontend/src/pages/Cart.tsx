import React, { useState } from 'react';
import { 
  ShoppingCart, Trash2, Plus, Minus, ArrowRight, 
  ShieldCheck, CheckCircle2, AlertCircle, PackageCheck 
} from 'lucide-react';
import { CartData, CartItem } from '../types';

interface CartProps {
  cart: CartData;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onSimulateCheckout: (name: string) => Promise<any>;
  setActiveTab: (tab: string) => void;
}

export const Cart: React.FC<CartProps> = ({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSimulateCheckout,
  setActiveTab,
}) => {
  const [checkoutModal, setCheckoutModal] = useState<any>(null);
  const [customerName, setCustomerName] = useState('Demo Customer');
  const [checkingOut, setCheckingOut] = useState(false);

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      const res = await onSimulateCheckout(customerName);
      if (res.success) {
        setCheckoutModal(res);
      }
    } catch (err) {
      console.error('Error during simulated checkout:', err);
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-amber-500" />
            <span>Interactive Shopping Cart Simulation</span>
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Persisted via SQLite • Uses authentic listed prices, discounts, and calculated savings from <code className="font-mono text-amber-700">amazon.csv</code>.
          </p>
        </div>

        {cart.total_items > 0 && (
          <button
            onClick={onClearCart}
            className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {cart.total_items === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto text-gray-400">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">Your shopping cart is empty</h2>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
              Explore our Amazon product intelligence catalog to add items and simulate discount savings calculations.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('products')}
            className="bg-amber-400 hover:bg-amber-500 text-slate-950 px-6 py-2.5 rounded-lg font-bold text-xs shadow-sm transition-all"
          >
            Explore Catalog Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-3">
            {cart.items.map((item) => (
              <div
                key={item.product_id}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-16 h-16 bg-gray-50 rounded-lg p-2 border border-gray-100 flex items-center justify-center flex-shrink-0">
                    {item.img_link ? (
                      <img
                        src={item.img_link}
                        alt={item.product_name}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] font-bold text-gray-400">ASIN</span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xs font-bold text-gray-900 line-clamp-1 title-clamp" title={item.product_name}>
                      {item.product_name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-gray-900">
                        ₹{item.discounted_price.toLocaleString()}
                      </span>
                      {item.actual_price > item.discounted_price && (
                        <span className="text-[11px] text-gray-400 line-through">
                          ₹{item.actual_price.toLocaleString()}
                        </span>
                      )}
                      <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-1.5 py-0.2 rounded">
                        {Math.round(item.discount_percentage)}% OFF
                      </span>
                    </div>
                    {item.savings > 0 && (
                      <span className="text-[10px] text-emerald-700 font-semibold block">
                        Saved: ₹{item.savings.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-gray-50 text-xs">
                    <button
                      onClick={() => onUpdateQuantity(item.product_id, item.quantity - 1)}
                      className="p-1.5 hover:bg-gray-200 transition-colors text-gray-700"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-3 font-mono font-bold text-gray-900">{item.quantity}</span>
                    <button
                      onClick={() => onUpdateQuantity(item.product_id, item.quantity + 1)}
                      className="p-1.5 hover:bg-gray-200 transition-colors text-gray-700"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <span className="text-sm font-black text-gray-900 font-mono block">
                      ₹{item.total_price.toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.product_id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Summary & Simulated Checkout Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-5">
            <h2 className="font-bold text-base text-gray-900 border-b border-gray-100 pb-3">
              Order Summary
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Total Items</span>
                <span className="font-mono font-bold text-gray-900">{cart.total_items}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Original Catalog Price</span>
                <span className="font-mono line-through text-gray-400">₹{cart.original_total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Calculated Dataset Savings</span>
                <span className="font-mono">-₹{cart.total_savings.toLocaleString()}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-sm font-black text-gray-900">
                <span>Subtotal (Payable)</span>
                <span className="font-mono text-lg text-slate-900">₹{cart.subtotal.toLocaleString()}</span>
              </div>
            </div>

            {/* Order Simulation Notice */}
            <div className="bg-blue-50 text-blue-900 text-[11px] p-3 rounded-lg border border-blue-200 space-y-1">
              <strong className="block font-bold">Checkout Simulation:</strong>
              <p className="leading-tight text-blue-800">
                Demonstrates dynamic subtotal and savings aggregation. Instant order placement without external payment gateway processing.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Customer Name:
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <button
                onClick={handleCheckout}
                disabled={checkingOut}
                className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 py-3 rounded-lg font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
              >
                <PackageCheck className="w-4 h-4" />
                <span>{checkingOut ? 'Generating Simulated Receipt...' : 'Simulate Order Checkout'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Order Confirmation Modal */}
      {checkoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-gray-900">
                Simulated Order Confirmed!
              </h2>
              <span className="text-xs font-mono font-bold bg-gray-100 text-gray-700 px-3 py-1 rounded">
                Order Reference: {checkoutModal.order_id}
              </span>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-gray-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Customer:</span>
                <span className="font-bold text-gray-900">{checkoutModal.customer_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Items Ordered:</span>
                <span className="font-bold text-gray-900">{checkoutModal.total_items} items</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Price:</span>
                <span className="font-bold font-mono text-gray-900">₹{checkoutModal.final_subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Total Catalog Savings:</span>
                <span className="font-mono">₹{checkoutModal.total_savings.toLocaleString()}</span>
              </div>
            </div>

            <p className="text-[11px] text-gray-500 text-center italic">
              {checkoutModal.disclaimer}
            </p>

            <button
              onClick={() => {
                setCheckoutModal(null);
                setActiveTab('products');
              }}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg font-bold text-xs transition-colors"
            >
              Back to Catalog
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
