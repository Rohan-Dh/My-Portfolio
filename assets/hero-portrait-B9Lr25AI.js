const F={entrance:1900,idleDelay:2600,radius:150,mobileRadius:105,idleRadiusScale:.7,magnification:1.12,backgroundGap:6.5,portraitGap:2.4},C=(e,a=0,u=1)=>Math.min(u,Math.max(a,e)),re=(e,a)=>e<760?{x:e*.52,y:a*.82}:{x:e*.675,y:a*.37};function Ue(e,a,u){const c=re(e,a);return{startedAt:u,pointer:null,inside:!1,navigation:!1,mode:"idle",lens:{...c,vx:0,vy:0,scale:0,spring:0,radiusScale:F.idleRadiusScale},shock:{x:-1e4,y:-1e4,at:-100,count:0},intro:0,scroll:0}}function De(e,a,u,c,p,d){if(d==="touch")return;const r=e.pointer;e.pointer={x:a,y:u,dx:(r?.dx??0)+(r?a-r.x:0),dy:(r?.dy??0)+(r?u-r.y:0),movedAt:c,overControl:p},e.inside=!0}function Oe(e,a,u,c,p,d){return p==="touch"||d?!1:(e.shock={x:a,y:u,at:(c-e.startedAt)/1e3,count:e.shock.count+1},e.lens.spring+=.35,!0)}function Xe(e,a,u,c,p,d){const r=C(p/16.666666666666668,.05,3),i=Math.max(0,(c-e.startedAt)/1e3);e.intro=C((c-e.startedAt)/F.entrance),e.scroll=C(d);const l=e.pointer,h=!e.inside||!l||c-l.movedAt>F.idleDelay,g=re(a,u);let E=g.x+110*Math.sin(i*.45),v=g.y+90*Math.sin(i*.71+.6),y=e.intro>.6?1:0;e.mode="idle",!h&&l&&(E=l.x,v=l.y,y=l.overControl?0:1,e.mode=l.overControl?"control":"pointer"),e.navigation&&(E=e.lens.x,v=e.lens.y,y=0,e.mode="navigation");const w=1-Math.pow(.76,r);e.lens.radiusScale+=((e.mode==="idle"?F.idleRadiusScale:1)-e.lens.radiusScale)*w;const A=e.lens.x,O=e.lens.y;e.lens.x+=(E-e.lens.x)*w,e.lens.y+=(v-e.lens.y)*w;const P=1-Math.pow(.7,r);e.lens.vx+=((e.lens.x-A)/r-e.lens.vx)*P,e.lens.vy+=((e.lens.y-O)/r-e.lens.vy)*P;const R=Math.ceil(r),n=r/R;for(let b=0;b<R;b++)e.lens.spring+=(y-e.lens.scale)*.16*n,e.lens.spring*=Math.pow(.7,n),e.lens.scale=C(e.lens.scale+e.lens.spring*n,0,1.4)}function Ce(e,a,u,c){const p=e<760,d=a*(p?1.35:1.8),r=d*u/c;return{x:e*(p?.64:.76)-r*.5,y:a*(p?.81:.35)-d*.208,width:r,height:d}}const Ne=`#version 300 es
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
}`,We=`#version 300 es
precision mediump float;
in vec4 tint;
out vec4 outputColor;
void main() { if(tint.a < .002) discard; outputColor=tint; }`,He=`#version 300 es
in vec2 corner;
void main() { gl_Position=vec4(corner,0.,1.); }`,ze=`#version 300 es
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
}`,Ye=[1,106/255,26/255],qe=[1,61/255,127/255],Pe=e=>e instanceof Element&&!!e.closest("a,button,nav,input,textarea,select,label,[role=button]");function Be(e,a,u){const c=e.createProgram();if(!c)throw new Error("Hero program unavailable");const p=[];try{for(const[r,i]of[[e.VERTEX_SHADER,a],[e.FRAGMENT_SHADER,u]]){const l=e.createShader(r);if(!l)throw new Error("Hero shader unavailable");if(p.push(l),e.shaderSource(l,i),e.compileShader(l),!e.getShaderParameter(l,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(l)??"Hero shader failed");e.attachShader(c,l)}if(e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(c)??"Hero link failed");const d={};for(let r=0;r<e.getProgramParameter(c,e.ACTIVE_UNIFORMS);r++){const i=e.getActiveUniform(c,r);i&&(d[i.name]=e.getUniformLocation(c,i.name))}return{program:c,uniforms:d}}catch(d){throw e.deleteProgram(c),d}finally{p.forEach(d=>e.deleteShader(d))}}function Ve(){const a=document.createElement("canvas").getContext("webgl2",{failIfMajorPerformanceCaveat:!0});if(!a)return!1;const u=a.getExtension("WEBGL_debug_renderer_info"),c=String(a.getParameter(u?u.UNMASKED_RENDERER_WEBGL:a.RENDERER));return a.getExtension("WEBGL_lose_context")?.loseContext(),!/swiftshader|llvmpipe|softpipe|software|basic render/i.test(c)}function Fe(e){const a=document.documentElement.classList.contains("dark"),u=a?[11/255,10/255,13/255]:[.965,.945,.9],c=a?[243/255,237/255,231/255]:[.12,.15,.18];return e.style.setProperty("--scene-background",`rgb(${u.map(p=>Math.round(p*255)).join(" ")})`),{background:u,ink:c,accentA:Ye,accentB:qe}}function Ie(e,a,u,c,p){const d=Ce(u,c,a.naturalWidth,a.naturalHeight),r=document.createElement("canvas");r.width=Math.ceil(u),r.height=Math.ceil(c);const i=r.getContext("2d",{willReadFrequently:!0});if(!i)throw new Error("Hero sampling unavailable");i.filter="grayscale(1)",i.drawImage(a,d.x,d.y,d.width,d.height),i.filter="none";const l=i.getImageData(0,0,r.width,r.height).data,h=!document.documentElement.classList.contains("dark"),g=(b,M)=>{const _=(C(Math.floor(M),0,r.height-1)*r.width+C(Math.floor(b),0,r.width-1))*4,Y=l[_+3]/255,G=l[_]/255;return{alpha:Y,tone:(h?1-G:G)*Y}},E=u<760,v=F.backgroundGap*(E?1.25:1),y=F.portraitGap*(E?1.35:1),w=[];let A=7;const O=()=>(A^=A<<13,A^=A>>>17,A^=A<<5,(A>>>0)/4294967296);for(let b=v/2;b<c;b+=v)for(let M=v/2;M<u;M+=v){const _=g(M,b);(h?_.alpha:_.tone)<=.07&&w.push(M,b,0,O(),0)}for(let b=y/2;b<c;b+=y)for(let M=y/2;M<u;M+=y){const _=g(M,b).tone;_>.07&&w.push(M,b,_,O(),1)}const P=Fe(e),R=document.createElement("canvas");R.width=Math.round(u*p),R.height=Math.round(c*p);const n=R.getContext("2d");if(!n)throw new Error("Hero texture unavailable");return n.fillStyle=`rgb(${P.background.map(b=>Math.round(b*255)).join(" ")})`,n.fillRect(0,0,R.width,R.height),n.filter="grayscale(1)",n.drawImage(a,d.x*p,d.y*p,d.width*p,d.height*p),n.filter="none",n.globalCompositeOperation="multiply",n.fillStyle="#f3ede7",n.fillRect(0,0,R.width,R.height),n.globalCompositeOperation="lighten",n.fillStyle=document.documentElement.classList.contains("dark")?"#0b0a0d":"#000",n.fillRect(0,0,R.width,R.height),n.globalCompositeOperation="source-over",{points:new Float32Array(w),sharp:R,colors:P,bgGap:v,bustGap:y}}function $e(e,a,u){const c=e.clientWidth,p=e.clientHeight,d=Math.min(devicePixelRatio||1,1.5),r=Ie(e,u,c,p,d);a.width=Math.round(c*d),a.height=Math.round(p*d);const i=a.getContext("2d");if(!i)return;i.setTransform(d,0,0,d,0,0);const l=w=>`rgb(${w.map(A=>Math.round(A*255)).join(" ")})`;i.fillStyle=l(r.colors.background),i.fillRect(0,0,c,p),i.fillStyle=l(r.colors.ink);for(let w=0;w<r.points.length;w+=5){const A=r.points[w],O=r.points[w+1],P=r.points[w+2],R=r.points[w+3],n=r.points[w+4],b=n?r.bustGap*(.3+.7*P):r.bgGap*(.24+.12*R);i.globalAlpha=n?.22+.78*Math.pow(P,.85):.16,i.fillRect(A-b/2,O-b/2,b,b)}i.globalAlpha=1;const h=re(c,p),g=(c<760?F.mobileRadius:F.radius)*F.idleRadiusScale;i.save(),i.shadowColor="#0009",i.shadowBlur=18,i.shadowOffsetY=8,i.fillStyle=l(r.colors.background),i.beginPath(),i.arc(h.x,h.y,g,0,Math.PI*2),i.fill(),i.shadowColor="transparent",i.clip();const E=F.magnification;i.drawImage(r.sharp,h.x-h.x*E,h.y-h.y*E,c*E,p*E);const v=i.createRadialGradient(h.x-g*.42,h.y-g*.5,0,h.x-g*.42,h.y-g*.5,g*.6);v.addColorStop(0,"#ffffff66"),v.addColorStop(1,"#ffffff00"),i.fillStyle=v,i.fillRect(h.x-g,h.y-g,g*2,g*2),i.restore();const y=i.createLinearGradient(h.x-g,0,h.x+g,0);y.addColorStop(0,"#ff6a1a"),y.addColorStop(1,"#ff3d7f"),i.strokeStyle=y,i.lineWidth=1,i.beginPath(),i.arc(h.x,h.y,g,0,Math.PI*2),i.stroke()}function je(e,a,u,c,p,d){let r=!1,i=!1,l=0,h=0,g=!0,E=null,v=e.clientWidth,y=e.clientHeight,w=!1,A=!1,O=0,P=null,R=0;const n=Ue(v,y,performance.now());e.dataset.sceneImpacts="0";let b;const M=o=>{b!==o&&(b=o,d(o))},_=[],Y=()=>{const o=Ce(e.clientWidth,e.clientHeight,c.naturalWidth,c.naturalHeight);for(const[x,m]of Object.entries(o))e.style.setProperty(`--scene-photo-${x}`,`${m}px`)};Y();let G=null;if(!p)try{Ve()&&(G=a.getContext("webgl2",{alpha:!1,antialias:!1,premultipliedAlpha:!0,powerPreference:"high-performance"}))}catch{}const V=()=>{Y(),$e(e,u,c),e.dataset.sceneMode="static",e.dataset.sceneRunning="false",e.dataset.heroPhase="ready",e.style.removeProperty("cursor"),M("static")};let $,ie;if(G)try{$=Be(G,Ne,We),ie=Be(G,He,ze)}catch{$&&G.deleteProgram($.program),G.getExtension("WEBGL_lose_context")?.loseContext(),G=null}if(!G||!$||!ie){V();const o=new ResizeObserver(()=>{clearTimeout(h),h=window.setTimeout(()=>!r&&V(),180)});o.observe(e);let x=document.documentElement.classList.contains("dark");const m=new MutationObserver(()=>{const f=document.documentElement.classList.contains("dark");!r&&f!==x&&(x=f,V())});return m.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),()=>{r=!0,clearTimeout(h),o.disconnect(),m.disconnect()}}const t=G,H=$,ee=ie,ae=t.createBuffer(),se=t.createBuffer(),te=t.createTexture(),ce=t.createTexture();let me=0,L=1,he=6.5,ge=2.4,U=Fe(e),B=160,X=100,z=new Float32Array(0),j=new Float32Array(0),K=new Float32Array(0),le=new Float32Array(0),q=new Uint8Array(0);t.bindBuffer(t.ARRAY_BUFFER,se),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);const ve=o=>{t.bindTexture(t.TEXTURE_2D,o),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE)},xe=()=>{if(r)return;if(i){V();return}v=Math.max(1,e.clientWidth),y=Math.max(1,e.clientHeight),E=null,L=Math.min(devicePixelRatio||1,2,Math.sqrt(4e6/(v*y))),a.width=Math.round(v*L),a.height=Math.round(y*L);const o=Ie(e,c,v,y,L);U=o.colors,me=o.points.length/5,he=o.bgGap,ge=o.bustGap,t.bindBuffer(t.ARRAY_BUFFER,ae),t.bufferData(t.ARRAY_BUFFER,o.points,t.STATIC_DRAW),ve(ce),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,o.sharp),B=160,X=Math.max(1,Math.round(B*y/v));const x=B*X;z=new Float32Array(x),j=new Float32Array(x),K=new Float32Array(x),le=new Float32Array(x),q=new Uint8Array(x*4),ve(te),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,B,X,0,t.RGBA,t.UNSIGNED_BYTE,null),n.pointer=null,n.inside=!1,P=null,Y()},Ge=o=>{const x=C(o/16.666666666666668,.1,3);for(let s=0;s<z.length;s++)z[s]*=Math.pow(.915,x),j[s]*=Math.pow(.915,x),K[s]*=Math.pow(.955,x);const m=n.pointer,f=v/B,S=y/X;if(m&&!m.overControl&&(m.dx||m.dy)){const s=Math.hypot(m.dx,m.dy),I=C(Math.floor((m.x-150)/f),0,B-1),k=C(Math.ceil((m.x+150)/f),0,B-1),T=C(Math.floor((m.y-150)/S),0,X-1),Q=C(Math.ceil((m.y+150)/S),0,X-1);for(let W=T;W<=Q;W++)for(let N=I;N<=k;N++){const D=(N+.5)*f-m.x,Le=(W+.5)*S-m.y,Z=Math.hypot(D,Le)+.01;if(Z>150)continue;const pe=Math.exp(-(Z*Z)/7200),ne=W*B+N;z[ne]+=(m.dx*.55+D/Z*s*.45)*pe,j[ne]+=(m.dy*.55+Le/Z*s*.45)*pe,K[ne]=Math.min(1,K[ne]+pe*Math.min(1,s/14)*.5)}m.dx=m.dy=0}for(const s of[z,j]){for(let I=0;I<X;I++)for(let k=0;k<B;k++){const T=I*B+k;le[T]=s[T]*.6+((k?s[T-1]:s[T])+(k+1<B?s[T+1]:s[T])+(I?s[T-B]:s[T])+(I+1<X?s[T+B]:s[T]))*.1}s.set(le)}for(let s=0;s<z.length;s++)q[s*4]=C(z[s]/84+.5)*255,q[s*4+1]=C(j[s]/84+.5)*255,q[s*4+2]=C(K[s])*255,q[s*4+3]=0;t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,te),t.texSubImage2D(t.TEXTURE_2D,0,0,0,B,X,t.RGBA,t.UNSIGNED_BYTE,q)},J=(o,x,m,f,S)=>{const s=t.getAttribLocation(o.program,x);s<0||(t.enableVertexAttribArray(s),t.vertexAttribPointer(s,m,t.FLOAT,!1,f,S))},de=o=>{if(l=0,r||!g||document.hidden||t.isContextLost())return;if(!w){const k=document.documentElement;if(k.classList.contains("booting")&&!k.classList.contains("boot-exiting")){l=requestAnimationFrame(de);return}const T=A&&k.classList.contains("boot-exiting");w=!0,n.startedAt=T?o:o-F.entrance,O=o,T||(n.lens.scale=1),e.dataset.heroPhase="entering",T&&e.querySelectorAll(".hero-kicker,.hero-first-name,.hero-last-name,.hero-role,.hero-pitch,.hero-details,.hero-actions,.hero-work-link").forEach((Q,W)=>{const N=Q.animate([{opacity:0,filter:"blur(5px)"},{opacity:1,filter:"blur(0px)"}],{duration:1100,delay:W*180,easing:"cubic-bezier(.2,.8,.2,1)",fill:"backwards"});_.push(()=>N.cancel())})}const x=Math.min(50,Math.max(1,o-O));O=o,E=e.getBoundingClientRect(),Xe(n,v,y,o,x,-E.top/E.height),Ge(x),R+=((P?1:0)-R)*(1-Math.pow(.88,x/(1e3/60)));const m=(o-n.startedAt)/1e3;t.viewport(0,0,a.width,a.height),t.disable(t.SCISSOR_TEST),t.clearColor(U.background[0],U.background[1],U.background[2],1),t.clear(t.COLOR_BUFFER_BIT),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(H.program),t.bindBuffer(t.ARRAY_BUFFER,ae),J(H,"origin",2,20,0),J(H,"brightness",1,20,8),J(H,"seed",1,20,12),J(H,"layer",1,20,16);const f=H.uniforms,S=re(v,y);t.uniform2f(f.viewport,v,y),t.uniform1f(f.pixelRatio,L),t.uniform1f(f.clock,m),t.uniform1f(f.entrance,n.intro),t.uniform1f(f.exitProgress,n.scroll),t.uniform1f(f.portraitGap,ge),t.uniform1f(f.backgroundGap,he),t.uniform3f(f.impact,n.shock.x,n.shock.y,n.shock.at),t.uniform3fv(f.ink,U.ink),t.uniform3fv(f.accentA,U.accentA),t.uniform3fv(f.accentB,U.accentB),t.uniform2f(f.home,S.x,S.y),t.uniform4fv(f.buttonBounds,P??[0,0,0,0]),t.uniform1f(f.buttonStrength,R),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,te),t.uniform1i(f.flowMap,0),t.drawArrays(t.POINTS,0,me);const s=(v<760?F.mobileRadius:F.radius)*n.lens.radiusScale,I=n.lens.scale*(1-n.scroll);if(I>.005){const k=s*I*1.2+55,T=Math.max(0,Math.floor((n.lens.x-k)*L)),Q=Math.min(a.width,Math.ceil((n.lens.x+k)*L)),W=Math.max(0,Math.floor((n.lens.y-k)*L)),N=Math.min(a.height,Math.ceil((n.lens.y+k)*L));t.enable(t.SCISSOR_TEST),t.scissor(T,Math.max(0,a.height-N),Math.max(0,Q-T),Math.max(0,N-W)),t.useProgram(ee.program),t.bindBuffer(t.ARRAY_BUFFER,se),J(ee,"corner",2,0,0);const D=ee.uniforms;t.uniform2f(D.resolution,a.width,a.height),t.uniform2f(D.velocity,n.lens.vx*L,n.lens.vy*L),t.uniform4f(D.glass,n.lens.x*L,n.lens.y*L,s*L,I),t.uniform1f(D.clock,m),t.uniform1f(D.pixelRatio,L),t.uniform1f(D.magnification,F.magnification),t.uniform3fv(D.accentA,U.accentA),t.uniform3fv(D.accentB,U.accentB),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,ce),t.uniform1i(D.photograph,1),t.drawArrays(t.TRIANGLES,0,3),t.disable(t.SCISSOR_TEST)}e.dataset.sceneMode=n.mode,e.dataset.heroPhase=n.intro<1?"entering":"ready",e.dataset.sceneIntro=n.intro.toFixed(3),e.dataset.sceneScroll=n.scroll.toFixed(3),e.dataset.sceneLens=I.toFixed(3),e.style.cursor=I>.4&&n.pointer&&!n.pointer.overControl&&!n.navigation?"none":"",M("webgl"),l=requestAnimationFrame(de)},ue=()=>{!l&&!r&&!i&&g&&!document.hidden&&(O=performance.now(),l=requestAnimationFrame(de))},ye=o=>{E??=e.getBoundingClientRect(),De(n,o.clientX-E.left,o.clientY-E.top,performance.now(),Pe(o.target),o.pointerType)},fe=()=>{n.inside=!1,n.pointer=null},be=o=>{i||(o.stopPropagation(),E??=e.getBoundingClientRect(),Oe(n,o.clientX-E.left,o.clientY-E.top,performance.now(),o.pointerType,Pe(o.target))&&(e.dataset.sceneImpacts=String(n.shock.count)))};e.addEventListener("pointermove",ye,{passive:!0}),e.addEventListener("pointerleave",fe),e.addEventListener("pointerdown",be),_.push(()=>{e.removeEventListener("pointermove",ye),e.removeEventListener("pointerleave",fe),e.removeEventListener("pointerdown",be)});const oe=document.querySelector("header"),Ee=()=>{n.navigation=!0},we=()=>{n.navigation=!1};oe?.addEventListener("pointerenter",Ee),oe?.addEventListener("pointerleave",we),_.push(()=>{oe?.removeEventListener("pointerenter",Ee),oe?.removeEventListener("pointerleave",we)});for(const o of e.querySelectorAll(".hero-button")){const x=()=>{const S=o.getBoundingClientRect(),s=e.getBoundingClientRect();P=[S.left-s.left,S.top-s.top,S.right-s.left,S.bottom-s.top]},m=S=>{if(S.pointerType==="touch")return;const s=o.getBoundingClientRect();o.style.transform=`translate(${(S.clientX-s.left-s.width/2)*.22}px,${(S.clientY-s.top-s.height/2)*.3}px)`},f=()=>{o.style.removeProperty("transform"),P=null};o.addEventListener("pointerenter",x),o.addEventListener("pointermove",m),o.addEventListener("pointerleave",f),o.addEventListener("focus",f),_.push(()=>{f(),o.removeEventListener("pointerenter",x),o.removeEventListener("pointermove",m),o.removeEventListener("pointerleave",f),o.removeEventListener("focus",f)})}const Re=new IntersectionObserver(([o])=>{g=o.isIntersecting,e.dataset.sceneRunning=String(!i&&g&&!document.hidden),g?ue():(cancelAnimationFrame(l),l=0,fe())});Re.observe(e);const Te=()=>{e.dataset.sceneRunning=String(!i&&g&&!document.hidden),document.hidden?(cancelAnimationFrame(l),l=0):ue()};document.addEventListener("visibilitychange",Te);const Ae=()=>{clearTimeout(h),h=window.setTimeout(()=>{r||xe()},180)},Se=new ResizeObserver(Ae);Se.observe(e);let ke=document.documentElement.classList.contains("dark");const Me=new MutationObserver(()=>{const o=document.documentElement.classList.contains("dark");o!==ke&&(ke=o,Ae())});Me.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});const _e=o=>{o.preventDefault(),i=!0,cancelAnimationFrame(l),l=0,_.forEach(x=>x()),V()};return a.addEventListener("webglcontextlost",_e),xe(),A=document.documentElement.classList.contains("booting")&&!document.documentElement.classList.contains("boot-exiting"),A&&(t.clearColor(U.background[0],U.background[1],U.background[2],1),t.clear(t.COLOR_BUFFER_BIT),M("webgl")),ue(),()=>{r=!0,cancelAnimationFrame(l),clearTimeout(h),Re.disconnect(),Se.disconnect(),Me.disconnect(),document.removeEventListener("visibilitychange",Te),a.removeEventListener("webglcontextlost",_e),_.forEach(o=>o()),t.deleteBuffer(ae),t.deleteBuffer(se),t.deleteTexture(te),t.deleteTexture(ce),t.deleteProgram(H.program),t.deleteProgram(ee.program),t.getExtension("WEBGL_lose_context")?.loseContext(),e.style.removeProperty("cursor")}}export{je as mountHeroPortrait};
