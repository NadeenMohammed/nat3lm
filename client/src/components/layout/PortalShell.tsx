import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HelpCircle, LogOut, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export interface NavItem {
  id: string;
  labelEn: string;
  labelAr: string;
  icon: React.ReactNode;
  badge?: number;
}

interface PortalShellProps {
  roleTitleEn: string;
  roleTitleAr: string;
  navItems: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  mainClassName?: string;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  roleTitleEn,
  roleTitleAr,
  navItems,
  activeTab,
  onSelectTab,
  mainClassName,
  children,
}) => {
  const { user, lang, t, logout } = usePlatform();
  const navigate = useNavigate();

  return (
    <div className="portal-shell">
      <aside className="portal-sidebar">
        <div>
          <div style={{ padding: '0.5rem 0.75rem 1.25rem', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '1rem' }}>
            <span className="badge badge-mint" style={{ marginBottom: '0.45rem' }}>
              <Sparkles size={12} /> {lang === 'ar' ? roleTitleAr : roleTitleEn}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  flex: '0 0 42px',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                  borderRadius: '50%',
                  color: '#FFFFFF',
                  background: 'linear-gradient(135deg, #162A72, #F28A32)',
                  fontWeight: 800,
                }}
              >
                {user?.profile?.avatarUrl ? (
                  <img
                    src={user.profile.avatarUrl}
                    alt={`${user.profile.displayName || user.email} profile`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  `${user?.profile?.firstName?.[0] || ''}${user?.profile?.lastName?.[0] || ''}` || '?'
                )}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#FFFFFF' }}>
                  {user?.profile?.displayName || user?.email}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#8E98BE', overflowWrap: 'anywhere' }}>{user?.email}</div>
              </div>
            </div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`portal-nav-btn ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onSelectTab(item.id)}
              >
                {item.icon}
                <span style={{ flex: 1 }}>{lang === 'ar' ? item.labelAr : item.labelEn}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    style={{
                      background: '#7657FF',
                      color: '#FFFFFF',
                      borderRadius: '999px',
                      padding: '0.1rem 0.5rem',
                      fontSize: '0.72rem',
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div
          style={{
            marginTop: '2rem',
            padding: '1rem',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            textAlign: 'center',
          }}
        >
          <HelpCircle size={22} color="#25D9C3" style={{ marginBottom: '0.4rem' }} />
          <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.25rem' }}>
            {t('Need Assistance?', 'هل تحتاج مساعدة؟')}
          </div>
          <p style={{ fontSize: '0.76rem', color: '#9BA3C2', margin: '0 0 0.75rem' }}>
            {t('24/7 CODLY Support & Mentors', 'فريق دعم كودلي متاح على مدار الساعة')}
          </p>
          <Link to="/contact" className="btn btn-mint" style={{ width: '100%', padding: '0.5rem', fontSize: '0.8rem' }}>
            {t('Open Help Center', 'مركز المساعدة')}
          </Link>
        </div>

        <button
          type="button"
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
          style={{
            marginTop: '0.85rem',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.65rem 0.9rem',
            borderRadius: '12px',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            background: 'rgba(239, 68, 68, 0.12)',
            color: '#FCA5A5',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer',
          }}
        >
          <LogOut size={16} /> {t('Log out', 'تسجيل الخروج')}
        </button>
      </aside>

      <div className={`portal-main${mainClassName ? ` ${mainClassName}` : ''}`}>{children}</div>
    </div>
  );
};
