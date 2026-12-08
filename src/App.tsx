/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { DonorDashboard } from './pages/DonorDashboard';
import { AddFoodPage } from './pages/AddFoodPage';
import { NgoDashboard } from './pages/NgoDashboard';
import { RequestsPage } from './pages/RequestsPage';
import { DemandPredictionPage } from './pages/DemandPredictionPage';
import { ReportsPage } from './pages/ReportsPage';

const AppRouter: React.FC = () => {
  const { currentPage, currentUser } = useApp();

  if (currentPage === 'home') return <HomePage />;
  if (currentPage === 'login') return <LoginPage />;
  if (currentPage === 'register') return <RegisterPage />;

  // Guard workspace routes: redirect to login if signed out
  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <WorkspaceLayout>
      {currentPage === 'admin-dashboard' && <AdminDashboard />}
      {currentPage === 'admin-users' && <AdminUsersPage />}
      {currentPage === 'donor-dashboard' && <DonorDashboard />}
      {currentPage === 'add-food' && <AddFoodPage />}
      {currentPage === 'ngo-dashboard' && <NgoDashboard />}
      {currentPage === 'requests' && <RequestsPage />}
      {currentPage === 'prediction' && <DemandPredictionPage />}
      {currentPage === 'reports' && <ReportsPage />}
    </WorkspaceLayout>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
      <ToastContainer />
    </AppProvider>
  );
}
