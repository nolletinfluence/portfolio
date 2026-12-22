#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec2 uGrid;
uniform float uT,uAmp,uAspect,uPush,uTime;
uniform vec2 uPointer;
uniform vec4 uHit;
uniform float uMode,uKid,uHold;
uniform vec4 uBoxA,uBoxB;
uniform vec2 uRotA,uRotB,uZ;
out vec2 vUv;
out vec3 vPos,vN;
out float vMix,vFly;
const float PI=3.14159265;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
mat3 turn(vec2 r){float a=cos(r.x),b=sin(r.x),c=cos(r.y),d=sin(r.y);return mat3(a,0,-b,0,1,0,b,0,a)*mat3(1,0,0,0,c,d,0,-d,c);}
mat3 axis(vec3 u,float a){float c=cos(a),s=sin(a),k=1.-c;return mat3(c+u.x*u.x*k,u.x*u.y*k+u.z*s,u.x*u.z*k-u.y*s,u.x*u.y*k-u.z*s,c+u.y*u.y*k,u.y*u.z*k+u.x*s,u.x*u.z*k+u.y*s,u.y*u.z*k-u.x*s,c+u.z*u.z*k);}
void main(){
int cols=int(uGrid.x);
vec2 cell=vec2(gl_InstanceID%cols,gl_InstanceID/cols);
vec2 mid=(cell+.5)/uGrid;
float s1=hash(cell+3.1),s2=hash(cell+71.7),s3=hash(cell+151.3);
float wave=noise(mid*vec2(5.,4.)+2.)*.55+(uBoxB.x>uBoxA.x?1.-mid.x:mid.x)*.3+s1*.15;
float stag=uMode<.5?.5:.24;
float lt=clamp((uT-wave*stag)/(1.-stag),0.,1.);
float e=lt*lt*lt*(lt*(lt*6.-15.)+10.);
float fly=sin(PI*lt);
fly*=uAmp;
vec2 lc=(corner-.5)*(1.+.04*(1.-fly))/uGrid;
vUv=mid+lc;
mat3 RA=turn(uRotA),RB=turn(uRotB);
vec3 a=RA*vec3((mid-.5)*uBoxA.zw*vec2(1,-1),0)+vec3(uBoxA.xy,uZ.x);
vec3 b=RB*vec3((mid-.5)*uBoxB.zw*vec2(1,-1),0)+vec3(uBoxB.xy,uZ.y);
vec3 c=mix(a,b,e);
vec3 M=vec3(0);
vec2 mr=mix(uRotA,uRotB,e),ms=vec2(0);
float S=min(1.,uAspect*1.05),turnT=uT*5.+uTime*.35,solid=0.,k=0.;
if(uMode>.5){
k=smoothstep(0.,.8,fly);
float la=mid.x*PI*2.+turnT,h=.5-mid.y;
if(uMode<1.5){
float q=pow(mid.y,1.4),rr=(.92-.78*q)*S+s1*.1;
la+=mid.y*5.+uT*5.;
M=vec3(rr*sin(la)+sin(mid.y*4.+turnT)*.12,h*2.3,rr*cos(la)*.9);
mr=vec2(la,0);ms=vec2(3.4*rr,2.2);
}else if(uMode<2.5){
float x=(mid.x-.5)*uAspect*3.2,w=x*1.9/S+turnT*1.3,sl=1.18/S*sin(w);
M=vec3(x,sin(w)*.27+h*mix(.8,.3,uKid)-uKid*.66,cos(w)*.62);
mr=vec2(atan(sl),0.);ms=vec2(uAspect*3.3*sqrt(1.+sl*sl),mix(.82,.31,uKid));solid=1.-uKid;
if(uKid>.5){M.y+=(s1-.5)*.3;M.z+=(s2-.5)*.3;ms=vec2(.6,1.1)*S;}
}else if(uMode<3.5){
if(uKid<.5){float R0=.74*S,ph=h*PI;M=R0*vec3(cos(ph)*sin(la),sin(ph),cos(ph)*cos(la));mr=vec2(la,-ph);ms=vec2(PI*2.*R0*cos(ph),PI*R0)*.96;solid=1.;}
else{float rr=(1.02+mid.y*.34)*S,l=la*1.4+s1*.3;M=vec3(rr*sin(l),rr*cos(l)*-.3+(s2-.5)*.03,rr*cos(l)*.95);M.xy=mat2(.94,-.34,.34,.94)*M.xy;ms=vec2(.5,1.)*S;}
}else if(uMode<4.5){
float z=mod(mid.y*6.+uT*7.+s1*.35,6.)-3.8,l=mid.x*PI*2.+z*.35+uTime*.1;
M=vec3(cos(l)*max(uAspect*.62,.6),sin(l)*.86,z);ms=vec2(1.7,1.);
}else if(uMode<5.5){
M=vec3((s3*2.-1.)*uAspect*1.25,1.5-mod(s1*3.+uT*(2.2+s2*2.4)+uTime*.12,3.),s2*2.2-1.2);
M.x+=sin(uT*9.+s1*20.)*.09;ms=mix(uBoxA.zw,uBoxB.zw,e)*1.9;
}else{
float rr=(.1+1.35*pow(s1,.7))*S,l=-rr*3.4/S+floor(s2*3.)*2.0944+turnT*1.6/(rr/S+.55)+(s3-.5)*.75;
M=vec3(rr*cos(l),rr*sin(l)*.4+(s3-.5)*.1/(rr+.3),rr*sin(l)*.95);
M.xy=mat2(.95,.31,-.31,.95)*M.xy;ms=mix(uBoxA.zw,uBoxB.zw,e)*.85;
}
}
float burst=uMode<.5?1.:0.;
float ang=noise(mid*3.+uTime*.05)*PI*4.;
float spin=fly*(.5+s2*.9)*(uBoxB.x>uBoxA.x?-1.:1.);
vec2 pivot=mix(uBoxA.xy,uBoxB.xy,e);
if(uMode<.5){
c.xy-=pivot;
c.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*c.xy*(1.+fly*(.05+s3*.35));
c.xy+=pivot+vec2(cos(ang),sin(ang))*fly*(.08+.24*s1);
c.z+=fly*(s2*s2*s2*2.7-.35+s3*.4);
}else{
c=mix(c,M,k);
c+=(vec3(s1,s2,s3)-.5)*fly*(1.-k)*.8;
}
vec3 ax=normalize(vec3(s1-.5,s2-.5,(s3-.5)*.6)+1e-3);
mat3 R=axis(ax,uAmp*e*PI*2.*(1.+floor(s3*2.))*(1.-solid));
vec2 d=c.xy-uPointer;
float pull=exp(-dot(d,d)*1.5/S)*uHold*(1.-fly);
float pr=length(d),pa=pull*(4.+s1*3.)+pull*uTime*2.4;
vec2 pd=d*(1.-pull*(.8+.15*s2));
c.xy=uPointer+mix(d,mat2(cos(pa),sin(pa),-sin(pa),cos(pa))*pd,smoothstep(0.,.35,pull));
c.z+=pull*(.1+s3*.7);
R=axis(ax,pull*(s2-.5)*8.)*R;
float near=exp(-dot(d,d)*9.)*uPush*(1.-fly)*(1.-uHold);
c.z+=near*(.12+.5*s1*s1);
c.xy+=normalize(d+1e-4)*near*.08;
R=axis(ax,near*2.2*(s2-.5))*R;
vec2 hd=c.xy-uHit.xy;
float hr=length(hd),front=(hr-uHit.z*1.9)/(.16+uHit.z*.22);
float hit=exp(-front*front)*exp(-uHit.z*1.5)*uHit.w*(1.-fly);
c.z+=hit*(.25+s1*s1*1.3);
c.xy+=hd/max(hr,.05)*hit*(.06+.2*s2);
R=axis(ax,hit*(s3-.5)*9.)*R;
vec2 size=mix(uBoxA.zw,uBoxB.zw,e)*(1.+.12*fly*burst)*(1.-.45*pull);
size=mix(size,ms,k);
mat3 RM=turn(mix(mix(uRotA,uRotB,e),mr,k));
vec3 P=c+RM*R*vec3(lc*size*vec2(1,-1),0);
vN=RM*R*vec3(0,0,1);
vPos=P;vMix=smoothstep(.38,.62,lt);vFly=max(max(max(fly,near),min(hit*1.6,1.)),min(pull*1.5,1.));
float D=3.2,w=D-P.z;
gl_Position=vec4(P.x*D/uAspect,P.y*D,(w*1.02-.2),w);
}
