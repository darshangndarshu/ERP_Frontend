import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Table, Tag, Button, Space, Spin, message } from 'antd';
import { UserAddOutlined, FilePdfOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { dashboardApi } from '../../api/erpApi';

const formatRevenueShort = (amount) => {
  const num = Number(amount || 0);
  if (num >= 100000) return `${(num / 100000).toFixed(1)} L`;
  return num.toLocaleString('en-IN');
};

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await dashboardApi.admin();
        setData(res.data);
      } catch (err) {
        message.error(err.message || 'Failed to load admin dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const recentStudentColumns = [
    { title: 'Roll #', dataIndex: 'roll', key: 'roll', width: 80, render: (r) => <strong>#{r}</strong> },
    { title: 'Student Name', dataIndex: 'name', key: 'name', render: (t) => <strong>{t}</strong> },
    { title: 'Class', render: (_, r) => <Tag color="blue">{`Class ${r.class}-${r.section}`}</Tag> },
    { title: 'Parent Contact', dataIndex: 'contact', key: 'contact' },
    {
      title: 'Fee Status',
      dataIndex: 'feeStatus',
      key: 'feeStatus',
      render: (status) => (
        <Tag color={status === 'Paid' ? 'green' : 'red'}>{status}</Tag>
      )
    }
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" tip="Loading admin analytics..." />
      </div>
    );
  }

  const stats = data?.stats || {};
  const revenueData = data?.revenueData || [];
  const genderData = data?.genderData || [];
  const capacity = data?.campusCapacity || { enrolled: 0, capacity: 1000, occupancyPercent: 0 };
  const recentStudents = data?.recentStudents || [];

  return (
    <div>
      {/* Admin KPI Stat Cards */}
      <Row gutter={[14, 14]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="blue" value={String(stats.totalStudents?.value ?? 0)} label="Total Enrolled Students" iconName="TeamOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="green" value={String(stats.totalTeachers?.value ?? 0)} label="Faculty & Staff Members" iconName="UserOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="cyan" value={formatRevenueShort(stats.feeCollection?.value)} label="Collected Fee Revenue" iconName="AccountBookOutlined" currency="₹" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="red" value={stats.todayAttendance?.value ?? '0%'} label="Today Attendance Rate" iconName="CheckCircleOutlined" />
        </Col>
      </Row>

      {/* Analytics Charts */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={16}>
          <Card
            title={<span style={{ fontWeight: 600 }}>Fee Revenue & Expenditure Analytics</span>}
            styles={{ body: { padding: '16px 20px' } }}
            style={{ borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
          >
            <div style={{ height: 260, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(value) => `₹ ${Number(value).toLocaleString('en-IN')}`} />
                  <Legend wrapperStyle={{ paddingTop: 8 }} />
                  <Bar dataKey="Collections" fill="#1E293B" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            title={<span style={{ fontWeight: 600 }}>Students Demographic</span>}
            styles={{ body: { padding: '16px 20px' } }}
            style={{ borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
          >
            <div style={{ height: 210, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={genderData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {genderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: '#64748B' }}>
              Campus Strength: {capacity.enrolled} / {capacity.capacity.toLocaleString()} Seats ({capacity.occupancyPercent}%)
            </div>
          </Card>
        </Col>
      </Row>

      {/* Quick Action Ribbon & Recent Admissions */}
      <Card
        title={<span style={{ fontWeight: 600 }}>Recent Student Admissions & Fee Status</span>}
        extra={
          <Space wrap>
            <Button
              type="primary"
              icon={<UserAddOutlined />}
              style={{ backgroundColor: '#6366F1' }}
              onClick={() => navigate('/students')}
            >
              Add Admission
            </Button>
            <Button icon={<FilePdfOutlined />} onClick={() => navigate('/fees')}>
              View Fee Ledger
            </Button>
          </Space>
        }
        styles={{ body: { padding: '8px 16px' } }}
        style={{ borderRadius: 10, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
      >
        <Table
          columns={recentStudentColumns}
          dataSource={recentStudents}
          rowKey="id"
          pagination={false}
          size="middle"
          scroll={{ x: 600 }}
        />
      </Card>
    </div>
  );
};
