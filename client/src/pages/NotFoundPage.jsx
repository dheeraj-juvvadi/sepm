import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="route-state">
      <p className="route-kicker">404</p>
      <h1>Signal lost</h1>
      <p>This route is outside the control-room grid.</p>
      <Link className="route-action" to="/dashboard">Return to dashboard</Link>
    </main>
  );
}
