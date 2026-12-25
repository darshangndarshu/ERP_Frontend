import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Spin, message } from 'antd';
import { PrinterOutlined, FileTextOutlined } from '@ant-design/icons';
import { examsApi, studentsApi } from '../../api/erpApi';

export const ExamsPage = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportModal, setReportModal] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportCard, setReportCard] = useState(null);
  const [defaultStudentId, setDefaultStudentId] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [examRes, stuRes] = await Promise.all([
          examsApi.list(),
          studentsApi.list({ limit: 1 }),
        ]);
        setExams(examRes.data || []);
        const firstStudent = stuRes.data?.[0];
        if (firstStudent) setDefaultStudentId(firstStudent.id);
      } catch (err) {
        message.error(err.message || 'Failed to load examinations');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const openReportCard = async (exam) => {
    if (!defaultStudentId) {
      message.warning('No student available to generate report card.');
      return;
    }
    setReportModal(true);
    setReportLoading(true);
    setReportCard(null);
    try {
      const res = await examsApi.getReportCard(exam.id, defaultStudentId);
      setReportCard(res.data);
    } catch (err) {
      message.error(err.message || 'Failed to load report card');
      setReportModal(false);
    } finally {
      setReportLoading(false);
    }
  };

  const columns = [
    { title: 'Exam Name', dataIndex: 'name', key: 'name', render: (t) => <strong>{t}</strong> },
    { title: 'Schedule Date Range', dataIndex: 'date', key: 'date' },
    { title: 'Participating Classes', dataIndex: 'classes', key: 'classes' },
    {
      title: 'Exam Status',
      dataIndex: 'status',
      key: 'status',
      render: (s) => <Tag color={s === 'Completed' ? 'green' : 'blue'}>{s}</Tag>
    },
    {
      title: 'Result Publication',
      dataIndex: 'resultStatus',
      key: 'resultStatus',
      render: (r) => (
        <Tag color={r === 'Published' ? '#3F7EFC' : 'orange'}>{r}</Tag>
      )
    },
    {
      title: 'Actions',
      key: 'action',
      render: (_, record) => (
        <Button
          type="primary"
          size="small"
          icon={<FileTextOutlined />}
          style={{ backgroundColor: '#042954' }}
          onClick={() => openReportCard(record)}
        >
          View Report Card
        </Button>
      )
    }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Examinations & Gradebook Engine</span>}
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <Table columns={columns} dataSource={exams} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title="Student Academic Report Card"
        open={reportModal}
        onCancel={() => setReportModal(false)}
        width={650}
        footer={[
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            onClick={() => window.print()}
          >
            Print Official PDF
          </Button>,
          <Button key="close" onClick={() => setReportModal(false)}>
            Close
          </Button>
        ]}
      >
        {reportLoading || !reportCard ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : (
          <div style={{ border: '2px solid #042954', padding: 24, borderRadius: 8, background: '#fafafa', marginTop: 10 }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #ffae01', paddingBottom: 12, marginBottom: 16 }}>
              <h2 style={{ margin: 0, color: '#042954' }}>{(reportCard.schoolName || 'AKKHOR PUBLIC SCHOOL').toUpperCase()}</h2>
              <div style={{ fontSize: 12, color: '#64748b' }}>Affiliated to Central Board of Secondary Education</div>
              <h4 style={{ margin: '8px 0 0 0', color: '#ffae01' }}>{reportCard.exam}</h4>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 13 }}>
              <div><strong>Student Name:</strong> {reportCard.studentName}</div>
              <div><strong>Roll No:</strong> {reportCard.roll}</div>
              <div><strong>Class:</strong> {reportCard.class}</div>
            </div>

            {reportCard.subjects?.length === 0 ? (
              <p style={{ textAlign: 'center', color: '#64748b', padding: '18px 0' }}>
                Marks have not been entered for this examination yet.
              </p>
            ) : (
              <>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13, background: '#ffffff' }}>
                  <thead>
                    <tr style={{ background: '#042954', color: '#ffffff' }}>
                      <th style={{ padding: '8px 12px' }}>Subject</th>
                      <th style={{ padding: '8px 12px' }}>Max Marks</th>
                      <th style={{ padding: '8px 12px' }}>Obtained</th>
                      <th style={{ padding: '8px 12px' }}>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportCard.subjects.map((sub, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '8px 12px' }}>{sub.subject}</td>
                        <td style={{ padding: '8px 12px' }}>{sub.maxMarks}</td>
                        <td style={{ padding: '8px 12px', fontWeight: 600 }}>{sub.marksObtained}</td>
                        <td style={{ padding: '8px 12px', color: '#3cd139', fontWeight: 700 }}>{sub.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, alignItems: 'center' }}>
                  <div>
                    <strong>Overall Score:</strong> {reportCard.totalObtained} / {reportCard.totalMax} ({reportCard.percentage}%)
                  </div>
                  <Tag color={reportCard.status === 'PASS' ? '#52c41a' : '#ff4d4f'} style={{ fontSize: 14, padding: '4px 12px' }}>
                    {reportCard.status} - Grade {reportCard.overallGrade} ({reportCard.overallRemark})
                  </Tag>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </Card>
  );
};
