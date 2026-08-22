import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import IAMPage from './pages/IAMPage';
import MonitoringPage from './pages/MonitoringPage';
import DeploymentsPage from './pages/DeploymentsPage';
import DeploymentCustomizationPage from './pages/DeploymentCustomizationPage';
import ServicesPage from './pages/ServicesPage';
import BillingPage from './pages/BillingPage';
import AuditLogsPage from './pages/AuditLogsPage';
import SecurityCenterPage from './pages/SecurityCenterPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="app-loading">Preparing control room...</div>;
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function PermissionRoute({ permission, children }) {
  const { hasPermission } = useAuth();
  if (!hasPermission(permission)) return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="app-loading">Preparing control room...</div>;
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/iam" element={<ProtectedRoute><PermissionRoute permission="iam"><IAMPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/monitoring" element={<ProtectedRoute><PermissionRoute permission="performance"><MonitoringPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/deployments" element={<ProtectedRoute><PermissionRoute permission="deployments"><DeploymentsPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/deployment-options" element={<ProtectedRoute><PermissionRoute permission="deployments"><DeploymentCustomizationPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/new-deployment" element={<ProtectedRoute><PermissionRoute permission="deployments"><DeploymentCustomizationPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/services" element={<ProtectedRoute><PermissionRoute permission="services"><ServicesPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/billing" element={<ProtectedRoute><PermissionRoute permission="billing"><BillingPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/audit-logs" element={<ProtectedRoute><PermissionRoute permission="auditLogs"><AuditLogsPage /></PermissionRoute></ProtectedRoute>} />
      <Route path="/security" element={<ProtectedRoute><SecurityCenterPage /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: '0',
              background: '#242421',
              color: '#F0EDE6',
              fontSize: '0.875rem',
              border: '1px solid #4A4843',
            },
          }}
        />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
