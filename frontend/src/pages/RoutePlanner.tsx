import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Polyline, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import 'leaflet/dist/leaflet.css';
import './RoutePlanner.css';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const startIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  className: 'marker-start',
});

interface Waypoint { lat: number; lng: number; }
interface SavedRoute { id: string; name: string; distanceKm: number; createdAt: string; waypoints: Waypoint[]; }
interface TrackedWorkout {
  id: string;
  date: string;
  distanceKm: number;
  durationSecs: number;
  type: string;
  waypoints: Waypoint[];
}

function haversineKm(a: Waypoint, b: Waypoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function totalDistance(wps: Waypoint[]): number {
  let d = 0;
  for (let i = 1; i < wps.length; i++) d += haversineKm(wps[i - 1], wps[i]);
  return d;
}

function buildGpx(name: string, waypoints: Waypoint[]): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  let gpx = `<?xml version="1.0" encoding="UTF-8"?>\n`;
  gpx += `<gpx version="1.1" creator="Vyro" xmlns="http://www.topografix.com/GPX/1/1">\n`;
  gpx += `  <metadata><name>${esc(name)}</name></metadata>\n`;
  gpx += `  <trk>\n    <name>${esc(name)}</name>\n    <trkseg>\n`;
  for (const wp of waypoints) {
    gpx += `      <trkpt lat="${wp.lat.toFixed(6)}" lon="${wp.lng.toFixed(6)}"/>\n`;
  }
  gpx += `    </trkseg>\n  </trk>\n</gpx>\n`;
  return gpx;
}

