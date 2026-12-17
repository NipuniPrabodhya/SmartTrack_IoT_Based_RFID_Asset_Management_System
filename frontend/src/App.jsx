import LiveRFIDStation from './components/LiveRFIDStation';
import {useState,useEffect,useCallback} from 'react';
import {Routes,Route,NavLink,Navigate} from 'react-router-dom';
import {LayoutDashboard,Package,Users,ScanLine,History,Cpu,LogOut,Menu,Activity,ShieldCheck,RefreshCw} from 'lucide-react';
import {PieChart,Pie,Cell,ResponsiveContainer,Tooltip} from 'recharts';
import api,{errorMessage} from './services/api';import {
  socket,
  connectSocket,
  disconnectSocket
} from './services/socket';
const nav=[['/','Overview',LayoutDashboard],['/assets','Assets',Package],['/employees','Employees',Users],['/scan','RFID station',ScanLine],['/transactions','Transactions',History],['/devices','IoT devices',Cpu]];
function useData(path, interval = 0) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api.get(path);
      setData(r.data.data);
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [path]);

  useEffect(() => {
    load();

    socket.on('dashboard:update', load);
    socket.on('device:update', load);
    socket.on('connect', load);

    const timer = interval
      ? setInterval(load, interval)
      : null;

    return () => {
      socket.off('dashboard:update', load);
      socket.off('device:update', load);
      socket.off('connect', load);

      if (timer) clearInterval(timer);
    };
  }, [load, interval]);

  return { data, error, load };
}
function Notice({error,message}){return <>{error&&<div role="alert" className="notice error">{error}</div>}{message&&<div role="status" className="notice ok">{message}</div>}</>}
function Heading({title,sub,action}){return <div className="heading"><div><h1>{title}</h1><p>{sub}</p></div>{action}</div>}
function Login({onLogin}){const [email,setEmail]=useState('admin@smarttrack.com'),[password,setPassword]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();setBusy(true);setError('');try{const {data}=await api.post('/auth/login',{email,password});sessionStorage.setItem('smarttrack_token',data.token);onLogin(data.admin);}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}return <div className="login"><section className="loginIntro"><ScanLine size={48}/><h1>SmartTrack</h1><p>Industrial asset management · RFID & IoT</p><h2>Know where your equipment stands.</h2><p>Manage equipment, record borrowing and returns, and monitor connected scanning stations from one workspace.</p></section><form className="panel loginForm" onSubmit={submit}><ShieldCheck size={32}/><h2>Administrator sign in</h2><Notice error={error}/><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form></div>}
function Status({value}){return <span className={'status '+value}>{value}</span>}
function Table({headers,rows}){return <div className="tableWrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}{!rows.length&&<tr><td colSpan={headers.length} className="empty">No records to display.</td></tr>}</tbody></table></div>}
const date=v=>v?new Date(v).toLocaleString():'—';
function TxTable({items=[]}){return <Table headers={['Equipment','Employee','Action','Source','Time']} rows={items.map(t=>[t.asset?.name||'—',t.employee?.name||'—',<Status value={t.type}/>,t.source,date(t.timestamp)])}/>}
function Dashboard(){const {data:d,error,load}=useData('/dashboard',5000);const stats=[['Registered assets',d?.totalAssets,Package],['Available',d?.availableAssets,ShieldCheck],['Borrowed',d?.borrowedAssets,Activity],['Overdue',d?.overdueAssets,History],['Active employees',d?.totalEmployees,Users],['Online devices',d?.onlineDevices,Cpu]];const chart=[{name:'Available',value:d?.availableAssets||0},{name:'Borrowed',value:d?.borrowedAssets||0},{name:'Maintenance',value:d?.maintenanceAssets||0}];return <><Heading title="Operations overview" sub="Real-time equipment availability and IoT station monitoring" action={<button className="secondary" onClick={load}><RefreshCw size={16}/> Refresh</button>}/><Notice error={error}/><div className="stats">{stats.map(([label,v,Icon])=><section className="panel metric" key={label}><Icon size={20}/><p>{label}</p><strong>{v??'—'}</strong></section>)}</div><div className="dashgrid"><section className="panel"><h2>Asset distribution</h2>{chart.some(x=>x.value)?<ResponsiveContainer width="100%" height={235}><PieChart><Pie data={chart} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>{chart.map((x,i)=><Cell key={x.name} fill={['#34d399','#38bdf8','#fbbf24'][i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer>:<p className="empty">Register equipment to see distribution.</p>}<div className="legend">{chart.map(x=><span key={x.name}>{x.name}: {x.value}</span>)}</div></section><section className="panel"><h2>System summary</h2><dl><dt>Recorded transactions</dt><dd>{d?.totalTransactions??'—'}</dd><dt>Registered enabled devices</dt><dd>{d?.totalDevices??'—'}</dd><dt>Overdue (subset of borrowed)</dt><dd>{d?.overdueAssets??'—'}</dd></dl></section></div><section className="panel"><h2>Recent transactions</h2><TxTable items={d?.recentTransactions}/></section></>}
const fields={assets:[['assetId','Asset ID'],['name','Equipment name'],['category','Category'],['location','Location'],['rfidTag','RFID UID'],['description','Description',false]],employees:[['employeeId','Employee ID'],['name','Full name'],['email','Email'],['department','Department'],['rfidTag','RFID UID']]};
function Records({kind}){const {data,error,load}=useData('/'+kind);const [form,setForm]=useState(null),[edit,setEdit]=useState(null),[msg,setMsg]=useState(''),[err,setErr]=useState(''),[search,setSearch]=useState(''),[busy,setBusy]=useState(false);const asset=kind==='assets';function open(item){setEdit(item?._id||null);setForm(Object.fromEntries(fields[kind].map(([k])=>[k,item?.[k]||''])));setMsg('');setErr('');}async function save(e){e.preventDefault();setBusy(true);setErr('');try{if(edit)await api.put('/'+kind+'/'+edit,form);else await api.post('/'+kind,form);setForm(null);setMsg('Record saved.');await load();}catch(e){setErr(errorMessage(e));}finally{setBusy(false);}}async function remove(item){if(!window.confirm(`${asset?'Retire':'Deactivate'} ${item.name}?`))return;setErr('');setMsg('');try{await api.delete('/'+kind+'/'+item._id);setMsg('Record deactivated.');await load();}catch(e){setErr(errorMessage(e));}}const rows=(data||[]).filter(x=>fields[kind].some(([k])=>String(x[k]||'').toLowerCase().includes(search.toLowerCase())));return <><Heading title={asset?'Asset management':'Employee management'} sub={asset?'Register and manage RFID-tagged equipment.':'Manage employees and assigned RFID cards.'} action={<button onClick={()=>open()}>+ {asset?'Add asset':'Add employee'}</button>}/><Notice error={err||error} message={msg}/>{form&&<form className="panel" onSubmit={save}><h2>{edit?'Edit':'Register'} {asset?'asset':'employee'}</h2><div className="formgrid">{fields[kind].map(([key,label,required=true])=><label key={key}>{label}<input type={key==='email'?'email':'text'} required={required} value={form[key]} onChange={e=>setForm({...form,[key]:key==='rfidTag'?e.target.value.toUpperCase():e.target.value})}/></label>)}</div><div className="actions"><button disabled={busy}>Save record</button><button type="button" className="secondary" onClick={()=>setForm(null)}>Cancel</button></div></form>}<section className="panel"><input className="search" placeholder="Search records…" value={search} onChange={e=>setSearch(e.target.value)}/><Table headers={[asset?'Asset ID':'Employee ID','Name',asset?'Category':'Department',asset?'Location':'Email','RFID UID','Status','Actions']} rows={rows.map(x=>[x[asset?'assetId':'employeeId'],x.name,x[asset?'category':'department'],x[asset?'location':'email'],<code>{x.rfidTag}</code>,<Status value={x.status==='borrowed'&&x.dueDate&&new Date(x.dueDate)<new Date()?'overdue':x.status}/>,<div className="actions"><button className="small secondary" onClick={()=>open(x)}>Edit</button><button className="small danger" disabled={['retired','inactive'].includes(x.status)} onClick={()=>remove(x)}>{asset?'Retire':'Deactivate'}</button></div>])}/></section></>}
function Scan() {
  const emp = useData('/employees');
  const assets = useData('/assets');

  const [employeeTag, setEmployee] = useState('');
  const [assetTag, setAsset] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Automatic reset after a successful transaction
  useEffect(() => {
    if (!result?.success) return;

    const timer = setTimeout(() => {
      setEmployee('');
      setAsset('');
      setResult(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [result]);

  // Clear previous result when starting a new transaction
  function handleEmployeeChange(value) {
    setResult(null);
    setError('');
    setEmployee(value.toUpperCase());
  }

  function handleAssetChange(value) {
    setResult(null);
    setError('');
    setAsset(value.toUpperCase());
  }

  async function submit(e) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');
    setResult(null);

    try {
      const { data } = await api.post('/transactions/scan', {
        employeeTag,
        assetTag
      });

      setResult(data);

      // Prevent accidental repeated transactions
      setAsset('');

      await assets.load();

    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Heading
        title="RFID Operations Centre"
        sub="Live RFID monitoring and manual transactions"
      />

      <LiveRFIDStation />

      <Notice error={error || emp.error || assets.error} />

      <div className="dashgrid">

        {/* Manual transaction form */}

        <form className="panel" onSubmit={submit}>

          <h2>Manual Transaction</h2>

          <label>
            1. Employee RFID UID

            <input
              placeholder="Enter employee RFID UID"
              required
              disabled={busy}
              value={employeeTag}
              onChange={e =>
                handleEmployeeChange(e.target.value)
              }
            />
          </label>

          <select
            aria-label="Choose registered employee"
            value=""
            disabled={busy}
            onChange={e =>
              handleEmployeeChange(e.target.value)
            }
          >
            <option value="">
              Choose registered employee
            </option>

            {(emp.data || [])
              .filter(x => x.status === 'active')
              .map(x => (
                <option key={x._id} value={x.rfidTag}>
                  {x.name} — {x.rfidTag}
                </option>
              ))}
          </select>

          <label>
            2. Asset RFID UID

            <input
              placeholder="Enter asset RFID UID"
              required
              disabled={busy}
              value={assetTag}
              onChange={e =>
                handleAssetChange(e.target.value)
              }
            />
          </label>

          <select
            aria-label="Choose registered asset"
            value=""
            disabled={busy}
            onChange={e =>
              handleAssetChange(e.target.value)
            }
          >
            <option value="">
              Choose registered asset
            </option>

            {(assets.data || [])
              .filter(x =>
                ['available', 'borrowed'].includes(x.status)
              )
              .map(x => (
                <option key={x._id} value={x.rfidTag}>
                  {x.name} — {x.status}
                </option>
              ))}
          </select>

          <button disabled={busy}>
            <ScanLine size={18} />

            {busy
              ? 'Processing…'
              : 'Process Manual Transaction'}
          </button>

        </form>

        {/* Manual transaction result */}

        <section className="panel">

          <h2>Manual Transaction Result</h2>

          {result ? (
            <>
              <Notice message={result.message} />

              <dl>
                <dt>Employee</dt>
                <dd>{result.data.employee}</dd>

                <dt>Equipment</dt>
                <dd>{result.data.asset}</dd>

                <dt>Action</dt>
                <dd>{result.data.type}</dd>

                <dt>Status</dt>
                <dd>
                  <Status value={result.data.status} />
                </dd>
              </dl>

              <p className="hint">
                Transaction recorded successfully.
                This display will automatically reset
                after 5 seconds.
              </p>
            </>
          ) : (
            <p className="empty">
              Awaiting a manual transaction.
            </p>
          )}

          <p className="hint">
            An available asset is borrowed; an asset
            borrowed by the same employee is returned.
            Submit only once per intended action.
          </p>

        </section>

      </div>
    </>
  );
}
function Transactions(){const {data,error,load}=useData('/transactions',5000);return <><Heading title="Transaction history" sub="Borrow and return audit records · latest 500 entries" action={<button className="secondary" onClick={load}>Refresh</button>}/><Notice error={error}/><section className="panel"><TxTable items={data||[]}/></section></>}
function Devices(){const {data,error,load}=useData('/devices',5000);const [form,setForm]=useState({deviceId:'ESP32-001',name:'RFID Station 01',location:'Lab'}),[key,setKey]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();setErr('');setKey('');setBusy(true);try{const r=await api.post('/devices',form);setKey(r.data.data.apiKey);await load();}catch(e){setErr(errorMessage(e));}finally{setBusy(false);}}return <><Heading title="IoT devices" sub="Register ESP32 stations and monitor heartbeat connectivity."/><Notice error={err||error}/><form className="panel" onSubmit={submit}><h2>Register station</h2><div className="formgrid">{Object.entries(form).map(([k,v])=><label key={k}>{({deviceId:'Device ID',name:'Station name',location:'Location'})[k]}<input required value={v} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}</div><button disabled={busy}>Register device</button>{key&&<div className="notice ok"><strong>Save this API key securely. It is shown only once.</strong><p className="secret">{key}</p><button type="button" className="secondary" onClick={()=>setKey('')}>Hide key</button></div>}</form><section className="panel"><Table headers={['Device ID','Name','Location','Firmware','Status','Last heartbeat']} rows={(data||[]).map(x=>[x.deviceId,x.name,x.location,x.firmwareVersion,<Status value={x.status}/>,date(x.lastSeen)])}/></section></>}
export default function App(){const [admin,setAdmin]=useState(null),[loading,setLoading]=useState(!!sessionStorage.getItem('smarttrack_token')),[menu,setMenu]=useState(false);useEffect(()=>{if(!sessionStorage.getItem('smarttrack_token'))return;api.get('/auth/profile').then(r=>setAdmin(r.data.admin)).catch(()=>sessionStorage.removeItem('smarttrack_token')).finally(()=>setLoading(false));},[]);useEffect(() => {
  if (admin) {
    const token = sessionStorage.getItem("smarttrack_token");
    connectSocket(token);
  }

  return () => {
    disconnectSocket();
  };
}, [admin]);function logout(){sessionStorage.removeItem('smarttrack_token');setAdmin(null);}if(loading)return <div className="loading">Connecting to SmartTrack…</div>;if(!admin)return <Login onLogin={setAdmin}/>;return <div className="shell"><aside className={menu?'sidebar open':'sidebar'}><div className="brand"><ScanLine size={30}/><div>SmartTrack<small>INDUSTRIAL IoT</small></div></div><div className="navLabel">WORKSPACE</div><nav>{nav.map(([path,label,Icon])=><NavLink end={path==='/'} key={path} to={path} onClick={()=>setMenu(false)}><Icon size={19}/>{label}</NavLink>)}</nav><div className="sidebottom"><span>LOCAL DEVELOPMENT</span><button onClick={logout}><LogOut size={18}/> Sign out</button></div></aside><div className="workspace"><header><button className="menu" onClick={()=>setMenu(!menu)} aria-label="Toggle menu"><Menu/></button><span>Asset operations / Control centre</span><div className="user"><ShieldCheck size={18}/>{admin.name}</div></header><main><Routes><Route path="/" element={<Dashboard/>}/><Route path="/assets" element={<Records key="assets" kind="assets"/>}/><Route path="/employees" element={<Records key="employees" kind="employees"/>}/><Route path="/scan" element={<Scan/>}/><Route path="/transactions" element={<Transactions/>}/><Route path="/devices" element={<Devices/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></main></div></div>}
