const L={entrance:1900,idleDelay:2600,radius:16,mobileRadius:12,outsideRadius:25,mobileOutsideRadius:18,magnification:1.12,backgroundGap:6.5,portraitGap:2.4},G=(e,r=0,l=1)=>Math.min(l,Math.max(r,e)),ae=(e,r)=>e<760?{x:e*.52,y:r*.82}:{x:e*.675,y:r*.37};function Ne(e,r,l){const i=ae(e,r);return{startedAt:l,pointer:null,inside:!1,navigation:!1,mode:"idle",lens:{...i,vx:0,vy:0,scale:0,spring:0,radiusScale:1},shock:{x:-1e4,y:-1e4,at:-100,count:0},intro:0,scroll:0}}function We(e,r,l,i,u,f){if(f==="touch")return;const n=e.pointer;e.pointer={x:r,y:l,dx:(n?.dx??0)+(n?r-n.x:0),dy:(n?.dy??0)+(n?l-n.y:0),movedAt:i,overControl:u},e.inside=!0}function He(e,r,l,i,u,f){return u==="touch"||f?!1:(e.shock={x:r,y:l,at:(i-e.startedAt)/1e3,count:e.shock.count+1},e.lens.spring+=.35,!0)}function ze(e,r,l,i,u,f,n){const a=G(u/16.666666666666668,.05,3),p=Math.max(0,(i-e.startedAt)/1e3);e.intro=G((i-e.startedAt)/L.entrance),e.scroll=G(f);const d=e.pointer,g=!e.inside||!d||i-d.movedAt>L.idleDelay,w=ae(r,l);let y=w.x+110*Math.sin(p*.45),b=w.y+90*Math.sin(p*.71+.6),A=e.intro>.6?1:0;e.mode="idle",!g&&d&&(y=d.x,b=d.y,A=d.overControl?0:1,e.mode=d.overControl?"control":"pointer"),e.navigation&&(y=e.lens.x,b=e.lens.y,A=0,e.mode="navigation");const T=1-Math.pow(.76,a),P=e.lens.x,O=e.lens.y;e.lens.x+=(y-e.lens.x)*T,e.lens.y+=(b-e.lens.y)*T;const F=n&&!n(e.lens.x,e.lens.y)?r<760?L.mobileOutsideRadius/L.mobileRadius:L.outsideRadius/L.radius:1;e.lens.radiusScale+=(F-e.lens.radiusScale)*T;const s=1-Math.pow(.7,a);e.lens.vx+=((e.lens.x-P)/a-e.lens.vx)*s,e.lens.vy+=((e.lens.y-O)/a-e.lens.vy)*s;const S=Math.ceil(a),H=a/S;for(let X=0;X<S;X++)e.lens.spring+=(A-e.lens.scale)*.16*H,e.lens.spring*=Math.pow(.7,H),e.lens.scale=G(e.lens.scale+e.lens.spring*H,0,1.4)}function Fe(e,r,l,i){const u=e<760,f=r*(u?1.35:1.8),n=f*l/i;return{x:e*(u?.64:.76)-n*.5,y:r*(u?.81:.35)-f*.208,width:n,height:f}}const Ye=`#version 300 es
precision highp float;
in vec2 origin;
in float brightness;
in float seed;
in float layer;
uniform vec2 viewport;
uniform float pixelRatio, clock, entrance, exitProgress, portraitGap, backgroundGap;
uniform sampler2D flowMap;
uniform vec3 impact, ink, accentA, accentB;
uniform vec2 home;
uniform vec4 buttonBounds;
uniform float buttonStrength;
out vec4 tint;
float random(float value) { return fract(sin(value * 127.1 + 311.7) * 43758.5453); }
void main() {
  bool portrait = layer > 0.5;
  vec2 p = origin;
  p += vec2(sin(clock*.55 + seed*41.), cos(clock*.47 + seed*29.)) * (portrait ? .3 : .8);
  vec4 flow = texture(flowMap, clamp(p/viewport, 0., 1.));
  float heat = flow.b;
  p += (flow.rg*2.-1.) * 42. * (portrait ? .22 : 1.);
  float age = clock - impact.z;
  if (age > 0. && age < 1.8) {
    vec2 direction = p-impact.xy;
    float distance = max(length(direction), .001);
    float ring = exp(-pow((distance-age*720.)/40., 2.)) * (1.-age/1.8);
    p += direction/distance * ring * (portrait ? 7. : 24.);
    heat = max(heat, ring*.85);
  }
  if (!portrait && buttonStrength > .001) {
    vec2 nearest = clamp(p, buttonBounds.xy, buttonBounds.zw);
    vec2 offset = nearest-p;
    float pull = exp(-length(offset)/80.) * buttonStrength;
    p += offset*pull*.8;
    heat = max(heat, pull*.9);
  }
  float assembled = clamp(entrance*1.7-random(seed*3.1)*.7, 0., 1.);
  assembled = 1.-pow(1.-assembled, 3.);
  vec2 scattered = origin + (vec2(random(seed*5.3),random(seed*7.7))-.5) * vec2(1700.,1200.) * (portrait ? 1. : .35);
  p = mix(scattered, p, assembled);
  float visibility = assembled;
  if (exitProgress > 0.) {
    float variation = random(seed*9.1);
    p += vec2(.45,-1.) * pow(exitProgress,1.3) * (150.+1100.*variation);
    p += vec2(sin(seed*80.+clock),cos(seed*60.+clock))*30.*exitProgress;
    visibility *= 1.-smoothstep(.15,.95,exitProgress*(.55+variation));
  }
  float flicker = .72+.28*sin(clock*(.5+2.6*random(seed*2.3))+seed*44.);
  float alpha, size;
  vec3 color;
  vec3 warm = mix(accentA, accentB, clamp(p.x/viewport.x,0.,1.));
  if (portrait) {
    size = portraitGap*(.3+.7*brightness);
    alpha = (.22+.78*pow(brightness,.85))*(.84+.16*flicker);
    float sweep = sin((origin.x*.6-origin.y)*.0042-clock*.8);
    alpha *= 1.+.35*smoothstep(.9,1.,sweep);
    color = mix(ink,warm,clamp(heat*.6,0.,1.));
  } else {
    size = backgroundGap*(.24+.12*random(seed*4.4))+heat*1.4;
    float spark = pow(max(0.,sin(clock*.31+seed*97.)),80.);
    alpha = .09+.09*flicker+.6*spark+heat*.8;
    float cycle = mod(clock,9.);
    alpha += .22*exp(-pow((length(origin-home)-cycle*260.)/28.,2.))*(1.-cycle/9.);
    color = mix(ink,warm,clamp(heat*1.4,0.,1.));
  }
  alpha = clamp(alpha*visibility,0.,1.);
  tint = vec4(color*alpha,alpha);
  gl_PointSize = max(1.,size*pixelRatio);
  gl_Position = vec4(p.x/viewport.x*2.-1.,1.-p.y/viewport.y*2.,0.,1.);
}`,qe=`#version 300 es
precision mediump float;
in vec4 tint;
out vec4 outputColor;
void main() { if(tint.a < .002) discard; outputColor=tint; }`,Ve=`#version 300 es
in vec2 corner;
void main() { gl_Position=vec4(corner,0.,1.); }`,$e=`#version 300 es
precision highp float;
uniform vec2 resolution, velocity;
uniform vec4 glass;
uniform float clock, pixelRatio, magnification;
uniform sampler2D photograph;
uniform vec3 accentA, accentB;
out vec4 outputColor;
vec3 photo(vec2 point) { return texture(photograph,clamp(point/resolution,0.,1.)).rgb; }
void main() {
  if(glass.w < .01) discard;
  vec2 pixel=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
  vec2 relative=pixel-glass.xy;
  float speed=length(velocity);
  vec2 axis=speed>.01 ? velocity/speed : vec2(1.,0.);
  float stretch=clamp(speed/pixelRatio*.0044,0.,.12);
  float along=dot(relative,axis)/(1.+stretch);
  float across=(relative.x*axis.y-relative.y*axis.x)/(1.-stretch*.55);
  vec2 curved=axis*along+vec2(axis.y,-axis.x)*across;
  float radius=glass.z*glass.w;
  float distance=length(curved)-radius;
  if(distance>0.) {
    float shifted=length(curved-vec2(0.,10.*pixelRatio*glass.w))-radius;
    float shadow=.5*exp(-max(shifted,0.)/(14.*pixelRatio))*smoothstep(0.,2.*pixelRatio,distance)*glass.w;
    outputColor=vec4(0.,0.,0.,shadow); return;
  }
  float edge=clamp(1.+distance/(radius*.45),0.,1.);
  vec2 normal=normalize(curved+vec2(.0001));
  vec2 sampleOffset=curved/magnification-normal*pow(edge,3.2)*radius*.2;
  float dispersion=.004+.016*edge*edge;
  vec3 color=vec3(photo(glass.xy+sampleOffset*(1.+dispersion)).r,
    photo(glass.xy+sampleOffset).g, photo(glass.xy+sampleOffset*(1.-dispersion)).b);
  color+=.025;
  color*=1.-.28*smoothstep(.55,1.,edge)*smoothstep(-.3,.9,curved.y/radius);
  color+=smoothstep(.62,1.,edge)*.16*(1.-smoothstep(-.9,.4,curved.y/radius));
  vec2 highlight=curved-vec2(-.42,-.5)*radius;
  color+=exp(-dot(highlight,highlight)/(.035*radius*radius))*.32;
  vec2 secondary=curved-vec2(.5,.52)*radius;
  color+=exp(-dot(secondary,secondary)/(.02*radius*radius))*.1;
  float angle=atan(curved.y,curved.x);
  float rim=1.-smoothstep(pixelRatio,2.6*pixelRatio,-distance);
  vec3 spectrum=mix(accentA,accentB,.5+.5*sin(angle+clock*.9));
  float rimWeight=.35+.65*smoothstep(-.2,1.,cos(angle-.8));
  color=mix(color,spectrum,rim*rimWeight*.95);
  color=mix(color,vec3(1.),rim*.55*smoothstep(.2,1.,cos(angle+2.3)));
  float coverage=(1.-smoothstep(-1.3*pixelRatio,0.,distance))*glass.w;
  coverage=clamp(coverage,0.,1.);
  outputColor=vec4(color*coverage,coverage);
}`,je=[1,106/255,26/255],Ke=[1,61/255,127/255],Pe=e=>e instanceof Element&&!!e.closest("a,button,nav,input,textarea,select,label,[role=button]");function Be(e,r){let l=e.clientWidth,i=e.clientHeight;const u=new ResizeObserver(()=>{const f=e.clientWidth,n=e.clientHeight;f===l&&n===i||(l=f,i=n,r())});return u.observe(e),u}function Ie(e,r,l,i,u){return i<0||u<0||i>=r||u>=l?!1:e.data[Math.floor(u*e.height/l)*e.width+Math.floor(i*e.width/r)]===1}function Ce(e,r,l){const i=e.createProgram();if(!i)throw new Error("Hero program unavailable");const u=[];try{for(const[n,a]of[[e.VERTEX_SHADER,r],[e.FRAGMENT_SHADER,l]]){const p=e.createShader(n);if(!p)throw new Error("Hero shader unavailable");if(u.push(p),e.shaderSource(p,a),e.compileShader(p),!e.getShaderParameter(p,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(p)??"Hero shader failed");e.attachShader(i,p)}if(e.linkProgram(i),!e.getProgramParameter(i,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(i)??"Hero link failed");const f={};for(let n=0;n<e.getProgramParameter(i,e.ACTIVE_UNIFORMS);n++){const a=e.getActiveUniform(i,n);a&&(f[a.name]=e.getUniformLocation(i,a.name))}return{program:i,uniforms:f}}catch(f){throw e.deleteProgram(i),f}finally{u.forEach(f=>e.deleteShader(f))}}function Je(){const r=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:!0});if(!r)return!1;const l=r.getExtension("WEBGL_debug_renderer_info"),i=String(r.getParameter(l?l.UNMASKED_RENDERER_WEBGL:r.RENDERER));return r.getExtension("WEBGL_lose_context")?.loseContext(),!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(i)}function Ue(e){const r=document.documentElement.classList.contains("dark"),l=r?[11/255,10/255,13/255]:[.965,.945,.9],i=r?[243/255,237/255,231/255]:[.12,.15,.18];return e.style.setProperty("--scene-background",`rgb(${l.map(u=>Math.round(u*255)).join(" ")})`),{background:l,ink:i,accentA:je,accentB:Ke}}function Ge(e,r,l,i,u){const f=Fe(l,i,r.naturalWidth,r.naturalHeight),n=document.createElement("canvas");n.width=Math.ceil(l),n.height=Math.ceil(i);const a=n.getContext("2d",{willReadFrequently:!0});if(!a)throw new Error("Hero sampling unavailable");a.filter="grayscale(1)",a.drawImage(r,f.x,f.y,f.width,f.height),a.filter="none";const p=a.getImageData(0,0,n.width,n.height).data,d=Math.ceil(n.width/4),g=Math.ceil(n.height/4),w={width:d,height:g,data:new Uint8Array(d*g)};for(let x=0;x<g;x++)for(let E=0;E<d;E++){const t=Math.min(n.width-1,Math.floor((E+.5)*n.width/d)),I=Math.min(n.height-1,Math.floor((x+.5)*n.height/g));w.data[x*d+E]=p[(I*n.width+t)*4+3]>64?1:0}const y=!document.documentElement.classList.contains("dark"),b=(x,E,t=!1)=>{const I=(G(Math.floor(E),0,n.height-1)*n.width+G(Math.floor(x),0,n.width-1))*4,V=p[I+3]/255,K=p[I]/255;return t?V:(y?1-K:K)*V},A=l<760,T=L.backgroundGap*(A?1.25:1),P=L.portraitGap*(A?1.35:1),O=Math.ceil(l/T)*Math.ceil(i/T)+Math.ceil(l/P)*Math.ceil(i/P),F=new Float32Array(O*5);let s=0,S=7;const H=()=>(S^=S<<13,S^=S>>>17,S^=S<<5,(S>>>0)/4294967296),X=(x,E,t,I)=>{F[s++]=x,F[s++]=E,F[s++]=t,F[s++]=H(),F[s++]=I};for(let x=T/2;x<i;x+=T)for(let E=T/2;E<l;E+=T)b(E,x,y)<=.07&&X(E,x,0,0);for(let x=P/2;x<i;x+=P)for(let E=P/2;E<l;E+=P){const t=b(E,x);t>.07&&X(E,x,t,1)}const j=Ue(e),R=document.createElement("canvas");R.width=Math.round(l*u),R.height=Math.round(i*u);const M=R.getContext("2d");if(!M)throw new Error("Hero texture unavailable");return M.fillStyle=`rgb(${j.background.map(x=>Math.round(x*255)).join(" ")})`,M.fillRect(0,0,R.width,R.height),M.filter="grayscale(1)",M.drawImage(r,f.x*u,f.y*u,f.width*u,f.height*u),M.filter="none",M.globalCompositeOperation="multiply",M.fillStyle="#f3ede7",M.fillRect(0,0,R.width,R.height),M.globalCompositeOperation="lighten",M.fillStyle=document.documentElement.classList.contains("dark")?"#0b0a0d":"#000",M.fillRect(0,0,R.width,R.height),M.globalCompositeOperation="source-over",{points:F.subarray(0,s),sharp:R,colors:j,bgGap:T,bustGap:P,mask:w}}function Qe(e,r,l){const i=e.clientWidth,u=e.clientHeight,f=Math.min(devicePixelRatio||1,1.5),n=Ge(e,l,i,u,f);r.width=Math.round(i*f),r.height=Math.round(u*f);const a=r.getContext("2d");if(!a)return;a.setTransform(f,0,0,f,0,0);const p=A=>`rgb(${A.map(T=>Math.round(T*255)).join(" ")})`;a.fillStyle=p(n.colors.background),a.fillRect(0,0,i,u),a.fillStyle=p(n.colors.ink);for(let A=0;A<n.points.length;A+=5){const T=n.points[A],P=n.points[A+1],O=n.points[A+2],F=n.points[A+3],s=n.points[A+4],S=s?n.bustGap*(.3+.7*O):n.bgGap*(.24+.12*F);a.globalAlpha=s?.22+.78*Math.pow(O,.85):.16,a.fillRect(T-S/2,P-S/2,S,S)}a.globalAlpha=1;const d=ae(i,u),g=Ie(n.mask,i,u,d.x,d.y)?i<760?L.mobileRadius:L.radius:i<760?L.mobileOutsideRadius:L.outsideRadius;a.save(),a.shadowColor="#0009",a.shadowBlur=18,a.shadowOffsetY=8,a.fillStyle=p(n.colors.background),a.beginPath(),a.arc(d.x,d.y,g,0,Math.PI*2),a.fill(),a.shadowColor="transparent",a.clip();const w=L.magnification;a.drawImage(n.sharp,d.x-d.x*w,d.y-d.y*w,i*w,u*w);const y=a.createRadialGradient(d.x-g*.42,d.y-g*.5,0,d.x-g*.42,d.y-g*.5,g*.6);y.addColorStop(0,"#ffffff66"),y.addColorStop(1,"#ffffff00"),a.fillStyle=y,a.fillRect(d.x-g,d.y-g,g*2,g*2),a.restore();const b=a.createLinearGradient(d.x-g,0,d.x+g,0);b.addColorStop(0,"#ff6a1a"),b.addColorStop(1,"#ff3d7f"),a.strokeStyle=b,a.lineWidth=1,a.beginPath(),a.arc(d.x,d.y,g,0,Math.PI*2),a.stroke()}function Ze(e,r,l,i,u,f){let n=!1,a=!1,p=0,d=0,g=!0,w=null,y=e.clientWidth,b=e.clientHeight,A=!1,T=!1,P=0,O=null,F=0;const s=Ne(y,b,performance.now());e.dataset.sceneImpacts="0";let S;const H=o=>{S!==o&&(S=o,f(o))},X=[],j=()=>{const o=Fe(e.clientWidth,e.clientHeight,i.naturalWidth,i.naturalHeight);for(const[v,h]of Object.entries(o))e.style.setProperty(`--scene-photo-${v}`,`${h}px`)};j();let R=null;if(!u)try{Je()&&(R=r.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance"}))}catch{}const M=()=>{j(),Qe(e,l,i),e.dataset.sceneMode="static",e.dataset.sceneRunning="false",e.dataset.heroPhase="ready",e.style.removeProperty("cursor"),H("static")};let x,E;if(R)try{x=Ce(R,Ye,qe),E=Ce(R,Ve,$e)}catch{x&&R.deleteProgram(x.program),R.getExtension("WEBGL_lose_context")?.loseContext(),R=null}if(!R||!x||!E){M();const o=Be(e,()=>{clearTimeout(d),d=window.setTimeout(()=>!n&&M(),180)});let v=document.documentElement.classList.contains("dark");const h=new MutationObserver(()=>{const m=document.documentElement.classList.contains("dark");!n&&m!==v&&(v=m,M())});return h.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),()=>{n=!0,clearTimeout(d),o.disconnect(),h.disconnect()}}const t=R,I=x,V=E,K=t.createBuffer(),se=t.createBuffer(),ne=t.createTexture(),ce=t.createTexture();let me=0,C=1,he=6.5,ge=2.4,ve={width:0,height:0,data:new Uint8Array(0)};const De=(o,v)=>Ie(ve,y,b,o,v);let N=Ue(e),U=160,z=100,$=new Float32Array(0),Q=new Float32Array(0),Z=new Float32Array(0),le=new Float32Array(0),J=new Uint8Array(0);t.bindBuffer(t.ARRAY_BUFFER,se),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const xe=o=>{t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)},ye=()=>{if(n)return;if(a){M();return}y=Math.max(1,e.clientWidth),b=Math.max(1,e.clientHeight),w=null,C=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(y*b))),r.width=Math.round(y*C),r.height=Math.round(b*C);const o=Ge(e,i,y,b,C);N=o.colors,ve=o.mask,me=o.points.length/5,he=o.bgGap,ge=o.bustGap,t.bindBuffer(t.ARRAY_BUFFER,K),t.bufferData(t.ARRAY_BUFFER,o.points,t.STATIC_DRAW),xe(ce),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o.sharp),U=160,z=Math.max(1,Math.round(U*b/y));const v=U*z;$=new Float32Array(v),Q=new Float32Array(v),Z=new Float32Array(v),le=new Float32Array(v),J=new Uint8Array(v*4),xe(ne),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,U,z,0,t.RGBA,t.UNSIGNED_BYTE,null),s.pointer=null,s.inside=!1,O=null,j()},Oe=o=>{const v=G(o/16.666666666666668,.1,3);for(let c=0;c<$.length;c++)$[c]*=Math.pow(.915,v),Q[c]*=Math.pow(.915,v),Z[c]*=Math.pow(.955,v);const h=s.pointer,m=y/U,_=b/z;if(h&&!h.overControl&&(h.dx||h.dy)){const c=Math.hypot(h.dx,h.dy),D=G(Math.floor((h.x-150)/m),0,U-1),B=G(Math.ceil((h.x+150)/m),0,U-1),k=G(Math.floor((h.y-150)/_),0,z-1),te=G(Math.ceil((h.y+150)/_),0,z-1);for(let q=k;q<=te;q++)for(let Y=D;Y<=B;Y++){const W=(Y+.5)*m-h.x,Le=(q+.5)*_-h.y,oe=Math.hypot(W,Le)+.01;if(oe>150)continue;const pe=Math.exp(-(oe*oe)/7200),ie=q*U+Y;$[ie]+=(h.dx*.55+W/oe*c*.45)*pe,Q[ie]+=(h.dy*.55+Le/oe*c*.45)*pe,Z[ie]=Math.min(1,Z[ie]+pe*Math.min(1,c/14)*.5)}h.dx=h.dy=0}for(const c of[$,Q]){for(let D=0;D<z;D++)for(let B=0;B<U;B++){const k=D*U+B;le[k]=c[k]*.6+((B?c[k-1]:c[k])+(B+1<U?c[k+1]:c[k])+(D?c[k-U]:c[k])+(D+1<z?c[k+U]:c[k]))*.1}c.set(le)}for(let c=0;c<$.length;c++)J[c*4]=G($[c]/84+.5)*255,J[c*4+1]=G(Q[c]/84+.5)*255,J[c*4+2]=G(Z[c])*255,J[c*4+3]=0;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,ne),t.texSubImage2D(t.TEXTURE_2D,0,0,0,U,z,t.RGBA,t.UNSIGNED_BYTE,J)},ee=(o,v,h,m,_)=>{const c=t.getAttribLocation(o.program,v);c<0||(t.enableVertexAttribArray(c),t.vertexAttribPointer(c,h,t.FLOAT,!1,m,_))},de=o=>{if(p=0,n||!g||document.hidden||t.isContextLost())return;if(!A){const B=document.documentElement;if(B.classList.contains("booting")&&!B.classList.contains("boot-exiting")){p=requestAnimationFrame(de);return}const k=T&&B.classList.contains("boot-exiting");A=!0,s.startedAt=k?o:o-L.entrance,P=o,k||(s.lens.scale=1),e.dataset.heroPhase="entering",k&&e.querySelectorAll(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link").forEach((te,q)=>{const Y=te.animate([{opacity:0,filter:"blur(5px)"},{opacity:1,filter:"blur(0px)"}],{duration:1100,delay:q*180,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});X.push(()=>Y.cancel())})}const v=Math.min(50,Math.max(1,o-P));P=o,w=e.getBoundingClientRect(),ze(s,y,b,o,v,-w.top/w.height,De),Oe(v),F+=((O?1:0)-F)*(1-Math.pow(.88,v/(1e3/60)));const h=(o-s.startedAt)/1e3;t.viewport(0,0,r.width,r.height),t.disable(t.SCISSOR_TEST),t.clearColor(N.background[0],N.background[1],N.background[2],1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(I.program),t.bindBuffer(t.ARRAY_BUFFER,K),ee(I,"origin",2,20,0),ee(I,"brightness",1,20,8),ee(I,"seed",1,20,12),ee(I,"layer",1,20,16);const m=I.uniforms,_=ae(y,b);t.uniform2f(m.viewport,y,b),t.uniform1f(m.pixelRatio,C),t.uniform1f(m.clock,h),t.uniform1f(m.entrance,s.intro),t.uniform1f(m.exitProgress,s.scroll),t.uniform1f(m.portraitGap,ge),t.uniform1f(m.backgroundGap,he),t.uniform3f(m.impact,s.shock.x,s.shock.y,s.shock.at),t.uniform3fv(m.ink,N.ink),t.uniform3fv(m.accentA,N.accentA),t.uniform3fv(m.accentB,N.accentB),t.uniform2f(m.home,_.x,_.y),t.uniform4fv(m.buttonBounds,O??[0,0,0,0]),t.uniform1f(m.buttonStrength,F),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,ne),t.uniform1i(m.flowMap,0),t.drawArrays(t.POINTS,0,me);const c=(y<760?L.mobileRadius:L.radius)*s.lens.radiusScale,D=s.lens.scale*(1-s.scroll);if(D>.005){const B=c*D*1.2+55,k=Math.max(0,Math.floor((s.lens.x-B)*C)),te=Math.min(r.width,Math.ceil((s.lens.x+B)*C)),q=Math.max(0,Math.floor((s.lens.y-B)*C)),Y=Math.min(r.height,Math.ceil((s.lens.y+B)*C));t.enable(t.SCISSOR_TEST),t.scissor(k,Math.max(0,r.height-Y),Math.max(0,te-k),Math.max(0,Y-q)),t.useProgram(V.program),t.bindBuffer(t.ARRAY_BUFFER,se),ee(V,"corner",2,0,0);const W=V.uniforms;t.uniform2f(W.resolution,r.width,r.height),t.uniform2f(W.velocity,s.lens.vx*C,s.lens.vy*C),t.uniform4f(W.glass,s.lens.x*C,s.lens.y*C,c*C,D),t.uniform1f(W.clock,h),t.uniform1f(W.pixelRatio,C),t.uniform1f(W.magnification,L.magnification),t.uniform3fv(W.accentA,N.accentA),t.uniform3fv(W.accentB,N.accentB),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,ce),t.uniform1i(W.photograph,1),t.drawArrays(t.TRIANGLES,0,3),t.disable(t.SCISSOR_TEST)}e.dataset.sceneMode=s.mode,e.dataset.heroPhase=s.intro<1?"entering":"ready",e.dataset.sceneIntro=s.intro.toFixed(3),e.dataset.sceneScroll=s.scroll.toFixed(3),e.dataset.sceneLens=D.toFixed(3),e.style.cursor=D>.4&&s.pointer&&!s.pointer.overControl&&!s.navigation?"none":"",H("webgl"),p=requestAnimationFrame(de)},ue=()=>{!p&&!n&&!a&&g&&!document.hidden&&(P=performance.now(),p=requestAnimationFrame(de))},be=o=>{w??=e.getBoundingClientRect(),We(s,o.clientX-w.left,o.clientY-w.top,performance.now(),Pe(o.target),o.pointerType)},fe=()=>{s.inside=!1,s.pointer=null},Ee=o=>{a||(o.stopPropagation(),w??=e.getBoundingClientRect(),He(s,o.clientX-w.left,o.clientY-w.top,performance.now(),o.pointerType,Pe(o.target))&&(e.dataset.sceneImpacts=String(s.shock.count)))};e.addEventListener("pointermove",be,{passive:!0}),e.addEventListener("pointerleave",fe),e.addEventListener("pointerdown",Ee),X.push(()=>{e.removeEventListener("pointermove",be),e.removeEventListener("pointerleave",fe),e.removeEventListener("pointerdown",Ee)});const re=document.querySelector("header"),we=()=>{s.navigation=!0},Re=()=>{s.navigation=!1};re?.addEventListener("pointerenter",we),re?.addEventListener("pointerleave",Re),X.push(()=>{re?.removeEventListener("pointerenter",we),re?.removeEventListener("pointerleave",Re)});for(const o of e.querySelectorAll(".hero-button")){const v=()=>{const _=o.getBoundingClientRect(),c=e.getBoundingClientRect();O=[_.left-c.left,_.top-c.top,_.right-c.left,_.bottom-c.top]},h=_=>{if(_.pointerType==="touch")return;const c=o.getBoundingClientRect();o.style.transform=`translate(${(_.clientX-c.left-c.width/2)*.22}px,${(_.clientY-c.top-c.height/2)*.3}px)`},m=()=>{o.style.removeProperty("transform"),O=null};o.addEventListener("pointerenter",v),o.addEventListener("pointermove",h),o.addEventListener("pointerleave",m),o.addEventListener("focus",m),X.push(()=>{m(),o.removeEventListener("pointerenter",v),o.removeEventListener("pointermove",h),o.removeEventListener("pointerleave",m),o.removeEventListener("focus",m)})}const Ae=new IntersectionObserver(([o])=>{g=o.isIntersecting,e.dataset.sceneRunning=String(!a&&g&&!document.hidden),g?ue():(cancelAnimationFrame(p),p=0,fe())});Ae.observe(e);const Te=()=>{e.dataset.sceneRunning=String(!a&&g&&!document.hidden),document.hidden?(cancelAnimationFrame(p),p=0):ue()};document.addEventListener("visibilitychange",Te);const Me=()=>{clearTimeout(d),d=window.setTimeout(()=>{n||ye()},180)},Xe=Be(e,Me);let ke=document.documentElement.classList.contains("dark");const Se=new MutationObserver(()=>{const o=document.documentElement.classList.contains("dark");o!==ke&&(ke=o,Me())});Se.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});const _e=o=>{o.preventDefault(),a=!0,cancelAnimationFrame(p),p=0,X.forEach(v=>v()),M()};return r.addEventListener("webglcontextlost",_e),ye(),T=document.documentElement.classList.contains("booting")&&!document.documentElement.classList.contains("boot-exiting"),T&&(t.clearColor(N.background[0],N.background[1],N.background[2],1),t.clear(t.COLOR_BUFFER_BIT),H("webgl")),ue(),()=>{n=!0,cancelAnimationFrame(p),clearTimeout(d),Ae.disconnect(),Xe.disconnect(),Se.disconnect(),document.removeEventListener("visibilitychange",Te),r.removeEventListener("webglcontextlost",_e),X.forEach(o=>o()),t.deleteBuffer(K),t.deleteBuffer(se),t.deleteTexture(ne),t.deleteTexture(ce),t.deleteProgram(I.program),t.deleteProgram(V.program),t.getExtension("WEBGL_lose_context")?.loseContext(),e.style.removeProperty("cursor")}}export{Ze as mountHeroPortrait};
