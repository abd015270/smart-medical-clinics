import React, { useState } from 'react';
import { Link, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, Heart, Bell, User, ChevronDown, Stethoscope } from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const dashboardLink = {
    admin: '/admin', doctor: '/doctor', clinic_manager: '/clinic-manager', patient: '/dashboard',
  }[user?.role] || '/dashboard';

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-bold text-gray-900 text-sm leading-none block">Smart Medical</span>
                <span className="text-primary-600 text-xs font-medium">Clinics System</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/clinics" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">Clinics</Link>
              <Link to="/doctors" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors">Doctors</Link>
              <Link to="/ai-assistant" className="text-gray-600 hover:text-primary-600 font-medium text-sm transition-colors flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />AI Assistant
              </Link>
            </div>

            {/* Auth */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="relative">
                  <button onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-primary-700 font-semibold text-sm">{user.firstName?.[0]}{user.lastName?.[0]}</span>
                      )}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{user.firstName}</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                      <Link to={dashboardLink} onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                        <User className="w-4 h-4" /> Dashboard
                      </Link>
                      <hr className="my-1 border-gray-100" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-primary-600 px-4 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 px-5 py-2 rounded-xl transition-colors shadow-sm">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu btn */}
            <button className="md:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-50"
              onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-2 animate-fade-in">
            <Link to="/clinics" className="block px-4 py-2.5 text-gray-700 rounded-xl hover:bg-gray-50">Clinics</Link>
            <Link to="/doctors" className="block px-4 py-2.5 text-gray-700 rounded-xl hover:bg-gray-50">Doctors</Link>
            <Link to="/ai-assistant" className="block px-4 py-2.5 text-gray-700 rounded-xl hover:bg-gray-50">AI Assistant</Link>
            <hr className="border-gray-100" />
            {user ? (
              <>
                <Link to={dashboardLink} className="block px-4 py-2.5 text-primary-600 font-medium rounded-xl hover:bg-primary-50">Dashboard</Link>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 text-red-600 rounded-xl hover:bg-red-50">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-4 py-2.5 text-gray-700 rounded-xl hover:bg-gray-50">Sign In</Link>
                <Link to="/register" className="block px-4 py-2.5 text-center text-white bg-primary-600 rounded-xl font-medium">Get Started</Link>
              </>
            )}
          </div>
        )}
      </nav>

      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-4 h-4 text-white" />
                </div>
                <span className="text-white font-bold">Smart Medical Clinics</span>
              </div>
              <p className="text-sm leading-relaxed">Your trusted platform for smart healthcare management and online appointment booking.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/clinics" className="hover:text-white transition-colors">Find Clinics</Link></li>
                <li><Link to="/doctors" className="hover:text-white transition-colors">Find Doctors</Link></li>
                <li><Link to="/ai-assistant" className="hover:text-white transition-colors">AI Assistant</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Account</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
                <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>info@smartmedical.com</li>
                <li>+970-2-240-0000</li>
                <li>Palestine</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2024 Smart Medical Clinics System. All rights reserved.</p>
            <p className="text-sm flex items-center gap-1">Made with <Heart className="w-4 h-4 text-red-500 fill-current" /> for better healthcare</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
