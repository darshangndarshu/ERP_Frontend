import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, Modal, Descriptions, Tag, Button, Spin, message } from 'antd';
import { ChildProfileCard } from '../../components/widgets/ChildProfileCard';
import { StatCard } from '../../components/common/StatCard';
import { NoticeBoardWidget } from '../../components/widgets/NoticeBoardWidget';
import { ExpenseTableWidget } from '../../components/widgets/ExpenseTableWidget';
import { dashboardApi } from '../../api/erpApi';

const formatValue = (val) => Number(val || 0).toLocaleString('en-IN');

export const ParentStudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await dashboardApi.parent();
      setData(res.data);
    } catch (err) {
      message.error(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleViewDetails = (child) => {
    setSelectedStudent(child);
    setIsModalVisible(true);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <Spin size="large" tip="Loading student & family dashboard..." />
      </div>
    );
  }

  const children = data?.children || [];
  const stats = data?.stats || {};
  const notices = data?.notices || [];

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={11} xl={10}>
          {children.map((child) => (
            <ChildProfileCard
              key={child.id}
              child={child}
              onViewDetails={handleViewDetails}
            />
          ))}
        </Col>

        <Col xs={24} lg={13} xl={14}>
          <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12}>
              <StatCard
                type="red"
                value={formatValue(stats.dueFees?.value)}
                label={stats.dueFees?.label || 'Due Fees'}
                iconName="DollarOutlined"
                currency="₹"
              />
            </Col>
            <Col xs={24} sm={12}>
              <StatCard
                type="green"
                value={String(stats.upcomingExams?.value ?? 0)}
                label={stats.upcomingExams?.label || 'Upcoming Exams'}
                iconName="FormOutlined"
              />
            </Col>
            <Col xs={24} sm={12}>
              <StatCard
                type="blue"
                value={String(stats.resultPublished?.value ?? 0)}
                label={stats.resultPublished?.label || 'Result Published'}
                iconName="ReadOutlined"
              />
            </Col>
            <Col xs={24} sm={12}>
              <StatCard
                type="cyan"
                value={formatValue(stats.totalExpenses?.value)}
                label={stats.totalExpenses?.label || 'Total Expenses'}
                iconName="AccountBookOutlined"
                currency="₹"
              />
            </Col>
          </Row>

          <NoticeBoardWidget initialNotices={notices} />
        </Col>
      </Row>

      <ExpenseTableWidget onPaymentComplete={loadDashboard} />

      <Modal
        title={`Student Dossier - ${selectedStudent?.name}`}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setIsModalVisible(false)}>
            Close
          </Button>
        ]}
      >
        {selectedStudent && (
          <Descriptions bordered column={1} size="small" style={{ marginTop: 14 }}>
            <Descriptions.Item label="Full Name">{selectedStudent.name}</Descriptions.Item>
            <Descriptions.Item label="Roll Number">#{selectedStudent.roll}</Descriptions.Item>
            <Descriptions.Item label="Admission ID">{selectedStudent.admissionId}</Descriptions.Item>
            <Descriptions.Item label="Class & Section">{`Class ${selectedStudent.class} - ${selectedStudent.section}`}</Descriptions.Item>
            <Descriptions.Item label="Admission Date">{selectedStudent.admissionDate}</Descriptions.Item>
            <Descriptions.Item label="Blood Group">{selectedStudent.bloodGroup}</Descriptions.Item>
            <Descriptions.Item label="Attendance Rate">
              <Tag color="green">{selectedStudent.attendanceRate}%</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Pending Fee Dues">
              {selectedStudent.dueFees > 0 ? (
                <Tag color="red">₹ {selectedStudent.dueFees}</Tag>
              ) : (
                <Tag color="green">All Settled</Tag>
              )}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};
