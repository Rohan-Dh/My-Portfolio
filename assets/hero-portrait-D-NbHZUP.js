const A={entrance:1900,idleDelay:2600,radius:90,mobileRadius:65,idleRadiusScale:.6,outsideRadius:25,mobileOutsideRadius:18,magnification:1.12,backgroundGap:6.5,portraitGap:2.4},G=(e,i=0,d=1)=>Math.min(d,Math.max(i,e)),ie=(e,i)=>e<760?{x:e*.52,y:i*.82}:{x:e*.675,y:i*.37};function Xe(e,i,d){const a=ie(e,i);return{startedAt:d,pointer:null,inside:!1,navigation:!1,mode:"idle",lens:{...a,vx:0,vy:0,scale:0,spring:0,radiusScale:A.idleRadiusScale},shock:{x:-1e4,y:-1e4,at:-100,count:0},intro:0,scroll:0}}function Ne(e,i,d,a,u,f){if(f==="touch")return;const n=e.pointer;e.pointer={x:i,y:d,dx:(n?.dx??0)+(n?i-n.x:0),dy:(n?.dy??0)+(n?d-n.y:0),movedAt:a,overControl:u},e.inside=!0}function We(e,i,d,a,u,f){return u==="touch"||f?!1:(e.shock={x:i,y:d,at:(a-e.startedAt)/1e3,count:e.shock.count+1},e.lens.spring+=.35,!0)}function He(e,i,d,a,u,f,n){const r=G(u/16.666666666666668,.05,3),p=Math.max(0,(a-e.startedAt)/1e3);e.intro=G((a-e.startedAt)/A.entrance),e.scroll=G(f);const l=e.pointer,g=!e.inside||!l||a-l.movedAt>A.idleDelay,R=ie(i,d);let y=R.x+110*Math.sin(p*.45),E=R.y+90*Math.sin(p*.71+.6),T=e.intro>.6?1:0;e.mode="idle",!g&&l&&(y=l.x,E=l.y,T=l.overControl?0:1,e.mode=l.overControl?"control":"pointer"),e.navigation&&(y=e.lens.x,E=e.lens.y,T=0,e.mode="navigation");const S=1-Math.pow(.76,r),F=e.lens.x,I=e.lens.y;e.lens.x+=(y-e.lens.x)*S,e.lens.y+=(E-e.lens.y)*S;const B=n&&!n(e.lens.x,e.lens.y)?i<760?A.mobileOutsideRadius/A.mobileRadius:A.outsideRadius/A.radius:e.mode==="idle"?A.idleRadiusScale:1;e.lens.radiusScale+=(B-e.lens.radiusScale)*S;const c=1-Math.pow(.7,r);e.lens.vx+=((e.lens.x-F)/r-e.lens.vx)*c,e.lens.vy+=((e.lens.y-I)/r-e.lens.vy)*c;const D=Math.ceil(r),k=r/D;for(let b=0;b<D;b++)e.lens.spring+=(T-e.lens.scale)*.16*k,e.lens.spring*=Math.pow(.7,k),e.lens.scale=G(e.lens.scale+e.lens.spring*k,0,1.4)}function Fe(e,i,d,a){const u=e<760,f=i*(u?1.35:1.8),n=f*d/a;return{x:e*(u?.64:.76)-n*.5,y:i*(u?.81:.35)-f*.208,width:n,height:f}}const ze=`#version 300 es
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
}`,Ye=`#version 300 es
precision mediump float;
in vec4 tint;
out vec4 outputColor;
void main() { if(tint.a < .002) discard; outputColor=tint; }`,qe=`#version 300 es
in vec2 corner;
void main() { gl_Position=vec4(corner,0.,1.); }`,Ve=`#version 300 es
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
}`,$e=[1,106/255,26/255],je=[1,61/255,127/255],Be=e=>e instanceof Element&&!!e.closest("a,button,nav,input,textarea,select,label,[role=button]");function Ie(e,i,d,a,u){return a<0||u<0||a>=i||u>=d?!1:e.data[Math.floor(u*e.height/d)*e.width+Math.floor(a*e.width/i)]===1}function Ce(e,i,d){const a=e.createProgram();if(!a)throw new Error("Hero program unavailable");const u=[];try{for(const[n,r]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,d]]){const p=e.createShader(n);if(!p)throw new Error("Hero shader unavailable");if(u.push(p),e.shaderSource(p,r),e.compileShader(p),!e.getShaderParameter(p,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(p)??"Hero shader failed");e.attachShader(a,p)}if(e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)??"Hero link failed");const f={};for(let n=0;n<e.getProgramParameter(a,e.ACTIVE_UNIFORMS);n++){const r=e.getActiveUniform(a,n);r&&(f[r.name]=e.getUniformLocation(a,r.name))}return{program:a,uniforms:f}}catch(f){throw e.deleteProgram(a),f}finally{u.forEach(f=>e.deleteShader(f))}}function Ke(){const i=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:!0});if(!i)return!1;const d=i.getExtension("WEBGL_debug_renderer_info"),a=String(i.getParameter(d?d.UNMASKED_RENDERER_WEBGL:i.RENDERER));return i.getExtension("WEBGL_lose_context")?.loseContext(),!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(a)}function Ue(e){const i=document.documentElement.classList.contains("dark"),d=i?[11/255,10/255,13/255]:[.965,.945,.9],a=i?[243/255,237/255,231/255]:[.12,.15,.18];return e.style.setProperty("--scene-background",`rgb(${d.map(u=>Math.round(u*255)).join(" ")})`),{background:d,ink:a,accentA:$e,accentB:je}}function Ge(e,i,d,a,u){const f=Fe(d,a,i.naturalWidth,i.naturalHeight),n=document.createElement("canvas");n.width=Math.ceil(d),n.height=Math.ceil(a);const r=n.getContext("2d",{willReadFrequently:!0});if(!r)throw new Error("Hero sampling unavailable");r.filter="grayscale(1)",r.drawImage(i,f.x,f.y,f.width,f.height),r.filter="none";const p=r.getImageData(0,0,n.width,n.height).data,l=Math.ceil(n.width/4),g=Math.ceil(n.height/4),R={width:l,height:g,data:new Uint8Array(l*g)};for(let w=0;w<g;w++)for(let x=0;x<l;x++){const L=Math.min(n.width-1,Math.floor((x+.5)*n.width/l)),W=Math.min(n.height-1,Math.floor((w+.5)*n.height/g));R.data[w*l+x]=p[(W*n.width+L)*4+3]>64?1:0}const y=!document.documentElement.classList.contains("dark"),E=(w,x)=>{const L=(G(Math.floor(x),0,n.height-1)*n.width+G(Math.floor(w),0,n.width-1))*4,W=p[L+3]/255,$=p[L]/255;return{alpha:W,tone:(y?1-$:$)*W}},T=d<760,S=A.backgroundGap*(T?1.25:1),F=A.portraitGap*(T?1.35:1),I=[];let B=7;const c=()=>(B^=B<<13,B^=B>>>17,B^=B<<5,(B>>>0)/4294967296);for(let w=S/2;w<a;w+=S)for(let x=S/2;x<d;x+=S){const L=E(x,w);(y?L.alpha:L.tone)<=.07&&I.push(x,w,0,c(),0)}for(let w=F/2;w<a;w+=F)for(let x=F/2;x<d;x+=F){const L=E(x,w).tone;L>.07&&I.push(x,w,L,c(),1)}const D=Ue(e),k=document.createElement("canvas");k.width=Math.round(d*u),k.height=Math.round(a*u);const b=k.getContext("2d");if(!b)throw new Error("Hero texture unavailable");return b.fillStyle=`rgb(${D.background.map(w=>Math.round(w*255)).join(" ")})`,b.fillRect(0,0,k.width,k.height),b.filter="grayscale(1)",b.drawImage(i,f.x*u,f.y*u,f.width*u,f.height*u),b.filter="none",b.globalCompositeOperation="multiply",b.fillStyle="#f3ede7",b.fillRect(0,0,k.width,k.height),b.globalCompositeOperation="lighten",b.fillStyle=document.documentElement.classList.contains("dark")?"#0b0a0d":"#000",b.fillRect(0,0,k.width,k.height),b.globalCompositeOperation="source-over",{points:new Float32Array(I),sharp:k,colors:D,bgGap:S,bustGap:F,mask:R}}function Je(e,i,d){const a=e.clientWidth,u=e.clientHeight,f=Math.min(devicePixelRatio||1,1.5),n=Ge(e,d,a,u,f);i.width=Math.round(a*f),i.height=Math.round(u*f);const r=i.getContext("2d");if(!r)return;r.setTransform(f,0,0,f,0,0);const p=T=>`rgb(${T.map(S=>Math.round(S*255)).join(" ")})`;r.fillStyle=p(n.colors.background),r.fillRect(0,0,a,u),r.fillStyle=p(n.colors.ink);for(let T=0;T<n.points.length;T+=5){const S=n.points[T],F=n.points[T+1],I=n.points[T+2],B=n.points[T+3],c=n.points[T+4],D=c?n.bustGap*(.3+.7*I):n.bgGap*(.24+.12*B);r.globalAlpha=c?.22+.78*Math.pow(I,.85):.16,r.fillRect(S-D/2,F-D/2,D,D)}r.globalAlpha=1;const l=ie(a,u),g=Ie(n.mask,a,u,l.x,l.y)?(a<760?A.mobileRadius:A.radius)*A.idleRadiusScale:a<760?A.mobileOutsideRadius:A.outsideRadius;r.save(),r.shadowColor="#0009",r.shadowBlur=18,r.shadowOffsetY=8,r.fillStyle=p(n.colors.background),r.beginPath(),r.arc(l.x,l.y,g,0,Math.PI*2),r.fill(),r.shadowColor="transparent",r.clip();const R=A.magnification;r.drawImage(n.sharp,l.x-l.x*R,l.y-l.y*R,a*R,u*R);const y=r.createRadialGradient(l.x-g*.42,l.y-g*.5,0,l.x-g*.42,l.y-g*.5,g*.6);y.addColorStop(0,"#ffffff66"),y.addColorStop(1,"#ffffff00"),r.fillStyle=y,r.fillRect(l.x-g,l.y-g,g*2,g*2),r.restore();const E=r.createLinearGradient(l.x-g,0,l.x+g,0);E.addColorStop(0,"#ff6a1a"),E.addColorStop(1,"#ff3d7f"),r.strokeStyle=E,r.lineWidth=1,r.beginPath(),r.arc(l.x,l.y,g,0,Math.PI*2),r.stroke()}function Qe(e,i,d,a,u,f){let n=!1,r=!1,p=0,l=0,g=!0,R=null,y=e.clientWidth,E=e.clientHeight,T=!1,S=!1,F=0,I=null,B=0;const c=Xe(y,E,performance.now());e.dataset.sceneImpacts="0";let D;const k=o=>{D!==o&&(D=o,f(o))},b=[],w=()=>{const o=Fe(e.clientWidth,e.clientHeight,a.naturalWidth,a.naturalHeight);for(const[v,h]of Object.entries(o))e.style.setProperty(`--scene-photo-${v}`,`${h}px`)};w();let x=null;if(!u)try{Ke()&&(x=i.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance"}))}catch{}const L=()=>{w(),Je(e,d,a),e.dataset.sceneMode="static",e.dataset.sceneRunning="false",e.dataset.heroPhase="ready",e.style.removeProperty("cursor"),k("static")};let W,$;if(x)try{W=Ce(x,ze,Ye),$=Ce(x,qe,Ve)}catch{W&&x.deleteProgram(W.program),x.getExtension("WEBGL_lose_context")?.loseContext(),x=null}if(!x||!W||!$){L();const o=new ResizeObserver(()=>{clearTimeout(l),l=window.setTimeout(()=>!n&&L(),180)});o.observe(e);let v=document.documentElement.classList.contains("dark");const h=new MutationObserver(()=>{const m=document.documentElement.classList.contains("dark");!n&&m!==v&&(v=m,L())});return h.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),()=>{n=!0,clearTimeout(l),o.disconnect(),h.disconnect()}}const t=x,q=W,te=$,ae=t.createBuffer(),se=t.createBuffer(),oe=t.createTexture(),ce=t.createTexture();let me=0,C=1,he=6.5,ge=2.4,ve={width:0,height:0,data:new Uint8Array(0)};const De=(o,v)=>Ie(ve,y,E,o,v);let X=Ue(e),U=160,H=100,V=new Float32Array(0),K=new Float32Array(0),J=new Float32Array(0),le=new Float32Array(0),j=new Uint8Array(0);t.bindBuffer(t.ARRAY_BUFFER,se),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const xe=o=>{t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)},ye=()=>{if(n)return;if(r){L();return}y=Math.max(1,e.clientWidth),E=Math.max(1,e.clientHeight),R=null,C=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(y*E))),i.width=Math.round(y*C),i.height=Math.round(E*C);const o=Ge(e,a,y,E,C);X=o.colors,ve=o.mask,me=o.points.length/5,he=o.bgGap,ge=o.bustGap,t.bindBuffer(t.ARRAY_BUFFER,ae),t.bufferData(t.ARRAY_BUFFER,o.points,t.STATIC_DRAW),xe(ce),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o.sharp),U=160,H=Math.max(1,Math.round(U*E/y));const v=U*H;V=new Float32Array(v),K=new Float32Array(v),J=new Float32Array(v),le=new Float32Array(v),j=new Uint8Array(v*4),xe(oe),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,U,H,0,t.RGBA,t.UNSIGNED_BYTE,null),c.pointer=null,c.inside=!1,I=null,w()},Oe=o=>{const v=G(o/16.666666666666668,.1,3);for(let s=0;s<V.length;s++)V[s]*=Math.pow(.915,v),K[s]*=Math.pow(.915,v),J[s]*=Math.pow(.955,v);const h=c.pointer,m=y/U,_=E/H;if(h&&!h.overControl&&(h.dx||h.dy)){const s=Math.hypot(h.dx,h.dy),O=G(Math.floor((h.x-150)/m),0,U-1),P=G(Math.ceil((h.x+150)/m),0,U-1),M=G(Math.floor((h.y-150)/_),0,H-1),Z=G(Math.ceil((h.y+150)/_),0,H-1);for(let Y=M;Y<=Z;Y++)for(let z=O;z<=P;z++){const N=(z+.5)*m-h.x,Pe=(Y+.5)*_-h.y,ee=Math.hypot(N,Pe)+.01;if(ee>150)continue;const pe=Math.exp(-(ee*ee)/7200),re=Y*U+z;V[re]+=(h.dx*.55+N/ee*s*.45)*pe,K[re]+=(h.dy*.55+Pe/ee*s*.45)*pe,J[re]=Math.min(1,J[re]+pe*Math.min(1,s/14)*.5)}h.dx=h.dy=0}for(const s of[V,K]){for(let O=0;O<H;O++)for(let P=0;P<U;P++){const M=O*U+P;le[M]=s[M]*.6+((P?s[M-1]:s[M])+(P+1<U?s[M+1]:s[M])+(O?s[M-U]:s[M])+(O+1<H?s[M+U]:s[M]))*.1}s.set(le)}for(let s=0;s<V.length;s++)j[s*4]=G(V[s]/84+.5)*255,j[s*4+1]=G(K[s]/84+.5)*255,j[s*4+2]=G(J[s])*255,j[s*4+3]=0;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,oe),t.texSubImage2D(t.TEXTURE_2D,0,0,0,U,H,t.RGBA,t.UNSIGNED_BYTE,j)},Q=(o,v,h,m,_)=>{const s=t.getAttribLocation(o.program,v);s<0||(t.enableVertexAttribArray(s),t.vertexAttribPointer(s,h,t.FLOAT,!1,m,_))},de=o=>{if(p=0,n||!g||document.hidden||t.isContextLost())return;if(!T){const P=document.documentElement;if(P.classList.contains("booting")&&!P.classList.contains("boot-exiting")){p=requestAnimationFrame(de);return}const M=S&&P.classList.contains("boot-exiting");T=!0,c.startedAt=M?o:o-A.entrance,F=o,M||(c.lens.scale=1),e.dataset.heroPhase="entering",M&&e.querySelectorAll(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link").forEach((Z,Y)=>{const z=Z.animate([{opacity:0,filter:"blur(5px)"},{opacity:1,filter:"blur(0px)"}],{duration:1100,delay:Y*180,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});b.push(()=>z.cancel())})}const v=Math.min(50,Math.max(1,o-F));F=o,R=e.getBoundingClientRect(),He(c,y,E,o,v,-R.top/R.height,De),Oe(v),B+=((I?1:0)-B)*(1-Math.pow(.88,v/(1e3/60)));const h=(o-c.startedAt)/1e3;t.viewport(0,0,i.width,i.height),t.disable(t.SCISSOR_TEST),t.clearColor(X.background[0],X.background[1],X.background[2],1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(q.program),t.bindBuffer(t.ARRAY_BUFFER,ae),Q(q,"origin",2,20,0),Q(q,"brightness",1,20,8),Q(q,"seed",1,20,12),Q(q,"layer",1,20,16);const m=q.uniforms,_=ie(y,E);t.uniform2f(m.viewport,y,E),t.uniform1f(m.pixelRatio,C),t.uniform1f(m.clock,h),t.uniform1f(m.entrance,c.intro),t.uniform1f(m.exitProgress,c.scroll),t.uniform1f(m.portraitGap,ge),t.uniform1f(m.backgroundGap,he),t.uniform3f(m.impact,c.shock.x,c.shock.y,c.shock.at),t.uniform3fv(m.ink,X.ink),t.uniform3fv(m.accentA,X.accentA),t.uniform3fv(m.accentB,X.accentB),t.uniform2f(m.home,_.x,_.y),t.uniform4fv(m.buttonBounds,I??[0,0,0,0]),t.uniform1f(m.buttonStrength,B),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,oe),t.uniform1i(m.flowMap,0),t.drawArrays(t.POINTS,0,me);const s=(y<760?A.mobileRadius:A.radius)*c.lens.radiusScale,O=c.lens.scale*(1-c.scroll);if(O>.005){const P=s*O*1.2+55,M=Math.max(0,Math.floor((c.lens.x-P)*C)),Z=Math.min(i.width,Math.ceil((c.lens.x+P)*C)),Y=Math.max(0,Math.floor((c.lens.y-P)*C)),z=Math.min(i.height,Math.ceil((c.lens.y+P)*C));t.enable(t.SCISSOR_TEST),t.scissor(M,Math.max(0,i.height-z),Math.max(0,Z-M),Math.max(0,z-Y)),t.useProgram(te.program),t.bindBuffer(t.ARRAY_BUFFER,se),Q(te,"corner",2,0,0);const N=te.uniforms;t.uniform2f(N.resolution,i.width,i.height),t.uniform2f(N.velocity,c.lens.vx*C,c.lens.vy*C),t.uniform4f(N.glass,c.lens.x*C,c.lens.y*C,s*C,O),t.uniform1f(N.clock,h),t.uniform1f(N.pixelRatio,C),t.uniform1f(N.magnification,A.magnification),t.uniform3fv(N.accentA,X.accentA),t.uniform3fv(N.accentB,X.accentB),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,ce),t.uniform1i(N.photograph,1),t.drawArrays(t.TRIANGLES,0,3),t.disable(t.SCISSOR_TEST)}e.dataset.sceneMode=c.mode,e.dataset.heroPhase=c.intro<1?"entering":"ready",e.dataset.sceneIntro=c.intro.toFixed(3),e.dataset.sceneScroll=c.scroll.toFixed(3),e.dataset.sceneLens=O.toFixed(3),e.style.cursor=O>.4&&c.pointer&&!c.pointer.overControl&&!c.navigation?"none":"",k("webgl"),p=requestAnimationFrame(de)},ue=()=>{!p&&!n&&!r&&g&&!document.hidden&&(F=performance.now(),p=requestAnimationFrame(de))},be=o=>{R??=e.getBoundingClientRect(),Ne(c,o.clientX-R.left,o.clientY-R.top,performance.now(),Be(o.target),o.pointerType)},fe=()=>{c.inside=!1,c.pointer=null},Ee=o=>{r||(o.stopPropagation(),R??=e.getBoundingClientRect(),We(c,o.clientX-R.left,o.clientY-R.top,performance.now(),o.pointerType,Be(o.target))&&(e.dataset.sceneImpacts=String(c.shock.count)))};e.addEventListener("pointermove",be,{passive:!0}),e.addEventListener("pointerleave",fe),e.addEventListener("pointerdown",Ee),b.push(()=>{e.removeEventListener("pointermove",be),e.removeEventListener("pointerleave",fe),e.removeEventListener("pointerdown",Ee)});const ne=document.querySelector("header"),we=()=>{c.navigation=!0},Re=()=>{c.navigation=!1};ne?.addEventListener("pointerenter",we),ne?.addEventListener("pointerleave",Re),b.push(()=>{ne?.removeEventListener("pointerenter",we),ne?.removeEventListener("pointerleave",Re)});for(const o of e.querySelectorAll(".hero-button")){const v=()=>{const _=o.getBoundingClientRect(),s=e.getBoundingClientRect();I=[_.left-s.left,_.top-s.top,_.right-s.left,_.bottom-s.top]},h=_=>{if(_.pointerType==="touch")return;const s=o.getBoundingClientRect();o.style.transform=`translate(${(_.clientX-s.left-s.width/2)*.22}px,${(_.clientY-s.top-s.height/2)*.3}px)`},m=()=>{o.style.removeProperty("transform"),I=null};o.addEventListener("pointerenter",v),o.addEventListener("pointermove",h),o.addEventListener("pointerleave",m),o.addEventListener("focus",m),b.push(()=>{m(),o.removeEventListener("pointerenter",v),o.removeEventListener("pointermove",h),o.removeEventListener("pointerleave",m),o.removeEventListener("focus",m)})}const Ae=new IntersectionObserver(([o])=>{g=o.isIntersecting,e.dataset.sceneRunning=String(!r&&g&&!document.hidden),g?ue():(cancelAnimationFrame(p),p=0,fe())});Ae.observe(e);const Te=()=>{e.dataset.sceneRunning=String(!r&&g&&!document.hidden),document.hidden?(cancelAnimationFrame(p),p=0):ue()};document.addEventListener("visibilitychange",Te);const Me=()=>{clearTimeout(l),l=window.setTimeout(()=>{n||ye()},180)},ke=new ResizeObserver(Me);ke.observe(e);let Se=document.documentElement.classList.contains("dark");const _e=new MutationObserver(()=>{const o=document.documentElement.classList.contains("dark");o!==Se&&(Se=o,Me())});_e.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});const Le=o=>{o.preventDefault(),r=!0,cancelAnimationFrame(p),p=0,b.forEach(v=>v()),L()};return i.addEventListener("webglcontextlost",Le),ye(),S=document.documentElement.classList.contains("booting")&&!document.documentElement.classList.contains("boot-exiting"),S&&(t.clearColor(X.background[0],X.background[1],X.background[2],1),t.clear(t.COLOR_BUFFER_BIT),k("webgl")),ue(),()=>{n=!0,cancelAnimationFrame(p),clearTimeout(l),Ae.disconnect(),ke.disconnect(),_e.disconnect(),document.removeEventListener("visibilitychange",Te),i.removeEventListener("webglcontextlost",Le),b.forEach(o=>o()),t.deleteBuffer(ae),t.deleteBuffer(se),t.deleteTexture(oe),t.deleteTexture(ce),t.deleteProgram(q.program),t.deleteProgram(te.program),t.getExtension("WEBGL_lose_context")?.loseContext(),e.style.removeProperty("cursor")}}export{Qe as mountHeroPortrait};
