"use client";

import { useEffect, useState } from "react";

export function useTimer(endsAt?: string): number {
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    if (!endsAt) {
      return 0;
    }

    return Math.max(0, Math.ceil((Date.parse(endsAt) - Date.now()) / 1000));
  });

  useEffect(() => {
    if (!endsAt) {
      setRemainingSeconds(0);
      return undefined;
    }

    const update = () => {
      setRemainingSeconds(Math.max(0, Math.ceil((Date.parse(endsAt) - Date.now()) / 1000)));
    };

    update();
    const intervalId = window.setInterval(update, 1000);
    return () => window.clearInterval(intervalId);
  }, [endsAt]);

  return remainingSeconds;
}
