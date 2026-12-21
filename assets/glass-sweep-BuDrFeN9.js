var e=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function t(e,t){let n=[],r=0,i=0;for(let a=0;a<e.length;a++){let o=e[a];o===`(`?r++:o===`)`?r--:o===t&&r===0&&(n.push(e.slice(i,a)),i=a+1)}return n.push(e.slice(i)),n.map(e=>e.trim()).filter(Boolean)}var n=(e,t)=>e.endsWith(`%`)?t*parseFloat(e)/100:parseFloat(e)||0;function r(e,t){if(!e)return t/2;let r=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(e);return r?t*Number(r[1])/100+(r[2]===`-`?-1:1)*Number(r[3]):/^-?[\d.]/.test(e)?n(e,t):e===`left`||e===`top`?0:e===`right`||e===`bottom`?t:t/2}function i(e,n,i){let[a,o,s,c]=t(e,` `);return c?[a===`right`?n-r(o,n):r(o,n),s===`bottom`?i-r(c,i):r(c,i)]:((a===`top`||a===`bottom`||o===`left`||o===`right`)&&([a,o]=[o,a]),[r(a,n),r(o,i)])}var a=new WeakMap;function o(e,t=``){let n=a.get(e);if(n&&n.key===t)return n.ok;let r=!1;try{let t=document.createElement(`canvas`);t.width=t.height=1;let n=t.getContext(`2d`,{willReadFrequently:!0});n&&(n.drawImage(e,0,0,1,1),n.getImageData(0,0,1,1),r=!0)}catch{}return a.set(e,{key:t,ok:r}),r}var s=new WeakMap;function c(e,t){if(e.complete)return e.naturalWidth>0;if(!t)return!1;let n=s.get(e);if(!n){let t=n=new Set;s.set(e,t),e.addEventListener(`load`,()=>{s.delete(e),t.forEach(e=>e())},{once:!0})}return n.add(t),!1}var l=e=>{try{let t=new URL(e,location.href);return t.protocol===`data:`||t.protocol===`blob:`||t.origin===location.origin}catch{return!1}},u=new Map;function d(e){let t=u.get(e);return t||(u.size>200&&u.clear(),t=new Image,l(e)||(t.crossOrigin=`anonymous`),t.decoding=`async`,t.src=e,u.set(e,t)),t}function f(e,t,n,r,a,o,s){let c=s.objectFit,l=a.w,u=a.h;if(c!==`fill`){let e=Math.min(a.w/n,a.h/r),t=c===`cover`?Math.max(a.w/n,a.h/r):c===`none`?1:c===`scale-down`?Math.min(1,e):e;l=n*t,u=r*t}let[d,f]=i(s.objectPosition,a.w-l,a.h-u),p=o>0||l>a.w+.5||u>a.h+.5;p&&(e.save(),e.beginPath(),e.roundRect(a.x,a.y,a.w,a.h,o),e.clip()),e.drawImage(t,a.x+d,a.y+f,l,u),p&&e.restore()}var p=new WeakMap,m=!1;function h(e,t,n,r,i,a){if(m)return;let s=`${n}|${a}|${Math.round(r.w)}x${Math.round(r.h)}`,l=p.get(t);if(!l||l.key!==s){let e=t.cloneNode(!0),i=[t,...t.querySelectorAll(`*`)],a=[e,...e.querySelectorAll(`*`)];i.forEach((e,t)=>{let n=getComputedStyle(e),r=a[t];r.removeAttribute(`class`),r.style.fill=n.fill,r.style.stroke=n.stroke,r.style.animation=`none`}),e.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),e.setAttribute(`width`,String(r.w)),e.setAttribute(`height`,String(r.h)),e.style.color=n;let o=new Image;o.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(e))}`,l={key:s,image:o},p.set(t,l)}c(l.image,i)&&(o(l.image)?e.drawImage(l.image,r.x,r.y,r.w,r.h):m=!0)}function g(e,n){let r=[];for(let i of e){let e=t(i,` `),a=[];for(;e.length&&/^-?[\d.]+(%|px)$/.test(e[e.length-1]);)a.unshift(e.pop());if(!e.length)continue;let o=e.join(` `).replace(/currentcolor/gi,n);a.length||r.push({color:o,at:null,px:!1});for(let e of a)r.push({color:o,at:parseFloat(e),px:e.endsWith(`px`)})}return r.length>1?r:null}function _(e,n){let r=/^url\((['"]?)(.*)\1\)$/.exec(e);if(r)return{kind:`url`,src:r[2]};let i=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(e);if(!i)return null;let a=!!i[1],o=t(i[3],`,`),s=o[0]??``,c=s.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,``).trim(),l=c===``&&s!==``;if(i[2]===`linear`){let e=Math.PI,t=``,r=l;if(/^to\s/.test(c)){let n=/top/.test(c)?`t`:/bottom/.test(c)?`b`:``,i=/left/.test(c)?`l`:/right/.test(c)?`r`:``;n&&i?t=n+i:e={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[n||i]??Math.PI,r=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(c)){let t=parseFloat(c);e=c.endsWith(`turn`)?t*Math.PI*2:c.endsWith(`grad`)?t*Math.PI/200:c.endsWith(`rad`)?t:t*Math.PI/180,r=!0}let i=g(r?o.slice(1):o,n);return i&&{kind:`linear`,repeating:a,stops:i,angle:e,corner:t}}let u=l||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(c),[d=``,f=`center`]=u?c.split(/\s*\bat\s+/):[],p=d.match(/-?[\d.]+(px|%)/g)??[],m=g(u?o.slice(1):o,n);return m&&{kind:`radial`,repeating:a,stops:m,circle:/circle/.test(d)||p.length===1,extent:/(closest|farthest)-(side|corner)/.exec(d)?.[0]??`farthest-corner`,size:p,at:f}}var v=new Map;function y(e){let n=e.backgroundImage,r=/currentcolor/i.test(n)?`${n}|${e.color}`:n,i=v.get(r);return i||(v.size>300&&v.clear(),i=t(n,`,`).map(t=>_(t,e.color)),v.set(r,i)),i}function b(e){let t=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(e);if(t)return`rgba(${t[1]}, ${t[2]}, ${t[3]}, 0)`;let n=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(e);return n?`${n[1]} / 0)`:e}function x(t,n,r,i=1){let a=t.map(e=>e.at===null?null:e.px?e.at/Math.max(n,1e-6):e.at/100);a[0]===null&&(a[0]=0),a[a.length-1]===null&&(a[a.length-1]=1);for(let e=1;e<a.length;e++){if(a[e]===null){let t=e;for(;a[t]===null;)t++;let n=a[e-1],r=Math.max(a[t],n);for(let i=e;i<t;i++)a[i]=n+(r-n)*(i-e+1)/(t-e+1)}a[e]=Math.max(a[e],a[e-1])}let o=[];t.forEach((n,r)=>{let i=a[r],s=t[r-1],c=t[r+1],l=!e(n.color),u=l&&!!s&&e(s.color),d=l&&!!c&&e(c.color);u&&o.push([i,b(s.color)]),d&&o.push([i,b(c.color)]),!u&&!d&&o.push([i,n.color])});let s=o[0][0],c=o[o.length-1][0],l=c-s;if(r&&l>1e-4){let e=Math.floor(-s/l),t=Math.ceil((i-s)/l)-e;if(t>200)return null;let n=o;o=[];for(let r=e;r<e+t;r++)for(let[e,t]of n)o.push([e+r*l,t]);s+=e*l,c=s+t*l}let u=Math.max(c-s,.02/Math.max(n,1e-6));return{from:s,to:s+u,stops:o.map(([e,t])=>[Math.min(1,Math.max(0,(e-s)/u)),t])}}function S(e,t,r,a){if(t.kind===`linear`){let n=t.angle;if(t.corner){let e=Math.atan2(a,r);n={tr:e,br:Math.PI-e,bl:Math.PI+e,tl:-e}[t.corner]??e}let i=Math.sin(n),o=Math.cos(n),s=Math.abs(r*i)+Math.abs(a*o),c=x(t.stops,s,t.repeating);if(!c)return;let l=e=>r/2+i*s*(e-.5),u=e=>a/2-o*s*(e-.5),d=e.createLinearGradient(l(c.from),u(c.from),l(c.to),u(c.to));for(let[e,t]of c.stops)d.addColorStop(e,t);e.fillStyle=d,e.fillRect(0,0,r,a);return}let[o,s]=i(t.at,r,a),c=[Math.abs(o),Math.abs(r-o)],l=[Math.abs(s),Math.abs(a-s)],u=t.extent.startsWith(`closest`)?Math.min:Math.max,d=u(...c),f=u(...l);if(t.size.length?(d=n(t.size[0],r),f=t.size[1]?n(t.size[1],a):d):t.circle?d=f=t.extent.endsWith(`corner`)?Math.hypot(d,f):u(d,f):t.extent.endsWith(`corner`)&&(d*=Math.SQRT2,f*=Math.SQRT2),d<.01||f<.01)return;let p=x(t.stops,d,t.repeating,Math.hypot(Math.max(...c)/d,Math.max(...l)/f));if(!p)return;let m=Math.max(0,d*p.from),h=e.createRadialGradient(0,0,m,0,0,Math.max(d*p.to,m+.001));for(let[e,t]of p.stops)h.addColorStop(e,t);e.save(),e.translate(o,s),e.scale(1,f/d),e.fillStyle=h,e.fillRect(-o,-s*d/f,r,a*d/f),e.restore()}function C(e,r,a,s,l){let u=y(r),f=t(r.backgroundSize,`,`),p=t(r.backgroundPosition,`,`),m=t(r.backgroundRepeat,`,`);for(let r=u.length-1;r>=0;r--){let h=u[r];if(!h)continue;let g=null,_=a.w,v=a.h;if(h.kind===`url`){if(g=d(h.src),!c(g,l)||!o(g))continue;_=g.naturalWidth,v=g.naturalHeight}let y=f[r%f.length]??`auto`;if(y===`cover`||y===`contain`){let e=(y===`cover`?Math.max:Math.min)(a.w/_,a.h/v);_*=e,v*=e}else{let[e=`auto`,r=`auto`]=t(y,` `),i=_/v;e!==`auto`&&(_=n(e,a.w)),r!==`auto`&&(v=n(r,a.h)),g&&e!==`auto`&&r===`auto`&&(v=_/i),g&&e===`auto`&&r!==`auto`&&(_=v*i)}if(!(_>=.5&&v>=.5))continue;let[b,x]=i(p[r%p.length]??`0% 0%`,a.w-_,a.h-v),C=m[r%m.length]??`repeat`,[w,T=w]=C.split(` `),E=C!==`repeat-y`&&w!==`no-repeat`,ee=C!==`repeat-x`&&T!==`no-repeat`,te=a.x+b,ne=a.y+x,D=E?Math.floor((s.x-te)/_):0,O=E?Math.floor((s.x+s.w-te-.01)/_):0,k=ee?Math.floor((s.y-ne)/v):0,A=ee?Math.floor((s.y+s.h-ne-.01)/v):0;if(!((O-D+1)*(A-k+1)>400))try{for(let t=k;t<=A;t++)for(let n=D;n<=O;n++)e.save(),e.translate(te+n*_,ne+t*v),g?e.drawImage(g,0,0,_,v):S(e,h,_,v),e.restore()}catch{e.restore()}}}function w(e,t,n,r,i,a,o,s){let c=t.textContent??``,l=c.replace(/\s+/g,` `).trim();if(!l)return;s.selectNodeContents(t);let u=[...s.getClientRects()].filter(e=>e.width>.5);if(!u.some(o))return;let d=n.textTransform;d===`uppercase`?l=l.toLocaleUpperCase(a):d===`lowercase`?l=l.toLocaleLowerCase(a):d===`capitalize`&&(l=l.replace(/(^|\s)(\S)/g,(e,t,n)=>t+n.toUpperCase()));let f=n.direction===`rtl`;e.font=`${n.fontStyle} ${n.fontWeight} ${n.fontSize} ${n.fontFamily}`,`letterSpacing`in e&&(e.letterSpacing=n.letterSpacing===`normal`?`0px`:n.letterSpacing),e.direction=f?`rtl`:`ltr`,e.textAlign=`left`,e.fillStyle=n.color,e.textBaseline=`alphabetic`;let p=e.measureText(`Hgİş`),m=p.fontBoundingBoxAscent,h=p.fontBoundingBoxDescent,g=e.measureText(` `).width,_=l.split(` `),v=0;u.forEach((t,n)=>{let a=``;if(n===u.length-1)a=_.slice(v).join(` `);else for(;v<_.length;){let n=a?`${a} ${_[v]}`:_[v];if(a&&e.measureText(n).width>t.width+1)break;a=n,v++}if(!a||!o(t))return;let s=n===0&&!f&&/^\s/.test(c)&&t.width-e.measureText(a).width>g*.5?g:0,l=t.top-i+(t.height-(m+h))/2+m;e.fillText(a,t.left-r+s,l)})}var T;function E(e,t,n,r){let i=e.getTransform(),a=i.a,o=i.d,s=Math.max(0,Math.floor(t.x*a+i.e)),c=Math.max(0,Math.floor(t.y*o+i.f)),l=Math.min(e.canvas.width,Math.ceil((t.x+t.w)*a+i.e))-s,u=Math.min(e.canvas.height,Math.ceil((t.y+t.h)*o+i.f))-c;if(l<1||u<1)return;let d=Math.ceil(r*a*3);T??=document.createElement(`canvas`),T.width=l+2*d,T.height=u+2*d;let f=T.getContext(`2d`);f&&(f.imageSmoothingEnabled=!1,f.drawImage(e.canvas,s,c,l,u,d,d,l,u),f.drawImage(T,d,d,1,u,0,d,d,u),f.drawImage(T,d+l-1,d,1,u,d+l,d,d,u),f.drawImage(T,0,d,l+2*d,1,0,0,l+2*d,d),f.drawImage(T,0,d+u-1,l+2*d,1,0,d+u,l+2*d,d),e.save(),e.beginPath(),e.roundRect(t.x,t.y,t.w,t.h,n),e.clip(),e.setTransform(1,0,0,1,0,0),e.globalAlpha=1,e.clearRect(s,c,l,u),e.filter=`blur(${r*a}px)`,e.drawImage(T,s-d,c-d),e.restore())}function ee(e,t){let n=e.position!==`static`,r=(n||t)&&e.zIndex!==`auto`&&parseInt(e.zIndex,10)||0;return r?[r<0?0:3,r]:[n||e.opacity!==`1`||e.transform!==`none`||e.filter!==`none`||e.isolation===`isolate`||(e.backdropFilter||`none`)!==`none`?2:1,0]}function te(e,t){if(!e||e===`none`)return null;let n=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(e);if(n){let e=new Path2D;return e.addPath(new Path2D(n[1]),new DOMMatrix().translate(t.x,t.y)),e}let r=/^inset\((.*)\)$/s.exec(e);if(!r)return null;let[i,a=``]=r[1].split(/\s+round\s+/),o=(e,t)=>e.endsWith(`%`)?parseFloat(e)/100*t:parseFloat(e)||0,s=i.trim().split(/\s+/),c=o(s[0],t.h),l=o(s[1]??s[0],t.w),u=o(s[2]??s[0],t.h),d=o(s[3]??s[1]??s[0],t.w),f=Math.max(0,t.w-d-l),p=Math.max(0,t.h-c-u),m=new Path2D;return m.roundRect(t.x+d,t.y+c,f,p,Math.min(a?o(a.trim().split(/\s+/)[0],Math.min(f,p)):0,f/2,p/2)),m}var ne=[`Top`,`Right`,`Bottom`,`Left`],D=(e,t)=>[2*e[0]-t[0],2*e[1]-t[1]],O=e=>e.width<=0||e.height<=0||e.width<=1&&e.height<=1,k;function A(e){if(k?.of===e)return k.is;let t;try{t=Intl.getCanonicalLocales(e)[0]}catch{}return k={of:e,is:t},t}function re(t,n,r){let{origin:i,region:a,pinnedIn:s,skip:l,onStale:u,cacheKey:p=document.documentElement.className,found:m}=r,g=i.left,_=i.top,v=[],y=e=>!a||e.right>a.left&&e.left<a.right&&e.bottom>a.top&&e.top<a.bottom,b=A(document.documentElement.lang),x=document.createRange(),S=(e,r,i=!1,a=getComputedStyle(e),o)=>{if(l?.(e)||a.display===`none`||a.visibility===`hidden`)return;let s=r*Number(a.opacity);if(s<.01)return;if(!i&&e!==n&&(a.position===`fixed`||a.position===`sticky`)){v.push({element:e,opacity:r}),m?.pinned.push(e);return}let c=()=>{let n=/flex|grid/.test(a.display),r=[];if(a.contentVisibility===`hidden`)return;let i=e instanceof HTMLDetailsElement&&!e.open?e.querySelector(`:scope > summary`):void 0;for(let t of e.childNodes){if(i!==void 0&&t!==i)continue;if(!(t instanceof Element)){r.push({node:t,childStyle:null,layer:1,z:0});continue}let e=getComputedStyle(t),a;if(e.position!==`fixed`&&e.position!==`sticky`&&e.display!==`contents`&&(a=t.getBoundingClientRect(),O(a)||!y(a)))continue;let[o,s]=ee(e,n);r.push({node:t,childStyle:e,layer:o,z:s,rect:a})}r.sort((e,t)=>e.layer-t.layer||e.z-t.z);for(let{node:e,childStyle:n,rect:i}of r)n?S(e,s,!1,n,i):e.nodeType===Node.TEXT_NODE&&(t.globalAlpha=s,w(t,e,a,g,_,b,y,x))};if(a.display===`contents`){c();return}let u=o??e.getBoundingClientRect();if(O(u)||!y(u))return;if(m){if(i)m.touched=!0;else if(!m.loose){let t=e.style;m.loose=a.animationName!==`none`||a.backgroundImage!==`none`&&a.backgroundAttachment.includes(`fixed`)||!!t&&!!(t.transform||t.translate||t.rotate||t.scale)}}let d={x:u.left-g,y:u.top-_,w:u.width,h:u.height},f=te(a.clipPath,d);f&&(t.save(),t.clip(f));try{T(e,a,u,d,s,c)}finally{f&&t.restore()}},T=(r,i,s,l,m,v)=>{let y=Math.min(parseFloat(i.borderTopLeftRadius)||0,s.width/2,s.height/2),b=/blur\(([\d.]+)px\)/.exec(i.backdropFilter);b&&E(t,l,y,Number(b[1])),t.globalAlpha=m;let x=i.backgroundClip!==`text`;if(x&&e(i.backgroundColor)&&(t.beginPath(),t.roundRect(l.x,l.y,l.w,l.h,y),t.fillStyle=i.backgroundColor,t.fill()),x&&i.backgroundImage!==`none`){let e={...l};a&&(e.x=Math.max(l.x,a.left-g),e.y=Math.max(l.y,a.top-_),e.w=Math.min(l.x+l.w,a.right-g)-e.x,e.h=Math.min(l.y+l.h,a.bottom-_)-e.y);let n=i.backgroundAttachment.includes(`fixed`)?{x:-g,y:-_,w:innerWidth,h:innerHeight}:l;t.save(),t.beginPath(),t.roundRect(l.x,l.y,l.w,l.h,y),t.clip(),C(t,i,n,e,u),t.restore()}if(i.borderWidth!==`0px`){let n=ne.map(e=>({width:parseFloat(i[`border${e}Width`])||0,line:i[`border${e}Style`],color:i[`border${e}Color`]})),[r,a,o,s]=n.map(e=>e.width),c=n.every(e=>e.width===r&&e.line===n[0].line&&e.color===n[0].color),u=[[l.x,l.y],[l.x+l.w,l.y],[l.x+l.w,l.y+l.h],[l.x,l.y+l.h]],d=[[l.x+s,l.y+r],[l.x+l.w-a,l.y+r],[l.x+l.w-a,l.y+l.h-o],[l.x+s,l.y+l.h-o]];n.forEach(({width:n,line:r,color:i},a)=>{if(!(!(n>0)||r===`none`||!e(i)||c&&a>0)){if(t.save(),t.beginPath(),c)t.roundRect(l.x+n/2,l.y+n/2,l.w-n,l.h-n,Math.max(0,y-n/2));else{let[e,n,r,i]=[u[a],u[(a+1)%4],d[(a+1)%4],d[a]];y>0&&(t.roundRect(l.x,l.y,l.w,l.h,y),t.clip(),t.beginPath());for(let[a,o]of[D(e,i),D(n,r),D(r,n),D(i,e)])t.lineTo(a,o);t.clip(),t.beginPath();let o=[(e[0]+i[0])/2,(e[1]+i[1])/2],s=[(n[0]+r[0])/2,(n[1]+r[1])/2];t.moveTo(...D(o,s)),t.lineTo(...D(s,o))}t.lineWidth=n,t.strokeStyle=i,t.setLineDash(r===`dashed`?[4,3]:[]),t.stroke(),t.restore()}})}if(r instanceof SVGSVGElement){h(t,r,i.color,l,u,p);return}if(r instanceof HTMLCanvasElement){r.width&&r.height&&o(r)&&t.drawImage(r,l.x,l.y,l.w,l.h);return}if(r instanceof HTMLImageElement){let e=r.currentSrc||r.src;if(!e)return;let n=r.complete&&r.naturalWidth&&o(r,e)?r:d(e);c(n,u)&&o(n,e)&&f(t,n,n.naturalWidth,n.naturalHeight,l,y,i);return}if(r instanceof HTMLVideoElement){r.readyState>=2&&r.videoWidth&&o(r,r.currentSrc)&&f(t,r,r.videoWidth,r.videoHeight,l,y,i);return}let S=r!==n&&i.overflow!==`visible`&&r!==document.body&&r!==document.documentElement;S&&(t.save(),t.beginPath(),t.roundRect(l.x,l.y,l.w,l.h,y),t.clip()),v(),S&&t.restore()};S(n,1);for(let e=0;e<v.length;e++){if(s){let t=v[e].element.getBoundingClientRect();if(!(t.right>s.left&&t.left<s.right&&t.bottom>s.top&&t.top<s.bottom))continue}S(v[e].element,v[e].opacity,!0)}t.globalAlpha=1}function ie(e,t,{omega:n,zeta:r},i){let a=e.x-t;if(r>.9995){let r=e.v+n*a,o=Math.exp(-n*i);e.x=t+(a+r*i)*o,e.v=(e.v-n*r*i)*o}else{let o=n*Math.sqrt(1-r*r),s=(e.v+r*n*a)/o,c=Math.exp(-r*n*i),l=Math.cos(o*i),u=Math.sin(o*i),d=(a*l+s*u)*c;e.x=t+d,e.v=c*o*(s*l-a*u)-r*n*d}let o=Math.max(1,Math.abs(t)),s=Math.abs(e.x-t)<5e-4*o&&Math.abs(e.v)<.005*o;return s&&(e.x=t,e.v=0),!s}var j={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},M={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},ae={...j,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},N={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},P={...j,stack:3.5,hold:.5};({...ae}),P.stack,P.hold;var F={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},I={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},L={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function oe(e){return L.on?Math.min(Math.max(L.reach*e,L.reachMin),Math.max(L.reachMin,L.reachMax)):0}var R=new WeakSet;function se(e,t,n=.55){return t>0?Math.sign(e)*t*(1-1/(Math.abs(e)*n/t+1)):0}var ce=(e,t,n)=>e+(t-e)*n,z=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),le=(e,t,n)=>{let r=z((n-e)/(t-e));return r*r*(3-2*r)},ue=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function de(e){for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor;if(ue(e))return e}return getComputedStyle(document.documentElement).colorScheme.includes(`dark`)?`black`:`white`}var fe=[`uDrops[0]`,`uDrops[1]`,`uDrops[2]`,`uDrops[3]`],pe=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,me=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function B(){let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return null;let n=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),r):null},r=n(t.VERTEX_SHADER,pe),i=n(t.FRAGMENT_SHADER,me),a=t.createProgram();if(!r||!i||!a)return null;if(t.attachShader(a,r),t.attachShader(a,i),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS)){for(let e of[r,i])t.getShaderParameter(e,t.COMPILE_STATUS)||console.warn(`[liquid-glass] shader failed to compile`,t.getShaderInfoLog(e));return null}t.useProgram(a),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let o=t.getAttribLocation(a,`a`);t.enableVertexAttribArray(o),t.vertexAttribPointer(o,2,t.FLOAT,!1,0,0);let s=()=>{let e=document.createElement(`canvas`);return{canvas:e,ctx:e.getContext(`2d`)}},c=e=>{t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e?t.LINEAR_MIPMAP_LINEAR:t.LINEAR)},l=e=>{let n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),c(e),e&&t.generateMipmap(t.TEXTURE_2D),n},u=s(),d=(e,n,r,i)=>{let a=n.width,o=n.height;if(!e.tex||e.w!==a||e.h!==o?(e.tex&&t.deleteTexture(e.tex),e.tex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,e.tex),c(r),t.texStorage2D(t.TEXTURE_2D,r?Math.floor(Math.log2(Math.max(a,o)))+1:1,t.RGBA8,a,o),e.w=a,e.h=o,i=null):t.bindTexture(t.TEXTURE_2D,e.tex),i&&u.ctx){let e=Math.min(a,Math.max(u.canvas.width,i.w)),r=Math.min(o,Math.max(u.canvas.height,i.h));(u.canvas.width!==e||u.canvas.height!==r)&&(u.canvas.width=e,u.canvas.height=r),i={x:Math.min(i.x,a-e),y:Math.min(i.y,o-r),w:e,h:r};let s=u.ctx;s.globalCompositeOperation=`copy`,s.imageSmoothingEnabled=!1,s.drawImage(n,i.x,i.y,i.w,i.h,0,0,i.w,i.h),t.texSubImage2D(t.TEXTURE_2D,0,i.x,o-i.y-i.h,t.RGBA,t.UNSIGNED_BYTE,u.canvas)}else i=null,t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,n);return r&&t.generateMipmap(t.TEXTURE_2D),i??null},f=s(),p=s();if(!f.ctx||!p.ctx)return null;let m=new Map,h=0,g=(e,t)=>{let n=s();return n.canvas.width=e,n.canvas.height=t,n},_=(e,t,n,r)=>{let i=`${e}x${t}|${n}x${r}`,a=m.get(i);if(!a){if(m.size>=12){let e=``,t=1/0;for(let[n,r]of m)r.used<t&&([e,t]=[n,r.used]);let n=m.get(e);for(let e of n?[n.back,n.front]:[])e&&(e.canvas.width=e.canvas.height=0);m.delete(e)}m.set(i,a={back:g(e,t),front:null,used:0})}return n&&!a.front&&(a.front=g(n,r)),a.used=++h,a},v={most:2},y=(e,t)=>{let n=e.refraction;if(!n||e.blob?.material||z(n.blurMix??1)<1)return 0;let r=Math.max(0,n.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return r>0?z(Math.floor(Math.log2(r*.8)-.5),0,v.most):0},b=new Map,x=s();if(!x.ctx)return null;let S=[],C=new Map,w=.5,T=!1,E=!1,ee={back:l(!0),front:l(!1)};t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,ee.front),t.activeTexture(t.TEXTURE0),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.uniform1i(t.getUniformLocation(a,`uBack`),0),t.uniform1i(t.getUniformLocation(a,`uFront`),1),t.uniform1i(t.getUniformLocation(a,`uAround`),2);let te={area:15e4,sigma:5,texel:2.5,most:3};t.uniform1i(t.getUniformLocation(a,`uFrostPic`),3);let ne=t.getUniformLocation(a,`uFrostPass`),D=0,O={tex:null,fbo:null,w:0,h:0,broken:!1},k=(e,n)=>{if(O.broken)return!1;if(O.tex&&O.w>=e&&O.h>=n)return!0;let r=Math.max(O.w,e),i=Math.max(O.h,n);return O.tex&&t.deleteTexture(O.tex),O.tex=t.createTexture(),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,O.tex),c(!1),t.texStorage2D(t.TEXTURE_2D,1,t.RGBA8,r,i),O.fbo??=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,O.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,O.tex,0),O.broken=t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE,t.bindFramebuffer(t.FRAMEBUFFER,null),O.w=r,O.h=i,!O.broken},A=new Map,re=e=>(A.has(e)||A.set(e,t.getUniformLocation(a,e)),A.get(e)??null),P=[],ue=[],de=[],B=(e,t,n,r,i)=>{ue.push(e),de.push(n===void 0?1:r===void 0?2:i===void 0?3:4),P.push(t,n??0,r??0,i??0)},ge=new Map,_e=()=>{for(let e=0;e<ue.length;e++){let n=e*4,r=P[n],i=P[n+1],a=P[n+2],o=P[n+3],s=ge.get(ue[e]);if(s&&s[0]===r&&s[1]===i&&s[2]===a&&s[3]===o)continue;s?[s[0],s[1],s[2],s[3]]=[r,i,a,o]:ge.set(ue[e],s=[r,i,a,o]);let c=re(ue[e]);de[e]===1?t.uniform1f(c,r):de[e]===2?t.uniform2f(c,r,i):de[e]===3?t.uniform3f(c,r,i,a):t.uniform4f(c,r,i,a,o)}},ve=new WeakMap,V=new Set,ye=window.matchMedia(`(prefers-reduced-motion: reduce)`),H=!1,U=document.createElement(`canvas`);U.width=U.height=1;let W=U.getContext(`2d`,{willReadFrequently:!0}),G=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,K=new Map,be=e=>{if(!W)return[1,1,1,1];let t=G.test(e)&&!/currentcolor/i.test(e),n=t?K.get(e):void 0;if(n)return[n[0],n[1],n[2],n[3]];let r=document.createElement(`span`);r.style.color=e,document.body.appendChild(r);let i=getComputedStyle(r).color;r.remove(),W.clearRect(0,0,1,1),W.fillStyle=i,W.fillRect(0,0,1,1);let[a,o,s,c]=W.getImageData(0,0,1,1).data;return t&&(K.size>400&&K.clear(),K.set(e,[a/255,o/255,s/255,c/255])),[a/255,o/255,s/255,c/255]},q={x:0,y:0,active:!1,moved:!1,mix:0},J={x:0,y:0,over:null,id:-1},xe=new Map,Se=!1,Y=e=>e.canvas.parentElement,Ce=e=>!!e.blob&&Math.abs(J.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(J.y-(e.sy+e.blob.y))<=e.blob.hy,we=(e,t)=>{if((Math.abs(J.x-t.sx)>t.hx||Math.abs(J.y-t.sy)>t.hy)&&!Ce(t))return!1;if(t.free)return!0;let n=Y(e);return!!n&&J.over instanceof Node&&n.contains(J.over)&&!n.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)},Te=e=>{let t=Y(e);for(let[n,r]of xe){let i=Y(n);if(n!==e&&!r.free&&n.visible&&t&&i&&i!==t&&t.contains(i)&&we(n,r))return!1}return!0},Ee=(e,t,n)=>{let r=xe.get(e);if(!r)return!1;let i=r.press||r.key,a=F.on&&i?F.press:0;if(n){let e=r.glow.x!==a;return r.glow.x=a,r.glow.v=0,e}return ie(r.glow,a,i?{omega:2*Math.PI/Math.max(F.rise,.01),zeta:z(1-F.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(F.fade,.01),zeta:1},t)},De=`:is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])`,Oe=new Map,ke=(e,t=!1)=>{if(t)return{...ke(e),...N};if(e<=0)return j;if(e>=1)return ae;let n={...j};for(let t of Object.keys(n))n[t]=ce(j[t],ae[t],e);return n},X=(e,t,n,r,i,a=!1,o=!1)=>{let s=Y(e);if(!s)return null;let c=Oe.get(e);c||Oe.set(e,c={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let l=s.getBoundingClientRect();c.glow.x<.08&&(c.spread.x=c.spread.v=0),c.x=t===void 0?0:z(t-(l.left+l.width/2),-l.width/2,l.width/2),c.y=n===void 0?0:z(n-(l.top+l.height/2),-l.height/2,l.height/2),c.choice=!!r,c.halo=a,c.brief=o,c.height=(r??i??s).offsetHeight,c.small=r?0:1-le(2,2.4,(i??s).offsetWidth/Math.max(c.height,1));let u=ke(c.small,c.brief);return c.level=Math.min(Math.max(c.glow.x,0)+(r?u.select:1),u.stack),c.hold=u.hold,$(),c},Z=(e,t,n)=>{let r=Oe.get(e);if(!r)return!1;if(n){let e=r.glow.x!==0;return r.glow.x=r.glow.v=r.spread.x=r.spread.v=r.hold=0,e}let i=r.by!==-1||r.key||r.hold>0,a=r.hold>0;r.hold=Math.max(0,r.hold-t);let o=ke(r.small,r.brief),s=ie(r.glow,i?r.level:0,{omega:i?o.riseSpeed:o.fadeSpeed,zeta:1},t),c=ie(r.spread,i||r.glow.x>.004?1:0,{omega:o.spreadSpeed,zeta:1},t);return a||s||c&&r.glow.x>.004},Ae=e=>{let t=Oe.get(e);if(!t||t.glow.x<=.004)return;let n=ke(t.small,t.brief),r=Math.max(.5,e.grow??1),i=z(t.spread.x),a=t.choice?n.selectReach+n.selectSpread*i:n.reach+n.spread*i;return{x:t.x/r,y:t.y/r,r:t.height*a,amount:Math.max(0,t.glow.x)*n.amount,blob:1,halo:t.halo?{around:`body`,amount:n.halo}:void 0}},je=new Map,Me=e=>{let t=je.get(e);return t||je.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:``,scaled:``}),t},Ne=(e,t)=>{let n=e.getBoundingClientRect();return{x:n.left+n.width/2-t.x.x,y:n.top+n.height/2-t.y.x}},Pe=(e,t)=>{t.by=null,e.held=!1},Fe=(e,t,n)=>{let r=je.get(e);if(!r&&e.grow===void 0)return!1;let i=Y(e);if(!i)return!1;let a=r??Me(e);a.by&&(e.pull!==!0||!I.on)&&Pe(e,a);let o=1,s=1,c=!1;if(n)a.x.x=a.x.v=a.y.x=a.y.v=a.driftX=a.driftY=0;else if(a.by||a.x.x!==0||a.y.x!==0||a.x.v!==0||a.y.v!==0||a.driftX!==0||a.driftY!==0){let e=Math.max(i.offsetWidth,1),n=Math.max(i.offsetHeight,1),r=Math.max(e,n),l=r<=I.smallUntil,u=0,d=0,f=a.by;if(f){let o=Ne(i,a),s=l?f.nowX-f.x-(o.x-f.cx):f.nowX-z(f.nowX,o.x-e/2,o.x+e/2),c=l?f.nowY-f.y-(o.y-f.cy):f.nowY-z(f.nowY,o.y-n/2,o.y+n/2),p=l?I.smallReach+I.smallReachPerPx*r:Math.min(I.reachMax,I.reach+I.reachPerPx*r);u=se(s,p,I.resistance),d=se(c,p,I.resistance),t>0&&(a.driftX+=((o.x-f.lastX)/t-a.driftX)*Math.min(1,t*I.driftIn),a.driftY+=((o.y-f.lastY)/t-a.driftY)*Math.min(1,t*I.driftIn)),f.lastX=o.x,f.lastY=o.y}else a.driftX=Math.abs(a.driftX)<1?0:a.driftX*Math.exp(-t*I.driftOut),a.driftY=Math.abs(a.driftY)<1?0:a.driftY*Math.exp(-t*I.driftOut);let p=f?{omega:2*Math.PI/(I.follow+I.followPerPx*f.size),zeta:1}:{omega:2*Math.PI/I.release,zeta:1-I.releaseBounce},m=ie(a.x,u,p,t),h=ie(a.y,d,p,t),g=l?I.smallStretchMax:I.stretchMax,_=(e,t,n)=>Math.min(g,I.stretch*Math.abs(e.x)/t+I.stretchPerSpeed*Math.abs(e.v)+I.stretchPerDrift*Math.abs(n)),v=_(a.x,e,a.driftX),y=_(a.y,n,a.driftY);o=(1+v)/Math.sqrt(1+y),s=(1+y)/Math.sqrt(1+v),c=!!f||m||h||a.driftX!==0||a.driftY!==0}let l=Math.abs(a.x.x)>.01||Math.abs(a.y.x)>.01,u=`${a.x.x.toFixed(3)}px`,d=`${a.y.x.toFixed(3)}px`,f=l?a.own?`calc(${a.own[0]} + ${u}) calc(${a.own[1]??`0px`} + ${d})`:`${u} ${d}`:``,p=e.grow??1,m=Math.abs(o-1)<1e-4&&Math.abs(s-1)<1e-4,h=m?p===1?``:p.toFixed(4):`${(p*o).toFixed(5)} ${(p*s).toFixed(5)}`;(f!==a.moved||h!==a.scaled)&&(c=!0),f!==a.moved&&(i.style.translate=a.moved=f),h!==a.scaled&&(i.style.scale=a.scaled=h);let g=e.pulled??={x:0,y:0,sx:1,sy:1};return g.x=l?a.x.x:0,g.y=l?a.y.x:0,g.sx=m?1:o,g.sy=m?1:s,c},Ie=e=>{let t=q.x-e.screenX,n=q.y-e.screenY,r=Math.hypot(t,n),i=e.cursorLight?q.mix:0;return{aim:i>0&&r>.5?Math.round(360/Math.PI*Math.atan2(n,t))*Math.PI/360:-Math.PI/2,mix:i}},Le=(e,t)=>{let n=F.on&&t.pointerLight!==!1?z(e.glow.x):0;if(n<=0)return null;let r=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],i=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),a=z(F.size*2*i,F.sizeMin,Math.max(F.sizeMin,F.sizeMax));return[e.x,e.y,a,n*z(ce(F.strengthDark,F.strength,le(.25,.6,r)))]},Re=Array.from({length:4},(e,t)=>[`uNear`,`uNearShape`,`uNearTint`,`uNearLine`,`uNearLook`,`uNearShade`,`uNearMirror`,`uNearGlow`,`uNearLight`].map(e=>`${e}[${t}]`)),ze=Array.from({length:4},(e,t)=>`uNearPair[${t}]`),Be=Re[0].length*4+2,Ve=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*z((1-e.refraction.frost)/.4):0,He=e=>{let t=e.reflection?z(e.reflection.height*M.reach,M.reachMin,Math.max(M.reachMin,M.reachMax)):0;return{deep:Math.max(.01,M.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:Ve(e)>0&&e.reflection?t:0,soft:Math.max(0,M.soft)*t}},Ue=new Map,Q=new Set,We=!1,Ge=(e,t)=>{let n=Y(e);if(!n||!t||t.width<2||t.height<2)return null;let r=t.scale&&t.scale>0?t.scale:1,i=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),a=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:n,g:r,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*r,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*r,hy:Math.max(t.hy,.5*t.unit)*r,r:i*r,fr:Math.min(Math.max(i,a),Math.max(0,Math.min(t.hx,t.hy)-.5))*r,rest:120*t.unit*r,du:t.unit*r}},Ke=(e,t,n,r,i)=>{let a=1/e.du,o=t.m,s=o.refraction,c=o.border?Math.max(0,o.borderWidth??1):0,l=o.border??o.color;i.push((t.x-e.sx)*a,(t.y-e.sy)*a,t.hx*a,t.hy*a),i.push(t.r*a,t.fr*a,Math.max(n*a,.001),Math.max(o.bevel,2)*t.du*a),i.push(o.color[0],o.color[1],o.color[2],s?z(s.frost):0),i.push(l[0],l[1],l[2],c>0?z(o.borderAlpha??1):0),i.push((s?.refract??0)*t.du*a,+!!s,c*t.g*a,Ie(o).aim),i.push(o.shadow*o.strength,o.shadowSoftness*t.du*a,o.shadowOffset*t.du*a,t.du*a);let u=He(o),d=Ve(e.m);i.push(u.deep*t.g*a,u.reach*t.g*a,u.soft*t.g*a,d>0?Ve(o)/d:0);let f=o.glow??Ae(t.v);f?i.push((t.sx+f.x*t.g-e.sx)*a,(t.sy+f.y*t.g-e.sy)*a,f.r*t.g*a,Math.max(0,f.amount)):i.push(0,0,1,0);let p=xe.get(t.v),m=p?Le(p,o):null;m?i.push((t.sx+m[0]*t.g-e.sx)*a,(t.sy+m[1]*t.g-e.sy)*a,m[2]*t.g*a,m[3]):i.push(0,0,1,0),i.push(e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,r)},qe=e=>{let t=[],n=new Set;for(let r of V){if(r.button!==!0||!r.visible)continue;n.add(r);let i=e.get(r);i===void 0&&e.set(r,i=r.lens(!1));let a=Ge(r,i);a&&t.push(a)}Q=n;let r=new Set,i=new Set,a=new Set;for(let e of t){let n=[];for(let r of t){if(r===e||e.host.contains(r.host)||r.host.contains(e.host))continue;let t=oe(Math.min(e.rest,r.rest));if(t<=0)continue;let i=Math.max(Math.abs(r.x-e.x)-e.hx-r.hx,Math.abs(r.y-e.y)-e.hy-r.hy),a=t*(1-le(.5,1,i/t));a>.05&&n.push({b:r,gap:i,k:a,join:(1-le(t/4,t/2,i))*z(L.light)})}n.sort((e,t)=>e.gap-t.gap);let o=[],s=[];for(let{b:t,k:r,join:i}of n.slice(0,4))Ke(e,t,r,i,o),s.push(t.host);let c=Ue.get(e.v);((c?.length??0)!==o.length||o.some((e,t)=>e!==c[t]))&&r.add(e.v),o.length?(Ue.set(e.v,o),a.add(e.v)):Ue.delete(e.v);let l=e.v.near??[];(l.length!==s.length||s.some(e=>!l.includes(e)))&&(e.v.near=s.length?s:void 0,i.add(e.v))}for(let e of[...Ue.keys()])a.has(e)||(Ue.delete(e),r.add(e));return{changed:r,regrouped:i}},Je={grain:32,most:.85},Ye=(e,t,n,r,i,a)=>{let o=t.refraction;if(!o?.part||a||(o.blur??0)>0||(o.radial??0)>0||o.bezel&&o.bezel.depth>0||o.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&L.on&&Ue.get(e)?.length)return null;let s=t.unit,c=o.magnify>=0?1:1/(1+o.magnify),l=Math.max(t.hx,s/2)+2,u=Math.max(t.hy,s/2)+2,d=Math.abs(o.refract)*(1+.35*Math.abs(o.dispersion))*s,f=Math.max(o.blurCenter,o.blurEdge)+Math.log2(Math.max(s*n/2.27,.001)),p=2**(Math.ceil(Math.max(f,0))+2)+4,m=(e,t,r)=>{let i=Math.max(0,Math.floor(z(e*n,0,r)-p)),a=Math.min(r,Math.ceil(z(t*n,0,r)+p)),o=Math.min(r,Math.ceil((a-i)/Je.grain)*Je.grain);return[Math.max(0,Math.min(i,r-o)),o]},[h,g]=m(t.cx+Math.min(0,c*(t.bodyX-l))-d,t.cx+Math.max(0,c*(t.bodyX+l))+d,r),[_,v]=m(t.cy-c*u-d,t.cy+c*u+d,i);return g*v<Je.most*r*i?{x:h,y:_,w:g,h:v}:null},Xe=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,Ze={pad:3,most:.85},Qe=(e,t,n,r,i,a)=>{if(i||a||e.blob||e.droplet&&e.droplet.r>0||e.droplets?.length)return null;let o=e.unit,s=Math.max(e.hx/o,.5),c=Math.max(e.hy/o,.5),l=s,u=c,d=c;if(e.shadow*e.strength>0){let t=e.shadowSoftness,n=e.shadowOffset;if(!(t>0)||!Number.isFinite(n))return null;l=s+1.5*t,u=c+Math.max(0,t-n,1.5*t-1.6*n),d=c+Math.max(0,t+n,1.5*t+1.6*n)}let f=o*t,p=(e.cx+e.bodyX)/o,m=e.cy/o,h=Math.max(0,Math.floor((p-l)*f)-Ze.pad),g=Math.min(n,Math.ceil((p+l)*f)+Ze.pad),_=Math.max(0,Math.floor((m-u)*f)-Ze.pad),v=Math.min(r,Math.ceil((m+d)*f)+Ze.pad);return g>h&&v>_&&(g-h)*(v-_)<Ze.most*n*r?{x:h,y:_,w:g-h,h:v-_}:null},$e=(n,r,i,a)=>{let o=a===void 0?n.lens(r):a,s=ve.get(n);if(s||ve.set(n,s={sent:[],box:``}),!o||o.width<2||o.height<2){n.ctx.clearRect(0,0,n.canvas.width,n.canvas.height),s.sent.length=0;return}let c=`${o.left}|${o.top}|${o.width}|${o.height}`;if(c!==s.box){s.box=c;let e=n.canvas.style;e.left=`${o.left}px`,e.top=`${o.top}px`,e.width=`${o.width}px`,e.height=`${o.height}px`}let l=Math.min(window.devicePixelRatio||1,2),u=Math.max(2,Math.round(o.width*l)),f=Math.max(2,Math.round(o.height*l));(n.canvas.width!==u||n.canvas.height!==f)&&(n.canvas.width=u,n.canvas.height=f,s.sent.length=0);let m=o.unit,h=o.refraction,g=!0,v,E,A=!!h&&h.paint.length>1,re=y(o,l),ie=h?.part?Ye(n,o,l,u,f,re):null;if(h){v=b.get(n),v||b.set(n,v={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null});let e=performance.now(),t=v.w===u&&v.h===f&&v.skip===re,r=Xe(v.held,ie);if(g=!i&&t&&r&&e-v.at<120,!g){let n=re?Math.max(2,Math.ceil(u/2**re)):u,i=re?Math.max(2,Math.ceil(f/2**re)):f,a=_(n,i,A?u:0,A?f:0);a.back.ctx.setTransform(1,0,0,1,0,0),a.back.ctx.clearRect(0,0,n,i),re?a.back.ctx.setTransform(n/o.width,0,0,i/o.height,0,0):a.back.ctx.setTransform(l,0,0,l,0,0),A&&a.front&&(a.front.ctx.setTransform(1,0,0,1,0,0),a.front.ctx.clearRect(0,0,u,f),a.front.ctx.setTransform(l,0,0,l,0,0)),g=h.paint(a.back.ctx,(a.front??p).ctx)===!1&&t&&r,g||(E=a,v.w=u,v.h=f,v.skip=re,v.at=e)}}P.length=ue.length=de.length=0;let j=h?z((1-h.frost)/.4):0,ae=o.strength*Math.max(0,o.tune?.mirror??1)*j,N=ae>.001?o.reflection:void 0;if(r&&o.reflection&&!N){let e=C.get(n);e&&(e.due=!0)}let I;if(N){let e=C.get(n);e||C.set(n,e={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let t=e,a=z(N.height*M.reach,M.reachMin,Math.max(M.reachMin,M.reachMax)),s=Math.max(2,Math.ceil((o.width+2*a)*w)),c=Math.max(2,Math.ceil((o.height+2*a)*w)),l=performance.now();if((r||N.live&&i||e.w!==s||e.h!==c||e.reach!==a)&&(e.due=!0),e.due&&e.w&&T&&!N.live&&l-e.at<2e3)e.busy=!0;else if(e.due&&e.w&&l-e.at<400)e.timer||(e.timer=window.setTimeout(()=>{t.timer=0,C.get(n)===t&&(n.repaint=!0,$())},400-(l-e.at)));else if(e.due){e.due=!1,(x.canvas.width!==s||x.canvas.height!==c)&&(x.canvas.width=s,x.canvas.height=c);let t=x.ctx;t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,s,c),t.setTransform(w,0,0,w,a*w,a*w),N.paint(t,a),I=e,e.w=s,e.h=c,e.at=l,e.left=o.left,e.top=o.top,e.reach=a,S.push(e),g=!1}B(`uAroundBox`,(e.left-o.left-e.reach)/m,(e.top-o.top-e.reach)/m,e.w/w/m,e.h/w/m),B(`uAroundScale`,w*m),B(`uReach`,a/m)}else B(`uAroundBox`,0,0,1,1),B(`uAroundScale`,1),B(`uReach`,0);B(`uTextured`,+!!h),B(`uRefract`,h?.refract??0),B(`uMag`,h?.magnify??0),B(`uDisp`,h?.dispersion??0),B(`uBlurCenter`,h?.blurCenter??0),B(`uBlurEdge`,h?.blurEdge??0),B(`uBlurShift`,Math.log2(Math.max(m*l/2.27,.001))),B(`uFrost`,h?.frost??0),B(`uBackSkip`,re),B(`uFrostBlur`,Math.max(0,h?.blur??0)/m),B(`uFrostMix`,z(h?.blurMix??1));let oe=Math.max(0,h?.radial??0);B(`uRadial`,oe*window.innerWidth/m,oe*window.innerHeight/m);let R=h?.bezel&&h.bezel.depth>0?h.bezel:void 0;B(`uBezel`,R?R.depth/m:0,R?R.bend/m:0,R?z(R.zoom??1,.25,8):1,R?Math.max(0,R.split??0):0),B(`uBezelShine`,R?z(R.shine??0):0),B(`uCssPx`,1/m),B(`uSize`,u,f),B(`uUnit`,m*l),B(`uDevicePx`,1/(m*l)),B(`uCenter`,o.cx/m,o.cy/m),B(`uHalf`,Math.max(o.hx/m,.5),Math.max(o.hy/m,.5));let se=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)/m);B(`uRadius`,se);let ce=h?R?R.depth/m:o.band??0:0;B(`uBand`,ce);let le=e=>Math.min(Math.max(e,ce),Math.max(0,(Math.min(o.hx,o.hy)-.5)/m));B(`uFieldRadius`,le(se));let[pe,me,he,ge]=o.corners?o.corners.map(e=>Math.max(0,Math.min(e,o.hx-.5,o.hy-.5)/m)):[se,se,se,se];B(`uCorners`,pe,me,he,ge),B(`uFieldCorners`,le(pe),le(me),le(he),le(ge)),B(`uBodyX`,o.bodyX/m),B(`uDrop`,(o.droplet?.x??0)/m,(o.droplet?.r??0)/m,(o.droplet?.k??0)/m);let V=o.droplets,ye=V?Math.min(fe.length,V.length):0;B(`uDropCount`,ye);for(let e=0;e<ye;e++)B(fe[e],V[e].x/m,V[e].y/m,V[e].r/m,V[e].k/m);let H=o.blob;B(`uBlob`,(H?.x??0)/m,(H?.y??0)/m,(H?.hx??0)/m,(H?.hy??0)/m),B(`uBlobShape`,(H?.r??0)/m,(H?.k??0)/m),B(`uBlobNeck`,(H?.neck?.x??0)/m,(H?.neck?.w??0)/m),B(`uBlobFade`,H?.fade?.amount??0,H?.fade?.reach??.5);let U=H?.material;B(`uBlobMat`,z(U?.frost??0),Math.max(0,U?.blur??0)/m,Math.max(.05,U?.bendCurve??1.6),.35*Math.max(.05,U?.bendDepth??1)),B(`uBlobLine`,Math.max(0,U?.borderWidth??0)/m,z(U?.borderAlpha??0),+!!U,z(U?.borderShade??1));let W=U?.color??o.color;B(`uBlobLook`,W[0],W[1],W[2],Math.max(0,U?.saturation??o.tune?.saturation??1)),B(`uBevel`,Math.max(o.bevel,2));let G=o.tune??{};B(`uRim`,.55*o.strength*(G.rim??1)),B(`uCaustic`,.08*o.strength*(G.caustic??1)),B(`uInner`,.1*o.strength*(G.inner??1)),B(`uTopRefl`,.3*o.strength*(G.reflection??1)),B(`uTopBase`,.02*o.strength*(G.reflection??1)),B(`uRimWidth`,Math.max(.05,G.rimWidth??1)),B(`uFresnel`,.02*(G.fresnel??1));let K=o.reflection?z(o.reflection.height*M.reach,M.reachMin,Math.max(M.reachMin,M.reachMax)):0,be=Math.max(.01,M.depth)*Math.max(1,Math.min(o.hx,o.hy,K||1/0))/m;B(`uMirror`,z(M.line)*ae,M.band*ae,be,z(M.dim)),B(`uSoft`,Math.max(0,M.soft)*K/m);let q=Math.max(M.near+M.mid+M.far,.001);B(`uSeen`,M.near/q,M.mid/q,M.far/q,Math.max(0,M.gain)),B(`uBounce`,Math.max(0,M.bounce),z(M.tint)*j),B(`uFall`,Math.max(.05,M.fall)),B(`uUnder`,Math.max(0,M.under),Math.max(M.under+.001,M.underFull)),B(`uBendCurve`,Math.max(.05,G.bendCurve??1.6)),B(`uEdgeBand`,.35*Math.max(.05,G.bendDepth??1)),B(`uSaturation`,Math.max(0,G.saturation??1)),B(`uFrostEdge`,Math.max(.05,G.frostEdge??1)),B(`uShadow`,o.shadow*o.strength),B(`uShadowSoft`,o.shadowSoftness),B(`uShadowOffset`,o.shadowOffset),B(`uShadowFlush`,+!!o.shadowFlush),B(`uSurface`,...o.surface),B(`uColor`,...o.color),B(`uEdgeClear`,o.edgeClear),B(`uBorder`,...o.border??o.color);let Ee=o.outline&&o.outline.alpha>0?Math.max(0,o.outline.width):0;B(`uBorderWidth`,o.border?(Math.max(0,o.borderWidth??1)+Ee)/m:0),B(`uOutline`,...o.outline?.color??o.color,Ee?z(o.outline.alpha):0),B(`uOutlineWidth`,Ee/m),B(`uBorderAlpha`,z(o.borderAlpha??1));let{aim:De,mix:Oe}=Ie(o);B(`uLightDir`,Math.cos(De),Math.sin(De)),B(`uLightMix`,Oe);let ke=o.glow??Ae(n);B(`uGlow`,(ke?.x??0)/m,(ke?.y??0)/m,(ke?.r??0)/m,Math.max(0,ke?.amount??0)),B(`uGlowHalo`,ke?.halo?ke.halo.around===`blob`&&H?2:1:0,z(ke?.halo?.amount??0)),B(`uGlowBlob`,z(ke?.blob??1));let X=xe.get(n),Z=o.lightOf&&o.lightOf!==n?xe.get(o.lightOf):void 0;if(Z)X={...Z,x:Z.x+Z.sx-Z.bodyX-o.screenX,y:Z.y+Z.sy-o.screenY};else if(F.on&&o.pointerLight!==!1){if(!X){let e=Y(n);X={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!e&&getComputedStyle(e).pointerEvents===`none`,sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},xe.set(n,X)}X.sx=o.screenX+o.bodyX,X.sy=o.screenY,X.hx=o.hx,X.hy=o.hy,X.bodyX=o.bodyX,X.blob=H?{x:H.x,y:H.y,hx:H.hx,hy:H.hy}:null;let e=X.press||J.id!==-1&&we(n,X)&&Te(n);e!==X.press&&(Se=!0,e&&(X.x=J.x-o.screenX,X.y=J.y-o.screenY,X.onBlob=Ce(X)&&(Math.abs(J.x-X.sx)>X.hx||Math.abs(J.y-X.sy)>X.hy))),X.press=e}let je=X?Le(X,o):null;je?B(`uLight`,je[0]/m,je[1]/m,je[2]/m,je[3]):B(`uLight`,0,0,1,0);let Me=n.button===!0&&L.on?Ue.get(n):void 0,Ne=Me?Math.min(4,Me.length/Be):0;B(`uNearCount`,Ne),Ne&&B(`uNearFade`,Math.max(.01,L.lightFade));for(let e=0;e<Ne;e++){let t=Re[e];for(let n=0;n<t.length;n++){let r=e*Be+n*4;B(t[n],Me[r],Me[r+1],Me[r+2],Me[r+3])}B(ze[e],Me[e*Be+Be-2],Me[e*Be+Be-1])}if(g&&s.sent.length===P.length&&P.every((e,t)=>e===s.sent[t]))return;s.sent=P.slice(),(e.width<u||e.height<f)&&(e.width=Math.max(e.width,u),e.height=Math.max(e.height,f)),t.viewport(0,0,u,f),t.activeTexture(t.TEXTURE0),v&&E?v.held=d(v.back,E.back.canvas,!0,ie):t.bindTexture(t.TEXTURE_2D,v?.back.tex??ee.back),t.activeTexture(t.TEXTURE1),v&&E?.front&&A?d(v.front,E.front.canvas,!1):t.bindTexture(t.TEXTURE_2D,A&&v?.front.tex||ee.front),t.activeTexture(t.TEXTURE2),I?d(I.pic,x.canvas,!0):t.bindTexture(t.TEXTURE_2D,N&&C.get(n)?.pic.tex||ee.back),_e();let Pe=h&&!H?.material?Math.max(0,h.blur??0)*Math.min(1,Math.max(.05,G.frostEdge??1))*l:0,Fe=Pe>=te.sigma&&4*o.hx*o.hy*l*l>=te.area?Math.min(te.most,Math.floor(Pe/te.texel)):0,Ve=Fe>=2?Math.ceil(u/Fe)+1:0,He=Fe>=2?Math.ceil(f/Fe)+1:0;if(Fe>=2&&k(Ve,He)){let e=1/(Fe*O.w),n=1/(Fe*O.h);t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,ee.front),t.bindFramebuffer(t.FRAMEBUFFER,O.fbo),t.invalidateFramebuffer(t.FRAMEBUFFER,[t.COLOR_ATTACHMENT0]),t.viewport(0,0,Ve,He),t.uniform4f(ne,1,Fe,e,n),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,u,f),t.bindTexture(t.TEXTURE_2D,O.tex),t.uniform4f(ne,2,Fe,e,n),D=2}else D&&=(t.uniform4f(ne,0,1,0,0),0);let Q=Qe(o,l,u,f,Ne,!!ke?.halo);Q&&(t.enable(t.SCISSOR_TEST),t.scissor(Q.x,f-Q.y-Q.h,Q.w,Q.h)),t.drawArrays(t.TRIANGLES,0,3),n.ctx.clearRect(0,0,u,f),Q?(t.disable(t.SCISSOR_TEST),n.ctx.drawImage(e,Q.x,e.height-f+Q.y,Q.w,Q.h,Q.x,Q.y,Q.w,Q.h)):n.ctx.drawImage(e,0,e.height-f,u,f,0,0,u,f),n.drawn?.()},et=new Set,tt=e=>{let t=!1;for(let n of[...et])n(e)?t=!0:et.delete(n);return t},nt=!1,rt=0,it=e=>{let t=rt?Math.min((e-rt)/1e3,1/30):1/60;rt=e,nt=tt(t),nt?requestAnimationFrame(it):rt=0},at=()=>{!nt&&et.size&&(nt=!0,requestAnimationFrame(it))},ot=0,st=0,ct=e=>{if(ot=0,H)return;let t=st?Math.min((e-st)/1e3,1/30):1/60;st=e;let n=ye.matches,r=q.active&&!n?1:0,i=q.mix;q.mix+=(r-q.mix)*Math.min(1,t*6),Math.abs(q.mix-r)<.002&&(q.mix=r);let a=q.moved||q.mix!==i;q.moved=!1;let o=q.mix!==r;T=E||o,tt(t)&&(o=T=!0);let s=L.on;if(!s&&Ue.size){for(let e of Ue.keys())e.near=void 0,e.dirty=!0;Ue.clear()}let c=[],l=We;We=!1;for(let e of V){let r=e.step(t,n),i=Fe(e,t,n),u=r||i,d=Ee(e,t,n),f=Z(e,t,n),p=d||f;(u||p)&&(o=T=!0);let m=s&&e.button===!0;if(m&&e.visible!==Q.has(e)&&(l=!0),!e.visible)continue;let h=e.repaint===!0;if(u||p||e.dirty||h||a){let t=e.dirty;e.dirty=!1,e.repaint=!1,m?c.push({v:e,refresh:t,repaint:u||t||h}):$e(e,t,u||t||h)}}if(s&&(c.length||l)){let e=new Map;for(let t of c)e.set(t.v,t.v.lens(t.refresh));let{changed:t,regrouped:n}=qe(e);for(let t of c)$e(t.v,t.refresh,t.repaint||n.has(t.v),e.get(t.v));for(let r of t)r.visible&&!c.some(e=>e.v===r)&&$e(r,!1,n.has(r),e.get(r))}if(Se&&(o=!0),Se=!1,o)for(let e of S)e.busy=!0;if(S.length=0,E=o,o)$();else{ot||(st=0);let e=!1;for(let[t,n]of C)n.busy&&(n.busy=!1,n.due=!0,n.at=0,t.repaint=!0,e=!0);e&&$()}},$=()=>{!ot&&!H&&(ot=requestAnimationFrame(ct))},lt=()=>{for(let e of V)e.dirty=!0;$()};window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(q.x=e.clientX,q.y=e.clientY,q.active=!0,q.moved=!0,$())},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{q.active=!1,q.moved=!0,$()}),window.addEventListener(`pointerdown`,e=>{if(!I.on||e.button!==0||ye.matches||!(e.target instanceof Node)||R.has(e))return;let t=null,n=null;for(let r of V){let i=Y(r);if(r.pull===!0&&i&&i.contains(e.target)&&!i.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(je.get(r)?.by)return;(!n||n.contains(i))&&(t=r,n=i)}}if(!t||!n)return;let r=Me(t);if(!r.moved){let e=getComputedStyle(n).translate;r.own=!e||e===`none`?null:e.split(` `)}let i=Ne(n,r);r.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:i.x,cy:i.y,lastX:i.x,lastY:i.y,size:Math.max(n.offsetWidth,n.offsetHeight)},r.driftX=r.driftY=0,t.held=!0,$()},{passive:!0,capture:!0}),window.addEventListener(`pointermove`,e=>{for(let t of je.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,$())},{passive:!0,capture:!0});let ut=e=>{for(let[t,n]of je)n.by?.id===e.pointerId&&(Pe(t,n),$())};window.addEventListener(`pointerup`,ut,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,ut,{passive:!0,capture:!0});let dt=()=>{q.moved=!0,$()};window.addEventListener(`pointermove`,e=>{F.on&&e.pointerId===J.id&&(J.x=e.clientX,J.y=e.clientY,J.over=e.target,dt())},{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{F.on&&e.button===0&&!R.has(e)&&(J.x=e.clientX,J.y=e.clientY,J.over=e.target,J.id=e.pointerId,dt())},{passive:!0,capture:!0});let ft=e=>{if(e.pointerId===J.id){J.id=-1;for(let e of xe.values())e.press=!1;dt()}};window.addEventListener(`pointerup`,ft,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,ft,{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{if(e.button!==0||R.has(e)||!(e.target instanceof Node))return;let t=e.target instanceof Element?e.target.closest(De):null,n=t&&!t.matches(`[data-disabled], [aria-disabled="true"]`)?t:null,r=null,i=null;for(let t of V){let a=Y(t);a&&!a.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)&&((t.button===!0?!(t.pressArea??a).contains(e.target):!n||t.choices===!1||!t.visible||!a.contains(n))||(!i||i.contains(a))&&(r=t,i=a))}let a=r&&X(r,e.clientX,e.clientY,r.button===!0?void 0:n??void 0);a&&(a.by=e.pointerId)},{passive:!0,capture:!0});let pt=e=>{for(let t of Oe.values())t.by===e.pointerId&&(t.by=-1,$())};window.addEventListener(`pointerup`,pt,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,pt,{passive:!0,capture:!0});let mt=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&e.repeat)return;if(!t){for(let e of Oe.values())e.key=!1;return $()}let n=document.activeElement;if(!n)return;let r=n.closest(De),i=r&&!r.matches(`[data-disabled], [aria-disabled="true"]`)?r:null,a=null,o=null;for(let e of V){let t=Y(e);if(t&&!t.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(e.button===!0){if(!n.contains(e.canvas))continue;let t=X(e);t&&(t.key=!0)}else i&&e.choices!==!1&&e.visible&&t.contains(i)&&(!o||o.contains(t))&&(a=e,o=t)}}if(a&&i){let e=i.getBoundingClientRect(),t=X(a,e.left+e.width/2,e.top+e.height/2,i);t&&(t.key=!0)}$()};window.addEventListener(`keydown`,mt,!0),window.addEventListener(`keyup`,mt,!0),window.addEventListener(`focusout`,()=>{for(let e of Oe.values())e.key=!1;$()},!0);let ht=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&(!F.on||e.repeat))return;let n=document.activeElement;for(let[e,r]of xe){let i=t&&!r.free&&!!n&&n.contains(e.canvas);i&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=i}$()};return window.addEventListener(`keydown`,ht,!0),window.addEventListener(`keyup`,ht,!0),window.addEventListener(`focusout`,()=>{for(let e of xe.values())e.key=!1;$()},!0),new MutationObserver(lt).observe(document.documentElement,{attributes:!0,attributeFilter:[`class`,`data-theme`,`style`]}),new MutationObserver(lt).observe(document.body,{attributes:!0,attributeFilter:[`data-theme`],subtree:!0}),window.matchMedia(`(prefers-color-scheme: dark)`).addEventListener(`change`,lt),window.addEventListener(`resize`,lt,{passive:!0}),e.addEventListener(`webglcontextlost`,()=>{H=!0;for(let e of V)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(let[e,t]of je){let n=Y(e);e.held=!1,n&&t.moved&&(n.style.translate=``),n&&t.scaled&&(n.style.scale=``)}je.clear(),at(),he=void 0}),{add:e=>{V.add(e),We=!0,$()},remove:e=>{V.delete(e),xe.delete(e),Oe.delete(e),e.button===!0&&(We=!0,$()),Ue.delete(e),Q.delete(e),e.near=void 0;let n=je.get(e);if(n){je.delete(e),e.held=!1;let t=Y(e);t&&n.moved&&(t.style.translate=``),t&&n.scaled&&(t.style.scale=``)}let r=C.get(e);r&&(C.delete(e),clearTimeout(r.timer),t.deleteTexture(r.pic.tex));let i=b.get(e);i&&(b.delete(e),t.deleteTexture(i.back.tex),t.deleteTexture(i.front.tex))},wake:$,light:(e,t)=>{e.button===!0||t?.press?X(e,void 0,void 0,void 0,t?.on,t?.press===!0&&e.button!==!0,t?.brief):X(e,void 0,void 0,t?.on??Y(e)??void 0,void 0,!1,t?.brief)},lit:e=>(Oe.get(e)?.glow.x??0)>.004||(xe.get(e)?.glow.x??0)>.004,drive:e=>(et.add(e),H?at():$(),()=>void et.delete(e)),resolveColor:be}}var he;function ge(){return typeof window>`u`?null:(he===void 0&&(he=B()),he)}var _e={span:420,reach:1.15,in:360,release:220,run:1100,ramp:140,ringIn:120,peek:.08,tight:28,pull:.16,falloff:.45,haze:16,crest:22,trough:8,wake:14,split:2},ve=120,V=`#version 300 es
in vec2 aPos;
out vec2 vUV;
void main() {
  vUV = aPos * 0.5 + 0.5;
  vUV.y = 1.0 - vUV.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,ye=`#version 300 es
precision highp float;
in vec2 vUV;
out vec4 outColor;
uniform sampler2D uPage;
uniform vec2  uRes;     // the field, CSS px
uniform float uDpr;
uniform vec2  uO;       // the point, CSS px from the field's top left
uniform float uSpan;    // the length the lean is measured by, CSS px
uniform float uReach;   // where the field ends, CSS px from the point
uniform float uScale;   // 0..1, how hard the page moves, by the span
uniform float uGather;  // 0..1, pull towards the point (a lean its caller drives: up to 2)
uniform float uHaze;    // 0..1, how much the gather softens
uniform float uFront;   // the crest, CSS px from the point
uniform float uWidth;   // crest half-width, CSS px
uniform float uRing;    // 0..1, ripple strength (fades as it travels)
uniform vec2  uLean;    // the pull at the point, and the share of the span it fades over
uniform vec4  uWave;    // the haze, the crest, the trough and the wake, CSS px
uniform float uSplit;   // how far apart the colours are read at the crest, CSS px
uniform vec4  uKeep;    // what is left as it is: its centre and its half size, CSS px (no size: nothing is)
uniform float uKeepR;   // its corner radius, CSS px

vec4 page(vec2 p, float lod) {
  return textureLod(uPage, clamp(p / uRes, vec2(0.0), vec2(1.0)), lod);
}

vec4 soft(vec2 p, float r) {
  if (r < 0.4) return page(p, 0.0);
  float lod = max(0.0, log2(r * uDpr / 5.0));
  vec4 acc = page(p, lod);
  for (int i = 1; i < 16; i++) {
    float fi = float(i);
    float a = fi * 2.39996;
    acc += page(p + vec2(cos(a), sin(a)) * sqrt(fi / 16.0) * r, lod);
  }
  return acc / 16.0;
}

void main() {
  vec2 px = vUV * uRes;
  vec2 d = px - uO;
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0);
  // The field ends where nothing is moved any more: past it the page itself shows.
  float within = 1.0 - smoothstep(0.6 * uReach, uReach, dist);

  // Gather: read further out near the point, so the page there is drawn in towards it. The
  // softening rings it: the point is where something is about to stand, and the blur comes in around it.
  float near = exp(-dist / (uLean.y * uSpan));
  vec2 move = d * uGather * uLean.x * near;
  float blur = uHaze * uWave.x * uScale * near * near * smoothstep(48.0, 48.0 + 0.22 * uSpan, dist);

  // The crest pushes the page on as it passes and a weaker trough behind it pulls back, so the
  // surface ripples and springs flat. It runs out of the point, every way alike.
  float u = (dist - uFront) / uWidth;
  float crest = exp(-u * u);
  float trough = exp(-pow(abs((u + 2.6) / 1.4), 2.0));
  move -= dir * (crest * uWave.y - trough * uWave.z) * uRing * uScale;
  // Heaviest just behind the crest, easing out ahead of it and over a longer run behind.
  blur += uWave.w * uScale * uRing * exp(-pow(abs((u * 0.5 + 0.2) / 0.9), 2.0));

  move *= within;
  blur *= within;

  // The picture shows only where it differs from the page under it.
  float shown = smoothstep(0.2, 1.2, length(move) + blur);
  // What was pressed is left as it is, live: the page leans in around it.
  if (uKeep.z > 0.0) {
    vec2 q = abs(px - uKeep.xy) - uKeep.zw + uKeepR;
    shown *= smoothstep(-0.5, 0.5, length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uKeepR);
  }
  // Where it does not show, the picture is not read at all. (Only this: the lines above stay as
  // they are written. Keeping the ripple's own lines for when a ripple runs would spare three
  // exponentials a pixel, and the compiler then rounds one value in two million another way.)
  if (shown <= 0.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 sp = px + move;
  vec4 col = soft(sp, blur);

  // A hairline of colour either side of the crest, as soft as the page around it.
  float split = crest * uRing * uSplit * uScale * within;
  if (split > 0.3) {
    float lod = max(0.0, log2(blur * uDpr / 5.0));
    col.r = page(sp + dir * split, lod).r;
    col.b = page(sp - dir * split, lod).b;
  }

  outColor = vec4(col.rgb * shown, shown);
}`,H=.19;function U(e,t,n,r){let i=r=>r*e*Math.exp(-r/n)+t*Math.exp(-2*r/n);if(e*n/Math.E+t*Math.exp(-96/n)<H)return 0;if(i(r)>=H)return r;let a=Math.min(n,r);if(i(a)<H)return a;let o=r;for(let e=0;e<24;e++){let e=(a+o)/2;i(e)>=H?a=e:o=e}return o}var W;function G(){if(W!==void 0)return W;W=null;let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1}),n=document.createElement(`canvas`),r=n.getContext(`2d`);if(!t||!r)return null;let i=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),r):null},a=i(t.VERTEX_SHADER,V),o=i(t.FRAGMENT_SHADER,ye),s=t.createProgram();if(!a||!o||!s)return null;if(t.attachShader(s,a),t.attachShader(s,o),t.linkProgram(s),!t.getProgramParameter(s,t.LINK_STATUS)){for(let e of[a,o])t.getShaderParameter(e,t.COMPILE_STATUS)||console.warn(`[liquid-glass] gather shader failed to compile`,t.getShaderInfoLog(e));return null}t.useProgram(s),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let c=t.getAttribLocation(s,`aPos`);t.enableVertexAttribArray(c),t.vertexAttribPointer(c,2,t.FLOAT,!1,0,0),t.uniform1i(t.getUniformLocation(s,`uPage`),0);let l={};for(let e of[`uRes`,`uDpr`,`uO`,`uSpan`,`uReach`,`uScale`,`uGather`,`uHaze`,`uFront`,`uWidth`,`uRing`,`uLean`,`uWave`,`uSplit`,`uKeep`,`uKeepR`])l[e]=t.getUniformLocation(s,e);return e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`data-glass-skip`,``),e.setAttribute(`data-glass-gather`,``),e.style.cssText=`position:fixed;z-index:2147482999;pointer-events:none;margin:0`,e.addEventListener(`webglcontextlost`,()=>{K?.end(),W=null}),W={canvas:e,gl:t,at:l,tex:null,tw:0,th:0,picture:n,ctx:r},W}var K=null;function be(e,t,n,r){if(!q())return null;let i=ge(),a=G();if(!i||!a)return null;let{canvas:o,gl:s,at:c,picture:l,ctx:u}=a,d=Math.max(120,t.span??_e.span),f=d*_e.reach,p=Math.max(0,Math.floor(e.x-f)),m=Math.max(0,Math.ceil(t.above??0),Math.floor(e.y-f)),h=Math.min(innerWidth,Math.ceil(e.x+f)),g=Math.min(innerHeight,Math.ceil(e.y+f)),_=h-p,v=g-m;if(_<8||v<8)return null;let y=Math.min(2,devicePixelRatio||1),b=K?.gather??0;K?.end();let x=e=>e.hasAttribute(`data-glass-skip`)||!!t.skip?.(e),S=!1,C=()=>{S=!1,u.setTransform(y,0,0,y,0,0),u.fillStyle=de(document.body),u.fillRect(0,0,_,v),re(u,document.body,{origin:{left:p,top:m},region:{left:p,top:m,right:h,bottom:g},skip:x,onStale:()=>void(S=!0)}),s.texSubImage2D(s.TEXTURE_2D,0,0,0,s.RGBA,s.UNSIGNED_BYTE,l),s.generateMipmap(s.TEXTURE_2D)},w=()=>document.getAnimations().some(e=>{if(e.playState!==`running`)return!1;let t=e.effect?.target;if(!t)return!1;for(let e=t;e;e=e.parentElement)if(x(e))return!1;let n=t.getBoundingClientRect();return n.width>0&&n.height>0&&n.right>p&&n.left<h&&n.bottom>m&&n.top<g});l.width=Math.round(_*y),l.height=Math.round(v*y),o.width=l.width,o.height=l.height,o.style.left=`${p}px`,o.style.top=`${m}px`,o.style.width=`${_}px`,o.style.height=`${v}px`,s.viewport(0,0,o.width,o.height),s.activeTexture(s.TEXTURE0),!a.tex||a.tw!==l.width||a.th!==l.height?(a.tex&&s.deleteTexture(a.tex),a.tex=s.createTexture(),s.bindTexture(s.TEXTURE_2D,a.tex),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MAG_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR_MIPMAP_LINEAR),s.texStorage2D(s.TEXTURE_2D,Math.floor(Math.log2(Math.max(l.width,l.height)))+1,s.RGBA8,l.width,l.height),a.tw=l.width,a.th=l.height):s.bindTexture(s.TEXTURE_2D,a.tex),C();let T=performance.now(),E=z(d/600,.25,1),ee=.5*f/Math.sqrt(_e.tight);s.uniform2f(c.uRes,_,v),s.uniform1f(c.uDpr,y),s.uniform2f(c.uO,e.x-p,e.y-m),s.uniform1f(c.uSpan,d),s.uniform1f(c.uReach,f),s.uniform1f(c.uScale,E),s.uniform1f(c.uWidth,ee);let te=_e.pull,ne=_e.falloff*d,D=(t.haze??_e.haze)*E;s.uniform2f(c.uLean,te,_e.falloff),s.uniform4f(c.uWave,t.haze??_e.haze,_e.crest,_e.trough,_e.wake),s.uniform1f(c.uSplit,_e.split);let O=t.keep&&parseFloat(getComputedStyle(t.keep).borderTopLeftRadius)||0,k=``,A=()=>{let e=t.keep?.getBoundingClientRect(),n=e?`${e.left},${e.top},${e.width},${e.height}`:``;e&&n!==k&&(k=n,s.uniform4f(c.uKeep,e.left+e.width/2-p,e.top+e.height/2-m,e.width/2,e.height/2),s.uniform1f(c.uKeepR,Math.min(e.width/2,e.height/2,O)))};s.uniform4f(c.uKeep,0,0,0,0),s.uniform1f(c.uKeepR,0),A();let ie=performance.now(),j=!1,M=()=>{},ae=()=>{j||(j=!0,M(),removeEventListener(`scroll`,N,{capture:!0}),removeEventListener(`resize`,ae),o.remove(),K===P&&(K=null))},N=()=>{r?.()||ae()},P={end:ae,gather:b};K=P;let F=!0;return addEventListener(`scroll`,N,{capture:!0,passive:!0}),addEventListener(`resize`,ae),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),document.body.appendChild(o),M=i.drive(()=>{if(j)return!1;let i=performance.now();r?.()||(S?C():i-T>=ve&&(T=i,w()&&C())),t.keep?.isConnected&&!r?.()&&A();let a=n(i-ie,b,f);if(!a)return ae(),!1;P.gather=a.gather;let l=a.ring>0?f:U(Math.abs(a.gather)*te,Math.abs(a.haze)*D,ne,f);if(l<=0)return F||(F=!0,s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT)),!0;F=!1,s.uniform1f(c.uGather,a.gather),s.uniform1f(c.uHaze,a.haze),s.uniform1f(c.uFront,a.front),s.uniform1f(c.uRing,a.ring),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT);let u=Math.max(0,Math.floor((e.x-p-l-1)*y)),d=Math.min(o.width,Math.ceil((e.x-p+l+1)*y)),h=Math.max(0,Math.floor((e.y-m-l-1)*y)),g=Math.min(o.height,Math.ceil((e.y-m+l+1)*y)),_=d-u<o.width||g-h<o.height;return _&&(s.enable(s.SCISSOR_TEST),s.scissor(u,o.height-g,Math.max(0,d-u),Math.max(0,g-h))),s.drawArrays(s.TRIANGLES,0,3),_&&s.disable(s.SCISSOR_TEST),!0}),{end:ae,canvas:o}}function q(){return typeof window>`u`||document.hidden||matchMedia(`(prefers-reduced-motion: reduce)`).matches?!1:!!ge()&&!!G()}function J(e,t={}){K||be(e,t,()=>null)?.end()}var xe=2;function Se(e,t={}){let n=0,r=0,i=0,a=0,o=!1,s=be(e,t,(e,t,o)=>({gather:n,haze:r,front:i*o,ring:a}),()=>o);return s&&{lean:(e,t=e)=>{n=z(e,0,xe),r=z(t)},ripple:(e,t)=>{i=z(e),a=z(t,0,xe)},still:()=>void(o=!0),end:s.end,canvas:s.canvas}}var Y={colorful:{colors:[[255,201,21],[126,196,255],[180,40,230],[235,100,160],[255,176,122],[154,160,255],[127,217,238]],ahead:[255,122,182],behind:[90,190,255]},green:{colors:[[53,186,0],[140,235,90],[0,196,110],[190,250,130],[40,160,60],[110,225,160],[90,210,40]],ahead:[196,255,120],behind:[0,150,70]},ocean:{colors:[[40,120,255],[90,200,255],[20,80,200],[120,230,240],[60,150,255],[150,180,255],[0,180,220]],ahead:[150,230,255],behind:[30,70,220]},sunset:{colors:[[255,140,60],[255,90,120],[255,200,80],[240,70,90],[255,170,120],[220,90,200],[255,120,80]],ahead:[255,220,120],behind:[200,60,160]},mono:{colors:[[240,240,245],[200,205,215],[255,255,255],[170,175,190],[225,228,235],[190,195,205],[245,245,250]],ahead:[255,255,255],behind:[160,165,180]}};function Ce(e){let t={type:e,anticipation:.5,travel:2.28,launchGap:0,linger:-.35,rimFade:3.03,returnSpeed:1.45,pull:24,inhale:56,gatherGlow:.33,gatherDots:1,amplitude:34,lensWidth:150,aberration:.78,swell:22,blur:18,blurAhead:90,blurBehind:240,lead:130,tail:300,strength:.92,rimWidth:14,rimUnevenness:1,rimStrength:.82,rimSoftness:343,cornerRadius:62,rimPulse:.6,hairlineWidth:1.5,hairlineOpacity:.9,hairlineWhite:.95,hairlineLinger:.47,hairlineFade:3,orientation:.5,particleCount:64,particleSize:1.8,particleReach:150,particleFlight:30,particleGap:24,particleLife:2.19,particleSpread:1,palette:Y.colorful};return e===`center`?{...t,anticipation:.25,travel:3.43,rimFade:2.51,hairlineLinger:.96,strength:.6,rimStrength:.6,aberration:0,gatherGlow:0,gatherDots:0,particleCount:89,particleLife:3.93,particleSpread:.64,palette:Y.green,cornerRadius:48,pull:14.4,inhale:33.6,amplitude:20.4,lensWidth:90,swell:13.2,blur:10.8,blurAhead:54,blurBehind:144,lead:78,tail:180,rimSoftness:205.8,particleReach:90,particleFlight:18,particleGap:11}:t}function we(e){return e.anticipation+Math.max(e.travel*.6,e.linger+e.rimFade,e.linger+e.hairlineLinger+e.hairlineFade,e.particleLife)}function Te(e,t,n,r){let i=(e,t,n)=>{let r=1-e;return 3*r*r*e*t+3*r*e*e*n+e*e*e};return a=>{if(a<=0)return 0;if(a>=1)return 1;let o=0,s=1;for(let t=0;t<24;t++){let t=(o+s)/2;i(t,e,n)<a?o=t:s=t}return i((o+s)/2,t,r)}}var Ee=Te(.22,1,.36,1),De=[.22,1,.36,1],Oe=Ee;function ke(e){let t=e.easeX1??.22,n=e.easeY1??1,r=e.easeX2??.36,i=e.easeY2??1;return t===.22&&n===1&&r===.36&&i===1?Ee:((t!==De[0]||n!==De[1]||r!==De[2]||i!==De[3])&&(De=[t,n,r,i],Oe=Te(Math.min(Math.max(t,0),1),n,Math.min(Math.max(r,0),1),i)),Oe)}var X=Te(.42,0,.58,1),Z=(e,t,n)=>{let r=Math.min(Math.max((n-e)/(t-e),0),1);return r*r*(3-2*r)};function Ae(){return{ox:0,oy:0,tilt:0,spine:0,radius:0,moved:0,squash:1,time:0,energy:0,swell:0,width:0,height:0,gravity:0,glow:0,clearRadius:0,hairClearRadius:0,rim:0,sparkle:0,flying:0,launched:!1,hasCleared:!1,ring:!1,sideways:!1,hold:0}}var je=1.4,Me=.22,Ne=.5,Pe=100,Fe=.45,Ie=.2,Le=.55;function Re(e,t,n,r,i,a,o){let s=we(i),c=Math.min(Math.max(e,0),1)*s,l=c-i.anticipation,u=Z(0,Math.max(i.anticipation,.001),c),d=Math.min(Math.max(l/i.travel,0),1),f=ke(i)(d),p=i.type===`center`,m=i.type===`horizontal`,h=p?1:je,g=t.x+t.w/2,_=t.y+t.h/2,v=Math.min(t.w,t.h)/2,y=m?t.h:t.w,b=p?0:Math.max(0,y/2-v),x=m?Math.PI/2:0,S=Math.cos(x),C=Math.sin(x),w=0;if(!p&&a){let e=m?a.y-_:a.x-g;w=Math.min(Math.max(e/Math.max(y/2,1),-1),1)}let T=w*y/2*i.orientation,E=w*i.orientation*Fe,ee=x+E,te=Z(0,.45,f),ne=Math.cos(ee),D=Math.sin(ee),O=0;for(let e=0;e<4;e++){let t=(e&1?n:0)-g-T*S,i=(e&2?r:0)-_-T*C;O=Math.max(O,Math.hypot((ne*t+D*i)*h,-D*t+ne*i))}let k=O+(i.swell+60)*h,A=1-Z(Ie,Le,d),re=v+Math.max(i.launchGap,0),ie=l<0?re+i.inhale*(1-u):re+(k+Pe-re)*f,j=Math.min(Ne*Math.max(i.gatherGlow,0),1),M=v-i.rimSoftness,ae=O+(i.rimSoftness+i.swell)*h,N=o??Ae(),P=Z(0,.1,f);return N.ox=g+T*P*S,N.oy=_+T*P*C,N.tilt=x+E*P,N.spine=b*(1-te),N.radius=ie,N.moved=f,N.squash=1+(h-1)*Z(0,.5,f),N.time=c,N.energy=Z(0,.05,d)*A,N.swell=i.swell*Z(0,.3,f),N.width=n,N.height=r,N.gravity=i.pull*u*(1-Z(0,Me,l)),N.glow=l<0?j*u:(j+(1-j)*Z(0,.07,d))*A,N.clearRadius=M+(ae-M)*X((l-i.linger)/Math.max(i.rimFade,.01)),N.hairClearRadius=M+(ae-M)*X((l-i.linger-i.hairlineLinger)/Math.max(i.hairlineFade,.01)),N.rim=i.rimStrength*Z(0,.1,d)*(1-Z(.9,1,c/s)),N.sparkle=Z(0,Math.max(i.anticipation,.001)*.35,c),N.flying=Math.max(l,0),N.launched=l>0,N.hasCleared=ie>k,N.ring=p,N.sideways=m,N.hold=p?v:0,N}var ze=new Float32Array(21),Be=(e,t,n)=>{let r=Math.sin(e*t+n)*43758.5453;return r-Math.floor(r)};function Ve(e,t,n,r,i){let a=4*(Math.max(t/2-r,0)+Math.max(n/2-r,0)+.5*Math.PI*r),o=ze;for(let t=0;t<7;t++){let n=Be(t,12.9898,1.3),r=Be(t,78.233,4.1),s=Be(t,39.425,2.7),c=a*(t+.35*n)/7+e*(-22+44*r)*(1+2*i),l=a/7*(.2+.25*s),u=(.25+.3*i)*Math.sin(e*(1.1+1.2*n)*(1+i)+t*2.4);o[t*3]=c,o[t*3+1]=l,o[t*3+2]=(.2+2.6*r)*(1+u)}return o}var He=.22,Ue=.3,Q=(e,t,n)=>{let r=Math.sin(e*12.9898+t*78.233+n*37.719)*43758.5453;return r-Math.floor(r)};function We(e){let t=[];for(let n=0;n<Math.round(e.particleCount);n++){let r=n+1,i=e=>r*e%1,a=i(.5497004779);t.push({index:r,column:(i(.7548776662)*2-1)*.92,heading:i(.7548776662)*2*Math.PI,pace:.35+.72*Math.sqrt(i(.8191725134)),drift:15+50*i(.6710436067),sway:3+11*i(.4142135624),swayRate:2.5+3.5*i(.7320508076),twinkleRate:8+12*i(.2360679775),phase:i(.6180339887)*2*Math.PI,life:e.particleLife*(.4+.6*i(.6457513111)),size:e.particleSize*(.55+.45*a*a),brightness:.3+.7*i(.6055512755),hop:.16+.14*i(.1231056256),hopOffset:i(.472135955)})}return t}function Ge(e,t,n,r,i={x:0,y:0,a:0}){let a=.5+.5*Math.sin(t.time*e.twinkleRate+e.phase),o=e.brightness*(.7+.3*a),s=Math.min(Math.max(r.particleSpread,0),1),c=n.x+n.w/2,l=n.y+n.h/2;if(!t.launched){let a=t.time/e.hop+e.hopOffset,s=Math.floor(a),u=a-s,d=Z(0,.25,u)*(1-Z(.55,1,u)),f=1-Z(r.anticipation*.75,r.anticipation,t.time),p=t.sparkle*d*f*o*r.gatherDots;if(t.ring){let t=Q(e.index,s,1)*2*Math.PI,a=Math.min(n.w,n.h)/2+r.particleGap+r.particleFlight,o=a+Math.max(r.particleReach-a,0)*Q(e.index,s,2)-r.particleFlight*u*u;return i.x=c+Math.cos(t)*o,i.y=l+Math.sin(t)*o,i.a=p,i}let m=(t.sideways?n.h:n.w)/2,h=(t.sideways?n.w:n.h)/2,g=(Q(e.index,s,1)*2-1)*(m+24),_=r.particleGap+r.particleFlight,v=_+Math.max(r.particleReach-_,0)*Q(e.index,s,2),y=Math.min(n.w,n.h)/2,b=h+v,x=Math.min(Math.max(g,-m+y),m-y),S=t.sideways?c+b:c+g,C=t.sideways?l+g:l-b,w=(t.sideways?c+h:c+x)-S,T=(t.sideways?l+x:l-h)-C,E=Math.max(Math.hypot(w,T),1),ee=r.particleFlight*u*u;return i.x=S+w/E*ee,i.y=C+T/E*ee,i.a=p,i}let u=(1-Z(e.life*.55,e.life,t.flying))*o,d=e.sway*Math.sin(e.swayRate*t.flying+e.phase)*Math.min(t.flying/.25,1);if(t.ring){let r=Math.min(n.w,n.h)/2,a=r+((t.radius-r)*e.pace+e.drift*t.flying)*s,o=Math.cos(e.heading),c=Math.sin(e.heading);return i.x=t.ox+o*a-c*d,i.y=t.oy+c*a+o*d,i.a=u,i}let f=Math.min(n.w,n.h)/2,p=1+He*t.moved*e.pace*s,m=e.column*(t.sideways?n.h:n.w)/2*p+d,h=(f+(t.radius-f)*e.pace*s)*(1-Ue*e.column*e.column)+e.drift*t.flying*s,g=Math.cos(t.tilt),_=Math.sin(t.tilt);return i.x=t.ox+g*m+_*h,i.y=t.oy+_*m-g*h,i.a=u,i}function Ke(e){let t=e=>{let t=e/255;return t<=.04045?t/12.92:((t+.055)/1.055)**2.4},[n,r,i]=[t(e[0]),t(e[1]),t(e[2])],a=Math.cbrt(.4122214708*n+.5363325363*r+.0514459929*i),o=Math.cbrt(.2119034982*n+.6806995451*r+.1073969566*i),s=Math.cbrt(.0883024619*n+.2817188376*r+.6299787005*i);return[.2104542553*a+.793617785*o-.0040720468*s,1.9779984951*a-2.428592205*o+.4505937099*s,.0259040371*a+.7827717662*o-.808675766*s]}var qe=`#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,Je=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uStep;
uniform float uSigma;
out vec4 outColor;
void main() {
  float r = ceil(uSigma * 3.0);
  vec4 acc = vec4(0.0);
  float wsum = 0.0;
  for (float i = -48.0; i <= 48.0; i += 1.0) {
    if (abs(i) > r) continue;
    float w = exp(-0.5 * i * i / (uSigma * uSigma));
    acc += texture(uTex, vUv + uStep * i) * w;
    wsum += w;
  }
  outColor = acc / wsum;
}`,Ye=`#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uLod;
out vec4 outColor;
void main() { outColor = textureLod(uTex, vUv, uLod); }`,Xe=`#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uPx;
uniform float uF[19];
uniform sampler2D uC0;
uniform sampler2D uC1;
uniform sampler2D uC2;
uniform sampler2D uR0;
uniform sampler2D uR1;
uniform sampler2D uR2;
uniform int uContent;
uniform int uRevealed;
uniform int uLens;
uniform int uLive;
uniform int uSame;
uniform int uRound;
uniform float uFloor;
uniform float uRelease;
uniform float uAmplitude;
uniform float uLensWidth;
uniform float uAberration;
uniform float uBlur;
uniform float uBlurAhead;
uniform float uBlurBehind;
uniform float uNear;
uniform vec3 uPal[9];
uniform int uPalCount;
uniform vec3 uAhead;
uniform vec3 uBehind;
uniform float uLead;
uniform float uTail;
uniform float uStrength;
uniform float uRimWidth;
uniform float uRimSoftness;
uniform float uCorner;
uniform float uUneven;
uniform float uPulse;
uniform float uHairW;
uniform float uHairO;
uniform float uHairWhite;
uniform vec3 uLumps[7];
out vec4 outColor;

const float coverZone = ${60 .toFixed(1)};
const float PI = 3.14159265;

struct Field { float d; vec2 n; vec2 q; vec2 raw; float g; };

float heldAt(vec2 p) {
  if (uF[16] <= 0.0) return 1.0;
  return smoothstep(uF[16] * 0.9, uF[16] * 1.8, length(p - vec2(uF[0], uF[1])));
}

Field fieldAt(vec2 p) {
  vec2 raw = p - vec2(uF[0], uF[1]);
  float cs = cos(uF[14]), sn = sin(uF[14]);
  vec2 q = vec2(cs * raw.x + sn * raw.y, -sn * raw.x + cs * raw.y);
  float spine = uF[2], radius = uF[3], squash = uF[4], time = uF[5], swell = uF[7];
  float mx = q.x * squash;
  vec2 v = vec2(max(abs(mx) - spine, 0.0), q.y);
  float l = max(length(v), 1e-3);
  vec2 grad = vec2(v.x * sign(q.x) * squash, v.y) / l;
  float g = max(length(grad), 1e-3);
  float bend;
  if (uF[15] > 0.5) {
    float a = atan(q.y, q.x);
    bend = 0.62 * sin(2.0 * a + time * 1.1) + 0.38 * sin(3.0 * a - time * 1.5 + 1.7);
  } else {
    float s = mx * 0.0058;
    bend = 0.62 * sin(s + time * 1.1) + 0.38 * sin(s * 2.1 - time * 1.5 + 1.7);
  }
  vec2 n = grad / g;
  Field o;
  o.d = (l - radius) / g + swell * bend;
  o.n = vec2(cs * n.x - sn * n.y, sn * n.x + cs * n.y);
  o.q = q;
  o.raw = raw;
  o.g = g;
  return o;
}

/* The progressive blur, as the stacked blurred copies: near over sharp, far
   over that, each taking over where the last ends.

   Every read names its level. These calls sit inside branches that differ
   from one pixel to the next, where the derivatives a plain texture() picks
   its mip level from are undefined: along each branch's boundary it would
   read a far smaller level, and draw the boundary as a thin dotted line. */
vec3 side(sampler2D a, sampler2D b, sampler2D c, vec2 s, float tn, float tf) {
  vec2 uv = clamp(s, vec2(0.5), uSize - 0.5) / uSize;
  vec3 col = textureLod(a, uv, 0.0).rgb;
  if (tn > 0.0) col = mix(col, textureLod(b, uv, 0.0).rgb, tn);
  if (tf > 0.0) col = mix(col, textureLod(c, uv, 0.0).rgb, tf);
  return col;
}

const vec3 spectrum[5] = vec3[5](
  vec3(0.571, 0.0, 0.0), vec3(0.343, 0.206, 0.0), vec3(0.086, 0.588, 0.086), vec3(0.0, 0.206, 0.343), vec3(0.0, 0.0, 0.571)
);

vec3 lensed(int which, vec2 s, vec2 split, float tn, float tf) {
  if (dot(split, split) < 0.0625) {
    return which == 0 ? side(uC0, uC1, uC2, s, tn, tf) : side(uR0, uR1, uR2, s, tn, tf);
  }
  vec3 o = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float along = float(i) / 4.0 * 2.0 - 1.0;
    vec3 c = which == 0 ? side(uC0, uC1, uC2, s + split * along, tn, tf) : side(uR0, uR1, uR2, s + split * along, tn, tf);
    o += c * spectrum[i];
  }
  return o;
}

float continuousRectSDF(vec2 p, vec2 halfSize, float radius) {
  float a = min(radius * 1.528665, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - a);
  if (q.x <= 0.0 || q.y <= 0.0) return max(abs(p.x) - halfSize.x, abs(p.y) - halfSize.y);
  const float n = 3.26;
  vec2 u = q / a;
  float norm = pow(pow(u.x, n) + pow(u.y, n), 1.0 / n);
  vec2 gg = pow(u / max(norm, 1e-4), vec2(n - 1.0));
  return (norm - 1.0) * a / max(length(gg), 1e-3);
}

/* The area's edge: the continuous corners of an iOS screen, or the circular
   ones CSS draws. */
float edgeSDF(vec2 p, vec2 halfSize, float radius) {
  if (uRound == 0) return continuousRectSDF(p, halfSize, radius);
  float r = min(radius, min(halfSize.x, halfSize.y));
  vec2 q = abs(p) - (halfSize - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 perimeterAt(vec2 p, vec2 halfSize, float r) {
  float ex = max(halfSize.x - r, 0.0);
  float ey = max(halfSize.y - r, 0.0);
  float arc = 0.5 * PI * r;
  float P = 4.0 * (ex + ey + arc);
  float ax = abs(p.x), ay = abs(p.y);
  if (ax > ex && ay > ey) {
    vec2 v = p - vec2(sign(p.x) * ex, sign(p.y) * ey);
    float a, base;
    if (p.x >= 0.0 && p.y < 0.0) { a = atan(v.x, -v.y); base = ex; }
    else if (p.x >= 0.0) { a = atan(v.y, v.x); base = ex + arc + 2.0 * ey; }
    else if (p.y >= 0.0) { a = atan(-v.x, v.y); base = 3.0 * ex + 2.0 * arc + 2.0 * ey; }
    else { a = atan(-v.y, -v.x); base = 3.0 * ex + 3.0 * arc + 4.0 * ey; }
    return vec2(base + r * clamp(a, 0.0, 0.5 * PI), P);
  }
  bool sideHit = ax > ex ? true : (ay > ey ? false : (halfSize.x - ax) < (halfSize.y - ay));
  if (sideHit) return vec2(p.x >= 0.0 ? ex + arc + (p.y + ey) : 3.0 * ex + 3.0 * arc + 2.0 * ey + (ey - p.y), P);
  return vec2(p.y < 0.0 ? (p.x >= 0.0 ? p.x : P + p.x) : ex + 2.0 * arc + 2.0 * ey + (ex - p.x), P);
}

float rimThickness(float s, float P) {
  float t = 0.08;
  for (int i = 0; i < 7; i++) {
    float ds = s - uLumps[i].x;
    ds -= P * floor(ds / P + 0.5);
    float k = ds / uLumps[i].y;
    t += uLumps[i].z * exp(-k * k);
  }
  return t / 1.0498;
}

float dither(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5; }

vec3 paletteAt(float u) {
  float x = fract(u) * float(uPalCount);
  int i = min(int(x), uPalCount - 1);
  int j = i + 1 == uPalCount ? 0 : i + 1;
  float m = fract(x);
  m = m * m * (3.0 - 2.0 * m);
  return mix(uPal[i], uPal[j], m);
}

vec3 oklabToSRGB(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  vec3 lin = clamp(vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  ), 0.0, 1.0);
  return mix(12.92 * lin, 1.055 * pow(lin, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lin));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uPx.y - gl_FragCoord.y) * (uSize.x / uPx.x);

  if (uLive == 0) {
    outColor = vec4(uRevealed == 1 ? textureLod(uR0, p / uSize, 0.0).rgb : textureLod(uC0, p / uSize, 0.0).rgb, 1.0);
    return;
  }

  Field w = fieldAt(p);
  float energy = uF[6], gravity = uF[10];
  float held = heldAt(p);

  // ─── The two screens, through the swell (waveLens) ───
  vec2 s = p;
  vec2 split = vec2(0.0);
  if (uLens == 1) {
    float u = w.d / (uLensWidth * (w.d > 0.0 ? 0.85 : 1.5));
    float lift = exp(-u * u);
    float r = max(length(w.raw), 1.0);
    vec2 swollen = w.n * energy * uAmplitude * lift * held;
    vec2 inward = w.raw / r;
    s = p - swollen + inward * gravity * exp(-r / 900.0) * held;
    split = (swollen - inward * gravity * exp(-r / 240.0) * held) * uAberration;
  }
  // The progressive blur, read where the pixel is (waveBlurMask).
  float bu = w.d / (w.d > 0.0 ? uBlurAhead : uBlurBehind);
  float radius = energy * uBlur * exp(-bu * bu) * held;
  float tn = clamp(radius / max(uNear, 1e-3), 0.0, 1.0);
  tn = tn * tn * (3.0 - 2.0 * tn);
  float tf = clamp((radius - uNear) / max(uBlur - uNear, 1e-3), 0.0, 1.0);
  tf = tf * tf * (3.0 - 2.0 * tf);

  float cover = 1.0;
  if (uContent == 1 && uF[17] > 0.5) cover = smoothstep(-coverZone, coverZone, w.d);
  if (uContent == 0) cover = 0.0;

  // How much of this pixel the canvas owns. All of it when opaque; over a
  // page, only what the wave changes: where the lens moves, splits or blurs
  // the screen, and where the revealed screen has taken over from the
  // content the page is still showing. Each reaches 1 well before its
  // effect can be seen, so the hand-over to the page has no seam.
  float own = uFloor;
  if (own < 1.0) {
    float moved = max(smoothstep(0.03, 0.4, length(s - p)), smoothstep(0.03, 0.4, length(split)));
    own = max(own, max(moved, smoothstep(0.0, 0.6, radius)));
    // (Ours, for a whole page: behind the front the page itself is the revealed screen already, so
    // the canvas lets go of it uRelease points behind the front. 0: it keeps all of it, as the package does.)
    float kept = uRelease > 0.0 ? smoothstep(-uRelease - 40.0, -uRelease, w.d) : 1.0;
    if (uSame == 0 && uContent == 1) own = max(own, (1.0 - smoothstep(0.9, 1.0, cover)) * kept);
  }

  vec3 col = vec3(0.0);
  if (own > 0.0) {
    if (uSame == 1) {
      col = lensed(0, s, split, tn, tf);
    } else {
      bool showRevealed = uRevealed == 1 && w.d <= coverZone + 6.0 && cover < 1.0;
      if (showRevealed) col = lensed(1, s, split, tn, tf);
      if (cover > 0.0) col = mix(col, lensed(0, s, split, tn, tf), cover);
    }
  }

  // ─── The colour (waveBand) ───
  float d = w.d, time = uF[5], glow = uF[11], rim = uF[13];
  vec2 c = p - uSize * 0.5;
  float inset = max(-edgeSDF(c, uSize * 0.5, uCorner), 0.0);
  bool nearEdge = rim > 0.0 && inset < max(uRimWidth * 2.2 * (1.0 + 1.9 * uUneven), uHairW * 0.5 + 0.75);
  if (glow <= 0.0 && !nearEdge) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  bool ring = uF[15] > 0.5;
  float turn = atan(w.q.y, w.q.x);
  float along = w.q.x * 0.0068;
  float lobes = ring
    ? 0.5 + 0.5 * sin(2.0 * turn + time * 1.4) * cos(turn - time * 0.7 + 1.2)
    : 0.5 + 0.5 * sin(along * 1.3 + time * 1.4) * cos(along * 0.6 - time * 0.7 + 1.2);
  float bandA = 0.0;
  if (glow > 0.0 && d < uLead) {
    if (d >= 0.0) {
      float k = 1.0 - d / uLead;
      bandA = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
    } else {
      bandA = pow(1.0 - clamp(-d / (uTail * mix(0.6, 1.3, lobes)), 0.0, 1.0), 2.3);
    }
    bandA *= glow * uStrength * mix(0.6, 1.0, exp(-inset / 140.0)) * held;
  }
  float aroundA = atan(c.y / uSize.y, c.x / uSize.x);
  float rimA = 0.0;
  float hairA = 0.0;
  float shimmer = 0.5;
  if (nearEdge) {
    vec2 edge = perimeterAt(c, uSize * 0.5, uCorner);
    float thickness = 1.0;
    if (uUneven > 0.0) thickness = max(1.0 + (rimThickness(edge.x, edge.y) - 1.0) * uUneven, 0.04);
    float hk = inset / (uRimWidth * thickness);
    float hug = exp(-hk * hk);
    float reached = 1.0 - smoothstep(-uLead * 0.7, uLead * 0.5, d);
    float kept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[12]) / w.g);
    shimmer = 0.5 + 0.5 * sin(time * 3.4 - edge.x / edge.y * 4.0 * PI);
    rimA = hug * reached * kept * rim * mix(1.0, 0.7 + 0.3 * shimmer, uPulse);
    if (uHairW > 0.0) {
      float line = 1.0 - smoothstep(uHairW * 0.5, uHairW * 0.5 + 0.75, inset);
      float hairKept = smoothstep(-uRimSoftness, uRimSoftness, d + (uF[3] - uF[18]) / w.g);
      hairA = line * reached * hairKept * rim * uHairO
        * mix(0.5, 1.0, smoothstep(0.1, 1.5, thickness))
        * mix(1.0, 0.55 + 0.45 * shimmer, uPulse);
    }
  }
  float a = 1.0 - (1.0 - bandA) * (1.0 - rimA);
  float total = 1.0 - (1.0 - a) * (1.0 - hairA);
  if (total <= 0.0005) {
    outColor = vec4((col + dither(gl_FragCoord.xy) / 255.0) * own, own);
    return;
  }
  float flow = 0.62 + (ring ? turn / (2.0 * PI) : along * 0.2) + time * 0.13 + d * 0.0015 + (ring ? 0.0 : 0.05 * sin(w.q.y * 0.009 + time));
  vec3 lab = paletteAt(flow);
  lab = mix(lab, uAhead, 0.5 * exp(-pow((d - 30.0) / 50.0, 2.0)));
  lab = mix(lab, uBehind, 0.5 * exp(-pow((d + 84.0) / 72.0, 2.0)));
  lab.yz *= 1.22;
  lab = mix(lab, vec3(0.99, 0.0, 0.0), 0.7 * exp(-pow((d + 8.0) / 26.0, 2.0)));
  vec3 rimLab = paletteAt(aroundA / (2.0 * PI) + time * (0.12 + 0.25 * uPulse) + inset * 0.0012);
  rimLab.yz *= 1.1;
  lab = mix(lab, rimLab, rimA / (rimA + bandA + 1e-4));
  vec3 rgb = oklabToSRGB(lab);
  if (hairA > 0.0) {
    vec3 hair = mix(oklabToSRGB(rimLab), vec3(1.0), uHairWhite * (0.5 + 0.5 * shimmer));
    rgb = (rgb * a * (1.0 - hairA) + hair * hairA) / total;
  }
  float noise = dither(gl_FragCoord.xy) * 2.0 / 255.0;
  // The colour over the screens, as the band view over the transition —
  // premultiplied, so it lies as well over the page where the canvas is clear.
  float over = clamp(total + noise, 0.0, 1.0);
  outColor = vec4(col * own * (1.0 - over) + clamp(rgb + noise, 0.0, 1.0) * over, 1.0 - (1.0 - own) * (1.0 - over));
}`,Ze=`#version 300 es
in vec3 aDot;
uniform vec2 uSize;
uniform float uPoint;
out float vA;
void main() {
  vec2 clip = vec2(aDot.x / uSize.x * 2.0 - 1.0, 1.0 - aDot.y / uSize.y * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPoint;
  vA = aDot.z;
}`,Qe=`#version 300 es
precision highp float;
in float vA;
uniform float uScale;
uniform float uPoint;
out vec4 outColor;
void main() {
  float a = fract(vA);
  float size = floor(vA) / 10.0;
  float r = length(gl_PointCoord - 0.5) * uPoint;
  float edge = size * uScale * 0.5;
  float cov = clamp(edge - r + 0.5, 0.0, 1.0);
  outColor = vec4(vec3(1.0) * a * cov, a * cov);
}`;function $e(e,t,n){let r=e.createShader(t);if(e.shaderSource(r,n),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))throw Error(`${t===e.VERTEX_SHADER?`vertex`:`fragment`} shader: ${e.isContextLost()?`context lost`:e.getShaderInfoLog(r)}`);return r}function et(e,t,n){let r=e.createProgram();if(e.attachShader(r,$e(e,e.VERTEX_SHADER,t)),e.attachShader(r,$e(e,e.FRAGMENT_SHADER,n)),e.bindAttribLocation(r,0,`aPos`),e.bindAttribLocation(r,0,`aDot`),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r)||`link`);let i=new Map;return{p:r,loc:t=>(i.has(t)||i.set(t,e.getUniformLocation(r,t)),i.get(t))}}var tt=[`uC0`,`uC1`,`uC2`,`uR0`,`uR1`,`uR2`],nt=7;function rt(e){let t=e;return{w:t.naturalWidth||t.videoWidth||t.displayWidth||t.width||1,h:t.naturalHeight||t.videoHeight||t.displayHeight||t.height||1}}var it=class{canvas;gl;quad;dots;main;blur;copy;dot;screens={content:null,revealed:null};blank=null;sizePt={w:1,h:1};farBlur=-1;field=new Float32Array(19);dotsSize=0;pal=new Float32Array(27);palKey=null;ahead=new Float32Array(3);behind=new Float32Array(3);alpha;ok;constructor(e,t={}){this.canvas=e,this.alpha=!!t.alpha;let n=e.getContext(`webgl2`,{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha,depth:!1,stencil:!1,preserveDrawingBuffer:!1});if(this.ok=!!n,this.gl=n,!n){this.quad=this.dots=null,this.main=this.blur=this.copy=this.dot=null;return}this.main=et(n,qe,Xe),this.blur=et(n,qe,Je),this.copy=et(n,qe,Ye),this.dot=et(n,Ze,Qe),this.quad=n.createBuffer(),n.bindBuffer(n.ARRAY_BUFFER,this.quad),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW),this.dots=n.createBuffer()}get lost(){return!this.ok||this.gl.isContextLost()}get maxTextureSize(){return this.ok?this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE):0}has(e){return!!this.screens[e]}texture(e,t,n,r=!1){let i=this.gl,a=i.createTexture();return i.bindTexture(i.TEXTURE_2D,a),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n?i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,n):i.texImage2D(i.TEXTURE_2D,0,i.RGBA,e,t,0,i.RGBA,i.UNSIGNED_BYTE,null),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,r?i.LINEAR_MIPMAP_LINEAR:i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),r&&i.generateMipmap(i.TEXTURE_2D),a}target(e,t){let n=this.gl,r=this.texture(e,t),i=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,i),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,r,0),{tex:r,fb:i,w:e,h:t}}drop(e){e&&(this.gl.deleteTexture(e.tex),this.gl.deleteFramebuffer(e.fb))}quadDraw(e){let t=this.gl;t.useProgram(e.p),t.bindBuffer(t.ARRAY_BUFFER,this.quad),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.drawArrays(t.TRIANGLE_STRIP,0,4)}blurred(e,t,n,r,i){let a=this.gl,o=r*(t/this.sizePt.w),s=Math.max(1,Math.round(o/5)),c=Math.max(1,Math.round(t/s)),l=Math.max(1,Math.round(n/s)),u=i;(!u||u.w!==c||u.h!==l)&&(this.drop(u),u=this.target(c,l));let d=this.scratch(c,l);a.viewport(0,0,c,l),a.bindFramebuffer(a.FRAMEBUFFER,u.fb),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,e),a.useProgram(this.copy.p),a.uniform1i(this.copy.loc(`uTex`),0),a.uniform1f(this.copy.loc(`uLod`),Math.log2(s)),this.quadDraw(this.copy);let f=o/s;return a.useProgram(this.blur.p),a.uniform1i(this.blur.loc(`uTex`),0),a.uniform1f(this.blur.loc(`uSigma`),Math.max(f,.01)),a.bindFramebuffer(a.FRAMEBUFFER,d.fb),a.bindTexture(a.TEXTURE_2D,u.tex),a.uniform2f(this.blur.loc(`uStep`),1/c,0),this.quadDraw(this.blur),a.bindFramebuffer(a.FRAMEBUFFER,u.fb),a.bindTexture(a.TEXTURE_2D,d.tex),a.uniform2f(this.blur.loc(`uStep`),0,1/l),this.quadDraw(this.blur),a.bindFramebuffer(a.FRAMEBUFFER,null),u}scratches=new Map;scratch(e,t){let n=`${e}x${t}`,r=this.scratches.get(n);return r||(r=this.target(e,t),this.scratches.set(n,r)),r}setScreen(e,t,n,r,i=`content`){if(!this.ok)return;let a=this.gl,{w:o,h:s}=rt(e);this.sizePt.w=t,this.sizePt.h=n;let c=this.screens[i];c&&(c.w!==o||c.h!==s)&&(this.dropScreen(c),c=null),c?(a.bindTexture(a.TEXTURE_2D,c.sharp),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,e),a.generateMipmap(a.TEXTURE_2D)):c={sharp:this.texture(o,s,e,!0),near:null,far:null,w:o,h:s},c.near=this.blurred(c.sharp,c.w,c.h,nt,c.near),c.far=this.blurred(c.sharp,c.w,c.h,Math.max(r,nt),c.far),this.screens[i]=c,this.farBlur=r}setSize(e,t){this.sizePt.w=Math.max(e,1),this.sizePt.h=Math.max(t,1)}clearScreen(e){this.ok&&(this.dropScreen(this.screens[e]),this.screens[e]=null)}dropScreen(e){e&&(this.gl.deleteTexture(e.sharp),this.drop(e.near),this.drop(e.far))}patchScreen(e,t,n,r){if(!this.ok)return;let i=this.screens[e];if(!i)return;let{w:a,h:o}=rt(t);if(n<0||r<0||n+a>i.w||r+o>i.h)return;let s=this.gl;s.bindTexture(s.TEXTURE_2D,i.sharp),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.texSubImage2D(s.TEXTURE_2D,0,n,r,s.RGBA,s.UNSIGNED_BYTE,t),s.generateMipmap(s.TEXTURE_2D)}reblur(e){if(!this.ok)return;let t=this.screens[e];t&&(t.near=this.blurred(t.sharp,t.w,t.h,nt,t.near),t.far=this.blurred(t.sharp,t.w,t.h,Math.max(this.farBlur,nt),t.far))}setBlur(e){if(this.ok&&e!==this.farBlur){this.farBlur=e;for(let t of[this.screens.content,this.screens.revealed])t&&(t.far=this.blurred(t.sharp,t.w,t.h,Math.max(e,nt),t.far))}}clear(){if(!this.ok)return;let e=this.gl;e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,this.canvas.width,this.canvas.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT)}blankTexture(){if(!this.blank){let e=this.gl;this.blank=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.blank),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)}return this.blank}render(e,t,n,r,i={}){if(!this.ok)return;let a=this.screens.content;if(!a&&!this.alpha)return;if(!e&&this.alpha){this.clear();return}let o=i.same?a:this.screens.revealed??a,s=this.gl,c=this.canvas.width,l=this.canvas.height;s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,c,l),s.disable(s.BLEND);let u=this.main;s.useProgram(u.p);let d=a?null:this.blankTexture();for(let e=0;e<6;e++){let t=e<3?a:o,n=t?e%3==0?t.sharp:e%3==1?t.near.tex:t.far.tex:d;s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,n),s.uniform1i(u.loc(tt[e]),e)}s.uniform2f(u.loc(`uSize`),this.sizePt.w,this.sizePt.h),s.uniform2f(u.loc(`uPx`),c,l);let f=!!e;if(s.uniform1i(u.loc(`uLive`),+!!f),!e){s.uniform1i(u.loc(`uRevealed`),0),this.quadDraw(u);return}let p=a?Math.min(Math.max(i.gain??1,0),1):0,m=e.energy*p,h=e.gravity*p,g=this.field;g[0]=e.ox,g[1]=e.oy,g[2]=e.spine,g[3]=e.radius,g[4]=e.squash,g[5]=e.time,g[6]=m,g[7]=e.swell,g[8]=e.width,g[9]=e.height,g[10]=h,g[11]=e.glow,g[12]=e.clearRadius,g[13]=e.rim,g[14]=e.tilt,g[15]=+!!e.ring,g[16]=e.hold,g[17]=+!!e.launched,g[18]=e.hairClearRadius,s.uniform1fv(u.loc(`uF`),g);let _=m>0;s.uniform1i(u.loc(`uContent`),+!e.hasCleared),s.uniform1i(u.loc(`uRevealed`),+!!e.launched),s.uniform1i(u.loc(`uLens`),_||h>0?1:0),s.uniform1i(u.loc(`uSame`),i.same||o===a?1:0),s.uniform1i(u.loc(`uRound`),+!!i.round),s.uniform1f(u.loc(`uFloor`),Math.min(Math.max(i.floor??+!this.alpha,0),1)),s.uniform1f(u.loc(`uRelease`),Math.max(i.release??0,0)),s.uniform1f(u.loc(`uAmplitude`),t.amplitude),s.uniform1f(u.loc(`uLensWidth`),t.lensWidth),s.uniform1f(u.loc(`uAberration`),t.aberration),s.uniform1f(u.loc(`uBlur`),_?Math.max(t.blur,nt):0),s.uniform1f(u.loc(`uBlurAhead`),t.blurAhead),s.uniform1f(u.loc(`uBlurBehind`),t.blurBehind),s.uniform1f(u.loc(`uNear`),nt);let v=Math.min(t.palette.colors.length,9);if(this.palKey!==t.palette){this.palKey=t.palette;for(let e=0;e<v;e++)this.pal.set(Ke(t.palette.colors[e]),e*3);this.ahead.set(Ke(t.palette.ahead)),this.behind.set(Ke(t.palette.behind))}if(s.uniform3fv(u.loc(`uPal`),this.pal),s.uniform1i(u.loc(`uPalCount`),Math.max(v,1)),s.uniform3fv(u.loc(`uAhead`),this.ahead),s.uniform3fv(u.loc(`uBehind`),this.behind),s.uniform1f(u.loc(`uLead`),t.lead),s.uniform1f(u.loc(`uTail`),t.tail),s.uniform1f(u.loc(`uStrength`),t.strength),s.uniform1f(u.loc(`uRimWidth`),t.rimWidth),s.uniform1f(u.loc(`uRimSoftness`),t.rimSoftness),s.uniform1f(u.loc(`uCorner`),t.cornerRadius),s.uniform1f(u.loc(`uUneven`),t.rimUnevenness),s.uniform1f(u.loc(`uPulse`),t.rimPulse),s.uniform1f(u.loc(`uHairW`),t.hairlineWidth),s.uniform1f(u.loc(`uHairO`),t.hairlineOpacity),s.uniform1f(u.loc(`uHairWhite`),t.hairlineWhite),s.uniform3fv(u.loc(`uLumps`),n),this.quadDraw(u),r&&r.count>0){let e=this.dot;s.enable(s.BLEND),s.blendFunc(s.ONE,s.ONE_MINUS_SRC_ALPHA),s.useProgram(e.p),s.uniform2f(e.loc(`uSize`),this.sizePt.w,this.sizePt.h);let n=c/this.sizePt.w;s.uniform1f(e.loc(`uScale`),n),s.uniform1f(e.loc(`uPoint`),Math.ceil((t.particleSize+1)*n)+2),s.bindBuffer(s.ARRAY_BUFFER,this.dots),this.dotsSize<r.data.length&&(s.bufferData(s.ARRAY_BUFFER,r.data.byteLength,s.DYNAMIC_DRAW),this.dotsSize=r.data.length),s.bufferSubData(s.ARRAY_BUFFER,0,r.data,0,r.count*3),s.enableVertexAttribArray(0),s.vertexAttribPointer(0,3,s.FLOAT,!1,0,0),s.drawArrays(s.POINTS,0,r.count),s.disable(s.BLEND)}}prime(e,t,n,r,i={}){if(!this.ok)return;let a=this.gl;a.enable(a.SCISSOR_TEST),a.scissor(0,0,1,1),this.render(e,t,n,r,i),a.disable(a.SCISSOR_TEST),this.clear()}dispose(){if(!this.ok)return;let e=this.gl;this.dropScreen(this.screens.content),this.dropScreen(this.screens.revealed),this.screens={content:null,revealed:null},this.blank&&e.deleteTexture(this.blank),this.blank=null;for(let e of this.scratches.values())this.drop(e);this.scratches.clear();for(let t of[this.main,this.blur,this.copy,this.dot])e.deleteProgram(t.p);e.deleteBuffer(this.quad),e.deleteBuffer(this.dots)}},at=[`top`,`bottom`,`left`,`right`,`center`],ot={look:`wave`,wave:{},letGo:240,from:`top`,colors:null,edge:0,tones:1,soft:0,dusk:0,wake:600,line:30,dots:.5,linger:.5,drag:.2,dragCurve:3,dragHaze:1,warm:3e3,gather:1500,hold:1.35,strike:1.8,sink:0,beat:0,snap:700,ripple:1,rippleRun:900,release:1200,run:1700,ramp:140,peek:.08,tight:15,curve:.4,alpha:1.1,brightness:1.8,dim:1.8,swell:.3,palette:{a:[.3868,.4775,.9051],b:[.3987,.2431,.0931],c:[.5,.5,.5],d:[.4333,.0268,.7671]}},st=`
html[data-sweep] { view-transition-name: root !important; }
html[data-sweep] [data-sweep-unnamed] { view-transition-name: none !important; }
html[data-sweep] [data-glass-gather] { view-transition-name: sweep-lean !important; }
html[data-sweep] [data-sweep-band] { view-transition-name: sweep-band !important; }
html[data-sweep] [data-sweep-kept] { view-transition-name: sweep-keep !important; }
@keyframes sweep-hold { from { opacity: 1; } to { opacity: 1; } }
html[data-sweep]::view-transition { pointer-events: none; }
html[data-sweep]::view-transition-group(*) { animation: sweep-hold 86400s linear both; }
html[data-sweep]::view-transition-image-pair(*) { isolation: auto; }
html[data-sweep]::view-transition-old(*),
html[data-sweep]::view-transition-new(*) { animation: none; mix-blend-mode: normal; opacity: 1; }
html[data-sweep]::view-transition-old(root) { z-index: 2; }
html[data-sweep]::view-transition-new(root) { z-index: 1; }
html[data-sweep]::view-transition-group(sweep-lean) { z-index: 2147483645; }
html[data-sweep]::view-transition-group(sweep-band) { z-index: 2147483646; }
html[data-sweep]::view-transition-group(sweep-keep) { z-index: 2147483647; }
html[data-sweep]::view-transition-old(sweep-lean),
html[data-sweep]::view-transition-old(sweep-band),
html[data-sweep]::view-transition-old(sweep-keep) { display: none; }
html[data-sweep]::view-transition-old(sweep-keep):only-child { display: block; }
`,ct=200,$=[`pointerdown`,`wheel`,`keydown`],lt=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,ut=`
precision mediump float;
uniform vec2  uRes;
uniform float uTime;
uniform float uProgress;    // 0..1 along the travel
uniform float uAlpha;
uniform float uTight;
uniform vec2  uTravel;      // where the crest starts and ends, in screens from the side it leaves
uniform float uFrom;        // 0 top, 1 bottom, 2 left, 3 right, 4 a ring from uOrigin
uniform vec2  uOrigin;      // where the ring opens, in pixels from the top left corner
uniform float uEdge;        // how far in from the edges its colour is left, in pixels (0: none)
uniform float uWake;        // how long the wake behind the front is, in pixels (0: a crest)
uniform float uLine;        // how thick the pale line at the front is, in pixels
uniform float uDots;        // how many specks of light the wake carries, 0..1
uniform float uDpr;
uniform float uLinger;      // how far past an edge the front is when its colour has gone, in screens
uniform vec4  uUnder;       // what a ring comes out from under: its centre and half size, in pixels (no size: nothing)
uniform float uUnderR;      // its corner radius, in pixels
uniform float uUnderA;      // 0..1, how much of it is still kept clear of the band
uniform float uDusk;        // 0..1, how much the page away from uOrigin darkens (while it leans in)
uniform float uTones;       // how far the colours run across the band and along it
uniform float uStops;       // 1: four colours of its own, 0: the palette
uniform vec3  uC0;
uniform vec3  uC1;
uniform vec3  uC2;
uniform vec3  uC3;
uniform float uHue;
uniform float uBrightness;
uniform float uSwell;
uniform float uCurve;       // how far the ends trail the middle, in screen heights
uniform float uCenter;      // where the curve centres, 0..1 across
uniform vec3  uPalA;
uniform vec3  uPalB;
uniform vec3  uPalC;
uniform vec3  uPalD;

#define PI 3.14159265359

vec3 pal(float t) {
  if (uStops < 0.5) return uPalA + uPalB * cos(2.0 * PI * (uPalC * t + uPalD));
  // Four colours in a ring, each run into the next.
  float f = fract(t) * 4.0;
  float k = smoothstep(0.0, 1.0, fract(f));
  if (f < 1.0) return mix(uC0, uC1, k);
  if (f < 2.0) return mix(uC1, uC2, k);
  if (f < 3.0) return mix(uC2, uC3, k);
  return mix(uC3, uC0, k);
}

// The page under the band darkens a little while it leans in, least at the point it leans towards.
vec4 dusked(vec4 c) {
  if (uDusk <= 0.0) return c;
  vec2 at = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float near = exp(-distance(at, uOrigin) / (0.45 * min(uRes.x, uRes.y)));
  return vec4(c.rgb, c.a + (1.0 - c.a) * uDusk * (1.0 - near));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 s = vec2(uv.x, 1.0 - uv.y);   // from the top left corner
  // What a ring comes out from under is left clear: the band is drawn around it, not over it.
  float clear = 1.0;
  if (uUnder.z > 0.0) {
    vec2 q = abs(s * uRes - uUnder.xy) - uUnder.zw + uUnderR;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uUnderR;
    clear = mix(1.0, smoothstep(-0.5 * uDpr, 0.5 * uDpr, edge), uUnderA);
  }
  float pos = uTravel.x + uProgress * (uTravel.y - uTravel.x);
  float cross = s.x;
  float unit = uRes.y;   // what d is measured in, in pixels
  float d;
  if (uFrom > 3.5) {
    // A ring: how far out from where it opened, in screen heights.
    d = distance(s * uRes, uOrigin) / uRes.y - pos;
  } else {
    // A band: away from the side it leaves, down the screen from the top.
    bool sideways = uFrom > 1.5;
    float axis = sideways ? s.x : s.y;
    if (sideways) cross = s.y;
    if (mod(uFrom, 2.0) > 0.5) axis = 1.0 - axis;
    float shape = sideways ? uRes.x / uRes.y : uRes.y / uRes.x;
    if (sideways) unit = uRes.x;

    // The ends trail the middle on a parabola.
    float c = (cross - uCenter) / 0.5;
    float cc = clamp(c, -1.0, 1.0);
    d = axis - pos + uCurve * cc * cc;
    // Measured square to the band, not along its travel: its slanted ends would come out thinner.
    // Past the end of the curve (a band centred on something near a side of the screen runs
    // straight from there on) the measure is let go over a quarter of the screen, not at once:
    // the band would change its width along a line.
    float bend = 2.0 * uCurve * cc / 0.5 * (1.0 - smoothstep(1.0, 1.5, abs(c))) * shape;
    d /= sqrt(1.0 + bend * bend);
  }
  if (uWake > 0.5 && uStops > 0.5) {
    // A front with a wake. From the front back: a pale line, the light colour, the vivid one,
    // then the deep one thinning out; ahead of it, a faint dark haze.
    float far = d * unit;
    vec2 at = s * uRes;
    float turn = uFrom > 3.5 ? atan(at.y - uOrigin.y, at.x - uOrigin.x) / (2.0 * PI) : cross;
    float uneven = 1.0 + uTones * (sin(turn * 2.0 * PI * 3.0 + uTime * 0.6) * 0.18 + sin(turn * 2.0 * PI * 7.0 - uTime * 0.4) * 0.08);
    float b = max(-far, 0.0) / (uWake * uneven);
    float a = max(far, 0.0) / (uWake * 0.3);
    vec3 wakeCol = b < 0.07 ? mix(uC3, uC2, b / 0.07) : b < 0.22 ? mix(uC2, uC1, (b - 0.07) / 0.15) : mix(uC1, uC0, clamp((b - 0.22) / 0.4, 0.0, 1.0));
    float wakeA = step(far, 0.0) * min(0.9 * exp(-b * 4.5) + 0.35 * (1.0 - smoothstep(0.35, 1.0, b)), 1.0);
    float hazeA = step(0.0, far) * 0.45 * exp(-a * a * 1.6);
    vec3 rgb = uC0 * 0.45 * hazeA + wakeCol * wakeA;
    float alpha = hazeA + wakeA;

    // Specks of light in the wake, each in a cell of its own, coming and going.
    vec2 cell = floor(at / (16.0 * uDpr));
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 spot = (cell + 0.2 + 0.6 * vec2(fract(h * 17.0), fract(h * 71.0))) * 16.0 * uDpr;
    float speck = step(1.0 - uDots * 0.35, h) * (1.0 - smoothstep(0.5 * uDpr, 1.5 * uDpr, distance(at, spot)));
    speck *= (0.5 + 0.5 * sin(uTime * 3.0 + h * 40.0)) * step(far, 0.0) * (1.0 - smoothstep(0.1, 1.0, b));
    rgb = rgb * (1.0 - speck) + vec3(speck);
    alpha = alpha * (1.0 - speck) + speck;

    // The colour it leaves on the edges of the screen: pale as it arrives, then vivid, then deep, then gone.
    float behindIt = max(-d, 0.0);
    float inset = min(min(at.x, uRes.x - at.x), min(at.y, uRes.y - at.y)) / max(uEdge, 1.0);
    float age = clamp(behindIt / uLinger, 0.0, 1.0);
    vec3 rimCol = age < 0.12 ? mix(uC3, uC2, age / 0.12) : age < 0.4 ? mix(uC2, uC1, (age - 0.12) / 0.28) : mix(uC1, uC0, (age - 0.4) / 0.6);
    rimCol = mix(rimCol, uC0, clamp(inset * 0.6, 0.0, 1.0));
    float rimA = exp(-inset * inset) * smoothstep(0.0, 0.04, behindIt) * (1.0 - smoothstep(0.55, 1.0, age)) * step(0.5, uEdge);
    rgb = rgb * (1.0 - rimA) + rimCol * rimA;
    alpha = alpha * (1.0 - rimA) + rimA;

    // The line at the front, over all of it.
    float line = 0.85 * exp(-far * far / (uLine * uLine));
    rgb = rgb * (1.0 - line) + mix(uC3, vec3(1.0), 0.6) * line;
    alpha = alpha * (1.0 - line) + line;

    float k = min(uAlpha, 1.0);
    gl_FragColor = dusked(vec4(rgb * uBrightness * k, alpha * k) * clear);
    return;
  }

  float band = exp(-d * d * uTight);

  // The slope of the crest, as if it stood up from the page: the colours turn with it.
  float slope = -2.0 * d * uTight * band;
  vec3 N = normalize(vec3(0.0, -slope * 0.18, 1.0));

  // A short, faint wake behind the crest, and a halo while it is mid-screen.
  float behind = max(-d, 0.0);
  float trail = smoothstep(0.0, 0.08, behind) * (1.0 - smoothstep(0.12, 0.65, behind)) * 0.10;
  float halo = exp(-d * d * 2.5) * 0.05 * 4.0 * uProgress * (1.0 - uProgress);
  // The colour it leaves on the edges of the screen, where it has passed.
  vec2 px = s * uRes;
  float inset = min(min(px.x, uRes.x - px.x), min(px.y, uRes.y - px.y)) / max(uEdge, 1.0);
  float rim = exp(-inset * inset) * smoothstep(0.0, 0.12, behind) * step(0.5, uEdge);
  float intensity = clamp(max(band, trail) + halo * (1.0 - band) + rim, 0.0, 1.0);

  float ripple = sin(cross * 12.0 + uv.y * 3.0 + uTime * 0.40) * 0.015;
  float t = N.y * 0.08 + uv.y * 0.90 + cross * 0.16 + ripple + uHue + uTime * 0.04;
  // Several tones at once: the colours run across the band, front to back, and drift along it.
  float along = uFrom > 3.5 ? atan(s.y * uRes.y - uOrigin.y, s.x * uRes.x - uOrigin.x) / (2.0 * PI) : cross;
  t += uTones * (d * 2.4 + sin(along * 2.0 * PI * 2.0 + uTime * 0.30) * 0.14 + sin(along * 2.0 * PI * 5.0 - uTime * 0.22) * 0.06);
  // Neighbouring hues run into one another instead of standing in lanes (less so with tones on: they would run into one).
  float near = mix(0.18, 0.05, clamp(uTones, 0.0, 1.0));
  vec3 col = (pal(t) * 0.50 + pal(t - near) * 0.25 + pal(t + near) * 0.25) * uBrightness;

  vec3 H = normalize(normalize(vec3(0.35, 0.55, 0.9)) + vec3(0.0, 0.0, 1.0));
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 3.0);
  float spec = pow(clamp(dot(N, H), 0.0, 1.0), 80.0);

  // Weaker as it comes on and as it leaves the screen.
  float entry = mix(0.2, 1.0, 4.0 * uProgress * (1.0 - uProgress));
  float bodyA = intensity * uAlpha * entry;
  float high = band * uAlpha * entry * uSwell;
  vec3 emit = (col * fresnel * 0.55 + vec3(spec) * 1.1) * high;
  gl_FragColor = dusked(vec4(col * bodyA + emit, min(bodyA + (fresnel * 0.4 + spec * 0.9) * high, 1.0)) * clear);
}`,dt;function ft(){if(dt!==void 0)return dt;dt=null;let e=document.createElement(`canvas`),t=e.getContext(`webgl`,{alpha:!0,antialias:!1,premultipliedAlpha:!0});if(!t)return null;let n=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),r):null},r=n(t.VERTEX_SHADER,lt),i=n(t.FRAGMENT_SHADER,ut),a=t.createProgram();if(!r||!i||!a)return null;if(t.attachShader(a,r),t.attachShader(a,i),t.linkProgram(a),!t.getProgramParameter(a,t.LINK_STATUS))return console.warn(`[sweep] the band shader failed to compile`,t.getShaderInfoLog(i)),null;t.useProgram(a),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);let o=t.getAttribLocation(a,`a`);t.enableVertexAttribArray(o),t.vertexAttribPointer(o,2,t.FLOAT,!1,0,0);let s={};for(let e of`uRes.uTime.uProgress.uAlpha.uTight.uTravel.uHue.uBrightness.uSwell.uCurve.uCenter.uFrom.uOrigin.uEdge.uWake.uLine.uDots.uDpr.uLinger.uUnder.uUnderR.uUnderA.uDusk.uTones.uStops.uC0.uC1.uC2.uC3.uPalA.uPalB.uPalC.uPalD`.split(`.`))s[e]=t.getUniformLocation(a,e);return e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`data-glass-skip`,``),e.setAttribute(`data-sweep-band`,``),e.style.cssText=`position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0`,e.addEventListener(`webglcontextlost`,()=>{e.remove(),dt=void 0}),pt(),dt={canvas:e,gl:t,at:s,hue:Math.random()*.4,born:performance.now()},dt}function pt(){if(document.querySelector(`style[data-sweep-css]`))return;let e=document.createElement(`style`);e.setAttribute(`data-sweep-css`,``),e.textContent=st,document.head.appendChild(e)}function mt(e){let t=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_ELEMENT),n=t.nextNode();for(;n;){let r=!0;if(!e.has(n)&&!n.hasAttribute(`data-glass-gather`)&&!n.hasAttribute(`data-sweep-band`)){let t=getComputedStyle(n),i=t.getPropertyValue(`view-transition-name`);i&&i!==`none`&&(n.setAttribute(`data-sweep-unnamed`,``),e.add(n)),r=t.display!==`none`}n=r?t.nextNode():ht(t)}}function ht(e){do if(e.nextSibling())return e.currentNode;while(e.parentNode());return null}function gt(e){for(let t of e)t.removeAttribute(`data-sweep-unnamed`);e.clear()}var _t,vt=334836,yt=9e6,bt={anticipation:0,pull:0,inhale:0,gatherGlow:0,gatherDots:0};function xt(){if(_t!==void 0)return _t;_t=null;let e=document.createElement(`canvas`),t=new it(e,{alpha:!0});if(!t.ok)return null;e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`data-glass-skip`,``),e.setAttribute(`data-sweep-band`,``),e.style.cssText=`position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;margin:0`;let n=()=>{let e=document.createElement(`canvas`);return e.setAttribute(`aria-hidden`,`true`),e.setAttribute(`data-glass-skip`,``),e.style.cssText=`position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none`,e},r={canvas:e,renderer:t,pictures:[n(),n()],cut:null};e.addEventListener(`webglcontextlost`,()=>{e.remove();for(let e of r.pictures)e.remove();_t=void 0}),pt();try{let e=document.createElement(`style`);e.setAttribute(`data-sweep-cut`,``),document.head.appendChild(e);let t=e.sheet;t&&(t.insertRule(`html[data-sweep]::view-transition-old(root) {}`,0),t.insertRule(`html[data-sweep]::view-transition-new(sweep-lean) {}`,1),r.cut=[t.cssRules[0],t.cssRules[1]])}catch{}return _t=r,r}var St=e=>{let[t,n,r]=Ot(e);return[t*255,n*255,r*255]},Ct=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function wt(e,t){if(e){let[t,n,r,i]=[0,1,2,3].map(t=>St(e[t%e.length]));return{colors:[n,r,t,i,n,Ct(r,i,.5),Ct(n,t,.5)],ahead:i,behind:t}}let n=e=>[0,1,2].map(n=>z(t.a[n]+t.b[n]*Math.cos(2*Math.PI*(t.c[n]*e+t.d[n])))*255);return{colors:[0,1,2,3,4,5,6].map(e=>n(e/7)),ahead:Ct(n(.2),[255,255,255],.45),behind:Ct(n(.7),[0,0,0],.3)}}function Tt({point:e,keep:t,under:n,span:r,above:i,work:a,change:o,S:s,from:c,colors:l,taken:u,engine:d,w:f}){Mt=!0;let p=t instanceof HTMLElement?t:null,m=p?.contains(document.activeElement)?document.activeElement:null;p&&(p.inert=!0);let h=()=>{p&&p.inert&&(p.inert=!1,m?.isConnected&&document.activeElement===document.body&&m.focus({preventScroll:!0}))},{canvas:g,renderer:_,pictures:v}=f,y=document.documentElement,b=innerWidth,x=innerHeight,S=u?.lean.canvas.isConnected?u:null,C=S?S.lean:Pt(e,r,t,i),w=S?.gather??0,T=S?.haze??0,E=Ft(t,e,s.sink,w),ee=()=>s.beat>0?kt(s.beat):void 0,te=c===`center`,ne=te?`center`:c===`left`||c===`right`?`horizontal`:`vertical`,D=c===`right`,O=c===`top`,k=z(Math.sqrt(b*x/vt),.6,2.2),A=b/k,ie=x/k,j=Ce(ne),M=j;for(let[e,t]of Object.entries({...bt,...s.wave}))typeof t==`number`&&Number.isFinite(t)&&(M[e]=t);j.palette=wt(l,s.palette),j.cornerRadius=0,j.hairlineWidth/=Math.sqrt(k),j.particleSize/=Math.sqrt(k);let ae=we(j),N=We(j),P={data:new Float32Array(N.length*3),count:0},F=Ae(),I={x:0,y:0,a:0},L=te&&n?.isConnected?n.getBoundingClientRect():null,oe=D?b-e.x:e.x,R=O?x-e.y:e.y,se;if(te)se=L&&L.width>0?{x:L.left,y:L.top,w:L.width,h:L.height}:{x:oe-29*k,y:R-29*k,w:58*k,h:58*k};else if(ne===`horizontal`){let e=Math.min(x*.5,240*k);se={x:-20*k,y:R-e/2,w:40*k,h:e}}else{let e=Math.min(b-48*k,345*k);se={x:oe-e/2,y:x-20*k,w:e,h:40*k}}let ce={x:se.x/k,y:se.y/k,w:se.w/k,h:se.h/k},le=Math.min(2,devicePixelRatio||1,Math.sqrt(yt/(b*x))),ue=Math.max(1,Math.round(b*le)),fe=Math.max(1,Math.round(x*le)),pe=e=>e.hasAttribute(`data-glass-skip`)||e===t,me=(e,t)=>{let n=v[e];n.isConnected||document.body.appendChild(n),(n.width!==ue||n.height!==fe)&&(n.width=ue,n.height=fe);let r=n.getContext(`2d`);return r?(r.setTransform(D?-le:le,0,0,O?-le:le,D?ue:0,O?fe:0),r.globalAlpha=1,r.fillStyle=de(document.body),r.fillRect(0,0,b,x),re(r,document.body,{origin:{left:0,top:0},region:{left:0,top:0,right:b,bottom:x},skip:pe}),_.setScreen(n,A,ie,j.blur,t),!0):!1};g.width=ue,g.height=fe,g.style.width=`${b}px`,g.style.height=`${x}px`,g.style.transform=D||O?`scale(${D?-1:1}, ${O?-1:1})`:``,_.clear();let B=(e=0,t=0)=>{let n=F.radius-60;if(n<=0)return`none`;let r=[],i=(n,i)=>r.push(`${(n-e).toFixed(1)}px ${(i-t).toFixed(1)}px`);for(let[e,t]of[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]])i(e*b,t*x);let a=Math.cos(F.tilt),o=Math.sin(F.tilt);for(let e=0;e<=56;e++){let t=e/56*Math.PI*2,r=((Math.cos(t)>=0?F.spine:-F.spine)+n*Math.cos(t))/F.squash,s=n*Math.sin(t),c=(F.ox+a*r-o*s)*k,l=(F.oy+o*r+a*s)*k;i(D?b-c:c,O?x-l:l)}return`polygon(evenodd, ${r.join(`, `)})`},he=60+j.swell+12,ge=`waiting`,_e=performance.now(),ve=0,V=0,ye=0,H=1,U={gather:w,haze:T},W=!1,G=null,K=null,be=new Set,q=()=>{for(let e of f.cut??[])e.style.clipPath=``},J=()=>{let e=!!G&&!F.hasCleared;G?.skipTransition(),C?.end(),C=null,h(),e&&W&&(W=!1,me(1,`content`))},xe=e=>{J(),e instanceof PointerEvent&&e.isPrimary&&e.button===0&&At(e)},Se=()=>{G=null,K?.cancel(),K=null,q();for(let e of $)removeEventListener(e,xe,!0);y.removeAttribute(`data-sweep`),gt(be),t?.removeAttribute(`data-sweep-kept`),ge===`run`&&J()},Y=()=>{ye=performance.now(),H=U.gather,ge=`run`},Te=e=>e.catch(()=>{}).then(()=>{J(),W=!1,me(0,`content`),requestAnimationFrame(Y)}),Ee=()=>{ge=`turn`,C?.still(),me(0,`content`),document.body.appendChild(g),mt(be),y.setAttribute(`data-sweep`,``),L&&t?.setAttribute(`data-sweep-kept`,``);let e=Promise.resolve(),n=!1,r=document.startViewTransition(async()=>{e=Promise.resolve().then(o),n=!await Promise.race([e.then(()=>!0,()=>!0),kt(ct).then(()=>!1)]),n||(W=me(1,`revealed`),mt(be))});G=r,r.finished.catch(()=>{}).then(Se),r.ready.then(()=>{if(n){r.skipTransition(),Te(e);return}if(L)try{K=y.animate({opacity:[1,0]},{duration:1e3,fill:`both`,easing:`linear`,pseudoElement:`::view-transition-old(sweep-keep)`}),K.pause()}catch{}for(let e of $)addEventListener(e,xe,{capture:!0,passive:!0});Y()},()=>void Te(e))},De=()=>{C?.end(),C=null,E.end(),G?.skipTransition(),q(),_.lost||_.clear(),g.remove(),Mt=!1,h()};Promise.all([a,kt(s.gather)]).then(ee).then(()=>{ve=performance.now(),V=U.gather,ge=`snap`},De);let Oe=L?Math.max(...[L.left,L.right].flatMap(e=>[L.top,L.bottom].map(t=>Math.hypot(e-(L.left+L.width/2),t-(L.top+L.height/2))))):0;return d.drive(()=>{if(!Mt)return!1;let e=performance.now(),{gather:t,haze:n}=U;if(ge===`waiting`||ge===`snap`){let r=z((e-_e)/(s.gather+s.beat));if(t=w+Math.max(0,s.hold-w)*Et(r)*r,n=T,ge===`snap`){let r=Math.max(s.strike,V),i=r>0?s.snap*(1-V/r):0,a=i>0?z((e-ve)/i):1;if(t=V+(r-V)*Dt(a),n=T+(1-T)*Et(a),a>=1)return U={gather:t,haze:n},C?.lean(t,n),E.to(t),Ee(),!0}}else if(ge===`run`){if(_.lost)return De(),!1;let r=e-ye,i=z(r/(ae*1e3)),a=Math.max(0,1-r/Math.max(1,s.letGo))**2;if(t=H*a,n=Math.min(1,H)*a,i>=1)return De(),!1;if(Re(i,ce,A,ie,j,null,F),G){if(F.hasCleared)J();else if(f.cut){f.cut[0].style.clipPath=B();let e=C?.canvas.getBoundingClientRect();f.cut[1].style.clipPath=e?B(e.left,e.top):``}K&&(K.currentTime=Et(z((F.radius*k-Oe-24)/(.3*x)))*1e3)}let o=0;for(let e of N)Ge(e,F,ce,j,I),!(I.a<=.002)&&(P.data[o*3]=I.x,P.data[o*3+1]=I.y,P.data[o*3+2]=Math.floor(e.size*10)+Math.min(I.a,.999),o++);P.count=o,_.setSize(A,ie),_.setBlur(j.blur),_.render(F,j,Ve(i*ae,A,ie,0,j.rimPulse),P,{floor:0,gain:1,round:!0,same:!W,release:W?he:0})}return U={gather:t,haze:n},C?.lean(t,n),E.to(t),!0}),!0}var Et=e=>e*e*(3-2*e),Dt=e=>1-(1-e)**3,Ot=e=>{let t=e.replace(`#`,``),n=parseInt(t.length===3?t.replace(/./g,`$&$&`):t,16)||0;return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]},kt=e=>new Promise(t=>setTimeout(t,e));function At(e){let t=t=>{if(r(),t.target!==document.documentElement)return;let n=document.elementFromPoint(e.clientX,e.clientY);n instanceof HTMLElement&&n!==document.documentElement&&(t.stopImmediatePropagation(),n.closest(`a[href], button, input, select, textarea, summary, [tabindex]`)?.focus({preventScroll:!0}),n.click())},n=setTimeout(()=>r(),1500),r=()=>{clearTimeout(n),removeEventListener(`click`,t,!0)};addEventListener(`click`,t,!0)}function jt({zone:e,along:t,lag:n,center:r,sideways:i,far:a}){let o=n+e,s=Math.ceil((o+e+1.5*t)/4),c=s*4,l=document.createElement(`canvas`);l.width=i?s:96,l.height=i?96:s;let u=l.getContext(`2d`);if(!u)return null;let d=u.createImageData(l.width,l.height);for(let t=0;t<96;t++){let c=z(((t+.5)/96-r)/.5,-1,1),u=o-n*c*c;for(let n=0;n<s;n++){let r=z(((n+.5)*4-u+e)/(2*e)),o=a?s-1-n:n;d.data[(i?t*l.width+o:o*l.width+t)*4+3]=Math.round(255*r*r*(3-2*r))}}u.putImageData(d,0,0);let f=l.toDataURL(`image/png`),p=new Image;return p.src=f,p.decode?.().catch(()=>{}),{url:f,length:c,crest:o,read:p}}var Mt=!1,Nt=()=>typeof document<`u`&&!document.hidden&&typeof document.startViewTransition==`function`&&!matchMedia(`(prefers-reduced-motion: reduce)`).matches,Pt=(e,t,n,r)=>Se(e,{span:t??Math.min(innerWidth,innerHeight),keep:n,above:r,skip:n&&(e=>e===n)});function Ft(e,t,n,r){let i=n>0&&e instanceof HTMLElement?e:null;if(!i)return{to:e=>{},end:()=>{}};let a=i.getBoundingClientRect(),o={origin:i.style.transformOrigin,transform:i.style.transform};return i.style.transformOrigin=`${t.x-a.left}px ${t.y-a.top}px`,{to:e=>void(i.style.transform=`scale(${(1/(1+n*_e.pull*Math.max(0,e-r))).toFixed(4)})`),end:()=>{i.style.transformOrigin=o.origin,i.style.transform=o.transform}}}var It=null;function Lt({at:e,keep:t,under:n=t,span:r,above:i,tune:a,work:o,change:s,...c}){let l={...ot,...a},u=c.from??l.from,d=c.colors===void 0?l.colors:c.colors,f=It;It=null;let p=Nt()&&!Mt?ge():null,m=p&&l.look===`wave`?xt():null;if(p&&m)return Tt({point:e,keep:t,under:n,span:r,above:i,work:o,change:s,S:l,from:u,colors:d?.length?d:null,taken:f,engine:p,w:m});let h=p&&ft();if(!p||!h)return f?.lean.end(),!1;Mt=!0;let g=t instanceof HTMLElement?t:null,_=g?.contains(document.activeElement)?document.activeElement:null;g&&(g.inert=!0);let{canvas:v,gl:y,at:b}=h,x=document.documentElement,S=innerWidth,C=innerHeight,w=Math.min(2,devicePixelRatio||1),T=f?.lean.canvas.isConnected?f:null,E=T?T.lean:Pt(e,r,t,i),ee=T?.gather??0,te=T?.haze??0,ne=Ft(t,e,l.sink,ee),D=()=>l.beat>0?kt(l.beat):void 0,O=d?.length?d:null,k=u===`center`,A=u===`left`||u===`right`,re=u===`bottom`||u===`right`,ie=l.wake>0&&!!O,j=Math.max(.2,l.linger),M=ie?j:Math.max(.2,Math.sqrt(4.6/l.tight)),ae=Math.hypot(Math.max(e.x,S-e.x),Math.max(e.y,C-e.y))/C,N=k?{start:0,end:ae+M}:{start:-.2,end:1+M+l.curve},P=z(A?e.y/C:e.x/S),F=(e,t)=>{let n=re?1-t:t;return A?[n*S,e*C]:[e*S,n*C]},I=(t,n=0,r=0)=>{let i=N.start+(N.end-N.start)*t,a=[],o=(e,t)=>a.push(`${(e-n).toFixed(1)}px ${(t-r).toFixed(1)}px`);if(k){for(let[e,t]of[[-.02,-.02],[1.02,-.02],[1.02,1.02],[-.02,1.02],[-.02,-.02]])o(e*S,t*C);for(let t=0;t<=48;t++){let n=t/48*Math.PI*2;o(e.x+Math.cos(n)*i*C,e.y+Math.sin(n)*i*C)}return`polygon(evenodd, ${a.join(`, `)})`}for(let e=0;e<=32;e++){let t=-.02+1.04*e/32,n=z((t-P)/.5,-1,1);o(...F(t,i-l.curve*n*n))}return o(...F(1.02,i+3)),o(...F(-.02,i+3)),`polygon(${a.join(`, `)})`},L=A?S:C,oe=k?0:Math.max(0,l.soft)*.5*L/Math.sqrt(l.tight),R=oe>0?jt({zone:oe,along:L,lag:l.curve*L,center:P,sideways:A,far:re}):null,se=((k?ae:1+l.curve+oe/L)-N.start)/(N.end-N.start);v.width=Math.round(S*w),v.height=Math.round(C*w),v.style.width=`${S}px`,v.style.height=`${C}px`,y.viewport(0,0,v.width,v.height),y.uniform2f(b.uRes,v.width,v.height),y.uniform1f(b.uTight,l.tight),y.uniform2f(b.uTravel,N.start,N.end),y.uniform1f(b.uHue,h.hue),y.uniform1f(b.uBrightness,x.getAttribute(`data-theme`)===`dark`?l.dim:l.brightness),y.uniform1f(b.uSwell,l.swell),y.uniform1f(b.uCurve,l.curve),y.uniform1f(b.uCenter,P),y.uniform1f(b.uFrom,at.indexOf(u)),y.uniform2f(b.uOrigin,e.x*w,e.y*w),y.uniform1f(b.uEdge,l.edge*w),y.uniform1f(b.uTones,l.tones),y.uniform1f(b.uWake,l.wake*w),y.uniform1f(b.uLine,Math.max(.5,l.line)*w),y.uniform1f(b.uDots,l.dots),y.uniform1f(b.uDpr,w),y.uniform1f(b.uLinger,j);let ce=k&&n?n.getBoundingClientRect():null,le=()=>{let e=n?.isConnected?n.getBoundingClientRect():null;if(!n||!e||e.width<=0)return;let t=Math.min(e.width/2,e.height/2,parseFloat(getComputedStyle(n).borderTopLeftRadius)||0);y.uniform4f(b.uUnder,(e.left+e.width/2)*w,(e.top+e.height/2)*w,e.width/2*w,e.height/2*w),y.uniform1f(b.uUnderR,t*w)};y.uniform4f(b.uUnder,0,0,0,0),ce&&le();let ue=ce?Math.max(Math.hypot(ce.left-e.x,ce.top-e.y),Math.hypot(ce.right-e.x,ce.top-e.y),Math.hypot(ce.left-e.x,ce.bottom-e.y),Math.hypot(ce.right-e.x,ce.bottom-e.y)):0,de=[(ue+24)/(N.end*C),(ue+24)/(N.end*C)+.3/N.end].map(e=>z(e,0,.98)),fe=e=>1-Et(z((e-de[0])/Math.max(.001,de[1]-de[0])));if(y.uniform1f(b.uStops,+!!O),O)for(let e=0;e<4;e++)y.uniform3f(b[`uC${e}`],...Ot(O[e%O.length]));let{a:pe,b:me,c:B,d:he}=l.palette;y.uniform3f(b.uPalA,pe[0],pe[1],pe[2]),y.uniform3f(b.uPalB,me[0],me[1],me[2]),y.uniform3f(b.uPalC,B[0],B[1],B[2]),y.uniform3f(b.uPalD,he[0],he[1],he[2]),y.clearColor(0,0,0,0),y.clear(y.COLOR_BUFFER_BIT),document.body.appendChild(v);let ve=l.hold>=l.strike,V=`waiting`,ye=performance.now(),H=0,U=0,W=0,G=1,K=1,be={gather:ee,haze:te,progress:0,strength:0},q=null,J=[],xe=new Set,Se=()=>{q?.skipTransition(),E?.end(),E=null},Y=e=>{Se(),e instanceof PointerEvent&&e.isPrimary&&e.button===0&&At(e)},Ce=()=>{q=null;for(let e of J)e.cancel();J=[];for(let e of $)removeEventListener(e,Y,!0);x.removeAttribute(`data-sweep`),gt(xe),t?.removeAttribute(`data-sweep-kept`),V===`run`&&Se()},we=()=>{W=performance.now(),G=be.strength,K=be.gather,V=`run`},Te=()=>{V=`turn`,E?.still(),mt(xe),x.setAttribute(`data-sweep`,``),ce&&t?.setAttribute(`data-sweep-kept`,``);let e=Promise.resolve(),n=!1,r=document.startViewTransition(async()=>{e=Promise.resolve().then(s),n=!await Promise.race([e.then(()=>!0,()=>!0),kt(ct).then(()=>!1)]),n||mt(xe)});q=r,r.finished.catch(()=>{}).then(Ce),r.ready.then(()=>{if(n){r.skipTransition(),e.catch(()=>{}).then(()=>{Se(),requestAnimationFrame(we)});return}let t=(e,t=0,n=0)=>{try{let r=x.animate({clipPath:[I(0,t,n),I(1,t,n)]},{duration:1e3,fill:`both`,easing:`linear`,pseudoElement:e});r.pause(),J.push(r)}catch{}},i=(e,t=0,n=0)=>{if(!R)return!1;try{let r=e=>{let r=(N.start+(N.end-N.start)*e)*L-R.crest,i=re?L-r-R.length:r;return A?`${(i-t).toFixed(1)}px ${-n}px`:`${-t}px ${(i-n).toFixed(1)}px`},i=A?`${R.length}px ${C}px`:`${S}px ${R.length}px`,a=`url("${R.url}")`,o=x.animate({maskImage:[a,a],maskSize:[i,i],maskRepeat:[`no-repeat`,`no-repeat`],maskPosition:[r(0),r(1)]},{duration:1e3,fill:`both`,easing:`linear`,pseudoElement:e});return o.pause(),J.push(o),!0}catch{return!1}},a=(e,n=0,r=0)=>void(i(e,n,r)||t(e,n,r));a(`::view-transition-old(root)`);let o=E?.canvas.getBoundingClientRect();if(o&&a(`::view-transition-new(sweep-lean)`,o.left,o.top),ce)try{let e=x.animate({opacity:[1,1,0,0],offset:[0,de[0],de[1],1]},{duration:1e3,fill:`both`,easing:`linear`,pseudoElement:`::view-transition-old(sweep-keep)`});e.pause(),J.push(e)}catch{}for(let e of $)addEventListener(e,Y,{capture:!0,passive:!0});we()},()=>e.catch(()=>{}).then(()=>{Se(),we()}))},Ee=()=>{E?.end(),E=null,ne.end(),q?.skipTransition(),v.remove(),Mt=!1,g&&(g.inert=!1,_?.isConnected&&document.activeElement===document.body&&_.focus({preventScroll:!0}))};return Promise.all([o,kt(l.gather)]).then(D).then(()=>{H=performance.now(),U=be.gather,V=`snap`},Ee),p.drive(()=>{if(!Mt)return!1;let e=performance.now(),{gather:t,haze:n,progress:r,strength:i}=be,a={along:0,ring:0};if(V===`waiting`||V===`snap`){let a=z((e-ye)/(l.gather+l.beat));if(t=ee+Math.max(0,l.hold-ee)*Et(a)*a,n=ve?Math.max(te,Math.min(1,t)):te,i=(ve?1:.55)*Et(a),r=l.peek*Et(a),V===`snap`){let r=Math.max(l.strike,U),a=r>0?l.snap*(1-U/r):0,o=a>0?z((e-H)/a):1;t=U+(r-U)*Dt(o),n=te+(1-te)*Et(o),i=Math.max(i,Et(o)),o>=1&&Te()}}else if(V===`run`){let o=e-W,s=z(o/l.run),c=Math.max(0,1-o/l.release)**2;t=K*c,n=Math.min(1,K)*c;let u=l.rippleRun>0?z(o/l.rippleRun):1;a={along:_e.peek+(1-_e.peek)*(1-(1-u)**2.4),ring:l.ripple*(1-u)**1.2*Et(z(o/l.ramp))},r=l.peek+(1-l.peek)*(1-(1-s)**2.4),i=(ie?1-Et(z((s-.7)/.3)):(1-s)**1.2)*(G+(1-G)*Et(z(o/l.ramp)));for(let e of J)e.currentTime=z(r)*1e3;if(q&&r>=se&&Se(),s>=1)return Ee(),!1}return be={gather:t,haze:n,progress:r,strength:i},E?.lean(t,n),ne.to(t),E?.ripple(a.along,a.ring),y.uniform1f(b.uTime,(e-h.born)/1e3),y.uniform1f(b.uProgress,r),y.uniform1f(b.uAlpha,z(i*l.alpha,0,1.5)),y.uniform1f(b.uUnderA,V===`run`?fe(r):1),y.uniform1f(b.uDusk,z(l.dusk)*z(t)),ce&&le(),y.clear(y.COLOR_BUFFER_BIT),y.drawArrays(y.TRIANGLE_STRIP,0,4),!0}),!0}function Rt(e,t=ot.from){let n=e.getBoundingClientRect(),r=t===`center`&&e.matches(`[role="slider"]`),i={x:r?n.right-n.height/2:n.left+n.width/2,y:n.top+n.height/2},a=0;for(let e of document.querySelectorAll(`[data-sweep-above]`))a=Math.max(a,e.getBoundingClientRect().bottom);let o=a<i.y?a:0,s=t===`top`?{x:i.x,y:o}:t===`bottom`?{x:i.x,y:innerHeight}:t===`left`?{x:0,y:i.y}:t===`right`?{x:innerWidth,y:i.y}:i,c=t===`center`&&a<i.y?(i.y-a)/_e.reach:1/0,l=r&&e.querySelector(`[data-glass-slide="disc"]`)||e;return{at:s,keep:e.closest(`[data-sweep-keep]`)??e,under:l,span:Math.min(innerWidth,innerHeight,c),above:o,from:t}}function zt(e,t=ot.from){if(typeof window>`u`)return()=>{};let n=0,r=0,i=!1,a=[()=>{if(!e?.isConnected)return;let{at:n,keep:r,span:i,above:a}=Rt(e,t);J(n,{span:i??Math.min(innerWidth,innerHeight),keep:r,above:a,skip:r&&(e=>e===r)})},()=>void(ot.look===`wave`&&xt()?null:ft())],o=()=>{if(i)return;let e=!Mt&&!It&&Nt()&&ge()?a.shift():void 0;if(e){try{e()}catch{}a.length&&s()}},s=()=>{typeof requestIdleCallback==`function`?r=requestIdleCallback(o,{timeout:2e3}):n=window.setTimeout(o,120)};return s(),()=>{i=!0,window.clearTimeout(n),r&&typeof cancelIdleCallback==`function`&&cancelIdleCallback(r)}}function Bt(e,t=ot.from){let n=!1,r=!1,i=null,a=()=>{},o=()=>{},s=typeof window<`u`&&ot.warm>0?window.setTimeout(()=>void(o=zt(e,t)),ot.warm):0,c=()=>{window.clearTimeout(s),o()},l=()=>{i&&It===i&&(It=null,i.lean.end()),i=null},u=()=>{if(i&&It!==i)i=null;else{let r=z(Number(e.getAttribute(`aria-valuenow`))/100||0);if(!i&&r>0&&ot.drag>0){let{at:r,keep:a,span:o,above:s}=Rt(e,t),c=Pt(r,o,a,s);c?i=It={lean:c,gather:0,haze:0}:n=!1}if(i&&(r<=0&&!n||!i.lean.canvas.isConnected)&&(l(),n=!1),i){let e=r**Math.max(.05,ot.dragCurve);return i.gather=ot.drag*e,i.haze=ot.dragHaze*e,i.lean.lean(i.gather,i.haze),!0}if(n)return!0}return r=!1},d=()=>{if(n=!0,c(),r||!Nt()||Mt)return;let e=ge();e&&(r=!0,a=e.drive(u))},f=()=>void(n=!1),p=[`pointerdown`,`keydown`],m=[`pointerup`,`pointercancel`,`keyup`,`blur`];for(let t of p)e.addEventListener(t,d);for(let t of m)e.addEventListener(t,f);return()=>{for(let t of p)e.removeEventListener(t,d);for(let t of m)e.removeEventListener(t,f);c(),a(),l()}}export{ot as SWEEP,st as SWEEP_CSS,Bt as pullPage,Rt as sweepFrom,Lt as sweepPage,zt as warmSweep};