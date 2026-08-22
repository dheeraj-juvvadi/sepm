# CloudNexus Control Room

CloudNexus is a multi-tenant operations console for deployment, IAM, cloud-service, billing, security, and audit workflows. The React client uses a dark editorial control-room interface with Playfair Display, Lora, Sora, and JetBrains Mono.

The application is intentionally self-contained for portfolio demonstrations: authentication, tenant data, audit trails, metrics, and mutations run against a deterministic browser-side store. The interaction model, permission boundaries, empty/error/loading states, and optimistic-update behavior mirror a real control-plane client.

## Capabilities

- Role-aware navigation and route guards for administrators, developers, operators, viewers, and auditors.
- Deployment lifecycle controls with history, rollback, restart, stop, retry, and optimistic creation.
- IAM administration with searchable users, role changes, account suspension, invitations, and permission previews.
- Cloud service configuration with autoscaling, storage allocation, runtime, region, environment-variable, and secret validation.
- Billing analytics with budget editing, projected spend, category breakdowns, invoice actions, and payment validation.
- Audit intelligence with filtering, pagination, severity/status summaries, event details, keyboard navigation, and CSV export simulation.
- Security posture and workspace settings views, accessible modal dialogs, visible focus states, mobile layouts, reduced-motion support, and a dedicated 404 screen.

## Local Development

```bash
npm install
npm install --prefix client
npm run dev
```

The development server starts at `http://localhost:5173`.

Use any listed demo identity with the password `Password123!`. The administrator account exposes every workflow; developer, viewer, and other roles demonstrate permission-based UI differences.

## Quality Commands

```bash
npm run lint --prefix client
npm test --prefix client
npm test --prefix client -- --coverage
npm run build --prefix client
```

The test suite covers modal focus trapping, Escape handling, keyboard activation, disabled submission, pending lifecycle actions, invalid budgets, invalid service configuration, pagination edges, empty results, failed loads, and pending authentication.

## Deployment

The repository includes Vercel configuration for the canonical single-page client:

- Build command: `npm run build --prefix client`
- Output directory: `client/dist`
- SPA rewrite to `/index.html`
- Immutable caching for hashed assets

Deploy from the repository root with `vercel` or connect the Git repository in the Vercel dashboard. No server-side environment variables are required for the demo data layer.
