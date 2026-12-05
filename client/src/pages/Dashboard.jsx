import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // This request goes to the protected /api/tasks endpoint with the JWT attached.
  useEffect(() => {
    api("/tasks")
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError("");
    try {
      const task = await api("/tasks", { method: "POST", body: { title } });
      setTasks((t) => [task, ...t]);
      setTitle("");
    } catch (err) { setError(err.message); }
  }

  async function toggle(task) {
    try {
      const updated = await api(`/tasks/${task._id}`, { method: "PATCH", body: { done: !task.done } });
      setTasks((t) => t.map((x) => (x._id === updated._id ? updated : x)));
    } catch (err) { setError(err.message); }
  }

  async function remove(id) {
    try {
      await api(`/tasks/${id}`, { method: "DELETE" });
      setTasks((t) => t.filter((x) => x._id !== id));
    } catch (err) { setError(err.message); }
  }

  const firstName = user.name.split(" ")[0];
  const initials = user.name.slice(0, 2).toUpperCase();
  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="dash">
      <header className="topbar">
        <p className="brand dark">Walking Skeleton</p>
        <div className="topbar-right">
          <span className="avatar" aria-hidden="true">{initials}</span>
          <button className="btn ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="dash-main">
        <h1>Hello, {firstName}.</h1>
        <p className="muted">Signed in as {user.email}. Your tasks are loaded from the protected API.</p>

        <section className="card tasks">
          <div className="tasks-head">
            <h2>Your tasks</h2>
            <span className="muted">{doneCount} of {tasks.length} done</span>
          </div>

          <form onSubmit={addTask} className="add">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add a task and press Enter"
              maxLength={200}
              aria-label="New task"
            />
            <button className="btn" disabled={!title.trim()}>Add task</button>
          </form>

          {error && <p className="error" role="alert">{error}</p>}

          {loading ? (
            <p className="muted empty">Loading tasks…</p>
          ) : tasks.length === 0 ? (
            <p className="muted empty">No tasks yet. Add your first one above.</p>
          ) : (
            <ul className="list">
              {tasks.map((task) => (
                <li key={task._id} className={task.done ? "done" : ""}>
                  <label>
                    <input type="checkbox" checked={task.done} onChange={() => toggle(task)} />
                    <span>{task.title}</span>
                  </label>
                  <button className="link-btn" onClick={() => remove(task._id)}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
