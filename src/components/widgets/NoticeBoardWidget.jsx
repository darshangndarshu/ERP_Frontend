import React, { useState, useEffect, useCallback } from 'react';
import { Card, Spin, message } from 'antd';
import { SyncOutlined, CloseOutlined } from '@ant-design/icons';
import { noticesApi } from '../../api/erpApi';

export const NoticeBoardWidget = ({ initialNotices }) => {
  const [notices, setNotices] = useState(initialNotices || []);
  const [loading, setLoading] = useState(!initialNotices);

  const fetchNotices = useCallback(async (showToast = false) => {
    try {
      setLoading(true);
      const res = await noticesApi.list({ limit: 10 });
      setNotices(res.data || []);
      if (showToast) message.success('Notice board updated');
    } catch (err) {
      message.error(err.message || 'Failed to refresh notices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialNotices) {
      setNotices(initialNotices);
    } else {
      fetchNotices();
    }
  }, [initialNotices, fetchNotices]);

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 16 }}>Notice Board</span>}
      extra={
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <SyncOutlined
            spin={loading}
            style={{ color: '#52c41a', fontSize: 13, cursor: 'pointer' }}
            onClick={() => fetchNotices(true)}
          />
          <CloseOutlined
            style={{ color: '#ff4d4f', fontSize: 13, cursor: 'pointer' }}
            onClick={() => message.info('Widget active')}
          />
        </div>
      }
      styles={{ body: { padding: '16px 20px', maxHeight: 360, overflowY: 'auto' } }}
      style={{
        borderRadius: 8,
        border: '1px solid #E8ECEF',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        marginBottom: 20
      }}
    >
      {loading && notices.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <Spin />
        </div>
      ) : (
        notices.map((item, index) => (
          <div
            key={item.id}
            style={{
              padding: '12px 0',
              borderBottom: index !== notices.length - 1 ? '1px solid #F1F5F9' : 'none',
              position: 'relative',
              paddingRight: 12
            }}
          >
            {index === 0 && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 14,
                  width: 4,
                  height: 24,
                  background: '#1677ff',
                  borderRadius: 2
                }}
              />
            )}

            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 2 }}>
              {item.date}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: '#f59e0b' }}>
                {item.author}
              </span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>
                {item.timeAgo}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
              {item.content}
            </p>
          </div>
        ))
      )}
    </Card>
  );
};
