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
uniform highp sampler2D uSpots;
uniform sampler2D uPaint;
uniform float uForm,uTile;
uniform vec4 uAct;
uniform float uWall;
uniform vec4 uMoves[24];
uniform vec2 uPivots[24];
out vec2 vUv;
out vec3 vPos,vN;
out float vMix,vFly;
out vec4 vPaint;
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
bool figure=uMode>6.5;
float stag=uMode<.5?.5:figure?mix(.5,.14,uForm):.24;
float lt=clamp((uT-wave*stag)/(1.-stag),0.,1.);
float e=lt*lt*lt*(lt*(lt*6.-15.)+10.);
float fly=sin(PI*lt);
fly*=uAmp;
vec2 lc=(corner-.5)*(1.+.04*(1.-fly))/uGrid;
vUv=mid+lc;
mat3 RA=turn(uRotA),RB=turn(uRotB);
vec3 a=RA*vec3((mid-.5)*uBoxA.zw*vec2(1,-1),0)+vec3(uBoxA.xy,uZ.x);
vec3 b=RB*vec3((mid-.5)*uBoxB.zw*vec2(1,-1),0)+vec3(uBoxB.xy,uZ.y);
float tip=0.,shown=1.;
if(uWall>.5){
int plate=int(texelFetch(uSpots,ivec2(cell),0).x);
bool first=uWall<1.5;
if(plate<0)shown=first?e:1.-e;
else{
vec4 move=uMoves[plate];
vec2 pin=uPivots[plate],l=(mid-.5)*(first?uBoxA.zw:uBoxB.zw)*vec2(1,-1)-pin;
l=pin+move.xy+mat2(cos(move.z),sin(move.z),-sin(move.z),cos(move.z))*l;
if(first){a=RA*vec3(l,move.w)+vec3(uBoxA.xy,uZ.x);tip=move.z*(1.-e);}
else{b=RB*vec3(l,move.w)+vec3(uBoxB.xy,uZ.y);tip=move.z*e;}
}
}
vec3 c=mix(a,b,e);
vPaint=vec4(0);
vec3 M=vec3(0);
vec2 mr=mix(uRotA,uRotB,e),ms=vec2(0);
float S=min(1.,uAspect*1.05),turnT=uT*5.+uTime*.35,solid=0.,k=0.;
if(uMode>.5){
k=smoothstep(0.,.8,fly);
float la=mid.x*PI*2.+turnT,h=.5-mid.y;
if(figure){
k=smoothstep(.12,.72,fly)*uForm;
ivec2 id=ivec2(cell);
vec4 spot=texelFetch(uSpots,id,0);
float way=uT-.5,yaw=way*uAct.z+sin(uTime*.6)*.1,roll=way*uAct.w,R0=.76*min(1.,uAspect*1.14);
float loose=step(uAspect<1.?.98:.988,s3)+uKid;
vec2 flat2=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*spot.xy*R0;
M=turn(vec2(yaw,-.08))*vec3(flat2,0.);
if(loose>.5){float o=s1*PI*2.+uTime*.25*(.4+s2),far=R0*(1.02+s2*s2*.75);M=vec3(cos(o)*far*1.1,sin(o)*far*.92,(s3-.5)*1.1+sin(o*2.)*.2);}
M.xy+=way*uAct.xy*min(1.,uAspect);
mr=vec2(yaw,-.08);ms=uTile*R0*uGrid*(loose>.5?.62:1.03);solid=k*(1.-min(loose,1.));
vPaint=vec4(texelFetch(uPaint,id,0).rgb,k);
}else if(uMode<3.5){
float ringed=uAspect<1.?step(.84,mid.y):uKid;
if(ringed<.5){
float ph=(.5-(uAspect<1.?mid.y/.84:mid.y))*PI,R0=.7*S;
vec3 dir=vec3(cos(ph)*sin(la),sin(ph),cos(ph)*cos(la));
M=R0*dir;mr=vec2(la,-ph);ms=vec2(PI*2.*R0*cos(ph),PI*R0*(uAspect<1.?1.19:1.))*.98;solid=1.;
vec3 g=vec3(cos(ph)*sin(mid.x*PI*2.),sin(ph),cos(ph)*cos(mid.x*PI*2.))*1.9+4.;
float land=noise(g.xy*1.2+g.z)*.55+noise(g.yz*2.3+g.x*.7)*.3+noise(g.zx*5.+g.y)*.15;
land=max(smoothstep(.5,.52,land),step(.9,abs(sin(ph))+noise(g.xz*4.)*.06));
vPaint=vec4(mix(vec3(.07),vec3(1.,.97,.93),land),k);
}
else{float rr=(.98+s2*.36)*S,l=la*1.4+s1*.3;vPaint=vec4(mix(vec3(1.),vec3(.06),step(.7,s3)),k);M=vec3(rr*sin(l),rr*cos(l)*-.3+(s2-.5)*.03,rr*cos(l)*.95);M.xy=mat2(.94,-.34,.34,.94)*M.xy;ms=vec2(.5,1.)*S;}
}else{
float rr=(.1+1.35*pow(s1,.7))*S,l=-rr*3.4/S+floor(s2*3.)*2.0944+turnT*1.6/(rr/S+.55)+(s3-.5)*.75;
M=vec3(rr*cos(l),rr*sin(l)*.4+(s3-.5)*.1/(rr+.3),rr*sin(l)*.95);
M.xy=mat2(.95,.31,-.31,.95)*M.xy;ms=mix(uBoxA.zw,uBoxB.zw,e)*.85;
}
}
float burst=uMode<.5||figure?1.:0.;
float ang=noise(mid*3.+uTime*.05)*PI*4.;
float spin=fly*(.5+s2*.9)*(uBoxB.x>uBoxA.x?-1.:1.);
vec2 pivot=mix(uBoxA.xy,uBoxB.xy,e);
if(burst>.5){
c.xy-=pivot;
c.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*c.xy*(1.+fly*(.05+s3*.35));
c.xy+=pivot+vec2(cos(ang),sin(ang))*fly*(.08+.24*s1);
c.z+=fly*(s2*s2*s2*2.7-.35+s3*.4);
if(figure)c=mix(c,M,k);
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
vec2 q=lc*size*vec2(1,-1)*shown;
q=mat2(cos(tip),sin(tip),-sin(tip),cos(tip))*q;
vec3 P=c+RM*R*vec3(q,0);
vN=RM*R*vec3(0,0,1);
vPos=P;vMix=smoothstep(.38,.62,lt);vFly=max(max(max(fly,near),min(hit*1.6,1.)),min(pull*1.5,1.));
float D=3.2,w=D-P.z;
gl_Position=vec4(P.x*D/uAspect,P.y*D,(w*1.02-.2),w);
}
