import React, { useState } from 'react';
import { Star, ShoppingCart, Sparkles, ExternalLink, Tag, ShieldCheck } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onInspectAI: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onViewDetails,
  onInspectAI,
}) => {
  const [imgError, setImgError] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const renderStars = (rating: number) => {
    const full = Math.floor(rating);
    const hasHalf = rating - full >= 0.5;
    return (
      <div className="flex items-center text-amber-500">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`w-3.5 h-3.5 ${
              i < full
                ? 'fill-amber-400 text-amber-400'
                : i === full && hasHalf
                ? 'fill-amber-400/50 text-amber-400'
                : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div 
      onClick={() => onViewDetails(product)}
      className="bg-white rounded-lg border border-gray-200 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer group relative"
    >
      {/* Category Pill & ID Header */}
      <div className="p-3 pb-0 flex items-center justify-between text-[11px] text-gray-500">
        <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium truncate max-w-[150px]">
          {product.main_category}
        </span>
        <span className="font-mono text-gray-400 text-[10px]">
          {product.product_id}
        </span>
      </div>

      {/* Product Image */}
      <div className="h-44 p-4 flex items-center justify-center bg-white relative overflow-hidden">
        {imgError || !product.img_link ? (
          <div className="w-full h-full bg-slate-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center text-gray-400 p-2 text-center">
            <Tag className="w-8 h-8 text-gray-300 mb-1" />
            <span className="text-[11px] font-medium text-gray-500">VITmart AI</span>
            <span className="text-[9px] text-gray-400">Dataset Image Placeholder</span>
          </div>
        ) : (
          <img
            src={product.img_link}
            alt={product.product_name}
            onError={() => setImgError(true)}
            className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        )}

        {/* Discount Badge */}
        {product.discount_percentage > 0 && (
          <div className="absolute top-2 left-2 bg-rose-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded shadow-sm">
            {Math.round(product.discount_percentage)}% OFF
          </div>
        )}

        {/* Price Segment Badge */}
        <div className="absolute bottom-2 right-2 bg-slate-900/80 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
          {product.price_segment} Tier
        </div>
      </div>

      {/* Content Section */}
      <div className="p-3.5 flex-1 flex flex-col justify-between border-t border-gray-100">
        <div>
          {/* Title */}
          <h3 className="text-xs font-medium text-gray-900 line-clamp-2 hover:text-amber-600 transition-colors title-clamp leading-snug mb-1.5" title={product.product_name}>
            {product.product_name}
          </h3>

          {/* Ratings & Reviews */}
          <div className="flex items-center gap-1.5 mb-2">
            {renderStars(product.rating)}
            <span className="text-xs font-bold text-gray-800">{product.rating.toFixed(1)}</span>
            <span className="text-[11px] text-gray-400">
              ({product.rating_count.toLocaleString()})
            </span>
          </div>

          {/* Pricing Row */}
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-lg font-black text-slate-900">
              ₹{product.discounted_price.toLocaleString()}
            </span>
            {product.actual_price > product.discounted_price && (
              <span className="text-xs text-gray-400 line-through">
                ₹{product.actual_price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Savings Callout */}
          {product.savings_amount > 0 && (
            <div className="text-[11px] text-emerald-700 font-semibold mb-2">
              Save ₹{product.savings_amount.toLocaleString()} ({Math.round(product.calculated_discount_percentage)}%)
            </div>
          )}

          {/* Algorithmic Reward Score Pill */}
          <div className="flex items-center justify-between text-[10px] bg-slate-50 border border-gray-200 rounded px-2 py-1 mb-3">
            <span className="text-gray-500 font-medium">Reward Score (TS):</span>
            <span className="font-mono font-bold text-indigo-700">{product.reward_score.toFixed(3)}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={handleAdd}
            className={`py-1.5 px-2 rounded text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${
              addedAnimation
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-400 hover:bg-amber-500 text-slate-950'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{addedAnimation ? 'Added!' : 'Add to Cart'}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onInspectAI(product);
            }}
            className="py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded text-xs font-semibold transition-colors flex items-center justify-center gap-1"
            title="Inspect Contextual Bandit Discount Recommendation"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Bandit Rec</span>
          </button>
        </div>
      </div>
    </div>
  );
};
