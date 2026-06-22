import { NavLink, Outlet, Navigate } from 'react-router-dom';
import { Building2, Globe, ArrowLeft } from 'lucide-react';

function SuperadminSidebar() {
  return (
    <aside className="sidebar" style={{ borderRight: '1px solid rgba(74, 222, 128, 0.2)', backgroundColor: '#0A1A10' }}>
      <div className="sidebar-logo">
        <Globe size={28} color="#4ADE80" />
        Habita HQ
      </div>
      <nav className="nav-menu">
        <NavLink to="/system-admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
          <Building2 size={20} /> Societies
        </NavLink>
        {/* Placeholder for future global metrics/settings */}
        {/* <NavLink to="/system-admin/metrics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} /> Platform Metrics
        </NavLink> */}
      </nav>
      <div style={{ marginTop: 'auto', padding: '20px' }}>
        <NavLink 
          to="/" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            gap: '8px',
            width: '100%', 
            padding: '10px', 
            background: 'transparent', 
            border: '1px solid rgba(255,255,255,0.2)', 
            color: 'white', 
            borderRadius: '8px',
            textDecoration: 'none',
            fontSize: '14px'
          }}
        >
          <ArrowLeft size={16} /> Exit HQ
        </NavLink>
      </div>
    </aside>
  );
}

export default function SuperadminLayout() {
  const token = localStorage.getItem('auth_token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (!payload.isSystemAdmin) {
      return <Navigate to="/" replace />;
    }
  } catch (e) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="app-container">
      <SuperadminSidebar />
      <div className="main-wrapper">
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
