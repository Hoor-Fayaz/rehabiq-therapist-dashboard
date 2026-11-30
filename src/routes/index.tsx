import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/Login/LoginPage';
import { DashboardOverviewPage } from '../pages/Dashboard/DashboardOverviewPage';
import { PatientsPage } from '../pages/Patients/PatientsPage';
import { PatientDetailsPage } from '../pages/PatientDetails/PatientDetailsPage';
import { ExerciseAssignmentsPage } from '../pages/ExerciseAssignments/ExerciseAssignmentsPage';
import { SessionsPage } from '../pages/Sessions/SessionsPage';
import { SessionDetailsPage } from '../pages/SessionDetails/SessionDetailsPage';
import { RecommendationsPage } from '../pages/Recommendations/RecommendationsPage';
import { ReportsPage } from '../pages/Reports/ReportsPage';
import { RAGAssistantPage } from '../pages/RAGAssistant/RAGAssistantPage';
import { SettingsPage } from '../pages/Settings/SettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<DashboardOverviewPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="patients/:id" element={<PatientDetailsPage />} />
        <Route path="assignments" element={<ExerciseAssignmentsPage />} />
        <Route path="sessions" element={<SessionsPage />} />
        <Route path="sessions/:id" element={<SessionDetailsPage />} />
        <Route path="recommendations" element={<RecommendationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="rag-assistant" element={<RAGAssistantPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
