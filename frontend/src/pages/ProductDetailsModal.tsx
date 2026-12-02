import React, { useState, useEffect } from 'react';
import { 
  X, Star, ShoppingCart, Sparkles, ExternalLink, Tag, 
  ShieldCheck, Info, CheckCircle2, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { Product, BanditRecommendationResponse } from '../types';

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product) => void;
  onNavigateToBandit: (product: Product) => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onNavigateToBandit,
}) => {
  const [rec, setRec] = useState<BanditRecommendationResponse | null>(null);
  const [loadingRec, setLoadingRec] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    setImgError(false);
    setAdded(false);

    const fetchRec = async () => {
      try {
        setLoadingRec(true);
        const res = await fetch(`/api/recommendations?product_id=${product.product_id}`);
        const data = await res.json();
        setRec(data);
      } catch (err) {
        console.error('Error fetching recommendation:', err);
      } finally {
        setLoadingRec(false);
      }
    };

    fetchRec();
  }, [product]);

  if (!product) return null;

  const categoryBreadcrumbs = product.category.split('|');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Breadcrumb Hierarchy */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500 pr-8">
            {categoryBreadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                <span className="hover:text-amber-600 transition-colors font-medium">
                  {crumb}
                </span>
                {idx < categoryBreadcrumbs.length - 1 && <span className="text-gray-300">/</span>}
              </React.Fragment>
            ))}
          </div>

          {/* Main Grid: Image + Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Image Column */}
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 flex flex-col items-center justify-center min-h-[320px]">
              {imgError || !product.img_link ? (
                <div className="w-full h-64 border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-gray-400 p-4 text-center">
                  <Tag className="w-12 h-12 text-gray-300 mb-2" />
                  <span className="text-xs font-bold text-gray-600">VITmart AI Image Placeholder</span>
                  <span className="text-[10px] text-gray-400 mt-1">Image URL is not reachable from this device.</span>
                </div>
              ) : (
                <img
                  src={product.img_link}
                  alt={product.product_name}
                  onError={() => setImgError(true)}
                  className="max-h-72 max-w-full object-contain"
                />
              )}

              <div className="mt-4 flex items-center justify-between w-full text-xs text-gray-400 border-t border-gray-200 pt-3">
                <span className="font-mono">ASIN: {product.product_id}</span>
                {product.product_link && (
                  <a
                    href={product.product_link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-600 hover:text-amber-700 font-semibold flex items-center gap-1 text-[11px]"
                  >
                    <span>View Amazon Listing</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Details Column */}
            <div className="space-y-4">
              <div>
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded">
                  {product.price_segment} Price Tier
                </span>
                <h1 className="text-lg font-bold text-gray-900 mt-2 leading-snug">
                  {product.product_name}
                </h1>
              </div>

              {/* Rating and Reviews */}
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center text-amber-500">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-gray-900 ml-1">{product.rating.toFixed(1)}</span>
                </div>
                <span className="text-gray-300">•</span>
                <span className="text-gray-500 font-medium">
                  {product.rating_count.toLocaleString()} customer ratings
                </span>
                {product.rating_count_imputed && (
                  <span className="bg-amber-50 text-amber-700 text-[10px] px-1.5 py-0.5 rounded border border-amber-200">
                    Median Imputed
                  </span>
                )}
              </div>

              {/* Pricing Callout */}
              <div className="bg-slate-50 p-4 rounded-xl border border-gray-200 space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-black text-gray-900">
                    ₹{product.discounted_price.toLocaleString()}
                  </span>
                  {product.actual_price > product.discounted_price && (
                    <span className="text-sm text-gray-400 line-through">
                      ₹{product.actual_price.toLocaleString()}
                    </span>
                  )}
                  <span className="bg-rose-600 text-white text-xs font-bold px-2 py-0.5 rounded">
                    {Math.round(product.discount_percentage)}% OFF
                  </span>
                </div>
                {product.savings_amount > 0 && (
                  <p className="text-xs text-emerald-700 font-semibold">
                    You save: ₹{product.savings_amount.toLocaleString()} ({Math.round(product.calculated_discount_percentage)}%)
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    onAddToCart(product);
                    setAdded(true);
                    setTimeout(() => setAdded(false), 1200);
                  }}
                  className={`flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm ${
                    added
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{added ? 'Added to Cart!' : 'Add to Cart'}</span>
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onNavigateToBandit(product);
                  }}
                  className="py-3 px-4 rounded-lg font-bold text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 flex items-center gap-2 transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Bandit Simulation</span>
                </button>
              </div>

              {/* Product Catalog Notice */}
              <div className="bg-slate-50 border border-slate-200 text-slate-700 text-[11px] p-3 rounded-lg flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Catalog Data:</strong> Pricing, ratings, and descriptions reflect historical catalog benchmarks.
                </span>
              </div>
            </div>
          </div>

          {/* About Product Section */}
          <div className="border-t border-gray-100 pt-5 space-y-2">
            <h3 className="font-bold text-sm text-gray-900">About This Product</h3>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line bg-gray-50/50 p-4 rounded-lg border border-gray-100">
              {product.about_product || 'No detailed description available in dataset.'}
            </p>
          </div>

          {/* Contextual Bandit Instant Evaluation Widget */}
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Contextual Thompson Sampling Assessment</span>
              </h3>
              <span className="text-[11px] text-gray-500">
                Context: {product.main_category} • {product.price_segment} Tier
              </span>
            </div>

            {loadingRec ? (
              <div className="h-20 flex items-center justify-center text-xs text-gray-400 bg-indigo-50/30 rounded-lg border border-indigo-100">
                Evaluating Bayesian posterior...
              </div>
            ) : rec ? (
              <div className="bg-indigo-50/40 border border-indigo-200 p-4 rounded-xl space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-600">Model Recommended Discount:</span>
                    <span className="text-sm font-black text-indigo-900 bg-indigo-100 px-2 py-0.5 rounded">
                      {rec.selected_tier}% Discount Tier
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-gray-600">
                    <span>Observed Catalog Tier: <strong>{rec.observed_historical_tier}%</strong></span>
                    <span>Historical Evidence: <strong>{rec.evidence_count} records</strong></span>
                  </div>
                </div>

                <p className="text-gray-700 leading-normal">
                  {rec.recommendation_rationale}
                </p>

                <div className="text-[10px] text-gray-500 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Uncertainty Score (Std Dev): <strong>{rec.uncertainty_score}</strong></span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
