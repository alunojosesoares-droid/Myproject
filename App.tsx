

import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Outlet, useLocation, Navigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import AdvisorPage from './pages/AdvisorPage';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import MainLayout from './components/MainLayout';
import ConfirmAdvisorPage from './pages/ConfirmAdvisorPage';
import SearchResultsPage from './pages/SearchResultsPage';
import ProfilePage from './pages/ProfilePage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfUsePage from './pages/TermsOfUsePage';
import RankingsPage from './pages/RankingsPage';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import ManualAdvisorPage from './pages/ManualAdvisorPage';
import AboutPage from './pages/AboutPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ApproveStoryPage from './pages/ApproveStoryPage';
import RejectStoryPage from './pages/RejectStoryPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AwardsPage from './pages/AwardsPage';
// import CompleteProfilePage from './pages/CompleteProfilePage'; // Removido
// import { HelmetProvider } from 'react-helmet-async';

const RequireAccess = () => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">Verificando sessão...</div>;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Com o novo fluxo, firstName e lastName são definidos no registro.
    // primaryRole e institution podem ser opcionais ou definidos no registro.
    // Se precisarmos que o primaryRole seja definido, esta lógica precisaria ser reavaliada.
    // Por enquanto, consideramos que se o usuário existe, ele tem acesso.
    
    return <Outlet />;
};

function App() {
  return (
    // <HelmetProvider>
      <LanguageProvider>
        <AuthProvider>
          <HashRouter>
            <Routes>
              {/* Standalone pages (no MainLayout) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              {/* <Route path="/complete-profile" element={<CompleteProfilePage />} /> */} {/* Removido */}
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/approve-story/:id" element={<ApproveStoryPage />} />
              <Route path="/reject-story/:id" element={<RejectStoryPage />} />
              
              {/* Main application routes with Header/Footer */}
              <Route element={<MainLayout />}>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/awards" element={<AwardsPage />} />
                <Route path="/search-results" element={<SearchResultsPage />} />
                <Route path="/confirm-advisor/:orcid" element={<ConfirmAdvisorPage />} />
                <Route path="/manual-advisor/:orcid" element={<ManualAdvisorPage />} />
                <Route path="/advisor/:orcid" element={<AdvisorPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms-of-use" element={<TermsOfUsePage />} />
                <Route path="/rankings" element={<RankingsPage />} />

                {/* Protected Routes */}
                <Route element={<RequireAccess />}>
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} /> 
                </Route>
              </Route>
            </Routes>
          </HashRouter>
        </AuthProvider>
      </LanguageProvider>
    // </HelmetProvider>
  );
}

export default App;