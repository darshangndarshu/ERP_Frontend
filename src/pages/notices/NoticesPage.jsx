import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Input, Modal, Form, Select, Tag, Spin, message } from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { noticesApi } from '../../api/erpApi';
import { useAuth } from '../../context/AuthContext';

export const NoticesPage = () => {
  const { role } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');

  const loadNotices = useCallback(async (searchTerm = '') => {
    try {
      setLoading(true);
      const res = await noticesApi.list({
        search: searchTerm.trim() || undefined,
      });
      setNotices(res.data || []);
    } catch (err) {
      message.error(err.message || 'Failed to load notices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const handleCreateNotice = async (values) => {
    try {
      setPublishing(true);
      const res = await noticesApi.create({
        title: values.title,
        content: values.content,
        priority: values.priority || 'NORMAL',
        audience: values.audience || 'ALL',
      });
      setNotices((prev) => [res.data, ...prev]);
      setIsModalOpen(false);
      form.resetFields();
      message.success('New institutional circular published successfully!');
    } catch (err) {
      message.error(err.message || 'Failed to publish circular');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Notice Board & Circulars</span>}
      extra={
        (role === 'admin' || role === 'teacher') && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ backgroundColor: '#042954' }}
            onClick={() => setIsModalOpen(true)}
          >
            Publish Circular
          </Button>
        )
      }
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <div style={{ marginBottom: 20 }}>
        <Input
          placeholder="Filter notices by keyword or author..."
          prefix={<SearchOutlined />}
          style={{ width: 320 }}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            loadNotices(e.target.value);
          }}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {notices.map((item) => (
            <div
              key={item.id}
              style={{
                padding: '16px 20px',
                borderLeft: `4px solid ${item.tagColor || '#ffae01'}`,
                background: '#ffffff',
                borderRadius: '0 8px 8px 0',
                border: '1px solid #f1f5f9',
                borderLeftWidth: 4,
                boxShadow: '0 1px 4px rgba(0,0,0,0.02)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 600, fontSize: 15, color: '#1e293b' }}>{item.title}</span>
                  <Tag color={item.tagColor}>{String(item.priority).toUpperCase()}</Tag>
                </div>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>{item.date} ({item.timeAgo})</span>
              </div>
              <p style={{ margin: '6px 0 10px', color: '#475569', fontSize: 13, lineHeight: 1.6 }}>{item.content}</p>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Published by: <strong style={{ color: '#042954' }}>{item.author}</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        title="Publish School Circular"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={publishing}
        okText="Publish"
      >
        <Form form={form} layout="vertical" onFinish={handleCreateNotice}>
          <Form.Item name="title" label="Circular Title" rules={[{ required: true, message: 'Please enter title' }]}>
            <Input placeholder="e.g. Science Fair Registration" />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="priority" label="Priority Level" initialValue="NORMAL">
              <Select
                options={[
                  { value: 'NORMAL', label: 'Normal' },
                  { value: 'URGENT', label: 'Urgent' },
                  { value: 'INFO', label: 'Info' },
                  { value: 'HOLIDAY', label: 'Holiday' },
                ]}
              />
            </Form.Item>
            <Form.Item name="audience" label="Audience" initialValue="ALL">
              <Select
                options={[
                  { value: 'ALL', label: 'All Campus' },
                  { value: 'TEACHERS', label: 'Faculty Only' },
                  { value: 'PARENTS_STUDENTS', label: 'Parents & Students' },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item name="content" label="Notice Details" rules={[{ required: true, message: 'Please enter content' }]}>
            <Input.TextArea rows={4} placeholder="Type the circular details here..." />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
