import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { SubmitComplaintPage } from './pages/SubmitComplaintPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { StaffDashboard } from './pages/StaffDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function EnsureDemoSession({ defaultDemoId, children }) {
  const { currentUser, loginWithDemoRole } = useApp();

  useEffect(() => {
    if (!currentUser && defaultDemoId) {
      loginWithDemoRole(defaultDemoId);
    }
  }, [currentUser, defaultDemoId, loginWithDemoRole]);

  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/student"
            element={
              <EnsureDemoSession defaultDemoId="usr-student-1">
                <StudentDashboard />
              </EnsureDemoSession>
            }
          />
          <Route
            path="/submit"
            element={
              <EnsureDemoSession defaultDemoId="usr-student-1">
                <SubmitComplaintPage />
              </EnsureDemoSession>
            }
          />
          <Route path="/track" element={<TrackComplaintPage />} />
          <Route path="/track/:id" element={<TrackComplaintPage />} />
          <Route
            path="/staff"
            element={
              <EnsureDemoSession defaultDemoId="usr-staff-exam">
                <StaffDashboard />
              </EnsureDemoSession>
            }
          />
          <Route
            path="/admin"
            element={
              <EnsureDemoSession defaultDemoId="usr-admin-1">
                <AdminDashboard />
              </EnsureDemoSession>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AppProvider>
  );
}
