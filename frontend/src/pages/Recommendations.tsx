import React, { useEffect, useState } from 'react';
import { 
  Sparkles, RotateCcw, Play, ShieldAlert, ShieldCheck, 
  HelpCircle, Info, CheckCircle2, AlertTriangle, ArrowRight, Activity 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, ErrorBar, Cell 
} from 'recharts';
import { BanditRecommendationResponse, BanditArmDetail, CategoryCount } from '../types';

interface RecommendationsProps {
  categories: CategoryCount[];
  activeProductContext?: any;
}

export const Recommendations: React.FC<RecommendationsProps> = ({
  categories,
  activeProductContext,
}) => {
  const [category, setCategory] = useState<string>(activeProductContext?.main_category || 'Electronics');
  const [priceSegment, setPriceSegment] = useState<string>(activeProductContext?.price_segment || 'Medium');
  const [rec, setRec] = useState<BanditRecommendationResponse | null>(null);
  const [simulationLog, setSimulationLog] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stepLoading, setStepLoading] = useState(false);

  const fetchRecommendation = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        category,
        price_segment: priceSegment,
      });
      if (activeProductContext?.product_id) {
        params.append('product_id', activeProductContext.product_id);
      }

      const res = await fetch(`/api/recommendations?${params.toString()}`);
      const data: BanditRecommendationResponse = await res.json();
      setRec(data);
    } catch (err) {
      console.error('Error fetching recommendation:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendation();
  }, [category, priceSegment]);

  const handleStepSimulation = async () => {
    try {
      setStepLoading(true);
      const res = await fetch('/api/bandit/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, price_segment: priceSegment }),
      });
      const data = await res.json();
      setRec(data.recommendation);
      setSimulationLog((prev) => [data.step_record, ...prev.slice(0, 19)]);
    } catch (err) {
      console.error('Error stepping simulation:', err);
    } finally {
      setStepLoading(false);
    }
  };

  const handleResetSimulation = async () => {
    try {
      setLoading(true);
      await fetch('/api/bandit/reset', { method: 'POST' });
      setSimulationLog([]);
      await fetchRecommendation();
    } catch (err) {
      console.error('Error resetting simulation:', err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = rec?.arm_evaluations.map((arm) => ({
    armLabel: `${arm.arm_tier}%`,
    armTier: arm.arm_tier,
    sample: arm.thompson_sample,
    mean: arm.empirical_mean,
    lower: arm.credible_interval_lower,
    upper: arm.credible_interval_upper,
    hasSupport: arm.has_historical_support,
    count: arm.historical_count,
    isRecommended: arm.arm_tier === rec.selected_tier,
  })) || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              Phase 4 of Pipeline
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-mono">Thompson Sampling MAB</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Adaptive Discount Recommender (Contextual Multi-Armed Bandit)
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Formulated as an <strong>Offline Historical-Proxy Bandit</strong>. Evaluates discrete candidate discount tiers 
            using Bayesian Beta-Bernoulli conjugate updating over a normalized rating-engagement objective.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            onClick={handleStepSimulation}
            disabled={stepLoading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>{stepLoading ? 'Sampling...' : 'Step Simulation'}</span>
          </button>

          <button
            onClick={handleResetSimulation}
            disabled={loading}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors"
            title="Reset Bandit to Initial Historical State"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Critical Methodological Disclaimer */}
      <div className="bg-indigo-50/70 border border-indigo-200 text-indigo-950 p-4 rounded-xl text-xs flex items-start gap-3 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block font-bold">Offline Historical-Proxy Methodology & Counterfactual Bounds</strong>
          <p className="leading-relaxed text-indigo-900 text-[11px]">
            The Amazon dataset is a static historical cross-section. It does <strong>not</strong> observe what would have 
            occurred had a product been offered at an unobserved discount tier (counterfactual feedback). 
            Our system clearly identifies whether candidate discount tiers have <em>empirical historical support</em> 
            or represent <em>exploratory counterfactual arms</em> with wide Bayesian credible intervals.
          </p>
        </div>
      </div>

      {/* Interactive Context Selector */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-sm text-gray-900 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Select Product Context to Query Bandit Policy</span>
          </h2>
          {activeProductContext && (
            <span className="text-[11px] bg-amber-50 text-amber-800 font-medium px-2 py-0.5 rounded border border-amber-200">
              Anchored to Catalog Item: {activeProductContext.product_name?.substring(0, 30)}...
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Product Category Context</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-xs py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 bg-white"
            >
              {categories.map((c) => (
                <option key={c.category} value={c.category}>
                  {c.category} ({c.count} listings)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">Price Segment Context</label>
            <select
              value={priceSegment}
              onChange={(e) => setPriceSegment(e.target.value)}
              className="w-full text-xs py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500 bg-white"
            >
              <option value="Low">Low (&lt; ₹500)</option>
              <option value="Medium">Medium (₹500 - ₹2,000)</option>
              <option value="High">High (&gt; ₹2,000)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Recommender Output Card */}
      {rec && (
        <div className="bg-gradient-to-r from-[#131921] to-[#232f3e] text-white p-6 rounded-2xl shadow-lg border border-gray-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-800 pb-4">
            <div>
              <span className="text-amber-400 font-bold text-xs uppercase tracking-wider block mb-1">
                Policy Recommendation Decision
              </span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-white">
                  {rec.selected_tier}% Discount Tier
                </span>
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                  rec.has_historical_support 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}>
                  {rec.has_historical_support ? 'Supported by Historical Data' : 'Exploratory Counterfactual (0 Historical Rows)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-gray-300">
              <div className="text-right">
                <span className="text-gray-400 block text-[10px]">Estimated Mean Reward</span>
                <span className="font-mono text-base font-bold text-amber-300">{rec.estimated_reward}</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 block text-[10px]">Historical Evidence Count</span>
                <span className="font-mono text-base font-bold text-white">{rec.evidence_count} items</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 block text-[10px]">Posterior Uncertainty (Std)</span>
                <span className="font-mono text-base font-bold text-indigo-300">{rec.uncertainty_score}</span>
              </div>
            </div>
          </div>

          <p className="text-gray-300 text-xs leading-relaxed max-w-4xl">
            {rec.recommendation_rationale}
          </p>
        </div>
      )}

      {/* Arm Evaluation Visualization */}
      {rec && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-gray-900">
                Thompson Sampling Arm Posterior Samples: θ ~ Beta(α, β)
              </h3>
              <p className="text-xs text-gray-500">
                The arm with the highest stochastic Thompson sample is selected for execution.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-indigo-700 font-semibold">
                <span className="w-3 h-3 rounded-full bg-amber-400" /> Selected Arm
              </span>
              <span className="flex items-center gap-1.5 text-gray-500">
                <span className="w-3 h-3 rounded-full bg-indigo-500" /> Candidate Arms
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="armLabel" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} />
                <Tooltip 
                  formatter={(val: any) => [val, 'Thompson Sample θ']}
                  labelFormatter={(l) => `Discount Tier: ${l}`}
                />
                <Bar dataKey="sample" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isRecommended ? '#ff9900' : '#6366f1'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Candidate Arms Specification Table */}
      {rec && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-5 space-y-3">
          <h3 className="font-bold text-sm text-gray-900">
            Bayesian Beta Conjugate Posterior Parameters across Candidate Arms
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <th className="py-2.5 px-3 font-bold">Arm (Discount %)</th>
                  <th className="py-2.5 px-3 font-bold text-center">Historical Support</th>
                  <th className="py-2.5 px-3 font-bold text-right">Historical Count (N)</th>
                  <th className="py-2.5 px-3 font-bold text-right">Alpha (α)</th>
                  <th className="py-2.5 px-3 font-bold text-right">Beta (β)</th>
                  <th className="py-2.5 px-3 font-bold text-right">Posterior Mean</th>
                  <th className="py-2.5 px-3 font-bold text-center">95% Credible Interval</th>
                  <th className="py-2.5 px-3 font-bold text-right">Thompson Sample (θ)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800 font-mono text-[11px]">
                {rec.arm_evaluations.map((arm) => (
                  <tr 
                    key={arm.arm_tier} 
                    className={`hover:bg-indigo-50/20 transition-colors ${
                      arm.arm_tier === rec.selected_tier ? 'bg-amber-50/50 font-bold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-sans font-bold flex items-center gap-1.5">
                      {arm.arm_tier === rec.selected_tier && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                      )}
                      <span>{arm.arm_tier}% OFF</span>
                    </td>
                    <td className="py-2.5 px-3 text-center font-sans">
                      {arm.has_historical_support ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded font-bold">
                          Supported ({arm.historical_count})
                        </span>
                      ) : (
                        <span className="bg-gray-100 text-gray-500 text-[10px] px-2 py-0.5 rounded font-bold">
                          Unsupported
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">{arm.historical_count}</td>
                    <td className="py-2.5 px-3 text-right text-indigo-700">{arm.alpha}</td>
                    <td className="py-2.5 px-3 text-right text-indigo-700">{arm.beta_param}</td>
                    <td className="py-2.5 px-3 text-right text-gray-900 font-bold">{arm.empirical_mean}</td>
                    <td className="py-2.5 px-3 text-center text-gray-500">
                      [{arm.credible_interval_lower}, {arm.credible_interval_upper}]
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-amber-600">
                      {arm.thompson_sample}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sequential Interaction Logs */}
      {simulationLog.length > 0 && (
        <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-amber-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>Live Step-by-Step Simulation Interaction History ({simulationLog.length} rounds)</span>
            </h3>
            <span className="text-[10px] text-gray-400 font-mono">Bayesian Updates Persisted</span>
          </div>

          <div className="overflow-x-auto max-h-48 overflow-y-auto">
            <table className="w-full text-left text-[11px] font-mono text-gray-300">
              <thead>
                <tr className="border-b border-gray-700 text-gray-400">
                  <th className="py-1 px-2">Step</th>
                  <th className="py-1 px-2">Context</th>
                  <th className="py-1 px-2">Selected Arm</th>
                  <th className="py-1 px-2">Proxy Reward</th>
                  <th className="py-1 px-2">Posterior (α, β)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {simulationLog.map((log) => (
                  <tr key={log.step}>
                    <td className="py-1.5 px-2 text-amber-400 font-bold">#{log.step}</td>
                    <td className="py-1.5 px-2 font-sans">{log.category} ({log.price_segment})</td>
                    <td className="py-1.5 px-2 text-white font-bold">{log.selected_arm}%</td>
                    <td className="py-1.5 px-2 text-emerald-400 font-bold">{log.simulated_reward}</td>
                    <td className="py-1.5 px-2 text-gray-400">α={log.updated_alpha}, β={log.updated_beta}</td>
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
