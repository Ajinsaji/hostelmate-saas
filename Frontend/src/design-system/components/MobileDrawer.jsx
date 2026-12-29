import { useEffect, memo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as LucideIcons from 'lucide-react';
import {
  X,
  Search,
  Home,
  Users,
  BedDouble,
  Wallet,
  Receipt,
  FileText,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronRight
} from 'lucide-react';
import { useTheme } from '../ThemeProvider';
import { useCurrentUser, useCurrentHostel } from '../../contexts/HostelContext';
import HostelSwitcher from './HostelSwitcher';

const drawerSections = [
  {
    title: 'MAIN',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: Home, href: '/owner/dashboard' }
    ]
  },
  {
    title: 'OPERATIONS',
    items: [
      { key: 'residents', label: 'Residents', icon: Users, href: '/residents' },
      { key: 'rooms', label: 'Rooms & Beds', icon: BedDouble, href: '/rooms' },
      { key: 'admissions', label: 'Admissions', icon: Users, href: '/admissions' }
    ]
  },
  {
    title: 'FINANCE',
    items: [
      { key: 'payments', label: 'Payments', icon: Wallet, href: '/payments' },
      { key: 'expenses', label: 'Expenses', icon: Receipt, href: '/owner/expense-dashboard' }
    ]
  },
  {
    title: 'MANAGEMENT',
    items: [
      { key: 'staff', label: 'Staff Management', icon: Users, href: '/owner/staff-management' },
      { key: 'reports', label: 'Reports', icon: FileText, href: '/reports' }
    ]
  },
  {
    title: 'BUSINESS',
    items: [
      { key: 'analytics', label: 'Analytics', icon: BarChart3, href: '/owner/business-intelligence' },
      { key: 'ai', label: 'AI Insights', icon: BarChart3, href: '/owner/ai-insights' }
    ]
  },
  {
    title: 'MORE',
    items: [
      { key: 'settings', label: 'Settings', icon: Settings, href: '/owner/settings' },
      { key: 'support', label: 'Support', icon: HelpCircle, href: '/owner/profile' }
    ]
  }
];

