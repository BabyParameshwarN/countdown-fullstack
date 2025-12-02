// src/api.js
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

// Universal response handler — never crashes, always gives clear errors
async function handleResponse(res) {
  let data;
  try {
    const text = await res.text();
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    data = {};
  }

  if (!res.ok) {
    const message =
      Array.isArray(data.errors)
        ? data.errors.join(", ")
        : data.error || data.message || res.statusText || "Network error";

    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

// GET all timers
export async function getTimers() {
  const res = await fetch(`${API_BASE}/timers`, {
    cache: "no-store",
  });
  return handleResponse(res); // → { timers: [...], count: 5 }
}

// GET single timer
export async function getTimerById(id) {
  const res = await fetch(`${API_BASE}/timer/${id}`, {
    cache: "no-store",
  });
  return handleResponse(res);
}

// CREATE timer
export async function createTimer({ name, targetDateTime }) {
  const res = await fetch(`${API_BASE}/timer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, targetDateTime }),
  });
  return handleResponse(res);
}

// UPDATE timer
export async function updateTimer(id, { name, targetDateTime }) {
  const res = await fetch(`${API_BASE}/timer/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, targetDateTime }),
  });
  return handleResponse(res);
}

// DELETE timer
export async function deleteTimer(id) {
  const res = await fetch(`${API_BASE}/timer/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}

// Optional: Clean expired timers
export async function cleanExpiredTimers() {
  const res = await fetch(`${API_BASE}/timers/clean`, { method: "GET" });
  return handleResponse(res);
}