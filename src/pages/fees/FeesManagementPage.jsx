import React, { useState, useEffect, useCallback } from 'react';
import { Row, Col, message } from 'antd';
import { StatCard } from '../../components/common/StatCard';
import { ExpenseTableWidget } from '../../components/widgets/ExpenseTableWidget';
import { feesApi } from '../../api/erpApi';

const formatINRShort = (val) => {
  const num = Number(val || 0);
  if (num >= 100000) return `₹ ${(num / 100000).toFixed(2)} L`;
  return `₹ ${num.toLocaleString('en-IN')}`;
};

export const FeesManagementPage = () => {
  const [summary, setSummary] = useState({
    totalCollected: 0,
    totalDue: 0,
    clearedInvoices: 0,
    pendingInvoices: 0,
  });

  const loadSummary = useCallback(async () => {
    try {
      const res = await feesApi.summary();
      setSummary(res.data || {});
    } catch (err) {
      message.error(err.message || 'Failed to load fee summary');
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="green" value={formatINRShort(summary.totalCollected)} label="Total Collected" iconName="AccountBookOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="red" value={formatINRShort(summary.totalDue)} label="Outstanding Dues" iconName="DollarOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="blue" value={String(summary.clearedInvoices ?? 0)} label="Cleared Invoices" iconName="CheckCircleOutlined" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard type="cyan" value={String(summary.pendingInvoices ?? 0)} label="Pending Invoices" iconName="FormOutlined" />
        </Col>
      </Row>

      <ExpenseTableWidget onPaymentComplete={loadSummary} />
    </div>
  );
};
