import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Tag, Button, Avatar, Modal, Form, Input, Select, message } from 'antd';
import { UserAddOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { teachersApi } from '../../api/erpApi';
import { useAuth } from '../../context/AuthContext';

export const TeachersListPage = () => {
  const { role } = useAuth();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const loadTeachers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await teachersApi.list();
      setTeachers(res.data || []);
    } catch (err) {
      message.error(err.message || 'Could not load faculty directory');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const handleCreate = async (values) => {
    try {
      setSaving(true);
      await teachersApi.create(values);
      message.success('Faculty member added successfully!');
      setModalOpen(false);
      form.resetFields();
      loadTeachers();
    } catch (err) {
      message.error(err.message || 'Failed to add faculty member');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      title: 'Teacher Name',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Avatar src={record.avatar || '/assets/avatars/teacher.svg'} size={40} />
          <div>
            <div style={{ fontWeight: 600, color: '#1e293b' }}>{name}</div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{record.qualification}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Primary Subject',
      dataIndex: 'subject',
      key: 'subject',
      render: (subj) => <Tag color="geekblue">{subj}</Tag>
    },
    {
      title: 'Class In-charge',
      dataIndex: 'classAssigned',
      key: 'classAssigned',
      render: (cls) => <Tag color="purple">{cls}</Tag>
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email) => (
        <span><MailOutlined style={{ marginRight: 6, color: '#1677ff' }} />{email}</span>
      )
    },
    {
      title: 'Contact Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone) => (
        <span><PhoneOutlined style={{ marginRight: 6, color: '#52c41a' }} />{phone}</span>
      )
    },
    { title: 'Joining Date', dataIndex: 'joiningDate', key: 'joiningDate' }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Faculty & Staff Directory</span>}
      extra={
        role === 'admin' && (
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            style={{ backgroundColor: '#042954' }}
            onClick={() => setModalOpen(true)}
          >
            Add Faculty Member
          </Button>
        )
      }
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <Table
        columns={columns}
        dataSource={teachers}
        rowKey="id"
        loading={loading}
        pagination={false}
        scroll={{ x: 700 }}
      />

      <Modal
        title="Add Faculty Member"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={saving}
        okText="Add Faculty"
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="firstName" label="First Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
              <Select options={[{ value: 'Male' }, { value: 'Female' }, { value: 'Other' }]} />
            </Form.Item>
            <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
              <Input placeholder="+91 99000 00000" />
            </Form.Item>
          </div>
          <Form.Item name="email" label="Institutional Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="name@akkhor.edu.in" />
          </Form.Item>
          <Form.Item name="subjectSpecialty" label="Primary Subject" rules={[{ required: true }]}>
            <Input placeholder="e.g. Chemistry" />
          </Form.Item>
          <Form.Item name="qualification" label="Qualification" rules={[{ required: true }]}>
            <Input placeholder="e.g. M.Sc. Chemistry, B.Ed" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
