import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import {
  Tractor,
  Wifi,
  WifiOff,
  RefreshCw,
  LogOut,
  Shield,
  PlusCircle,
  Navigation,
  AlertTriangle,
  Menu,
  X,
  Check
} from 'lucide-react';

export default function Navbar() {
  const { user, isOnline, pendingSyncCount, syncToast, setSyncToast, quickDemoLogin, logout, toggleNetworkSimulation } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const demoMenuRef = useRef(null);

  const isKn = language === 'kn';
  const isActive = (path) => location.pathname === path;

  // Close demo dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target)) {
        setShowDemoMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleRoleSwitch = async (role) => {
    setShowDemoMenu(false);
    setMobileMenuOpen(false);

    if (role === 'guest') {
      logout();
      // If currently on a role-protected route, go back to landing page
      if (location.pathname.startsWith('/farmer') || location.pathname.startsWith('/owner') || location.pathname.startsWith('/admin')) {
        navigate('/');
      }
      return;
    }

    try {
      await quickDemoLogin(role);

      if (role === 'farmer') navigate('/farmer/dashboard');
      else if (role === 'owner') navigate('/owner/dashboard');
      else if (role === 'admin') navigate('/admin/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Demo login failed. Ensure the backend database is connected and seeded.';
      setSyncToast(msg);
      setTimeout(() => setSyncToast(null), 5000);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* Synchronization Alert Banner */}
      {syncToast && (
        <div className="bg-emerald-600 text-white text-xs font-medium py-1.5 px-4 text-center flex items-center justify-center gap-2 animate-fadeIn">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>{syncToast}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand & Logo */}
          <div className="flex items-center gap-4 sm:gap-6 lg:gap-8">
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-600/30 group-hover:bg-emerald-700 transition">
                <Tractor className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-bold tracking-tight text-slate-900 leading-none">
                  Farm<span className="text-emerald-600">Grid</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-0.5">
                  {t('nav.brandSub')}
                </span>
              </div>
            </Link>

            {/* Desktop Center Navigation Links for FARMER */}
            {user && user.role === 'FARMER' && (
              <nav className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-8">
                {/* 1. Dashboard */}
                <Link
                  to="/farmer/dashboard"
                  className={`text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/farmer/dashboard')
                      ? 'text-emerald-700 font-bold'
                      : 'text-slate-700 hover:text-emerald-700'
                  }`}
                >
                  {t('nav.dashboard')}
                </Link>

                {/* 2. Request Resource */}
                <Link
                  to="/farmer/request"
                  className={`flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/farmer/request')
                      ? 'text-emerald-700 font-bold'
                      : 'text-slate-700 hover:text-emerald-700'
                  }`}
                >
                  <PlusCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="flex flex-col text-left leading-tight">
                    <span>{isKn ? 'ಉಪಕರಣ' : 'Request'}</span>
                    <span>{isKn ? 'ವಿನಂತಿ' : 'Resource'}</span>
                  </span>
                </Link>

                {/* 3. My Requests */}
                <Link
                  to="/farmer/requests"
                  className={`text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/farmer/requests')
                      ? 'text-emerald-700 font-bold'
                      : 'text-slate-700 hover:text-emerald-700'
                  }`}
                >
                  <span className="flex flex-col text-left leading-tight">
                    <span>{isKn ? 'ನನ್ನ' : 'My'}</span>
                    <span>{isKn ? 'ವಿನಂತಿಗಳು' : 'Requests'}</span>
                  </span>
                </Link>

                {/* 4. My Schedule */}
                <Link
                  to="/farmer/schedule"
                  className={`text-xs sm:text-sm font-medium transition-colors ${
                    isActive('/farmer/schedule')
                      ? 'text-emerald-700 font-bold'
                      : 'text-slate-700 hover:text-emerald-700'
                  }`}
                >
                  <span className="flex flex-col text-left leading-tight">
                    <span>{isKn ? 'ನನ್ನ' : 'My'}</span>
                    <span>{isKn ? 'ವೇಳಾಪಟ್ಟಿ' : 'Schedule'}</span>
                  </span>
                </Link>

                {/* 5. LIVE TRACTOR TRACKING */}
                <Link
                  to="/farmer/tracking"
                  className={`flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wide transition-colors ${
                    location.pathname.startsWith('/farmer/tracking')
                      ? 'text-emerald-700 font-bold'
                      : 'text-slate-700 hover:text-emerald-700'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="flex flex-col text-left leading-tight">
                    <span>{isKn ? 'ಲೈವ್ ಟ್ರ್ಯಾಕ್ಟರ್' : 'LIVE TRACTOR'}</span>
                    <span>{isKn ? 'ಟ್ರ್ಯಾಕಿಂಗ್' : 'TRACKING'}</span>
                  </span>
                </Link>
              </nav>
            )}

            {/* Desktop Center Navigation Links for OWNER */}
            {user && user.role === 'OWNER' && (
              <nav className="hidden md:flex items-center gap-2">
                <Link
                  to="/owner/dashboard"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/owner/dashboard')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.dashboard')}
                </Link>
                <Link
                  to="/owner/resources"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/owner/resources')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.fleetEquipment')}
                </Link>
                <Link
                  to="/owner/resources/new"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/owner/resources/new')
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  {t('nav.addResource')}
                </Link>
                <Link
                  to="/owner/bookings"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/owner/bookings')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.assignedBookings')}
                </Link>
              </nav>
            )}

            {/* Desktop Center Navigation Links for ADMIN */}
            {user && user.role === 'ADMIN' && (
              <nav className="hidden md:flex items-center gap-2">
                <Link
                  to="/admin/dashboard"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/admin/dashboard')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.overview')}
                </Link>
                <Link
                  to="/admin/schedule"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/admin/schedule')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.masterSchedule')}
                </Link>
                <Link
                  to="/admin/conflicts"
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/admin/conflicts')
                      ? 'bg-rose-50 text-rose-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  {t('nav.conflicts')}
                </Link>
                <Link
                  to="/admin/disruptions"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/admin/disruptions')
                      ? 'bg-amber-50 text-amber-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.disruptionCenter')}
                </Link>
                <Link
                  to="/admin/resources"
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    isActive('/admin/resources')
                      ? 'bg-emerald-50 text-emerald-700 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {t('nav.allResources')}
                </Link>
              </nav>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher Dropdown */}
            <LanguageSwitcher variant="navbar" />

            {/* Offline / Online Status Indicator */}
            <button
              type="button"
              onClick={toggleNetworkSimulation}
              title="Click to toggle simulated online / offline staging mode"
              className="focus:outline-none transition transform active:scale-95"
            >
              {isOnline ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <Wifi className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('nav.online')}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 cursor-pointer shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-amber-600"></span>
                  <WifiOff className="w-3.5 h-3.5" />
                  <span>{t('nav.offlineStaging')}</span>
                </span>
              )}
            </button>

            {/* Pending Offline Sync Badge */}
            {pendingSyncCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-white shadow-sm" title={t('nav.syncWaiting')}>
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Sync: {pendingSyncCount}</span>
              </span>
            )}

            {/* Quick Demo Role Switcher Dropdown */}
            <div className="relative" ref={demoMenuRef}>
              <button
                type="button"
                onClick={() => setShowDemoMenu(!showDemoMenu)}
                className={`flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition shadow-sm ${
                  user ? 'px-2.5 sm:px-3 py-1 rounded-lg' : 'px-2.5 sm:px-3 py-1.5 rounded-lg'
                }`}
                title="Switch demo role or view profiles"
              >
                <Shield className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                {user ? (
                  <div className="flex items-center gap-1.5 text-left">
                    <div className="text-[10px] leading-tight text-slate-500">
                      <div>Demo</div>
                      <div>Switch:</div>
                    </div>
                    <span className="font-bold text-slate-900 uppercase text-xs tracking-wide">
                      {user.role}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-600 hidden sm:inline">{t('nav.demoSwitch')}</span>
                    <span className="font-bold text-slate-900 uppercase text-xs">LOGIN</span>
                  </div>
                )}
              </button>

              {showDemoMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {t('nav.instantDemoLogin')}
                  </div>
                  <button
                    onClick={() => handleRoleSwitch('farmer')}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between transition ${
                      user && user.role === 'FARMER' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'text-slate-700 hover:bg-emerald-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">👨‍🌾</span>
                      <div>
                        <span className="font-bold">{t('nav.farmerRole')}</span>
                        <span className="text-slate-500 block text-[10px]">Ramesh Kumar (Mandya Hub)</span>
                      </div>
                    </div>
                    {user && user.role === 'FARMER' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('owner')}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between transition ${
                      user && user.role === 'OWNER' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'text-slate-700 hover:bg-emerald-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🚜</span>
                      <div>
                        <span className="font-bold">{t('nav.ownerRole')}</span>
                        <span className="text-slate-500 block text-[10px]">Rajesh Hub (Mysuru Fleet)</span>
                      </div>
                    </div>
                    {user && user.role === 'OWNER' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>

                  <button
                    onClick={() => handleRoleSwitch('admin')}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between transition ${
                      user && user.role === 'ADMIN' ? 'bg-emerald-50 text-emerald-900 font-bold' : 'text-slate-700 hover:bg-emerald-50/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">👑</span>
                      <div>
                        <span className="font-bold">{t('nav.adminRole')}</span>
                        <span className="text-slate-500 block text-[10px]">Master Regional Dispatcher</span>
                      </div>
                    </div>
                    {user && user.role === 'ADMIN' && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                  </button>

                  <div className="border-t border-slate-100 my-1"></div>

                  <button
                    onClick={() => handleRoleSwitch('guest')}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between transition ${
                      !user ? 'bg-slate-100 text-slate-900 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">🚪</span>
                      <div>
                        <span className="font-semibold">Guest Mode (Logged Out)</span>
                        <span className="text-slate-400 block text-[10px]">Show Public View</span>
                      </div>
                    </div>
                    {!user && <Check className="w-4 h-4 text-slate-600 shrink-0" />}
                  </button>
                </div>
              )}
            </div>

            {/* User Session & Logout */}
            {user ? (
              <button
                onClick={logout}
                title={t('nav.logout')}
                className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition shadow-sm"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            {/* Mobile Menu Hamburger Toggle Button */}
            {user && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Menu Drawer */}
      {mobileMenuOpen && user && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2 animate-fadeIn shadow-lg">
          {user.role === 'FARMER' && (
            <div className="flex flex-col gap-1 py-1">
              <Link
                to="/farmer/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/farmer/dashboard') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.dashboard')}
              </Link>
              <Link
                to="/farmer/request"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/farmer/request') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>{t('nav.requestResource')}</span>
              </Link>
              <Link
                to="/farmer/requests"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/farmer/requests') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.myRequests')}
              </Link>
              <Link
                to="/farmer/schedule"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/farmer/schedule') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.mySchedule')}
              </Link>
              <Link
                to="/farmer/tracking"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                  location.pathname.startsWith('/farmer/tracking') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Navigation className="w-4 h-4 text-emerald-600" />
                <span>{t('tracking.title') || 'LIVE TRACTOR TRACKING'}</span>
              </Link>
            </div>
          )}

          {user.role === 'OWNER' && (
            <div className="flex flex-col gap-1 py-1">
              <Link
                to="/owner/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/owner/dashboard') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.dashboard')}
              </Link>
              <Link
                to="/owner/resources"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/owner/resources') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.fleetEquipment')}
              </Link>
              <Link
                to="/owner/resources/new"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/owner/resources/new') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>{t('nav.addResource')}</span>
              </Link>
              <Link
                to="/owner/bookings"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/owner/bookings') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.assignedBookings')}
              </Link>
            </div>
          )}

          {user.role === 'ADMIN' && (
            <div className="flex flex-col gap-1 py-1">
              <Link
                to="/admin/dashboard"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/admin/dashboard') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.overview')}
              </Link>
              <Link
                to="/admin/schedule"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/admin/schedule') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.masterSchedule')}
              </Link>
              <Link
                to="/admin/conflicts"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/admin/conflicts') ? 'bg-rose-50 text-rose-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>{t('nav.conflicts')}</span>
              </Link>
              <Link
                to="/admin/disruptions"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/admin/disruptions') ? 'bg-amber-50 text-amber-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.disruptionCenter')}
              </Link>
              <Link
                to="/admin/resources"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  isActive('/admin/resources') ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t('nav.allResources')}
              </Link>
            </div>
          )}

          <div className="border-t border-slate-100 pt-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Role: <strong className="text-slate-800">{user.role}</strong> ({user.name || user.email})
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-xs text-rose-600 font-medium px-2.5 py-1 rounded-md hover:bg-rose-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
