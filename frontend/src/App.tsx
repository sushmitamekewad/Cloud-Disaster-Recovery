
import { useEffect, useState } from "react";
import {
  Activity, Archive, Cloud, Database, RefreshCw,
  ShieldCheck, AlertTriangle, Server, Plus, CheckCircle
} from "lucide-react";
import "./App.css";

const API = "http://127.0.0.1:8000";

type RecordItem = {
  id: number;
  name: string;
  data: string;
};

function App() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [status, setStatus] = useState<any>(null);
  const [name, setName] = useState("");
  const [data, setData] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function request(path: string, method = "GET", body?: object) {
    const response = await fetch(`${API}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.detail || "Request failed");
    return result;
  }

  async function loadDashboard() {
    try {
      const s = await request("/status");
      setStatus(s);

      if (s.primary_storage === "AVAILABLE") {
        const r = await request("/records");
        setRecords(r.records);
      } else {
        setRecords([]);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Backend connection failed");
    }
  }

  async function runAction(path: string, method = "POST", body?: object) {
    setLoading(true);
    setMessage("");
    try {
      const result = await request(path, method, body);
      setMessage(result.message || "Action completed successfully");
      await loadDashboard();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function addRecord() {
    if (!name.trim() || !data.trim()) {
      setMessage("Please enter both record name and data.");
      return;
    }
    runAction("/records", "POST", { name, data });
    setName("");
    setData("");
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <Cloud size={30} />
          <div>
            <h2>Cloud Recovery</h2>
            <span>DISASTER RECOVERY MANAGEMENT</span>
          </div>
        </div>
        <div className="live"><span /> SYSTEM MONITORING</div>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">CLOUD INFRASTRUCTURE • FLOCi S3</p>
            <h1>Disaster Recovery Dashboard</h1>
            <p>Monitor storage, manage backups and recover your cloud data.</p>
          </div>
          <button className="refresh" onClick={loadDashboard}>
            <RefreshCw size={17} /> Refresh
          </button>
        </section>

        <section className="status-grid">
          <div className="status-card">
            <Database />
            <span>PRIMARY STORAGE</span>
            <strong className={status?.primary_storage === "AVAILABLE" ? "good" : "bad"}>
              {status?.primary_storage || "CHECKING"}
            </strong>
          </div>
          <div className="status-card">
            <Archive />
            <span>BACKUP STORAGE</span>
            <strong className={status?.backup_storage === "AVAILABLE" ? "good" : "bad"}>
              {status?.backup_storage || "CHECKING"}
            </strong>
          </div>
          <div className="status-card">
            <Activity />
            <span>RECOVERY TIME</span>
            <strong>{status?.recovery_time_seconds != null ? `${status.recovery_time_seconds}s` : "—"}</strong>
          </div>
          <div className="status-card">
            <AlertTriangle />
            <span>MISSING RECORDS</span>
            <strong>{status?.missing_records ?? "—"}</strong>
          </div>
        </section>

        {message && (
          <div className="message">
            <CheckCircle size={18} /> {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="content-grid">
          <div className="panel">
            <h2><Plus size={20} /> Create New Record</h2>
            <p>Add synthetic data to primary cloud storage.</p>
            <label>Record Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Customer Database" />
            <label>Record Data</label>
            <textarea value={data} onChange={e => setData(e.target.value)} placeholder="Enter sample data..." />
            <button className="primary-btn" disabled={loading} onClick={addRecord}>Create Record</button>
          </div>

          <div className="panel">
            <h2><ShieldCheck size={20} /> Recovery Operations</h2>
            <p>Manage backups and simulate disaster scenarios.</p>
            <button className="operation" disabled={loading} onClick={() => runAction("/backup")}>
              <Archive /> <span><b>Create Backup</b><small>Copy primary data to backup S3 bucket</small></span>
            </button>
            <button className="operation danger" disabled={loading} onClick={() => runAction("/simulate-failure")}>
              <AlertTriangle /> <span><b>Simulate Failure</b><small>Make primary storage unavailable</small></span>
            </button>
            <button className="operation success" disabled={loading} onClick={() => runAction("/restore")}>
              <RefreshCw /> <span><b>Restore System</b><small>Recover data from backup storage</small></span>
            </button>
          </div>
        </section>

        <section className="panel records-panel">
          <div className="records-heading">
            <div>
              <h2><Database size={20} /> Stored Records</h2>
              <p>Records currently available in primary storage</p>
            </div>
            <span>{records.length} RECORDS</span>
          </div>
          {records.length === 0 ? (
            <div className="empty"><Server size={30} /><p>No records available or primary storage is unavailable.</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID</th><th>RECORD NAME</th><th>DATA</th><th>STATUS</th></tr></thead>
                <tbody>
                  {records.map(record => (
                    <tr key={record.id}>
                      <td>#{record.id}</td>
                      <td>{record.name}</td>
                      <td>{record.data}</td>
                      <td><span className="record-status">AVAILABLE</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>Cloud Disaster Recovery System • React + FastAPI + Floci S3</footer>
      </main>
    </div>
  );
}

export default App;
