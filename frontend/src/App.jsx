
// src/App.jsx
import { useState, useEffect } from "react";
import { getTimers, createTimer, updateTimer, deleteTimer } from "./api";

// Timer card component
function TimerCard({ timer, onEdit, onDelete }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const tick = () => {
      const diff = new Date(timer.targetDateTime) - Date.now();
      if (diff <= 0) {
        setTimeLeft("EXPIRED");
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${d}d ${h}h ${m}m ${s}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [timer.targetDateTime]);

  return (
    <div className="bg-white/20 backdrop-blur-lg rounded-2xl p-8 border border-white/30 shadow-xl hover:scale-105 transition-all">
      <h3 className="text-3xl font-bold mb-4">{timer.name}</h3>
      <p className="text-5xl font-mono text-yellow-300 mb-6">{timeLeft}</p>
      <div className="flex gap-3">
        <button
          onClick={() => onEdit(timer)}
          className="flex-1 bg-blue-600 hover:bg-blue-700 py-3 rounded-lg font-semibold"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(timer.id)}
          className="flex-1 bg-red-600 hover:bg-red-700 py-3 rounded-lg font-semibold"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

// Main App
export default function App() {
  const [timers, setTimers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editTimer, setEditTimer] = useState(null);
  const [form, setForm] = useState({ name: "", dateTime: "" });

  // Load timers from backend
  const loadTimers = async () => {
    const data = await getTimers();
    // Convert timers object to array for mapping
    setTimers(Object.values(data.timers || {}));
  };

  useEffect(() => {
    loadTimers();
    // Refresh every 30 seconds
    const interval = setInterval(loadTimers, 30000);
    return () => clearInterval(interval);
  }, []);

  // Handle create/update
  const handleSubmit = async (e) => {
    e.preventDefault();
    const iso = new Date(form.dateTime).toISOString();

    if (editTimer) {
      await updateTimer(editTimer.id, { name: form.name, targetDateTime: iso });
      setEditTimer(null);
    } else {
      await createTimer({ name: form.name, targetDateTime: iso });
    }

    setForm({ name: "", dateTime: "" });
    setShowForm(false);
    loadTimers();
  };

  // Open edit modal
  const openEdit = (timer) => {
    setEditTimer(timer);
    setForm({
      name: timer.name,
      dateTime: timer.targetDateTime.slice(0, 16),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditTimer(null);
    setForm({ name: "", dateTime: "" });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-7xl mx-auto flex flex-col">
        <h1 className="text-7xl font-extrabold text-center mb-8 bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-pink-400">
          Countdown Hub
        </h1>

        <div className="flex justify-center mb-8">
          <button
            onClick={() => setShowForm(true)}
            className="px-10 py-5 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full text-2xl font-bold hover:scale-110 transition-all shadow-2xl"
          >
            + New Timer
          </button>
        </div>

        {/* Form Modal */}
        {(showForm || editTimer) && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <form
              onSubmit={handleSubmit}
              className="bg-white/20 backdrop-blur-xl rounded-3xl p-10 max-w-lg w-full shadow-2xl"
            >
              <h2 className="text-3xl font-bold mb-6">
                {editTimer ? "Edit Timer" : "New Timer"}
              </h2>
              <input
                type="text"
                placeholder="Event name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full p-4 rounded-xl bg-white/30 text-white placeholder-white/70 mb-4 text-xl"
              />
              <input
                type="datetime-local"
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                required
                className="w-full p-4 rounded-xl bg-white/30 text-white mb-6 text-xl"
              />
              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 py-4 bg-green-600 rounded-xl font-bold text-xl hover:bg-green-700"
                >
                  {editTimer ? "Update" : "Create"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="flex-1 py-4 bg-gray-600 rounded-xl font-bold text-xl hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Centered timers area */}
        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 justify-items-center">
            {timers.length === 0 ? (
              <p className="col-span-full text-center text-3xl opacity-70">
                No timers yet. Create one!
              </p>
            ) : (
              timers.map((t) => (
                <TimerCard
                  key={t.id}
                  timer={t}
                  onEdit={openEdit}
                  onDelete={async (id) => {
                    await deleteTimer(id);
                    loadTimers();
                  }}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
