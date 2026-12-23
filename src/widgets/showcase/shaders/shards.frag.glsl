#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vPos,vN;
in float vMix,vFly;
uniform sampler2D uA,uB,uRelief;
uniform vec2 uFace,uPrint;
uniform vec3 uPaper;
uniform vec4 uBoxA,uBoxB;
uniform vec3 uLight;
uniform float uPower;
uniform vec2 uRadius,uBezel;
out vec4 o;
vec4 screen(sampler2D t,vec2 uv,vec4 box,float uR,float uB){
vec2 rim=uB*box.w/max(box.zw,vec2(1e-5));
vec4 c=texture(t,clamp((uv-.5)/(1.-2.*rim)+.5,0.,1.));
float rad=uR*box.w;
vec2 q=abs(uv-.5)*box.zw-box.zw*.5+rad;
float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;
float inner=clamp(.5+(d+uB*box.w)/max(fwidth(d),1e-5),0.,1.);
float ring=clamp(.5+(d+uB*box.w*.2)/max(fwidth(d),1e-5),0.,1.);
c=mix(c,mix(vec4(.03,.03,.035,1),vec4(.42,.42,.44,1),ring),uB>0.?inner:0.);
float k=clamp(.5-d/max(fwidth(d),1e-5),0.,1.);
return c*k;
}
vec3 printed(vec3 day){
float g=pow(dot(day,vec3(.3,.59,.11)),1./2.2);
vec3 c=mix(vec3(.04),uPaper*.6,smoothstep(.17,.42,g));
c=mix(c,uPaper,smoothstep(.4,.66,g));
return mix(c,mix(uPaper,vec3(1.),.45),smoothstep(.74,1.,g));
}
vec4 face(sampler2D t,vec2 uv,float lit,float print){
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
if(print>.5)return vec4(printed(day),1)*smoothstep(.3,.8,c.a);
vec3 r=mix(dark,day,lit);
r=r/(1.+r*.18);
return vec4(pow(r,vec3(1./2.2)),1)*edge*mix(smoothstep(1.,.78,uv.y),1.,lit);
}
void main(){
vec4 a=uFace.x<0.?screen(uA,vUv,uBoxA,uRadius.x,uBezel.x):face(uA,vUv,uFace.x,uPrint.x);
vec4 b=uFace.y<0.?screen(uB,vUv,uBoxB,uRadius.y,uBezel.y):face(uB,vUv,uFace.y,uPrint.y);
vec4 c=mix(a,b,vMix);
if(c.a<.02)discard;
vec3 n=normalize(vN);
float g=abs(n.z);
float sh=mix(1.,.45+.65*g,vFly);
c.rgb=c.rgb*sh+vec3(1.)*pow(abs(dot(n,normalize(vec3(.4,.5,.75)))),26.)*.5*vFly*c.a;
o=c;
}
