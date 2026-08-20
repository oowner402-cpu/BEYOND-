import React, { useState } from 'react';
import {
  Shield,
  Clock,
  UserCheck,
  EyeOff,
  MapPin,
  Lock,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Phone,
  UserX,
  Trash2,
  X,
  Check,
  Camera,
} from 'lucide-react';
import { storageService } from '../../services/storageService';
import { SafeDate, UserProfile } from '../../types';

interface SafetyCenterViewProps {
  currentUser: UserProfile;
  initialSafeDatePartner?: UserProfile | null;
  onClose: () => void;
}

export const SafetyCenterView: React.FC<SafetyCenterViewProps> = ({
  currentUser,
  initialSafeDatePartner,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'safedate' | 'privacy' | 'verification' | 'blocks'>('safedate');
  const [showAddSafeDate, setShowAddSafeDate] = useState(!!initialSafeDatePartner);

  // Safe date form state
  const [partnerName, setPartnerName] = useState(initialSafeDatePartner?.firstName || '');
  const [meetingTime, setMeetingTime] = useState('');
  const [locationName, setLocationName] = useState('');
  const [durationHours, setDurationHours] = useState(2);
  const [emergencyContactName, setEmergencyContactName] = useState('');
  const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
  const [notes, setNotes] = useState('');

  // Privacy toggles
  const [incognito, setIncognito] = useState(currentUser.incognitoMode);
  const [hideDistance, setHideDistance] = useState(currentUser.hideExactDistance);
  const [hideOnline, setHideOnline] = useState(currentUser.hideOnlineStatus);

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(currentUser.isVerified);

  const safeDates = storageService.getSafeDates();
  const blockedUserIds = storageService.getBlockedUsers();
  const allProfiles = storageService.getAllProfiles();
  const blockedProfiles = allProfiles.filter(p => blockedUserIds.includes(p.id));

  const handleCreateSafeDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerName || !meetingTime || !locationName || !emergencyContactName || !emergencyContactPhone) return;

    storageService.createSafeDate({
      userId: currentUser.id,
      partnerName,
      partnerPhoto: initialSafeDatePartner?.photos[0]?.url,
      meetingTime,
      locationName,
      durationHours,
      emergencyContact: {
        name: emergencyContactName,
        phoneOrEmail: emergencyContactPhone,
      },
      notes: notes || undefined,
      status: 'active',
    });

    setShowAddSafeDate(false);
    setPartnerName('');
    setMeetingTime('');
    setLocationName('');
    setNotes('');
  };

  const handleUpdatePrivacy = (field: 'incognitoMode' | 'hideExactDistance' | 'hideOnlineStatus', value: boolean) => {
    if (field === 'incognitoMode') setIncognito(value);
    if (field === 'hideExactDistance') setHideDistance(value);
    if (field === 'hideOnlineStatus') setHideOnline(value);

    storageService.updateCurrentUser({
      [field]: value,
    });
  };

  const handleSimulateSelfieVerification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationSuccess(true);
      storageService.setUserVerified(currentUser.id, true);
    }, 1500);
  };

  const handleUnblock = (id: string) => {
    storageService.unblockUser(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Top Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-950 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">BEYOND Safety Center</h2>
              <p className="text-[11px] text-slate-400">Your privacy, protection, and meeting safety tools.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/40 px-4 text-xs font-bold overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('safedate')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'safedate'
                ? 'border-emerald-500 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Safe Date Reminder</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'privacy'
                ? 'border-emerald-500 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Privacy & Stealth</span>
          </button>

          <button
            onClick={() => setActiveTab('verification')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'verification'
                ? 'border-emerald-500 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Profile Verification</span>
          </button>

          <button
            onClick={() => setActiveTab('blocks')}
            className={`py-3 px-3.5 border-b-2 transition flex items-center space-x-1.5 whitespace-nowrap ${
              activeTab === 'blocks'
                ? 'border-emerald-500 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserX className="w-3.5 h-3.5" />
            <span>Blocked Users ({blockedProfiles.length})</span>
          </button>
        </div>

        {/* TAB BODY */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1: SAFE DATE */}
          {activeTab === 'safedate' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm text-white">Safe Date Check-in Manager</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Plan in-person dates safely. We remind you to check in and securely share your date info with your chosen emergency contact.
                  </p>
                </div>

                <button
                  onClick={() => setShowAddSafeDate(!showAddSafeDate)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-sm shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Safe Date</span>
                </button>
              </div>

              {/* Add Safe Date Form */}
              {showAddSafeDate && (
                <form
                  onSubmit={handleCreateSafeDate}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 animate-in fade-in"
                >
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                    Schedule Safe Date Check-In
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Meeting With (Name)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Daniel"
                        value={partnerName}
                        onChange={e => setPartnerName(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Meeting Time</label>
                      <input
                        type="datetime-local"
                        required
                        value={meetingTime}
                        onChange={e => setMeetingTime(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Place (Cafe, Restaurant)</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Fuglen Coffee Roasters"
                        value={locationName}
                        onChange={e => setLocationName(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Expected Duration</label>
                      <select
                        value={durationHours}
                        onChange={e => setDurationHours(Number(e.target.value))}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      >
                        <option value={1}>1 hour</option>
                        <option value={2}>2 hours</option>
                        <option value={3}>3 hours</option>
                        <option value={4}>4 hours</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Trusted Emergency Contact Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Best Friend / Brother"
                        value={emergencyContactName}
                        onChange={e => setEmergencyContactName(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-medium mb-1">Contact Phone or Email</label>
                      <input
                        type="text"
                        required
                        placeholder="+81 90-1234-5678"
                        value={emergencyContactPhone}
                        onChange={e => setEmergencyContactPhone(e.target.value)}
                        className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium text-xs mb-1">Private Notes</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Table reservation under Alex. Wearing beige jacket."
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs resize-none"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAddSafeDate(false)}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md"
                    >
                      Save Safe Date
                    </button>
                  </div>
                </form>
              )}

              {/* Active Safe Dates List */}
              <div className="space-y-3">
                {safeDates.map(sd => (
                  <div key={sd.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-white">Date with {sd.partnerName}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          sd.status === 'completed' ? 'bg-emerald-950 text-emerald-400' : 'bg-indigo-950 text-indigo-300'
                        }`}>
                          {sd.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 flex items-center space-x-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>{sd.locationName}</span>
                        <span>•</span>
                        <span>{sd.durationHours} hrs duration</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Emergency Contact: <strong>{sd.emergencyContact.name}</strong> ({sd.emergencyContact.phoneOrEmail})
                      </div>
                      {sd.notes && <p className="text-[11px] text-slate-500 italic mt-1">&quot;{sd.notes}&quot;</p>}
                    </div>

                    {sd.status === 'active' && (
                      <button
                        onClick={() => storageService.updateSafeDateStatus(sd.id, 'completed')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-300 hover:bg-emerald-900/60 text-xs font-semibold shrink-0"
                      >
                        I&apos;m Safe ✓
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PRIVACY & STEALTH */}
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-sm text-white">Privacy Controls</h3>
                <p className="text-xs text-slate-400 mt-0.5">Control how your presence and distance appear to others.</p>
              </div>

              <div className="space-y-3">
                {/* Incognito */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="pr-4">
                    <div className="font-bold text-xs text-slate-200 flex items-center space-x-1.5">
                      <EyeOff className="w-4 h-4 text-indigo-400" />
                      <span>Incognito / Stealth Mode</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Only be visible to profiles you have already liked. You will be hidden from the public Discover grid.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={incognito}
                    onChange={e => handleUpdatePrivacy('incognitoMode', e.target.checked)}
                    className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>

                {/* Hide Exact Distance */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="pr-4">
                    <div className="font-bold text-xs text-slate-200 flex items-center space-x-1.5">
                      <MapPin className="w-4 h-4 text-rose-400" />
                      <span>Approximate Location Only</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Always displays city & country without revealing exact neighborhood or kilometer radius.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideDistance}
                    onChange={e => handleUpdatePrivacy('hideExactDistance', e.target.checked)}
                    className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>

                {/* Hide Online Status */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div className="pr-4">
                    <div className="font-bold text-xs text-slate-200 flex items-center space-x-1.5">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      <span>Hide Active Online Indicator</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Browsing activity is kept completely private.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={hideOnline}
                    onChange={e => handleUpdatePrivacy('hideOnlineStatus', e.target.checked)}
                    className="w-5 h-5 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VERIFICATION */}
          {activeTab === 'verification' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-sm text-white">Adult & Photo Verification</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verified profiles earn the blue & green check badge and receive 2.5x more matches.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-950 border border-slate-800 text-center space-y-4">
                {verificationSuccess ? (
                  <div className="space-y-2">
                    <div className="w-14 h-14 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-lg">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h4 className="font-bold text-base text-white">Profile Verified Adult (18+)</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Your identity and adult status have been confirmed. The verified badge is displayed on your cards.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-14 h-14 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-400 flex items-center justify-center mx-auto">
                      <Camera className="w-7 h-7" />
                    </div>
                    <h4 className="font-bold text-sm text-white">Take a Quick Verification Selfie</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Our automated biometric liveness check ensures you match your profile photos. Biometric data is never shared.
                    </p>

                    <button
                      onClick={handleSimulateSelfieVerification}
                      disabled={isVerifying}
                      className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition"
                    >
                      {isVerifying ? 'Verifying with AI...' : 'Verify My Profile Now'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: BLOCKED USERS */}
          {activeTab === 'blocks' && (
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-sm text-white">Blocked Profiles</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Blocked users cannot message you, see your profile, or find you on Discover.
                </p>
              </div>

              {blockedProfiles.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 bg-slate-950 rounded-2xl border border-slate-800">
                  You haven&apos;t blocked anyone yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {blockedProfiles.map(p => (
                    <div key={p.id} className="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2.5">
                        <img src={p.photos[0]?.url} alt={p.firstName} className="w-8 h-8 rounded-full object-cover" />
                        <div>
                          <div className="font-bold text-slate-200">{p.firstName}, {p.age}</div>
                          <div className="text-[10px] text-slate-400">{p.city}</div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleUnblock(p.id)}
                        className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                      >
                        Unblock
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
