import { Route, Routes } from 'react-router-dom'
import SiteLayout from './layouts/SiteLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import MembershipsPage from './pages/MembershipsPage.jsx'
import ClassesPage from './pages/ClassesPage.jsx'
import TrainersPage from './pages/TrainersPage.jsx'
import ContactPage from './pages/ContactPage.jsx'
import AdminLoginPage from './pages/AdminLoginPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AdminMembershipPlansPage from './pages/AdminMembershipPlansPage.jsx'
import AdminPromotionsPage from './pages/AdminPromotionsPage.jsx'
import AdminClassesPage from './pages/AdminClassesPage.jsx'
import AdminTrainersPage from './pages/AdminTrainersPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/memberships" element={<MembershipsPage />} />
        <Route path="/classes" element={<ClassesPage />} />
        <Route path="/trainers" element={<TrainersPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/membership-plans"
        element={
          <ProtectedRoute>
            <AdminMembershipPlansPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/promotions"
        element={
          <ProtectedRoute>
            <AdminPromotionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/classes"
        element={
          <ProtectedRoute>
            <AdminClassesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/trainers"
        element={
          <ProtectedRoute>
            <AdminTrainersPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}