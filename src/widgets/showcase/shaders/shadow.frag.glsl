#version 300 es
precision highp float;
in vec2 vP;
uniform vec4 uBox;
uniform float uAlpha;
out vec4 o;
void main(){
vec2 q=abs(vP)-uBox.zw*.5+.1;
float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.1;
float k=smoothstep(.3,-.16,d);
o=vec4(0,0,0,k*k*uAlpha);
}
