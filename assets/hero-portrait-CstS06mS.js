const P={entrance:1900,idleDelay:2600,radius:125,mobileRadius:90,idleRadiusScale:.6,outsideRadiusScale:.2,magnification:1.12,backgroundGap:6.5,portraitGap:2.4},I=(e,i=0,d=1)=>Math.min(d,Math.max(i,e)),ie=(e,i)=>e<760?{x:e*.52,y:i*.82}:{x:e*.675,y:i*.37};function Xe(e,i,d){const a=ie(e,i);return{startedAt:d,pointer:null,inside:!1,navigation:!1,mode:"idle",lens:{...a,vx:0,vy:0,scale:0,spring:0,radiusScale:P.idleRadiusScale},shock:{x:-1e4,y:-1e4,at:-100,count:0},intro:0,scroll:0}}function Ne(e,i,d,a,u,f){if(f==="touch")return;const n=e.pointer;e.pointer={x:i,y:d,dx:(n?.dx??0)+(n?i-n.x:0),dy:(n?.dy??0)+(n?d-n.y:0),movedAt:a,overControl:u},e.inside=!0}function We(e,i,d,a,u,f){return u==="touch"||f?!1:(e.shock={x:i,y:d,at:(a-e.startedAt)/1e3,count:e.shock.count+1},e.lens.spring+=.35,!0)}function He(e,i,d,a,u,f,n){const r=I(u/16.666666666666668,.05,3),p=Math.max(0,(a-e.startedAt)/1e3);e.intro=I((a-e.startedAt)/P.entrance),e.scroll=I(f);const l=e.pointer,B=!e.inside||!l||a-l.movedAt>P.idleDelay,m=ie(i,d);let y=m.x+110*Math.sin(p*.45),R=m.y+90*Math.sin(p*.71+.6),U=e.intro>.6?1:0;e.mode="idle",!B&&l&&(y=l.x,R=l.y,U=l.overControl?0:1,e.mode=l.overControl?"control":"pointer"),e.navigation&&(y=e.lens.x,R=e.lens.y,U=0,e.mode="navigation");const b=1-Math.pow(.76,r),S=e.lens.x,G=e.lens.y;e.lens.x+=(y-e.lens.x)*b,e.lens.y+=(R-e.lens.y)*b;const k=n&&!n(e.lens.x,e.lens.y)?P.outsideRadiusScale:e.mode==="idle"?P.idleRadiusScale:1;e.lens.radiusScale+=(k-e.lens.radiusScale)*b;const c=1-Math.pow(.7,r);e.lens.vx+=((e.lens.x-S)/r-e.lens.vx)*c,e.lens.vy+=((e.lens.y-G)/r-e.lens.vy)*c;const N=Math.ceil(r),E=r/N;for(let w=0;w<N;w++)e.lens.spring+=(U-e.lens.scale)*.16*E,e.lens.spring*=Math.pow(.7,E),e.lens.scale=I(e.lens.scale+e.lens.spring*E,0,1.4)}function Fe(e,i,d,a){const u=e<760,f=i*(u?1.35:1.8),n=f*d/a;return{x:e*(u?.64:.76)-n*.5,y:i*(u?.81:.35)-f*.208,width:n,height:f}}const ze=`#version 300 es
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
}`,$e=[1,106/255,26/255],je=[1,61/255,127/255],Be=e=>e instanceof Element&&!!e.closest("a,button,nav,input,textarea,select,label,[role=button]");function Ie(e,i,d,a,u){return a<0||u<0||a>=i||u>=d?!1:e.data[Math.floor(u*e.height/d)*e.width+Math.floor(a*e.width/i)]===1}function Ce(e,i,d){const a=e.createProgram();if(!a)throw new Error("Hero program unavailable");const u=[];try{for(const[n,r]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,d]]){const p=e.createShader(n);if(!p)throw new Error("Hero shader unavailable");if(u.push(p),e.shaderSource(p,r),e.compileShader(p),!e.getShaderParameter(p,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(p)??"Hero shader failed");e.attachShader(a,p)}if(e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(a)??"Hero link failed");const f={};for(let n=0;n<e.getProgramParameter(a,e.ACTIVE_UNIFORMS);n++){const r=e.getActiveUniform(a,n);r&&(f[r.name]=e.getUniformLocation(a,r.name))}return{program:a,uniforms:f}}catch(f){throw e.deleteProgram(a),f}finally{u.forEach(f=>e.deleteShader(f))}}function Ke(){const i=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:!0});if(!i)return!1;const d=i.getExtension("WEBGL_debug_renderer_info"),a=String(i.getParameter(d?d.UNMASKED_RENDERER_WEBGL:i.RENDERER));return i.getExtension("WEBGL_lose_context")?.loseContext(),!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(a)}function Ue(e){const i=document.documentElement.classList.contains("dark"),d=i?[11/255,10/255,13/255]:[.965,.945,.9],a=i?[243/255,237/255,231/255]:[.12,.15,.18];return e.style.setProperty("--scene-background",`rgb(${d.map(u=>Math.round(u*255)).join(" ")})`),{background:d,ink:a,accentA:$e,accentB:je}}function Ge(e,i,d,a,u){const f=Fe(d,a,i.naturalWidth,i.naturalHeight),n=document.createElement("canvas");n.width=Math.ceil(d),n.height=Math.ceil(a);const r=n.getContext("2d",{willReadFrequently:!0});if(!r)throw new Error("Hero sampling unavailable");r.filter="grayscale(1)",r.drawImage(i,f.x,f.y,f.width,f.height),r.filter="none";const p=r.getImageData(0,0,n.width,n.height).data,l=Math.ceil(n.width/4),B=Math.ceil(n.height/4),m={width:l,height:B,data:new Uint8Array(l*B)};for(let A=0;A<B;A++)for(let x=0;x<l;x++){const _=Math.min(n.width-1,Math.floor((x+.5)*n.width/l)),W=Math.min(n.height-1,Math.floor((A+.5)*n.height/B));m.data[A*l+x]=p[(W*n.width+_)*4+3]>64?1:0}const y=!document.documentElement.classList.contains("dark"),R=(A,x)=>{const _=(I(Math.floor(x),0,n.height-1)*n.width+I(Math.floor(A),0,n.width-1))*4,W=p[_+3]/255,$=p[_]/255;return{alpha:W,tone:(y?1-$:$)*W}},U=d<760,b=P.backgroundGap*(U?1.25:1),S=P.portraitGap*(U?1.35:1),G=[];let k=7;const c=()=>(k^=k<<13,k^=k>>>17,k^=k<<5,(k>>>0)/4294967296);for(let A=b/2;A<a;A+=b)for(let x=b/2;x<d;x+=b){const _=R(x,A);(y?_.alpha:_.tone)<=.07&&G.push(x,A,0,c(),0)}for(let A=S/2;A<a;A+=S)for(let x=S/2;x<d;x+=S){const _=R(x,A).tone;_>.07&&G.push(x,A,_,c(),1)}const N=Ue(e),E=document.createElement("canvas");E.width=Math.round(d*u),E.height=Math.round(a*u);const w=E.getContext("2d");if(!w)throw new Error("Hero texture unavailable");return w.fillStyle=`rgb(${N.background.map(A=>Math.round(A*255)).join(" ")})`,w.fillRect(0,0,E.width,E.height),w.filter="grayscale(1)",w.drawImage(i,f.x*u,f.y*u,f.width*u,f.height*u),w.filter="none",w.globalCompositeOperation="multiply",w.fillStyle="#f3ede7",w.fillRect(0,0,E.width,E.height),w.globalCompositeOperation="lighten",w.fillStyle=document.documentElement.classList.contains("dark")?"#0b0a0d":"#000",w.fillRect(0,0,E.width,E.height),w.globalCompositeOperation="source-over",{points:new Float32Array(G),sharp:E,colors:N,bgGap:b,bustGap:S,mask:m}}function Je(e,i,d){const a=e.clientWidth,u=e.clientHeight,f=Math.min(devicePixelRatio||1,1.5),n=Ge(e,d,a,u,f);i.width=Math.round(a*f),i.height=Math.round(u*f);const r=i.getContext("2d");if(!r)return;r.setTransform(f,0,0,f,0,0);const p=b=>`rgb(${b.map(S=>Math.round(S*255)).join(" ")})`;r.fillStyle=p(n.colors.background),r.fillRect(0,0,a,u),r.fillStyle=p(n.colors.ink);for(let b=0;b<n.points.length;b+=5){const S=n.points[b],G=n.points[b+1],k=n.points[b+2],c=n.points[b+3],N=n.points[b+4],E=N?n.bustGap*(.3+.7*k):n.bgGap*(.24+.12*c);r.globalAlpha=N?.22+.78*Math.pow(k,.85):.16,r.fillRect(S-E/2,G-E/2,E,E)}r.globalAlpha=1;const l=ie(a,u),B=Ie(n.mask,a,u,l.x,l.y)?P.idleRadiusScale:P.outsideRadiusScale,m=(a<760?P.mobileRadius:P.radius)*B;r.save(),r.shadowColor="#0009",r.shadowBlur=18,r.shadowOffsetY=8,r.fillStyle=p(n.colors.background),r.beginPath(),r.arc(l.x,l.y,m,0,Math.PI*2),r.fill(),r.shadowColor="transparent",r.clip();const y=P.magnification;r.drawImage(n.sharp,l.x-l.x*y,l.y-l.y*y,a*y,u*y);const R=r.createRadialGradient(l.x-m*.42,l.y-m*.5,0,l.x-m*.42,l.y-m*.5,m*.6);R.addColorStop(0,"#ffffff66"),R.addColorStop(1,"#ffffff00"),r.fillStyle=R,r.fillRect(l.x-m,l.y-m,m*2,m*2),r.restore();const U=r.createLinearGradient(l.x-m,0,l.x+m,0);U.addColorStop(0,"#ff6a1a"),U.addColorStop(1,"#ff3d7f"),r.strokeStyle=U,r.lineWidth=1,r.beginPath(),r.arc(l.x,l.y,m,0,Math.PI*2),r.stroke()}function Qe(e,i,d,a,u,f){let n=!1,r=!1,p=0,l=0,B=!0,m=null,y=e.clientWidth,R=e.clientHeight,U=!1,b=!1,S=0,G=null,k=0;const c=Xe(y,R,performance.now());e.dataset.sceneImpacts="0";let N;const E=o=>{N!==o&&(N=o,f(o))},w=[],A=()=>{const o=Fe(e.clientWidth,e.clientHeight,a.naturalWidth,a.naturalHeight);for(const[v,g]of Object.entries(o))e.style.setProperty(`--scene-photo-${v}`,`${g}px`)};A();let x=null;if(!u)try{Ke()&&(x=i.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance"}))}catch{}const _=()=>{A(),Je(e,d,a),e.dataset.sceneMode="static",e.dataset.sceneRunning="false",e.dataset.heroPhase="ready",e.style.removeProperty("cursor"),E("static")};let W,$;if(x)try{W=Ce(x,ze,Ye),$=Ce(x,qe,Ve)}catch{W&&x.deleteProgram(W.program),x.getExtension("WEBGL_lose_context")?.loseContext(),x=null}if(!x||!W||!$){_();const o=new ResizeObserver(()=>{clearTimeout(l),l=window.setTimeout(()=>!n&&_(),180)});o.observe(e);let v=document.documentElement.classList.contains("dark");const g=new MutationObserver(()=>{const h=document.documentElement.classList.contains("dark");!n&&h!==v&&(v=h,_())});return g.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),()=>{n=!0,clearTimeout(l),o.disconnect(),g.disconnect()}}const t=x,q=W,te=$,ae=t.createBuffer(),se=t.createBuffer(),oe=t.createTexture(),ce=t.createTexture();let me=0,C=1,he=6.5,ge=2.4,ve={width:0,height:0,data:new Uint8Array(0)};const De=(o,v)=>Ie(ve,y,R,o,v);let O=Ue(e),F=160,H=100,V=new Float32Array(0),K=new Float32Array(0),J=new Float32Array(0),le=new Float32Array(0),j=new Uint8Array(0);t.bindBuffer(t.ARRAY_BUFFER,se),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const xe=o=>{t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)},ye=()=>{if(n)return;if(r){_();return}y=Math.max(1,e.clientWidth),R=Math.max(1,e.clientHeight),m=null,C=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(y*R))),i.width=Math.round(y*C),i.height=Math.round(R*C);const o=Ge(e,a,y,R,C);O=o.colors,ve=o.mask,me=o.points.length/5,he=o.bgGap,ge=o.bustGap,t.bindBuffer(t.ARRAY_BUFFER,ae),t.bufferData(t.ARRAY_BUFFER,o.points,t.STATIC_DRAW),xe(ce),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o.sharp),F=160,H=Math.max(1,Math.round(F*R/y));const v=F*H;V=new Float32Array(v),K=new Float32Array(v),J=new Float32Array(v),le=new Float32Array(v),j=new Uint8Array(v*4),xe(oe),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,F,H,0,t.RGBA,t.UNSIGNED_BYTE,null),c.pointer=null,c.inside=!1,G=null,A()},Oe=o=>{const v=I(o/16.666666666666668,.1,3);for(let s=0;s<V.length;s++)V[s]*=Math.pow(.915,v),K[s]*=Math.pow(.915,v),J[s]*=Math.pow(.955,v);const g=c.pointer,h=y/F,M=R/H;if(g&&!g.overControl&&(g.dx||g.dy)){const s=Math.hypot(g.dx,g.dy),D=I(Math.floor((g.x-150)/h),0,F-1),L=I(Math.ceil((g.x+150)/h),0,F-1),T=I(Math.floor((g.y-150)/M),0,H-1),Z=I(Math.ceil((g.y+150)/M),0,H-1);for(let Y=T;Y<=Z;Y++)for(let z=D;z<=L;z++){const X=(z+.5)*h-g.x,Pe=(Y+.5)*M-g.y,ee=Math.hypot(X,Pe)+.01;if(ee>150)continue;const pe=Math.exp(-(ee*ee)/7200),re=Y*F+z;V[re]+=(g.dx*.55+X/ee*s*.45)*pe,K[re]+=(g.dy*.55+Pe/ee*s*.45)*pe,J[re]=Math.min(1,J[re]+pe*Math.min(1,s/14)*.5)}g.dx=g.dy=0}for(const s of[V,K]){for(let D=0;D<H;D++)for(let L=0;L<F;L++){const T=D*F+L;le[T]=s[T]*.6+((L?s[T-1]:s[T])+(L+1<F?s[T+1]:s[T])+(D?s[T-F]:s[T])+(D+1<H?s[T+F]:s[T]))*.1}s.set(le)}for(let s=0;s<V.length;s++)j[s*4]=I(V[s]/84+.5)*255,j[s*4+1]=I(K[s]/84+.5)*255,j[s*4+2]=I(J[s])*255,j[s*4+3]=0;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,oe),t.texSubImage2D(t.TEXTURE_2D,0,0,0,F,H,t.RGBA,t.UNSIGNED_BYTE,j)},Q=(o,v,g,h,M)=>{const s=t.getAttribLocation(o.program,v);s<0||(t.enableVertexAttribArray(s),t.vertexAttribPointer(s,g,t.FLOAT,!1,h,M))},de=o=>{if(p=0,n||!B||document.hidden||t.isContextLost())return;if(!U){const L=document.documentElement;if(L.classList.contains("booting")&&!L.classList.contains("boot-exiting")){p=requestAnimationFrame(de);return}const T=b&&L.classList.contains("boot-exiting");U=!0,c.startedAt=T?o:o-P.entrance,S=o,T||(c.lens.scale=1),e.dataset.heroPhase="entering",T&&e.querySelectorAll(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link").forEach((Z,Y)=>{const z=Z.animate([{opacity:0,filter:"blur(5px)"},{opacity:1,filter:"blur(0px)"}],{duration:1100,delay:Y*180,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});w.push(()=>z.cancel())})}const v=Math.min(50,Math.max(1,o-S));S=o,m=e.getBoundingClientRect(),He(c,y,R,o,v,-m.top/m.height,De),Oe(v),k+=((G?1:0)-k)*(1-Math.pow(.88,v/(1e3/60)));const g=(o-c.startedAt)/1e3;t.viewport(0,0,i.width,i.height),t.disable(t.SCISSOR_TEST),t.clearColor(O.background[0],O.background[1],O.background[2],1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(q.program),t.bindBuffer(t.ARRAY_BUFFER,ae),Q(q,"origin",2,20,0),Q(q,"brightness",1,20,8),Q(q,"seed",1,20,12),Q(q,"layer",1,20,16);const h=q.uniforms,M=ie(y,R);t.uniform2f(h.viewport,y,R),t.uniform1f(h.pixelRatio,C),t.uniform1f(h.clock,g),t.uniform1f(h.entrance,c.intro),t.uniform1f(h.exitProgress,c.scroll),t.uniform1f(h.portraitGap,ge),t.uniform1f(h.backgroundGap,he),t.uniform3f(h.impact,c.shock.x,c.shock.y,c.shock.at),t.uniform3fv(h.ink,O.ink),t.uniform3fv(h.accentA,O.accentA),t.uniform3fv(h.accentB,O.accentB),t.uniform2f(h.home,M.x,M.y),t.uniform4fv(h.buttonBounds,G??[0,0,0,0]),t.uniform1f(h.buttonStrength,k),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,oe),t.uniform1i(h.flowMap,0),t.drawArrays(t.POINTS,0,me);const s=(y<760?P.mobileRadius:P.radius)*c.lens.radiusScale,D=c.lens.scale*(1-c.scroll);if(D>.005){const L=s*D*1.2+55,T=Math.max(0,Math.floor((c.lens.x-L)*C)),Z=Math.min(i.width,Math.ceil((c.lens.x+L)*C)),Y=Math.max(0,Math.floor((c.lens.y-L)*C)),z=Math.min(i.height,Math.ceil((c.lens.y+L)*C));t.enable(t.SCISSOR_TEST),t.scissor(T,Math.max(0,i.height-z),Math.max(0,Z-T),Math.max(0,z-Y)),t.useProgram(te.program),t.bindBuffer(t.ARRAY_BUFFER,se),Q(te,"corner",2,0,0);const X=te.uniforms;t.uniform2f(X.resolution,i.width,i.height),t.uniform2f(X.velocity,c.lens.vx*C,c.lens.vy*C),t.uniform4f(X.glass,c.lens.x*C,c.lens.y*C,s*C,D),t.uniform1f(X.clock,g),t.uniform1f(X.pixelRatio,C),t.uniform1f(X.magnification,P.magnification),t.uniform3fv(X.accentA,O.accentA),t.uniform3fv(X.accentB,O.accentB),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,ce),t.uniform1i(X.photograph,1),t.drawArrays(t.TRIANGLES,0,3),t.disable(t.SCISSOR_TEST)}e.dataset.sceneMode=c.mode,e.dataset.heroPhase=c.intro<1?"entering":"ready",e.dataset.sceneIntro=c.intro.toFixed(3),e.dataset.sceneScroll=c.scroll.toFixed(3),e.dataset.sceneLens=D.toFixed(3),e.style.cursor=D>.4&&c.pointer&&!c.pointer.overControl&&!c.navigation?"none":"",E("webgl"),p=requestAnimationFrame(de)},ue=()=>{!p&&!n&&!r&&B&&!document.hidden&&(S=performance.now(),p=requestAnimationFrame(de))},be=o=>{m??=e.getBoundingClientRect(),Ne(c,o.clientX-m.left,o.clientY-m.top,performance.now(),Be(o.target),o.pointerType)},fe=()=>{c.inside=!1,c.pointer=null},Ee=o=>{r||(o.stopPropagation(),m??=e.getBoundingClientRect(),We(c,o.clientX-m.left,o.clientY-m.top,performance.now(),o.pointerType,Be(o.target))&&(e.dataset.sceneImpacts=String(c.shock.count)))};e.addEventListener("pointermove",be,{passive:!0}),e.addEventListener("pointerleave",fe),e.addEventListener("pointerdown",Ee),w.push(()=>{e.removeEventListener("pointermove",be),e.removeEventListener("pointerleave",fe),e.removeEventListener("pointerdown",Ee)});const ne=document.querySelector("header"),we=()=>{c.navigation=!0},Re=()=>{c.navigation=!1};ne?.addEventListener("pointerenter",we),ne?.addEventListener("pointerleave",Re),w.push(()=>{ne?.removeEventListener("pointerenter",we),ne?.removeEventListener("pointerleave",Re)});for(const o of e.querySelectorAll(".hero-button")){const v=()=>{const M=o.getBoundingClientRect(),s=e.getBoundingClientRect();G=[M.left-s.left,M.top-s.top,M.right-s.left,M.bottom-s.top]},g=M=>{if(M.pointerType==="touch")return;const s=o.getBoundingClientRect();o.style.transform=`translate(${(M.clientX-s.left-s.width/2)*.22}px,${(M.clientY-s.top-s.height/2)*.3}px)`},h=()=>{o.style.removeProperty("transform"),G=null};o.addEventListener("pointerenter",v),o.addEventListener("pointermove",g),o.addEventListener("pointerleave",h),o.addEventListener("focus",h),w.push(()=>{h(),o.removeEventListener("pointerenter",v),o.removeEventListener("pointermove",g),o.removeEventListener("pointerleave",h),o.removeEventListener("focus",h)})}const Ae=new IntersectionObserver(([o])=>{B=o.isIntersecting,e.dataset.sceneRunning=String(!r&&B&&!document.hidden),B?ue():(cancelAnimationFrame(p),p=0,fe())});Ae.observe(e);const Te=()=>{e.dataset.sceneRunning=String(!r&&B&&!document.hidden),document.hidden?(cancelAnimationFrame(p),p=0):ue()};document.addEventListener("visibilitychange",Te);const Me=()=>{clearTimeout(l),l=window.setTimeout(()=>{n||ye()},180)},Se=new ResizeObserver(Me);Se.observe(e);let ke=document.documentElement.classList.contains("dark");const _e=new MutationObserver(()=>{const o=document.documentElement.classList.contains("dark");o!==ke&&(ke=o,Me())});_e.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});const Le=o=>{o.preventDefault(),r=!0,cancelAnimationFrame(p),p=0,w.forEach(v=>v()),_()};return i.addEventListener("webglcontextlost",Le),ye(),b=document.documentElement.classList.contains("booting")&&!document.documentElement.classList.contains("boot-exiting"),b&&(t.clearColor(O.background[0],O.background[1],O.background[2],1),t.clear(t.COLOR_BUFFER_BIT),E("webgl")),ue(),()=>{n=!0,cancelAnimationFrame(p),clearTimeout(l),Ae.disconnect(),Se.disconnect(),_e.disconnect(),document.removeEventListener("visibilitychange",Te),i.removeEventListener("webglcontextlost",Le),w.forEach(o=>o()),t.deleteBuffer(ae),t.deleteBuffer(se),t.deleteTexture(oe),t.deleteTexture(ce),t.deleteProgram(q.program),t.deleteProgram(te.program),t.getExtension("WEBGL_lose_context")?.loseContext(),e.style.removeProperty("cursor")}}export{Qe as mountHeroPortrait};
