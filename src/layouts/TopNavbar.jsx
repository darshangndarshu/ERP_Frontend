import React from 'react';
import { Layout, Input, Badge, Dropdown, Avatar, Select, Button } from 'antd';
import {
  SearchOutlined,
  GlobalOutlined,
  MailOutlined,
  BellOutlined,
  DownOutlined,
  UserOutlined,
  LogoutOutlined,
  SwapOutlined,
  MenuOutlined
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const { Header } = Layout;

export const TopNavbar = ({ isMobile, setMobileOpen }) => {
  const { role, user, switchRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleRoleChange = async (newRole) => {
    await switchRole(newRole);
    if (newRole === 'admin') navigate('/admin');
    else if (newRole === 'teacher') navigate('/teacher');
    else navigate('/parent');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const userMenuItems = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: user?.email || 'My Profile',
        disabled: true,
      },
      {
        key: 'switch_admin',
        icon: <SwapOutlined />,
        label: 'Switch to Admin View',
        onClick: () => handleRoleChange('admin')
      },
      {
        key: 'switch_teacher',
        icon: <SwapOutlined />,
        label: 'Switch to Teacher View',
        onClick: () => handleRoleChange('teacher')
      },
      {
        key: 'switch_parent',
        icon: <SwapOutlined />,
        label: 'Switch to Parents / Student View',
        onClick: () => handleRoleChange('student')
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        danger: true,
        label: 'Logout',
        onClick: handleLogout,
      },
    ]
  };

  return (
    <Header className="custom-topbar">
      {/* Left Section: Mobile Menu Trigger + Clean Responsive Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, flexShrink: 1 }}>
        {isMobile && (
          <Button
            type="text"
            icon={<MenuOutlined style={{ color: '#ffffff', fontSize: 18 }} />}
            onClick={() => setMobileOpen(true)}
            style={{ padding: '0 6px' }}
          />
        )}
        <div className="topbar-title">
          <span style={{ fontSize: 20 }}>🎓</span>
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            <span style={{ color: '#38BDF8', fontWeight: 700 }}>Akkhor</span>{' '}
            <span className="topbar-subtitle" style={{ color: '#94A3B8', fontWeight: 400 }}>
              School Management ERP
            </span>
          </span>
        </div>
      </div>

      {/* Right Section: Search, Language, Alerts, Role Selector, User Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.2vw, 18px)', flexShrink: 0 }}>
        {/* Search Bar */}
        <Input
          className="topbar-search"
          placeholder="Search..."
          size="middle"
          suffix={<SearchOutlined style={{ color: '#94A3B8' }} />}
          style={{
            borderRadius: 20,
            backgroundColor: '#0F172A',
            border: '1px solid #334155',
            color: '#F8FAFC',
            fontSize: 12
          }}
        />

        {/* Language Selector */}
        <div className="topbar-lang" style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#CBD5E1', cursor: 'pointer', fontSize: 13 }}>
          <GlobalOutlined style={{ color: '#38BDF8' }} />
          <span>English</span>
        </div>

        {/* Message Envelope Badge */}
        <Badge count={user?.unreadMessages || 0} size="small" offset={[2, -2]} style={{ backgroundColor: '#06B6D4' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#0F172A',
              border: '1px solid #334155',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <MailOutlined style={{ fontSize: 15, color: '#E2E8F0' }} />
          </div>
        </Badge>

        {/* Notification Bell Badge */}
        <Badge count={user?.unreadNotices || 0} size="small" offset={[2, -2]} style={{ backgroundColor: '#F59E0B' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: '#0F172A',
              border: '1px solid #334155',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <BellOutlined style={{ fontSize: 15, color: '#E2E8F0' }} />
          </div>
        </Badge>

        {/* Active Role Switcher Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Select
            value={role}
            size="small"
            style={{ width: 135 }}
            onChange={handleRoleChange}
            options={[
              { value: 'admin', label: 'Admin View' },
              { value: 'teacher', label: 'Teacher View' },
              { value: 'student', label: 'Parents / Student' }
            ]}
          />
        </div>

        {/* User Profile */}
        <Dropdown menu={userMenuItems} placement="bottomRight" arrow>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              padding: '3px 8px',
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}
          >
            <Avatar src={user?.avatar} size={34} style={{ border: '2px solid #6366F1' }} />
            <div className="topbar-user-name" style={{ textAlign: 'left', lineHeight: 1.15 }}>
              <div style={{ fontWeight: 600, fontSize: 12, color: '#F8FAFC', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 10, color: '#94A3B8' }}>
                {user?.roleLabel || user?.role}
              </div>
            </div>
            <DownOutlined style={{ fontSize: 10, color: '#94A3B8' }} />
          </div>
        </Dropdown>
      </div>
    </Header>
  );
};
