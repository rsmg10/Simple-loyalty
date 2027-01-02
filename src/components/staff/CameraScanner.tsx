"use client";

import jsQR from "jsqr";
import { useCallback, useEffect, useRef } from "react";

/**
 * Live camera that reads QR codes. Fills its parent; calls onCode once per
 * code read, and onError when the camera can't start. Stops when inactive.
 */
export function CameraScanner({ active, onCode, onError }: { active: boolean; onCode: (code: string) => void; onError: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>();
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const result = jsQR(image.data, image.width, image.height);
        if (result?.data) {
          onCodeRef.current(result.data);
          return; // the till moves on; a new scan restarts the loop
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!active) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      onErrorRef.current();
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        rafRef.current = requestAnimationFrame(tick);
      })
      .catch(() => onErrorRef.current());
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active, tick]);

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- live camera, no audio */}
      <video ref={videoRef} muted playsInline aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
    </>
  );
}

/** The gold corner brackets and sweeping line drawn over the camera. */
export function ScanFrame() {
  const corner = "absolute block size-scan-corner border-reward";
  return (
    <div aria-hidden="true" className="absolute inset-x-scan-x bottom-14 top-scan-top">
      <span className={`${corner} end-0 top-0 rounded-se-sm border-e-4 border-t-4`} />
      <span className={`${corner} start-0 top-0 rounded-ss-sm border-s-4 border-t-4`} />
      <span className={`${corner} bottom-0 end-0 rounded-ee-sm border-b-4 border-e-4`} />
      <span className={`${corner} bottom-0 start-0 rounded-es-sm border-b-4 border-s-4`} />
      <span className="absolute inset-x-2 top-1/2 block h-0.5 bg-reward shadow-glow shadow-reward motion-safe:animate-scan" />
    </div>
  );
}
