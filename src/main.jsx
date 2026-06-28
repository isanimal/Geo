import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  BatteryFull,
  Boxes,
  ChevronDown,
  CircleUserRound,
  ClipboardList,
  Filter,
  Gauge,
  LocateFixed,
  MapPinned,
  Menu,
  RadioTower,
  Route,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Thermometer,
  Truck,
  Users,
  Warehouse,
  Wifi
} from 'lucide-react';
import './styles.css';

const navGroups = [
  {
    label: 'Shipments',
    items: [
      { label: 'Shipments', icon: Boxes, active: true },
      { label: 'Shipment Types', icon: ClipboardList },
      { label: 'Zones', icon: Route }
    ]
  },
  {
    label: 'Hardware',
    items: [
      { label: 'Sensors', icon: RadioTower },
      { label: 'Gateways', icon: Wifi }
    ]
  },
  {
    label: 'Location Management',
    items: [
      { label: 'Overview', icon: Gauge },
      { label: 'Users', icon: Users }
    ]
  }
];

const mapDots = [
  { x: 13, y: 44, value: '411' },
  { x: 24, y: 72 },
  { x: 31, y: 43, value: '192' },
  { x: 44, y: 76, value: '171' },
  { x: 58, y: 82, value: '199' },
  { x: 68, y: 45, value: '164' },
  { x: 77, y: 18, value: '183' },
  { x: 87, y: 42, value: '75' },
  { x: 38, y: 27 },
  { x: 53, y: 21, value: '61' },
  { x: 26, y: 82 },
  { x: 72, y: 74 },
  { x: 88, y: 81 }
];

