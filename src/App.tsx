import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { BottomNav } from './components/common/BottomNav';
import { WelcomeScreen } from './features/auth/WelcomeScreen';
import { SignUpFlow } from './features/auth/SignUpFlow';
import { LoginModal } from './features/auth/LoginModal';
import { ProfileOnboardingFlow } from './features/onboarding/ProfileOnboardingFlow';
import { HomeView } from './features/home/HomeView';
import { DiscoverView } from './features/discover/DiscoverView';
import { TravelView } from './features/travel/TravelView';
import { MessagesView } from './features/chat/MessagesView';
import { StoriesAndCitiesView } from './features/community/StoriesAndCitiesView';
import { LiveStreamHubView } from './features/livestream/LiveStreamHubView';
import { CallOverlayModal } from './features/calls/CallOverlayModal';
import { ProfileView } from './features/profile/ProfileView';
import { MatchModal } from './features/chat/MatchModal';
import { SafetyCenterView } from './features/safety/SafetyCenterView';
import { ReportModal } from './features/safety/ReportModal';
import { PremiumModal } from './features/premium/PremiumModal';
import { AdminConsoleModal } from './features/admin/AdminConsoleModal';
import { TestRunnerModal } from './features/testing/TestRunnerModal';
import { storageService } from './services/storageService';
import { authService } from './services/authService';
import { CallSession, Match, UserProfile } from './types';

