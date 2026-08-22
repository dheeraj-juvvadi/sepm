# SEPM CloudNexus Control Room

SEPM is a multi-tenant security and operations console demonstration built with React and Vite. The canonical application lives in `client`; duplicate client implementations are no longer part of the source tree.

## Features

- Role-aware IAM, deployments, services, billing, monitoring, audit, security, and settings workflows.
- Accessible dialogs, keyboard controls, visible focus states, mobile layouts, and reduced-motion support.
- Deterministic browser-side demo data for authentication, mutations, optimistic updates, and audit trails.
- A dark editorial control-room interface using Playfair Display, Lora, Sora, and JetBrains Mono.

## Development

```bash
npm install
npm install --prefix client
npm run dev
```

The client starts at [http://localhost:5173](http://localhost:5173).

## Quality

```bash
npm run lint
npm test
npm test -- --coverage
npm run build
```

Coverage-enabled tests validate loading, error, empty, disabled, keyboard, pointer, validation, and permission-boundary behavior.

`JWT_SECRET` is listed for compatibility with the repository's legacy server dependencies. The deployed Vite client is deterministic and requires no runtime secrets.

## Deployment

The repository is configured for Vercel from its root:

1. Install the root and client dependencies.
2. Build `client/dist` through the canonical Vite client.
3. Serve SPA routes through the configured rewrite.
4. Cache hashed assets immutably.
