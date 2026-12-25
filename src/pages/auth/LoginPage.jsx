import React, { useState } from 'react';
import { Card, Form, Input, Button, Divider, Tag, message, Alert } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth, DEMO_ACCOUNTS } from '../../context/AuthContext';

export const LoginPage = () => {
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (backendRole) => {
    if (backendRole === 'ADMIN') navigate('/admin', { replace: true });
    else if (backendRole === 'TEACHER') navigate('/teacher', { replace: true });
    else navigate('/parent', { replace: true });
  };

  const handleFinish = async (values) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const user = await login(values.identifier, values.password);
      message.success(`Welcome back, ${user.name}!`);
      redirectByRole(user.backendRole);
    } catch (err) {
      setErrorMsg(err.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (key) => {
    setErrorMsg(null);
    setDemoLoading(key);
    try {
      const user = await loginAsDemo(key);
      message.success(`Signed in as ${user.name} (${user.roleLabel})`);
      redirectByRole(user.backendRole);
    } catch (err) {
      setErrorMsg(err.message || 'Could not reach backend API. Make sure backend is running on port 5000.');
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #0F172A 100%)',
        padding: 20,
      }}
    >
      <Card
        style={{
          width: '100%',
          maxWidth: 460,
          borderRadius: 14,
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
        }}
        styles={{ body: { padding: '32px 28px' } }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 38, marginBottom: 6 }}>🎓</div>
          <h2 style={{ margin: 0, color: '#0F172A', fontWeight: 700, fontSize: 22 }}>
            Akkhor <span style={{ color: '#6366F1' }}>School ERP</span>
          </h2>
          <p style={{ color: '#64748B', fontSize: 13, marginTop: 4 }}>
            Sign in with your institutional email or ID
          </p>
        </div>

        {errorMsg && (
          <Alert
            message={errorMsg}
            type="error"
            showIcon
            style={{ marginBottom: 16, borderRadius: 8 }}
          />
        )}

        <Form layout="vertical" onFinish={handleFinish} size="large">
          <Form.Item
            name="identifier"
            label="Email or Institutional ID"
            rules={[{ required: true, message: 'Please enter your email or ID' }]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#94A3B8' }} />}
              placeholder="e.g. admin@akkhor.edu.in or ADM001"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#94A3B8' }} />}
              placeholder="Enter password"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={submitting}
            icon={<LoginOutlined />}
            style={{
              backgroundColor: '#6366F1',
              borderColor: '#6366F1',
              height: 44,
              fontWeight: 600,
              borderRadius: 8,
            }}
          >
            Sign In
          </Button>
        </Form>

        <Divider style={{ fontSize: 12, color: '#94A3B8', margin: '22px 0 14px' }}>
          Quick Demo Sign-In (Live PostgreSQL)
        </Divider>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {Object.entries(DEMO_ACCOUNTS).map(([key, acc]) => (
            <Button
              key={key}
              loading={demoLoading === key}
              onClick={() => handleDemoLogin(key)}
              style={{
                height: 'auto',
                padding: '8px 10px',
                textAlign: 'left',
                borderRadius: 8,
                borderColor: '#E2E8F0',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: 12, color: '#1E293B' }}>{acc.label}</span>
                <Tag color={acc.color} style={{ margin: 0, fontSize: 10, padding: '0 4px' }}>
                  {acc.id}
                </Tag>
              </div>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 2 }}>{acc.name}</div>
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
};
