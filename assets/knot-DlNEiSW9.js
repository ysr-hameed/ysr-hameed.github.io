var e=Math.PI*2,{sin:t,cos:n,hypot:r}=Math;function i(e){return[t(e)+2*t(2*e),n(e)-2*n(2*e),-1.17*t(3*e)]}var a=[[0,.6,0,.14],[.3,.95,-.998,.57],[.36,.997,-.58,.97],[.5,1,0,1],[.64,.997,.58,.97],[.7,.95,.998,.57]],o=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float light;
uniform vec3 angles;
uniform vec2 shift;
out vec3 n;
out float ao;
out vec3 point;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 rotate(vec3 p) {
  p.yz=turn(.10472)*p.yz;
  p.xz=turn(.15708)*p.xz;
  p.xy=turn(.38397+angles.z)*p.xy;
  p.yz=turn(angles.x)*p.yz;
  p.xz=turn(-angles.y)*p.xz;
  return p;
}
void main(){
  n=rotate(normal);
  ao=light;
  vec3 p=rotate(position);
  point=p;
  gl_Position=vec4(p.xy/4.025+shift,-p.z/4.2,1.);
}`,s=`#version 300 es
precision highp float;
in vec3 n;
in float ao;
in vec3 point;
uniform int finish;
float band(float p,float width){return exp(-p*p/(width*width));}
out vec4 color;
void main(){
  vec3 N=normalize(n);
  vec3 key=normalize(vec3(-.55,.82,.82));
  vec3 edge=normalize(vec3(.9,.48,-.34));
  float diffuse=max(dot(N,key),0.);
  float rim=max(dot(N,edge),0.);
  float shine=pow(max(dot(N,normalize(key+vec3(0.,0.,1.))),0.),22.);
  float gloss=pow(max(dot(N,normalize(edge+vec3(0.,0.,1.))),0.),28.);
  float value=(.32+1.26*diffuse+1.12*rim+.24*max(-N.y,0.))*ao;
  vec3 lacquer=vec3(1.32,.066,.009)*value;
  lacquer+=vec3(1.,.78,.65)*(.13*shine+.28*gloss)*ao;
  vec3 rgb=pow(lacquer,vec3(.4545));
  // Broad studio reflections across the ribs and narrower strips along each edge.
  if (finish!=2) {
    vec3 R=reflect(normalize(vec3(point.xy*.052,-1.)),N);
    float h=R.y*.82-R.x*.39+.1*sin(point.y);
    float f=pow(1.-max(0.,N.z),2.);
    float upper=band(h-.52,.29)+.78*band(h+.83,.14);
    float strip=band(R.x+.65,.15)*.74+band(h-.14,.06)*.45+band(h+.46,.09)*.41;
    vec3 base=finish==0?vec3(.022,.065,.29):vec3(.075,.082,.13);
    vec3 mid=finish==0?vec3(.08,.32,1.):vec3(.63,.69,.83);
    vec3 cool=finish==0?vec3(.38,.89,1.):vec3(.84,.91,1.);
    vec3 edgeColor=finish==0?vec3(.57,.27,1.):vec3(.52,.65,.85);
    rgb=base*(.58+diffuse)+mid*(.1+.39*diffuse+.44*upper);
    rgb+=mix(cool,edgeColor,smoothstep(-.8,.8,R.x))*(.78*strip+.34*upper+.8*f);
    rgb+=vec3(.94,.96,1.)*(.9*band(h-.62,.112)+.69*band(h+.77,.061)+.51*shine);
    rgb*=pow(ao,.81);
  }
  color=vec4(rgb,1.);
}`;function c(c){let l=c.getContext(`webgl2`,{alpha:!0,antialias:!0});if(!l)return null;let u=l.createProgram();if(!u)return null;for(let[e,t]of[[l.VERTEX_SHADER,o],[l.FRAGMENT_SHADER,s]]){let n=l.createShader(e);if(!n)return l.deleteProgram(u),null;l.shaderSource(n,t),l.compileShader(n),l.attachShader(u,n),l.deleteShader(n)}if(l.linkProgram(u),!l.getProgramParameter(u,l.LINK_STATUS))return l.deleteProgram(u),null;l.useProgram(u);let{data:d,indices:f}=function(){let o=function(){let t=[0],n=i(0);for(let a=1;a<=3e3;a++){let o=i(e*a/3e3);t.push(t[a-1]+r(o[0]-n[0],o[1]-n[1],o[2]-n[2])),n=o}let a=t[3e3]/186,o=1;return Array.from({length:186},(n,r)=>{let s=r*a;for(;t[o]<s;)o++;return i((o-1+(s-t[o-1])/(t[o]-t[o-1]))*e/3e3)})}(),s=8928*a.length,c=new Float32Array(s*7),l=new Uint16Array(s*6);for(let i=0;i<186;i++){let u=o[i],d=o[(i+1)%186],f=o[(i+186-1)%186],p=d.map((e,t)=>e-f[t]),m=r(...p),[h,g,_]=p.map(e=>e/m),v=r(h,g),y=g/v,b=-h/v;for(let r=0;r<48;r++){let p=e*r/48,x=y*n(p)+b*_*t(p),S=b*n(p)-y*_*t(p),C=v*t(p),w=0;for(let e=0;e<186;e+=3){let t=o[e],n=t[0]-u[0],r=t[1]-u[1],i=t[2]-u[2],a=n*n+r*r+i*i,s=n*x+r*S+i*C;a>2.2&&s>.65&&(w+=(s-.65)/(a*a))}let T=1/(1+w*2.8);for(let e=0;e<a.length;e++){let[t,n,o,p]=a[e],v=(i*a.length+e)*48+r,y=v*7,b=.805*n,w=((d[0]+f[0]-2*u[0])*x+(d[1]+f[1]-2*u[1])*S+(d[2]+f[2]-2*u[2])*C)/m,E=t*b*w;c[y]=u[0]+t*(d[0]-u[0])+x*b-h*E,c[y+1]=u[1]+t*(d[1]-u[1])+S*b-g*E,c[y+2]=u[2]+t*(d[2]-u[2])+C*b-_*E;let D=Math.sqrt(1-o*o);c[y+3]=x*D+h*o,c[y+4]=S*D+g*o,c[y+5]=C*D+_*o,c[y+6]=T*p;let O=r===47?v+1-48:v+1,k=(v+48)%s,A=(O+48)%s;l.set([v,k,A,v,A,O],v*6)}}}return{data:c,indices:l}}(),p=l.createBuffer();l.bindBuffer(l.ARRAY_BUFFER,p),l.bufferData(l.ARRAY_BUFFER,d,l.STATIC_DRAW);for(let[e,t,n]of[[0,3,0],[1,3,12],[2,1,24]])l.vertexAttribPointer(e,t,l.FLOAT,!1,28,n),l.enableVertexAttribArray(e);let m=l.createBuffer();l.bindBuffer(l.ELEMENT_ARRAY_BUFFER,m),l.bufferData(l.ELEMENT_ARRAY_BUFFER,f,l.STATIC_DRAW);let h=l.getUniformLocation(u,`angles`),g=l.getUniformLocation(u,`shift`),_=l.getUniformLocation(u,`finish`);return l.enable(l.DEPTH_TEST),l.enable(l.CULL_FACE),{resize(){let e=Math.max(1,Math.min(1050,Math.round(c.clientWidth*Math.min(devicePixelRatio,1.8))));(c.width!==e||c.height!==e)&&(c.width=c.height=e,l.viewport(0,0,e,e))},draw(e,t,n,r,i,a=0){l.uniform1i(_,a),l.clear(l.COLOR_BUFFER_BIT|l.DEPTH_BUFFER_BIT),l.uniform3f(h,e,t,n),l.uniform2f(g,r,i),l.drawElements(l.TRIANGLES,f.length,l.UNSIGNED_SHORT,0)},dispose(){l.deleteBuffer(p),l.deleteBuffer(m),l.deleteProgram(u)}}}export{c as createKnot};