export function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(storageService.getCurrentUser());
  const [currentView, setCurrentView] = useState<'welcome' | 'signup' | 'onboarding' | 'app'>('welcome');
  const [activeTab, setActiveTab] = useState<string>('home');

  // Modals & Live Call state
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showSafetyCenter, setShowSafetyCenter] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [showAdminConsole, setShowAdminConsole] = useState(false);
  const [showTestRunner, setShowTestRunner] = useState(false);
  const [reportTargetUser, setReportTargetUser] = useState<UserProfile | null>(null);
  const [activeCall, setActiveCall] = useState<CallSession | null>(storageService.getActiveCall());

  // Active match celebrate modal
  const [newMatchData, setNewMatchData] = useState<{ match: Match; partner: UserProfile } | null>(null);

  // Active chat partner
  const [activeChatPartner, setActiveChatPartner] = useState<UserProfile | null>(null);

  // Safe date targeted partner
  const [safeDatePartner, setSafeDatePartner] = useState<UserProfile | null>(null);

  // Subscribe to storage changes (e.g. user switch, likes, matches, calls)
  useEffect(() => {
    const unsub = storageService.subscribe(() => {
      const user = storageService.getCurrentUser();
      setCurrentUser(user);
      setActiveCall(storageService.getActiveCall());
    });
    return unsub;
  }, []);

  // Determine initial screen based on currentUser status
  useEffect(() => {
    if (currentUser) {
      if (currentUser.photos.length >= 2 && currentUser.interests.length >= 5) {
        setCurrentView('app');
      } else {
        setCurrentView('onboarding');
      }
    } else {
      setCurrentView('welcome');
    }
  }, []);

  // Handle Match Creation
  const handleMatchCreated = (match: Match, partner: UserProfile) => {
    setNewMatchData({ match, partner });
  };

  // Open Chat directly with a partner
  const handleOpenChatWithPartner = (partner: UserProfile, starterText?: string) => {
    setActiveChatPartner(partner);
    setActiveTab('messages');
    if (starterText) {
      // Send icebreaker starter
      const match = storageService.getMatches().find(
        m => (m.userAId === partner.id && m.userBId === currentUser?.id) ||
             (m.userBId === partner.id && m.userAId === currentUser?.id)
      );
      if (match && currentUser) {
        storageService.sendMessage({
          matchId: match.id,
          content: starterText,
          receiverId: partner.id,
        });
      }
    }
  };

  // Open Safe Date modal with prefilled partner
  const handleOpenSafeDateForPartner = (partner: UserProfile) => {
    setSafeDatePartner(partner);
    setShowSafetyCenter(true);
  };

  // Start Voice Call
  const handleStartVoiceCall = (partner: UserProfile) => {
    const session = storageService.startCall(partner, 'voice');
    setActiveCall(session);
  };

  // Start Video Call
  const handleStartVideoCall = (partner: UserProfile) => {
    const session = storageService.startCall(partner, 'video');
    setActiveCall(session);
  };

  // Switch demo persona
  const handleSelectDemoUser = (user: UserProfile) => {
    authService.switchUser(user.id);
    setCurrentUser(user);
    setCurrentView('app');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] flex flex-col selection:bg-indigo-600 selection:text-white font-sans antialiased">
      {/* 1. WELCOME SCREEN */}
      {currentView === 'welcome' && (
        <WelcomeScreen
          onGetStarted={() => setCurrentView('signup')}
          onLogin={() => setShowLoginModal(true)}
          onDirectDemoLogin={() => {
            const profiles = storageService.getAllProfiles();
            if (profiles.length > 0) {
              handleSelectDemoUser(profiles[0]);
            }
          }}
        />
      )}

      {/* 2. SIGN UP FLOW (Strict 18+ Date of Birth, Name, City, Credentials) */}
      {currentView === 'signup' && (
        <SignUpFlow
          onBackToWelcome={() => setCurrentView('welcome')}
          onCompleted={newUser => {
            setCurrentUser(newUser);
            setCurrentView('onboarding');
          }}
        />
      )}

      {/* 3. PROFILE ONBOARDING FLOW (Photos, Goals, Personality Test, Interests, Lifestyle) */}
      {currentView === 'onboarding' && currentUser && (
        <ProfileOnboardingFlow
          user={currentUser}
          onFinish={updatedUser => {
            setCurrentUser(updatedUser);
            setCurrentView('app');
            setActiveTab('home');
          }}
        />
      )}

      {/* 4. MAIN APP VIEW */}
      {currentView === 'app' && currentUser && (
        <div className="flex flex-col min-h-screen">
          {/* Global Header with Notifications, Safety Center, Premium, Persona Switch */}
          <Header
            currentUser={currentUser}
            onOpenSafetyCenter={() => {
              setSafeDatePartner(null);
              setShowSafetyCenter(true);
            }}
            onOpenPremium={() => setShowPremiumModal(true)}
            onOpenTestRunner={() => setShowTestRunner(true)}
            onOpenAdmin={() => setShowAdminConsole(true)}
            onNavigateToTab={tab => setActiveTab(tab)}
          />

          {/* Main App Body with Desktop Sidebar + Content Area */}
          <div className="flex-1 flex overflow-hidden">
            {/* Desktop Left Sidebar */}
            <Sidebar
              activeTab={activeTab}
              onTabChange={tab => {
                setActiveTab(tab);
                if (tab !== 'messages') setActiveChatPartner(null);
              }}
              currentUser={currentUser}
              onOpenSafetyCenter={() => setShowSafetyCenter(true)}
              onOpenPremium={() => setShowPremiumModal(true)}
              onOpenTestRunner={() => setShowTestRunner(true)}
              onOpenAdmin={() => setShowAdminConsole(true)}
            />

            {/* Main Tab View Canvas */}
            <main className="flex-1 overflow-y-auto min-h-[calc(100vh-65px)] bg-[#050505]">
              {/* Tab 1: Recommended / Match Deck */}
              {activeTab === 'home' && (
                <HomeView
                  currentUser={currentUser}
                  onMatchCreated={handleMatchCreated}
                  onNavigateToDiscover={() => setActiveTab('discover')}
                  onOpenReportModal={target => setReportTargetUser(target)}
                />
              )}

              {/* Tab 2: Global Discover */}
              {activeTab === 'discover' && (
                <DiscoverView
                  currentUser={currentUser}
                  onMatchCreated={handleMatchCreated}
                  onViewProfile={target => {
                    // Open match or details
                  }}
                />
              )}

              {/* Tab 3: Worldwide Live Streams */}
              {activeTab === 'live' && (
                <LiveStreamHubView
                  currentUser={currentUser}
                  onOpenChatWithPartner={handleOpenChatWithPartner}
                  onViewProfile={partnerId => {
                    const found = storageService.getAllProfiles().find(p => p.id === partnerId);
                    if (found) handleOpenChatWithPartner(found);
                  }}
                />
              )}

              {/* Tab 4: Travel Mode */}
              {activeTab === 'travel' && (
                <TravelView
                  currentUser={currentUser}
                  onMatchCreated={handleMatchCreated}
                  onOpenChat={partner => handleOpenChatWithPartner(partner)}
                  onViewProfile={partner => {}}
                />
              )}

              {/* Tab 5: Stories & Community City Hubs */}
              {activeTab === 'community' && (
                <StoriesAndCitiesView
                  currentUser={currentUser}
                  onOpenTravelCity={city => {
                    setActiveTab('travel');
                  }}
                />
              )}

              {/* Tab 6: Messages & AI Assistant Chat */}
              {activeTab === 'messages' && (
                <MessagesView
                  currentUser={currentUser}
                  activePartner={activeChatPartner}
                  onOpenSafeDate={handleOpenSafeDateForPartner}
                  onOpenReportModal={target => setReportTargetUser(target)}
                  onOpenPremium={() => setShowPremiumModal(true)}
                  onStartVoiceCall={handleStartVoiceCall}
                  onStartVideoCall={handleStartVideoCall}
                />
              )}

              {/* Tab 7: Profile & Settings */}
              {activeTab === 'profile' && (
                <ProfileView
                  currentUser={currentUser}
                  onOpenSafetyCenter={() => setShowSafetyCenter(true)}
                  onOpenPremium={() => setShowPremiumModal(true)}
                  onOpenAdmin={() => setShowAdminConsole(true)}
                  onUserUpdated={updated => setCurrentUser(updated)}
                />
              )}
            </main>
          </div>

          {/* Mobile Bottom Navigation */}
          <BottomNav
            activeTab={activeTab}
            onTabChange={tab => {
              setActiveTab(tab);
              if (tab !== 'messages') setActiveChatPartner(null);
            }}
          />
        </div>
      )}

      {/* GLOBAL MODALS */}

      {/* 1. Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={user => {
          setCurrentUser(user);
          setCurrentView('app');
        }}
        onSwitchToSignUp={() => setCurrentView('signup')}
      />

      {/* 2. Mutual Match Celebration Modal */}
      {newMatchData && currentUser && (
        <MatchModal
          isOpen={!!newMatchData}
          onClose={() => setNewMatchData(null)}
          currentUser={currentUser}
          matchedPartner={newMatchData.partner}
          match={newMatchData.match}
          onSayHello={(partner, starter) => {
            setNewMatchData(null);
            handleOpenChatWithPartner(partner, starter);
          }}
        />
      )}

      {/* 3. Safety Center Modal */}
      {showSafetyCenter && currentUser && (
        <SafetyCenterView
          currentUser={currentUser}
          initialSafeDatePartner={safeDatePartner}
          onClose={() => setShowSafetyCenter(false)}
        />
      )}

      {/* 4. Report User Modal */}
      {reportTargetUser && currentUser && (
        <ReportModal
          isOpen={!!reportTargetUser}
          onClose={() => setReportTargetUser(null)}
          targetUser={reportTargetUser}
          currentUser={currentUser}
        />
      )}

      {/* 5. Premium Subscription Modal */}
      {showPremiumModal && currentUser && (
        <PremiumModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          currentUser={currentUser}
        />
      )}

      {/* 6. Admin Console Modal */}
      <AdminConsoleModal
        isOpen={showAdminConsole}
        onClose={() => setShowAdminConsole(false)}
        currentUser={currentUser}
      />

      {/* 7. Engine Test Runner Modal */}
      <TestRunnerModal
        isOpen={showTestRunner}
        onClose={() => setShowTestRunner(false)}
      />

      {/* 8. Interactive Voice & Video Call Overlay */}
      {activeCall && (
        <CallOverlayModal
          callSession={activeCall}
          onClose={() => setActiveCall(null)}
          onOpenChatWithPartner={handleOpenChatWithPartner}
        />
      )}
    </div>
  );
}
export default App;
