import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "obs_timeline_state_v1";

function formatMs(ms) {
  const total = Math.max(0, Math.floor(ms));
  const hours = Math.floor(total / 3600000);
  const minutes = Math.floor((total % 3600000) / 60000);
  const seconds = Math.floor((total % 60000) / 1000);
  const millis = total % 1000;
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(millis, 3)}`;
}

export function useObsTimeline({
  url = "ws://127.0.0.1:4455",
  autoConnect = true,
} = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [accumulatedMs, setAccumulatedMs] = useState(0);
  const [lastStartTs, setLastStartTs] = useState(null);
  const [currentMs, setCurrentMs] = useState(0);
  const [wsStatus, setWsStatus] = useState("disconnected");
  const wsRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved);
      setIsRecording(Boolean(parsed.isRecording));
      setIsPaused(Boolean(parsed.isPaused));
      setAccumulatedMs(parsed.accumulatedMs || 0);
      setLastStartTs(parsed.lastStartTs || null);
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    const payload = {
      isRecording,
      isPaused,
      accumulatedMs,
      lastStartTs,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  }, [isRecording, isPaused, accumulatedMs, lastStartTs]);

  const computeCurrentMs = useCallback(() => {
    if (!isRecording) return accumulatedMs;
    if (isPaused) return accumulatedMs;
    if (!lastStartTs) return accumulatedMs;
    return accumulatedMs + (Date.now() - lastStartTs);
  }, [isRecording, isPaused, accumulatedMs, lastStartTs]);

  useEffect(() => {
    const tick = () => setCurrentMs(computeCurrentMs());
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [computeCurrentMs]);

  const handleStarted = useCallback(() => {
    setIsRecording(true);
    setIsPaused(false);
    setLastStartTs(Date.now());
  }, []);

  const handlePaused = useCallback(() => {
    setAccumulatedMs((prev) => prev + (Date.now() - (lastStartTs || Date.now())));
    setIsPaused(true);
    setLastStartTs(null);
  }, [lastStartTs]);

  const handleResumed = useCallback(() => {
    setIsPaused(false);
    setLastStartTs(Date.now());
  }, []);

  const handleStopped = useCallback(() => {
    if (isRecording && !isPaused && lastStartTs) {
      setAccumulatedMs((prev) => prev + (Date.now() - lastStartTs));
    }
    setIsRecording(false);
    setIsPaused(false);
    setLastStartTs(null);
  }, [isRecording, isPaused, lastStartTs]);

  useEffect(() => {
    if (!autoConnect) return;
    let ws;
    try {
      ws = new WebSocket(url);
    } catch {
      return;
    }
    wsRef.current = ws;
    setWsStatus("connecting");

    ws.onopen = () => setWsStatus("connected");
    ws.onclose = () => setWsStatus("disconnected");
    ws.onerror = () => setWsStatus("error");

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        const eventType =
          msg?.eventType || msg?.d?.eventType || msg?.d?.event?.eventType;

        if (!eventType) return;
        if (eventType === "RecordingStarted" || eventType === "RecordStateChanged") {
          // For RecordStateChanged, check outputActive/outputState if available
          const state = msg?.d?.outputState || msg?.d?.eventData?.outputState;
          if (!state || state === "OBS_WEBSOCKET_OUTPUT_STARTED") {
            handleStarted();
          }
        }
        if (eventType === "RecordingPaused") handlePaused();
        if (eventType === "RecordingResumed") handleResumed();
        if (eventType === "RecordingStopped") handleStopped();
      } catch {
        // ignore malformed messages
      }
    };

    return () => {
      ws.close();
    };
  }, [autoConnect, url, handleStarted, handlePaused, handleResumed, handleStopped]);

  const start = useCallback(() => {
    handleStarted();
  }, [handleStarted]);

  const pause = useCallback(() => {
    handlePaused();
  }, [handlePaused]);

  const resume = useCallback(() => {
    handleResumed();
  }, [handleResumed]);

  const stop = useCallback(() => {
    handleStopped();
  }, [handleStopped]);

  const videoTimestampMs = useMemo(() => currentMs, [currentMs]);
  const videoTimestamp = useMemo(() => formatMs(currentMs), [currentMs]);

  return {
    isRecording,
    isPaused,
    wsStatus,
    videoTimestampMs,
    videoTimestamp,
    start,
    pause,
    resume,
    stop,
  };
}
