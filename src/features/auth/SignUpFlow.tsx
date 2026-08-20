import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Shield, AlertCircle, CheckCircle2, Lock, Mail, MapPin, Calendar, User } from 'lucide-react';
import { authService, calculateAgeFromBirthdate } from '../../services/authService';
import { UserProfile } from '../../types';

interface SignUpFlowProps {
  onCompleted: (user: UserProfile) => void;
  onBackToWelcome: () => void;
}

export const SignUpFlow: React.FC<SignUpFlowProps> = ({ onCompleted, onBackToWelcome }) => {
  const [step, setStep] = useState(1);
  const [birthDate, setBirthDate] = useState('');
  const [firstName, setFirstName] = useState('');
  const [country, setCountry] = useState('United States');
  const [countryCode, setCountryCode] = useState('US');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const POPULAR_COUNTRIES = [
    { name: 'United States', code: 'US' },
    { name: 'Japan', code: 'JP' },
    { name: 'Vietnam', code: 'VN' },
    { name: 'Thailand', code: 'TH' },
    { name: 'Germany', code: 'DE' },
    { name: 'United Kingdom', code: 'GB' },
    { name: 'France', code: 'FR' },
    { name: 'Spain', code: 'ES' },
    { name: 'Australia', code: 'AU' },
    { name: 'Canada', code: 'CA' },
    { name: 'Mexico', code: 'MX' },
    { name: 'Brazil', code: 'BR' },
  ];

  // Age validation
  const calculatedAge = birthDate ? calculateAgeFromBirthdate(birthDate) : 0;
  const isAdult = calculatedAge >= 18;

  const handleNext = async () => {
    setError(null);

    // STEP 1: Date of Birth Validation
    if (step === 1) {
      if (!birthDate) {
        setError('Please select your date of birth.');
        return;
      }
      const ageCheck = authService.validateAge(birthDate);
      if (!ageCheck.isValid) {
        setError(ageCheck.error || 'You must be at least 18 years old to use BEYOND.');
        return;
      }
      setStep(2);
      return;
    }

    // STEP 2: First Name
    if (step === 2) {
      if (!firstName.trim()) {
        setError('Please enter your first name.');
        return;
      }
      setStep(3);
      return;
    }

    // STEP 3: Country & City
    if (step === 3) {
      if (!city.trim()) {
        setError('Please enter your primary city.');
        return;
      }
      setStep(4);
      return;
    }

    // STEP 4: Email & Password
    if (step === 4) {
      if (!email.trim() || !email.includes('@')) {
        setError('Please provide a valid email address.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }

      setIsLoading(true);
      const res = await authService.register({
        email,
        password,
        firstName,
        birthDate,
        country,
        countryCode,
        city,
      });
      setIsLoading(false);

      if (res.success && res.user) {
        onCompleted(res.user);
      } else {
        setError(res.error || 'Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-6 max-w-md mx-auto w-full">
      {/* Top Header */}
      <div>
        <div className="flex items-center justify-between pt-2 pb-6">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : onBackToWelcome())}
            className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-1.5">
            <span className="text-xs text-slate-400 font-semibold">Step {step} of 4</span>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-8">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 transition-all duration-300 rounded-full"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 mb-6 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start space-x-2.5 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: 18+ Date of Birth */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-2">
              <Calendar className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">When is your birthday?</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              BEYOND is strictly for adults aged 18 and older. Your age will be shown on your profile, but your exact birth date is kept private.
            </p>

            <div className="pt-4">
              <label className="block text-xs font-semibold text-slate-300 mb-2">Date of Birth</label>
              <input
                type="date"
                value={birthDate}
                onChange={e => {
                  setBirthDate(e.target.value);
                  setError(null);
                }}
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            {birthDate && (
              <div className={`p-3 rounded-xl border text-xs flex items-center space-x-2 ${
                isAdult ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300' : 'bg-rose-950/30 border-rose-800/40 text-rose-300'
              }`}>
                {isAdult ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4 text-rose-400" />}
                <span>Calculated Age: <strong>{calculatedAge} years old</strong> {!isAdult && '(Must be 18+)'}</span>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: First Name */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-2">
              <User className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">What is your first name?</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              This is the name people will see on BEYOND. You can use your first name or a preferred nickname.
            </p>

            <div className="pt-4">
              <input
                type="text"
                placeholder="e.g. Alex, Daniel, Leo"
                value={firstName}
                onChange={e => {
                  setFirstName(e.target.value);
                  setError(null);
                }}
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* STEP 3: Location (Country & City) */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-2">
              <MapPin className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Where are you based?</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              We never expose exact GPS coordinates. Only your city and country are displayed.
            </p>

            <div className="pt-2 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Country</label>
                <select
                  value={country}
                  onChange={e => {
                    setCountry(e.target.value);
                    const found = POPULAR_COUNTRIES.find(c => c.name === e.target.value);
                    if (found) setCountryCode(found.code);
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
                >
                  {POPULAR_COUNTRIES.map(c => (
                    <option key={c.code} value={c.name} className="bg-slate-900">
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">City</label>
                <input
                  type="text"
                  placeholder="e.g. Tokyo, Da Nang, Bangkok, New York, Berlin"
                  value={city}
                  onChange={e => {
                    setCity(e.target.value);
                    setError(null);
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Email & Password */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400 mb-2">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight">Create your account</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your credentials are encrypted. You can also log in anytime with Google or Apple.
            </p>

            <div className="pt-2 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Continue Button */}
      <div className="pt-8 pb-4">
        <button
          onClick={handleNext}
          disabled={isLoading || (step === 1 && !isAdult)}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 transition"
        >
          {isLoading ? (
            <span>Creating your account...</span>
          ) : (
            <>
              <span>{step === 4 ? 'Complete Registration' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
