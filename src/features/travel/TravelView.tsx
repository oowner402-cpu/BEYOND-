import React, { useState } from 'react';
import {
  Plane,
  Plus,
  Calendar,
  MapPin,
  Sparkles,
  Users,
  Compass,
  Heart,
  MessageSquare,
  X,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { calculateCompatibility } from '../../services/compatibilityEngine';
import { storageService } from '../../services/storageService';
import { Match, Trip, UserProfile } from '../../types';

interface TravelViewProps {
  currentUser: UserProfile;
  onMatchCreated: (match: Match, partner: UserProfile) => void;
  onOpenChat: (partner: UserProfile) => void;
  onViewProfile: (profile: UserProfile) => void;
}

export const TravelView: React.FC<TravelViewProps> = ({
  currentUser,
  onMatchCreated,
  onOpenChat,
  onViewProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'locals' | 'travelers' | 'my_trips'>('locals');
  const [showAddTripModal, setShowAddTripModal] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState('Bangkok');

  // New Trip Form State
  const [destCity, setDestCity] = useState('');
  const [destCountry, setDestCountry] = useState('Thailand');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [tripNote, setTripNote] = useState('');

  const allProfiles = storageService.getAllProfiles();
  const allTrips = storageService.getTrips();
  const myTrips = allTrips.filter(t => t.userId === currentUser.id);

  // Locals living in the selected destination
  const localsInDestination = allProfiles.filter(
    p => p.id !== currentUser.id && p.city.toLowerCase() === selectedDestination.toLowerCase()
  );

  // Other travelers with trips to the selected destination
  const travelersInDestination = allTrips
    .filter(t => t.userId !== currentUser.id && t.destinationCity.toLowerCase() === selectedDestination.toLowerCase())
    .map(trip => {
      const traveler = allProfiles.find(p => p.id === trip.userId);
      return { trip, traveler };
    })
    .filter(item => item.traveler !== undefined);

  const handleCreateTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destCity || !startDate || !endDate) return;

    storageService.createTrip({
      userId: currentUser.id,
      destinationCity: destCity.trim(),
      destinationCountry: destCountry.trim(),
      startDate,
      endDate,
      note: tripNote.trim() || undefined,
      isPublic: true,
    });

    setSelectedDestination(destCity.trim());
    setShowAddTripModal(false);
    setDestCity('');
    setStartDate('');
    setEndDate('');
    setTripNote('');
    setActiveTab('my_trips');
  };

  const handleDeleteTrip = (tripId: string) => {
    storageService.deleteTrip(tripId);
  };

  const handleLike = (targetUser: UserProfile) => {
    const res = storageService.likeUser(targetUser.id);
    if (res.isMatch && res.match) {
      onMatchCreated(res.match, targetUser);
    }
  };

  return (
    <div className="max-w-5xl mx-auto w-full p-4 pb-24 md:pb-8 animate-in fade-in">
      {/* Top Travel Hero Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/30 overflow-hidden shadow-2xl mb-6">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-3">
            <Plane className="w-3.5 h-3.5" />
            <span>BEYOND Travel Mode</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Connect before you land.
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed font-normal">
            Plan your journey, explore destination locals, and meet fellow international travelers visiting the same city.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowAddTripModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center space-x-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Plan a New Trip</span>
            </button>

            {/* Quick destination switch */}
            <div className="flex items-center space-x-1.5 bg-slate-950/70 border border-slate-800 rounded-2xl p-1 text-xs">
              <span className="text-[11px] text-slate-400 pl-2">Destination:</span>
              {['Bangkok', 'Tokyo', 'Da Nang', 'Berlin', 'New York'].map(city => (
                <button
                  key={city}
                  onClick={() => setSelectedDestination(city)}
                  className={`px-2.5 py-1 rounded-xl font-semibold transition ${
                    selectedDestination.toLowerCase() === city.toLowerCase()
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Locals vs Travelers vs My Trips */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 mb-6">
        <button
          onClick={() => setActiveTab('locals')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'locals'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Locals in {selectedDestination} ({localsInDestination.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('travelers')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'travelers'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Visiting Travelers ({travelersInDestination.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('my_trips')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'my_trips'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Plane className="w-4 h-4" />
          <span>My Planned Trips ({myTrips.length})</span>
        </button>
      </div>

      {/* 1. LOCALS IN DESTINATION */}
      {activeTab === 'locals' && (
        <div>
          {localsInDestination.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800 p-8">
              <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-300">No locals listed in {selectedDestination} yet</div>
              <p className="text-xs text-slate-500 mt-1">Be the first to invite friends or check Visiting Travelers!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {localsInDestination.map(local => {
                const compat = calculateCompatibility(currentUser, local);
                return (
                  <div
                    key={local.id}
                    onClick={() => onViewProfile(local)}
                    className="p-4 rounded-3xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition cursor-pointer flex flex-col justify-between group shadow-md"
                  >
                    <div>
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={local.photos[0]?.url}
                          alt={local.firstName}
                          className="w-14 h-14 rounded-2xl object-cover ring-1 ring-slate-700"
                        />
                        <div>
                          <div className="flex items-center space-x-1.5 font-bold text-slate-100 text-sm">
                            <span>{local.firstName}, {local.age}</span>
                            {local.isVerified && <span className="text-[10px] text-emerald-400">✓</span>}
                          </div>
                          <div className="text-[11px] text-indigo-400 font-semibold mt-0.5 flex items-center space-x-1">
                            <Sparkles className="w-3 h-3" />
                            <span>{compat.score}% Compatibility</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Local in {local.city}</div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-3">
                        {local.bio}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 pt-3 border-t border-slate-800">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleLike(local);
                        }}
                        className="flex-1 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500/60 hover:text-rose-400 text-xs font-semibold text-slate-300 flex items-center justify-center space-x-1.5 transition"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Like</span>
                      </button>

                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onOpenChat(local);
                        }}
                        className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. TRAVELERS VISITING DESTINATION */}
      {activeTab === 'travelers' && (
        <div>
          {travelersInDestination.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800 p-8">
              <Compass className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-300">No other travelers currently visiting {selectedDestination}</div>
              <p className="text-xs text-slate-500 mt-1">Add your own trip dates to be discovered by incoming travelers!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {travelersInDestination.map(({ trip, traveler }) => {
                if (!traveler) return null;
                const compat = calculateCompatibility(currentUser, traveler);
                return (
                  <div
                    key={trip.id}
                    onClick={() => onViewProfile(traveler)}
                    className="p-4 rounded-3xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 transition cursor-pointer flex flex-col justify-between group shadow-md"
                  >
                    <div>
                      <div className="flex items-center space-x-3 mb-3">
                        <img
                          src={traveler.photos[0]?.url}
                          alt={traveler.firstName}
                          className="w-14 h-14 rounded-2xl object-cover ring-1 ring-slate-700"
                        />
                        <div>
                          <div className="flex items-center space-x-1.5 font-bold text-slate-100 text-sm">
                            <span>{traveler.firstName}, {traveler.age}</span>
                            <span className="text-[10px] text-slate-400">({traveler.city})</span>
                          </div>
                          <div className="text-[11px] text-indigo-400 font-semibold mt-0.5 flex items-center space-x-1">
                            <Sparkles className="w-3 h-3" />
                            <span>{compat.score}% Match</span>
                          </div>
                        </div>
                      </div>

                      {/* Travel Dates Pill */}
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300 mb-3 flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-indigo-400 shrink-0" />
                        <div>
                          <div className="font-semibold text-slate-200">
                            Visiting {trip.destinationCity}: {trip.startDate} to {trip.endDate}
                          </div>
                          {trip.note && <div className="text-slate-400 text-[10px] mt-0.5">{trip.note}</div>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          handleLike(traveler);
                        }}
                        className="flex-1 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-rose-500/60 hover:text-rose-400 text-xs font-semibold text-slate-300 flex items-center justify-center space-x-1.5 transition"
                      >
                        <Heart className="w-3.5 h-3.5" />
                        <span>Connect</span>
                      </button>

                      <button
                        onClick={e => {
                          e.stopPropagation();
                          onOpenChat(traveler);
                        }}
                        className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. MY PLANNED TRIPS */}
      {activeTab === 'my_trips' && (
        <div className="space-y-4">
          {myTrips.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/40 rounded-3xl border border-slate-800 p-8">
              <Plane className="w-10 h-10 text-slate-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-300">You have no upcoming trips yet</div>
              <p className="text-xs text-slate-500 mt-1 mb-4">Add your destination to connect with locals and travelers.</p>
              <button
                onClick={() => setShowAddTripModal(true)}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
              >
                Plan Trip
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myTrips.map(trip => (
                <div key={trip.id} className="p-4 rounded-3xl bg-slate-900 border border-slate-800 flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-950/70 border border-indigo-800/60 flex items-center justify-center text-indigo-400 shrink-0">
                      <Plane className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">
                        {trip.destinationCity}, {trip.destinationCountry}
                      </h4>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{trip.startDate} - {trip.endDate}</span>
                      </div>
                      {trip.note && <p className="text-xs text-slate-400 mt-2 bg-slate-950 p-2 rounded-xl">{trip.note}</p>}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTrip(trip.id)}
                    className="p-2 rounded-xl bg-slate-950 text-slate-500 hover:text-rose-400 transition"
                    title="Delete Trip"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PLAN NEW TRIP MODAL */}
      {showAddTripModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative text-slate-100">
            <button
              onClick={() => setShowAddTripModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400">
                <Plane className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold">Plan a Travel Trip</h3>
            </div>
            <p className="text-xs text-slate-400 mb-5">
              Publish your upcoming journey to discover locals & companions before arriving.
            </p>

            <form onSubmit={handleCreateTrip} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Destination City</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bangkok, Tokyo, Berlin, Da Nang"
                  value={destCity}
                  onChange={e => setDestCity(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Country</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Thailand, Japan, Vietnam, Germany"
                  value={destCountry}
                  onChange={e => setDestCountry(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Trip Note (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Visiting for coffee research & photography. Looking for dinner buddies!"
                  value={tripNote}
                  onChange={e => setTripNote(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition mt-2"
              >
                Save & Publish Trip
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
