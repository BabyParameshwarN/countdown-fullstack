import { useState, useEffect } from "react";

export default function TimerForm({ initialTimer, onSubmit, submitLabel, onReset }) {
  const [name, setName] = useState("");
  const [targetDateTime, setTargetDateTime] = useState("");

  useEffect(() => {
    if (initialTimer) {
      setName(initialTimer.name || "");
      if (initialTimer.targetDateTime) {
        const dt = new Date(initialTimer.targetDateTime);
        const local = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setTargetDateTime(local);
      }
    } else {
      setName("");
      setTargetDateTime("");
    }
  }, [initialTimer]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (!targetDateTime) return;

    const iso = new Date(targetDateTime).toISOString();
    onSubmit({ name: name.trim(), targetDateTime: iso });
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        maxWidth: "400px",
        width: "100%"
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <label style={{ fontSize: "0.9rem", marginBottom: "0.25rem" }}>Counter Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Exam Countdown"
          maxLength={32}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "1rem"
          }}
          required
        />
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <label style={{ fontSize: "0.9rem", marginBottom: "0.25rem" }}>Target Date & Time</label>
        <input
          type="datetime-local"
          value={targetDateTime}
          onChange={e => setTargetDateTime(e.target.value)}
          style={{
            padding: "0.5rem 0.75rem",
            borderRadius: "8px",
            border: "1px solid #ccc",
            fontSize: "1rem"
          }}
          required
        />
      </div>

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginTop: "0.5rem",
          flexWrap: "wrap"
        }}
      >
        <button
          type="submit"
          style={{
            padding: "0.5rem 1rem",
            borderRadius: "999px",
            border: "none",
            fontSize: "0.95rem",
            fontWeight: "500",
            cursor: "pointer",
            backgroundColor: "#2563eb",
            color: "white",
            flex: "1"
          }}
        >
          {submitLabel}
        </button>

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "999px",
              border: "1px solid #ef4444",
              fontSize: "0.95rem",
              fontWeight: "500",
              cursor: "pointer",
              backgroundColor: "white",
              color: "#ef4444",
              flex: "1"
            }}
          >
            Reset
          </button>
        )}
      </div>
    </form>
  );
}
