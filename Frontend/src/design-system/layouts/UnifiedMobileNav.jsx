import { memo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../ThemeProvider';
import {
  Home, Users, Plus, Wallet, Menu, Building, CreditCard, HelpCircle,
  Settings, ShieldCheck, LayoutGrid, BedDouble, AlertCircle, UtensilsCrossed,
  ClipboardList, Package, Receipt, FileText
} from 'lucide-react';

/**
 * HostelMate Enterprise v5.1 — Role-Aware Mobile Bottom Navigation
 */
export const UnifiedMobileNav = memo(function UnifiedMobileNav({ role = 'owner', mobileItems, onQuickAddClick, onMoreClick }) {
  const { colors, typography } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isAdmin = role === 'admin' || role === 'superadmin' || location.pathname.startsWith('/admin');

  const isActive = (href) => {
    if (!href || href === 'fab' || href === 'more') return false;
    if (href.includes('?')) {
      return `${location.pathname}${location.search}` === href;
    }
    if (href === '/warden/dashboard' || href === '/cook/dashboard') {
      const tab = new URLSearchParams(location.search).get('tab');
      return location.pathname === href && (!tab || tab === 'overview');
    }
    if (href === location.pathname) return true;
    if (href.length > 1 && location.pathname.startsWith(href + '/')) return true;
    return false;
  };

  const defaultOwnerNav = [
    { key: 'home', label: 'Home', icon: Home, href: '/owner/dashboard' },
    { key: 'residents', label: 'Residents', icon: Users, href: '/residents' },
    { key: 'payments', label: 'Payments', icon: CreditCard, href: '/payments' },
    { key: 'more', label: 'More', icon: LayoutGrid, href: 'more' },
  ];

  const iconMap = {
    Home, Users, Plus, Wallet, Menu, Building, CreditCard, HelpCircle,
    Settings, ShieldCheck, LayoutGrid, BedDouble, AlertCircle, UtensilsCrossed,
    ClipboardList, Package, Receipt, FileText
  };

  let navItems = defaultOwnerNav;

  if (isAdmin) {
    const rawItems = mobileItems || [
      { key: 'home', label: 'Home', icon: 'Home', href: '/admin/dashboard' },
      { key: 'hostels', label: 'Hostels', icon: 'Building', href: '/admin/hostels' },
      { key: 'plans', label: 'Plans', icon: 'CreditCard', href: '/admin/subscriptions' },
      { key: 'support', label: 'Support', icon: 'HelpCircle', href: '/admin/support' },
      { key: 'more', label: 'More', icon: 'LayoutGrid', href: 'more' },
    ];
    navItems = rawItems.map(item => ({
      ...item,
      icon: typeof item.icon === 'string' ? (iconMap[item.icon] || Home) : item.icon
    }));
  } else if (mobileItems && mobileItems.length > 0) {
    navItems = mobileItems.map(item => ({
      ...item,
      icon: typeof item.icon === 'string' ? (iconMap[item.icon] || Home) : item.icon
    }));
  }

  const columnsCount = navItems.length;

  return (
    <nav
      className="md:hidden"
      aria-label="Mobile navigation"
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 900,
        paddingLeft: 'max(8px, env(safe-area-inset-left))',
        paddingRight: 'max(8px, env(safe-area-inset-right))',
        paddingBottom: 'max(10px, env(safe-area-inset-bottom))',
        paddingTop: '2px',
        background: 'rgba(11, 18, 32, 0.98)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: `1px solid ${colors.border.default || '#202B45'}`,
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.5)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columnsCount}, 1fr)`,
          alignItems: 'center',
          width: '100%',
          maxWidth: '480px',
          margin: '0 auto',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const isFab = item.key === 'fab';
          const isMore = item.key === 'more' || item.href === 'more';

          return (
            <button
              key={item.key || item.href}
              onClick={() => {
                if (isFab) {
                  if (onQuickAddClick) onQuickAddClick();
                } else if (isMore) {
                  if (onMoreClick) onMoreClick();
                } else {
                  navigate(item.href);
                }
              }}
              aria-current={active ? 'page' : undefined}
              aria-label={item.label || 'Navigation link'}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                cursor: 'pointer',
                border: 'none',
                background: 'transparent',
                color: active ? '#22C55E' : (colors.text.secondary || '#94A3B8'),
                fontSize: '11px',
                fontWeight: active ? 700 : 500,
                fontFamily: typography.fontFamily,
                minHeight: '52px',
                minWidth: '44px',
                padding: '6px 4px 4px',
                transition: 'color 150ms ease',
              }}
            >
              {/* Glowing top indicator for active tab */}
              {active && (
                <div
                  style={{
                    position: 'absolute',
                    top: '-2px',
                    width: '28px',
                    height: '3px',
                    borderRadius: '2px',
                    background: '#22C55E',
                    boxShadow: '0 0 10px rgba(34, 197, 94, 0.8)',
                  }}
                />
              )}

              {isFab && !isAdmin ? (
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '50%',
                    background: '#22C55E',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '-16px',
                    boxShadow: '0 4px 16px rgba(34, 197, 94, 0.4)',
                    border: `3px solid ${colors.background.primary || '#0B1220'}`,
                  }}
                >
                  <Icon size={24} />
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <Icon size={22} style={{ color: active ? '#22C55E' : (colors.text.secondary || '#94A3B8') }} />
                  <span style={{ fontSize: '11px', letterSpacing: '-0.1px' }}>{item.label}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
});

export default UnifiedMobileNav;
