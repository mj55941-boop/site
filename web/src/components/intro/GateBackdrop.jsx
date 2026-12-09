import { useEffect, useRef } from 'react';
import { INTRO_FRAGMENT_SHADER, INTRO_VERTEX_SHADER } from '../../lib/introShader';

const SOURCES = ['/intro/gate-night.webp', '/intro/gate-dusk.webp', '/intro/gate-depth.webp'];

/* The reference opening backdrop: the night view of the gate dissolving into
   dusk over a depth map, with drifting fog. `progress` drives the colour change
   and `push` the forward camera move of the scroll journey. */
export function GateBackdrop({ progress = 0, push = 0, onReady, onFail, className = '' }) {
  const canvasRef = useRef(null);
  const live = useRef({ progress, push });
  const ready = useRef(onReady);
  const fail = useRef(onFail);
  live.current.progress = progress;
  live.current.push = push;
  ready.current = onReady;
  fail.current = onFail;

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas && canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) {
      fail.current?.();
      return undefined;
    }

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compile(gl.VERTEX_SHADER, INTRO_VERTEX_SHADER);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, INTRO_FRAGMENT_SHADER);
    const program = vertexShader && fragmentShader && gl.createProgram();
    if (!program) {
      fail.current?.();
      return undefined;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      fail.current?.();
      return undefined;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1, 0, 0, 0,
      1, -1, 0, 1, 0,
      -1, 1, 0, 0, 1,
      -1, 1, 0, 0, 1,
      1, -1, 0, 1, 0,
      1, 1, 0, 1, 1,
    ]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'aPos');
    const aUV = gl.getAttribLocation(program, 'aUV0');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(aUV);
    gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);

    const uniform = (name) => gl.getUniformLocation(program, name);
    const uStart = uniform('_Start');
    const uEnd = gl.getUniformLocation(program, '_End');
    const uDepth = gl.getUniformLocation(program, '_Depth');
    const uProgress = gl.getUniformLocation(program, '_Progress');
    const uPush = gl.getUniformLocation(program, '_Push');
    const uTime = gl.getUniformLocation(program, '_Time');
    const uFrame = gl.getUniformLocation(program, '_Frame');
    const uAspect = gl.getUniformLocation(program, '_AspectRatio');
    const uTextureAspect = gl.getUniformLocation(program, '_TextureAspect');

    const textures = [];
    let cancelled = false;
    let loaded = 0;

    SOURCES.forEach((src, index) => {
      const texture = gl.createTexture();
      textures[index] = texture;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 22, 26, 255]));

      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (cancelled) return;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        loaded += 1;
        if (loaded === SOURCES.length) ready.current?.();
      };
      image.onerror = () => {
        if (!cancelled) fail.current?.();
      };
      image.src = src;
    });

    let frame = 0;
    let raf = 0;

    const render = (now) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(aUV);
      gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);

      textures.forEach((texture, index) => {
        gl.activeTexture(gl.TEXTURE0 + index);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
      gl.uniform1i(uStart, 0);
      gl.uniform1i(uEnd, 1);
      gl.uniform1i(uDepth, 2);
      gl.uniform1f(uProgress, live.current.progress);
      gl.uniform1f(uPush, live.current.push);
      gl.uniform1f(uTime, now / 1000);
      gl.uniform1f(uFrame, frame);
      gl.uniform1f(uAspect, width / Math.max(height, 1));
      gl.uniform1f(uTextureAspect, 1);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      frame += 1;
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      textures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
