import { useState } from 'react';
import { aiAPI } from '../services/api';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, X, RefreshCw } from 'lucide-react';

const AIBudgetOptimizer = ({ expenses, totalBudget, remainingDays, onClose }) => {
  const [optimization, setOptimization] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOptimize = async () => {
    setIsLoading(true);
    setError('');

    try {
      // Group expenses by category
      const expensesByCategory = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
      }, {});

      const response = await aiAPI.optimizeBudget(
        expensesByCategory,
        totalBudget,
        remainingDays
      );

      if (response.data.success) {
        setOptimization(response.data.data);
      } else {
        setError('Failed to optimize budget');
      }
    } catch (err) {
      console.error('Budget Optimization Error:', err);
      setError(err.response?.data?.message || 'Failed to optimize budget');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'on_track':
        return 'text-green-400';
      case 'over_budget':
        return 'text-red-400';
      case 'under_budget':
        return 'text-blue-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'on_track':
        return '✅';
      case 'over_budget':
        return '⚠️';
      case 'under_budget':
        return '💰';
      default:
        return '📊';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center">
            <Sparkles className="w-6 h-6 text-purple-500 mr-2" />
            <h2 className="text-2xl font-bold text-white">AI Budget Optimizer</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!optimization ? (
            <div className="space-y-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-10 h-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Optimize Your Travel Budget
                </h3>
                <p className="text-slate-400 mb-6">
                  Get AI-powered insights and recommendations to make the most of your budget
                </p>
              </div>

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
                  {error}
                </div>
              )}

              <button
                onClick={handleOptimize}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Your Budget...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Analyze & Optimize
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Status */}
              <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">Budget Status</h3>
                  <span className="text-3xl">{getStatusIcon(optimization.status)}</span>
                </div>
                <p className={`text-2xl font-bold ${getStatusColor(optimization.status)} mb-2`}>
                  {optimization.status.replace('_', ' ').toUpperCase()}
                </p>
                <p className="text-slate-400">
                  Recommended daily budget: <span className="text-white font-semibold">₹{optimization.dailyBudget?.toLocaleString()}</span>
                </p>
              </div>

              {/* Recommendations */}
              {optimization.recommendations && optimization.recommendations.length > 0 && (
                <div className="bg-blue-500/10 rounded-xl p-6 border border-blue-500/20">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 text-blue-400 mr-2" />
                    Recommendations
                  </h3>
                  <ul className="space-y-3">
                    {optimization.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start text-slate-300">
                        <span className="text-blue-400 mr-2">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings */}
              {optimization.warnings && optimization.warnings.length > 0 && (
                <div className="bg-yellow-500/10 rounded-xl p-6 border border-yellow-500/20">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 mr-2" />
                    Warnings
                  </h3>
                  <ul className="space-y-3">
                    {optimization.warnings.map((warning, index) => (
                      <li key={index} className="flex items-start text-slate-300">
                        <span className="text-yellow-400 mr-2">⚠️</span>
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Saving Opportunities */}
              {optimization.savingOpportunities && optimization.savingOpportunities.length > 0 && (
                <div className="bg-green-500/10 rounded-xl p-6 border border-green-500/20">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Lightbulb className="w-5 h-5 text-green-400 mr-2" />
                    Money-Saving Tips
                  </h3>
                  <ul className="space-y-3">
                    {optimization.savingOpportunities.map((tip, index) => (
                      <li key={index} className="flex items-start text-slate-300">
                        <span className="text-green-400 mr-2">💡</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleOptimize}
                  className="flex-1 bg-slate-700 text-white py-2 px-4 rounded-lg hover:bg-slate-600 transition-colors"
                >
                  Refresh Analysis
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 px-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIBudgetOptimizer;
