import React, { useState } from 'react';
import { Camera, Plus, Trash2, CheckCircle2, ArrowRight, ArrowLeft, Star, Heart, Compass, Sparkles, AlertCircle } from 'lucide-react';
import { MASTER_INTERESTS, PERSONALITY_QUESTIONS } from '../../data/seedData';
import { imageModerationService } from '../../services/imageModerationService';
import { storageService } from '../../services/storageService';
import { PersonalityAnswer, RelationshipGoal, UserPhoto, UserProfile } from '../../types';

interface ProfileOnboardingFlowProps {
  user: UserProfile;
  onFinish: (updatedUser: UserProfile) => void;
}

export const ProfileOnboardingFlow: React.FC<ProfileOnboardingFlowProps> = ({ user, onFinish }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [photos, setPhotos] = useState<UserPhoto[]>(
    user.photos.length > 0
      ? user.photos
      : [
          {
            id: 'photo_init_1',
            url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
            isPrimary: true,
            order: 1,
            moderationStatus: 'approved',
          },
          {
            id: 'photo_init_2',
            url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
            isPrimary: false,
            order: 2,
            moderationStatus: 'approved',
          },
        ]
  );
  const [bio, setBio] = useState(user.bio || 'Exploring international design, coffee culture, and mindful connections.');
  const [relationshipGoal, setRelationshipGoal] = useState<RelationshipGoal>(user.relationshipGoal || 'serious');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    user.interests.length > 0 ? user.interests : ['coffee', 'travel', 'art', 'photography', 'fitness']
  );
  const [answers, setAnswers] = useState<Record<string, number>>({
    q1: 3,
    q2: 3,
    q3: 5,
    q4: 3,
    q5: 4,
    q6: 4,
    q7: 4,
    q8: 3,
  });
  const [languages, setLanguages] = useState<string[]>(user.languages.length > 0 ? user.languages : ['English']);
  const [workout, setWorkout] = useState<'daily' | 'often' | 'sometimes' | 'never'>('often');
  const [drinking, setDrinking] = useState<'frequently' | 'socially' | 'rarely' | 'never'>('socially');
  const [error, setError] = useState<string | null>(null);

  const presets = imageModerationService.getPresetSamplePhotos();

  const handleAddPresetPhoto = async (url: string) => {
    setError(null);
    const mod = await imageModerationService.checkImageSafety(url);
    if (!mod.isSafe) {
      setError(mod.reason || 'Image did not pass safety moderation.');
      return;
    }
    const newPhoto: UserPhoto = {
      id: `photo_${Date.now()}`,
      url,
      isPrimary: photos.length === 0,
      order: photos.length + 1,
      moderationStatus: 'approved',
    };
    setPhotos([...photos, newPhoto]);
  };

  const handleRemovePhoto = (id: string) => {
    const updated = photos.filter(p => p.id !== id);
    if (updated.length > 0 && !updated.some(p => p.isPrimary)) {
      updated[0].isPrimary = true;
    }
    setPhotos(updated);
  };

  const handleSetPrimary = (id: string) => {
    setPhotos(
      photos.map(p => ({
        ...p,
        isPrimary: p.id === id,
      }))
    );
  };

  const toggleInterest = (id: string) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(selectedInterests.filter(i => i !== id));
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  const handleNextStep = () => {
    setError(null);

    // Step 1 check (Min 2 photos)
    if (currentStep === 1) {
      if (photos.length < 2) {
        setError('Please add at least 2 photos to proceed.');
        return;
      }
      setCurrentStep(2);
      return;
    }

    // Step 2 check (Goals & Bio)
    if (currentStep === 2) {
      if (!bio.trim()) {
        setError('Please write a short bio about yourself.');
        return;
      }
      setCurrentStep(3);
      return;
    }

    // Step 3 check (Personality test)
    if (currentStep === 3) {
      setCurrentStep(4);
      return;
    }

    // Step 4 check (Min 5 interests)
    if (currentStep === 4) {
      if (selectedInterests.length < 5) {
        setError(`Please select at least 5 interests (currently selected: ${selectedInterests.length}).`);
        return;
      }
      setCurrentStep(5);
      return;
    }

    // Step 5: Finish
    if (currentStep === 5) {
      const personalityAnswers: PersonalityAnswer[] = Object.entries(answers).map(([qId, val]) => {
        const qDef = PERSONALITY_QUESTIONS.find(q => q.id === qId);
        return {
          questionId: qId,
          dimension: qDef?.dimension || 'depth_preference',
          value: Number(val) || 3,
        };
      });

      const updated: UserProfile = {
        ...user,
        photos,
        bio,
        relationshipGoal,
        interests: selectedInterests,
        personalityAnswers,
        personalityTraits: {
          social: Math.round(((answers.q1 + answers.q6) / 10) * 100),
          spontaneity: Math.round(((answers.q4 || 3) / 5) * 100),
          communication: Math.round(((answers.q2 || 3) / 5) * 100),
          adventure: Math.round(((answers.q3 || 4) / 5) * 100),
          depth: Math.round(((answers.q5 || 4) / 5) * 100),
        },
        languages,
        lifestyle: {
          ...user.lifestyle,
          workout,
          drinking,
        },
        updatedAt: new Date().toISOString(),
      };

      storageService.updateCurrentUser(updated);
      onFinish(updated);
    }
  };

  const relationshipGoalsList: { id: RelationshipGoal; label: string; desc: string; icon: string }[] = [
    { id: 'serious', label: 'Serious Relationship', desc: 'Looking for a long-term partner and genuine commitment', icon: '💍' },
    { id: 'open_to_relationship', label: 'Open to Relationship', desc: 'Excited to date and see where natural connection leads', icon: '✨' },
    { id: 'casual', label: 'Casual Dating', desc: 'Lighthearted dating, fun outings, and open vibes', icon: '🥂' },
    { id: 'friendship', label: 'Friendship & Community', desc: 'Looking for genuine gay friends and local meetups', icon: '🤝' },
    { id: 'travel_buddy', label: 'Travel Companion', desc: 'Seeking travel partners to explore world cities', icon: '✈️' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col justify-between max-w-lg mx-auto w-full">
      <div>
        {/* Step Indicator Header */}
        <div className="flex items-center justify-between pb-4">
          <button
            onClick={() => (currentStep > 1 ? setCurrentStep(currentStep - 1) : null)}
            className={`p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 ${
              currentStep === 1 ? 'opacity-0 pointer-events-none' : 'hover:text-slate-200'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Profile Setup</div>
            <div className="text-xs text-slate-400">Step {currentStep} of 5</div>
          </div>
          <div className="w-9" />
        </div>

        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-6">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / 5) * 100}%` }}
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3 mb-4 rounded-2xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* STEP 1: Photos */}
        {currentStep === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Add your profile photos</h2>
              <p className="text-xs text-slate-400 mt-1">Upload at least 2 photos. Set your favorite as primary.</p>
            </div>

            {/* Current Photos Grid */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {photos.map((photo, idx) => (
                <div key={photo.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-slate-800 group shadow-md">
                  <img src={photo.url} alt="Profile" className="w-full h-full object-cover" />
                  {photo.isPrimary && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-sm flex items-center space-x-1">
                      <Star className="w-3 h-3 fill-current" />
                      <span>Primary</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                    {!photo.isPrimary && (
                      <button
                        onClick={() => handleSetPrimary(photo.id)}
                        className="p-1.5 rounded-full bg-indigo-600 text-white text-xs hover:scale-110 transition"
                        title="Set as primary"
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => handleRemovePhoto(photo.id)}
                      className="p-1.5 rounded-full bg-rose-600 text-white text-xs hover:scale-110 transition"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Presets quick selection */}
            <div className="pt-4">
              <label className="block text-xs font-semibold text-slate-300 mb-2">Or select from curated aesthetics:</label>
              <div className="grid grid-cols-3 gap-2">
                {presets.map(p => (
                  <button
                    key={p.label}
                    onClick={() => handleAddPresetPhoto(p.url)}
                    className="flex items-center space-x-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition text-left"
                  >
                    <img src={p.url} alt={p.label} className="w-8 h-8 rounded-lg object-cover" />
                    <span className="text-[10px] text-slate-300 font-medium truncate">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Relationship Goals & Bio */}
        {currentStep === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Your intention & bio</h2>
              <p className="text-xs text-slate-400 mt-1">What are you looking for right now?</p>
            </div>

            <div className="space-y-2.5 pt-2">
              {relationshipGoalsList.map(goal => (
                <button
                  key={goal.id}
                  onClick={() => setRelationshipGoal(goal.id)}
                  className={`w-full p-3.5 rounded-2xl border text-left transition flex items-center justify-between ${
                    relationshipGoal === goal.id
                      ? 'bg-indigo-600/15 border-indigo-500 text-slate-100 shadow-md shadow-indigo-500/10'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-xl">{goal.icon}</span>
                    <div>
                      <div className="font-bold text-xs text-white">{goal.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{goal.desc}</div>
                    </div>
                  </div>
                  {relationshipGoal === goal.id && <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Share a bit about your passions, travel dreams, or what makes you smile..."
                className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 3: Personality Questionnaire */}
        {currentStep === 3 && (
          <div className="space-y-4 animate-in fade-in max-h-[60vh] overflow-y-auto pr-1">
            <div>
              <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold mb-1">
                <Sparkles className="w-3 h-3" />
                <span>AI Compatibility Calibration</span>
              </div>
              <h2 className="text-xl font-black text-white tracking-tight">Personality & Dating Style</h2>
              <p className="text-xs text-slate-400">These answers power your deep compatibility score.</p>
            </div>

            <div className="space-y-4 pt-1">
              {PERSONALITY_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-2.5">
                  <div className="text-xs font-bold text-slate-200">
                    <span className="text-indigo-400 mr-1.5">#{idx + 1}</span> {q.question}
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setAnswers({ ...answers, [q.id]: opt.value })}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs transition flex items-center justify-between ${
                          answers[q.id] === opt.value
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'bg-slate-950/80 text-slate-300 hover:bg-slate-800/60'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {answers[q.id] === opt.value && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Interests */}
        {currentStep === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Select your interests</h2>
              <p className="text-xs text-slate-400 mt-1">
                Choose at least 5 interests. (Selected: <strong className="text-indigo-400">{selectedInterests.length}</strong>)
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 max-h-[50vh] overflow-y-auto pr-1">
              {MASTER_INTERESTS.map(interest => {
                const isSelected = selectedInterests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    onClick={() => toggleInterest(interest.id)}
                    className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition ${
                      isSelected
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/20'
                        : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{interest.icon}</span>
                    <span>{interest.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 5: Lifestyle & Languages */}
        {currentStep === 5 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <h2 className="text-2xl font-black text-white tracking-tight">Lifestyle & Languages</h2>
              <p className="text-xs text-slate-400 mt-1">Optional details that help find great daily harmony.</p>
            </div>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Spoken Languages</label>
                <div className="flex flex-wrap gap-1.5">
                  {['English', 'Vietnamese', 'Thai', 'Japanese', 'Spanish', 'French', 'German', 'Chinese'].map(lang => {
                    const has = languages.includes(lang);
                    return (
                      <button
                        key={lang}
                        onClick={() => {
                          if (has) {
                            if (languages.length > 1) setLanguages(languages.filter(l => l !== lang));
                          } else {
                            setLanguages([...languages, lang]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs transition ${
                          has ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-900 border border-slate-800 text-slate-400'
                        }`}
                      >
                        {lang}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Workout Routine</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['daily', 'often', 'sometimes', 'never'] as const).map(w => (
                    <button
                      key={w}
                      onClick={() => setWorkout(w)}
                      className={`py-2 rounded-xl text-xs capitalize transition ${
                        workout === w ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-900 border border-slate-800 text-slate-400'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Drinking Habit</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['frequently', 'socially', 'rarely', 'never'] as const).map(d => (
                    <button
                      key={d}
                      onClick={() => setDrinking(d)}
                      className={`py-2 rounded-xl text-xs capitalize transition ${
                        drinking === d ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-900 border border-slate-800 text-slate-400'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Button */}
      <div className="pt-6 pb-2">
        <button
          onClick={handleNextStep}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 flex items-center justify-center space-x-2 transition"
        >
          <span>{currentStep === 5 ? 'Enter BEYOND' : 'Continue'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
