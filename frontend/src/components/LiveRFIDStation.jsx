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

const SUCCESS_DISPLAY_MS = 5000;

export default function LiveRFIDStation() {
  const [sessions, setSessions] = useState({});
  const [connected, setConnected] = useState(socket.connected);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
const [deviceError, setDeviceError] = useState('');
const [currentTime, setCurrentTime] = useState(Date.now());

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

  useEffect(() => {
  let active = true;

  async function loadDevices() {
    try {
      const response = await api.get('/devices');

      if (active) {
        setDevices(response.data.data);
        setDeviceError('');
      }
    } catch (err) {
      if (active) {
        setDeviceError(errorMessage(err));
      }
    }
  }

  loadDevices();

  socket.on('device:update', loadDevices);
  socket.on('connect', loadDevices);

  const timer = setInterval(loadDevices, 5000);

  return () => {
    active = false;
    clearInterval(timer);

    socket.off('device:update', loadDevices);
    socket.off('connect', loadDevices);
  };
}, []);

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentTime(Date.now());
  }, 250);

  return () => clearInterval(timer);
}, []);

function getDisplaySession(session) {
  if (!session) return session;

  const successful =
    session.stage === 'borrow_success' ||
    session.stage === 'return_success';

  const completedAt = new Date(session.updatedAt).getTime();

  if (successful && Number.isFinite(completedAt) &&
      currentTime - completedAt >= SUCCESS_DISPLAY_MS) {
    return {
      ...session,
      stage: 'idle',
      employee: null,
      asset: null,
      result: null,
      expiresAt: null,
      message: 'Waiting for employee tag'
    };
  }

  return session;
}

function getRemainingSeconds(session) {
  if (
    session?.stage !== 'waiting_asset' ||
    !session.expiresAt
  ) {
    return 0;
  }

  return Math.max(
    0,
    Math.ceil((session.expiresAt - currentTime) / 1000)
  );
}

function getDeviceStatus(deviceId) {
  if (deviceError) return 'unknown';

  const device = devices.find(
    item => item.deviceId === deviceId
  );

  if (!device) return 'unknown';

  if (!device.enabled || !device.lastSeen) {
    return 'offline';
  }

  const elapsed =
    currentTime - new Date(device.lastSeen).getTime();

  return elapsed < 60000 ? 'online' : 'offline';
}

function getStageConfig(session) {
  const stage = session?.stage || 'idle';

  if (
    stage === 'waiting_asset' &&
    getRemainingSeconds(session) === 0
  ) {
    return {
      title: 'Scan session expired',
      message: 'Please scan your employee card again.',
      icon: Clock,
      tone: 'warning'
    };
  }

  switch (stage) {
    case 'waiting_asset':
      return {
        title: 'Waiting for asset tag',
        message: 'Employee identified. Please scan the asset.',
        icon: ScanLine,
        tone: 'info'
      };

    case 'processing':
      return {
        title: 'Processing transaction',
        message: 'Validating and updating asset records...',
        icon: PackageCheck,
        tone: 'info'
      };

    case 'borrow_success':
      return {
        title: 'Asset borrowed successfully',
        message: 'Transaction recorded. Ready for the next employee. Screen resets after 5 seconds.',
        icon: CheckCircle,
        tone: 'success'
      };

    case 'return_success':
      return {
        title: 'Asset returned successfully',
        message: 'Transaction recorded. Ready for the next employee. Screen resets after 5 seconds.',
        icon: CheckCircle,
        tone: 'success'
      };

    case 'timeout':
      return {
        title: 'Scan session expired',
        message: 'Please scan your employee card again.',
        icon: Clock,
        tone: 'warning'
      };

    case 'error':
      return {
        title: 'Scanning error',
        message: session?.message || 'Please try again.',
        icon: AlertCircle,
        tone: 'danger'
      };

    default:
      return {
        title: 'Waiting for employee tag',
        message: 'Scan your employee RFID card to begin.',
        icon: ScanLine,
        tone: 'info'
      };
  }
}

   const deviceIds = [
    ...new Set([
      ...devices.map(device => device.deviceId),
      ...Object.keys(sessions)
    ])
  ];

  const onlineCount = deviceIds.filter(
  id => getDeviceStatus(id) === 'online'
).length;

