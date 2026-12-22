#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec4 uBox;
uniform vec2 uRot;
uniform float uAspect,uDeep;
out vec2 vP;
void main(){
vec2 l=(corner-.5)*(uBox.zw+.9);
vP=l;
float a=cos(uRot.x),b=sin(uRot.x),c=cos(uRot.y),d=sin(uRot.y);
vec3 p=vec3(l.x,l.y*c,l.y*d);
p=vec3(p.x*a+p.z*b,p.y,-p.x*b+p.z*a)+vec3(uBox.xy+vec2(0.,-.13),uDeep);
float w=3.2-p.z;
gl_Position=vec4(p.x*3.2/uAspect,p.y*3.2,w*.99,w);
}
