import React, { useState } from 'react';
import { Beaker, Play, CheckCircle2, XCircle, X, Shield, Sparkles } from 'lucide-react';
import { runAllCompatibilityTests, TestResult } from '../../tests/compatibility.test';

interface TestRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TestRunnerModal: React.FC<TestRunnerModalProps> = ({ isOpen, onClose }) => {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  if (!isOpen) return null;

  const handleRunTests = () => {
    setIsRunning(true);
    setTimeout(() => {
      const res = runAllCompatibilityTests();
      setResults(res);
      setIsRunning(false);
    }, 400);
  };

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full max-h-[85vh] flex flex-col shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400">
              <Beaker className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">Engine Test Runner</h2>
              <p className="text-[11px] text-slate-400">Verify 18+ strict validation, compatibility algorithms & safety</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleRunTests}
              disabled={isRunning}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isRunning ? 'Running Tests...' : 'Run Test Suite'}</span>
            </button>

            {totalCount > 0 && (
              <div className="flex items-center space-x-2 text-xs">
                <span className="text-emerald-400 font-bold">{passedCount} Passed</span>
                <span className="text-slate-500">•</span>
                <span className="text-slate-400">{totalCount} Total Tests</span>
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs bg-slate-950 rounded-2xl border border-slate-800 p-6">
              Click &quot;Run Test Suite&quot; to execute algorithmic compatibility validation and 18+ safety guard tests.
            </div>
          ) : (
            <div className="space-y-2.5">
              {results.map((res, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-2xl border flex items-start space-x-3 text-xs ${
                    res.passed
                      ? 'bg-emerald-950/20 border-emerald-800/40 text-slate-200'
                      : 'bg-rose-950/20 border-rose-800/40 text-rose-200'
                  }`}
                >
                  {res.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-bold">{res.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{res.details}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