function useHashPanel() {
  const [panel, setPanel] = useState(() => decodeURIComponent(window.location.hash.replace(/^#panel=/, '') || 'Overview'));

  useEffect(() => {
    const onHashChange = () => {
      setPanel(decodeURIComponent(window.location.hash.replace(/^#panel=/, '') || 'Overview'));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return panel;
}

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="warehouse-title">Fairfax Warehouse</div>
      {navGroups.map((group) => (
        <div className="nav-group" key={group.label}>
          <div className="nav-label">{group.label}</div>
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <button className={`nav-item ${item.active ? 'active' : ''}`} key={item.label}>
                <Icon size={15} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      ))}
      <button className="collapse-button">Collapse</button>
    </aside>
  );
}

function MetricCard({ title, pairs }) {
  return (
    <section className="metric-card">
      <h3>{title}</h3>
      <div className="metric-pairs">
        {pairs.map((pair) => (
          <div key={pair.label}>
            <span>{pair.label}</span>
            <strong>{pair.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function FleetMap({ shipments, selectedId, onSelect }) {
  return (
    <section className="map-card fleet-map">
      <div className="map-controls">
        <button aria-label="locate"><LocateFixed size={16} /></button>
        <button aria-label="map pin"><MapPinned size={16} /></button>
        <button aria-label="settings"><Settings size={16} /></button>
      </div>
      <div className="map-label west">United States</div>
      <div className="map-label north">ILLINOIS</div>
      <div className="map-label south">ARKANSAS</div>
      {mapDots.map((dot, index) => (
        <button
          className={`map-dot ${dot.value ? 'large' : ''}`}
          key={`${dot.x}-${dot.y}-${index}`}
          style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
          aria-label={`cluster ${dot.value || index}`}
        >
          {dot.value}
        </button>
      ))}
      {shipments.map((shipment) => (
        <button
          className={`shipment-pin ${shipment.id === selectedId ? 'selected' : ''}`}
          key={shipment.id}
          style={{ left: `${shipment.coordinates.x}%`, top: `${shipment.coordinates.y}%` }}
          onClick={() => onSelect(shipment.id)}
          aria-label={shipment.id}
        >
          <Truck size={14} />
        </button>
      ))}
    </section>
  );
}

function DetailMap({ shipment }) {
  const points = shipment?.route || [];
  const path = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <section className="detail-map">
      <div className="map-tools">
        <button><LocateFixed size={15} /></button>
        <button><MapPinned size={15} /></button>
        <button><ShieldCheck size={15} /></button>
      </div>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="route-layer">
        <polyline points={path} fill="none" stroke="#1e2b37" strokeDasharray="2 2" strokeWidth="0.8" />
        {points.map((point, index) => (
          <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r={index === points.length - 1 ? 3.2 : 1.4} fill="#f9fbfd" stroke="#1e2b37" strokeWidth="0.8" />
        ))}
      </svg>
      <div className="detail-place top">West River</div>
      <div className="detail-place mid">Tracys Landing</div>
      <div className="detail-place bottom">Fairview</div>
      {shipment && (
        <div className="moving-marker" style={{ left: `${shipment.coordinates.x}%`, top: `${shipment.coordinates.y}%` }}>
          <Truck size={17} />
        </div>
      )}
      <div className="zoom-tools">
        <button>+</button>
        <button>-</button>
      </div>
    </section>
  );
}

function ShipmentTable({ shipments, selectedId, onSelect }) {
  return (
    <section className="table-card">
      <div className="table-title">All Shipments</div>
      <div className="shipment-table">
        <div className="table-row table-head">
          <span></span>
          <span>Shipment ID</span>
          <span>Shipment Status</span>
          <span>Origin</span>
          <span>Destination</span>
          <span>Shipment Type</span>
        </div>
        {shipments.map((shipment) => (
          <button
            className={`table-row ${shipment.id === selectedId ? 'selected' : ''}`}
            key={shipment.id}
            onClick={() => onSelect(shipment.id)}
          >
            <span className="checkbox"></span>
            <span className="linkish">{shipment.id}</span>
            <span><b className={`status ${shipment.status.toLowerCase().replace(/\s+/g, '-')}`}>{shipment.status}</b></span>
            <span>{shipment.origin}</span>
            <span>{shipment.destination}</span>
            <span>{shipment.type}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function NoteList({ notes }) {
  return (
    <div className="notes-list">
      {notes.length === 0 ? (
        <div className="empty-note">No operator updates.</div>
      ) : (
        notes.map((note, index) => (
          <div className="note" key={`${note.createdAt}-${index}`}>
            <div className="note-meta">
              <strong>{note.author}</strong>
              <span>{note.createdAt}</span>
            </div>
            <div className="note-body" dangerouslySetInnerHTML={{ __html: note.body }} />
          </div>
        ))
      )}
    </div>
  );
}

function DetailPanel({ shipment, onNoteAdded }) {
  const [note, setNote] = useState('');
  const panel = useHashPanel();
  const [busy, setBusy] = useState(false);

  const saveNote = async (event) => {
    event.preventDefault();
    if (!shipment || !note.trim()) return;
    setBusy(true);
    await fetch(`/api/shipments/${encodeURIComponent(shipment.id)}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: 'Kathryn Murphy', body: note })
    });
    setNote('');
    setBusy(false);
    onNoteAdded(shipment.id);
  };

  if (!shipment) {
    return <section className="detail-card loading">Loading shipment detail...</section>;
  }

  return (
    <section className="detail-card">
      <div className="detail-head">
        <div>
          <div className="eyebrow">Map History</div>
          <h2>{shipment.id}</h2>
        </div>
        <button className="period-button">Last 7 Days</button>
      </div>

      <DetailMap shipment={shipment} />

      <div className="summary-card">
        <div className="detail-id">
          <Truck size={18} />
          <strong>{shipment.id}</strong>
        </div>
        <dl>
          <div><dt>Shipment ID</dt><dd>{shipment.id}</dd></div>
          <div><dt>Location</dt><dd>{shipment.location}</dd></div>
          <div><dt>Shipment Type</dt><dd>{shipment.type}</dd></div>
          <div><dt>Temperature</dt><dd>{shipment.temperature}</dd></div>
        </dl>
      </div>

      <div className="info-sections">
        <section>
          <h3>Shipment</h3>
          <div className="kv"><span>Shipment Status</span><strong className={`status ${shipment.status.toLowerCase().replace(/\s+/g, '-')}`}>{shipment.status}</strong></div>
          <div className="kv"><span>Origin</span><strong>{shipment.origin}</strong></div>
          <div className="kv"><span>Destination</span><strong>{shipment.destination}</strong></div>
          <div className="kv"><span>ETA</span><strong>{shipment.eta}</strong></div>
        </section>
        <section>
          <h3>Tracker</h3>
          <div className="kv"><span>Tracker ID</span><strong>{shipment.trackerId}</strong></div>
          <div className="kv"><span>Paired</span><strong>{shipment.pairedAt}</strong></div>
          <div className="kv"><span>Battery</span><strong className="battery"><BatteryFull size={14} /> {shipment.battery}%</strong></div>
        </section>
      </div>

      <div className="panel-message" dangerouslySetInnerHTML={{ __html: panel }} />

      <section className="notes-card">
        <div className="notes-head">
          <h3>Operator Updates</h3>
          <span>{shipment.notes.length} entries</span>
        </div>
        <NoteList notes={shipment.notes} />
        <form className="note-form" onSubmit={saveNote}>
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add location or handling update"
          />
          <button disabled={busy} aria-label="send update">
            <Send size={16} />
          </button>
        </form>
      </section>
    </section>
  );
}

function App() {
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [shipments, setShipments] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadShipments = async (nextQuery = activeQuery) => {
    setLoading(true);
    const response = await fetch(`/api/shipments?q=${encodeURIComponent(nextQuery)}`);
    const payload = await response.json();
    setMetrics(payload.metrics);
    setShipments(payload.shipments);
    setSelectedId((current) => {
      if (payload.shipments.some((shipment) => shipment.id === current)) return current;
      return payload.shipments[0]?.id || '';
    });
    setLoading(false);
  };

  const loadDetail = async (id) => {
    if (!id) return;
    const response = await fetch(`/api/shipments/${encodeURIComponent(id)}`);
    if (response.ok) {
      setDetail(await response.json());
    }
  };

  useEffect(() => {
    loadShipments(initialQuery);
  }, []);

  useEffect(() => {
    loadDetail(selectedId);
  }, [selectedId]);

  const submitSearch = (event) => {
    event.preventDefault();
    const next = query.trim();
    const url = next ? `?q=${encodeURIComponent(next)}` : window.location.pathname;
    window.history.replaceState({}, '', url);
    setActiveQuery(next);
    loadShipments(next);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <strong>GlobalLogistics</strong>
          <Truck size={18} />
        </div>
        <nav className="top-tab">
          <MapPinned size={16} />
          <span>Locations</span>
        </nav>
        <div className="profile">
          <CircleUserRound size={17} />
          <span>Kathryn Murphy</span>
        </div>
      </header>

      <div className="breadcrumb">Locations &gt; Fairfax Warehouse &gt; Shipments</div>

      <main className="workspace">
        <Sidebar />
        <section className="content">
          <div className="content-head">
            <div className="title-row">
              <Boxes size={19} />
              <h1>Shipments</h1>
              <button className="icon-button"><Menu size={17} /></button>
            </div>
            <form className="search-area" onSubmit={submitSearch}>
              <button type="button" className="select-button">Overview <ChevronDown size={14} /></button>
              <label className="search-box">
                <Search size={16} />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
              </label>
              <button className="primary-button">Search</button>
            </form>
          </div>

          <div className="toolbar">
            <button><SlidersHorizontal size={15} /> Sort</button>
            <button><Filter size={15} /> Filter</button>
            {activeQuery && (
              <span className="active-filter">
                Showing results for <span dangerouslySetInnerHTML={{ __html: activeQuery }} />
              </span>
            )}
          </div>

          <div className="dashboard-grid">
            <section className="overview-panel">
              {metrics && (
                <div className="metric-row">
                  <MetricCard title="Shipment Location" pairs={[
                    { label: 'At Origin', value: metrics.atOrigin },
                    { label: 'In Transit', value: metrics.inTransit },
                    { label: 'At Destination', value: metrics.atDestination }
                  ]} />
                  <MetricCard title="Tampering Alerts" pairs={[
                    { label: 'No Tampering Alert', value: metrics.noTampering },
                    { label: 'Tampering Alert', value: metrics.tampering }
                  ]} />
                  <MetricCard title="Shipment Status" pairs={[
                    { label: 'On Time', value: metrics.onTime },
                    { label: 'Delayed', value: metrics.delayed }
                  ]} />
                  <MetricCard title="Temperature Alerts" pairs={[
                    { label: 'No Temperature Alerts', value: metrics.temperatureClear },
                    { label: 'Temperature Alerts', value: metrics.temperatureAlerts }
                  ]} />
                </div>
              )}
              <FleetMap shipments={shipments} selectedId={selectedId} onSelect={setSelectedId} />
              <ShipmentTable shipments={shipments} selectedId={selectedId} onSelect={setSelectedId} />
              {loading && <div className="loading-strip">Loading shipments...</div>}
            </section>

            <DetailPanel shipment={detail?.id === selectedId ? detail : null} onNoteAdded={loadDetail} />
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
