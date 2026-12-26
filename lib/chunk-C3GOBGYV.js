var $=["flow","ripple","rings","bands","swirl","interference","contour","flames"],H={pollen:{palette:["#d6dd4f","#bde0b0","#f0b8a4","#c4c0f0","#5b4fc4","#16192e"],variant:"filled",textHeat:.97,halo:.18,backgroundHeat:.15,pattern:"flow"},stage:{palette:["#1c1b20","#3b3337","#e3341b","#ff6a1f","#ff9450","#ffc8a2"],variant:"outline",textHeat:.47,halo:1,backgroundHeat:.74,pattern:"flow"},infrared:{palette:["#020104","#2b0a5c","#8a1c7c","#e8452c","#ffb21f","#fff6d8"],variant:"filled",textHeat:.98,halo:.35,backgroundHeat:.3,pattern:"flow"},iron:{palette:["#06061c","#3c1361","#b3135e","#f2541b","#fdbf2d","#ffffe8"],variant:"filled",textHeat:.96,halo:.25,backgroundHeat:.36,pattern:"flow"},ice:{palette:["#02040f","#0b2456","#1f6fb2","#4fb6e3","#a6ecfa","#f2fdff"],variant:"filled",textHeat:.97,halo:.5,backgroundHeat:.38,pattern:"flow"},acid:{palette:["#040704","#10301a","#2e8f35","#8fdc3c","#e1f74a","#fbffe4"],variant:"outline",textHeat:.95,halo:.4,backgroundHeat:.42,pattern:"flow"},ash:{palette:["#0b0b0c","#2a2a2d","#5c5b60","#a3a1a6","#dcdadf","#fafafa"],variant:"filled",textHeat:.05,halo:0,backgroundHeat:.62,pattern:"flow"},sonar:{palette:["#141320","#4a2fae","#7db8f2","#5c8c12","#d6f4e4","#ffc15e"],variant:"filled",textHeat:.92,halo:.45,backgroundHeat:.62,pattern:"ripple"}};function j(t){let o=document.createElement("canvas");o.width=256,o.height=1;let r=o.getContext("2d"),i=t.length>1?t:[t[0]??"#000",t[0]??"#fff"],a=r.createLinearGradient(0,0,256,0);return i.forEach((e,n)=>a.addColorStop(n/(i.length-1),e)),r.fillStyle=a,r.fillRect(0,0,256,1),o}function Y(t,o=90){let r=Math.max(1,t.length-1);return `linear-gradient(${o}deg,${t.map((i,a)=>`${i} ${Math.round(a/r*100)}%`).join(",")})`}var J=`attribute vec2 a;
varying vec2 vUv;
void main(){vUv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,z=`precision highp float;
varying vec2 vUv;
uniform sampler2D uText,uPal;
uniform vec2 uRes,uMouse,uOrigin;
uniform float uTime,uWarp,uScale,uMelt,uTextHeat,uHalo,uGrain,uReveal,uBg,uSeed,uOutline,uMouseAmt,uPattern;

float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.1,9.7);a*=.5;}return s;}

