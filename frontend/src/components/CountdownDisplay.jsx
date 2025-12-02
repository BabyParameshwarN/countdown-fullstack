import { useEffect, useState } from "react";

function CountdownDisplay({ name, targetDateTime }) {
  const [timeLeft, setTimeLeft] = useState("");


  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const target = new Date(targetDateTime);
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft("Time's up!");
        return;
      }

      const days = Math.floor(diff / 86400000); // 1000 * 60 * 60 * 24
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);

      const pad = (num) => String(num).padStart(2, "0");

      setTimeLeft(
        `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [targetDateTime]);

  return (
    <div style={{ textAlign: "center", marginTop: "1rem" }}>
      <h2>{name}</h2>
      <p style={{ fontSize: "1.5rem", fontWeight: "bold" }}>{timeLeft}</p>
    </div>
  );
}

export default CountdownDisplay;