function downloadGpx(route: SavedRoute) {
  const blob = new Blob([buildGpx(route.name, route.waypoints)], { type: 'application/gpx+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${route.name.replace(/[^a-z0-9_\-. ]/gi, '_')}.gpx`;
  a.click();
  URL.revokeObjectURL(url);
}

function MapClickHandler({ onMapClick }: { onMapClick: (latlng: L.LatLng) => void }) {
  useMapEvents({ click: (e) => onMapClick(e.latlng) });
  return null;
}

export default function RoutePlanner() {
  const { user } = useAuth();
  const [waypoints, setWaypoints] = useState<Waypoint[]>([]);
  const [routeName, setRouteName] = useState('My Route');
  const [savedRoutes, setSavedRoutes] = useState<SavedRoute[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loadedRoute, setLoadedRoute] = useState<string | null>(null);
  const [tab, setTab] = useState<'plan' | 'runs'>('plan');
  const [trackedWorkouts, setTrackedWorkouts] = useState<TrackedWorkout[]>([]);
  const [selectedRun, setSelectedRun] = useState<TrackedWorkout | null>(null);

  useEffect(() => { if (user) { fetchRoutes(); fetchTrackedWorkouts(); } }, [user]);

  const fetchRoutes = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'users', user.id, 'plannedroute'),
        orderBy('createdAt', 'desc'),
      );
      const snap = await getDocs(q);
      const routes: SavedRoute[] = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(data.createdAt);
        return {
          id: d.id,
          name: data.name ?? 'My Route',
          distanceKm: data.distanceKm ?? 0,
          createdAt: ts.toISOString(),
          waypoints: data.waypoints ?? [],
        };
      });
      setSavedRoutes(routes);
    } catch {}
  };

  const fetchTrackedWorkouts = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'users', user.id, 'saved_routes'),
        orderBy('startTime', 'desc'),
      );
      const snap = await getDocs(q);
      const workouts: TrackedWorkout[] = snap.docs.map((d) => {
        const data = d.data();
        const ts = data.startTime instanceof Timestamp ? data.startTime.toDate() : new Date(data.startTime ?? data.date ?? Date.now());
        // coordinates may be GeoPoints, {latitude,longitude} maps, or {lat,lng} maps
        const rawCoords: any[] = data.route ?? data.coordinates ?? data.waypoints ?? [];
        const waypoints: Waypoint[] = rawCoords.map((c: any) => ({
          lat: c.latitude ?? c.lat ?? 0,
          lng: c.longitude ?? c.lng ?? 0,
        }));
        const rawDist = data.distance ?? data.distanceKm ?? 0;
        // convert metres → km if value looks like metres (> 500)
        const distanceKm = rawDist > 500 ? rawDist / 1000 : rawDist;
        const durationSecs = data.duration ?? data.durationSeconds ?? data.durationSecs ?? 0;
        return {
          id: d.id,
          date: ts.toISOString(),
          distanceKm: Math.round(distanceKm * 100) / 100,
          durationSecs,
          type: data.type ?? data.activityType ?? 'Run',
          waypoints,
        };
      });
      setTrackedWorkouts(workouts);
    } catch {}
  };

  const handleMapClick = useCallback((latlng: L.LatLng) => {
    setWaypoints((prev) => [...prev, { lat: latlng.lat, lng: latlng.lng }]);
    setLoadedRoute(null);
  }, []);

  const undoLast = () => setWaypoints((prev) => prev.slice(0, -1));
  const clearRoute = () => { setWaypoints([]); setLoadedRoute(null); };

  const saveRoute = async () => {
    if (!user) return;
    if (waypoints.length < 2) {
      setMessage({ type: 'error', text: 'Add at least 2 points before saving.' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await addDoc(collection(db, 'users', user.id, 'plannedroute'), {
        name: routeName.trim() || 'My Route',
        waypoints,
        distanceKm: Math.round(totalDistance(waypoints) * 100) / 100,
        createdAt: new Date(),
      });
      setMessage({ type: 'success', text: 'Route saved!' });
      fetchRoutes();
    } catch {
      setMessage({ type: 'error', text: 'Failed to save route.' });
    } finally {
      setSaving(false);
    }
  };

  const loadRoute = (route: SavedRoute) => {
    setWaypoints(route.waypoints);
    setRouteName(route.name);
    setLoadedRoute(route.id);
  };

  const deleteRoute = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.id, 'plannedroute', id));
      setSavedRoutes((prev) => prev.filter((r) => r.id !== id));
      if (loadedRoute === id) clearRoute();
    } catch {}
  };

  const distKm = totalDistance(waypoints);

  const fmtDuration = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = Math.floor(secs % 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
  };

  return (
    <div className="route-planner">
      <div className="route-coming-soon-banner">
        <span className="route-coming-soon-badge">Coming soon</span>
        <p>Routes is still in development — full integration with the Vyro app is on the way.</p>
      </div>
      <div className="route-planner-header">
        <h1>Routes</h1>
        <div className="route-tabs">
          <button className={`route-tab${tab === 'plan' ? ' route-tab--active' : ''}`} onClick={() => setTab('plan')}>Plan a route</button>
          <button className={`route-tab${tab === 'runs' ? ' route-tab--active' : ''}`} onClick={() => setTab('runs')}>My runs</button>
        </div>
      </div>

      {tab === 'runs' && (
        <div className="route-runs-layout">
          <div className="route-runs-list">
            {!user && <p className="route-runs-empty">Log in to see your runs.</p>}
            {user && trackedWorkouts.length === 0 && <p className="route-runs-empty">No runs recorded yet. Start a run in the Vyro app!</p>}
            {trackedWorkouts.map((run) => (
              <div
                key={run.id}
                className={`route-run-card${selectedRun?.id === run.id ? ' route-run-card--active' : ''}`}
                onClick={() => setSelectedRun(run)}
              >
                <div className="route-run-info">
                  <span className="route-run-type">{run.type}</span>
                  <span className="route-run-date">{new Date(run.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
                <div className="route-run-stats">
                  <span>{run.distanceKm.toFixed(2)} km</span>
                  {run.durationSecs > 0 && <span>{fmtDuration(run.durationSecs)}</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="route-map-wrap">
            <MapContainer center={selectedRun?.waypoints[0] ? [selectedRun.waypoints[0].lat, selectedRun.waypoints[0].lng] : [59.9139, 10.7522]} zoom={14} className="route-map" key={selectedRun?.id ?? 'empty'}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {selectedRun && selectedRun.waypoints.length > 1 && (
                <Polyline
                  positions={selectedRun.waypoints.map((w) => [w.lat, w.lng])}
                  pathOptions={{ color: '#4ade80', weight: 4, opacity: 0.9 }}
                />
              )}
              {selectedRun && selectedRun.waypoints[0] && (
                <Marker position={[selectedRun.waypoints[0].lat, selectedRun.waypoints[0].lng]} icon={startIcon} />
              )}
            </MapContainer>
            {!selectedRun && (
              <div className="route-runs-map-placeholder">Select a run to view its route</div>
            )}
          </div>
        </div>
      )}

      {tab === 'plan' && <div className="route-planner-layout">
        <div className="route-map-wrap">
          <MapContainer center={[59.9139, 10.7522]} zoom={13} className="route-map">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickHandler onMapClick={handleMapClick} />
            {waypoints.length > 1 && (
              <Polyline
                positions={waypoints.map((w) => [w.lat, w.lng])}
                pathOptions={{ color: '#a78bfa', weight: 4, opacity: 0.9 }}
              />
            )}
            {waypoints.map((wp, i) => (
              <Marker
                key={i}
                position={[wp.lat, wp.lng]}
                icon={i === 0 ? startIcon : new L.Icon.Default()}
              />
            ))}
          </MapContainer>
          {waypoints.length > 1 && (
            <div className="route-distance-pill">{distKm.toFixed(2)} km</div>
          )}
        </div>

        <div className="route-sidebar">
          <div className="route-controls-card">
            <h2>Current route</h2>
            <div className="route-name-row">
              <label htmlFor="routeName">Name</label>
              <input
                id="routeName"
                type="text"
                value={routeName}
                maxLength={100}
                onChange={(e) => setRouteName(e.target.value)}
                placeholder="My Route"
              />
            </div>
            <div className="route-stats">
              <div className="route-stat">
                <span className="route-stat-label">Waypoints</span>
                <span className="route-stat-value">{waypoints.length}</span>
              </div>
              <div className="route-stat">
                <span className="route-stat-label">Distance</span>
                <span className="route-stat-value">{distKm.toFixed(2)} km</span>
              </div>
            </div>

            {message && (
              <div className={`route-message route-message--${message.type}`}>{message.text}</div>
            )}

            {!user && waypoints.length >= 2 && (
              <div className="route-guest-banner">
                <span>Sign in to save this route and export it as GPX.</span>
                <Link to="/login" className="route-guest-login">Log in</Link>
              </div>
            )}

            <div className="route-action-row">
              {user ? (
                <button
                  className="route-btn route-btn--primary"
                  onClick={saveRoute}
                  disabled={saving || waypoints.length < 2}
                >
                  {saving ? 'Saving…' : 'Save route'}
                </button>
              ) : (
                <Link to="/login" className="route-btn route-btn--primary route-btn--login-cta">
                  Log in to save
                </Link>
              )}
              <button className="route-btn route-btn--ghost" onClick={undoLast} disabled={waypoints.length === 0}>Undo</button>
              <button className="route-btn route-btn--ghost" onClick={clearRoute} disabled={waypoints.length === 0}>Clear</button>
            </div>

            <p className="route-hint">Click anywhere on the map to add a point. Undo removes the last point.</p>
          </div>

          {savedRoutes.length > 0 && (
            <div className="route-saved-card">
              <h2>Saved routes</h2>
              <ul className="route-saved-list">
                {savedRoutes.map((r) => (
                  <li key={r.id} className={`route-saved-item${loadedRoute === r.id ? ' route-saved-item--active' : ''}`}>
                    <div className="route-saved-info">
                      <span className="route-saved-name">{r.name}</span>
                      <span className="route-saved-meta">{r.distanceKm.toFixed(2)} km &middot; {r.waypoints.length} pts</span>
                    </div>
                    <div className="route-saved-actions">
                      <button className="route-icon-btn" title="Load" onClick={() => loadRoute(r)}>↩</button>
                      <button className="route-icon-btn route-icon-btn--export" title="Export GPX" onClick={() => downloadGpx(r)}>↓ GPX</button>
                      <button className="route-icon-btn route-icon-btn--delete" title="Delete" onClick={() => deleteRoute(r.id)}>✕</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>}
    </div>
  );
}
