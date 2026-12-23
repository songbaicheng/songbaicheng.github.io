var e=new WeakMap;function t(t,n){let r=window.visualViewport?.scale||1,i=Math.min(window.devicePixelRatio||1,2)*r,a=Math.max(t.clientWidth,1),o=Math.max(t.clientHeight,1),s=8192;if(n){let t=e.get(n);t===void 0&&(t=Math.min(s,n.getParameter(n.MAX_TEXTURE_SIZE),n.getParameter(n.MAX_RENDERBUFFER_SIZE)),e.set(n,t)),s=t}return Math.min(i,s/Math.max(a,o),Math.sqrt(16777216/(a*o)))}function n(e){let t=window.visualViewport,n=0,r=!1,i=()=>{n||r||(n=requestAnimationFrame(()=>{n=0,e()}))},a=new ResizeObserver(i);return window.addEventListener(`resize`,i,{passive:!0}),t?.addEventListener(`resize`,i,{passive:!0}),{observe(e,t){a.observe(e,t)},unobserve(e){a.unobserve(e)},disconnect(){r=!0,a.disconnect(),cancelAnimationFrame(n),window.removeEventListener(`resize`,i),t?.removeEventListener(`resize`,i)}}}function r(){return typeof navigator>`u`?!1:navigator.userAgentData?.platform===`Android`||/Android/i.test(navigator.userAgent)}function i(e,t){`content`in e?(e.setAttribute(`content`,`drawable`),t.setAttribute(`drawable`,``)):e.setAttribute(`layoutsubtree`,``)}var a=new WeakMap;function o(e){let t=performance.now(),n=a.get(e);if(n&&t-n.at<500)return n.layers;let r=[];for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor,n=1;if(!e||e===`transparent`)n=0;else{let t=/\/\s*([\d.]+)(%?)\s*\)$/.exec(e),r=/^rgba\(([^)]+)\)$/.exec(e);t?n=Number(t[1])/(t[2]?100:1):r&&(n=Number(r[1].split(`,`)[3]??1))}if(n>0&&(r.unshift(e),n>=1))break}return a.set(e,{at:t,layers:r}),r}function s(e,t,n,r=!1){if(r)for(let n of o(e))t.fillStyle=n,t.fillRect(0,0,e.width,e.height);let i=t.drawElementImage(n,0,0),a=e;i&&typeof a.updateElementGeometry==`function`&&a.updateElementGeometry(n,{canvasTransform:i})}function c(e,t){let n={};for(let r of Object.keys(t)){let i=t[r];n[r]=i===void 0?e[r]:i}return n}var l={point:.68,band:420,density:2,size:1.25,spread:220,gravity:.35,drift:.7,swirl:60,stagger:.7,fade:.85,settle:1.2,smoothing:.6},u=`
float hash (vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}`,d=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main () {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,f=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uContent;
uniform sampler2D uRowTex;
uniform vec2 uRes;
uniform float uDensity;
uniform float uRowCount;
uniform float uStagger;
uniform float uMaxX;
uniform float uCover;
uniform float uScroll;
uniform float uWinStart;
uniform vec3 uBg;
${u}
void main () {
  vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
  vec2 cell = floor(vec2(px.x, px.y + uScroll) / uDensity);
  float h1 = hash(cell);
  float d = h1 * uStagger;
  int row = int(clamp(cell.y - uWinStart, 0.0, uRowCount - 1.0));
  float p = texelFetch(uRowTex, ivec2(row, 0), 0).r;
  float t = clamp((p - d) / max(1.0 - d, 1e-3), 0.0, 1.0);
  float vis = step(0.9995, t) * step(px.x, uMaxX * uRes.x);
  vec4 tex = texture(uContent, vec2(vUv.x, 1.0 - vUv.y));
  outColor = vec4(mix(uBg, tex.rgb, vis * tex.a), uCover);
}`,ee=`#version 300 es
precision highp float;
uniform sampler2D uRowTex;
uniform vec2 uRes;
uniform vec2 uGrid;
uniform float uDensity;
uniform float uStagger;
uniform float uSpread;
uniform float uGravity;
uniform float uDrift;
uniform float uSwirl;
uniform float uTime;
uniform float uFade;
uniform float uSize;
uniform float uDpr;
uniform float uMaxX;
uniform float uLag;
uniform float uScroll;
uniform float uWinStart;
out vec2 vCenter;
out float vSize;
out float vAlpha;
out float vLod;
out float vMerge;
${u}
void main () {
  float fid = float(gl_VertexID);
  vec2 local = vec2(mod(fid, uGrid.x), floor(fid / uGrid.x));
  vec2 cell = vec2(local.x, local.y + uWinStart);
  float h1 = hash(cell);
  float h2 = hash(cell + vec2(1.7, 9.1));
  float h3 = hash(cell + vec2(5.5, 2.9));
  float h4 = hash(cell + vec2(8.4, 4.2));
  float d = h1 * uStagger;
  vec2 home = vec2(
    (cell.x + 0.5) * uDensity,
    (cell.y + 0.5) * uDensity - uScroll
  );
  int row = int(clamp(local.y, 0.0, uGrid.y - 1.0));
  float p = texelFetch(uRowTex, ivec2(row, 0), 0).r;
  float t = clamp((p - d) / max(1.0 - d, 1e-3), 0.0, 1.0);
  float e = 1.0 - pow(1.0 - t, 3.0);
  float vis = (1.0 - step(0.9995, t))
    * step(home.x, uMaxX * uRes.x)
    * step(home.y, uRes.y)
    * step(-uDensity, home.y);
  if (vis < 0.5) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    vCenter = vec2(0.0);
    vSize = 0.0;
    vAlpha = 0.0;
    vLod = 0.0;
    vMerge = 0.0;
    return;
  }
  vec2 dir = normalize(vec2(h2 - 0.5, h3 - 0.5) + vec2(1e-4, 0.0));
  float reach = 0.08 + 0.92 * pow(h4, 2.4);
  vec2 off = dir * uSpread * reach;
  off.y += uGravity * uSpread * (0.25 + 0.75 * h4);
  vec2 scat = home + off;
  vec2 pos = mix(scat, home, e);
  vec2 perp = vec2(-dir.y, dir.x);
  pos += perp * (h2 - 0.5) * 2.0 * uSwirl * sin(e * 3.14159);
  float tt = uTime * uDrift;
  float amp = (1.0 - e) * (uSpread * 0.05 + 2.5);
  pos += vec2(
    sin(tt * (4.0 + 5.0 * h2) + h3 * 40.0),
    cos(tt * (3.5 + 5.5 * h3) + h2 * 40.0)
  ) * amp;
  pos.y += uLag * (1.0 - e) * (0.5 + 0.5 * h4);
  pos += vec2(h4 - 0.5, h1 - 0.5) * uDensity * 3.0
    * (1.0 - smoothstep(0.5, 0.85, t));
  float grow = smoothstep(0.55, 1.0, e);
  float sizeCss = mix(uSize, uDensity * 1.3, grow);
  vCenter = home;
  vSize = sizeCss;
  vAlpha = mix(uFade, 1.0, e);
  vLod = (1.0 - e) * 1.5;
  vMerge = smoothstep(0.75, 0.97, t);
  gl_Position = vec4(
    pos.x / uRes.x * 2.0 - 1.0,
    1.0 - pos.y / uRes.y * 2.0,
    0.0,
    1.0
  );
  gl_PointSize = max(sizeCss * uDpr, 1.0);
}`,te=`#version 300 es
precision highp float;
uniform sampler2D uContent;
uniform vec2 uRes;
in vec2 vCenter;
in float vSize;
in float vAlpha;
in float vLod;
in float vMerge;
out vec4 outColor;
void main () {
  vec2 o = gl_PointCoord - 0.5;
  vec2 uv = clamp((vCenter + o * vSize) / uRes, 0.0, 1.0);
  vec4 tex = textureLod(uContent, uv, vLod);
  float circle = 1.0 - smoothstep(0.25, 0.5, length(o));
  float mask = mix(circle, 1.0, vMerge);
  float a = vAlpha * mask * tex.a;
  if (a < 0.01) discard;
  outColor = vec4(tex.rgb, a);
}`;function p(){if(typeof document>`u`||r())return!1;let e=document.createElement(`canvas`),t=e.getContext(`2d`);return!!(t&&typeof t.drawElementImage==`function`&&typeof e.requestPaint==`function`)}function m(e,a={}){let o={...l,...c(l,a)},{source:u,content:p,output:m}=e,h=u.getContext(`2d`),ne=u,g=!!(!r()&&u.contains(p)&&h&&typeof h.drawElementImage==`function`&&typeof ne.requestPaint==`function`);if(!g)return null;let _=m.getContext(`webgl2`,{alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!1});if(!_||_.isContextLost())return null;i(u,p);let v=!1,re=()=>{};g&&(ne.onpaint=()=>{try{h.reset(),s(u,h,p),v=!0,re()}catch{}});function ie(e,t){let n=_.createShader(e);return _.shaderSource(n,t),_.compileShader(n),_.getShaderParameter(n,_.COMPILE_STATUS)||console.error(`ParticleScroll shader error:`,_.getShaderInfoLog(n)),n}function ae(e,t){let n=ie(_.VERTEX_SHADER,e),r=ie(_.FRAGMENT_SHADER,t),i=_.createProgram();_.attachShader(i,n),_.attachShader(i,r),_.linkProgram(i);let a={},o=_.getProgramParameter(i,_.ACTIVE_UNIFORMS);for(let e=0;e<o;e++){let t=_.getActiveUniform(i,e);a[t.name]=_.getUniformLocation(i,t.name)}return{program:i,vert:n,frag:r,uniforms:a}}let y=ae(d,f),b=ae(ee,te),x=_.createVertexArray();_.bindVertexArray(x);let S=_.createBuffer();_.bindBuffer(_.ARRAY_BUFFER,S),_.bufferData(_.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),_.STATIC_DRAW),_.enableVertexAttribArray(0),_.vertexAttribPointer(0,2,_.FLOAT,!1,0,0);let oe=_.createVertexArray(),se=_.createTexture();_.bindTexture(_.TEXTURE_2D,se),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MIN_FILTER,_.LINEAR_MIPMAP_LINEAR),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MAG_FILTER,_.LINEAR),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.CLAMP_TO_EDGE),_.texImage2D(_.TEXTURE_2D,0,_.RGBA,1,1,0,_.RGBA,_.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),_.generateMipmap(_.TEXTURE_2D);let ce=1,C=_.createTexture();_.bindTexture(_.TEXTURE_2D,C),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MIN_FILTER,_.NEAREST),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MAG_FILTER,_.NEAREST),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.CLAMP_TO_EDGE);let w=new Float32Array,le=new Float32Array,ue=!1,de=!1,T=[0,0,0],fe=document.createElement(`canvas`);fe.width=fe.height=1;let E=fe.getContext(`2d`,{willReadFrequently:!0});function pe(){if(!E)return;let e=p;for(;e;){let t=getComputedStyle(e).backgroundColor;if(t&&t!==`transparent`){E.clearRect(0,0,1,1),E.fillStyle=t,E.fillRect(0,0,1,1);let[e,n,r,i]=E.getImageData(0,0,1,1).data;if(i>0){T=[e/255,n/255,r/255];return}}e=e.parentElement}T=[0,0,0]}function D(){let e=t(m,_),n=Math.max(1,Math.round(m.clientWidth*e)),r=Math.max(1,Math.round(m.clientHeight*e));if((m.width!==n||m.height!==r)&&(m.width=n,m.height=r),ce=Math.min(1,Math.max(.05,p.clientWidth/Math.max(m.clientWidth,1))),g){let t=Math.max(1,Math.round(u.clientWidth*e)),n=Math.max(1,Math.round(u.clientHeight*e));(u.width!==t||u.height!==n)&&(u.width=t,u.height=n),ne.requestPaint()}}let O=window.matchMedia(`(prefers-reduced-motion: reduce)`),k=O.matches,A=0,j=!1,M=0,N=!1,P=p.scrollTop;D(),pe();function F(){g&&v&&(v=!1,N=!0,pe(),_.bindTexture(_.TEXTURE_2D,se),_.texImage2D(_.TEXTURE_2D,0,_.RGBA,_.RGBA,_.UNSIGNED_BYTE,u),_.generateMipmap(_.TEXTURE_2D))}function I(e){if(k||!j)return 1;let t=Math.max(m.clientHeight,1),n=Math.max(o.band,1),r=p.scrollHeight-p.clientHeight,i=Math.min(Math.max(o.point,0),1)*t;if(r<=1)i=t+n;else{let e=Math.min(Math.max((P-(r-t*.5))/(t*.5),0),1);i+=(t+n-i)*e*e}let a=e-P;return Math.min(Math.max((i+n-a)/n,0),1)}function L(e,t,n,r){let i=Math.max(1,Math.ceil(p.scrollHeight/t));if(w.length!==i){let e=new Float32Array(i);for(let n=0;n<i;n++)e[n]=I((n+.5)*t);w=e}le.length!==r&&(le=new Float32Array(r)),ue=!1;let a=1,s=Math.max(o.settle,.05);for(let o=0;o<i;o++){let i=I((o+.5)*t),c=w[o],l=o>=n-4&&o<n+r+4;c!==i&&(k||!l?c=i:(c=c<i?Math.min(c+e/s,i):Math.max(c-e/(s*.6),i),c!==i&&(ue=!0)),w[o]=c),l&&c<a&&(a=c)}de=a>=.9995,le.fill(1);let c=Math.min(Math.max(n,0),i),l=Math.min(n+r,i);l>c&&le.set(w.subarray(c,l),c-n),_.bindTexture(_.TEXTURE_2D,C),_.texImage2D(_.TEXTURE_2D,0,_.R32F,r,1,0,_.RED,_.FLOAT,le)}function me(e){F();let t=Math.max(m.clientWidth,1),n=Math.max(m.clientHeight,1),r=m.width/t,i=Math.max(Math.max(o.density,1),Math.sqrt(t*n/8e5)),a=p.scrollTop,s=Math.ceil(t/i),c=Math.floor(a/i),l=Math.ceil(n/i)+2,u=Math.min(Math.max(o.stagger,0),.95);L(e,i,c,l),_.bindFramebuffer(_.FRAMEBUFFER,null),_.viewport(0,0,m.width,m.height),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,C),_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,se),_.disable(_.BLEND),_.useProgram(y.program),_.bindVertexArray(x),_.uniform1i(y.uniforms.uContent,0),_.uniform1i(y.uniforms.uRowTex,1),_.uniform2f(y.uniforms.uRes,t,n),_.uniform1f(y.uniforms.uDensity,i),_.uniform1f(y.uniforms.uRowCount,l),_.uniform1f(y.uniforms.uStagger,u),_.uniform1f(y.uniforms.uMaxX,ce),_.uniform1f(y.uniforms.uCover,+!!g),_.uniform1f(y.uniforms.uScroll,a),_.uniform1f(y.uniforms.uWinStart,c),_.uniform3f(y.uniforms.uBg,T[0],T[1],T[2]),_.drawArrays(_.TRIANGLE_STRIP,0,4),g&&!de&&(_.enable(_.BLEND),_.blendFuncSeparate(_.SRC_ALPHA,_.ONE_MINUS_SRC_ALPHA,_.ZERO,_.ONE),_.useProgram(b.program),_.bindVertexArray(oe),_.uniform1i(b.uniforms.uRowTex,1),_.uniform2f(b.uniforms.uRes,t,n),_.uniform2f(b.uniforms.uGrid,s,l),_.uniform1f(b.uniforms.uDensity,i),_.uniform1f(b.uniforms.uStagger,u),_.uniform1f(b.uniforms.uSpread,Math.max(o.spread,0)),_.uniform1f(b.uniforms.uGravity,Math.min(Math.max(o.gravity,-1),1)),_.uniform1f(b.uniforms.uDrift,Math.max(o.drift,0)),_.uniform1f(b.uniforms.uSwirl,Math.max(o.swirl,0)),_.uniform1f(b.uniforms.uTime,A),_.uniform1f(b.uniforms.uFade,Math.min(Math.max(o.fade,0),1)),_.uniform1f(b.uniforms.uSize,Math.max(o.size,.5)),_.uniform1f(b.uniforms.uDpr,r),_.uniform1f(b.uniforms.uMaxX,ce),_.uniform1i(b.uniforms.uContent,0),_.uniform1f(b.uniforms.uLag,U),_.uniform1f(b.uniforms.uScroll,a),_.uniform1f(b.uniforms.uWinStart,c),_.drawArrays(_.POINTS,0,s*l),_.bindVertexArray(x),_.disable(_.BLEND))}let R=0,z=performance.now(),B=!1,V=!1,H=!0,U=0,he=p.scrollTop;function W(e){if(B)return;if(!H){V=!1;return}let t=Math.min((e-z)/1e3,1/30);z=e,A+=t;let n=p.scrollTop;U+=n-he,he=n,U*=Math.exp(-t/.22),U=Math.min(Math.max(U,-400),400),(k||Math.abs(U)<.1)&&(U=0),j||(k||!g?j=!0:N&&(M+=t,M>=1&&(j=!0)));let r=o.smoothing,i=k||r<=0?1:1-Math.exp(-t/Math.max(r,1e-4));if(P+=(n-P)*i,Math.abs(n-P)<.5&&(P=n),me(t),!v&&P===n&&!ue&&de&&j&&U===0){V=!1;return}R=requestAnimationFrame(W)}function G(){B||V||!H||(V=!0,z=performance.now(),R=requestAnimationFrame(W))}re=G,G();function K(){g&&ne.requestPaint(),G()}p.addEventListener(`scroll`,K,{passive:!0});function ge(){k=O.matches,G()}O.addEventListener(`change`,ge);let q=n(()=>{D(),G()});q.observe(m),q.observe(p);let J=!0;function Y(){H=J&&document.visibilityState!==`hidden`,H?G():V&&=(cancelAnimationFrame(R),!1)}let X=new IntersectionObserver(e=>{J=e[e.length-1]?.isIntersecting??!0,Y()});return document.addEventListener(`visibilitychange`,Y),X.observe(m),{setOptions(e){e=c(l,e),Object.entries(e).some(([e,t])=>o[e]!==t)&&(Object.assign(o,e),G())},resize(){D(),G()},destroy(){B=!0,cancelAnimationFrame(R),p.removeEventListener(`scroll`,K),q.disconnect(),X.disconnect(),document.removeEventListener(`visibilitychange`,Y),O.removeEventListener(`change`,ge),_.deleteTexture(se),_.deleteTexture(C),_.deleteProgram(y.program),_.deleteProgram(b.program),_.deleteShader(y.vert),_.deleteShader(y.frag),_.deleteShader(b.vert),_.deleteShader(b.frag),_.deleteBuffer(S),_.deleteVertexArray(x),_.deleteVertexArray(oe),g&&(ne.onpaint=null)}}}var h={charset:`ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z*+-<>¦=:.`,cell:15,color:[.267,.455,1],headColor:[.169,.416,1],speed:.2,speedVariance:.5,density:.15,trail:.65,glow:1.75,mutate:0,flicker:0,layers:2,dim:.5,light:2.8,lightRadius:240,lightHeight:172,relief:.05,stir:.7,stirRadius:260,settle:.9},ne=`#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main () {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,g=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uContent;
uniform sampler2D uAtlas;
uniform sampler2D uWake;
uniform vec2 uResolution;
uniform float uTime;
uniform float uCell;
uniform float uGlyphCount;
uniform float uAtlasGrid;
uniform vec3 uColor;
uniform vec3 uHeadColor;
uniform float uSpeed;
uniform float uSpeedVar;
uniform float uDensity;
uniform float uTrail;
uniform float uGlow;
uniform float uMutate;
uniform float uFlicker;
uniform float uLayers;
uniform float uDim;
uniform float uLight;
uniform float uLightRadius;
uniform float uLightHeight;
uniform float uRelief;
uniform float uStir;
uniform float uScroll;
uniform float uPageLum;
uniform float uHasContent;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float glyphMask(vec2 px, float cell, float seed) {
  vec2 id = floor(px / cell);
  vec2 f = fract(px / cell);
  f = f * 0.74 + 0.13;
  f.x = 1.0 - f.x;
  float tick = floor(uTime * uMutate * 1.6 + hash21(id + seed) * 9.0);
  float idx = floor(
    hash21(id * 1.71 + vec2(seed + tick * 7.31, tick * 0.613)) * uGlyphCount
  );
  float gx = mod(idx, uAtlasGrid);
  float gy = floor(idx / uAtlasGrid);
  vec2 auv = (vec2(gx, gy) + f) / uAtlasGrid;
  return texture(uAtlas, auv).a;
}

