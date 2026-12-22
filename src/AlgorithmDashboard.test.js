import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import AlgorithmDashboard from './AlgorithmDashboard';

// jsdom 无 canvas，echarts 无法初始化：mock 图表组件
jest.mock('echarts-for-react', () => () => <div data-testid="mock-chart" />);

describe('AlgorithmDashboard 页面导航', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('点击「个人空间」Tab 后展示新增待办事项表单', () => {
    // ReportPanel 挂载即请求，mock fetch 防止真实网络调用
    global.fetch = jest.fn(() =>
      Promise.resolve({ json: () => Promise.resolve({ code: 'SUCCESS', msg: 'ok', data: null }) })
    );
    render(<AlgorithmDashboard />);

    fireEvent.click(screen.getByRole('button', { name: '个人空间' }));

    expect(screen.getByText('新增待办事项')).toBeTruthy();
    expect(screen.getByLabelText(/事项名称/)).toBeTruthy();
    expect(screen.getByRole('button', { name: '创建待办' })).toBeTruthy();
  });
});
