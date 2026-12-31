// Screen-space lens model. The upper and lower images of the far disk wrap
// around the shadow. The nearer disk passes in front of it.
export const vertexShader = `
varying vec2 uv0;
void main(){
  uv0=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`
export const fragmentShader = `
precision highp float;
varying vec2 uv0;
uniform vec2 size;
uniform vec4 layout0;
#ifdef FOUNDRY
uniform vec3 target;
#endif
uniform float time, gain, phase;
uniform vec3 tint,hot;
uniform sampler2D grain,deck;
float sat(float x){return clamp(x,0.,1.);}
float noise2(vec2 p){return texture2D(grain,p).r;}
float cloud(vec2 p){
 return noise2(p)*.55+noise2(p*2.1)*.27+noise2(p*4.4)*.13+noise2(p*8.9)*.05;
}
float seed(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float stars(vec2 pos,float cell){
 vec2 p=pos/cell, id=floor(p);
 float n=seed(id);
 vec2 offset=vec2(seed(id+9.4),seed(id+72.3))*.82+.09;
 float dist=length(fract(p)-offset)*cell;
 float rad=.38+pow(n,24.)*.75;
 return (exp(-dist*dist/(rad*rad))+.11*exp(-dist/(2.*rad)))*pow(n,4.)*(.85+.15*sin(n*346.+time));
}
vec3 fire(float v){
 return tint*v+hot*v*v*.53+vec3(.94,.92,1.)*v*v*v*.11;
}
float plasma(float radial,float theta){
 // Differential rotation and radial shear, sampled from a tileable turbulence field.
 float drift=time*.022/(.45+radial*.33);
 vec2 u=vec2(theta*.26-drift+radial*.042,radial*.49);
 float warp=noise2(u*vec2(3.,1.))-.5;
 u.y+=warp*.051;
 float n=cloud(u*vec2(2.,1.8));
 float f=noise2(u*vec2(2.,6.)+vec2(.032*time,0.));
 return pow(max(.08,n*.83+f*.3+warp*.12),2.)*2.92+.12;
}
vec3 hole(vec2 q){
 float r=length(q);
 vec2 p=mat2(.982,-.189,.189,.982)*q;
 float x=p.x,y=p.y,ar=abs(r-1.);
 vec2 lensed=q*(1.-.89/(r*r+.22));
 float dust=cloud(lensed*.047+vec2(.2,.35));
 float sp=stars(lensed*200.,17.)+stars(lensed*200.,37.)*1.25;
 vec3 bg=vec3(.008,.011,.024)+vec3(.041,.05,.089)*dust*dust+
   pow(dust,4.)*tint*.41+sp*mix(vec3(1.,.83,.73),vec3(.74,.85,1.),dust);
 bg+=tint*(.16*exp(-ar*1.6)+.13*exp(-abs(y)*1.4))*dust;
 vec3 c=bg*smoothstep(.996,1.,r);
 // Secondary image, distorted into a narrow arc near the photon ring.
 float back=abs(length(vec2(x,y*(y>0.?.89:1.)))-1.);
 float t=atan(y,abs(x)+.0001)*sign(x);
 float w=plasma(.55+back*5.,t);
 float arc=exp(-back*14.)*(y>0.?1.36:.60)+.22*exp(-ar*4.);
 c+=fire(arc*w*.74)*smoothstep(.997,1.002,r);
 float rim=exp(-ar*175.)+.48*exp(-ar*40.)+.24*exp(-ar*10.);
 c+=fire(rim*(1.14-.28*x))*smoothstep(.955,.997,r);
 // Near side. Each transverse slice maps to a different orbital radius.
 float line=y+.122+.023*x*x;
 float radius=length(vec2(x,(line-.125)/.19));
 float front=smoothstep(.75,1.65,radius)*(1.-smoothstep(-.09,.21,y));
 float theta=atan(x,.55-y)+x*.14;
 float doppler=1.-.26*tanh(x*.9);
 float width=.058+.032*abs(x);
 float h=abs(line)/(width+.001);
 float swirls=cloud(vec2(x*.08-time*.02,line*.83));
 float gas=plasma(1.2+abs(x)*.52-line*2.23+swirls*.115,theta);
 gas*=.45+.81*swirls;
 float lane=exp(-h*1.25)*1.12+exp(-h*.31)*.34;
 float streak=gas*lane*doppler;
 streak*=.34+.66*sat(2.6-abs(x)*.62);
 float diskZone=exp(-h*.48);
 c*=1.-.86*diskZone;
 c+=fire(streak*(.84+.2*gain))*.89;
 c+=tint*gas*(.22*exp(-h*.29)+front*.10*exp(-radius*.14));
 c+=fire(1.08*exp(-h*6.)*(.45+gas*.58));
 if(phase==1.){
  float column=abs(x+.014*sin(7.*y+time*3.))/(.056+.053*abs(y));
  c+=fire(exp(-column*1.25)*1.95*cloud(vec2(x*.6,abs(y)*.16-time*.21)))*smoothstep(1.,1.2,r);
 }
 if(phase==2.){
  float veins=cloud(vec2(t*.4,r*.65-time*.026));
  c+=tint*.28*pow(veins,3.)*smoothstep(.3,1.,r);
 }
 return c;
}
void main(){
 vec2 pix=uv0*size;
 vec2 q=(pix-layout0.xy)/layout0.z;
 float base=layout0.w;
 #ifdef FOUNDRY
 float deckH=base/.902;
 vec2 d=vec2(uv0.x,pix.y/deckH);
 vec3 c=vec3(0.);
 if(d.y>.47)c=hole(q);
 if(d.y<1.){
  vec3 b=texture2D(deck,d).rgb;
  float coverage=max(1.-smoothstep(.47,.525,d.y),smoothstep(.001,.045,max(b.r,b.b)));
  float heat=max(0.,b.r-b.b);
  float flow=cloud(d*vec2(3.,.53)+vec2(0.,time*.19));
  b+=vec3(1.,.39,.095)*heat*heat*(flow-.37)*1.5;
  vec2 delta=(d-target.xy)*vec2(1.5,1.);
  b+=vec3(.31,.87,1.)*target.z*exp(-dot(delta,delta)*76.)*(.35+b);
  float mote=stars(d*244.+vec2(time*.8,-time*6.),10.);
  b+=tint*mote*exp(-abs(d.x-.5)*8.)*1.8;
  c=mix(c,b,coverage*(1.-smoothstep(.988,1.,d.y)));
 }
 #else
 float deckH=min(size.x*.5625,size.y*.86);
 vec2 d=vec2(uv0.x,.515+(pix.y-base)/deckH);
 vec3 c=vec3(0.);
 if(d.y>.63)c=hole(q);
 if(d.y<1.){
  vec3 b=texture2D(deck,d).rgb;
  float a=smoothstep(.011,.08,max(b.r,b.g))+1.-smoothstep(.635,.68,d.y);
  float shade=dot(b,vec3(.4,.48,.12));
  vec3 metal=mix(b,vec3(shade)*vec3(.78,.87,1.),.44);
  if(phase>0.)metal=vec3(shade)*vec3(.72,.77,.89)+tint*max(0.,b.r-b.b)*.95;
  float falloff=length((d-vec2(.5,.515))*vec2(1.,1.9));
  float sparks=pow(max(0.,b.r-b.b),3.);
  metal+=tint*sparks*(.5+.35*gain+.2*sin(time*3.+d.x*87.));
  metal+=tint*gain*shade*exp(-falloff*4.)*1.25;
  metal*=.82+.18*smoothstep(.25,.56,d.y);
  c=mix(c,metal,sat(a)*(1.-smoothstep(.93,1.,d.y)));
 }
 #endif
 c*=1.-.51*dot(uv0-.5,uv0-.5);
 gl_FragColor=vec4(c,1.);
}`
