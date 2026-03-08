import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import {
  LayoutDashboard, Calculator, LogOut, Menu, X, ChevronDown,
  BarChart3, User, Settings, Sparkles, Shield
} from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = user ? [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tools/sample-size', label: 'Calculadora', icon: Calculator },
  ] : [];

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-white/90 backdrop-blur-xl shadow-sm border-b border-slate-200/60'
        : 'bg-white/70 backdrop-blur-md border-b border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center group">
              <img
                src="/logo.png"
                alt="SurveyLab"
                className="h-14 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </Link>

            {/* Desktop Navigation */}
            {user && (
              <div className="hidden md:flex items-center ml-10 space-x-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                        isActive(link.to)
                          ? 'bg-primary-50 text-primary-600 shadow-sm shadow-primary-100'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* User Menu */}
                <div className="relative group">
                  <button className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-100/80 transition-all duration-200">
                    <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white">
                      {user.avatarUrl ? (
                        <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                      ) : (
                        user.fullName?.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="hidden sm:block text-left">
                      <div className="text-sm font-semibold text-slate-900 leading-none">{user.fullName}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{user.institution || 'Investigador'}</div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400 transition-transform duration-200 group-hover:rotate-180" />
                  </button>

                  {/* Dropdown */}
                  <div className="dropdown-menu">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold shadow-sm">
                          {user.avatarUrl ? (
                            <img src={user.avatarUrl} alt="" className="w-10 h-10 rounded-xl object-cover" />
                          ) : (
                            user.fullName?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{user.fullName}</div>
                          <div className="text-xs text-slate-500">{user.email}</div>
                        </div>
                      </div>
                    </div>
                    <div className="py-1">
                      <Link to="/dashboard" className="dropdown-item">
                        <LayoutDashboard className="w-4 h-4 text-slate-400" />
                        Dashboard
                      </Link>
                      <Link to="/profile" className="dropdown-item">
                        <User className="w-4 h-4 text-slate-400" />
                        Mi Perfil
                      </Link>
                      <Link to="/tools/sample-size" className="dropdown-item">
                        <Calculator className="w-4 h-4 text-slate-400" />
                        Calculadora
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="dropdown-item">
                          <Shield className="w-4 h-4 text-primary-500" />
                          <span className="text-primary-600 font-semibold">Panel Admin</span>
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-slate-100 py-1">
                      <button onClick={handleLogout} className="dropdown-item-danger w-full">
                        <LogOut className="w-4 h-4" />
                        Cerrar Sesion
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:flex items-center gap-1.5 text-slate-600 hover:text-slate-900 px-4 py-2 text-sm font-medium transition-all duration-200 rounded-xl hover:bg-slate-100"
                >
                  Iniciar Sesion
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  <Sparkles className="w-4 h-4" />
                  Comenzar
                </Link>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all duration-200 active:scale-90"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-slate-200 animate-fade-in-down space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive(link.to)
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {link.label}
                </Link>
              );
            })}
            {user && (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  <User className="w-5 h-5" />
                  Mi Perfil
                </Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-primary-600 hover:bg-primary-50"
                  >
                    <Shield className="w-5 h-5" />
                    Panel Admin
                  </Link>
                )}
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full"
                >
                  <LogOut className="w-5 h-5" />
                  Cerrar Sesion
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
