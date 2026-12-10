import { useEffect, useRef } from 'react';
import { drawGreenScreenEmblem } from '../../lib/faravahar';

const VERTEX_SHADER = `
attribute vec3 aPos;
attribute vec2 aUV0;
varying vec2 vUV;
void main(void) {
  vUV = vec2(aUV0.x, 1.0 - aUV0.y);
  gl_Position = vec4(aPos, 1.0);
}
`;

/* Chroma key: everything dominated by green becomes fully transparent, with a
   small despill so no green fringe survives the key. */
const FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D _Tex;
uniform float _Time;
uniform float _Opacity;
varying vec2 vUV;

void main(void) {
  vec2 uv = vUV + vec2(0.0, sin(_Time * 0.7) * 0.0035);
  vec3 colour = texture2D(_Tex, uv).rgb;
  float green = colour.g - max(colour.r, colour.b);
  float alpha = 1.0 - smoothstep(0.05, 0.22, green);
  vec3 keyed = vec3(colour.r, min(colour.g, max(colour.r, colour.b) + 0.03), colour.b);
  float shimmer = 0.9 + 0.1 * sin(_Time * 1.3 + vUV.x * 7.0);
  gl_FragColor = vec4(keyed * shimmer, alpha * _Opacity);
}
`;

/* The green-screen frame is keyed to transparency and floats over the palace,
   so the emblem reads as a transparent cut-out rather than a green plate. */
export function ChromaEmblem({ opacity = 1, className = '' }) {
  const canvasRef = useRef(null);
  const live = useRef(opacity);
  live.current = opacity;

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas && canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    if (!gl) return undefined;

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

    const vertexShader = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = vertexShader && fragmentShader && gl.createProgram();
    if (!program) return undefined;
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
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
    const uTex = gl.getUniformLocation(program, '_Tex');
    const uTime = gl.getUniformLocation(program, '_Time');
    const uOpacity = gl.getUniformLocation(program, '_Opacity');

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawGreenScreenEmblem());

    let raf = 0;
    const start = performance.now();

    const render = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(aUV);
      gl.vertexAttribPointer(aUV, 2, gl.FLOAT, false, 20, 12);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTex, 0);
      gl.uniform1f(uTime, (performance.now() - start) / 1000);
      gl.uniform1f(uOpacity, live.current);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
