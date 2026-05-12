import { NavLink } from 'react-router-dom';
import { useAuth } from '../../src/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ mobileMenuOpen }) {
  
  const { user } = useAuth();
  const navigate = useNavigate();
const lockIcon = "M17 11V7a5 5 0 00-10 0v4M7 11h10a1 1 0 011 1v7a1 1 0 01-1 1H7a1 1 0 01-1-1v-7a1 1 0 011-1z";
  const profileIcon = "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z";

  // Criação da lista NAV dinâmica!
  const navItems = [
    { id: 'home', path: '/', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6', label: 'Home' },
    { id: 'recipes', path: '/recipes', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6', label: 'Recipes' },
    { id: 'goal', path: '/goal', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', label: 'My Goal' },
    { id: 'workouts', path: '/workouts', icon: 'M13 10V3L4 14h7v7l9-11h-7z', label: 'Workouts' },
    user
      ? { id: 'profile', path: '/profile', icon: profileIcon, label: 'Profile' }
      : { id: 'login', path: '/login', icon: lockIcon, label: 'Iniciar sessão' },
    { id: 'settings', path: '/settings', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z', label: 'Settings' }
  ];

  const apiServices = ['TheMealDB', 'CalorieNinjas', 'Gemini', 'Youtube'];

  return (
    <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#gradient)"/>
            <path d="M20 10 L20 20 L28 28 M12 28 L20 20" stroke="white" strokeWidth="3" strokeLinecap="round"/>
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0%" stopColor="#6DDC5F"/>
                <stop offset="100%" stopColor="#FF914D"/>
              </linearGradient>
            </defs>
          </svg>
          <div className="logo-text">
            <h1>Recipe Finder</h1>
            <p>Smart Meal Planner</p>
          </div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(nav => (
          <NavLink
            key={nav.id}
            to={nav.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <svg className="nav-icon" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={nav.icon}/>
            </svg>
            <span>{nav.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="api-info">
          <p className="api-title">API Integration</p>
          {apiServices.map(api => (
            <div key={api} className="api-status">
              <div className="api-dot"></div>
              <span>{api}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
