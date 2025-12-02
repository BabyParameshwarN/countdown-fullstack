// backend/server.js
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json({ limit: "10kb" }));

const storePath = path.join(__dirname, "timerStore.json");

// Load storage
function getStore() {
  if (!fs.existsSync(storePath)) {
    fs.writeFileSync(storePath, JSON.stringify({ timers: {} }, null, 2));
  }
  try {
    return JSON.parse(fs.readFileSync(storePath, "utf-8"));
  } catch {
    return { timers: {} };
  }
}

// Save storage
function saveStore(data) {
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

// Get all timers
app.get("/timers", (req, res) => {
  res.json(getStore());
});

// Get single timer
app.get("/timer/:id", (req, res) => {
  const { id } = req.params;
  const store = getStore();

  if (!store.timers[id]) {
    return res.status(404).json({ error: "Timer not found" });
  }

  res.json({ timer: store.timers[id] });
});

// Create timer
app.post("/timer", (req, res) => {
  const { name, targetDateTime } = req.body;
  if (!name || !targetDateTime) return res.status(400).json({ error: "Missing data" });

  const store = getStore();
  const id = uuidv4().slice(0, 8);

  store.timers[id] = {
    id,
    name: name.trim(),
    targetDateTime,
    createdAt: new Date().toISOString(),
  };

  saveStore(store);
  res.status(201).json({ timer: store.timers[id] });
});

// Update timer
app.put("/timer/:id", (req, res) => {
  const { id } = req.params;
  const { name, targetDateTime } = req.body;

  const store = getStore();
  if (!store.timers[id]) {
    return res.status(404).json({ error: "Timer not found" });
  }

  store.timers[id] = {
    ...store.timers[id],
    name: name?.trim() || store.timers[id].name,
    targetDateTime: targetDateTime || store.timers[id].targetDateTime,
    updatedAt: new Date().toISOString(),
  };

  saveStore(store);
  res.json({ timer: store.timers[id] });
});

// Delete timer
app.delete("/timer/:id", (req, res) => {
  const { id } = req.params;
  const store = getStore();

  if (!store.timers[id]) {
    return res.status(404).json({ error: "Timer not found" });
  }

  delete store.timers[id];
  saveStore(store);

  res.json({ message: "Deleted" });
});

// Clean expired timers
app.get("/timers/clean", (req, res) => {
  const store = getStore();
  const now = Date.now();

  let removed = 0;

  for (const id of Object.keys(store.timers)) {
    const t = store.timers[id];
    if (new Date(t.targetDateTime).getTime() < now) {
      delete store.timers[id];
      removed++;
    }
  }

  saveStore(store);

  res.json({ removed, message: "Expired timers cleaned" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
