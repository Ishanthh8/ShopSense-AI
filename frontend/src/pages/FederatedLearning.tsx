import React, { useEffect, useState } from 'react';
import { 
  GitMerge, Play, ShieldAlert, ShieldCheck, 
  Layers, Users, CheckCircle2, TrendingDown, Info 
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, Legend 
} from 'recharts';
import { FederatedTrainResponse } from '../types';

export const FederatedLearning: React.FC = () => {
  const [rounds, setRounds] = useState(6);
  const [localEpochs, setLocalEpochs] = useState(5);
  const [lr, setLr] = useState(0.05);
  const [data, setData] = useState<FederatedTrainResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runTraining = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/federated/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rounds,
          local_epochs: localEpochs,
          learning_rate: lr,
        }),
      });
      const result: FederatedTrainResponse = await res.json();
      setData(result);
    } catch (err) {
      console.error('Error running federated training:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runTraining();
  }, []);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
              Phase 5 of Pipeline
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-mono">Category-Partitioned FedAvg</span>
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">
            Federated Learning Multi-Client Simulation
          </h1>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            Collaborative model optimization across category-partitioned simulated clients using Federated Averaging (FedAvg). 
            Evaluates cross-category generalization without centralizing raw product listings.
          </p>
        </div>

        {/* Train Trigger */}
        <button
          onClick={runTraining}
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 self-start md:self-auto"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>{loading ? 'Training Rounds...' : 'Run Federated Training'}</span>
        </button>
      </div>

      {/* Critical Scientific Note on Federated Privacy */}
      <div className="bg-amber-50/70 border border-amber-200 text-amber-950 p-4 rounded-xl text-xs flex items-start gap-3 shadow-xs">
        <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="block font-bold">Research Qualification: Client Simulation & Privacy Boundaries</strong>
          <p className="leading-relaxed text-amber-900 text-[11px]">
            The 4 clients in this experiment represent synthetic category partitions (Electronics, Computers, Home&Kitchen, Office) 
            of a single public dataset. While FedAvg avoids sharing raw listing records, standard FedAvg 
            <strong> does NOT provide mathematical differential privacy</strong> (e.g. gradient reconstruction attacks are theoretically possible) 
            without supplementary mechanisms like DP-SGD or Secure Multiparty Aggregation.
          </p>
        </div>
      </div>

      {/* Training Configuration Panel */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <h2 className="font-bold text-sm text-gray-900 flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span>Federated Training Hyperparameters</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
          <div>
            <div className="flex justify-between font-bold text-gray-700 mb-1">
              <span>Federated Rounds (T)</span>
              <span className="text-emerald-700">{rounds} Rounds</span>
            </div>
            <input
              type="range"
              min="2"
              max="12"
              value={rounds}
              onChange={(e) => setRounds(parseInt(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[10px] text-gray-400">Number of server aggregation cycles</span>
          </div>

          <div>
            <div className="flex justify-between font-bold text-gray-700 mb-1">
              <span>Local Epochs (E)</span>
              <span className="text-emerald-700">{localEpochs} Epochs</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={localEpochs}
              onChange={(e) => setLocalEpochs(parseInt(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[10px] text-gray-400">Gradient steps per client prior to aggregation</span>
          </div>

          <div>
            <div className="flex justify-between font-bold text-gray-700 mb-1">
              <span>Learning Rate (η)</span>
              <span className="text-emerald-700">{lr}</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.2"
              step="0.01"
              value={lr}
              onChange={(e) => setLr(parseFloat(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <span className="text-[10px] text-gray-400">Client gradient step size</span>
          </div>
        </div>
      </div>

      {/* Simulated Clients Grid */}
      {data && (
        <section>
          <h3 className="font-bold text-sm text-gray-900 mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Simulated Autonomous Clients (Category Partitions)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data.clients.map((c, idx) => (
              <div key={c.client_id} className="bg-white border border-gray-200 p-4 rounded-xl shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded">
                    Client {idx + 1}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-700">
                    {c.training_samples} records
                  </span>
                </div>
                <h4 className="font-bold text-xs text-gray-900">{c.category}</h4>
                <p className="text-[11px] text-gray-500">
                  Keeps raw product records local; computes gradient updates over local inventory.
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Round-by-Round Convergence Chart */}
      {data && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-gray-900">
                Global Model Convergence on Holdout Test Split Across Rounds
              </h3>
              <p className="text-xs text-gray-500">
                Tracking Test Mean Squared Error (MSE) and Mean Absolute Error (MAE) evaluated after each FedAvg step.
              </p>
            </div>
            <div className="text-right text-xs">
              <span className="text-gray-400 block text-[10px]">Final Test MAE</span>
              <span className="font-mono text-base font-bold text-emerald-600">
                {data.round_history[data.round_history.length - 1]?.global_mae}
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.round_history} margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="round_idx" tick={{ fontSize: 10 }} label={{ value: 'FedAvg Round', position: 'insideBottom', offset: -10, fontSize: 11 }} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
                <Tooltip 
                  formatter={(val: any, name: any) => [val, name === 'global_loss' ? 'Test MSE' : 'Test MAE']}
                  labelFormatter={(l) => `Round ${l}`}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="global_loss" name="Global Test MSE" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="global_mae" name="Global Test MAE" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Benchmark Model Comparison Table */}
      {data && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-5 space-y-3">
          <div>
            <h3 className="font-bold text-sm text-gray-900">
              Federated vs. Local-Only vs. Centralized Benchmark Comparison Table
            </h3>
            <p className="text-xs text-gray-500">
              Evaluates whether collaborative FedAvg aggregation beats siloed local models without requiring raw dataset pooling.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <th className="py-2.5 px-3 font-bold">Architecture / Model Type</th>
                  <th className="py-2.5 px-3 font-bold">Method Description</th>
                  <th className="py-2.5 px-3 font-bold text-center">Training Samples</th>
                  <th className="py-2.5 px-3 font-bold text-right">Test MSE</th>
                  <th className="py-2.5 px-3 font-bold text-right">Test MAE</th>
                  <th className="py-2.5 px-3 font-bold">Data Privacy Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-800">
                {data.model_comparisons.map((m, idx) => (
                  <tr 
                    key={idx} 
                    className={`hover:bg-emerald-50/20 transition-colors ${
                      m.model_type.includes('FedAvg') ? 'bg-emerald-50/40 font-bold' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-bold text-gray-900 flex items-center gap-1.5">
                      {m.model_type.includes('FedAvg') && <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
                      <span>{m.model_type}</span>
                    </td>
                    <td className="py-2.5 px-3 text-gray-600 max-w-xs">{m.description}</td>
                    <td className="py-2.5 px-3 text-center font-mono">{m.training_sample_count}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-emerald-700 font-bold">{m.test_mse}</td>
                    <td className="py-2.5 px-3 text-right font-mono text-indigo-700 font-bold">{m.test_mae}</td>
                    <td className="py-2.5 px-3 text-gray-500 text-[11px] leading-tight">{m.privacy_property}</td>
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
