import { useEffect, useRef } from 'react';
import { createPersepolisScene } from '../../lib/persepolisScene';

/**
 * Live Three.js view of the ceremonial gateway of Persepolis.
 * `mode="hero"` renders a framed establishing shot for the home hero,
 * `mode="intro"` renders the scroll-driven camera journey.
 */
export function GateCanvas({ className = '', mode = 'hero', progress = null, onReady, onFail }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const readyRef = useRef(onReady);
  const failRef = useRef(onFail);
  readyRef.current = onReady;
  failRef.current = onFail;

  useEffect(() => {
    const scene = createPersepolisScene(canvasRef.current, {
      mode,
      onReady: () => readyRef.current?.(),
      onFail: () => failRef.current?.(),
    });
    sceneRef.current = scene;
    return () => {
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [mode]);

  useEffect(() => {
    if (progress != null) sceneRef.current?.setProgress(progress);
  }, [progress]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