void main(){
  vec2 uv=vUv,asp=vec2(uRes.x/uRes.y,1.);
  vec2 p=(uv-.5)*asp*uScale+uSeed;
  float t=uTime;
  vec2 q=vec2(fbm(p+vec2(0.,t*.11)),fbm(p+vec2(5.2,1.3)-t*.09));
  vec2 r=vec2(fbm(p+uWarp*q+vec2(1.7,9.2)+t*.13),fbm(p+uWarp*q+vec2(8.3,2.8)-t*.1));
  float f=fbm(p+uWarp*r);
  float d=f-.5;
  float bg=uBg+(d<0.?d*2.9:d*.75);           // flow: deep cold troughs, a gentle hot side
  if(uPattern>.5){
    // wave patterns: a periodic wave, wobbled by the same flow, so they still breathe like heat
    vec2 o=(uv-uOrigin)*asp;
    float wob=(q.x+q.y-1.)*.09*uWarp+(f-.5)*.06,k=uScale*.62,ph=0.,env=1.,lobe;
    if(uPattern<1.5){                          // ripple: arcs fanning out from a source
      float rr=length(o*vec2(.78,1.))*k+wob;
      env=smoothstep(1.5,.3,abs(atan(o.x,o.y)))*mix(.55,1.,smoothstep(.05,1.,rr))*smoothstep(2.4,1.6,rr);
      ph=pow(max(rr,0.),.8)*30.-t*3.;            // the arcs spread wider as they travel
    }else if(uPattern<2.5){                    // rings: full circles from a centre
      float rr=length(o)*k+wob;
      env=mix(.4,1.,smoothstep(1.7,.1,rr));
      ph=rr*18.-t*3.;
    }else if(uPattern<3.5){                    // bands: stacked heat layers rolling upward
      env=mix(.55,1.,f);
      ph=(o.y*k+wob*1.4+sin(o.x*k*2.2+t*.7)*.08)*20.-t*2.;
    }else if(uPattern<4.5){                    // swirl: a spiral vortex
      float rr=length(o)*k+wob;
      env=smoothstep(2.3,.2,rr)*mix(.5,1.,smoothstep(0.,.45,rr));
      ph=atan(o.y,o.x)*3.+rr*14.-t*2.4;
    }else if(uPattern<5.5){                    // interference: two sources, a moire of crossing waves
      float r1=length(o+vec2(.32,0.))*k+wob,r2=length(o-vec2(.32,0.))*k+wob;
      env=mix(.5,1.,smoothstep(2.4,.3,min(r1,r2)));
      ph=-1.;
      lobe=pow(clamp(.25*(cos(r1*20.-t*3.)+cos(r2*20.-t*3.))+.5,0.,1.),1.6);
    }else if(uPattern<6.5){                    // contour: the flow drawn as topographic isobands
      env=smoothstep(.2,.7,f)*.85+.15;
      ph=f*34.-t*1.4;
    }else{                                     // flames: fire licking up from the bottom edge, with embers
      vec2 g=vec2(uv.x*asp.x,uv.y)*k*2.2;
      float body=(1.-uv.y)*1.3-.36+(fbm(vec2(g.x*1.6,g.y-t*2.6)+q*.8*uWarp)-.5)*1.5+(fbm(vec2(g.x*3.2+4.,g.y*1.4-t*3.8))-.5)*.6;
      vec2 e=vec2(uv.x*asp.x*13.,uv.y*9.-t*2.2);
      e.x+=sin(e.y*.9+t*1.7)*.35;               // sparks sway as they rise
      vec2 id=floor(e),sp=(vec2(h(id+3.1),h(id+7.7))-.5)*.6;
      float hs=h(id+uSeed);
      ph=-1.;
      lobe=pow(clamp(body,0.,1.),1.25)*.9+step(.86,hs)*smoothstep(.13,0.,length(fract(e)-.5-sp))*smoothstep(1.,.25,uv.y)*(.6+.4*sin(t*9.+hs*40.))*1.3;
    }
    if(ph!=-1.)lobe=pow(.5+.5*cos(ph),1.35);
    bg=.035+(f-.5)*.08+lobe*env*clamp(uBg*1.6,0.,1.15);
    f=mix(f,lobe,.6);
  }

  vec2 tx=texture2D(uText,uv+(r-.5)*.045*uMelt).rg;
  float rv=smoothstep(0.,.35,uReveal*1.35-(1.-f)*.35);   // the title melts in where the field is hottest first
  float core=tx.r*rv,glow=tx.g*rv;
  float edge=1.-abs(2.*core-1.);
  edge=smoothstep(.12,.85,edge)*step(.004,core);
  float fill=smoothstep(.15,.75,core);
  float mask=mix(fill,edge,uOutline);
  float cold=mix(max(glow-core,0.),glow*(1.-edge),uOutline);
  float v=bg-uHalo*.62*cold;
  v=mix(v,uTextHeat,mask);

  vec2 m=(uv-uMouse)*asp;
  v+=exp(-dot(m,m)*14.)*.3*uMouseAmt;          // a warm hand passing the camera
  v+=(h(uv*uRes+fract(t)*91.7)-.5)*uGrain;

  vec3 col=texture2D(uPal,vec2(clamp(v,.002,.998),.5)).rgb;
  col+=(h(gl_FragCoord.xy+t)-.5)/255.;         // dither: no banding in the soft gradients
  gl_FragColor=vec4(col,1.);
}`;var Q=(t,o)=>`${t.fontWeight} ${o}px ${t.fontFamily}`;async function Z(t){try{await document.fonts.load(Q(t,120),t.text||"A");}catch{}}function ne(t,o,r,i,a){let e=1/(2*a+1);for(let n=0;n<i;n++){let f=n*r,p=0;for(let u=-a;u<=a;u++)p+=t[f+Math.min(r-1,Math.max(0,u))];for(let u=0;u<r;u++)o[f+u]=p*e,p+=t[f+Math.min(r-1,u+a+1)]-t[f+Math.max(0,u-a)];}}function ae(t,o,r,i,a){let e=1/(2*a+1);for(let n=0;n<r;n++){let f=0;for(let p=-a;p<=a;p++)f+=t[Math.min(i-1,Math.max(0,p))*r+n];for(let p=0;p<i;p++)o[p*r+n]=f*e,f+=t[Math.min(i-1,p+a+1)*r+n]-t[Math.max(0,p-a)*r+n];}}function K(t,o,r,i){let a=t.slice(),e=new Float32Array(o*r);for(let n=0;n<3;n++)ne(a,e,o,r,i),ae(e,a,o,r,i);return a}function oe(t,o,r,i){let a=document.createElement("canvas");a.width=o,a.height=r;let e=a.getContext("2d",{willReadFrequently:true}),n=o*i.width,f=r*i.height,p=Math.min(n/t.naturalWidth,f/t.naturalHeight),u=t.naturalWidth*p,E=t.naturalHeight*p;e.drawImage(t,o*i.x-u/2,r*i.y-E/2,u,E);let b=e.getImageData(0,0,o,r).data,R=new Float32Array(o*r),v=false;for(let d=3;d<b.length;d+=4)if(b[d]<250){v=true;break}for(let d=0;d<o*r;d++){let x=b[d*4+3]/255,m=(b[d*4]*.299+b[d*4+1]*.587+b[d*4+2]*.114)/255;R[d]=v?x:m;}return R}function ee(t,o,r=720){let i=o>=1?r:Math.max(2,Math.round(r*o)),a=o>=1?Math.max(2,Math.round(r/o)):r,e=document.createElement("canvas");e.width=i,e.height=a;let n=e.getContext("2d",{willReadFrequently:true});n.fillStyle="#000",n.fillRect(0,0,i,a);let f=(t.text.trim()?t.text:"").split(`
`).map(m=>t.uppercase?m.toUpperCase():m),p=null;if(t.image&&t.image.naturalWidth)p=oe(t.image,i,a,t.fit);else if(f.some(m=>m.trim())){n.fillStyle="#fff",n.textAlign="center",n.textBaseline="middle";let m=y=>{n.font=Q(t,y),"letterSpacing"in n&&(n.letterSpacing=`${t.letterSpacing*y}px`);},h=200;m(h);let M=Math.max(1,...f.map(y=>n.measureText(y).width)),T=.92;h=Math.min(h*i*t.fit.width/M,a*t.fit.height/f.length/T),m(h);let k=i*t.fit.x,S=a*t.fit.y;f.forEach((y,w)=>n.fillText(y,k,S+(w-(f.length-1)/2)*h*T));}let u=p;if(!u){let m=n.getImageData(0,0,i,a).data;u=new Float32Array(i*a);for(let h=0;h<i*a;h++)u[h]=m[h*4]/255;}let E=Math.max(1,Math.round(t.softness*i*.009)),b=Math.round(E*3+i*.018),R=K(u,i,a,E),v=K(u,i,a,b),d=0;for(let m=0;m<v.length;m++)v[m]>d&&(d=v[m]);let x=new Uint8Array(i*a*4);for(let m=0;m<a;m++)for(let h=0;h<i;h++){let M=m*i+h,T=((a-1-m)*i+h)*4;x[T]=R[M]*255,x[T+1]=Math.min(1,v[M]/(d||1)*1.15)*255,x[T+3]=255;}return {data:x,width:i,height:a}}var ie={text:"",fontFamily:"system-ui, sans-serif",fontWeight:900,uppercase:true,letterSpacing:-0.02,preset:"stage",softness:.6,melt:.9,warp:1.3,scale:1.5,speed:.35,grain:.045,cursorHeat:.5,image:null,fit:{x:.5,y:.5,width:.84,height:.62},origin:null,resolution:.62,seed:0,reveal:true,respectReducedMotion:true,paused:false},te=t=>t==="ripple"?{x:.5,y:1.04}:t==="interference"?{x:.5,y:1.02}:{x:.5,y:.5};function D(t,o){let r=o.preset??t?.preset??"stage",i=!t||o.preset!==void 0&&o.preset!==t.preset,a=H[r]??H.stage,n={...t??{...ie,...a,palette:a.palette,seed:Math.random()*100},...i?{...a,palette:a.palette}:{}};for(let f of Object.keys(o))if(!(o[f]===void 0||f==="preset"||f==="palette"||f==="fit"||f==="origin")){if(f==="image"){n.image=o.image??null;continue}n[f]=o[f];}return n.preset=r,o.palette!==void 0&&(n.palette=typeof o.palette=="string"?(H[o.palette]??H.stage).palette:o.palette),o.fit&&(n.fit={...n.fit,...o.fit}),o.origin===null?n.origin=null:o.origin&&(n.origin={...n.origin??te(n.pattern),...o.origin}),n}function ge(t,o={}){let r=D(null,o),i=()=>r.respectReducedMotion&&matchMedia("(prefers-reduced-motion: reduce)").matches,a=()=>{t.style.background=Y(r.palette);};a();let e=t.getContext("webgl",{antialias:false,premultipliedAlpha:false,alpha:false});if(!e)return {set(l){r=D(r,l),a();},replay(){},destroy(){},snapshot(){return ""},frameAt(){return t},get options(){return r}};let n,f,p,u={},E=(l,s)=>{let c=e.createShader(l);if(e.shaderSource(c,s),e.compileShader(c),!e.getShaderParameter(c,e.COMPILE_STATUS))throw new Error("thermal-wave: "+e.getShaderInfoLog(c));return c},b=l=>{let s=e.createTexture();return e.activeTexture(e.TEXTURE0+l),e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),s},R=()=>{n=e.createProgram(),e.attachShader(n,E(e.VERTEX_SHADER,J)),e.attachShader(n,E(e.FRAGMENT_SHADER,z)),e.linkProgram(n),e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let l=e.getAttribLocation(n,"a");e.enableVertexAttribArray(l),e.vertexAttribPointer(l,2,e.FLOAT,false,0,0);for(let s of ["uText","uPal","uRes","uMouse","uTime","uWarp","uScale","uMelt","uTextHeat","uHalo","uGrain","uReveal","uBg","uSeed","uOutline","uMouseAmt","uPattern","uOrigin"])u[s]=e.getUniformLocation(n,s);f=b(0),p=b(1),e.uniform1i(u.uText,0),e.uniform1i(u.uPal,1),v(),T();},v=()=>{e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,p),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,j(r.palette)),a();},d=null,x=null,m=async()=>{if(r.image===d)return;if(d=r.image,!d){x=null;return}let l=typeof d=="string"?Object.assign(new Image,{crossOrigin:"anonymous",src:d}):d;try{await l.decode(),x=l;}catch{x=null;}},h=()=>({text:r.text,fontFamily:r.fontFamily,fontWeight:r.fontWeight,uppercase:r.uppercase,letterSpacing:r.letterSpacing,softness:r.softness,fit:r.fit,image:r.image?x:null}),M=0,T=async(l=false)=>{let s=++M;await m();let c=h();if(c.image||await Z(c),s!==M||U)return;let g=ee(c,t.width/Math.max(1,t.height));e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,f),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,g.width,g.height,0,e.RGBA,e.UNSIGNED_BYTE,g.data),l&&(W=performance.now());},k=0,S=()=>{let l=Math.min(window.devicePixelRatio||1,1.5),s=r.resolution,c=Math.max(2,Math.round(t.clientWidth*l*s)),g=Math.max(2,Math.round(t.clientHeight*l*s));if(c===t.width&&g===t.height)return;t.width=c,t.height=g,e.viewport(0,0,c,g);let A=c/g;Math.abs(A-k)>.01&&(k=A,T());},y=new ResizeObserver(S);y.observe(t);let w=[.5,.5],F=[.5,.5],L=0,I=0,C=true,G=l=>{let s=t.getBoundingClientRect();F=[(l.clientX-s.left)/s.width,1-(l.clientY-s.top)/s.height],I=performance.now();};window.addEventListener("pointermove",G,{passive:true});let N=new IntersectionObserver(l=>{C=l[0].isIntersecting;});N.observe(t);let X=l=>{l.preventDefault();},B=()=>{R();};t.addEventListener("webglcontextlost",X),t.addEventListener("webglcontextrestored",B);let W=performance.now(),_=0,U=false,P=0,q=performance.now(),V=l=>{_=requestAnimationFrame(V);let s=Math.min(.05,(l-q)/1e3);q=l,!(!C||r.paused||document.hidden||e.isContextLost())&&(P+=s*(i()?0:r.speed),O(l));},O=(l,s)=>{let c=i(),g=s!==void 0;w=[w[0]+(F[0]-w[0])*.08,w[1]+(F[1]-w[1])*.08],L+=((l-I<1800?1:0)-L)*.04,e.uniform2f(u.uRes,t.width,t.height),e.uniform2f(u.uMouse,w[0],w[1]),e.uniform1f(u.uTime,P+3),e.uniform1f(u.uWarp,r.warp),e.uniform1f(u.uScale,r.scale),e.uniform1f(u.uMelt,r.melt),e.uniform1f(u.uTextHeat,r.textHeat),e.uniform1f(u.uHalo,r.halo),e.uniform1f(u.uGrain,r.grain),e.uniform1f(u.uReveal,g?s:c||!r.reveal?1:Math.min(1,(l-W)/2200)),e.uniform1f(u.uBg,r.backgroundHeat),e.uniform1f(u.uSeed,r.seed),e.uniform1f(u.uOutline,r.variant==="outline"?1:0),e.uniform1f(u.uMouseAmt,c||g?0:L*r.cursorHeat);let A=r.origin??te(r.pattern);e.uniform1f(u.uPattern,Math.max(0,$.indexOf(r.pattern))),e.uniform2f(u.uOrigin,A.x,1-A.y),e.drawArrays(e.TRIANGLES,0,3);};R(),S(),_=requestAnimationFrame(V);let re=["text","fontFamily","fontWeight","uppercase","letterSpacing","softness"];return {get options(){return r},set(l){let s=r;r=D(s,l),s.palette.join()!==r.palette.join()&&v(),s.resolution!==r.resolution&&(t.width=0,S());let c=s.text!==r.text;(re.some(g=>s[g]!==r[g])||s.image!==r.image||JSON.stringify(s.fit)!==JSON.stringify(r.fit))&&T(c||s.image!==r.image);},snapshot(l){let s=t.width,c=t.height;l&&l!==s&&(t.width=l,t.height=Math.round(l*c/s),e.viewport(0,0,t.width,t.height)),O(performance.now());let g=t.toDataURL("image/png");return t.width!==s&&(t.width=s,t.height=c,e.viewport(0,0,s,c)),g},frameAt(l,s=1,c,g){c&&g&&(t.width!==c||t.height!==g)&&(t.width=c,t.height=g,e.viewport(0,0,c,g));let A=P;return P=l*r.speed,O(performance.now(),Math.min(1,Math.max(0,s))),P=A,t},replay(){W=performance.now();},destroy(){U||(U=true,cancelAnimationFrame(_),y.disconnect(),N.disconnect(),window.removeEventListener("pointermove",G),t.removeEventListener("webglcontextlost",X),t.removeEventListener("webglcontextrestored",B),e.getExtension("WEBGL_lose_context")?.loseContext());}}}export{$ as a,H as b,Y as c,ge as d};