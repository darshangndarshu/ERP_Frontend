import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Card, Result, Button, Spin } from 'antd';
import { MainLayout } from '../layouts/MainLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { ParentStudentDashboard } from '../pages/student/ParentStudentDashboard';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { TeacherDashboard } from '../pages/teacher/TeacherDashboard';
import { StudentsListPage } from '../pages/students/StudentsListPage';
import { TeachersListPage } from '../pages/teachers/TeachersListPage';
import { FeesManagementPage } from '../pages/fees/FeesManagementPage';
import { AttendancePage } from '../pages/attendance/AttendancePage';
import { ExamsPage } from '../pages/exams/ExamsPage';
import { NoticesPage } from '../pages/notices/NoticesPage';
import { TimetablePage } from '../pages/timetable/TimetablePage';
import { useAuth } from '../context/AuthContext';

const GenericModulePlaceholder = ({ title, desc }) => (
  <Card style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)', textAlign: 'center', padding: '40px 20px' }}>
    <Result
      status="info"
      title={`${title} Module`}
      subTitle={desc || 'This module is configured and ready for the backend integration phase.'}
      extra={
        <Link to="/parent">
          <Button type="primary" style={{ backgroundColor: '#042954' }}>
            Back to Dashboard
          </Button>
        </Link>
      }
    />
  </Card>
);

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin size="large" tip="Restoring session..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const HomeRedirect = () => {
  const { role } = useAuth();
  if (role === 'admin') return <Navigate to="/admin" replace />;
  if (role === 'teacher') return <Navigate to="/teacher" replace />;
  return <Navigate to="/parent" replace />;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<HomeRedirect />} />

        {/* 3 Primary Role Dashboards */}
        <Route path="parent" element={<ParentStudentDashboard />} />
        <Route path="student" element={<Navigate to="/parent" replace />} />
        <Route path="admin" element={<AdminDashboard />} />
        <Route path="teacher" element={<TeacherDashboard />} />

        {/* Core ERP Modules */}
        <Route path="students" element={<StudentsListPage />} />
        <Route path="teachers" element={<TeachersListPage />} />
        <Route path="fees" element={<FeesManagementPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="timetable" element={<TimetablePage />} />
        <Route path="notices" element={<NoticesPage />} />

        {/* Ancillary Modules */}
        <Route path="classes" element={<GenericModulePlaceholder title="Classes & Sections Master" desc="API ready at /api/v1/academics/classes." />} />
        <Route path="subjects" element={<GenericModulePlaceholder title="Curriculum & Subjects" desc="API ready at /api/v1/academics/subjects." />} />
        <Route path="transport" element={<GenericModulePlaceholder title="Transport & Fleet Tracking" desc="Bus routes, vehicle fleet status, and GPS stop tracking." />} />
        <Route path="hostel" element={<GenericModulePlaceholder title="Hostel Management" desc="Room allocation, mess billing, and curfew logs." />} />
        <Route path="messages" element={<GenericModulePlaceholder title="Internal Messaging" desc="Direct communications between parents, teachers, and school administration." />} />
        <Route path="settings" element={<GenericModulePlaceholder title="System Settings" desc="Configure school details, academic sessions, grading scales, and branding." />} />

        <Route path="*" element={<HomeRedirect />} />
      </Route>
    </Routes>
  );
};
