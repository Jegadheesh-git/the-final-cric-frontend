import { useEffect, useRef, useState } from "react";

export default function VideoPlayer() {
  const [videoStream, setVideoStream] = useState(null);
  const videoRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        const videoInputDevices = devices.filter(
          (device) => device.kind === "videoinput"
        );
        const obsCamera = videoInputDevices.find((device) =>
          device.label.includes("OBS Virtual Camera")
        );

        const constraints = obsCamera
          ? { video: { deviceId: { exact: obsCamera.deviceId } } }
          : { video: true };

        return navigator.mediaDevices.getUserMedia(constraints);
      })
      .then((stream) => {
        if (isMounted) setVideoStream(stream);
      })
      .catch(() => {
        // keep placeholder if permission fails or no camera
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (videoRef.current && videoStream) {
      videoRef.current.srcObject = videoStream;
    }
    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [videoStream]);

  return (
    <div
      className="rounded-xl overflow-hidden bg-gradient-to-b from-black to-[#2A2A35] h-[250px] flex items-center justify-center"
    >
      {videoStream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-contain"
        />
      ) : (
        <img
          src="https://static.tnn.in/thumb/msid-97269311,thumbsize-2533039,width-1280,height-720,resizemode-75/97269311.jpg?quality=100"
          alt="OBS Placeholder"
          className="w-full h-full object-contain"
        />
      )}
    </div>
  );
}
