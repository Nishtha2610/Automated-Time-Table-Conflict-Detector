import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { TimetableProvider, useTimetable } from './context/TimetableContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginScreen from './components/LoginScreen';

import Dashboard from './pages/Dashboard';
import WeeklyMatrix from './pages/WeeklyMatrix';
import ScheduleBuilder from './pages/ScheduleBuilder';
import ConflictReports from './pages/ConflictReports';
import ResourceManagement from './pages/ResourceManagement';
import FacultyLeaveManager from './pages/FacultyLeaveManager';

import './App.css';

function AppShell() {
  const { user, theme, isSidebarOpen, setIsSidebarOpen } = useTimetable();

  if (!user) {
    return (
      <>
        <LoginScreen />
        <ToastContainer position="bottom-right" autoClose={3500} theme={theme} />
      </>
    );
  }

  return (
    <BrowserRouter>
      <div className="app-layout">
        {/* Responsive mobile drawer backdrop */}
        {isSidebarOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left-Hand Side Navigation Panel */}
        <Sidebar />

        {/* Right-Hand Side Main Content Area */}
        <div className="app-main-viewport">
          <Header />
          <main className="content-scroll-area">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/matrix" element={<WeeklyMatrix />} />
              <Route path="/builder" element={<ScheduleBuilder />} />
              <Route path="/conflicts" element={<ConflictReports />} />
              <Route path="/resources" element={<ResourceManagement />} />
              <Route path="/leaves" element={<FacultyLeaveManager />} />
            </Routes>
          </main>
        </div>

        {/* Toast Notification Container */}
        <ToastContainer position="bottom-right" autoClose={3500} theme={theme} />
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <TimetableProvider>
      <AppShell />
    </TimetableProvider>
  );
}
