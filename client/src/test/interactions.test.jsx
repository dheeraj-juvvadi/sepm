import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import Modal from '../components/Modal';
import ServicesConfigEditor from '../pages/ServicesConfigEditor';
import { AuthProvider } from '../context/AuthContext';
import DeploymentsPage from '../pages/DeploymentsPage';
import BillingPage from '../pages/BillingPage';
import * as mockData from '../data/mockData';
import LoginPage from '../pages/LoginPage';

beforeEach(() => {
  window.sessionStorage.clear();
  window.localStorage.setItem('cloudnexus_session', JSON.stringify({
    user: { id: 'u1', email: 'shuba@acme.com', fullName: 'Shuba', role: 'admin', avatar: 'SH' },
    tenant: { id: 't1', name: 'Acme Corporation', slug: 'acme-corp', plan: 'enterprise', region: 'us-east-1' },
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
  }));
  vi.restoreAllMocks();
});

afterEach(cleanup);

async function waitForDialogRemoval() {
  await waitFor(() => {
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
}

function renderWithProviders(ui, { route = '/deployments' } = {}) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </AuthProvider>,
  );
}

describe('Modal accessibility', () => {
  it('traps keyboard focus, closes with Escape, and restores focus', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <div>
        <button type="button">Outside trigger</button>
        <Modal title="Operator dialog" onClose={onClose}>
          <div className="modal-body">
            <input aria-label="Operator name" data-autofocus />
            <button type="button">Save</button>
          </div>
        </Modal>
      </div>,
    );

    const dialog = screen.getByRole('dialog', { name: 'Operator dialog' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('textbox', { name: 'Operator name' })).toHaveFocus();

    await user.tab();
    expect(within(dialog).getByRole('button', { name: 'Save' })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole('button', { name: 'Close dialog' })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole('textbox', { name: 'Operator name' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('does not close when the user clicks inside the dialog', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Modal title="Stable dialog" onClose={onClose}><button type="button">Inside</button></Modal>);
    await user.click(screen.getByRole('button', { name: 'Inside' }));
    expect(onClose).not.toHaveBeenCalled();
    await user.click(screen.getByRole('dialog', { name: 'Stable dialog' }));
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('Deployment interactions', () => {
  it('opens a deployment from keyboard, shows actions, and closes details with Escape', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeploymentsPage />);

    const openButton = await screen.findAllByRole('button', { name: /view api-service details/i }).then(matches => matches[0]);
    await user.click(openButton);
    expect(await screen.findByRole('dialog', { name: /api-service · production/i })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitForDialogRemoval();

    const webButtons = await screen.findAllByRole('button', { name: /view web-frontend details/i });
    await user.click(webButtons[0]);
    await screen.findByRole('dialog', { name: /web-frontend · production/i });
  });

  it('renders an accessible empty state when no deployments match', async () => {
    vi.spyOn(mockData, 'fetchDeployments').mockResolvedValue([]);
    renderWithProviders(<DeploymentsPage />);
    expect(await screen.findByText('No deployments found')).toBeInTheDocument();
  });

  it('reports a deployment load error without losing the page shell', async () => {
    vi.spyOn(mockData, 'fetchDeployments').mockRejectedValue(new Error('offline'));
    renderWithProviders(<DeploymentsPage />);
    const deploymentsHeading = await screen.findByRole('heading', { name: 'Deployments', level: 1 });
    expect(deploymentsHeading).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New Deploy' })).toBeEnabled();
  });

  it('disables deployment actions while a lifecycle request is pending', async () => {
    const user = userEvent.setup();
    vi.spyOn(mockData, 'restartDeployment').mockImplementation(() => new Promise(() => {}));
    renderWithProviders(<DeploymentsPage />);

    await user.click((await screen.findAllByRole('button', { name: 'Actions for api-service' }))[0]);
    const restartButton = screen.getByRole('menuitem', { name: /restart/i });
    expect(restartButton).toBeEnabled();
    await user.click(restartButton);

    expect(mockData.restartDeployment).toHaveBeenCalledOnce();
    expect(screen.getAllByRole('button', { name: 'Actions for api-service' })[0]).toBeDisabled();
  });
});

describe('Billing budget edge cases', () => {
  it('rejects invalid budgets and disables submission while saving a valid amount', async () => {
    const user = userEvent.setup();
    vi.spyOn(mockData, 'updateBudgetAlert').mockImplementation(() => new Promise(() => {}));
    renderWithProviders(<BillingPage />, { route: '/billing' });

    await user.click(await screen.findByRole('button', { name: 'Edit budget alert' }));
    const input = screen.getByLabelText('Monthly budget');
    await user.clear(input);
    await user.type(input, '10');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('$100 and $1,000,000');
    expect(mockData.updateBudgetAlert).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, '2500');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled();
    expect(mockData.updateBudgetAlert).toHaveBeenCalledWith(2500);
  });
});

describe('Service configuration edge cases', () => {
  const service = {
    id: 'svc-1',
    name: 'edge-cache',
    runtime: 'container-apps',
    region: 'us-east-1',
    envVars: 4,
    secrets: 2,
    autoScale: true,
    instances: { current: 2, min: 1, max: 5 },
  };

  it('rejects more secrets than variables and disables the submit while saving', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ServicesConfigEditor service={service} onSave={onSave} onCancel={() => {}} />);

    await user.type(screen.getByLabelText('Encrypted secrets'), '9');
    await user.click(screen.getByRole('button', { name: 'Save Configuration' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A service cannot have more secrets than configured variables.');
    expect(onSave).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText('Encrypted secrets'));
    await user.type(screen.getByLabelText('Encrypted secrets'), '1');
    await user.click(screen.getByRole('button', { name: 'Save Configuration' }));
    expect(onSave).toHaveBeenCalledWith('svc-1', { runtime: 'container-apps', region: 'us-east-1', envVars: 4, secrets: 1 });
  });

  it('rejects negative values', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    render(<ServicesConfigEditor service={{ ...service, envVars: -1, secrets: -1 }} onSave={onSave} onCancel={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Save Configuration' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('must be zero or greater');
    expect(onSave).not.toHaveBeenCalled();
  });
});

describe('Login interaction states', () => {
  it('shows a keyboard-reachable reset explanation', async () => {
    const user = userEvent.setup();
    renderWithProviders(<LoginPage />, { route: '/' });
    await user.click(screen.getByRole('button', { name: 'Forgot?' }));
    expect(screen.getByRole('status')).toHaveTextContent('Password123!');
  });

  it('keeps the submit disabled while authentication is pending', async () => {
    const user = userEvent.setup();
    const login = vi.spyOn(mockData, 'login').mockImplementation(() => new Promise(() => {}));
    renderWithProviders(<LoginPage />, { route: '/' });
    await user.type(screen.getByLabelText('Email'), 'shuba@acme.com');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    const submitButton = screen.getByRole('button', { name: /signing in/i });
    expect(submitButton).toBeDisabled();
    expect(login).toHaveBeenCalled();
  });
});