const offlineCount = deviceIds.filter(
  id => getDeviceStatus(id) === 'offline'
).length;

const unknownCount = deviceIds.length -
  onlineCount - offlineCount;

const activeDeviceId =
  deviceIds.includes(selectedDeviceId)
    ? selectedDeviceId
    : deviceIds.find(
        id => getDeviceStatus(id) === 'online'
      ) || deviceIds[0] || '';

  return (
    <section className="panel live-rfid">

      <div className="rfid-section-heading">
        <h2>
          <Radio size={22} />
          Live RFID Station
        </h2>

        <span className={`status ${connected ? 'online' : 'offline'}`}>
          {connected ? 'Server connected' : 'Server disconnected'}
        </span>
      </div>

      {loading && <p>Loading RFID status...</p>}

      {error && (
        <div className="notice error">{error}</div>
      )}

      {deviceError && (
        <div className="notice error">{deviceError}</div>
      )}

      {!loading && deviceIds.length === 0 && (
        <p className="empty">No RFID stations registered.</p>
      )}
{deviceIds.length > 0 && (
  <>
    <div className="rfid-device-summary">

      <div className="rfid-summary-card">
        <span>Registered devices</span>
        <strong>{devices.length}</strong>
      </div>

      <div className="rfid-summary-card online">
        <span>Online devices</span>
        <strong>{onlineCount}</strong>
      </div>

      <div className="rfid-summary-card offline">
        <span>Offline devices</span>
        <strong>{offlineCount}</strong>
      </div>

    </div>

    {unknownCount > 0 && (
      <p className="hint">
        Status unavailable for {unknownCount} device(s).
      </p>
    )}

    <div className="rfid-device-selector">
      <label>
        Select RFID reader

        <select
          value={activeDeviceId}
          onChange={e =>
            setSelectedDeviceId(e.target.value)
          }
        >
          {deviceIds.map(id => {
            const device = devices.find(
              item => item.deviceId === id
            );

            return (
              <option key={id} value={id}>
                {id} - {
                  device?.name ||
                  sessions[id]?.deviceName ||
                  'RFID Reader'
                } ({getDeviceStatus(id)})
              </option>
            );
          })}
        </select>
      </label>
    </div>
  </>
)}
      {deviceIds
  .filter(deviceId => deviceId === activeDeviceId)
  .map(deviceId => {
        const session = getDisplaySession(sessions[deviceId]);

        const device = devices.find(
          item => item.deviceId === deviceId
        );

        const deviceStatus = getDeviceStatus(deviceId);
        const remaining = getRemainingSeconds(session);
        const config = getStageConfig(session);

        const StageIcon = config.icon;

        const expired =
          session?.stage === 'timeout' ||
          (
            session?.stage === 'waiting_asset' &&
            remaining === 0
          );

        const employee = expired ? null : session?.employee;
        const asset = expired ? null : session?.asset;
        const result = session?.result;

        const waitingForAsset =
          session?.stage === 'waiting_asset' &&
          remaining > 0;

        return (
          <div className="rfid-device" key={deviceId}>

            {/* Device information */}

            <div className="rfid-device-header">
              <div className="rfid-device-info">
                <Radio size={28} />

                <div>
                  <h3>
                    {device?.name ||
                      session?.deviceName ||
                      deviceId}
                  </h3>

                  <p>
                    {deviceId} · {
                      device?.location ||
                      session?.location ||
                      'Unknown location'
                    }
                  </p>
                </div>
              </div>

              <span className={`status ${deviceStatus}`}>
                {deviceStatus}
              </span>
            </div>

            {/* Current scanning stage */}

            {!connected || deviceStatus !== 'online' ? (
              <div className="rfid-stage warning">
                <WifiOff size={42} />

                <h2>
                  {!connected
                    ? 'Server connection unavailable'
                    : deviceStatus === 'offline'
                      ? 'RFID reader offline'
                      : 'Device status unavailable'}
                </h2>

                <p>
                  Live scanning information may be outdated.
                </p>
              </div>
            ) : (
              <div
                className={`rfid-stage ${config.tone}`}
                role="status"
              >
                <StageIcon size={46} />

                <h2>{config.title}</h2>
                <p>{config.message}</p>

                {waitingForAsset && (
                  <div className="rfid-countdown">

                    <strong>{remaining}s</strong>

                    <div className="rfid-progress">
                      <div
                        className={
                          remaining <= 5
                            ? 'rfid-progress-fill urgent'
                            : 'rfid-progress-fill'
                        }
                        style={{
                          width: `${Math.min(
                            100,
                            remaining / 15 * 100
                          )}%`
                        }}
                      />
                    </div>

                    <small>Time remaining to scan asset</small>

                  </div>
                )}
              </div>
            )}

            {/* Employee and asset identification */}

            <div className="rfid-identification-grid">

              <div className={`rfid-card ${employee ? 'identified' : ''}`}>

                <div className="rfid-card-heading">
                  {employee
                    ? <UserCheck size={24} />
                    : <User size={24} />}

                  <h3>Employee identification</h3>
                </div>

                {employee ? (
                  <>
                    <h2>{employee.name}</h2>

                    <dl>
                      <dt>Employee ID</dt>
                      <dd>{employee.employeeId}</dd>

                      <dt>Department</dt>
                      <dd>{employee.department}</dd>

                      <dt>RFID UID</dt>
                      <dd><code>{employee.rfidTag}</code></dd>
                    </dl>

                    <span className="status active">
                      Identified
                    </span>
                  </>
                ) : (
                  <div className="rfid-placeholder">
                    <ScanLine size={32} />
                    <p>Waiting for employee scan</p>
                  </div>
                )}

              </div>

              <div className={`rfid-card ${asset ? 'identified' : ''}`}>

                <div className="rfid-card-heading">
                  {asset
                    ? <PackageCheck size={24} />
                    : <Package size={24} />}

                  <h3>Asset identification</h3>
                </div>

                {asset ? (
                  <>
                    <h2>{asset.name}</h2>

                    <dl>
                      <dt>Asset ID</dt>
                      <dd>{asset.assetId}</dd>

                      <dt>Category</dt>
                      <dd>{asset.category}</dd>

                      <dt>Location</dt>
                      <dd>{asset.location}</dd>

                      <dt>RFID UID</dt>
                      <dd><code>{asset.rfidTag}</code></dd>

                      <dt>Status</dt>
                      <dd>
                        <span className={`status ${result?.status || asset.status}`}>
                          {result?.status || asset.status}
                        </span>
                      </dd>
                    </dl>

                    <span className="status active">
                      Identified
                    </span>
                  </>
                ) : (
                  <div className="rfid-placeholder">
                    <ScanLine size={32} />
                    <p>Waiting for asset scan</p>
                  </div>
                )}

              </div>

            </div>

            {/* Physical transaction result */}

            <div className="rfid-result">

              <h3>Physical transaction result</h3>

              {result ? (
                <>
                  <div className="notice ok">
                    <CheckCircle size={20} />
                    {session.message}
                  </div>

                  <dl>
                    <dt>Employee</dt>
                    <dd>{result.employee}</dd>

                    <dt>Asset</dt>
                    <dd>{result.asset}</dd>

                    <dt>Transaction</dt>
                    <dd>
                      <span className={`status ${result.type}`}>
                        {result.type}
                      </span>
                    </dd>

                    <dt>Final asset status</dt>
                    <dd>
                      <span className={`status ${result.status}`}>
                        {result.status}
                      </span>
                    </dd>

                    <dt>Source</dt>
                    <dd>Physical RFID reader</dd>

                    <dt>Time</dt>
                    <dd>
                      {new Date(
                        session.updatedAt
                      ).toLocaleString()}
                    </dd>
                  </dl>
                </>
              ) : session?.stage === 'error' ? (
                <div className="notice error">
                  {session.message}
                </div>
              ) : (
                <p className="empty">
                  Awaiting transaction completion.
                </p>
              )}

            </div>

          </div>
        );
      })}

    </section>
  );
}
