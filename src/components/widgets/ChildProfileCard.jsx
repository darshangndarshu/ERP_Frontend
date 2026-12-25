import React from 'react';
import { Card, Tooltip, message } from 'antd';
import {
  SyncOutlined,
  CloseOutlined,
  EyeOutlined,
  PrinterOutlined,
  DownloadOutlined,
  ShareAltOutlined
} from '@ant-design/icons';

export const ChildProfileCard = ({ child, onViewDetails }) => {
  const handleAction = (actionName) => {
    message.info(`${actionName} action triggered for ${child.name}`);
  };

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 16 }}>{child.title}</span>}
      extra={
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <SyncOutlined
            style={{ color: '#52c41a', fontSize: 13, cursor: 'pointer' }}
            onClick={() => handleAction('Reload')}
          />
          <CloseOutlined
            style={{ color: '#ff4d4f', fontSize: 13, cursor: 'pointer' }}
            onClick={() => handleAction('Dismiss')}
          />
        </div>
      }
      styles={{ body: { padding: '18px 20px' } }}
      style={{
        borderRadius: 8,
        border: '1px solid #E8ECEF',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        marginBottom: 20
      }}
    >
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        {/* Left Column: Avatar & Action Toolbar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 140 }}>
          <div
            style={{
              width: 130,
              height: 130,
              borderRadius: 8,
              overflow: 'hidden',
              boxShadow: '0 3px 8px rgba(0,0,0,0.08)',
              background: '#f5f5f5'
            }}
          >
            <img
              src={child.avatar}
              alt={child.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Action Toolbar underneath the avatar */}
          <div
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 14,
              color: '#8c8c8c',
              fontSize: 15
            }}
          >
            <Tooltip title="View Profile">
              <EyeOutlined
                style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                onClick={() => (onViewDetails ? onViewDetails(child) : handleAction('View Profile'))}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1677ff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8c8c8c')}
              />
            </Tooltip>
            <Tooltip title="Print ID Card">
              <PrinterOutlined
                style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                onClick={() => handleAction('Print')}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1677ff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8c8c8c')}
              />
            </Tooltip>
            <Tooltip title="Download Documents">
              <DownloadOutlined
                style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                onClick={() => handleAction('Download')}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1677ff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8c8c8c')}
              />
            </Tooltip>
            <Tooltip title="Share Details">
              <ShareAltOutlined
                style={{ cursor: 'pointer', transition: 'color 0.2s' }}
                onClick={() => handleAction('Share')}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#1677ff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#8c8c8c')}
              />
            </Tooltip>
          </div>
        </div>

        {/* Right Column: Key Details */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', fontSize: 13 }}>
            <tbody>
              <tr>
                <td style={{ color: '#64748B', width: '40%', fontWeight: 500 }}>Name :</td>
                <td style={{ color: '#1E293B', fontWeight: 600 }}>{child.name}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Gender :</td>
                <td style={{ color: '#1E293B' }}>{child.gender}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Roll :</td>
                <td style={{ color: '#1E293B', fontWeight: 600 }}>{child.roll}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Admission ID :</td>
                <td style={{ color: '#1E293B', fontWeight: 600 }}>{child.admissionId}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Admission Date:</td>
                <td style={{ color: '#1E293B' }}>{child.admissionDate}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Class :</td>
                <td style={{ color: '#1E293B', fontWeight: 600 }}>{child.class}</td>
              </tr>
              <tr>
                <td style={{ color: '#64748B', fontWeight: 500 }}>Section:</td>
                <td style={{ color: '#1E293B', fontWeight: 600 }}>{child.section}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
};
