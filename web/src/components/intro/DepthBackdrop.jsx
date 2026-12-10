import { useEffect, useRef } from 'react';
import { INTRO_FRAGMENT_SHADER, INTRO_VERTEX_SHADER } from '../../lib/introShader';

const DEPTH_WIDTH = 160;

/* The stills ship without depth maps except the gate, so derive a soft
   luminance depth for the rest: bright sky reads as far, dark stone as near. */
function depthCanvasFrom(image) {
  const width = DEPTH_WIDTH;
  const height = Math.max(1, Math.round((image.naturalHeight / image.naturalWidth) * width));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.filter = 'blur(2px)';
  ctx.drawImage(image, 0, 0, width, height);
  ctx.filter = 'none';
  const pixels = ctx.getImageData(0, 0, width, height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const luma = (0.299 * pixels.data[i] + 0.587 * pixels.data[i + 1] + 0.114 * pixels.data[i + 2]) / 255;
    const value = Math.round(Math.pow(luma, 0.8) * 255);
    pixels.data[i] = value;
    pixels.data[i + 1] = value;
    pixels.data[i + 2] = value;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

/* The opening backdrop: a chain of depth stills — the gate at night dissolving
   into dusk, then the passage, the Apadana hall and the throne — each pair
   cross-dissolving while the camera pushes forward. `journey` is a continuous
   position through the chain (0 .. scenes.length - 1). */
export function DepthBackdrop({
  scenes,
  journey = 0,
  push = 0,
  onReady,
  onFail,
  className = '',
}) {
  const canvasRef = useRef(null);
  const live = useRef({ journey, push });
  const ready = useRef(onReady);
  const fail = useRef(onFail);
  live.current.journey = journey;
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

    const uStart = gl.getUniformLocation(program, '_Start');
    const uEnd = gl.getUniformLocation(program, '_End');
    const uDepth = gl.getUniformLocation(program, '_Depth');
    const uProgress = gl.getUniformLocation(program, '_Progress');
    const uGlobal = gl.getUniformLocation(program, '_Global');
    const uPush = gl.getUniformLocation(program, '_Push');
    const uTime = gl.getUniformLocation(program, '_Time');
    const uFrame = gl.getUniformLocation(program, '_Frame');
    const uAspect = gl.getUniformLocation(program, '_AspectRatio');
    const uTextureAspect = gl.getUniformLocation(program, '_TextureAspect');

    const makeTexture = () => {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 22, 26, 255]));
      return texture;
    };

    const upload = (texture, source) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    };

    let cancelled = false;
    let loaded = 0;
    const total = scenes.length;
    const colorTextures = scenes.map(() => makeTexture());
    const depthTextures = scenes.map(() => makeTexture());

    const finish = () => {
      loaded += 1;
      if (loaded >= total) ready.current?.();
    };

    scenes.forEach((scene, index) => {
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        if (cancelled) return;
        upload(colorTextures[index], image);
        if (scene.depth) {
          const depthImage = new Image();
          depthImage.onload = () => {
            if (cancelled) return;
            upload(depthTextures[index], depthImage);
            finish();
          };
          depthImage.onerror = () => {
            if (cancelled) return;
            upload(depthTextures[index], depthCanvasFrom(image));
            finish();
          };
          depthImage.src = scene.depth;
        } else {
          upload(depthTextures[index], depthCanvasFrom(image));
          finish();
        }
      };
      image.onerror = () => {
        if (!cancelled) fail.current?.();
      };
      image.src = scene.src;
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

      const last = Math.max(0, scenes.length - 2);
      const position = Math.min(scenes.length - 1, Math.max(0, live.current.journey));
      const index = Math.min(last, Math.floor(position));
      const local = Math.min(1, Math.max(0, position - index));

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(aUV);
      gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, colorTextures[index]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, colorTextures[index + 1]);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, depthTextures[index + 1]);

      gl.uniform1i(uStart, 0);
      gl.uniform1i(uEnd, 1);
      gl.uniform1i(uDepth, 2);
      gl.uniform1f(uProgress, local);
      gl.uniform1f(uGlobal, scenes.length > 1 ? position / (scenes.length - 1) : 1);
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
      colorTextures.forEach((texture) => gl.deleteTexture(texture));
      depthTextures.forEach((texture) => gl.deleteTexture(texture));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [scenes]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
