import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PersonalSpaceTab from './PersonalSpaceTab';

describe('PersonalSpaceTab 新增待办事项', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    localStorage.removeItem('userId');
  });

  test('渲染名称、描述输入框与创建按钮', () => {
    render(<PersonalSpaceTab />);
    expect(screen.getByLabelText(/事项名称/).value).toBe('');
    expect(screen.getByLabelText(/描述/).value).toBe('');
    expect(screen.getByRole('button', { name: '创建待办' })).toBeTruthy();
    expect(screen.getByText('新增待办事项')).toBeTruthy();
  });

  test('名称为空提交时展示校验提示且不请求后端', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock;
    render(<PersonalSpaceTab />);

    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() => expect(screen.getByTestId('todo-result')).toBeTruthy());
    expect(screen.getByTestId('todo-result').textContent).toContain('请输入事项名称');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('填写名称与描述后提交成功：展示成功提示与 ID，并清空表单', async () => {
    localStorage.setItem('userId', 'u-100');
    const fetchMock = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            code: 'SUCCESS',
            msg: '创建成功',
            data: { id: 42, name: '写周报', description: '周五前' },
          }),
      })
    );
    global.fetch = fetchMock;
    render(<PersonalSpaceTab />);

    fireEvent.change(screen.getByLabelText(/事项名称/), { target: { value: '写周报' } });
    fireEvent.change(screen.getByLabelText(/描述/), { target: { value: '周五前' } });
    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() =>
      expect(screen.getByTestId('todo-result').textContent).toContain('创建成功')
    );
    expect(screen.getByTestId('todo-result').textContent).toContain('42');
    expect(screen.getByLabelText(/事项名称/).value).toBe('');
    expect(screen.getByLabelText(/描述/).value).toBe('');
    expect(fetchMock.mock.calls[0][1].body).toBe(
      JSON.stringify({ name: '写周报', description: '周五前' })
    );
  });

  test('后端不可用时展示失败提示且保留表单内容', async () => {
    global.fetch = jest.fn(() => Promise.reject(new Error('backend down')));
    render(<PersonalSpaceTab />);

    fireEvent.change(screen.getByLabelText(/事项名称/), { target: { value: '买牛奶' } });
    fireEvent.click(screen.getByRole('button', { name: '创建待办' }));

    await waitFor(() =>
      expect(screen.getByTestId('todo-result').textContent).toContain('请求失败')
    );
    expect(screen.getByLabelText(/事项名称/).value).toBe('买牛奶');
  });
});
