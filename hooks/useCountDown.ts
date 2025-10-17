import { useEffect, useState } from "react";

function calculateTimeLeft(targetDateString: Date | string) {
    const now = new Date();
    const targetDate = new Date(targetDateString);
    const diffMs = targetDate.getTime() - now.getTime();
  
    if (diffMs <= 0) return "Time's up";
  
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;
  
    if (days > 0) {
      // Show only days and hours
      return `${days}d ${hours}h`;
    } else {
      // Show only hours and minutes
      return `${hours}h ${minutes}m`;
    }
  }
  

export function useCountdown(targetDateString: Date | string) {
  const [timeLeft, setTimeLeft] = useState(() =>
    calculateTimeLeft(targetDateString)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const newTimeLeft = calculateTimeLeft(targetDateString);
      setTimeLeft(newTimeLeft);
      if (newTimeLeft === "Time's up") clearInterval(interval);
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDateString]);

  return timeLeft;
}
