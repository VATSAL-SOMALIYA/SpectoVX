import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { WebMorphProvider } from './context/WebMorphContext';
import { MainLayout } from './layouts/MainLayout';
import { OverviewDashboardPage } from './pages/OverviewDashboardPage';
import { IntentCentrePage } from './pages/IntentCentrePage';
import { AdaptiveWorkspacePage } from './pages/AdaptiveWorkspacePage';
import { TransactionsPage } from './pages/TransactionsPage';
import { RootCausePage } from './pages/RootCausePage';
import { EventTimelinePage } from './pages/EventTimelinePage';
import { ResolutionCentrePage } from './pages/ResolutionCentrePage';
import { PersonalizationPage } from './pages/PersonalizationPage';

export default function App() {
  return (
    <BrowserRouter>
      <WebMorphProvider>
        <MainLayout>
          <Routes>
            <Route path="/" element={<OverviewDashboardPage />} />
            <Route path="/intent-centre" element={<IntentCentrePage />} />
            <Route path="/workspace" element={<AdaptiveWorkspacePage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/root-cause" element={<RootCausePage />} />
            <Route path="/events" element={<EventTimelinePage />} />
            <Route path="/resolution" element={<ResolutionCentrePage />} />
            <Route path="/personalization" element={<PersonalizationPage />} />
          </Routes>
        </MainLayout>
      </WebMorphProvider>
    </BrowserRouter>
  );
}