export const MobileDrawer = memo(function MobileDrawer({
  isOpen,
  onClose,
  role = 'owner',
  menuItems,
  userName: propUserName,
  userRole: propUserRole,
  onLogout
}) {
  const { colors, radius } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = role === 'admin' || role === 'superadmin' || location.pathname.startsWith('/admin');

  // Safely invoke Owner context hooks only when in Owner mode
  const ownerContext = useCurrentUser();
  const hostelContext = useCurrentHostel();
  const user = isAdmin ? null : ownerContext?.user;
  const hostel = isAdmin ? null : hostelContext?.hostel;

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeHostelName = hostel?.name || hostel?.hostelName || user?.hostelName || 'Hostel';
  const displayUserName = propUserName || user?.ownerName || user?.name || (isAdmin ? 'Admin Console' : 'Owner');
  const displayUserRole = propUserRole || (isAdmin ? 'Administrator' : user?.role === 'owner' ? 'Hostel Owner' : 'Owner');

  const handleSearchClick = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('open-global-search'));
  };

  const handleNavClick = (href) => {
    onClose();
    navigate(href);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999 }}>
          {/* Backdrop Blur (12px) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }}
          />

          {/* Drawer Panel: Width 72%, Max Width 320px */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              bottom: 0,
              width: '72%',
              maxWidth: '320px',
              height: '100vh',
              background: colors.background.primary || '#0B1220',
              borderRight: `1px solid ${colors.border.default || '#202B45'}`,
              display: 'flex',
              flexDirection: 'column',
              zIndex: 10000,
              boxShadow: '8px 0 32px rgba(0, 0, 0, 0.6)',
              overflow: 'hidden',
            }}
          >
            {/* Header: Compact Brand & Hostel Switcher */}
            <div
              style={{
                padding: '16px 16px 12px',
                borderBottom: `1px solid ${colors.border.default || '#202B45'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                flexShrink: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '9px',
                      background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
                      boxShadow: '0 2px 8px rgba(34, 197, 94, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF',
                    }}
                  >
                    <Home size={16} />
                  </div>
                  <div>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                      Hostel<span style={{ color: '#22C55E' }}>Mate</span>
                    </span>
                    <span style={{ fontSize: '10px', color: colors.text.secondary || '#94A3B8', marginLeft: '6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {isAdmin ? 'Admin' : role === 'owner' ? 'OS' : role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  aria-label="Close drawer"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: 'none',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: colors.text.secondary || '#94A3B8',
                    cursor: 'pointer',
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Compact Hostel Selector for Owner / Admin Badge for Admin */}
              {!isAdmin && (
                <div style={{ marginTop: '2px' }}>
                  <HostelSwitcher />
                </div>
              )}
            </div>

            {/* Search Trigger */}
            <div style={{ padding: '12px 16px 8px', flexShrink: 0 }}>
              <button
                onClick={handleSearchClick}
                aria-label="Tap to search"
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 14px',
                  background: colors.background.card || '#131C2E',
                  border: `1px solid ${colors.border.default || '#202B45'}`,
                  borderRadius: radius.md || '10px',
                  color: colors.text.secondary || '#94A3B8',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Search size={18} style={{ color: colors.text.secondary || '#94A3B8' }} />
                <span>Tap to search...</span>
              </button>
            </div>

            {/* Flat Grouped Navigation */}
            <nav
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '8px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              {((menuItems && menuItems.length > 0) ? menuItems.map(sec => ({ title: sec.section || sec.title, items: sec.items })) : drawerSections).map((section) => (
                <div key={section.title}>
                  <div
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: colors.text.disabled || '#64748B',
                      letterSpacing: '0.1em',
                      padding: '4px 8px 6px',
                      textTransform: 'uppercase',
                    }}
                  >
                    {section.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {section.items.map((item) => {
                      let Icon = item.icon;
                      if (typeof Icon === 'string') {
                        Icon = LucideIcons[Icon] || FileText;
                      }
                      const currentFull = `${location.pathname}${location.search}`;
                      const currentTab = new URLSearchParams(location.search).get('tab');
                      const isActive = item.href.includes('?')
                        ? currentFull === item.href
                        : (item.href === '/warden/dashboard' || item.href === '/cook/dashboard')
                          ? (location.pathname === item.href && (!currentTab || currentTab === 'overview'))
                          : (
                              location.pathname === item.href ||
                              ((item.href === '/owner/staff-management' || item.href === '/staff') && (location.pathname === '/staff' || location.pathname === '/owner/staff-management')) ||
                              ((item.href === '/owner/ai-insights' || item.href === '/ai-insights') && (location.pathname === '/ai-insights' || location.pathname === '/owner/ai-insights')) ||
                              (item.href !== '/owner/dashboard' && item.href !== '/admin/dashboard' && item.href.length > 1 && location.pathname.startsWith(item.href + '/'))
                            );
                      return (
                        <button
                          key={item.key || item.href}
                          onClick={() => handleNavClick(item.href)}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            borderLeft: isActive ? `3px solid ${colors.accent.primary || '#22C55E'}` : '3px solid transparent',
                            background: isActive ? 'rgba(34, 197, 94, 0.08)' : 'transparent',
                            color: isActive ? '#FFFFFF' : colors.text.secondary || '#94A3B8',
                            fontSize: '14px',
                            fontWeight: isActive ? 700 : 500,
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'all 150ms ease',
                          }}
                        >
                          <Icon size={22} style={{ color: isActive ? (colors.accent.primary || '#22C55E') : (colors.text.secondary || '#94A3B8') }} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* Apple Settings Style Profile Footer with Logout */}
            <div
              style={{
                borderTop: `1px solid ${colors.border.default || '#202B45'}`,
                padding: '12px 16px',
                background: colors.background.card || '#131C2E',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: '#FFFFFF',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {displayUserName}
                  </div>
                  <div
                    style={{
                      fontSize: '12px',
                      color: colors.text.secondary || '#94A3B8',
                      margin: '2px 0 0',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {displayUserRole}{!isAdmin && ` • ${activeHostelName}`}
                  </div>
                </div>

                <button
                  onClick={() => handleNavClick(isAdmin ? '/admin/profile' : '/owner/profile')}
                  aria-label="Profile settings"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px',
                    background: 'transparent',
                    border: 'none',
                    color: colors.accent.primary || '#22C55E',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    minHeight: '44px',
                    padding: '4px 8px',
                    flexShrink: 0,
                  }}
                >
                  Settings <ChevronRight size={14} />
                </button>
              </div>

              {/* Logout Button */}
              <button
                onClick={() => {
                  onClose();
                  if (onLogout) {
                    onLogout();
                  } else if (isAdmin) {
                    localStorage.removeItem('adminToken');
                    localStorage.removeItem('adminUser');
                    navigate('/admin/login');
                  } else {
                    localStorage.clear();
                    sessionStorage.clear();
                    navigate('/login');
                  }
                }}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#EF4444',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  minHeight: '44px',
                }}
              >
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});

export default MobileDrawer;

