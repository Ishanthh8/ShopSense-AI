import React, { useEffect, useState } from 'react';
import { 
  Sliders, Code, CheckCircle, AlertCircle, 
  HelpCircle, Sparkles, BookOpen, Layers, Terminal 
} from 'lucide-react';
import { FeatureMeta } from '../types';

export const FeatureEngineering: React.FC = () => {
  const [features, setFeatures] = useState<FeatureMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFeature, setSelectedFeature] = useState<FeatureMeta | null>(null);

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/features');
        const data = await res.json();
        setFeatures(data.features || []);
        if (data.features && data.features.length > 0) {
          setSelectedFeature(data.features[0]);
        }
      } catch (err) {
        console.error('Error fetching features:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatures();
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
            Phase 2 of Pipeline
          </span>
          <span className="text-xs text-gray-400">•</span>
          <span className="text-xs text-gray-500 font-mono">12 Engineered Features</span>
        </div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Data Cleaning Transformations & Feature Dictionary
        </h1>
        <p className="text-xs text-gray-500 mt-1 max-w-3xl leading-relaxed">
          Transforming unstructured string columns into validated numerical, categorical, and bounded reward representations. 
          Every feature includes an explicit mathematical formula, clear design purpose, intended usage, and scientific limitations.
        </p>
      </div>

      {/* Cleaning Methodology Callouts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-[11px]">1</span>
            <span>Numeric Normalization</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Stripped currency glyphs (<code>₹</code>), percentages (<code>%</code>), and thousands separators (<code>,</code>). 
            Cast strings to standard <code>float64</code> and <code>int64</code>.
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-[11px]">2</span>
            <span>Median Imputation</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Imputed 2 missing review counts using category median (5,179). Corrupted rating <code>'|'</code> in row 1279 
            imputed with Home & Kitchen median (4.0). Preserved flags: <code>rating_imputed</code>.
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-gray-900">
            <span className="w-5 h-5 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-[11px]">3</span>
            <span>Bounded Reward Score</span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            Formulated normalized target: <code className="text-[10px] bg-slate-100 px-1 py-0.5 rounded">0.5·rating_norm + 0.5·log_engagement_norm</code> 
            in [0, 1] avoiding domination by viral products with 50,000+ reviews.
          </p>
        </div>
      </div>

      {/* Main Feature Dictionary View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left: Feature List */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 space-y-2">
          <h2 className="font-bold text-sm text-gray-900 px-2 pb-2 border-b border-gray-100 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-amber-500" />
            <span>Feature Dictionary Index ({features.length})</span>
          </h2>

          <div className="space-y-1">
            {features.map((f) => (
              <button
                key={f.feature_name}
                onClick={() => setSelectedFeature(f)}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-medium transition-all flex items-center justify-between ${
                  selectedFeature?.feature_name === f.feature_name
                    ? 'bg-amber-400 text-slate-950 font-bold shadow-xs'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span className="font-mono">{f.feature_name}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">{f.data_type.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected Feature Details */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
          {selectedFeature ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                <div>
                  <h3 className="text-lg font-black text-gray-900 font-mono">
                    {selectedFeature.feature_name}
                  </h3>
                  <span className="text-xs text-gray-500">{selectedFeature.data_type}</span>
                </div>
                <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200">
                  Engineered Feature
                </span>
              </div>

              {/* Mathematical Formula */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-amber-500" />
                  <span>Mathematical Formula / Logic</span>
                </span>
                <div className="bg-slate-900 text-amber-300 font-mono text-xs p-3 rounded-lg border border-slate-800 overflow-x-auto">
                  {selectedFeature.formula}
                </div>
              </div>

              {/* Purpose */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-700">Design Purpose</span>
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-200">
                  {selectedFeature.purpose}
                </p>
              </div>

              {/* Usage in Project */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-gray-700">Usage in Machine Learning & Analytics</span>
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-200">
                  {selectedFeature.usage}
                </p>
              </div>

              {/* Scientific Limitations */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>Known Scientific Limitations & Edge Cases</span>
                </span>
                <p className="text-xs text-rose-900 leading-relaxed bg-rose-50/70 p-3 rounded-lg border border-rose-200">
                  {selectedFeature.limitations}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 text-xs">
              Select a feature from the index to view its complete specification.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