float colSpeed(float col, float seed) {
  float variance = mix(0.35, 1.0, hash11(col * 0.37 + seed + 3.1));
  return uSpeed * mix(1.0, variance, uSpeedVar) * 0.5;
}

float colOffset(float col, float seed) {
  return hash11(col * 1.713 + seed) * 9.0;
}

vec2 wakeAt(float xpx) {
  float u = clamp(xpx / max(uResolution.x, 1.0), 0.0, 1.0);
  return texture(uWake, vec2(u, 0.5)).rg;
}

float lum(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main () {
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y + uScroll);
  vec2 cuv = vec2(vUv.x, 1.0 - vUv.y);
  float yn = 1.0 - frag.y / uResolution.y;

  const float scales[3] = float[3](1.0, 1.5, 2.2);
  const float weights[3] = float[3](1.0, 0.45, 0.22);
  const float seeds[3] = float[3](0.0, 19.7, 41.3);

  float g = 0.0;
  float headG = 0.0;
  for (int l = 0; l < 3; l++) {
    if (float(l) >= uLayers) break;
    float cell = uCell * scales[l];
    float col = floor(frag.x / cell);
    float sp = colSpeed(col, seeds[l]);
    float off = colOffset(col, seeds[l]);
    vec2 wk = uStir > 0.0 ? wakeAt((col + 0.5) * cell) : vec2(0.0);
    float exc = uStir * wk.y;
    float T = uTime * sp + off + sp * wk.x;
    float phase = fract(yn + T);
    float cyc = floor(yn + T);
    float gate = step(hash21(vec2(col, cyc) + seeds[l]), uDensity);
    float b = clamp(uTrail / (phase * 22.0), 0.0, 1.3) - 0.04;
    if (b <= 0.0 || gate < 0.5) continue;
    float flick = 1.0 + uFlicker * 0.6 *
      sin(uTime * 14.0 + hash21(vec2(col, cyc)) * 40.0 + phase * 30.0);
    float m = glyphMask(frag, cell, seeds[l] + cyc * 0.173);
    float cellYn = cell / uResolution.y;
    float head = 1.0 - smoothstep(0.0, cellYn * 1.2, phase);
    g += m * b * flick * weights[l] * (1.0 + head * uGlow * 1.4) *
      (1.0 + exc * 1.6);
    headG += m * head * weights[l] * uGlow * (1.0 + exc * 1.1);
  }
  g = max(g, 0.0);

  if (uHasContent < 0.5) {
    vec3 rainCol = mix(uColor, uHeadColor, clamp(headG, 0.0, 1.0));
    float a = clamp(g, 0.0, 1.0);
    outColor = vec4(rainCol * a, a);
    return;
  }

  vec2 e = vec2(3.0, 0.0) / uResolution;
  vec4 content = texture(uContent, cuv);
  float lC = lum(content.rgb);
  float lX1 = lum(texture(uContent, clamp(cuv - e.xy, 0.0, 1.0)).rgb);
  float lX2 = lum(texture(uContent, clamp(cuv + e.xy, 0.0, 1.0)).rgb);
  float lY1 = lum(texture(uContent, clamp(cuv - e.yx, 0.0, 1.0)).rgb);
  float lY2 = lum(texture(uContent, clamp(cuv + e.yx, 0.0, 1.0)).rgb);
  vec3 N = normalize(vec3(
    -(lX2 - lX1) * uRelief * 4.0,
    -(lY2 - lY1) * uRelief * 4.0,
    1.0
  ));
  float reliefMix = clamp(uRelief, 0.0, 1.0);
  vec2 e2 = vec2(30.0, 0.0) / uResolution;
  float bgL = (lC
    + lum(texture(uContent, clamp(cuv - e2.xy, 0.0, 1.0)).rgb)
    + lum(texture(uContent, clamp(cuv + e2.xy, 0.0, 1.0)).rgb)
    + lum(texture(uContent, clamp(cuv - e2.yx, 0.0, 1.0)).rgb)
    + lum(texture(uContent, clamp(cuv + e2.yx, 0.0, 1.0)).rgb)) * 0.2;
  float bright = smoothstep(0.55, 0.8, uPageLum) * smoothstep(0.2, 0.45, bgL);

  float lightSum = 0.0;
  float sigma2 = uLightRadius * uLightRadius * 0.5;
  float reach = uLightRadius * 1.6;
  float stride = max(1.0, ceil((uLightRadius * 1.7) / (uCell * 12.0)));
  float baseCol = floor(floor(frag.x / uCell) / stride);
  for (int o = -12; o <= 12; o++) {
    float c = (baseCol + float(o)) * stride;
    if (c < 0.0) continue;
    float dx = (c + 0.5) * uCell - frag.x;
    float wx = 1.0 - smoothstep(reach * 0.7, reach, abs(dx));
    if (wx <= 0.0) continue;
    float sp = colSpeed(c, 0.0);
    float off = colOffset(c, 0.0);
    vec2 wk = uStir > 0.0 ? wakeAt((c + 0.5) * uCell) : vec2(0.0);
    float lampBoost = 1.0 + uStir * wk.y * 1.4;
    float T = uTime * sp + off + sp * wk.x;
    float s = 1.0 - frag.y / uResolution.y + T;
    float k0 = floor(s);
    for (int h = 0; h < 2; h++) {
      float k = k0 + float(h);
      float gate = step(hash21(vec2(c, k)), uDensity);
      if (gate < 0.5) continue;
      float lamp = 0.6 + 0.4 * hash11(c * 3.97 + k * 0.713);
      float headDocY = (1.0 - (k - T)) * uResolution.y;
      vec3 dv = vec3(dx, headDocY - frag.y, uLightHeight);
      float d2 = dot(dv, dv);
      float att = exp(-d2 / sigma2);
      vec3 L = dv * inversesqrt(max(d2, 1.0));
      float dif = mix(1.0, 0.25 + 0.75 * max(dot(N, L), 0.0), reliefMix);
      lightSum += att * dif * wx * lamp * lampBoost;
    }
  }
  float ls = lightSum * uLight * (0.6 + 0.4 * uGlow);
  float lit = 2.2 * ls / (ls + 1.1);

  float dimEff = uDim * (1.0 - bright);
  float shade = mix(
    clamp(1.0 - dimEff, 0.0, 1.0),
    1.0,
    smoothstep(0.0, 1.0, lit)
  );
  vec3 col = content.rgb * shade;
  col += uColor * lit * 0.14 * (1.0 - lC * 0.75) * (1.0 - bright);
  col += uColor * clamp(lit - 1.0, 0.0, 1.0) * 0.1 * (1.0 - bright);

  vec3 glyphCol = mix(uColor, uColor * 0.24 + vec3(0.02), lC * (1.0 - bright));
  glyphCol = mix(glyphCol, uHeadColor, clamp(headG, 0.0, 1.0));
  glyphCol = mix(glyphCol, vec3(1.0), bright * clamp(headG - 0.6, 0.0, 0.4));
  float gA = clamp(g, 0.0, 1.0);
  float knock = gA * mix(mix(0.3, 0.88, lC), 1.0, bright);
  float paint = min(g, 1.5) * mix(1.0, mix(0.92, 1.0, bright), lC);
  col = col * (1.0 - knock) + glyphCol * paint;

  float alpha = max(content.a, gA);
  col = clamp(col, vec3(0.0), vec3(alpha));
  outColor = vec4(col, alpha);
}`;function _(){if(typeof document>`u`||r())return!1;let e=document.createElement(`canvas`),t=e.getContext(`2d`);return!!(t&&typeof t.drawElementImage==`function`&&typeof e.requestPaint==`function`)}function v(e){let t=Array.from(new Set(Array.from(e))).filter(e=>e.trim().length>0);t.length===0&&t.push(`0`,`1`);let n=t.length,r=Math.max(Math.ceil(Math.sqrt(n)),1),i=document.createElement(`canvas`);i.width=r*64,i.height=r*64;let a=i.getContext(`2d`);a.clearRect(0,0,i.width,i.height),a.fillStyle=`#ffffff`,a.textAlign=`center`,a.textBaseline=`middle`,a.font=`600 46px ui-monospace, SFMono-Regular, Menlo, monospace`;for(let e=0;e<n;e++){let n=(e%r+.5)*64,i=(Math.floor(e/r)+.5)*64;a.fillText(t[e],n,i)}return{canvas:i,count:n,grid:r}}function re(e,a={}){let o={...h,...c(h,a)},{source:l,content:u,output:d}=e,f=d.getContext(`webgl2`,{alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!0});if(!f||f.isContextLost())return null;let ee=l.getContext(`2d`),te=l,p=!!(!r()&&l.contains(u)&&ee&&typeof ee.drawElementImage==`function`&&typeof te.requestPaint==`function`);p&&i(l,u);let m=!1,_=0,re=()=>{};function ie(){try{let e=document.createElement(`canvas`);e.width=e.height=1;let t=e.getContext(`2d`,{willReadFrequently:!0});if(!t)return 0;let n=u;for(;n instanceof Element;){let e=getComputedStyle(n).backgroundColor;if(e&&e!==`transparent`){t.clearRect(0,0,1,1),t.fillStyle=e,t.fillRect(0,0,1,1);let n=t.getImageData(0,0,1,1).data;if(n[3]>128)return(.2126*n[0]+.7152*n[1]+.0722*n[2])/255}n=n.parentElement}}catch{}return 0}p&&(te.onpaint=()=>{try{ee.reset(),s(l,ee,u),m=!0,re()}catch{}});function ae(e,t){let n=f.createShader(e);return f.shaderSource(n,t),f.compileShader(n),f.getShaderParameter(n,f.COMPILE_STATUS)||console.error(`GlyphRain shader error:`,f.getShaderInfoLog(n)),n}let y=ae(f.VERTEX_SHADER,ne),b=ae(f.FRAGMENT_SHADER,g),x=f.createProgram();f.attachShader(x,y),f.attachShader(x,b),f.linkProgram(x);let S={},oe=f.getProgramParameter(x,f.ACTIVE_UNIFORMS);for(let e=0;e<oe;e++){let t=f.getActiveUniform(x,e);S[t.name]=f.getUniformLocation(x,t.name)}let se=f.createBuffer();f.bindBuffer(f.ARRAY_BUFFER,se),f.bufferData(f.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),f.STATIC_DRAW),f.enableVertexAttribArray(0),f.vertexAttribPointer(0,2,f.FLOAT,!1,0,0);let ce=f.createTexture();f.bindTexture(f.TEXTURE_2D,ce),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,1,1,0,f.RGBA,f.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));let C=f.createTexture(),w=1,le=1,ue=``;function de(){if(o.charset===ue)return;ue=o.charset;let e=v(o.charset);w=e.count,le=e.grid,f.bindTexture(f.TEXTURE_2D,C),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR_MIPMAP_LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,e.canvas),f.generateMipmap(f.TEXTURE_2D)}de();let T=1;function fe(){T=t(d,f);let e=Math.max(1,Math.round(d.clientWidth*T)),n=Math.max(1,Math.round(d.clientHeight*T));if((d.width!==e||d.height!==n)&&(d.width=e,d.height=n),p){let e=Math.max(1,Math.round(l.clientWidth*T)),t=Math.max(1,Math.round(l.clientHeight*T));(l.width!==e||l.height!==t)&&(l.width=e,l.height=t),te.requestPaint()}}fe();function E(){p&&m&&(m=!1,_=ie(),f.bindTexture(f.TEXTURE_2D,ce),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,l),ee.clearRect(0,0,l.width,l.height))}let pe=7.3,D=new Float32Array(256),O=new Float32Array(512),k=!1,A=!1,j=0,M=!1,N=f.createTexture();f.bindTexture(f.TEXTURE_2D,N),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.NEAREST),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.NEAREST),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RG32F,256,1,0,f.RG,f.FLOAT,O);function P(){return Math.min(Math.max(o.stir,0),1)}function F(){let e=Math.max(d.clientWidth,1),t=Math.min(Math.max(o.stirRadius,8),2e3);return Math.max(t/e,1/256)}function I(e){let t=P(),n=Math.min(Math.max(o.settle,.05),8),r=Math.exp(-e/n),i=F(),a=t>.001&&!U,s=a&&M,c=!1;for(let n=0;n<256;n++){let o=D[n]*r;if(s){let e=Math.abs((n+.5)/256-j)/i;if(e<1){let t=1-e,n=t*t*(3-2*t);n>o&&(o=n)}}o<1e-4&&(o=0),D[n]=o,o>0&&(c=!0,a&&(O[n*2]+=e*t*2.2*o,A=!0)),O[n*2+1]=o}(c||k)&&(k=c,f.bindTexture(f.TEXTURE_2D,N),f.texSubImage2D(f.TEXTURE_2D,0,0,0,256,1,f.RG,f.FLOAT,O))}function L(){E(),f.useProgram(x),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,ce),f.uniform1i(S.uContent,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,C),f.uniform1i(S.uAtlas,1),f.activeTexture(f.TEXTURE2),f.bindTexture(f.TEXTURE_2D,N),f.uniform1i(S.uWake,2),f.uniform2f(S.uResolution,d.width,d.height),f.uniform1f(S.uTime,pe),f.uniform1f(S.uCell,Math.min(Math.max(o.cell,8),64)*T),f.uniform1f(S.uGlyphCount,w),f.uniform1f(S.uAtlasGrid,le),f.uniform3f(S.uColor,o.color[0],o.color[1],o.color[2]),f.uniform3f(S.uHeadColor,o.headColor[0],o.headColor[1],o.headColor[2]),f.uniform1f(S.uSpeed,Math.min(Math.max(o.speed,.05),3)),f.uniform1f(S.uSpeedVar,Math.min(Math.max(o.speedVariance,0),1)),f.uniform1f(S.uDensity,Math.min(Math.max(o.density,0),1)),f.uniform1f(S.uTrail,Math.min(Math.max(o.trail,.2),3)),f.uniform1f(S.uGlow,Math.min(Math.max(o.glow,0),3)),f.uniform1f(S.uMutate,Math.min(Math.max(o.mutate,0),4)),f.uniform1f(S.uFlicker,Math.min(Math.max(o.flicker,0),1)),f.uniform1f(S.uLayers,Math.round(Math.min(Math.max(o.layers,1),3))),f.uniform1f(S.uDim,Math.min(Math.max(o.dim,0),1)),f.uniform1f(S.uLight,Math.min(Math.max(o.light,0),3)),f.uniform1f(S.uLightRadius,Math.min(Math.max(o.lightRadius,20),600)*T),f.uniform1f(S.uLightHeight,Math.max(o.lightHeight,4)*T),f.uniform1f(S.uRelief,Math.min(Math.max(o.relief,0),2)),f.uniform1f(S.uStir,A?P():0),f.uniform1f(S.uScroll,u.scrollTop*T),f.uniform1f(S.uPageLum,_),f.uniform1f(S.uHasContent,+!!p),f.bindFramebuffer(f.FRAMEBUFFER,null),f.viewport(0,0,d.width,d.height),f.drawArrays(f.TRIANGLE_STRIP,0,4)}let me=0,R=performance.now(),z=!1,B=!1,V=!0,H=window.matchMedia(`(prefers-reduced-motion: reduce)`),U=H.matches;function he(e){if(z)return;if(!V){B=!1;return}let t=Math.min((e-R)/1e3,1/30);if(R=e,U||(pe+=t),I(t),L(),U&&!m){B=!1;return}me=requestAnimationFrame(he)}function W(){z||B||!V||(B=!0,R=performance.now(),me=requestAnimationFrame(he))}re=W,W();function G(){if(U=H.matches,U){M=!1,D.fill(0);for(let e=0;e<256;e++)O[e*2+1]=0;k=!0}W()}H.addEventListener(`change`,G),u.addEventListener(`scroll`,W,{passive:!0});let K=d.parentElement??d;function ge(e){let t=d.getBoundingClientRect();return t.width<1?-1:(e.clientX-t.left)/t.width}function q(e){if(U)return;let t=ge(e);t<0||(j=t,M=!0,W())}function J(){M=!1}function Y(e){if(U||P()<=.001)return;let t=ge(e);if(t<0)return;j=t,M=!0;let n=F()*1.8;for(let e=0;e<256;e++){let r=Math.abs((e+.5)/256-t)/n;if(r>=1)continue;let i=1-r,a=i*i*(3-2*i);a>D[e]&&(D[e]=a)}W()}K.addEventListener(`pointermove`,q,{passive:!0}),K.addEventListener(`pointerleave`,J,{passive:!0}),K.addEventListener(`pointercancel`,J,{passive:!0}),K.addEventListener(`pointerdown`,Y,{passive:!0});let X=n(()=>{fe(),W()});X.observe(d),X.observe(u);let Z=!0;function Q(){V=Z&&document.visibilityState!==`hidden`,V?W():B&&=(cancelAnimationFrame(me),!1)}let $=new IntersectionObserver(e=>{Z=e[e.length-1]?.isIntersecting??!0,Q()});return document.addEventListener(`visibilitychange`,Q),$.observe(d),{setOptions(e){e=c(h,e);let t=!1;for(let[n,r]of Object.entries(e)){let e=o[n];if(Array.isArray(r)&&Array.isArray(e)){if(r.length!==e.length||r.some((t,n)=>t!==e[n])){t=!0;break}}else if(e!==r){t=!0;break}}Object.assign(o,e),t&&(de(),fe(),W())},resize(){fe(),W()},destroy(){z=!0,cancelAnimationFrame(me),X.disconnect(),$.disconnect(),document.removeEventListener(`visibilitychange`,Q),H.removeEventListener(`change`,G),u.removeEventListener(`scroll`,W),K.removeEventListener(`pointermove`,q),K.removeEventListener(`pointerleave`,J),K.removeEventListener(`pointercancel`,J),K.removeEventListener(`pointerdown`,Y),f.deleteTexture(ce),f.deleteTexture(C),f.deleteTexture(N),f.deleteProgram(x),f.deleteShader(y),f.deleteShader(b),f.deleteBuffer(se),p&&(te.onpaint=null)}}}var ie={point:.86,band:130,density:2,size:1.25,spread:110,gravity:.35,drift:.7,swirl:60,stagger:.7,fade:.85,settle:1.2,smoothing:.6},ae={cell:15,speed:.2,speedVariance:.5,density:.15,trail:.65,glow:1.75,mutate:0,flicker:0,layers:2,dim:.5,light:2.8,lightRadius:240,lightHeight:172,relief:.05,stir:.7,stirRadius:260,settle:.9,color:[.267,.455,1],headColor:[.169,.416,1]},y=null,b=new Set;function x(e,t){if(typeof Image>`u`||b.has(e)&&!t)return;b.add(e);let n=new Image;n.decoding=`async`,t&&n.addEventListener(`load`,t,{once:!0}),n.src=e}function S(){if(typeof document>`u`)return!1;try{let e=document.createElement(`canvas`).getContext(`webgl2`,{alpha:!0,depth:!1,stencil:!1,antialias:!1});return!e||e.isContextLost()?!1:(e.getExtension(`WEBGL_lose_context`)?.loseContext(),!0)}catch{return!1}}function oe(){return typeof window>`u`||typeof window.matchMedia!=`function`?!1:window.matchMedia(`(prefers-reduced-motion: reduce)`).matches}function se(e){let t=/url\((["']?)(.*?)\1\)/.exec(e);return t&&t[2]?t[2]:null}function ce(e){return typeof window>`u`?Promise.reject(Error(`AsciiSharks requires a browser environment`)):typeof window.__mountAsciiSharks==`function`?Promise.resolve(window.__mountAsciiSharks):y||(y=new Promise((t,n)=>{let r=document.querySelector(`script[data-home-atmosphere="ascii-sharks"]`),i=()=>{typeof window.__mountAsciiSharks==`function`?t(window.__mountAsciiSharks):(y=null,n(Error(`AsciiSharks runtime loaded without __mountAsciiSharks`)))};if(r){if(typeof window.__mountAsciiSharks==`function`){t(window.__mountAsciiSharks);return}r.addEventListener(`load`,i,{once:!0}),r.addEventListener(`error`,()=>{y=null,n(Error(`Failed to load ${e}`))},{once:!0});return}let a=document.createElement(`script`);a.src=e,a.async=!0,a.dataset.homeAtmosphere=`ascii-sharks`,a.addEventListener(`load`,i,{once:!0}),a.addEventListener(`error`,()=>{a.remove(),y=null,n(Error(`Failed to load ${e}`))},{once:!0}),document.head.appendChild(a)}),y)}function C(){let e=document.documentElement.dataset.theme;return e===`dark`?`dark`:e===`light`?`light`:document.documentElement.classList.contains(`dark`)||window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function w(e){return e===`dark`?`rgb(27, 27, 31)`:`rgb(255, 255, 255)`}function le(e){return e===`dark`?`rgb(17, 43, 69)`:`rgb(57, 63, 82)`}function ue(e){return new Promise(t=>{if(e.aborted){t(null);return}let n=0,r=()=>{n&&window.clearTimeout(n),t(null)};e.addEventListener(`abort`,r,{once:!0});let i=0,a=()=>{if(e.aborted){t(null);return}let o=document.querySelector(`.vp-page.vp-blog-home`),s=document.querySelector(`.vp-blog-hero`),c=document.querySelector(`.blog-page-wrapper`);if(o&&s&&c&&c.children.length>0){e.removeEventListener(`abort`,r),t({page:o,hero:s,blogWrapper:c});return}if(i+=1,i>150){e.removeEventListener(`abort`,r),t(null);return}n=window.setTimeout(a,50)};a()})}function de(e,t){return new Promise(n=>{if(t.aborted){n(!1);return}let r=window.setTimeout(()=>{t.removeEventListener(`abort`,i),n(!0)},e),i=()=>{window.clearTimeout(r),n(!1)};t.addEventListener(`abort`,i,{once:!0})})}var T=`a, button, input, textarea, select, [role='button'], [data-motion-component='card-swap'], [data-motion-component='stacked-metadata'], .csw-card, .csw-pill, .csw-editorial, .csw-host, .sma-shell, .smd-trigger, .vp-blogger-info, .vp-blog-infos, .vp-pagination-nav, .vp-footer-wrapper`;function fe(e){if(e.target instanceof Element&&e.target.closest(T))return!0;let t=typeof e.composedPath==`function`?e.composedPath():[];for(let e of t)if(e instanceof Element&&e.matches(T))return!0;return!1}async function E(e,t){if(typeof window>`u`||typeof document>`u`)return null;x(e.oceanLightUrl),x(e.oceanDarkUrl);let[n,r]=await Promise.all([ue(t),ce(e.sharksScriptUrl)]);if(!n||t.aborted||!await de(450,t)||t.aborted||document.getElementById(`below-hero-host`)||document.getElementById(`ps-hero-host`)||!n.page.isConnected||!n.hero.isConnected||!n.blogWrapper.isConnected)return null;let{page:i,hero:a,blogWrapper:o}=n,s=document.querySelector(`.vp-navbar`),c=document.querySelector(`.vp-nav-screen`),l=document.querySelector(`.vp-footer-wrapper`),u=a.querySelector(`.vp-hero-slide-down-button`),d=document.body.style.backgroundColor,f=s?s.style.zIndex:``,ee=c?c.style.zIndex:``,te=a.style.height,h=a.style.minHeight,ne=l?l.style.backgroundColor:``,g=document.createComment(`ha-hero-anchor`),v=u?document.createComment(`ha-arrow-anchor`):null,y=document.createComment(`ha-blog-anchor`),b=l?document.createComment(`ha-footer-anchor`):null;a.parentNode?.insertBefore(g,a),u&&v&&u.parentNode?.insertBefore(v,u),o.parentNode?.insertBefore(y,o),l&&b&&l.parentNode?.insertBefore(b,l),s&&(s.style.zIndex=`120`),c&&(c.style.zIndex=`119`),i.dataset.homeAtmosphere=`active`;let T=p(),E=_(),pe=window.matchMedia(`(prefers-reduced-motion: reduce)`),D=new Set,O=(e,t)=>{let n=window.setTimeout(()=>{D.delete(n),k||e()},t);D.add(n)},k=!1,A=!1,j=null,M=null,N=null,P=null,F=null,I=null,L=null,me=0,R=!1,z=!1,B=[],V=()=>Math.max(window.innerHeight,480),H=e=>{e.preventDefault(),e.stopPropagation(),e.stopImmediatePropagation(),window.scrollTo({top:V(),behavior:`smooth`})},U=document.createElement(`div`);U.id=`below-hero-host`;function he(){let e=A||!!j||!!F||!!L;for(A=!1,z=!1,R=!1;B.length>0;){let e=B.pop();try{e?.()}catch{}}if(F){try{F.destroy()}catch{}F=null}M&&(M.onpaint=null,M.removeAttribute(`content`),M.removeAttribute(`layoutsubtree`),M.width=0,M.height=0),P&&(P.width=0,P.height=0),N&&N.removeAttribute(`drawable`),u&&L&&(u.removeEventListener(`click`,H,{capture:!0}),v&&v.parentNode&&v.parentNode.insertBefore(u,v),L.remove(),L=null),e&&(a.style.height=te,a.style.minHeight=h,g.parentNode&&a.parentNode!==g.parentNode&&g.parentNode.insertBefore(a,g)),j?.remove(),j=null,M=null,N=null,I=null,P&&P.isConnected&&P.remove(),P=null,U.style.marginTop=`0px`}function W(){!k&&A&&M&&(M.requestPaint?.(),F?.resize())}function G(){!R&&A&&(R=!0,O(()=>{!k&&A&&me===0&&!z&&document.visibilityState!==`hidden`&&he()},1500))}if(T&&!oe()&&S()){let e=le(C());j=document.createElement(`div`),j.id=`ps-hero-host`,j.style.cssText=`position: fixed; top: 0; left: 0; right: 0; height: ${V()}px; z-index: 1; pointer-events: none; overflow: hidden; background-color: ${e};`,M=document.createElement(`canvas`),M.id=`ps-source`,M.setAttribute(`layoutsubtree`,`true`),M.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%;`,N=document.createElement(`div`),N.id=`ps-content`,N.style.cssText=`position: relative; width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden; pointer-events: none;`,P=document.createElement(`canvas`),P.id=`ps-output`,P.setAttribute(`aria-hidden`,`true`),P.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; display: block;`,I=document.createElement(`div`),I.id=`ps-spacer`,I.style.cssText=`width: 100%; height: ${V()}px; background: transparent; pointer-events: none;`,a.style.height=`${V()}px`,a.style.minHeight=`${V()}px`,i.insertBefore(j,g),M.appendChild(N),N.appendChild(a),N.appendChild(I),j.appendChild(M),j.appendChild(P),N.style.backgroundColor=e;try{F=m({source:M,content:N,output:P},ie)}catch{F=null}if(F){A=!0;let e=M.onpaint;M.onpaint=()=>{me+=1,e?.()};let t=()=>{!k&&A&&he()};P.addEventListener(`webglcontextlost`,t,{once:!0});let n=P;B.push(()=>{n.removeEventListener(`webglcontextlost`,t)});for(let e of a.querySelectorAll(`img`))if(!e.complete||e.naturalWidth===0){let t=()=>W();e.addEventListener(`load`,t,{once:!0}),B.push(()=>e.removeEventListener(`load`,t))}for(let e of a.querySelectorAll(`.vp-blog-mask`)){let t=se(e.style.backgroundImage||getComputedStyle(e).backgroundImage);t&&x(t,()=>W())}}else he()}U.style.cssText=`position: relative; z-index: 2; width: 100%; isolation: isolate; margin-top: ${A?V():0}px; background-color: ${w(C())};`,U.style.setProperty(`--ha-hero-h`,`${V()}px`),U.style.setProperty(`--ha-ocean-light-url`,`url("${e.oceanLightUrl}")`),U.style.setProperty(`--ha-ocean-dark-url`,`url("${e.oceanDarkUrl}")`),u&&A&&(L=document.createElement(`div`),L.id=`ps-hero-arrow-dock`,L.appendChild(u),U.appendChild(L),u.addEventListener(`click`,H,{capture:!0}));let K=document.createElement(`div`);K.id=`below-hero-bg-stack`,K.setAttribute(`aria-hidden`,`true`),K.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; overflow: hidden; isolation: isolate; pointer-events: none;`,U.appendChild(K);let ge=document.createElement(`div`);ge.id=`ocean-backdrop-layer`,ge.className=`ha-ocean-backdrop`,K.appendChild(ge);let q=document.createElement(`div`);q.id=`ascii-sharks-layer`,q.className=`ha-sharks-layer`,q.style.display=`none`,K.appendChild(q);let J=document.createElement(`canvas`);J.id=`glyph-rain-source`,J.style.cssText=`display: none;`,K.appendChild(J);let Y=document.createElement(`div`);Y.id=`glyph-rain-content`,Y.className=`ha-glyph-ocean-surface`,Y.style.display=`none`,K.appendChild(Y);let X=document.createElement(`canvas`);X.id=`glyph-rain-output`,X.className=`ha-glyph-output`,X.setAttribute(`aria-hidden`,`true`),X.style.display=`none`,K.appendChild(X);let Z=document.createElement(`div`);Z.id=`home-fg-content`,Z.style.cssText=`position: relative; z-index: 3; width: 100%;`,y.parentNode?.insertBefore(U,y),Z.appendChild(o),l&&Z.appendChild(l),U.appendChild(Z);let Q=null,$=null,_e=null,ve=0;function ye(){return Math.max(Math.round(Z.scrollHeight),600)}function be(e){if(k)return;let t=w(e),n=le(e);document.body.style.backgroundColor=t,U.style.backgroundColor=t,U.dataset.oceanTheme=e,ge.dataset.oceanTheme=e,j&&(j.style.backgroundColor=n),N&&(N.style.backgroundColor=n),Q===`dark`&&$?(Y.style.backgroundColor=w(`dark`),J.requestPaint?.()):Y.style.backgroundColor=`transparent`,M&&(M.requestPaint?.(),F?.resize())}function xe(){if(k)return;let e=V();U.style.setProperty(`--ha-hero-h`,`${e}px`),A&&j&&I?(j.style.height=`${e}px`,a.style.height=`${e}px`,a.style.minHeight=`${e}px`,I.style.height=`${e}px`,U.style.marginTop=`${e}px`,F?.resize()):U.style.marginTop=`0px`;let t=ye();K.style.height=`${t}px`,Q===`dark`&&$?(Y.style.height=`${t}px`,E&&(J.style.height=`${t}px`),$.resize(),J.requestPaint?.()):Q===`light`&&(q.style.height=`${t}px`,_e?.update?.({height:t}))}let Se=()=>{k||Ce()};function Ce(){X.removeEventListener(`webglcontextlost`,Se),$&&=($.destroy(),null),X.style.display=`none`,X.width=0,X.height=0,J.style.display=`none`,J.removeAttribute(`content`),J.removeAttribute(`layoutsubtree`),J.width=0,J.height=0,Y.removeAttribute(`drawable`),Y.style.display=`none`,Y.style.backgroundColor=`transparent`,Y.parentNode!==K&&K.insertBefore(Y,X)}function we(){_e&&=(_e.destroy(),null),q.replaceChildren(),q.style.display=`none`}function Te(){Ce();let e=ye();K.style.height=`${e}px`,q.style.display=`block`,q.style.height=`${e}px`,_e=r(q,{theme:`light`,showComposer:!1,height:e}),Q=`light`}function Ee(){we();let e=ye();if(K.style.height=`${e}px`,Q=`dark`,oe()||!S()){Ce();return}Y.style.display=`block`,Y.style.height=`${e}px`,Y.style.backgroundColor=w(`dark`),E?(J.setAttribute(`layoutsubtree`,`true`),J.style.cssText=`position: absolute; inset: 0; display: block; width: 100%; height: ${e}px;`,J.appendChild(Y)):(J.style.display=`none`,Y.parentNode!==K&&K.insertBefore(Y,X),Y.style.display=`none`),X.style.display=`block`;try{$=re({source:J,content:Y,output:X},ae)}catch{$=null}if(!$){Ce();return}X.addEventListener(`webglcontextlost`,Se,{once:!0}),O(()=>J.requestPaint?.(),120),O(()=>J.requestPaint?.(),500)}function De(e){if(!k){if(e===Q){be(e),xe();return}ve+=1,e===`dark`?Ee():Te(),be(e),U.dataset.activeBg=Q??``,U.dataset.switchCount=String(ve),M&&(O(()=>be(C()),100),O(()=>be(C()),400),O(()=>be(C()),950))}}let Oe=()=>_e?.root?.querySelector(`.ao-canvas`)??null,ke=e=>{if(e.pointerType!==`touch`){if(Q===`light`){let t=Oe();if(!t)return;t.dispatchEvent(new PointerEvent(`pointermove`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))}else Q===`dark`&&$&&K.dispatchEvent(new PointerEvent(`pointermove`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))}},Ae=()=>{Q===`light`?_e?.root?.querySelector(`.ao-scene`)?.dispatchEvent(new PointerEvent(`pointerleave`,{bubbles:!1})):Q===`dark`&&$&&K.dispatchEvent(new PointerEvent(`pointerleave`,{bubbles:!1}))},je=e=>{Q===`dark`&&$&&e.pointerType!==`touch`&&K.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))},Me=e=>{if(Q!==`light`||fe(e))return;let t=Oe();t&&t.dispatchEvent(new MouseEvent(`click`,{clientX:e.clientX,clientY:e.clientY,bubbles:!1}))};U.addEventListener(`pointermove`,ke,{passive:!0}),U.addEventListener(`pointerleave`,Ae,{passive:!0}),U.addEventListener(`pointerdown`,je,{passive:!0}),U.addEventListener(`click`,Me);let Ne=()=>{if(k||!A||!j||!N)return;let e=V(),t=Math.max(0,window.scrollY),n=t>=e+40,r=Math.min(t,e);Math.abs(N.scrollTop-r)>.5&&(N.scrollTop=r,N.dispatchEvent(new Event(`scroll`))),j.style.visibility=n?`hidden`:`visible`,z&&!n&&M?.requestPaint?.(),z=n,!n&&me===0&&!R&&document.visibilityState!==`hidden`&&G()},Pe=()=>{k||pe.matches&&(he(),Q===`dark`&&Ce())};pe.addEventListener(`change`,Pe);let Fe=()=>{xe(),Ne()};window.addEventListener(`scroll`,Ne,{passive:!0}),window.addEventListener(`resize`,Fe,{passive:!0}),De(C()),Ne();let Ie=new MutationObserver(()=>De(C()));Ie.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`,`class`]});let Le=window.matchMedia(`(prefers-color-scheme: dark)`),Re=()=>De(C());Le.addEventListener(`change`,Re);let ze=new ResizeObserver(()=>xe());ze.observe(Z);let Be=()=>{let e=_e?.root?.querySelector(`.ao-scene`)??null;return{effectiveTheme:C(),dataTheme:document.documentElement.dataset.theme||null,activeMode:Q,switchCount:ve,windowScrollY:Math.round(window.scrollY),glyphNestedInsidePs:!!(M&&M.contains(J)),psNestedInsideGlyph:!!(J&&J.contains(M)),fgAboveEffects:Number(getComputedStyle(Z).zIndex)>Number(getComputedStyle(K).zIndex)&&!K.contains(Z),psNative:T,psMounted:!!F,psScrollTop:N?Math.round(N.scrollTop):0,psScrollHeight:N?Math.round(N.scrollHeight):0,psClientHeight:N?Math.round(N.clientHeight):0,psContentBg:N?N.style.backgroundColor:null,psHostVisibility:j?getComputedStyle(j).visibility:`none`,psOutputDisplay:P?getComputedStyle(P).display:`none`,belowBg:getComputedStyle(U).backgroundColor,sharksActive:!!_e,sharksBlendMode:getComputedStyle(q).mixBlendMode,sharksDraws:e?e.dataset.draws??null:null,sharksSplashes:e?e.dataset.splashes??null:null,sharksPointer:e?e.dataset.pointer??null:null,glyphActive:!!$,glyphNative:E,glyphHasContentMode:E?`native-html-in-canvas`:`rain-only-no-capture`,glyphOutputDisplay:getComputedStyle(X).display,glyphContentBg:Y.style.backgroundColor,docScrollH:document.documentElement.scrollHeight}},Ve=()=>{k||(be(C()),xe(),Ne(),Q===`dark`&&J.requestPaint?.())};return window.__homeAtmosphere={getState:Be,repaintAll:Ve},{getState:Be,repaintAll:Ve,destroy:()=>{if(!k){k=!0;for(let e of D)window.clearTimeout(e);D.clear(),Ie.disconnect(),ze.disconnect(),Le.removeEventListener(`change`,Re),pe.removeEventListener(`change`,Pe),window.removeEventListener(`scroll`,Ne),window.removeEventListener(`resize`,Fe),U.removeEventListener(`pointermove`,ke),U.removeEventListener(`pointerleave`,Ae),U.removeEventListener(`pointerdown`,je),U.removeEventListener(`click`,Me),he(),we(),Ce(),Q=null,u&&v&&v.parentNode&&v.parentNode.insertBefore(u,v),v?.remove(),a.style.height=te,a.style.minHeight=h,g.parentNode&&g.parentNode.insertBefore(a,g),g.remove(),y.parentNode&&y.parentNode.insertBefore(o,y),y.remove(),l&&(l.style.backgroundColor=ne,b&&b.parentNode&&b.parentNode.insertBefore(l,b)),b?.remove(),U.remove(),delete i.dataset.homeAtmosphere,document.body.style.backgroundColor=d,s&&(s.style.zIndex=f),c&&(c.style.zIndex=ee),window.__homeAtmosphere&&delete window.__homeAtmosphere}}}}export{E as mountHomeAtmosphere};