#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vPos,vN;
in float vMix,vFly;
in vec4 vPaint;
uniform sampler2D uA,uB,uRelief;
uniform vec2 uFace;
uniform float uGloss;
uniform sampler2D uStrip;
uniform vec4 uLive;
uniform vec4 uBoxA,uBoxB;
uniform vec3 uLight;
uniform float uPower;
uniform vec2 uRadius,uBezel;
out vec4 o;
vec4 alive(vec4 c,vec2 p){
vec2 gx=dFdx(p),gy=dFdy(p);
if(uLive.y<1.5){
bool bar=abs(p.x-.5)<.172&&p.y>.984&&p.y<.991;
return p.y<54./844.||bar?c:textureGrad(uStrip,vec2(p.x,(p.y*844.-54.+uLive.z)/2370.),gx*vec2(1.,844./2370.),gy*vec2(1.,844./2370.));
}
float tall=216./1688.,y=(p.y-mix(-tall,.052,uLive.z))/tall;
if(y<0.||y>1.)return c;
vec4 card=textureGrad(uStrip,vec2(p.x,y),gx/vec2(1.,tall),gy/vec2(1.,tall));
return card+c*(1.-card.a);
}
vec4 screen(sampler2D t,vec2 uv,vec4 box,float uR,float uB,float side){
vec2 rim=uB*box.w/max(box.zw,vec2(1e-5));
vec2 p=clamp((uv-.5)/(1.-2.*rim)+.5,0.,1.);
vec4 c=texture(t,p);
if(uLive.x==side)c=alive(c,p);
float rad=uR*box.w;
vec2 q=abs(uv-.5)*box.zw-box.zw*.5+rad;
float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;
float inner=clamp(.5+(d+uB*box.w)/max(fwidth(d),1e-5),0.,1.);
float ring=clamp(.5+(d+uB*box.w*.2)/max(fwidth(d),1e-5),0.,1.);
c=mix(c,mix(vec4(.03,.03,.035,1),vec4(.42,.42,.44,1),ring),uB>0.?inner:0.);
float k=clamp(.5-d/max(fwidth(d),1e-5),0.,1.);
return c*k;
}
vec4 face(sampler2D t,vec2 uv,float lit){
vec4 c=texture(t,uv);
if(c.a<.05)return vec4(0);
float edge=smoothstep(.42,.86,textureLod(t,uv,1.6).a);
vec3 al=pow(c.rgb/c.a,vec3(2.2));
vec3 n=normalize(texture(uRelief,uv).xyz*2.-1.);
vec3 p=vec3(vPos.xy,n.z*.12);
vec3 L=uLight-p;
float d2=dot(L,L);
L/=sqrt(d2);
float dif=max((dot(n,L)+.38)/1.38,0.);dif*=dif*.35+.65;
float att=uPower/(1.+d2*3.2);
vec3 H=normalize(L+vec3(0,0,1));
float sp=pow(max(dot(n,H),0.),22.)*dot(al,vec3(.33));
vec3 rl=normalize(vec3(-uLight.x*1.4-p.x,.35-p.y,-.12));
float rim=max(dot(n,rl),0.)*pow(1.-n.z,1.9);
vec3 dark=al*(vec3(.022,.024,.03)+vec3(1.,.93,.82)*dif*att*4.2)+vec3(1.,.95,.86)*sp*att*1.1+(al*2.2+.006)*vec3(1.,.66,.16)*rim*3.2*min(uPower,1.);
vec3 day=al*(.62+.6*dif);
vec3 r=mix(dark,day,lit);
r=r/(1.+r*.18);
return vec4(pow(r,vec3(1./2.2)),1)*edge*mix(smoothstep(1.,.78,uv.y),1.,lit);
}
void main(){
vec4 a=uFace.x<0.?screen(uA,vUv,uBoxA,uRadius.x,uBezel.x,1.):face(uA,vUv,uFace.x);
vec4 b=uFace.y<0.?screen(uB,vUv,uBoxB,uRadius.y,uBezel.y,2.):face(uB,vUv,uFace.y);
vec4 c=mix(mix(a,b,vMix),vec4(vPaint.rgb,1.),vPaint.a);
if(c.a<.02)discard;
vec3 n=normalize(vN);
float g=abs(n.z);
float sh=mix(1.,.45+.65*g,vFly);
sh=mix(sh,.86+.14*g,vPaint.a);
c.rgb=c.rgb*sh+vec3(1.)*pow(abs(dot(n,normalize(vec3(.4,.5,.75)))),26.)*.5*vFly*c.a*uGloss*(1.-vPaint.a*.8);
o=c;
}
