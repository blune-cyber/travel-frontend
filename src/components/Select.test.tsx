import { render, screen, waitFor, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, it, expect, vi } from 'vitest';
import { Select } from './Select';

afterEach(cleanup);
function setup() {
  const change = vi.fn();
  render(
    <Select
      label="Duration"
      value=""
      options={[
        { value: '', label: 'Any length' },
        { value: 'short', label: 'Weekend' },
      ]}
      onChange={change}
    />,
  );
  return { user: userEvent.setup(), change, trigger: screen.getByRole('button') };
}
it('selects by keyboard and restores focus', async () => {
  const { user, change, trigger } = setup();
  await user.tab();
  await user.keyboard('{ArrowDown}');
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Any length' })),
  );
  await user.keyboard('{End}{Enter}');
  expect(change).toHaveBeenCalledWith('short');
  expect(document.activeElement).toBe(trigger);
  expect(trigger.getAttribute('aria-expanded')).toBe('false');
});
it('cancels a selection with Escape', async () => {
  const { user, change, trigger } = setup();
  await user.click(trigger);
  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole('option', { name: 'Any length' })),
  );
  await user.keyboard('{ArrowUp}{Escape}');
  expect(change).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(trigger);
});
