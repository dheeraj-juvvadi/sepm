import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AuditTable from '../components/AuditTable';
import AuditFilters from '../components/AuditFilters';

beforeEach(() => {
  window.sessionStorage.clear();
  vi.clearAllMocks();
});

afterEach(cleanup);

const log = {
  id: 'log-1',
  label: 'Production deployment initiated',
  action: 'deploy.production',
  category: 'deployment',
  severity: 'critical',
  status: 'success',
  userName: 'Shuba',
  userEmail: 'shuba@acme.com',
  resource: 'ecs/api-service-v2.4.1',
  ipAddress: '10.0.0.8',
  createdAt: new Date().toISOString(),
};

describe('Audit controls', () => {
  it('opens event details from keyboard and announces rows', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<AuditTable logs={[log]} loading={false} onSelect={onSelect} page={1} totalPages={2} onPageChange={() => {}} />);

    const row = screen.getByRole('button', { name: /view audit event production deployment initiated/i });
    row.focus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(log);
  });

  it('disables pagination at boundaries', () => {
    render(<AuditTable logs={[log]} loading={false} onSelect={() => {}} page={1} totalPages={3} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: /prev/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled();
  });

  it('exposes audit search to assistive technology', () => {
    render(<AuditFilters filters={{ search: '', category: 'all', severity: 'all', status: 'all' }} onChange={() => {}} categories={['deployment']} />);
    expect(screen.getByLabelText(/search audit actions/i)).toBeInTheDocument();
  });
});
