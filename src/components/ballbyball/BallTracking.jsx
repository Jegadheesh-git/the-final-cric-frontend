import { useEffect, useRef, useState } from "react";

export default function BallTracking({
  imageUrl,
  width,
  height,
  ballSize,
  onCoordinateChange,
  position,
  isWagonWheel = false,
}) {
  const [ballPosition, setBallPosition] = useState(
    position || { x: null, y: null }
  );
  const [showBall, setShowBall] = useState(true);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const lastPosRef = useRef({ x: null, y: null });

  useEffect(() => {
    if (
      ballPosition.x !== null &&
      ballPosition.y !== null &&
      !isWagonWheel
    ) {
      setShowBall(true);
    }
  }, [ballPosition, isWagonWheel]);

  const handleImageClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newPosition = { x, y };
    setBallPosition(newPosition);
    onCoordinateChange?.(newPosition);
  };

  const drawWagonWheelAnimated = (pos) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const startX = width / 2;
    const startY = height / 2;
    const endX = pos.x;
    const endY = pos.y;

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const duration = 400;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      ctx.clearRect(0, 0, width, height);

      const currentX = startX + (endX - startX) * easeOut;
      const currentY = startY + (endY - startY) * easeOut;

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(currentX, currentY);

      const gradient = ctx.createLinearGradient(
        startX,
        startY,
        currentX,
        currentY
      );
      gradient.addColorStop(0, "rgba(255, 0, 0, 1)");
      gradient.addColorStop(1, "rgba(255, 0, 0, 0.2)");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setShowBall(true);
        // ensure final line stays drawn
        ctx.clearRect(0, 0, width, height);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        const finalGradient = ctx.createLinearGradient(
          startX,
          startY,
          endX,
          endY
        );
        finalGradient.addColorStop(0, "rgba(255, 0, 0, 1)");
        finalGradient.addColorStop(1, "rgba(255, 0, 0, 0.2)");
        ctx.strokeStyle = finalGradient;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (!position || position.x === null || position.y === null) {
      setBallPosition({ x: null, y: null });
      setShowBall(false);
      const ctx = canvasRef.current?.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, width, height);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      lastPosRef.current = { x: null, y: null };
    } else {
      setBallPosition(position);
      if (isWagonWheel) {
        const last = lastPosRef.current;
        if (last.x !== position.x || last.y !== position.y) {
          setShowBall(false);
          drawWagonWheelAnimated(position);
          lastPosRef.current = { x: position.x, y: position.y };
        }
      } else {
        setShowBall(true);
      }
    }
  }, [position, width, height, isWagonWheel]);

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div
      className="relative"
      style={{ width: `${width}px`, height: `${height}px` }}
      onClick={handleImageClick}
    >
      <img
        src={imageUrl}
        alt="Ball Tracking Area"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        className="rounded-lg"
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0"
        width={width}
        height={height}
        style={{ pointerEvents: "none" }}
      />
      {ballPosition.x !== null && ballPosition.y !== null && showBall && (
        <div
          className="absolute bg-gradient-to-tl from-red-900 to-red-400 transition-all duration-300 ease-linear shadow-xl shadow-gray-900 rounded-full"
          style={{
            width: `${ballSize}px`,
            height: `${ballSize}px`,
            left: `${ballPosition.x - ballSize / 2}px`,
            top: `${ballPosition.y - ballSize / 2}px`,
          }}
        />
      )}
    </div>
  );
}
