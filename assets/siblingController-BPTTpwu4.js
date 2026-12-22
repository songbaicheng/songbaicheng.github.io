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
}`;function p(){if(typeof document>`u`||r())return!1;let e=document.createElement(`canvas`),t=e.getContext(`2d`);return!!(t&&typeof t.drawElementImage==`function`&&typeof e.requestPaint==`function`)}function m(e,a={}){let o={...l,...c(l,a)},{source:u,content:p,output:m}=e,h=u.getContext(`2d`),ne=u,g=!!(!r()&&u.contains(p)&&h&&typeof h.drawElementImage==`function`&&typeof ne.requestPaint==`function`);if(!g)return null;let _=m.getContext(`webgl2`,{alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!1});if(!_||_.isContextLost())return null;i(u,p);let v=!1,re=()=>{};g&&(ne.onpaint=()=>{try{h.reset(),s(u,h,p),v=!0,re()}catch{}});function ie(e,t){let n=_.createShader(e);return _.shaderSource(n,t),_.compileShader(n),_.getShaderParameter(n,_.COMPILE_STATUS)||console.error(`ParticleScroll shader error:`,_.getShaderInfoLog(n)),n}function ae(e,t){let n=ie(_.VERTEX_SHADER,e),r=ie(_.FRAGMENT_SHADER,t),i=_.createProgram();_.attachShader(i,n),_.attachShader(i,r),_.linkProgram(i);let a={},o=_.getProgramParameter(i,_.ACTIVE_UNIFORMS);for(let e=0;e<o;e++){let t=_.getActiveUniform(i,e);a[t.name]=_.getUniformLocation(i,t.name)}return{program:i,vert:n,frag:r,uniforms:a}}let y=ae(d,f),b=ae(ee,te),x=_.createVertexArray();_.bindVertexArray(x);let S=_.createBuffer();_.bindBuffer(_.ARRAY_BUFFER,S),_.bufferData(_.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),_.STATIC_DRAW),_.enableVertexAttribArray(0),_.vertexAttribPointer(0,2,_.FLOAT,!1,0,0);let C=_.createVertexArray(),w=_.createTexture();_.bindTexture(_.TEXTURE_2D,w),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MIN_FILTER,_.LINEAR_MIPMAP_LINEAR),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MAG_FILTER,_.LINEAR),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.CLAMP_TO_EDGE),_.texImage2D(_.TEXTURE_2D,0,_.RGBA,1,1,0,_.RGBA,_.UNSIGNED_BYTE,new Uint8Array([0,0,0,0])),_.generateMipmap(_.TEXTURE_2D);let T=1,E=_.createTexture();_.bindTexture(_.TEXTURE_2D,E),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MIN_FILTER,_.NEAREST),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_MAG_FILTER,_.NEAREST),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.CLAMP_TO_EDGE),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.CLAMP_TO_EDGE);let D=new Float32Array,O=new Float32Array,oe=!1,k=!1,A=[0,0,0],j=document.createElement(`canvas`);j.width=j.height=1;let M=j.getContext(`2d`,{willReadFrequently:!0});function N(){if(!M)return;let e=p;for(;e;){let t=getComputedStyle(e).backgroundColor;if(t&&t!==`transparent`){M.clearRect(0,0,1,1),M.fillStyle=t,M.fillRect(0,0,1,1);let[e,n,r,i]=M.getImageData(0,0,1,1).data;if(i>0){A=[e/255,n/255,r/255];return}}e=e.parentElement}A=[0,0,0]}function P(){let e=t(m,_),n=Math.max(1,Math.round(m.clientWidth*e)),r=Math.max(1,Math.round(m.clientHeight*e));if((m.width!==n||m.height!==r)&&(m.width=n,m.height=r),T=Math.min(1,Math.max(.05,p.clientWidth/Math.max(m.clientWidth,1))),g){let t=Math.max(1,Math.round(u.clientWidth*e)),n=Math.max(1,Math.round(u.clientHeight*e));(u.width!==t||u.height!==n)&&(u.width=t,u.height=n),ne.requestPaint()}}let F=window.matchMedia(`(prefers-reduced-motion: reduce)`),I=F.matches,L=0,R=!1,z=0,B=!1,V=p.scrollTop;P(),N();function H(){g&&v&&(v=!1,B=!0,N(),_.bindTexture(_.TEXTURE_2D,w),_.texImage2D(_.TEXTURE_2D,0,_.RGBA,_.RGBA,_.UNSIGNED_BYTE,u),_.generateMipmap(_.TEXTURE_2D))}function se(e){if(I||!R)return 1;let t=Math.max(m.clientHeight,1),n=Math.max(o.band,1),r=p.scrollHeight-p.clientHeight,i=Math.min(Math.max(o.point,0),1)*t;if(r<=1)i=t+n;else{let e=Math.min(Math.max((V-(r-t*.5))/(t*.5),0),1);i+=(t+n-i)*e*e}let a=e-V;return Math.min(Math.max((i+n-a)/n,0),1)}function U(e,t,n,r){let i=Math.max(1,Math.ceil(p.scrollHeight/t));if(D.length!==i){let e=new Float32Array(i);for(let n=0;n<i;n++)e[n]=se((n+.5)*t);D=e}O.length!==r&&(O=new Float32Array(r)),oe=!1;let a=1,s=Math.max(o.settle,.05);for(let o=0;o<i;o++){let i=se((o+.5)*t),c=D[o],l=o>=n-4&&o<n+r+4;c!==i&&(I||!l?c=i:(c=c<i?Math.min(c+e/s,i):Math.max(c-e/(s*.6),i),c!==i&&(oe=!0)),D[o]=c),l&&c<a&&(a=c)}k=a>=.9995,O.fill(1);let c=Math.min(Math.max(n,0),i),l=Math.min(n+r,i);l>c&&O.set(D.subarray(c,l),c-n),_.bindTexture(_.TEXTURE_2D,E),_.texImage2D(_.TEXTURE_2D,0,_.R32F,r,1,0,_.RED,_.FLOAT,O)}function W(e){H();let t=Math.max(m.clientWidth,1),n=Math.max(m.clientHeight,1),r=m.width/t,i=Math.max(Math.max(o.density,1),Math.sqrt(t*n/8e5)),a=p.scrollTop,s=Math.ceil(t/i),c=Math.floor(a/i),l=Math.ceil(n/i)+2,u=Math.min(Math.max(o.stagger,0),.95);U(e,i,c,l),_.bindFramebuffer(_.FRAMEBUFFER,null),_.viewport(0,0,m.width,m.height),_.activeTexture(_.TEXTURE1),_.bindTexture(_.TEXTURE_2D,E),_.activeTexture(_.TEXTURE0),_.bindTexture(_.TEXTURE_2D,w),_.disable(_.BLEND),_.useProgram(y.program),_.bindVertexArray(x),_.uniform1i(y.uniforms.uContent,0),_.uniform1i(y.uniforms.uRowTex,1),_.uniform2f(y.uniforms.uRes,t,n),_.uniform1f(y.uniforms.uDensity,i),_.uniform1f(y.uniforms.uRowCount,l),_.uniform1f(y.uniforms.uStagger,u),_.uniform1f(y.uniforms.uMaxX,T),_.uniform1f(y.uniforms.uCover,+!!g),_.uniform1f(y.uniforms.uScroll,a),_.uniform1f(y.uniforms.uWinStart,c),_.uniform3f(y.uniforms.uBg,A[0],A[1],A[2]),_.drawArrays(_.TRIANGLE_STRIP,0,4),g&&!k&&(_.enable(_.BLEND),_.blendFuncSeparate(_.SRC_ALPHA,_.ONE_MINUS_SRC_ALPHA,_.ZERO,_.ONE),_.useProgram(b.program),_.bindVertexArray(C),_.uniform1i(b.uniforms.uRowTex,1),_.uniform2f(b.uniforms.uRes,t,n),_.uniform2f(b.uniforms.uGrid,s,l),_.uniform1f(b.uniforms.uDensity,i),_.uniform1f(b.uniforms.uStagger,u),_.uniform1f(b.uniforms.uSpread,Math.max(o.spread,0)),_.uniform1f(b.uniforms.uGravity,Math.min(Math.max(o.gravity,-1),1)),_.uniform1f(b.uniforms.uDrift,Math.max(o.drift,0)),_.uniform1f(b.uniforms.uSwirl,Math.max(o.swirl,0)),_.uniform1f(b.uniforms.uTime,L),_.uniform1f(b.uniforms.uFade,Math.min(Math.max(o.fade,0),1)),_.uniform1f(b.uniforms.uSize,Math.max(o.size,.5)),_.uniform1f(b.uniforms.uDpr,r),_.uniform1f(b.uniforms.uMaxX,T),_.uniform1i(b.uniforms.uContent,0),_.uniform1f(b.uniforms.uLag,X),_.uniform1f(b.uniforms.uScroll,a),_.uniform1f(b.uniforms.uWinStart,c),_.drawArrays(_.POINTS,0,s*l),_.bindVertexArray(x),_.disable(_.BLEND))}let G=0,K=performance.now(),q=!1,J=!1,Y=!0,X=0,ce=p.scrollTop;function Z(e){if(q)return;if(!Y){J=!1;return}let t=Math.min((e-K)/1e3,1/30);K=e,L+=t;let n=p.scrollTop;X+=n-ce,ce=n,X*=Math.exp(-t/.22),X=Math.min(Math.max(X,-400),400),(I||Math.abs(X)<.1)&&(X=0),R||(I||!g?R=!0:B&&(z+=t,z>=1&&(R=!0)));let r=o.smoothing,i=I||r<=0?1:1-Math.exp(-t/Math.max(r,1e-4));if(V+=(n-V)*i,Math.abs(n-V)<.5&&(V=n),W(t),!v&&V===n&&!oe&&k&&R&&X===0){J=!1;return}G=requestAnimationFrame(Z)}function Q(){q||J||!Y||(J=!0,K=performance.now(),G=requestAnimationFrame(Z))}re=Q,Q();function $(){g&&ne.requestPaint(),Q()}p.addEventListener(`scroll`,$,{passive:!0});function le(){I=F.matches,Q()}F.addEventListener(`change`,le);let ue=n(()=>{P(),Q()});ue.observe(m),ue.observe(p);let de=!0;function fe(){Y=de&&document.visibilityState!==`hidden`,Y?Q():J&&=(cancelAnimationFrame(G),!1)}let pe=new IntersectionObserver(e=>{de=e[e.length-1]?.isIntersecting??!0,fe()});return document.addEventListener(`visibilitychange`,fe),pe.observe(m),{setOptions(e){e=c(l,e),Object.entries(e).some(([e,t])=>o[e]!==t)&&(Object.assign(o,e),Q())},resize(){P(),Q()},destroy(){q=!0,cancelAnimationFrame(G),p.removeEventListener(`scroll`,$),ue.disconnect(),pe.disconnect(),document.removeEventListener(`visibilitychange`,fe),F.removeEventListener(`change`,le),_.deleteTexture(w),_.deleteTexture(E),_.deleteProgram(y.program),_.deleteProgram(b.program),_.deleteShader(y.vert),_.deleteShader(y.frag),_.deleteShader(b.vert),_.deleteShader(b.frag),_.deleteBuffer(S),_.deleteVertexArray(x),_.deleteVertexArray(C),g&&(ne.onpaint=null)}}}var h={charset:`ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z*+-<>¦=:.`,cell:15,color:[.267,.455,1],headColor:[.169,.416,1],speed:.2,speedVariance:.5,density:.15,trail:.65,glow:1.75,mutate:0,flicker:0,layers:2,dim:.5,light:2.8,lightRadius:240,lightHeight:172,relief:.05,stir:.7,stirRadius:260,settle:.9},ne=`#version 300 es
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
}`;function _(){if(typeof document>`u`||r())return!1;let e=document.createElement(`canvas`),t=e.getContext(`2d`);return!!(t&&typeof t.drawElementImage==`function`&&typeof e.requestPaint==`function`)}function v(e){let t=Array.from(new Set(Array.from(e))).filter(e=>e.trim().length>0);t.length===0&&t.push(`0`,`1`);let n=t.length,r=Math.max(Math.ceil(Math.sqrt(n)),1),i=document.createElement(`canvas`);i.width=r*64,i.height=r*64;let a=i.getContext(`2d`);a.clearRect(0,0,i.width,i.height),a.fillStyle=`#ffffff`,a.textAlign=`center`,a.textBaseline=`middle`,a.font=`600 46px ui-monospace, SFMono-Regular, Menlo, monospace`;for(let e=0;e<n;e++){let n=(e%r+.5)*64,i=(Math.floor(e/r)+.5)*64;a.fillText(t[e],n,i)}return{canvas:i,count:n,grid:r}}function re(e,a={}){let o={...h,...c(h,a)},{source:l,content:u,output:d}=e,f=d.getContext(`webgl2`,{alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!0});if(!f||f.isContextLost())return null;let ee=l.getContext(`2d`),te=l,p=!!(!r()&&l.contains(u)&&ee&&typeof ee.drawElementImage==`function`&&typeof te.requestPaint==`function`);p&&i(l,u);let m=!1,_=0,re=()=>{};function ie(){try{let e=document.createElement(`canvas`);e.width=e.height=1;let t=e.getContext(`2d`,{willReadFrequently:!0});if(!t)return 0;let n=u;for(;n instanceof Element;){let e=getComputedStyle(n).backgroundColor;if(e&&e!==`transparent`){t.clearRect(0,0,1,1),t.fillStyle=e,t.fillRect(0,0,1,1);let n=t.getImageData(0,0,1,1).data;if(n[3]>128)return(.2126*n[0]+.7152*n[1]+.0722*n[2])/255}n=n.parentElement}}catch{}return 0}p&&(te.onpaint=()=>{try{ee.reset(),s(l,ee,u),m=!0,re()}catch{}});function ae(e,t){let n=f.createShader(e);return f.shaderSource(n,t),f.compileShader(n),f.getShaderParameter(n,f.COMPILE_STATUS)||console.error(`GlyphRain shader error:`,f.getShaderInfoLog(n)),n}let y=ae(f.VERTEX_SHADER,ne),b=ae(f.FRAGMENT_SHADER,g),x=f.createProgram();f.attachShader(x,y),f.attachShader(x,b),f.linkProgram(x);let S={},C=f.getProgramParameter(x,f.ACTIVE_UNIFORMS);for(let e=0;e<C;e++){let t=f.getActiveUniform(x,e);S[t.name]=f.getUniformLocation(x,t.name)}let w=f.createBuffer();f.bindBuffer(f.ARRAY_BUFFER,w),f.bufferData(f.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),f.STATIC_DRAW),f.enableVertexAttribArray(0),f.vertexAttribPointer(0,2,f.FLOAT,!1,0,0);let T=f.createTexture();f.bindTexture(f.TEXTURE_2D,T),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,1,1,0,f.RGBA,f.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));let E=f.createTexture(),D=1,O=1,oe=``;function k(){if(o.charset===oe)return;oe=o.charset;let e=v(o.charset);D=e.count,O=e.grid,f.bindTexture(f.TEXTURE_2D,E),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.LINEAR_MIPMAP_LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.LINEAR),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,e.canvas),f.generateMipmap(f.TEXTURE_2D)}k();let A=1;function j(){A=t(d,f);let e=Math.max(1,Math.round(d.clientWidth*A)),n=Math.max(1,Math.round(d.clientHeight*A));if((d.width!==e||d.height!==n)&&(d.width=e,d.height=n),p){let e=Math.max(1,Math.round(l.clientWidth*A)),t=Math.max(1,Math.round(l.clientHeight*A));(l.width!==e||l.height!==t)&&(l.width=e,l.height=t),te.requestPaint()}}j();function M(){p&&m&&(m=!1,_=ie(),f.bindTexture(f.TEXTURE_2D,T),f.texImage2D(f.TEXTURE_2D,0,f.RGBA,f.RGBA,f.UNSIGNED_BYTE,l),ee.clearRect(0,0,l.width,l.height))}let N=7.3,P=new Float32Array(256),F=new Float32Array(512),I=!1,L=!1,R=0,z=!1,B=f.createTexture();f.bindTexture(f.TEXTURE_2D,B),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.NEAREST),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.NEAREST),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.CLAMP_TO_EDGE),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.CLAMP_TO_EDGE),f.texImage2D(f.TEXTURE_2D,0,f.RG32F,256,1,0,f.RG,f.FLOAT,F);function V(){return Math.min(Math.max(o.stir,0),1)}function H(){let e=Math.max(d.clientWidth,1),t=Math.min(Math.max(o.stirRadius,8),2e3);return Math.max(t/e,1/256)}function se(e){let t=V(),n=Math.min(Math.max(o.settle,.05),8),r=Math.exp(-e/n),i=H(),a=t>.001&&!X,s=a&&z,c=!1;for(let n=0;n<256;n++){let o=P[n]*r;if(s){let e=Math.abs((n+.5)/256-R)/i;if(e<1){let t=1-e,n=t*t*(3-2*t);n>o&&(o=n)}}o<1e-4&&(o=0),P[n]=o,o>0&&(c=!0,a&&(F[n*2]+=e*t*2.2*o,L=!0)),F[n*2+1]=o}(c||I)&&(I=c,f.bindTexture(f.TEXTURE_2D,B),f.texSubImage2D(f.TEXTURE_2D,0,0,0,256,1,f.RG,f.FLOAT,F))}function U(){M(),f.useProgram(x),f.activeTexture(f.TEXTURE0),f.bindTexture(f.TEXTURE_2D,T),f.uniform1i(S.uContent,0),f.activeTexture(f.TEXTURE1),f.bindTexture(f.TEXTURE_2D,E),f.uniform1i(S.uAtlas,1),f.activeTexture(f.TEXTURE2),f.bindTexture(f.TEXTURE_2D,B),f.uniform1i(S.uWake,2),f.uniform2f(S.uResolution,d.width,d.height),f.uniform1f(S.uTime,N),f.uniform1f(S.uCell,Math.min(Math.max(o.cell,8),64)*A),f.uniform1f(S.uGlyphCount,D),f.uniform1f(S.uAtlasGrid,O),f.uniform3f(S.uColor,o.color[0],o.color[1],o.color[2]),f.uniform3f(S.uHeadColor,o.headColor[0],o.headColor[1],o.headColor[2]),f.uniform1f(S.uSpeed,Math.min(Math.max(o.speed,.05),3)),f.uniform1f(S.uSpeedVar,Math.min(Math.max(o.speedVariance,0),1)),f.uniform1f(S.uDensity,Math.min(Math.max(o.density,0),1)),f.uniform1f(S.uTrail,Math.min(Math.max(o.trail,.2),3)),f.uniform1f(S.uGlow,Math.min(Math.max(o.glow,0),3)),f.uniform1f(S.uMutate,Math.min(Math.max(o.mutate,0),4)),f.uniform1f(S.uFlicker,Math.min(Math.max(o.flicker,0),1)),f.uniform1f(S.uLayers,Math.round(Math.min(Math.max(o.layers,1),3))),f.uniform1f(S.uDim,Math.min(Math.max(o.dim,0),1)),f.uniform1f(S.uLight,Math.min(Math.max(o.light,0),3)),f.uniform1f(S.uLightRadius,Math.min(Math.max(o.lightRadius,20),600)*A),f.uniform1f(S.uLightHeight,Math.max(o.lightHeight,4)*A),f.uniform1f(S.uRelief,Math.min(Math.max(o.relief,0),2)),f.uniform1f(S.uStir,L?V():0),f.uniform1f(S.uScroll,u.scrollTop*A),f.uniform1f(S.uPageLum,_),f.uniform1f(S.uHasContent,+!!p),f.bindFramebuffer(f.FRAMEBUFFER,null),f.viewport(0,0,d.width,d.height),f.drawArrays(f.TRIANGLE_STRIP,0,4)}let W=0,G=performance.now(),K=!1,q=!1,J=!0,Y=window.matchMedia(`(prefers-reduced-motion: reduce)`),X=Y.matches;function ce(e){if(K)return;if(!J){q=!1;return}let t=Math.min((e-G)/1e3,1/30);if(G=e,X||(N+=t),se(t),U(),X&&!m){q=!1;return}W=requestAnimationFrame(ce)}function Z(){K||q||!J||(q=!0,G=performance.now(),W=requestAnimationFrame(ce))}re=Z,Z();function Q(){if(X=Y.matches,X){z=!1,P.fill(0);for(let e=0;e<256;e++)F[e*2+1]=0;I=!0}Z()}Y.addEventListener(`change`,Q),u.addEventListener(`scroll`,Z,{passive:!0});let $=d.parentElement??d;function le(e){let t=d.getBoundingClientRect();return t.width<1?-1:(e.clientX-t.left)/t.width}function ue(e){if(X)return;let t=le(e);t<0||(R=t,z=!0,Z())}function de(){z=!1}function fe(e){if(X||V()<=.001)return;let t=le(e);if(t<0)return;R=t,z=!0;let n=H()*1.8;for(let e=0;e<256;e++){let r=Math.abs((e+.5)/256-t)/n;if(r>=1)continue;let i=1-r,a=i*i*(3-2*i);a>P[e]&&(P[e]=a)}Z()}$.addEventListener(`pointermove`,ue,{passive:!0}),$.addEventListener(`pointerleave`,de,{passive:!0}),$.addEventListener(`pointercancel`,de,{passive:!0}),$.addEventListener(`pointerdown`,fe,{passive:!0});let pe=n(()=>{j(),Z()});pe.observe(d),pe.observe(u);let me=!0;function he(){J=me&&document.visibilityState!==`hidden`,J?Z():q&&=(cancelAnimationFrame(W),!1)}let ge=new IntersectionObserver(e=>{me=e[e.length-1]?.isIntersecting??!0,he()});return document.addEventListener(`visibilitychange`,he),ge.observe(d),{setOptions(e){e=c(h,e);let t=!1;for(let[n,r]of Object.entries(e)){let e=o[n];if(Array.isArray(r)&&Array.isArray(e)){if(r.length!==e.length||r.some((t,n)=>t!==e[n])){t=!0;break}}else if(e!==r){t=!0;break}}Object.assign(o,e),t&&(k(),j(),Z())},resize(){j(),Z()},destroy(){K=!0,cancelAnimationFrame(W),pe.disconnect(),ge.disconnect(),document.removeEventListener(`visibilitychange`,he),Y.removeEventListener(`change`,Q),u.removeEventListener(`scroll`,Z),$.removeEventListener(`pointermove`,ue),$.removeEventListener(`pointerleave`,de),$.removeEventListener(`pointercancel`,de),$.removeEventListener(`pointerdown`,fe),f.deleteTexture(T),f.deleteTexture(E),f.deleteTexture(B),f.deleteProgram(x),f.deleteShader(y),f.deleteShader(b),f.deleteBuffer(w),p&&(te.onpaint=null)}}}var ie={point:.72,band:240,density:2,size:1.25,spread:220,gravity:.35,drift:.7,swirl:60,stagger:.7,fade:.85,settle:1.2,smoothing:.6},ae={cell:15,speed:.2,speedVariance:.5,density:.15,trail:.65,glow:1.75,mutate:0,flicker:0,layers:2,dim:.5,light:2.8,lightRadius:240,lightHeight:172,relief:.05,stir:.7,stirRadius:260,settle:.9,color:[.267,.455,1],headColor:[.169,.416,1]},y=null,b=new Set;function x(e){if(typeof Image>`u`||b.has(e))return;b.add(e);let t=new Image;t.decoding=`async`,t.src=e}function S(e){return typeof window>`u`?Promise.reject(Error(`AsciiSharks requires a browser environment`)):typeof window.__mountAsciiSharks==`function`?Promise.resolve(window.__mountAsciiSharks):y||(y=new Promise((t,n)=>{let r=document.querySelector(`script[data-home-atmosphere="ascii-sharks"]`),i=()=>{typeof window.__mountAsciiSharks==`function`?t(window.__mountAsciiSharks):(y=null,n(Error(`AsciiSharks runtime loaded without __mountAsciiSharks`)))};if(r){if(typeof window.__mountAsciiSharks==`function`){t(window.__mountAsciiSharks);return}r.addEventListener(`load`,i,{once:!0}),r.addEventListener(`error`,()=>{y=null,n(Error(`Failed to load ${e}`))},{once:!0});return}let a=document.createElement(`script`);a.src=e,a.async=!0,a.dataset.homeAtmosphere=`ascii-sharks`,a.addEventListener(`load`,i,{once:!0}),a.addEventListener(`error`,()=>{a.remove(),y=null,n(Error(`Failed to load ${e}`))},{once:!0}),document.head.appendChild(a)}),y)}function C(){let e=document.documentElement.dataset.theme;return e===`dark`?`dark`:e===`light`?`light`:document.documentElement.classList.contains(`dark`)||window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function w(e){return e===`dark`?`rgb(27, 27, 31)`:`rgb(255, 255, 255)`}function T(e){return e===`dark`?`rgb(17, 43, 69)`:`rgb(57, 63, 82)`}function E(e){return new Promise(t=>{if(e.aborted){t(null);return}let n=0,r=()=>{n&&window.clearTimeout(n),t(null)};e.addEventListener(`abort`,r,{once:!0});let i=0,a=()=>{if(e.aborted){t(null);return}let o=document.querySelector(`.vp-page.vp-blog-home`),s=document.querySelector(`.vp-blog-hero`),c=document.querySelector(`.blog-page-wrapper`);if(o&&s&&c&&c.children.length>0){e.removeEventListener(`abort`,r),t({page:o,hero:s,blogWrapper:c});return}if(i+=1,i>150){e.removeEventListener(`abort`,r),t(null);return}n=window.setTimeout(a,50)};a()})}function D(e,t){return new Promise(n=>{if(t.aborted){n(!1);return}let r=window.setTimeout(()=>{t.removeEventListener(`abort`,i),n(!0)},e),i=()=>{window.clearTimeout(r),n(!1)};t.addEventListener(`abort`,i,{once:!0})})}var O=`a, button, input, textarea, select, [role='button'], [data-motion-component='card-swap'], [data-motion-component='stacked-metadata'], .csw-card, .csw-pill, .csw-editorial, .csw-host, .sma-shell, .smd-trigger, .vp-blogger-info, .vp-blog-infos, .vp-pagination-nav, .vp-footer-wrapper`;function oe(e){if(e.target instanceof Element&&e.target.closest(O))return!0;let t=typeof e.composedPath==`function`?e.composedPath():[];for(let e of t)if(e instanceof Element&&e.matches(O))return!0;return!1}async function k(e,t){if(typeof window>`u`||typeof document>`u`)return null;x(e.oceanLightUrl),x(e.oceanDarkUrl);let[n,r]=await Promise.all([E(t),S(e.sharksScriptUrl)]);if(!n||t.aborted||!await D(450,t)||t.aborted||document.getElementById(`below-hero-host`)||document.getElementById(`ps-hero-host`)||!n.page.isConnected||!n.hero.isConnected||!n.blogWrapper.isConnected)return null;let{page:i,hero:a,blogWrapper:o}=n,s=document.querySelector(`.vp-navbar`),c=document.querySelector(`.vp-nav-screen`),l=document.querySelector(`.vp-footer-wrapper`),u=a.querySelector(`.vp-hero-slide-down-button`),d=document.body.style.backgroundColor,f=s?s.style.zIndex:``,ee=c?c.style.zIndex:``,te=a.style.height,h=a.style.minHeight,ne=l?l.style.backgroundColor:``,g=document.createComment(`ha-hero-anchor`),v=u?document.createComment(`ha-arrow-anchor`):null,y=document.createComment(`ha-blog-anchor`),b=l?document.createComment(`ha-footer-anchor`):null;a.parentNode?.insertBefore(g,a),u&&v&&u.parentNode?.insertBefore(v,u),o.parentNode?.insertBefore(y,o),l&&b&&l.parentNode?.insertBefore(b,l),s&&(s.style.zIndex=`120`),c&&(c.style.zIndex=`119`),i.dataset.homeAtmosphere=`active`;let O=p(),k=_(),A=new Set,j=(e,t)=>{let n=window.setTimeout(()=>{A.delete(n),M||e()},t);A.add(n)},M=!1,N=null,P=null,F=null,I=null,L=null,R=null,z=()=>Math.max(window.innerHeight,480);if(O){let e=T(C());N=document.createElement(`div`),N.id=`ps-hero-host`,N.style.cssText=`position: fixed; top: 0; left: 0; right: 0; height: ${z()}px; z-index: 1; pointer-events: none; overflow: hidden; background-color: ${e};`,P=document.createElement(`canvas`),P.id=`ps-source`,P.setAttribute(`layoutsubtree`,`true`),P.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%;`,F=document.createElement(`div`),F.id=`ps-content`,F.style.cssText=`position: relative; width: 100%; height: 100%; overflow-y: auto; overflow-x: hidden; pointer-events: none;`,I=document.createElement(`canvas`),I.id=`ps-output`,I.setAttribute(`aria-hidden`,`true`),I.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; display: block;`,R=document.createElement(`div`),R.id=`ps-spacer`,R.style.cssText=`width: 100%; height: ${z()}px; background: transparent; pointer-events: none;`,a.style.height=`${z()}px`,a.style.minHeight=`${z()}px`,i.insertBefore(N,g),P.appendChild(F),F.appendChild(a),F.appendChild(R),N.appendChild(P),N.appendChild(I),F.style.backgroundColor=e,L=m({source:P,content:F,output:I},ie)}else I=document.createElement(`canvas`),I.id=`ps-output`,I.setAttribute(`aria-hidden`,`true`),I.style.display=`none`,document.body.appendChild(I);let B=document.createElement(`div`);B.id=`below-hero-host`,B.style.cssText=`position: relative; z-index: 2; width: 100%; isolation: isolate; margin-top: ${O?z():0}px; background-color: ${w(C())};`,B.style.setProperty(`--ha-hero-h`,`${z()}px`),B.style.setProperty(`--ha-ocean-light-url`,`url("${e.oceanLightUrl}")`),B.style.setProperty(`--ha-ocean-dark-url`,`url("${e.oceanDarkUrl}")`);let V=e=>{e.preventDefault(),e.stopPropagation(),e.stopImmediatePropagation(),window.scrollTo({top:z(),behavior:`smooth`})};if(u&&O){let e=document.createElement(`div`);e.id=`ps-hero-arrow-dock`,e.appendChild(u),B.appendChild(e),u.addEventListener(`click`,V,{capture:!0})}let H=document.createElement(`div`);H.id=`below-hero-bg-stack`,H.setAttribute(`aria-hidden`,`true`),H.style.cssText=`position: absolute; inset: 0; width: 100%; height: 100%; z-index: 0; overflow: hidden; isolation: isolate; pointer-events: none;`,B.appendChild(H);let se=document.createElement(`div`);se.id=`ocean-backdrop-layer`,se.className=`ha-ocean-backdrop`,H.appendChild(se);let U=document.createElement(`div`);U.id=`ascii-sharks-layer`,U.className=`ha-sharks-layer`,U.style.display=`none`,H.appendChild(U);let W=document.createElement(`canvas`);W.id=`glyph-rain-source`,W.style.cssText=`display: none;`,H.appendChild(W);let G=document.createElement(`div`);G.id=`glyph-rain-content`,G.className=`ha-glyph-ocean-surface`,G.style.display=`none`,H.appendChild(G);let K=document.createElement(`canvas`);K.id=`glyph-rain-output`,K.className=`ha-glyph-output`,K.setAttribute(`aria-hidden`,`true`),K.style.display=`none`,H.appendChild(K);let q=document.createElement(`div`);q.id=`home-fg-content`,q.style.cssText=`position: relative; z-index: 3; width: 100%;`,y.parentNode?.insertBefore(B,y),q.appendChild(o),l&&q.appendChild(l),B.appendChild(q);let J=null,Y=null,X=null,ce=0;function Z(){return Math.max(Math.round(q.scrollHeight),600)}function Q(e){if(M)return;let t=w(e),n=T(e);document.body.style.backgroundColor=t,B.style.backgroundColor=t,B.dataset.oceanTheme=e,se.dataset.oceanTheme=e,N&&(N.style.backgroundColor=n),F&&(F.style.backgroundColor=n),J===`dark`?(G.style.backgroundColor=w(`dark`),W.requestPaint?.()):G.style.backgroundColor=`transparent`,P&&(P.requestPaint?.(),L?.resize())}function $(){if(M)return;let e=z();B.style.setProperty(`--ha-hero-h`,`${e}px`),O&&N&&R&&(N.style.height=`${e}px`,a.style.height=`${e}px`,a.style.minHeight=`${e}px`,R.style.height=`${e}px`,B.style.marginTop=`${e}px`,L?.resize());let t=Z();H.style.height=`${t}px`,J===`dark`?(G.style.height=`${t}px`,k&&(W.style.height=`${t}px`),Y?.resize(),W.requestPaint?.()):J===`light`&&(U.style.height=`${t}px`,X?.update?.({height:t}))}function le(){Y&&=(Y.destroy(),null),K.style.display=`none`,K.width=0,K.height=0,W.style.display=`none`,W.removeAttribute(`content`),W.removeAttribute(`layoutsubtree`),W.width=0,W.height=0,G.removeAttribute(`drawable`),G.style.display=`none`,G.style.backgroundColor=`transparent`,G.parentNode!==H&&H.insertBefore(G,K)}function ue(){X&&=(X.destroy(),null),U.replaceChildren(),U.style.display=`none`}function de(){le();let e=Z();H.style.height=`${e}px`,U.style.display=`block`,U.style.height=`${e}px`,X=r(U,{theme:`light`,showComposer:!1,height:e}),J=`light`}function fe(){ue();let e=Z();H.style.height=`${e}px`,G.style.display=`block`,G.style.height=`${e}px`,G.style.backgroundColor=w(`dark`),k?(W.setAttribute(`layoutsubtree`,`true`),W.style.cssText=`position: absolute; inset: 0; display: block; width: 100%; height: ${e}px;`,W.appendChild(G)):(W.style.display=`none`,G.parentNode!==H&&H.insertBefore(G,K),G.style.display=`none`),K.style.display=`block`,Y=re({source:W,content:G,output:K},ae),j(()=>W.requestPaint?.(),120),j(()=>W.requestPaint?.(),500),J=`dark`}function pe(e){if(!M){if(e===J){Q(e),$();return}ce+=1,e===`dark`?fe():de(),Q(e),B.dataset.activeBg=J??``,B.dataset.switchCount=String(ce),P&&(j(()=>Q(C()),100),j(()=>Q(C()),400),j(()=>Q(C()),950))}}let me=()=>X?.root?.querySelector(`.ao-canvas`)??null,he=e=>{if(e.pointerType!==`touch`){if(J===`light`){let t=me();if(!t)return;t.dispatchEvent(new PointerEvent(`pointermove`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))}else J===`dark`&&Y&&H.dispatchEvent(new PointerEvent(`pointermove`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))}},ge=()=>{J===`light`?X?.root?.querySelector(`.ao-scene`)?.dispatchEvent(new PointerEvent(`pointerleave`,{bubbles:!1})):J===`dark`&&Y&&H.dispatchEvent(new PointerEvent(`pointerleave`,{bubbles:!1}))},_e=e=>{J===`dark`&&Y&&e.pointerType!==`touch`&&H.dispatchEvent(new PointerEvent(`pointerdown`,{clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType||`mouse`,bubbles:!1}))},ve=e=>{if(J!==`light`||oe(e))return;let t=me();t&&t.dispatchEvent(new MouseEvent(`click`,{clientX:e.clientX,clientY:e.clientY,bubbles:!1}))};B.addEventListener(`pointermove`,he,{passive:!0}),B.addEventListener(`pointerleave`,ge,{passive:!0}),B.addEventListener(`pointerdown`,_e,{passive:!0}),B.addEventListener(`click`,ve);let ye=()=>{if(M||!O||!N||!F)return;let e=z(),t=Math.max(0,window.scrollY),n=t>=e+40;if(N.style.visibility=n?`hidden`:`visible`,!n){let n=Math.min(t,e);Math.abs(F.scrollTop-n)>.5&&(F.scrollTop=n,F.dispatchEvent(new Event(`scroll`)))}},be=()=>{$(),ye()};window.addEventListener(`scroll`,ye,{passive:!0}),window.addEventListener(`resize`,be,{passive:!0}),pe(C()),ye();let xe=new MutationObserver(()=>pe(C()));xe.observe(document.documentElement,{attributes:!0,attributeFilter:[`data-theme`,`class`]});let Se=window.matchMedia(`(prefers-color-scheme: dark)`),Ce=()=>pe(C());Se.addEventListener(`change`,Ce);let we=new ResizeObserver(()=>$());we.observe(q);let Te=()=>{let e=X?.root?.querySelector(`.ao-scene`)??null;return{effectiveTheme:C(),dataTheme:document.documentElement.dataset.theme||null,activeMode:J,switchCount:ce,windowScrollY:Math.round(window.scrollY),glyphNestedInsidePs:!!(P&&P.contains(W)),psNestedInsideGlyph:!!(W&&W.contains(P)),fgAboveEffects:Number(getComputedStyle(q).zIndex)>Number(getComputedStyle(H).zIndex)&&!H.contains(q),psNative:O,psMounted:!!L,psScrollTop:F?Math.round(F.scrollTop):0,psScrollHeight:F?Math.round(F.scrollHeight):0,psClientHeight:F?Math.round(F.clientHeight):0,psContentBg:F?F.style.backgroundColor:null,psHostVisibility:N?getComputedStyle(N).visibility:`none`,psOutputDisplay:I?getComputedStyle(I).display:`none`,belowBg:getComputedStyle(B).backgroundColor,sharksActive:!!X,sharksBlendMode:getComputedStyle(U).mixBlendMode,sharksDraws:e?e.dataset.draws??null:null,sharksSplashes:e?e.dataset.splashes??null:null,sharksPointer:e?e.dataset.pointer??null:null,glyphActive:!!Y,glyphNative:k,glyphHasContentMode:k?`native-html-in-canvas`:`rain-only-no-capture`,glyphOutputDisplay:getComputedStyle(K).display,glyphContentBg:G.style.backgroundColor,docScrollH:document.documentElement.scrollHeight}},Ee=()=>{M||(Q(C()),$(),ye(),J===`dark`&&W.requestPaint?.())};return window.__homeAtmosphere={getState:Te,repaintAll:Ee},{getState:Te,repaintAll:Ee,destroy:()=>{if(!M){M=!0;for(let e of A)window.clearTimeout(e);A.clear(),xe.disconnect(),we.disconnect(),Se.removeEventListener(`change`,Ce),window.removeEventListener(`scroll`,ye),window.removeEventListener(`resize`,be),B.removeEventListener(`pointermove`,he),B.removeEventListener(`pointerleave`,ge),B.removeEventListener(`pointerdown`,_e),B.removeEventListener(`click`,ve),u&&O&&u.removeEventListener(`click`,V,{capture:!0}),L&&=(L.destroy(),null),ue(),le(),J=null,P&&(P.removeAttribute(`content`),P.removeAttribute(`layoutsubtree`),P.width=0,P.height=0),I&&(I.width=0,I.height=0),F&&F.removeAttribute(`drawable`),u&&v&&v.parentNode&&v.parentNode.insertBefore(u,v),v?.remove(),a.style.height=te,a.style.minHeight=h,g.parentNode&&g.parentNode.insertBefore(a,g),g.remove(),y.parentNode&&y.parentNode.insertBefore(o,y),y.remove(),l&&(l.style.backgroundColor=ne,b&&b.parentNode&&b.parentNode.insertBefore(l,b)),b?.remove(),N?.remove(),!O&&I?.isConnected&&I.remove(),B.remove(),delete i.dataset.homeAtmosphere,document.body.style.backgroundColor=d,s&&(s.style.zIndex=f),c&&(c.style.zIndex=ee),window.__homeAtmosphere&&delete window.__homeAtmosphere}}}}export{k as mountHomeAtmosphere};