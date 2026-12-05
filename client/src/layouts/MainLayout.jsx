import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Clock, CreditCard, Layers, LayoutDashboard, Wrench } from 'lucide-react';
import { Sidebar } from '../components/navigation/Sidebar';
import { TopBar } from '../components/navigation/TopBar';
import {
  ConfirmActionModal,
  IncidentReportModal,
  ToastContainer,
  TransactionDetailModal,
} from '../components/ui/ModalsAndToasts';

export function MainLayout({ children }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const mobileTabs = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/workspace', label: 'Adapted', icon: Layers },
    { to: '/transactions', label: 'Txns', icon: CreditCard },
    { to: '/events', label: 'Events', icon: Clock },
    { to: '/resolution', label: 'Resolve', icon: Wrench },
  ];

  return (
    <div className="min-h-screen webmorph-bg text-slate-100 flex">
      <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 py-5 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation for responsive screen adaptation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B0F21]/95 backdrop-blur-xl border-t border-white/10 flex items-center justify-around py-2 px-2">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 text-[10px] font-medium px-2.5 py-1 rounded-xl ${
                  isActive ? 'text-cyan-300 bg-violet-500/20' : 'text-slate-400'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <ToastContainer />
      <TransactionDetailModal />
      <IncidentReportModal />
      <ConfirmActionModal />
    </div>
  );
}
