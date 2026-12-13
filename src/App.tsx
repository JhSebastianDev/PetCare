import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { GuestRoute, ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { BookingPage } from './pages/BookingPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { LoginPage } from './pages/LoginPage';
import { PetsPage } from './pages/PetsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProviderProfilePage } from './pages/ProviderProfilePage';
import { ProviderRequestsPage } from './pages/ProviderRequestsPage';
import { ProvidersPage } from './pages/ProvidersPage';
import { RegisterPage } from './pages/RegisterPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/registro" element={<GuestRoute><RegisterPage /></GuestRoute>} />

          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />

            {/* Dueño de mascota */}
            <Route path="mascotas" element={<ProtectedRoute roles={['owner']}><PetsPage /></ProtectedRoute>} />
            <Route path="citas" element={<ProtectedRoute roles={['owner']}><AppointmentsPage /></ProtectedRoute>} />
            <Route path="agendar" element={<ProtectedRoute roles={['owner']}><BookingPage /></ProtectedRoute>} />
            <Route path="proveedores" element={<ProtectedRoute roles={['owner']}><ProvidersPage /></ProtectedRoute>} />
            <Route path="proveedores/:id" element={<ProtectedRoute roles={['owner']}><ProviderProfilePage /></ProtectedRoute>} />
            <Route path="historial" element={<ProtectedRoute roles={['owner']}><HistoryPage /></ProtectedRoute>} />

            {/* Proveedor */}
            <Route path="solicitudes" element={<ProtectedRoute roles={['provider']}><ProviderRequestsPage /></ProtectedRoute>} />
            <Route path="perfil" element={<ProtectedRoute roles={['provider']}><ProfilePage /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}