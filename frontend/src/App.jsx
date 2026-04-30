// Purpose: Root routing — role-based protected routes for admin, teacher, and student

import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Public
import Home  from './pages/Home'
import Login from './pages/Login'

// Admin pages
import AdminDashboard   from './pages/admin/AdminDashboard'
import ManageStudents   from './pages/admin/ManageStudents'
import ManageTeachers   from './pages/admin/ManageTeachers'
import ManageSubjects   from './pages/admin/ManageSubjects'
import ManageClassrooms from './pages/admin/ManageClassrooms'

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import UploadMarks      from './pages/teacher/UploadMarks'
import ViewClass        from './pages/teacher/ViewClass'

// Student pages
import StudentDashboard from './pages/student/StudentDashboard'
import MyResults        from './pages/student/MyResults'
import MyProfile        from './pages/student/MyProfile'

// Layout
import Layout from './components/Layout'

function ProtectedRoute({ children, requiredRole }) {
  const { user, role, loading } = useAuth()

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>
  if (!user)   return <Navigate to="/login" replace />

  if (requiredRole && role !== requiredRole) {
    // Redirect to their own dashboard
    if (role === 'admin')   return <Navigate to="/admin"   replace />
    if (role === 'teacher') return <Navigate to="/teacher" replace />
    if (role === 'student') return <Navigate to="/student" replace />
    return <Navigate to="/login" replace />
  }

  return children
}

export default function App() {
  const { user, role } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin routes */}
      <Route path="/admin" element={
        <ProtectedRoute requiredRole="admin"><Layout /></ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="students"   element={<ManageStudents />} />
        <Route path="teachers"   element={<ManageTeachers />} />
        <Route path="subjects"   element={<ManageSubjects />} />
        <Route path="classrooms" element={<ManageClassrooms />} />
      </Route>

      {/* Teacher routes */}
      <Route path="/teacher" element={
        <ProtectedRoute requiredRole="teacher"><Layout /></ProtectedRoute>
      }>
        <Route index element={<TeacherDashboard />} />
        <Route path="upload-marks" element={<UploadMarks />} />
        <Route path="view-class"   element={<ViewClass />} />
      </Route>

      {/* Student routes */}
      <Route path="/student" element={
        <ProtectedRoute requiredRole="student"><Layout /></ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="my-results" element={<MyResults />} />
        <Route path="my-profile" element={<MyProfile />} />
      </Route>

      {/* Homepage — public, redirect logged-in users to their dashboard */}
      <Route path="/" element={
        user
          ? <Navigate to={`/${role}`} replace />
          : <Home />
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
