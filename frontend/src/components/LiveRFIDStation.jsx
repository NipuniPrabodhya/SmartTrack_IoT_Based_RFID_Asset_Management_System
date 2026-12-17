import {
  Radio,
  ScanLine,
  User,
  UserCheck,
  Package,
  PackageCheck,
  CheckCircle,
  AlertCircle,
  Clock,
  WifiOff
} from 'lucide-react';
import { useState, useEffect } from 'react';
import api, { errorMessage } from '../services/api';
import { socket } from '../services/socket';

export default function LiveRFIDStation() {
  const [sessions, setSessions] = useState({});
  const [connected, setConnected] = useState(socket.connected);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    function updateStatus(status) {
      if (!active || !status?.deviceId) return;

      setSessions(previous => {
        const existing = previous[status.deviceId];

        if (
          existing &&
          new Date(existing.updatedAt) >
            new Date(status.updatedAt)
        ) {
          return previous;
        }

        return {
          ...previous,
          [status.deviceId]: status
        };
      });
    }

    async function loadStatus() {
      try {
        const response = await api.get('/devices/scan-status');

        if (!active) return;

        response.data.data.forEach(updateStatus);
        setError('');
      } catch (err) {
        if (active) {
          setError(errorMessage(err));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    function handleConnect() {
      setConnected(true);
      loadStatus();
    }

    function handleDisconnect() {
      setConnected(false);
    }

    socket.on('rfid:status', updateStatus);
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    loadStatus();

    return () => {
      active = false;

      socket.off('rfid:status', updateStatus);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  return (
    <section className="panel">
      <h2>Live RFID Station</h2>

      <p>
        Live connection: {connected ? 'Connected' : 'Disconnected'}
      </p>

      {loading && <p>Loading RFID status...</p>}

      {error && (
        <div className="notice error">{error}</div>
      )}

      <pre>
        {JSON.stringify(sessions, null, 2)}
      </pre>
    </section>
  );
}