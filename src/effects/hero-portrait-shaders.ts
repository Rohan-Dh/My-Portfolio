// Independently written point-cloud and refractive-glass shaders. No reference source is bundled.
export const pointVertex = `#version 300 es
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
}`;

export const pointFragment = `#version 300 es
precision mediump float;
in vec4 tint;
out vec4 outputColor;
void main() { if(tint.a < .002) discard; outputColor=tint; }`;

export const glassVertex = `#version 300 es
in vec2 corner;
void main() { gl_Position=vec4(corner,0.,1.); }`;

export const glassFragment = `#version 300 es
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
}`;
