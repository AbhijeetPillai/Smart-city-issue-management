import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAppStore } from '../../store/useAppStore';
import { LayoutDashboard, LogOut, ChevronDown, FileText, HelpCircle, Building2 } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAppStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Services', path: '/services' },
    { label: 'Contact Us', path: '/contact' },
  ];

  return (
    <nav className="sticky top-0 z-[2000] bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm px-6 py-3 flex items-center justify-between">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition">
        <div className="flex items-end gap-0.5">
          <div className="w-3 h-5 bg-green-500 rounded-sm" />
          <div className="w-3 h-7 bg-blue-600 rounded-sm" />
          <div className="w-3 h-4 bg-green-400 rounded-sm" />
        </div>
        <span className="text-lg font-bold text-gray-800">Smart City</span>
      </Link>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-7">
        {navLinks.map(link => (
          <Link
            key={link.path}
            to={link.path}
            className={`text-sm font-medium transition ${
              location.pathname === link.path
                ? 'text-blue-600'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition">
          <HelpCircle size={16} />
          <span className="hidden sm:inline">Help</span>
        </button>

        {user ? (
          <>
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-full transition shadow-sm"
              >
                <LayoutDashboard size={14} />
                Admin
              </Link>
            )}
            {user.role !== 'admin' && (
              <Link
                to="/my-reports"
                className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold rounded-full transition"
              >
                <FileText size={14} />
                My Reports
              </Link>
            )}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition"
              >
                <div className="h-8 w-8 bg-gradient-to-tr from-orange-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm shadow">
                  {user.full_name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block max-w-[90px] truncate">
                  {user.full_name?.split(' ')[0]}
                </span>
                <ChevronDown size={13} className="text-gray-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900 truncate">{user.full_name}</p>
                    <p className="text-xs text-gray-400 truncate">{user.email}</p>
                    <span className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      user.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      user.role === 'staff' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link
              to="/register"
              className="px-5 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-full transition shadow-sm"
            >
              Register
            </Link>
            <Link
              to="/login"
              className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold rounded-full transition shadow-sm"
            >
              Login
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
