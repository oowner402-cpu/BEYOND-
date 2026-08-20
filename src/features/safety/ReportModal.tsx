import React, { useState } from 'react';
import { Flag, X, ShieldAlert, CheckCircle2, AlertCircle } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { Report, UserProfile } from '../../types';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUser: UserProfile | null;
  currentUser: UserProfile;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  targetUser,
  currentUser,
}) => {
  const [category, setCategory] = useState<Report['category']>('fake_profile');
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !targetUser) return null;

  const categories: { id: Report['category']; label: string }[] = [
    { id: 'fake_profile', label: 'Fake profile / Impersonation' },
    { id: 'scam', label: 'Financial scam or solicitation' },
    { id: 'harassment', label: 'Harassment or abusive messages' },
    { id: 'threat', label: 'Threat or extortion' },
    { id: 'hate_speech', label: 'Hate speech or discrimination' },
    { id: 'sexual_harassment', label: 'Non-consensual sexual harassment' },
    { id: 'underage', label: 'Minor / Under 18 suspicion' },
    { id: 'spam', label: 'Commercial spam / Bot' },
    { id: 'other', label: 'Other violation' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;

    storageService.reportUser({
      reporterId: currentUser.id,
      reportedUserId: targetUser.id,
      reportedUserName: targetUser.firstName,
      category,
      details: details.trim(),
    });

    if (alsoBlock) {
      storageService.blockUser(targetUser.id);
    }

    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-3 animate-in fade-in">
            <div className="w-14 h-14 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Report Submitted</h3>
            <p className="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
              Thank you for keeping the BEYOND community safe. Our moderation team reviews all flagged reports within 24 hours.
            </p>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 rounded-2xl bg-rose-950 border border-rose-800/60 flex items-center justify-center text-rose-400">
                <Flag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Report {targetUser.firstName}</h3>
                <p className="text-[11px] text-slate-400">Your report is completely anonymous.</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Reason for Report</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as Report['category'])}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Additional Details</label>
              <textarea
                rows={3}
                required
                placeholder="Please describe what happened..."
                value={details}
                onChange={e => setDetails(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 resize-none focus:outline-none focus:border-rose-500"
              />
            </div>

            <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={alsoBlock}
                onChange={e => setAlsoBlock(e.target.checked)}
                className="rounded accent-rose-500"
              />
              <span>Also block {targetUser.firstName} immediately</span>
            </label>

            <div className="flex justify-end space-x-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 hover:text-slate-200 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/30 transition"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
