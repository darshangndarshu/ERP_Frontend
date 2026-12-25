import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Tag, Button, Radio, message, Spin } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { StatCard } from '../../components/common/StatCard';
import { dashboardApi, attendanceApi } from '../../api/erpApi';

export const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const res = await dashboardApi.teacher();
        setData(res.data);
        setRoster(res.data?.roster || []);
      } catch (err) {
        message.error(err.message || 'Failed to load teacher dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const handleStatusChange = (id, newStatus) => {
    setRoster((prev) =>
      prev.map((student) =>
        student.id === id ? { ...student, status: newStatus } : student
      )
    );
  };

  const handleSaveAttendance = async () => {
    if (!roster.length) {
      message.warning('No students in homeroom roster to mark.');
      return;
    }
    try {
      setSaving(true);
      await attendanceApi.saveBulk({
        date: dayjs().format('YYYY-MM-DD'),
        sectionId: data?.homeroom?.id,
        records: roster.map((r) => ({
          studentId: r.studentId || r.id,
          status: r.status,
          remarks: r.status === 'Present' ? 'Regular' : r.status,
        })),
      });
      message.success(`${data?.homeroom?.label || 'Class'} attendance saved to database!`);
    } catch (err) {
      message.error(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const attendanceColumns = [
    { title: 'Roll #', dataIndex: 'roll', key: 'roll', width: 80 },
    { title: 'Student Name', dataIndex: 'name', key: 'name', render: (t) => <strong>{t}</strong> },
    {
      title: 'Attendance Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Radio.Group
          value={status}
          onChange={(e) => handleStatusChange(record.id, e.target.value)}
          size="small"
        >
          <Radio.Button value="Present" style={{ color: status === 'Present' ? '#52c41a' : undefined }}>
            Present
          </Radio.Button>
          <Radio.Button value="Absent" style={{ color: status === 'Absent' ? '#ff4d4f' : undefined }}>
            Absent
          </Radio.Button>
          <Radio.Button value="Leave" style={{ color: status === 'Leave' ? '#faad14' : undefined }}>
            Leave
          </Radio.Button>
        </Radio.Group>
      )
    }
  ];

  const routineColumns = [
    { title: 'Day', dataIndex: 'day', key: 'day', render: (t) => <strong>{t}</strong> },
    { title: 'Period 1', dataIndex: 'period1', key: 'period1' },
    { title: 'Period 2', dataIndex: 'period2', key: 'period2' },
    { title: 'Period 3', dataIndex: 'period3', key: 'period3' },
    { title: 'Break', dataIndex: 'period4', key: 'period4' },
    { title: 'Period 5', dataIndex: 'period5', key: 'period5' }
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" tip="Loading faculty workspace..." />
      </div>
    );
  }

  const stats = data?.stats || {};
  const routine = data?.routine || [];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="green" value={stats.homeroom || 'Unassigned'} label="Primary Homeroom" iconName="FormOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="blue" value={`${stats.todayLectures ?? 0} Periods`} label="Today Lecture Schedule" iconName="ClockCircleOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="cyan" value={stats.presentToday || '0 / 0'} label={`Present Today (${stats.attendancePercent || '0%'})`} iconName="CheckCircleOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="red" value={String(stats.pendingReviews ?? 0)} label="Pending Exam Drafts" iconName="BookOutlined" />
        </Col>
      </Row>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={10}>
          <Card
            title={<span style={{ fontWeight: 600 }}>Quick Attendance ({data?.homeroom?.label || 'Homeroom'})</span>}
            extra={<Tag color="blue">Today</Tag>}
            style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
          >
            <Table
              columns={attendanceColumns}
              dataSource={roster}
              rowKey="id"
              pagination={false}
              size="small"
            />
            <Button
              type="primary"
              block
              loading={saving}
              icon={<CheckOutlined />}
              style={{ marginTop: 16, backgroundColor: '#52c41a', borderColor: '#52c41a' }}
              onClick={handleSaveAttendance}
            >
              Submit Daily Attendance
            </Button>
          </Card>
        </Col>

        <Col xs={24} lg={14}>
          <Card
            title={<span style={{ fontWeight: 600 }}>My Weekly Teaching Routine</span>}
            style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
          >
            <Table
              columns={routineColumns}
              dataSource={routine}
              rowKey="day"
              pagination={false}
              size="small"
              scroll={{ x: 600 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
