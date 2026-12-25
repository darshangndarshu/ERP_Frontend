import React, { useState, useEffect } from 'react';
import { Layout, Breadcrumb, Grid } from 'antd';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';

const { Content, Footer } = Layout;
const { useBreakpoint } = Grid;

export const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const screens = useBreakpoint();
  const location = useLocation();

  // Screen is mobile or tablet when screen width is below lg (992px)
  const isMobile = screens.md === false;

  // Auto-collapse on medium laptop screens
  useEffect(() => {
    if (screens.lg === false && screens.md === true) {
      setCollapsed(true);
    }
  }, [screens]);

  // Dynamic breadcrumb generation
  const pathSnippets = location.pathname.split('/').filter((i) => i);
  const breadcrumbItems = [
    {
      title: <Link to="/" style={{ color: '#64748B' }}>Home</Link>,
    },
    ...pathSnippets.map((snippet, index) => {
      const url = `/${pathSnippets.slice(0, index + 1).join('/')}`;
      const title = snippet.charAt(0).toUpperCase() + snippet.slice(1);
      return {
        title: (
          <span style={{ fontWeight: 600, color: index === pathSnippets.length - 1 ? '#6366F1' : '#64748B' }}>
            {title === 'Parent' ? 'Parents' : title}
          </span>
        ),
      };
    }),
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#F8FAFC' }}>
      {/* Responsive Sidebar (Drawer on mobile, Sider on laptop/desktop) */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        isMobile={isMobile}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <Layout style={{ background: '#F8FAFC', minWidth: 0 }}>
        {/* Colored Modern Top Navbar */}
        <TopNavbar isMobile={isMobile} setMobileOpen={setMobileOpen} />

        {/* Content Body */}
        <Content style={{ margin: isMobile ? '12px 14px 0' : '18px 24px 0', overflow: 'initial' }}>
          {/* Breadcrumb */}
          <div style={{ marginBottom: 14 }}>
            <Breadcrumb items={breadcrumbItems} />
          </div>

          <Outlet />
        </Content>

        {/* Footer */}
        <Footer style={{ textAlign: 'center', background: '#F8FAFC', color: '#94A3B8', fontSize: 12, padding: '20px 0' }}>
          © Copyrights Akkhor School Management System 2026. All rights reserved.
        </Footer>
      </Layout>
    </Layout>
  );
};
