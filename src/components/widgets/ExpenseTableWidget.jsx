import React, { useState, useEffect, useCallback } from 'react';
import { Card, Input, Button, Table, Tag, Modal, Select, message } from 'antd';
import { SyncOutlined, CloseOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { feesApi } from '../../api/erpApi';

export const ExpenseTableWidget = ({ onPaymentComplete }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchId, setSearchId] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadInvoices = useCallback(async (params = {}, showToast = false) => {
    try {
      setLoading(true);
      const res = await feesApi.list(params);
      setData(res.data || []);
      if (showToast) message.success('Expenses ledger refreshed');
    } catch (err) {
      message.error(err.message || 'Failed to load fee invoices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  const handleSearch = () => {
    loadInvoices({
      search: searchId.trim() || undefined,
      date: searchDate.trim() || undefined,
    });
  };

  const handleReset = () => {
    setSearchId('');
    setSearchDate('');
    loadInvoices({}, true);
  };

  const openPayModal = (record) => {
    if (record.status === 'Paid') {
      message.info(`Fee receipt ${record.idNo} is already settled.`);
      return;
    }
    setSelectedExpense(record);
    setPaymentMethod('UPI');
    setPaymentModalVisible(true);
  };

  const handleConfirmPayment = async () => {
    if (!selectedExpense) return;
    try {
      setIsProcessing(true);
      const res = await feesApi.pay(selectedExpense.id, {
        paymentMethod,
      });
      const updatedInvoice = res.data?.invoice;
      const receipt = res.data?.receipt;

      setData((prev) =>
        prev.map((item) => (item.id === selectedExpense.id ? updatedInvoice : item))
      );
      setPaymentModalVisible(false);
      message.success(
        `Payment of ${selectedExpense.amount} successful! Receipt: ${receipt?.receiptNumber}`
      );
      if (onPaymentComplete) onPaymentComplete();
    } catch (err) {
      message.error(err.message || 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const columns = [
    {
      title: 'ID No',
      dataIndex: 'idNo',
      key: 'idNo',
      render: (text) => <span style={{ fontWeight: 600, color: '#1E293B' }}>{text}</span>
    },
    {
      title: 'Expense Type',
      dataIndex: 'expenseType',
      key: 'expenseType'
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      sorter: (a, b) => Number(a.totalAmount || 0) - Number(b.totalAmount || 0),
      render: (amount) => <span style={{ fontWeight: 600 }}>{amount}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status, record) => {
        const isPaid = status === 'Paid';
        return (
          <Tag
            color={isPaid ? '#10B981' : '#F43F5E'}
            style={{
              borderRadius: 12,
              padding: '2px 14px',
              fontWeight: 600,
              cursor: isPaid ? 'default' : 'pointer',
              border: 'none',
              color: '#FFFFFF'
            }}
            onClick={() => !isPaid && openPayModal(record)}
          >
            {status}
          </Tag>
        );
      }
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
      render: (email) => <span style={{ color: '#64748B' }}>{email}</span>
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      sorter: (a, b) => (a.dueDate || '').localeCompare(b.dueDate || '')
    }
  ];

  return (
    <Card
      title={<span style={{ fontWeight: 600, fontSize: 16 }}>All Expenses & Fee Ledger</span>}
      extra={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Input
            placeholder="Search ID / type..."
            size="small"
            style={{ width: 140, borderRadius: 20 }}
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            onPressEnter={handleSearch}
          />
          <Input
            placeholder="YYYY-MM-DD"
            size="small"
            style={{ width: 120, borderRadius: 20 }}
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
            onPressEnter={handleSearch}
          />
          <Button
            type="primary"
            size="small"
            style={{
              backgroundColor: '#6366F1',
              borderRadius: 4,
              fontWeight: 600,
              fontSize: 12,
              padding: '0 12px'
            }}
            onClick={handleSearch}
          >
            SEARCH
          </Button>
          <SyncOutlined
            spin={loading}
            style={{ color: '#10B981', fontSize: 13, cursor: 'pointer', marginLeft: 4 }}
            onClick={handleReset}
          />
          <CloseOutlined
            style={{ color: '#F43F5E', fontSize: 13, cursor: 'pointer' }}
            onClick={() => loadInvoices()}
          />
        </div>
      }
      styles={{ body: { padding: '8px 12px' } }}
      style={{
        borderRadius: 10,
        border: '1px solid #E2E8F0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        marginTop: 16
      }}
    >
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 5 }}
        size="middle"
        scroll={{ x: 600 }}
      />

      <Modal
        title="Fee Payment Settlement"
        open={paymentModalVisible}
        onCancel={() => setPaymentModalVisible(false)}
        footer={[
          <Button key="back" onClick={() => setPaymentModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={isProcessing}
            style={{ backgroundColor: '#10B981', borderColor: '#10B981' }}
            onClick={handleConfirmPayment}
          >
            Confirm & Pay {selectedExpense?.amount}
          </Button>
        ]}
      >
        {selectedExpense && (
          <div style={{ padding: '10px 0' }}>
            <p><strong>Invoice ID:</strong> {selectedExpense.idNo}</p>
            <p><strong>Fee Category:</strong> {selectedExpense.expenseType}</p>
            <p><strong>Student:</strong> {selectedExpense.studentName}</p>
            <p>
              <strong>Total Due:</strong>{' '}
              <span style={{ fontSize: 18, color: '#F43F5E', fontWeight: 700 }}>
                {selectedExpense.amount}
              </span>
            </p>
            <div style={{ marginTop: 12 }}>
              <strong>Payment Method:</strong>
              <Select
                value={paymentMethod}
                onChange={setPaymentMethod}
                style={{ width: '100%', marginTop: 6 }}
                options={[
                  { value: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)' },
                  { value: 'CARD', label: 'Debit / Credit Card' },
                  { value: 'BANK_TRANSFER', label: 'Bank Transfer (NEFT/IMPS)' },
                  { value: 'CASH', label: 'Cash at Counter' },
                ]}
              />
            </div>
            <p style={{ color: '#64748B', fontSize: 13, marginTop: 12 }}>
              <CheckCircleOutlined style={{ color: '#10B981', marginRight: 6 }} />
              Settles invoice atomically in PostgreSQL and generates an immutable receipt.
            </p>
          </div>
        )}
      </Modal>
    </Card>
  );
};
