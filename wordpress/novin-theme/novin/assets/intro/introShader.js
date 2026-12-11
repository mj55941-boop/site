/* Vertex + fragment shaders ported from the reference opening: a depth-driven
   transition from the night view of the gate to its dusk view, with drifting fog
   and a grain/vignette finish. `_Progress` carries the colour change, `_Push`
   the slow camera push used by the scroll journey. */

export const INTRO_VERTEX_SHADER = `
attribute vec3 aPos;
attribute vec2 aUV0;

uniform float _AspectRatio;
uniform float _TextureAspect;
uniform float _Progress;

varying vec2 vUV;

void main(void) {
  gl_Position = vec4(aPos, 1.0);

  // textures upload with row 0 at the bottom, so flip the quad back upright
  vUV = vec2(aUV0.x, 1. - aUV0.y) - .5;
  vUV *= mix(1., _Progress, .2);

  vUV = _AspectRatio > _TextureAspect
    ? vec2(vUV.x, vUV.y * _TextureAspect / _AspectRatio)
    : vec2(vUV.x * _AspectRatio / _TextureAspect, vUV.y);

  vUV += .5;
}
`;

export const INTRO_FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D _Start;
uniform sampler2D _End;
uniform highp sampler2D _Depth;

uniform highp float _Progress;
uniform highp float _Global;
uniform highp float _Push;
uniform highp float _Time;
uniform float _Frame;

varying vec2 vUV;

#define _Frequency 8.
#define _DetailFrequency 6.
#define _TemporalFrequency 0.11
#define _Falloff 0.55
#define _Twist 0.75
#define _Detail 0.5
#define _Contrast 0.4

#define m3GA mat3(-0.7373688220977783, 0.4562871754169464, 0.49808549880981445, 0, -0.7373688220977783, 0.6754903197288513, 0.6754903197288513, 0.49808549880981445, 0.5437127947807312)

highp float hash13(highp vec3 p3) {
  p3 = fract(p3 * .1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 posteffects(vec3 col, vec2 uv) {
  vec2 uv2 = uv - .5;
  col *= (1. - dot(uv2, uv2));
  col += (hash13(vec3(gl_FragCoord.xy, _Frame)) - 0.33) * 0.05;
  return clamp(col, vec3(0.), vec3(1.));
}

vec3 twistedSineNoise(vec3 q) {
  float a = 1.;
  vec3 sum = vec3(0.);
  for (int i = 0; i < 8; i++) {
    q = m3GA * q;
    vec3 s = sin(q.zxy / a) * a;
    q += s * _Twist;
    sum += s;
    a *= _Falloff;
  }
  return sum;
}

float fogNoise(vec2 uv) {
  vec3 p = vec3(uv * _Frequency, _Time * _TemporalFrequency);
  p.x += -_Time * 0.1;

  vec3 n = twistedSineNoise(p);
  n += sin(n * _DetailFrequency) * _Detail;
  float a = (n.x + n.y + n.z) * _Contrast + 0.5;

  return max(a, 0.);
}

vec3 sqr(vec3 a) {
  return a * a;
}

void main(void) {
  float depth = pow(texture2D(_Depth, vUV).r, 1.5);

  // camera push: the far field travels further than the near field
  vec2 pushed = (vUV - .5) * (1.0 - _Push * 0.5 * (1.0 - depth)) + .5;

  vec3 start = sqr(texture2D(_Start, pushed).rgb);
  vec3 end = sqr(texture2D(_End, pushed).rgb);

  // _Global runs across the whole opening (light rises, fog clears), _Progress
  // across the current pair of stills, so every scene change cross-dissolves
  // without dragging the whole image back down to black.
  float colorprogress = smoothstep(.45, 1., _Global);
  float fadeprogress = smoothstep(0., .08, _Progress);
  float blackprogress = .55 + .45 * smoothstep(0., .12, _Global);
  float darkprogress = .35 + .65 * smoothstep(0., .16, _Global);
  float fogprogress = smoothstep(.34, .08, _Global);

  vec3 col = mix(start, end, smoothstep(.12, .88, _Progress)) * darkprogress * blackprogress;

  float rdy = (vUV.y - .4) * .4;
  if (abs(rdy) < 0.00001) rdy = 0.00001;

  float dist = 100. * depth + 2.5;
  float fog = fogNoise(vUV + vec2(-.1 * _Progress, 0.)) * 0.1 * fogprogress;

  float a = mix(1. + fog, fog, fogprogress);
  float b = mix(.15 - fog, 1. - fog, 1. - fogprogress);
  float fogAmount = clamp((a / b) * exp(-2.5 * b) * (1.0 - exp(-dist * rdy * b)) / rdy, 0., .99) * fogprogress;

  vec3 fogColor = (.1 + (1. + fog) * mix(sqr(vec3(40. / 255., 60. / 255., 80. / 255.)), sqr(vec3(120. / 255., 140. / 255., 170. / 255.)), colorprogress)) * blackprogress;

  col = sqrt(mix(col, fogColor, fogAmount));
  col = posteffects(col, vUV);
  col = mix(vec3(37. / 255.), col, fadeprogress);

  gl_FragColor = vec4(col, 1.0);
}
`;
