import React from 'react';
import { Layout, Menu, Drawer } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  TeamOutlined,
  ReadOutlined,
  AccountBookOutlined,
  AppstoreOutlined,
  BookOutlined,
  ScheduleOutlined,
  CheckSquareOutlined,
  FileDoneOutlined,
  CarOutlined,
  HomeOutlined,
  BellOutlined,
  MailOutlined,
  SettingOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';

const { Sider } = Layout;

export const Sidebar = ({ collapsed, setCollapsed, isMobile, mobileOpen, setMobileOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { switchRole } = useAuth();

  const handleNavClick = async (path, roleToSwitch) => {
    if (roleToSwitch) await switchRole(roleToSwitch);
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  // Distinct icon colors per module category (Modern & Bespoke, not a copy)
  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined style={{ color: '#818CF8' }} />,
      label: 'Dashboard',
      children: [
        {
          key: '/admin',
          label: 'Admin',
          onClick: () => handleNavClick('/admin', 'admin')
        },
        {
          key: '/teacher',
          label: 'Teacher',
          onClick: () => handleNavClick('/teacher', 'teacher')
        },
        {
          key: '/parent',
          label: 'Parents / Student',
          onClick: () => handleNavClick('/parent', 'student')
        }
      ]
    },
    {
      key: '/teachers',
      icon: <TeamOutlined style={{ color: '#34D399' }} />,
      label: 'Teachers',
      onClick: () => handleNavClick('/teachers')
    },
    {
      key: '/students',
      icon: <ReadOutlined style={{ color: '#38BDF8' }} />,
      label: 'Students Directory',
      onClick: () => handleNavClick('/students')
    },
    {
      key: '/fees',
      icon: <AccountBookOutlined style={{ color: '#FBBF24' }} />,
      label: 'Account / Fees',
      onClick: () => handleNavClick('/fees')
    },
    {
      key: '/classes',
      icon: <AppstoreOutlined style={{ color: '#A78BFA' }} />,
      label: 'Class & Sections',
      onClick: () => handleNavClick('/classes')
    },
    {
      key: '/subjects',
      icon: <BookOutlined style={{ color: '#F472B6' }} />,
      label: 'Subject',
      onClick: () => handleNavClick('/subjects')
    },
    {
      key: '/timetable',
      icon: <ScheduleOutlined style={{ color: '#2DD4BF' }} />,
      label: 'Class Routine',
      onClick: () => handleNavClick('/timetable')
    },
    {
      key: '/attendance',
      icon: <CheckSquareOutlined style={{ color: '#4ADE80' }} />,
      label: 'Attendance',
      onClick: () => handleNavClick('/attendance')
    },
    {
      key: '/exams',
      icon: <FileDoneOutlined style={{ color: '#FB7185' }} />,
      label: 'Exam & Results',
      onClick: () => handleNavClick('/exams')
    },
    {
      key: '/transport',
      icon: <CarOutlined style={{ color: '#F97316' }} />,
      label: 'Transport',
      onClick: () => handleNavClick('/transport')
    },
    {
      key: '/hostel',
      icon: <HomeOutlined style={{ color: '#E879F9' }} />,
      label: 'Hostel',
      onClick: () => handleNavClick('/hostel')
    },
    {
      key: '/notices',
      icon: <BellOutlined style={{ color: '#FCD34D' }} />,
      label: 'Notice',
      onClick: () => handleNavClick('/notices')
    },
    {
      key: '/messages',
      icon: <MailOutlined style={{ color: '#60A5FA' }} />,
      label: 'Message',
      onClick: () => handleNavClick('/messages')
    },
    {
      key: '/settings',
      icon: <SettingOutlined style={{ color: '#94A3B8' }} />,
      label: 'Settings',
      onClick: () => handleNavClick('/settings')
    }
  ];

  const sidebarContent = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0F172A' }}>
      {/* Brand Header */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          background: '#0B1120',
          borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}
      >
        {(!collapsed || isMobile) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo.svg" alt="Akkhor Logo" style={{ height: 36 }} />
          </div>
        )}
        {isMobile ? (
          <CloseOutlined
            style={{ color: '#ffffff', fontSize: 18, cursor: 'pointer' }}
            onClick={() => setMobileOpen(false)}
          />
        ) : (
          <div
            onClick={() => setCollapsed(!collapsed)}
            style={{
              cursor: 'pointer',
              background: '#6366F1',
              color: '#FFFFFF',
              width: 32,
              height: 32,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 15,
              transition: 'background 0.2s ease'
            }}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 0' }}>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['dashboard']}
          items={menuItems}
          className="custom-menu"
        />
      </div>
    </div>
  );

  // If on mobile / small screen, render as sliding Drawer
  if (isMobile) {
    return (
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setMobileOpen(false)}
        open={mobileOpen}
        styles={{ body: { padding: 0 } }}
        width={260}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  // Desktop & Laptop collapsible Sider
  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={240}
      className="custom-sidebar"
      style={{
        background: '#0F172A',
        minHeight: '100vh',
        boxShadow: '2px 0 8px rgba(0,0,0,0.15)'
      }}
    >
      {sidebarContent}
    </Sider>
  );
};
