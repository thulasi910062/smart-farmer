import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { FloatingVoiceButton } from './components/VoiceAssistantWidget';
import { AgreementModal } from './components/AgreementModal';
import { HomePage } from './pages/HomePage';
import { AuthPage } from './pages/AuthPage';
import { FarmingGuidePage } from './pages/FarmingGuidePage';
import { MarketplacePage } from './pages/MarketplacePage';
import { FarmerDashboard } from './pages/FarmerDashboard';
import { BuyerDashboard } from './pages/BuyerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const AppContent: React.FC = () => {
  const { page, toast } = useApp();

  useEffect(() => {
    if (page === 'about' || page === 'contact') {
      const target = document.getElementById(page);
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [page]);

  const renderPage = () => {
    switch (page) {
      case 'login':
        return <AuthPage mode="login" />;
      case 'register':
        return <AuthPage mode="register" />;
      case 'farming-guide':
        return <FarmingGuidePage />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'farmer-dashboard':
        return <FarmerDashboard />;
      case 'buyer-dashboard':
        return <BuyerDashboard />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'about':
      case 'contact':
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4EC] text-[#17281E]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <AgreementModal />
      <FloatingVoiceButton />
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#103824] text-white px-5 py-3 rounded-xl text-sm font-medium shadow-xl border border-white/15 max-w-[90vw] text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
