import React from 'react';
import {
  DollarOutlined,
  FormOutlined,
  ReadOutlined,
  AccountBookOutlined,
  TeamOutlined,
  UserOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';

const iconMap = {
  DollarOutlined: <DollarOutlined />,
  FormOutlined: <FormOutlined />,
  ReadOutlined: <ReadOutlined />,
  AccountBookOutlined: <AccountBookOutlined />,
  TeamOutlined: <TeamOutlined />,
  UserOutlined: <UserOutlined />,
  CheckCircleOutlined: <CheckCircleOutlined />
};

export const StatCard = ({ type = 'blue', value, label, iconName, currency = '' }) => {
  const icon = iconMap[iconName] || <ReadOutlined />;

  return (
    <div className={`stat-card ${type}`}>
      <div className="icon-box">
        {icon}
      </div>
      <div className="stat-content">
        <div className="stat-value">
          {currency && <span style={{ fontSize: '20px', marginRight: '4px' }}>{currency}</span>}
          {value}
        </div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
};
