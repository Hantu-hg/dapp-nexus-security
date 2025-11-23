import { useState } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import '@rainbow-me/rainbowkit/styles.css';
import { wagmiConfig } from './config/wagmi';
import { Navigation } from './components/Navigation';
import { SecurityDashboard } from './components/SecurityDashboard';
import { TokenApprovalManager } from './components/TokenApprovalManager';
import { TransactionSimulator } from './components/TransactionSimulator';
import { ContractScanner } from './components/ContractScanner';
import { ScamReporter } from './components/ScamReporter';
import { SecuritySettings } from './components/SecuritySettings';

const queryClient = new QueryClient();

function AppContent() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <SecurityDashboard />;
      case 'approvals':
        return <TokenApprovalManager />;
      case 'simulator':
        return <TransactionSimulator />;
      case 'scanner':
        return <ContractScanner />;
      case 'report':
        return <ScamReporter />;
      case 'settings':
        return <SecuritySettings />;
      default:
        return <SecurityDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderView()}
      </main>
    </div>
  );
}

function App() {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <AppContent />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
