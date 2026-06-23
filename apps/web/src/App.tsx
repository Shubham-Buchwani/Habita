import { BrowserRouter, Routes, Route, NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { LayoutDashboard as LayoutIcon, Wrench as WrenchIcon, Bell as BellIcon, Building2 as BuildingIcon, Users as UsersIcon, CreditCard as CreditCardIcon, UserCheck as UserCheckIcon, Calendar as CalendarIcon, Shield as ShieldIcon, Globe } from 'lucide-react';

import DashboardHome from './pages/DashboardHome';
import ComplaintsPage from './pages/ComplaintsPage';
import NoticesPage from './pages/NoticesPage';
import ApprovalsPage from './pages/ApprovalsPage';
import PaymentsPage from './pages/PaymentsPage';
import VisitorsPage from './pages/VisitorsPage';
import AmenitiesPage from './pages/AmenitiesPage';
import StaffPage from './pages/StaffPage';
import SecurityPage from './pages/SecurityPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CompleteProfilePage from './pages/CompleteProfilePage';
import PhotosPage from './pages/PhotosPage';
import SuperadminLayout from './pages/superadmin/SuperadminLayout';
import SystemSocietiesList from './pages/superadmin/SystemSocietiesList';
import SystemSocietyDetails from './pages/superadmin/SystemSocietyDetails';
function Sidebar() {
  const token = localStorage.getItem('auth_token');
  let hasSocietyId = false;
  let isSystemAdmin = false;
  
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      hasSocietyId = !!payload.societyId;
      isSystemAdmin = !!payload.isSystemAdmin;
    } catch (e) {}
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <BuildingIcon size={28} color="#4ADE80" />
        Habita
      </div>
      {hasSocietyId && (
        <nav className="nav-menu">
          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
          <LayoutIcon size={20} /> Dashboard
        </NavLink>
        <NavLink to="/payments" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <CreditCardIcon size={20} /> Payments
        </NavLink>
        <NavLink to="/visitors" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <UserCheckIcon size={20} /> Visitors
        </NavLink>
        <NavLink to="/amenities" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <CalendarIcon size={20} /> Amenities
        </NavLink>
        <NavLink to="/staff" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <UsersIcon size={20} /> Staff
        </NavLink>
        <NavLink to="/security" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ShieldIcon size={20} /> Security
        </NavLink>
        <NavLink to="/complaints" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <WrenchIcon size={20} /> Complaints
        </NavLink>
        <NavLink to="/photos" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutIcon size={20} /> Photos
        </NavLink>
        <NavLink to="/notices" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BellIcon size={20} /> Notices
        </NavLink>
        <NavLink to="/approvals" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <UsersIcon size={20} /> Approvals
        </NavLink>
        </nav>
      )}
      <div style={{ marginTop: 'auto', padding: '20px' }}>
        {isSystemAdmin && (
          <NavLink 
            to="/system-admin" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              gap: '8px',
              width: '100%', 
              padding: '10px', 
              backgroundColor: 'var(--primary-green)', 
              color: 'black', 
              borderRadius: '8px',
              textDecoration: 'none',
              fontWeight: 600,
              marginBottom: '12px'
            }}
          >
            <Globe size={16} /> Habita HQ
          </NavLink>
        )}
        <button 
          onClick={() => {
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
          }}
          style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', borderRadius: '8px' }}>
          Logout
        </button>
      </div>
    </aside>
  );
}

function Layout() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-wrapper">
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (payload.isSystemAdmin && !payload.societyId) {
      return <Navigate to="/system-admin" replace />;
    }
  } catch (e) {}

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          <AuthWrapper>
            {(onLogin) => <LoginPage onLogin={onLogin} />}
          </AuthWrapper>
        } />
        <Route path="/signup" element={
          <AuthWrapper>
            {(onLogin) => <SignupPage onLogin={onLogin} />}
          </AuthWrapper>
        } />
        <Route path="/complete-profile" element={<CompleteProfileWrapper />} />

        {/* Protected Dashboard Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardHome />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="visitors" element={<VisitorsPage />} />
          <Route path="amenities" element={<AmenitiesPage />} />
          <Route path="staff" element={<StaffPage />} />
          <Route path="security" element={<SecurityPage />} />
          <Route path="complaints" element={<ComplaintsPage />} />
          <Route path="notices" element={<NoticesPage />} />
          <Route path="approvals" element={<ApprovalsPage />} />
          <Route path="photos" element={<PhotosPage />} />
        </Route>

        {/* Superadmin Routes */}
        <Route path="/system-admin" element={<SuperadminLayout />}>
          <Route index element={<SystemSocietiesList />} />
          <Route path="societies/:id" element={<SystemSocietyDetails />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

// Helpers to handle auth redirects
function AuthWrapper({ children }: { children: (onLogin: (hasPhone: boolean) => void) => React.ReactNode }) {
  const navigate = useNavigate();
  
  const handleLogin = (hasPhone: boolean) => {
    if (!hasPhone) {
      navigate('/complete-profile');
    } else {
      navigate('/');
    }
  };

  return <>{children(handleLogin)}</>;
}

function CompleteProfileWrapper() {
  const navigate = useNavigate();
  return <CompleteProfilePage onComplete={() => navigate('/')} />;
}
