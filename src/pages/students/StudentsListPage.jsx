import React, { useState, useEffect, useCallback } from 'react';
import {
  Card, Table, Input, Select, Tag, Button, Avatar, Drawer, Descriptions, Modal, Form, message
} from 'antd';
import { SearchOutlined, UserAddOutlined, EyeOutlined } from '@ant-design/icons';
import { studentsApi, academicsApi } from '../../api/erpApi';
import { useAuth } from '../../context/AuthContext';

export const StudentsListPage = () => {
  const { role } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [activeStudent, setActiveStudent] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const [classes, setClasses] = useState([]);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [form] = Form.useForm();

  const loadStudents = useCallback(async (search = '', cls = 'all') => {
    try {
      setLoading(true);
      const res = await studentsApi.list({
        search: search.trim() || undefined,
        class: cls !== 'all' ? cls : undefined,
        limit: 50,
      });
      setData(res.data || []);
    } catch (err) {
      message.error(err.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
    academicsApi.classes().then((res) => setClasses(res.data || [])).catch(() => {});
  }, [loadStudents]);

  const handleEnroll = async (values) => {
    try {
      setEnrolling(true);
      const cleaned = Object.fromEntries(
        Object.entries(values).filter(([, v]) => !(typeof v === 'string' && v.trim() === '') && v !== undefined)
      );
      await studentsApi.create(cleaned);
      message.success('New student enrolled successfully!');
      setEnrollOpen(false);
      form.resetFields();
      loadStudents(searchTerm, selectedClass);
    } catch (err) {
      const detailText = Array.isArray(err.errors) && err.errors.length
        ? err.errors.map((e) => `${e.field}: ${e.message}`).join(' | ')
        : err.message;
      message.error(detailText || 'Failed to enroll student');
    } finally {
      setEnrolling(false);
    }
  };

  const sectionOptions = classes.flatMap((cls) =>
    (cls.sections || []).map((sec) => ({
      value: sec.id,
      label: `${cls.displayName} - Section ${sec.name}`,
    }))
  );

  const columns = [
    {
      title: 'Roll #',
      dataIndex: 'roll',
      key: 'roll',
      width: 90,
      render: (t) => <strong>#{t}</strong>
    },
    {
      title: 'Photo',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 70,
      render: (src) => <Avatar src={src} size={40} shape="square" style={{ borderRadius: 6 }} />
    },
    {
      title: 'Student Name',
      dataIndex: 'name',
      key: 'name',
      render: (name) => <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>
    },
    { title: 'Gender', dataIndex: 'gender', key: 'gender' },
    {
      title: 'Class',
      render: (_, r) => <Tag color="blue">{`Class ${r.class}-${r.section}`}</Tag>
    },
    { title: 'Parent Name', dataIndex: 'parentName', key: 'parentName' },
    { title: 'Contact', dataIndex: 'contact', key: 'contact' },
    {
      title: 'Fee Status',
      dataIndex: 'feeStatus',
      key: 'feeStatus',
      render: (status) => (
        <Tag color={status === 'Paid' ? 'green' : 'red'}>{status}</Tag>
      )
    },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => {
            setActiveStudent(record);
            setDrawerVisible(true);
          }}
        >
          View Profile
        </Button>
      )
    }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Student Information System (SIS)</span>}
      extra={
        role === 'admin' && (
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            style={{ backgroundColor: '#042954' }}
            onClick={() => setEnrollOpen(true)}
          >
            Enroll New Student
          </Button>
        )
      }
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <Input
          placeholder="Search by student, roll, or parent..."
          prefix={<SearchOutlined />}
          style={{ width: 280 }}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            loadStudents(e.target.value, selectedClass);
          }}
        />
        <Select
          style={{ width: 160 }}
          value={selectedClass}
          onChange={(val) => {
            setSelectedClass(val);
            loadStudents(searchTerm, val);
          }}
          options={[
            { value: 'all', label: 'All Classes' },
            ...classes.map((c) => ({ value: c.name, label: c.displayName })),
          ]}
        />
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 8 }}
        scroll={{ x: 700 }}
      />

      <Drawer
        title="Student Profile Overview"
        placement="right"
        width={420}
        onClose={() => setDrawerVisible(false)}
        open={drawerVisible}
      >
        {activeStudent && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <Avatar src={activeStudent.avatar} size={84} shape="square" style={{ borderRadius: 8 }} />
              <h3 style={{ marginTop: 10, marginBottom: 2 }}>{activeStudent.name}</h3>
              <Tag color="blue">{`Class ${activeStudent.class} - Section ${activeStudent.section}`}</Tag>
            </div>
            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="Admission ID">{activeStudent.admissionId}</Descriptions.Item>
              <Descriptions.Item label="Roll Number">#{activeStudent.roll}</Descriptions.Item>
              <Descriptions.Item label="Gender">{activeStudent.gender}</Descriptions.Item>
              <Descriptions.Item label="Blood Group">{activeStudent.bloodGroup}</Descriptions.Item>
              <Descriptions.Item label="Parent / Guardian">{activeStudent.parentName}</Descriptions.Item>
              <Descriptions.Item label="Contact Phone">{activeStudent.contact}</Descriptions.Item>
              <Descriptions.Item label="Official Email">{activeStudent.email}</Descriptions.Item>
              <Descriptions.Item label="Attendance Rate">
                <Tag color="green">{activeStudent.attendanceRate}%</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color="green">{activeStudent.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Fee Settlement">
                <Tag color={activeStudent.feeStatus === 'Paid' ? 'green' : 'red'}>
                  {activeStudent.feeStatus}
                </Tag>
              </Descriptions.Item>
            </Descriptions>
          </div>
        )}
      </Drawer>

      <Modal
        title="Enroll New Student"
        open={enrollOpen}
        onCancel={() => setEnrollOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={enrolling}
        okText="Enroll Student"
      >
        <Form form={form} layout="vertical" onFinish={handleEnroll}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="firstName" label="First Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. Riya" />
            </Form.Item>
            <Form.Item name="lastName" label="Last Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. Verma" />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="rollNumber" label="Roll Number" rules={[{ required: true }]}>
              <Input placeholder="e.g. 105" />
            </Form.Item>
            <Form.Item name="gender" label="Gender" rules={[{ required: true }]}>
              <Select options={[{ value: 'Male' }, { value: 'Female' }, { value: 'Other' }]} />
            </Form.Item>
          </div>
          <Form.Item name="sectionId" label="Class & Section" rules={[{ required: true }]}>
            <Select placeholder="Select class & section" options={sectionOptions} />
          </Form.Item>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="parentName" label="Parent / Guardian Name" rules={[{ required: true }]}>
              <Input placeholder="e.g. Amit Verma" />
            </Form.Item>
            <Form.Item name="parentPhone" label="Parent Phone" rules={[{ required: true }]}>
              <Input placeholder="+91 98765 00000" />
            </Form.Item>
          </div>
          <Form.Item name="email" label="Student Email (Optional)">
            <Input placeholder="student@akkhor.edu.in" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};
