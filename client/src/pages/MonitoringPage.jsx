import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import { generateMetricsSnapshot } from '../data/mockData';
import {
  HiOutlineSignal,
  HiOutlineCpuChip,
  HiOutlineCircleStack,
  HiOutlineGlobeAlt,
  HiOutlineBolt,
  HiOutlineClock,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlinePause,
  HiOutlinePlay,
} from 'react-icons/hi2';
import './MonitoringPage.css';

const HISTORY_LENGTH = 40;

function MiniChart({ data, color, height = 48, fillOpacity = 0.15 }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const w = 200;
  const h = height;

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  }).join(' ');

  const fillPoints = `0,${h} ${points} ${w},${h}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mini-chart" preserveAspectRatio="none">
      <polygon points={fillPoints} fill={color} opacity={fillOpacity} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function formatBytes(bytes) {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(1) + ' GB';
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(1) + ' MB';
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(1) + ' KB';
  return bytes + ' B';
}

function ServiceStatusRow({ service }) {
  return (
    <div className={`service-row status-${service.status}`}>
      <div className="service-name">
        <span className={`service-dot dot-${service.status}`}></span>
        {service.name}
      </div>
      <span className="service-region">{service.region}</span>
      <span className="service-latency">{service.latency}ms</span>
      <span className="service-uptime">{service.uptime}%</span>
      <span className={`service-status-badge svc-${service.status}`}>{service.status}</span>
    </div>
  );
}

export default function MonitoringPage() {
  const { tenant } = useAuth();
  const [paused, setPaused] = useState(false);
  const [snapshot, setSnapshot] = useState(null);
  const [cpuHistory, setCpuHistory] = useState([]);
  const [memHistory, setMemHistory] = useState([]);
  const [netInHistory, setNetInHistory] = useState([]);
  const [netOutHistory, setNetOutHistory] = useState([]);
  const [reqHistory, setReqHistory] = useState([]);
  const [errHistory, setErrHistory] = useState([]);
  const [latencyHistory, setLatencyHistory] = useState([]);
  const intervalRef = useRef(null);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  const tick = useCallback(() => {
    const snap = generateMetricsSnapshot();
    setSnapshot(snap);
    setLastUpdate(new Date());
    setCpuHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.cpu]);
    setMemHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.memory]);
    setNetInHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.networkIn / 1e6]);
    setNetOutHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.networkOut / 1e6]);
    setReqHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.requestsPerSec]);
    setErrHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.errorRate]);
    setLatencyHistory(prev => [...prev.slice(-(HISTORY_LENGTH - 1)), snap.p99Latency]);
  }, []);

  useEffect(() => {
    tick(); // initial
    intervalRef.current = setInterval(() => {
      if (!paused) tick();
    }, 2000);
    return () => clearInterval(intervalRef.current);
  }, [tick, paused]);

  if (!snapshot) return null;

  const cpuColor = snapshot.cpu > 80 ? '#CC0000' : snapshot.cpu > 60 ? '#C89B3C' : '#4A9E6F';
  const memColor = snapshot.memory > 80 ? '#CC0000' : snapshot.memory > 60 ? '#C89B3C' : '#5B8DB8';

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Performance Monitoring</h1>
            <p>Real-time infrastructure metrics for <strong>{tenant?.name}</strong></p>
          </div>
          <div className="header-actions">
            <span className="live-indicator">
              <span className={`live-dot ${paused ? 'paused' : ''}`}></span>
              {paused ? 'Paused' : 'Live'}
            </span>
            <button className="btn-icon" onClick={() => setPaused(!paused)} title={paused ? 'Resume' : 'Pause'}>
              {paused ? <HiOutlinePlay /> : <HiOutlinePause />}
            </button>
            <span className="last-update">Updated {lastUpdate.toLocaleTimeString()}</span>
          </div>
        </header>

        {/* Primary Metrics Grid */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-icon" style={{ background: `${cpuColor}15`, color: cpuColor }}><HiOutlineCpuChip /></div>
              <div className="metric-trend" style={{ color: cpuColor }}>
                {snapshot.cpu > 70 ? <HiOutlineArrowTrendingUp /> : <HiOutlineArrowTrendingDown />}
              </div>
            </div>
            <div className="metric-value" style={{ color: cpuColor }}>{snapshot.cpu.toFixed(1)}%</div>
            <div className="metric-label">CPU Utilization</div>
            <div className="metric-bar">
              <div className="metric-bar-fill" style={{ width: `${snapshot.cpu}%`, background: cpuColor }}></div>
            </div>
            <MiniChart data={cpuHistory} color={cpuColor} />
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-icon" style={{ background: `${memColor}15`, color: memColor }}><HiOutlineCircleStack /></div>
              <div className="metric-trend" style={{ color: memColor }}>
                {snapshot.memory > 70 ? <HiOutlineArrowTrendingUp /> : <HiOutlineArrowTrendingDown />}
              </div>
            </div>
            <div className="metric-value" style={{ color: memColor }}>{snapshot.memory.toFixed(1)}%</div>
            <div className="metric-label">Memory Usage ({formatBytes(snapshot.memoryUsed)} / {formatBytes(snapshot.memoryTotal)})</div>
            <div className="metric-bar">
              <div className="metric-bar-fill" style={{ width: `${snapshot.memory}%`, background: memColor }}></div>
            </div>
            <MiniChart data={memHistory} color={memColor} />
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-icon" style={{ background: 'rgba(155,125,184,0.08)', color: '#9B7DB8' }}><HiOutlineGlobeAlt /></div>
            </div>
            <div className="metric-value" style={{ color: '#9B7DB8' }}>{(snapshot.networkIn / 1e6).toFixed(1)} MB/s</div>
            <div className="metric-label">Network In</div>
            <MiniChart data={netInHistory} color="#9B7DB8" />
            <div className="metric-sub">
              <span>Out: {(snapshot.networkOut / 1e6).toFixed(1)} MB/s</span>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <div className="metric-icon" style={{ background: 'rgba(94,173,164,0.08)', color: '#5EADA4' }}><HiOutlineBolt /></div>
            </div>
            <div className="metric-value" style={{ color: '#5EADA4' }}>{snapshot.requestsPerSec.toLocaleString()}</div>
            <div className="metric-label">Requests/sec</div>
            <MiniChart data={reqHistory} color="#5EADA4" />
            <div className="metric-sub">
              <span>Error rate: <strong style={{ color: snapshot.errorRate > 2 ? '#CC0000' : '#4A9E6F' }}>{snapshot.errorRate.toFixed(2)}%</strong></span>
            </div>
          </div>
        </div>

        {/* Secondary Metrics */}
        <div className="secondary-metrics">
          <div className="sm-card">
            <HiOutlineClock />
            <div>
              <span className="sm-value">{snapshot.p99Latency}ms</span>
              <span className="sm-label">P99 Latency</span>
            </div>
            <MiniChart data={latencyHistory} color="#C89B3C" height={32} />
          </div>
          <div className="sm-card">
            <HiOutlineSignal />
            <div>
              <span className="sm-value">{snapshot.activeConnections.toLocaleString()}</span>
              <span className="sm-label">Active Connections</span>
            </div>
          </div>
          <div className="sm-card">
            <HiOutlineCpuChip />
            <div>
              <span className="sm-value">{snapshot.containers}</span>
              <span className="sm-label">Running Containers</span>
            </div>
          </div>
          <div className="sm-card">
            <HiOutlineCircleStack />
            <div>
              <span className="sm-value">{snapshot.diskUsage.toFixed(1)}%</span>
              <span className="sm-label">Disk Usage</span>
            </div>
          </div>
        </div>

        {/* Service Health */}
        <div className="services-card">
          <div className="services-header">
            <h3>Service Health</h3>
            <span className="services-count">{snapshot.services.filter(s => s.status === 'healthy').length}/{snapshot.services.length} healthy</span>
          </div>
          <div className="services-table-header">
            <span>Service</span>
            <span>Region</span>
            <span>Latency</span>
            <span>Uptime</span>
            <span>Status</span>
          </div>
          {snapshot.services.map(s => <ServiceStatusRow key={s.name} service={s} />)}
        </div>
      </main>
    </div>
  );
}
