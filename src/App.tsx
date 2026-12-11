import React from 'react';
import { AppShell } from './components/AppShell';
import { ArmadaProvider, useArmada } from './context/ArmadaContext';
import { DashboardView } from './pages/DashboardView';
import { LaporanView } from './pages/LaporanView';
import { MasterDataView } from './pages/MasterDataView';
import { RawDataView } from './pages/RawDataView';

function PageRouter() {
  const { activePage } = useArmada();

  switch (activePage) {
    case 'dashboard':
      return <DashboardView />;
    case 'master-data':
      return <MasterDataView />;
    case 'raw-data':
      return <RawDataView />;
    case 'laporan':
      return <LaporanView />;
  }
}

export default function App() {
  return (
    <ArmadaProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
    </ArmadaProvider>
  );
}
