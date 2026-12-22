import React, { useState } from 'react';
import { createTodo } from '../api/todoApi';

const formLabelStyle = {
  display: 'block',
  marginBottom: 4,
  fontSize: 14,
  color: '#333',
};

const nameInputStyle = {
  padding: '8px 12px',
  border: '1px solid #d9d9d9',
  borderRadius: 4,
  fontSize: 14,
  width: 320,
  marginBottom: 12,
  boxSizing: 'border-box',
};

const descTextareaStyle = {
  padding: '8px 12px',
  border: '1px solid #d9d9d9',
  borderRadius: 4,
  fontSize: 14,
  width: '100%',
  maxWidth: 480,
  height: 96,
  marginBottom: 12,
  boxSizing: 'border-box',
  display: 'block',
};

const submitBtnStyle = {
  padding: '8px 20px',
  border: 'none',
  borderRadius: 4,
  background: '#1890ff',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 14,
};

const feedbackStyle = {
  marginTop: 16,
  padding: 12,
  borderRadius: 4,
  fontSize: 13,
};

/** 个人空间：新增待办事项（最小闭环：仅创建） */
export default function PersonalSpaceTab() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const res = await createTodo({ name, description });
    setResult(res);
    if (res.code === 'SUCCESS') {
      setName('');
      setDescription('');
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🧡 个人空间</h2>
      <h3>新增待办事项</h3>
      <form onSubmit={handleSubmit} style={{ maxWidth: 480 }}>
        <label htmlFor="todo-name" style={formLabelStyle}>事项名称（必填）</label>
        <input
          id="todo-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="例如：整理本月报销"
          style={nameInputStyle}
        />
        <label htmlFor="todo-description" style={formLabelStyle}>描述（选填）</label>
        <textarea
          id="todo-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="补充说明、截止时间等"
          style={descTextareaStyle}
        />
        <button type="submit" disabled={loading} style={submitBtnStyle}>
          {loading ? '提交中...' : '创建待办'}
        </button>
      </form>
      {result && (
        <div
          data-testid="todo-result"
          style={{
            ...feedbackStyle,
            background: result.code === 'SUCCESS' ? '#f6ffed' : '#fff2f0',
            color: result.code === 'SUCCESS' ? '#389e0d' : '#cf1322',
          }}
        >
          {result.code === 'SUCCESS' ? '✅ ' : '❌ '}
          {result.msg}
          {result.data && result.data.id != null ? `（ID: ${result.data.id}）` : ''}
        </div>
      )}
    </div>
  );
}
