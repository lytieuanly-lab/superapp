import { useEffect, useState } from 'react';
import rawContentData from './data/contentData.json';
import { ContentData, ModuleId } from './types/app';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { FaqGuideView } from './components/FaqGuideView';
import { IpayDownloadView } from './components/IpayDownloadView';
import { FlappyVoucherGame } from './components/FlappyVoucherGame';
import { DepositCalculatorView } from './components/DepositCalculatorView';
import { LoanScheduleView } from './components/LoanScheduleView';
import { FeaturedProductsView } from './components/FeaturedProductsView';
import { BranchesView } from './components/BranchesView';

const contentData = rawContentData as ContentData;

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('home');

  const handleNavigate = (moduleId: ModuleId) => {
    setActiveModule(moduleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    window.onFlappyVoucherWin = (payload) => {
      try {
        localStorage.setItem('vb_last_win_event', JSON.stringify(payload));
      } catch {
        // ignore storage errors
      }
    };
    window.onFlappyVoucherLose = (payload) => {
      try {
        localStorage.setItem('vb_last_lose_event', JSON.stringify(payload));
      } catch {
        // ignore storage errors
      }
    };

    return () => {
      delete window.onFlappyVoucherWin;
      delete window.onFlappyVoucherLose;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header
        brandName={contentData.brand.name}
        logoUrl={contentData.brand.logoUrl}
        activeModule={activeModule}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {activeModule === 'home' && (
          <HomeView data={contentData} onNavigate={handleNavigate} />
        )}
        {activeModule === 'faq' && (
          <FaqGuideView
            faq={contentData.faq}
            brand={contentData.brand}
            onGoHome={() => handleNavigate('home')}
          />
        )}
        {activeModule === 'ipay' && (
          <IpayDownloadView ipay={contentData.ipay} />
        )}
        {activeModule === 'game' && (
          <FlappyVoucherGame
            gameConfig={contentData.game}
            onGoHome={() => handleNavigate('home')}
          />
        )}
        {activeModule === 'deposit' && (
          <DepositCalculatorView deposit={contentData.deposit} />
        )}
        {activeModule === 'loan' && (
          <LoanScheduleView loan={contentData.loan} />
        )}
        {activeModule === 'products' && (
          <FeaturedProductsView
            products={contentData.products}
            brand={contentData.brand}
          />
        )}
        {activeModule === 'branches' && (
          <BranchesView
            branches={contentData.branches}
            brand={contentData.brand}
          />
        )}
      </main>

      <Footer brand={contentData.brand} />

      <MobileBottomNav
        activeModule={activeModule}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
