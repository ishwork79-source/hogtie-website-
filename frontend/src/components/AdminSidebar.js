import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaBox, 
  FaShoppingBag, 
  FaTags, 
  FaUsers, 
  FaChartLine, 
  FaFilter,
  FaCog,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaBars
} from 'react-icons/fa';

const AdminSidebar = ({ isCollapsed, toggleSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ✅ NEW: Admin logout function - removes only admin token
  const handleAdminLogout = () => {
    // Remove admin tokens only, leave user token untouched
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    
    // Redirect to admin login
    navigate('/admin/login');
  };

  const menuItems = [
    {
      path: '/admin',
      icon: <FaTachometerAlt />,
      label: 'Dashboard'
    },
    {
      path: '/admin/products',
      icon: <FaBox />,
      label: 'Products'
    },
    {
      path: '/admin/categories',
      icon: <FaTags />,
      label: 'Categories'
    },
    {
      path: '/admin/filters',
      icon: <FaFilter />,
      label: 'Filters'
    },
    {
      path: '/admin/analytics',
      icon: <FaChartLine />,
      label: 'Analytics'
    },
    {
      path: '/admin/users',
      icon: <FaUsers />,
      label: 'Users'
    },
    {
      path: '/admin/orders',
      icon: <FaShoppingBag />,
      label: 'Orders'
    },
    {
      path: '/admin/settings',
      icon: <FaCog />,
      label: 'Settings'
    }
  ];

  const isActive = (path) => {
    if (path === '/admin' && location.pathname === '/admin') return true;
    if (path !== '/admin' && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Sidebar width based on collapse state
  const sidebarWidth = isCollapsed ? '80px' : '280px';

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && (
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{
            position: 'fixed',
            top: '1rem',
            left: '1rem',
            zIndex: 1002,
            background: '#007bff',
            border: 'none',
            borderRadius: '4px',
            padding: '0.75rem',
            color: 'white',
            cursor: 'pointer',
            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
          }}
        >
          <FaBars />
        </button>
      )}

      {/* Mobile Overlay */}
      {mobileOpen && isMobile && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            animation: 'fadeIn 0.3s ease'
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: isMobile ? (mobileOpen ? sidebarWidth : '0px') : sidebarWidth,
        height: '100vh',
        background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
        color: 'white',
        position: 'fixed',
        left: 0,
        top: 0,
        transition: 'width 0.3s ease-in-out',
        boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
        zIndex: 1001,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
        visibility: isMobile && !mobileOpen ? 'hidden' : 'visible'
      }}>
        {/* Logo Section */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          flexShrink: 0,
          height: '80px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}>
          {!isCollapsed ? (
            <div>
              <h2 style={{ margin: 0, color: 'white', fontSize: '1.5rem' }}>Hog-Tie</h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', opacity: 0.7 }}>
                Admin Panel
              </p>
            </div>
          ) : (
            <h2 style={{ margin: 0, color: 'white', fontSize: '1.2rem' }}>HT</h2>
          )}

          {/* Toggle Button */}
          {!isMobile && (
            <button
              onClick={toggleSidebar}
              style={{
                position: 'absolute',
                right: '-20px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: '#007bff',
                border: '2px solid white',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                zIndex: 1002,
                transition: 'all 0.2s ease',
                outline: 'none',
                padding: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#0056b3';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#007bff';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              }}
            >
              {isCollapsed ? <FaChevronRight size={14} /> : <FaChevronLeft size={14} />}
            </button>
          )}
        </div>

        {/* Menu Items */}
        <nav style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '1rem 0',
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(255,255,255,0.3) rgba(255,255,255,0.1)'
        }}>
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              onClick={() => isMobile && setMobileOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '0.75rem 1.5rem',
                color: 'white',
                textDecoration: 'none',
                transition: 'all 0.2s ease',
                background: isActive(item.path) ? 'rgba(0,123,255,0.2)' : 'transparent',
                borderLeft: isActive(item.path) ? '4px solid #007bff' : '4px solid transparent',
                whiteSpace: 'nowrap'
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.path)) {
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span style={{ 
                fontSize: '1.2rem', 
                marginRight: isCollapsed ? '0' : '1rem',
                minWidth: '20px',
                display: 'inline-block',
                transition: 'margin 0.3s ease'
              }}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span style={{
                  opacity: isCollapsed ? 0 : 1,
                  transition: 'opacity 0.2s ease'
                }}>
                  {item.label}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Logout Button - UPDATED to use handleAdminLogout */}
        <div style={{
          padding: '1rem',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0
        }}>
          <button
            onClick={handleAdminLogout} // 👈 UPDATED: Now uses admin logout function
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: '0.75rem 1.5rem',
              background: 'rgba(220,53,69,0.2)',
              border: 'none',
              borderRadius: '8px',
              color: '#ff6b6b',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(220,53,69,0.3)';
              e.currentTarget.style.transform = 'translateX(5px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(220,53,69,0.2)';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            <FaSignOutAlt style={{ 
              marginRight: isCollapsed ? '0' : '1rem',
              fontSize: '1.2rem',
              transition: 'margin 0.3s ease'
            }} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Animation keyframes */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        nav::-webkit-scrollbar {
          width: 4px;
        }
        
        nav::-webkit-scrollbar-track {
          background: rgba(255,255,255,0.1);
        }
        
        nav::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.3);
          border-radius: 4px;
        }
        
        nav::-webkit-scrollbar-thumb:hover {
          background: rgba(255,255,255,0.5);
        }
      `}</style>
    </>
  );
};

export default AdminSidebar;