import { useState, useRef } from "react";
import { Menu, ShieldCheck, Home, User, Settings, Shield, LogOut, Search, Bell } from "lucide-react";
import { useTheme } from "../ThemeProvider";
import { useCurrentUser } from "../../contexts/HostelContext";
import NotificationBell from "../../components/NotificationBell";
import HostelSwitcher from "./HostelSwitcher";
import { useNavigate, useLocation } from "react-router-dom";
import ConnectionStatus from "../../components/ConnectionStatus";
import buildFileUrl from "../../utils/buildFileUrl";
import { logoutAdmin, logoutOwner } from "../../services/authService";

export function TopHeader({ role, userName, userAvatar, onMenuClick, onLogout }) {
  const { colors, typography, radius, shadows } = useTheme();
  const { user } = useCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const profileMenuRef = useRef(null);

  const isAdmin = role === 'admin' || role === 'superadmin' || location.pathname.startsWith('/admin') || location.pathname.startsWith('/superadmin');
  const isOwner = role === 'owner';
  const displayName = userName || user?.ownerName || user?.name || (isAdmin ? "Admin Console" : "Owner");
  const avatarSrc = buildFileUrl(userAvatar || user?.profileImage || user?.photo);
  const isOwnerDashboard = role === 'owner' && location.pathname === '/owner/dashboard';

  const roleLabel = isAdmin
    ? "Administrator"
    : role === 'warden'
    ? "Hostel Warden"
    : role === 'cook'
    ? "Kitchen Master"
    : role === 'accountant'
    ? "Accountant"
    : "Hostel Owner";

  const handleProfileLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      if (typeof onLogout === "function") {
        await onLogout();
      } else if (isAdmin) {
        await logoutAdmin();
      } else {
        await logoutOwner();
      }
    } catch (err) {
      console.warn("[TopHeader] Logout dispatch warning:", err);
    } finally {
      // Hard navigation reload to flush all in-memory React state, caches, and closures
      window.location.href = isAdmin ? "/admin/login" : "/login";
    }
  };

  return (
    <header 
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: '0 16px',
        background: 'rgba(11, 18, 32, 0.95)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${colors?.border?.default || "#202B45"}`,
        height: '64px',
        boxSizing: 'border-box',
        zIndex: 40,
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Left section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
        {/* On mobile owner dashboard: Show polished brand */}
        {isOwnerDashboard && (
          <div
            onClick={() => navigate('/owner/dashboard')}
            className="flex lg:hidden items-center gap-2 cursor-pointer"
          >
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
                flexShrink: 0,
              }}
            >
              <Home size={20} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '17px', fontWeight: 800, letterSpacing: '-0.3px', lineHeight: 1.1 }}>
                <span style={{ color: '#FFFFFF' }}>Hostel</span>
                <span style={{ color: '#22C55E' }}>Mate</span>
              </div>
              <span style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 500, letterSpacing: '0.01em', marginTop: '1px' }}>
                Manage Smarter, Live Better
              </span>
            </div>
          </div>
        )}

        {/* Hamburger menu: on mobile when NOT owner dashboard */}
        <button 
          onClick={onMenuClick}
          className={`lg:hidden ${isOwnerDashboard ? 'hidden' : 'flex'}`}
          style={{ 
            background: 'transparent',
            border: 'none',
            color: colors?.text?.primary || "#FFFFFF",
            cursor: 'pointer',
            width: "44px",
            height: "44px",
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '12px',
            flexShrink: 0,
          }}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        {/* Current Hostel Selector Dropdown for Owner / Admin Badge for Admin */}
        {isAdmin ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'rgba(34, 197, 94, 0.1)', border: `1px solid ${colors?.border?.default || '#202B45'}`, borderRadius: '10px' }}>
            <ShieldCheck size={18} style={{ color: colors?.accent?.primary || '#22C55E' }} />
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF' }}>Admin Console</span>
          </div>
        ) : (
          <div className={`${isOwnerDashboard ? 'hidden lg:block' : 'block'}`} style={{ minWidth: 0 }}>
            <HostelSwitcher />
          </div>
        )}
      </div>

      {/* Right section: Search, Connection Status, Notifications & Profile Menu */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {isOwner && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-global-search'))}
            title="Search (Ctrl+K)"
            aria-label="Open global search"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors hover:bg-white/5 cursor-pointer"
            style={{
              background: '#0F172A',
              borderColor: colors?.border?.default || '#202B45',
              color: colors?.text?.secondary || '#94A3B8',
            }}
          >
            <Search size={14} />
            <span className="hidden md:inline">Search</span>
            <kbd
              className="hidden lg:inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded border"
              style={{
                background: '#131C2E',
                borderColor: colors?.border?.default || '#202B45',
                color: colors?.text?.disabled || '#64748B',
              }}
            >
              ⌘K
            </kbd>
          </button>
        )}

        <ConnectionStatus />

        {/* Notification Bell (Owner Only) */}
        {!isAdmin && (
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              background: "#162238",
              border: `1px solid ${colors?.border?.default || "#202B45"}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <NotificationBell />
          </div>
        )}

        {/* User Profile Avatar Dropdown Menu */}
        <div style={{ position: 'relative' }} ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "50%",
              border: `1px solid rgba(34, 197, 94, 0.4)`,
              background: '#0F382A',
              overflow: "hidden",
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            {avatarSrc ? (
              <img src={avatarSrc} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.currentTarget.style.display = "none"; }} />
            ) : (
              <div style={{ color: '#22C55E', fontSize: '15px', fontWeight: 700, fontFamily: typography?.fontFamily }}>
                {displayName.slice(0, 1).toUpperCase()}
              </div>
            )}
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <>
              {/* Click outside backdrop */}
              <div
                onClick={() => setProfileOpen(false)}
                style={{ position: 'fixed', inset: 0, zIndex: 90 }}
              />

              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  marginTop: '8px',
                  width: '240px',
                  borderRadius: radius?.md || '14px',
                  border: `1px solid ${colors?.border?.default || '#202B45'}`,
                  background: colors?.background?.card || '#131C2E',
                  padding: '6px',
                  boxShadow: shadows?.elevated || '0 12px 36px rgba(0, 0, 0, 0.5)',
                  zIndex: 100,
                  fontFamily: typography?.fontFamily,
                }}
              >
                {/* Header with user info */}
                <div style={{ padding: '10px 12px', borderBottom: `1px solid ${colors?.border?.light || 'rgba(255,255,255,0.06)'}` }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#FFFFFF', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {displayName}
                  </div>
                  <div style={{ fontSize: '11px', color: colors?.accent?.primary || '#22C55E', fontWeight: 600, marginTop: '2px' }}>
                    {roleLabel}
                  </div>
                </div>

                {/* Menu items */}
                <div style={{ padding: '4px 0' }}>
                  {(isAdmin || isOwner) ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate(isAdmin ? '/admin/profile' : '/owner/profile');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          color: colors?.text?.primary || '#FFFFFF',
                          fontSize: '13px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 150ms ease',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <User size={15} style={{ color: colors?.text?.secondary || '#94A3B8' }} />
                        <span>Profile</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate(isAdmin ? '/admin/settings' : '/owner/settings');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          color: colors?.text?.primary || '#FFFFFF',
                          fontSize: '13px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 150ms ease',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <Settings size={15} style={{ color: colors?.text?.secondary || '#94A3B8' }} />
                        <span>Settings</span>
                      </button>

                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            navigate('/security/devices');
                          }}
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'transparent',
                            color: colors?.text?.primary || '#FFFFFF',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'background 150ms ease',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                        >
                          <Shield size={15} style={{ color: colors?.text?.secondary || '#94A3B8' }} />
                          <span>Security & Devices</span>
                        </button>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate(`/${role}/notifications`);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: colors?.text?.primary || '#FFFFFF',
                        fontSize: '13px',
                        fontWeight: 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background 150ms ease',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <Bell size={15} style={{ color: colors?.text?.secondary || '#94A3B8' }} />
                      <span>Notifications</span>
                    </button>
                  )}
                </div>

                {/* Divider */}
                <div style={{ borderTop: `1px solid ${colors?.border?.light || 'rgba(255,255,255,0.06)'}`, margin: '4px 0' }} />

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={handleProfileLogout}
                  disabled={isLoggingOut}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: colors?.accent?.danger || '#EF4444',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: isLoggingOut ? 'not-allowed' : 'pointer',
                    textAlign: 'left',
                    opacity: isLoggingOut ? 0.6 : 1,
                    transition: 'background 150ms ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <LogOut size={15} />
                  <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopHeader;
