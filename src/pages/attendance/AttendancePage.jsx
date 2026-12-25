import React, { useState, useEffect, useCallback } from 'react';
import { Card, DatePicker, Select, Table, Radio, Button, Space, message } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { attendanceApi, academicsApi } from '../../api/erpApi';

export const AttendancePage = () => {
  const [records, setRecords] = useState([]);
  const [classOptions, setClassOptions] = useState([]);
  const [selectedClass, setSelectedClass] = useState('6-B');
  const [selectedDate, setSelectedDate] = useState(dayjs());
  const [sectionId, setSectionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadRegister = useCallback(async (classKey, dateObj) => {
    try {
      setLoading(true);
      const res = await attendanceApi.getRegister({
        classKey,
        date: dateObj.format('YYYY-MM-DD'),
      });
      setRecords(res.data?.records || []);
      setSectionId(res.data?.section?.id || null);
    } catch (err) {
      message.error(err.message || 'Could not load attendance register');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    academicsApi
      .classes()
      .then((res) => {
        const opts = (res.data || []).flatMap((cls) =>
          (cls.sections || []).map((sec) => ({
            value: sec.value,
            label: sec.label,
          }))
        );
        setClassOptions(opts);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadRegister(selectedClass, selectedDate);
  }, [selectedClass, selectedDate, loadRegister]);

  const handleStatusChange = (id, newStatus) => {
    setRecords((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleMarkAll = (status) => {
    setRecords((prev) => prev.map((item) => ({ ...item, status })));
    message.info(`All students marked as ${status}`);
  };

  const handleSave = async () => {
    if (!records.length) {
      message.warning('No students in this section to save.');
      return;
    }
    try {
      setSaving(true);
      await attendanceApi.saveBulk({
        date: selectedDate.format('YYYY-MM-DD'),
        sectionId: sectionId || undefined,
        records: records.map((r) => ({
          studentId: r.studentId || r.id,
          status: r.status,
          remarks: r.note || r.status,
        })),
      });
      message.success(
        `Attendance for Class ${selectedClass} on ${selectedDate.format('DD/MM/YYYY')} saved to database!`
      );
    } catch (err) {
      message.error(err.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { title: 'Roll #', dataIndex: 'roll', key: 'roll', width: 90, render: (t) => <strong>#{t}</strong> },
    { title: 'Student Name', dataIndex: 'name', key: 'name', render: (t) => <span style={{ fontWeight: 600 }}>{t}</span> },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => (
        <Radio.Group
          value={status}
          onChange={(e) => handleStatusChange(record.id, e.target.value)}
          size="middle"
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
    },
    { title: 'Remarks', dataIndex: 'note', key: 'note' }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Daily Attendance Register</span>}
      extra={
        <Space>
          <Button onClick={() => handleMarkAll('Present')}>Mark All Present</Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
            style={{ backgroundColor: '#042954' }}
          >
            Save Register
          </Button>
        </Space>
      }
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <Select
          value={selectedClass}
          onChange={setSelectedClass}
          style={{ width: 200 }}
          placeholder="Select class & section"
          options={classOptions}
        />
        <DatePicker value={selectedDate} onChange={setSelectedDate} format="DD/MM/YYYY" allowClear={false} />
      </div>

      <Table
        columns={columns}
        dataSource={records}
        rowKey="id"
        loading={loading}
        pagination={false}
      />
    </Card>
  );
};
