import React, { useState, useEffect, useCallback } from 'react';
import { Card, Table, Select, message } from 'antd';
import { timetableApi, academicsApi } from '../../api/erpApi';

export const TimetablePage = () => {
  const [selectedClass, setSelectedClass] = useState('6-B');
  const [classOptions, setClassOptions] = useState([]);
  const [routine, setRoutine] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTimetable = useCallback(async (classKey) => {
    try {
      setLoading(true);
      const res = await timetableApi.get({ classKey });
      setRoutine(res.data?.routine || []);
    } catch (err) {
      message.error(err.message || 'Failed to load timetable');
      setRoutine([]);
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
    loadTimetable(selectedClass);
  }, [selectedClass, loadTimetable]);

  const columns = [
    { title: 'Day', dataIndex: 'day', key: 'day', render: (t) => <strong style={{ color: '#042954' }}>{t}</strong> },
    { title: 'Period 1 (08:30 - 09:20)', dataIndex: 'period1', key: 'period1' },
    { title: 'Period 2 (09:20 - 10:10)', dataIndex: 'period2', key: 'period2' },
    { title: 'Period 3 (10:10 - 11:00)', dataIndex: 'period3', key: 'period3' },
    {
      title: 'Break (11:00 - 11:30)',
      dataIndex: 'period4',
      key: 'period4',
      render: (val) => <span style={{ color: '#ffae01', fontWeight: 600 }}>{val || 'Recess / Lunch'}</span>
    },
    { title: 'Period 4 (11:30 - 12:20)', dataIndex: 'period5', key: 'period5' },
    { title: 'Period 5 (12:20 - 01:10)', dataIndex: 'period6', key: 'period6' }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 18 }}>Academic Class Routine & Timetable</span>}
      extra={
        <Select
          value={selectedClass}
          onChange={setSelectedClass}
          style={{ width: 200 }}
          placeholder="Select class & section"
          options={classOptions}
        />
      }
      style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}
    >
      <Table
        columns={columns}
        dataSource={routine}
        rowKey="day"
        loading={loading}
        pagination={false}
        scroll={{ x: 800 }}
        locale={{ emptyText: 'No routine scheduled for this class yet.' }}
      />
    </Card>
  );
};
