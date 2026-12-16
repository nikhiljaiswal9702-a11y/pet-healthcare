import { Route, Routes } from 'react-router-dom';
import ProtectedRoute, { GuestRoute } from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Overview from './pages/Overview';
import Pets from './pages/Pets';
import PetDetail from './pages/PetDetail';
import Appointments from './pages/Appointments';
import BookAppointment from './pages/BookAppointment';
import Prescriptions from './pages/Prescriptions';
import MedicalHistory from './pages/MedicalHistory';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Assistant from './pages/Assistant';
import NotFound from './pages/NotFound';
import Landing from './pages/Landing';

// The dashboard is the pet-owner portal. Vet/admin accounts use the role-protected API (see README).
function OwnerOnly({ children }) {
  const { user, logout } = useAuth();
  if (user.role === 'owner') return children;
  return (
    <div className="mx-auto mt-20 max-w-md rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-soft">
      <div className="text-5xl">🩺</div>
      <h1 className="mt-4 text-xl font-bold">Veterinary staff account</h1>
      <p className="mt-2 text-sm text-slate-500">This portal is for pet owners. Staff manage prescriptions, records and appointment status through the secured API endpoints.</p>
      <button className="btn-primary mt-6" onClick={logout}>Log out</button>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      <Route element={<ProtectedRoute><OwnerOnly><DashboardLayout /></OwnerOnly></ProtectedRoute>}>
        <Route path="/dashboard" element={<Overview />} />
        <Route path="/pets" element={<Pets />} />
        <Route path="/pets/:id" element={<PetDetail />} />
        <Route path="/appointments" element={<Appointments />} />
        <Route path="/appointments/book" element={<BookAppointment />} />
        <Route path="/prescriptions" element={<Prescriptions />} />
        <Route path="/history" element={<MedicalHistory />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/" element={<GuestRoute><Landing /></GuestRoute>} />
    </Routes>
  );
}
