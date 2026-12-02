import React, { useEffect, useState } from 'react';
import { 
  Lightbulb, TrendingUp, AlertTriangle, CheckCircle2, 
  ArrowRight, ShieldCheck, Compass, DollarSign, Target 
} from 'lucide-react';
import { InsightItem } from '../types';

export const Insights: React.FC = () => {
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/insights');
        const data = await res.json();
        setInsights(data.insights || []);
      } catch (err) {
        console.error('Error fetching insights:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-gray-500">Synthesizing evidence-based business insights...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              Phase 6 of Pipeline
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-mono">Prescriptive Analytics</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Business Insights & Strategic Recommendations
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Data-backed findings derived from our exploratory analytics and bandit evaluations, accompanied by 
            empirical metrics, explicit evidence limitations, and concrete commercial actions.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 self-start md:self-auto font-medium">
          <span>Actionable Intelligence:</span>
          <strong className="block text-slate-900 font-bold">{insights.length} Empirical Insights Verified</strong>
        </div>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {insights.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4 hover:border-amber-400 transition-colors flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded border border-amber-200">
                  {item.category}
                </span>
                <span className="text-xs font-mono font-bold text-gray-400">Insight #{item.id}</span>
              </div>

              <h2 className="text-sm font-bold text-gray-900 leading-snug">
                {item.finding}
              </h2>

              {/* Supporting Metric Pill */}
              <div className="bg-slate-50 border border-gray-200 rounded-lg p-2.5 text-xs">
                <span className="text-gray-500 font-medium block text-[10px] uppercase tracking-wider mb-0.5">
                  Supporting Empirical Evidence:
                </span>
                <span className="font-mono font-bold text-indigo-900">
                  {item.supporting_metric}
                </span>
              </div>

              {/* Evidence Limitation */}
              <div className="bg-rose-50/60 border border-rose-200 rounded-lg p-2.5 text-xs text-rose-900 space-y-0.5">
                <span className="font-bold flex items-center gap-1 text-[10px] text-rose-800 uppercase tracking-wider">
                  <AlertTriangle className="w-3 h-3 text-rose-600" /> Evidence Limitation & Boundary:
                </span>
                <p className="text-[11px] leading-relaxed text-rose-950">
                  {item.evidence_limitation}
                </p>
              </div>
            </div>

            {/* Suggested Business Action */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 text-xs text-emerald-950 space-y-1">
              <span className="font-bold flex items-center gap-1.5 text-emerald-900 text-xs">
                <Target className="w-4 h-4 text-emerald-700" /> Suggested Strategic Action:
              </span>
              <p className="text-[11px] leading-relaxed text-emerald-900 font-medium">
                {item.business_action}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
