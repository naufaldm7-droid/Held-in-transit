// Mesin gambar: renderer, seragam bersama, tekstur prosedural di GPU, bahan, dan tahap akhir film.
import * as THREE from 'three';
export { THREE };
export const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), camp = (a, b, k) => a + (b - a) * k, halus = (x, a = 0, b = 1) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export function acakan(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = h => new THREE.Color(h);
export const S = { mutu: 1 };
const v3 = () => ({ value: V() }), n1 = (v = 0) => ({ value: v });
export const U = { uT: n1(), uMalam: n1(), uBasah: n1(), uHujan: n1(), uAngin: n1(.4), uKabut: { value: new THREE.Vector4(.5, .5, .6, .006) }, uMtr: v3(), uMtrW: v3(), uLA: v3(), uLB: v3(), uPeta: n1(null), uPetaR: { value: new THREE.Vector4() }, uAlb: n1(null), uNrm: n1(null), uRef: n1(null), uRefM: { value: new THREE.Matrix4() }, uRefOn: n1(), uKam: v3(), uKucing: v3() };
export const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
export const LANGIT = `
uniform vec3 uLA,uLB,uMtr,uMtrW;uniform float uMalam;
vec3 langitRata(vec3 d){float h=max(d.y,0.);vec3 c=mix(uLB,uLA,pow(h,.55));float m=max(dot(d,uMtr),0.);return c+uMtrW*(pow(m,6.)*.10+pow(m,60.)*.35);}`;
export let R, layar, sc, kam;
export function mulai(kanvas) {
  R = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false; R.autoClear = true;
  sc = new THREE.Scene(); kam = new THREE.PerspectiveCamera(58, 1, .06, S.mutu > 1 ? 900 : 620); bakar(); pascaSiap();
  return { R, sc, kam };
}
// ---------- tekstur larik, dihitung GPU sekali saat mulai ----------
export const L = { aspal: 0, paving: 1, tanah: 2, plester: 3, genteng: 4, kayu: 5, bata: 6, jendela: 7, toko: 8, rolling: 9, logam: 10, kaca: 11, batik: 12, kerikil: 13, beton: 14, polos: 15, NYALA: 20 };
export const UK = [2.4, 1.25, 2.4, 3, 1.6, 1.6, 1.6, 3.2, 4, 2, 2, 3, 1, 1.6, 3, 2];
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); quad.frustumCulled = false;
const oKam = new THREE.Camera(), oSc = new THREE.Scene(); oSc.add(quad);
export function lukis(mat, rt, lapis = 0) { quad.material = mat; R.setRenderTarget(rt, lapis); R.render(oSc, oKam); }
const vs = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export const penuh = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
function bakar() {
  const N = S.mutu > 1 ? 512 : 256, rt = [0, 1].map(() => { const r = new THREE.WebGLArrayRenderTarget(N, N, 16, { depthBuffer: false }); r.texture.wrapS = r.texture.wrapT = THREE.RepeatWrapping; r.texture.minFilter = THREE.LinearMipmapLinearFilter; r.texture.magFilter = THREE.LinearFilter; r.texture.generateMipmaps = false; return r; });
  const m = penuh(`precision highp float;varying vec2 vUv;uniform int uL;uniform float uMode;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 u,float P){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(u*P,P);P*=2.;a*=.5;}return s;}
vec2 cel(vec2 u,float P){vec2 p=u*P,i=floor(p),f=fract(p);float d=9.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P);vec2 o=g+.15+.7*vec2(h1(c),h1(c+9.7))-f;float l=dot(o,o);if(l<d){e=d;d=l;}else if(l<e)e=l;}return vec2(sqrt(d),sqrt(e)-sqrt(d));}
float kt(vec2 u,vec2 a,vec2 b){vec2 s=smoothstep(a-.006,a+.006,u)*(1.-smoothstep(b-.006,b+.006,u));return s.x*s.y;}
// kembali: warna, h = tinggi, k = kasar, e = nyala
vec3 B(vec2 u,out float h,out float k,out float e){e=0.;k=.9;float n=fb(u,4.),n2=fb(u+.37,8.),hal=vn(u*128.,128.);vec3 c=vec3(.5);h=n;
 if(uL==0){vec2 b=cel(u,64.);c=mix(vec3(.085,.088,.095),vec3(.15,.15,.155),n*.7+hal*.35);c*=.82+.3*smoothstep(.0,.5,b.x);float r=smoothstep(.45,.62,fb(u+.1,2.));c*=1.-.22*r;h=.35*b.x+.2*hal;k=.86;}
 else if(uL==1){vec2 q=u*6.;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),i=mod(floor(q),6.);float s=smoothstep(.0,.05,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));float t=h1(i+3.);c=mix(vec3(.36,.33,.30),vec3(.47,.36,.29),step(.72,t))*(.8+.3*t)*(.8+.35*n2);c=mix(vec3(.13,.12,.10),c,s);h=s*(.8+.1*t)+.12*hal;k=.82;}
 else if(uL==2){float g=smoothstep(.30,.52,n2);c=mix(vec3(.25,.19,.13)*(.7+.6*hal),vec3(.13,.20,.07)*(.6+.9*vn(u*vec2(90.,90.),90.)),g);h=n2*.7+hal*.5*g;k=.97;}
 else if(uL==3){c=vec3(.88)*(.86+.2*n);c*=mix(1.,.74,smoothstep(.55,.95,fb(u*vec2(1.,1.)+.6,6.)));c*=1.-.12*vn(u*vec2(40.,2.),40.);h=.4*n2+.1*hal;k=.93;}
 else if(uL==4){vec2 q=u*vec2(8.,8.);float b=floor(q.y);vec2 f=fract(q);float t=h1(vec2(mod(floor(q.x),8.),mod(b,8.)));float lk=.5+.5*cos((f.x-.5)*6.283);h=lk*.55+(1.-f.y)*.55;c=mix(vec3(.38,.15,.085),vec3(.52,.235,.13),t)*(.65+.5*n2);c=mix(c,vec3(.12,.13,.08),.55*smoothstep(.5,.8,n));c*=.55+.45*smoothstep(0.,.18,f.y)*(.6+.4*lk);k=.85;}
 else if(uL==5){vec2 q=u*vec2(6.,1.);float i=floor(q.x);float f=fract(q.x);float s=smoothstep(0.,.04,min(f,1.-f));float g=vn(vec2(u.x*96.,u.y*4.+i*3.),96.)*.6+vn(vec2(u.x*192.,u.y*8.),192.)*.4;c=mix(vec3(.18,.10,.055),vec3(.40,.245,.14),g)*(.75+.4*h1(vec2(i,2.)));c*=.35+.65*s;h=s+.25*g;k=.78;}
 else if(uL==6){vec2 q=u*vec2(6.,14.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),i=mod(floor(q),vec2(6.,14.));float s=smoothstep(0.,.07,f.x)*smoothstep(1.,.93,f.x)*smoothstep(0.,.14,f.y)*smoothstep(1.,.86,f.y);c=mix(vec3(.42,.38,.33),mix(vec3(.36,.15,.09),vec3(.55,.27,.16),h1(i)),s)*(.75+.4*n2);h=s*.8+.2*hal;k=.92;float p=smoothstep(.52,.6,n);c=mix(c,vec3(.74,.70,.62)*(.8+.3*n2),p);h=mix(h,1.1,p);}
 else if(uL==7){c=vec3(.88)*(.86+.2*n);h=.5;float kus=kt(u,vec2(.25,.24),vec2(.75,.80)),kc=kt(u,vec2(.375,.28),vec2(.625,.76));vec3 ky=vec3(.12,.21,.16)*(.8+.4*n2);if(kus>.5){float lv=fract(u.y*44.);c=ky*(.5+.6*lv);h=.7+.25*lv;k=.6;float bt=min(min(abs(u.x-.262),abs(u.x-.738)),min(abs(u.x-.365),abs(u.x-.635)));if(bt<.013||abs(u.y-.27)<.012||abs(u.y-.775)<.012||abs(u.y-.52)<.010){c=ky*1.25;h=1.;}}
  if(kc>.5){float g=min(abs(u.x-.5),min(abs(u.y-.44),abs(u.y-.60)));float a=step(.011,g);c=mix(ky*1.4,vec3(.035,.045,.055),a);h=mix(.95,.3,a);k=mix(.6,.08,a);e=a*(.45+.55*smoothstep(.25,.7,u.y));}c*=1.-.35*kt(u,vec2(.23,.20),vec2(.77,.235));if(u.y>.235&&u.y<.25&&u.x>.23&&u.x<.77){c=vec3(.75);h=1.2;}}
 else if(uL==8){float bk=kt(u,vec2(.06,.0),vec2(.94,.86));c=vec3(.88)*(.86+.2*n);h=1.;if(bk>.5){float rk=fract(u.y*5.2);vec2 i=vec2(floor(u.x*26.),floor(u.y*5.2));float t=h1(i);vec3 w=.5+.5*cos(6.283*(t+vec3(0.,.33,.67)));float br=step(.12,rk)*step(rk,.45+.5*h1(i+5.))*step(.1,fract(u.x*26.));w=mix(vec3(dot(w,vec3(.333))),w,.42)*vec3(1.05,.95,.8);c=mix(vec3(.10,.075,.05),w*w*.42+.03,br);h=.1+.2*br;k=.7;e=.35+.65*br*.6+.3*smoothstep(.4,.8,u.y);if(u.x<.15||u.x>.85){float ln=fract(u.x*60.);c=vec3(.20,.27,.25)*(.6+.5*ln);e=0.;h=.6+.3*ln;}if(u.y<.10){c=vec3(.24,.17,.11);e*=.3;}}if(u.y>.86&&u.y<.885){c*=.5;h=.6;}}
 else if(uL==9){float f=fract(u.y*18.);c=vec3(.62)*(.75+.35*n2)*(.7+.4*f);c=mix(c,vec3(.33,.17,.09),.7*smoothstep(.56,.75,n));h=.5+.5*sin(f*6.283);k=.55;}
 else if(uL==10){c=vec3(.86)*(.9+.14*n);c=mix(c,vec3(.30,.16,.09),.28*smoothstep(.7,.85,fb(u+.2,8.)));h=.3*n;k=.42;}
 else if(uL==11){float g=min(min(u.x,1.-u.x),min(u.y,1.-u.y));float a=step(.035,g)*step(.02,abs(u.y-.3));c=mix(vec3(.42,.43,.44),vec3(.05,.075,.09),a);h=1.-a;k=mix(.5,.06,a);e=a*(.35+.65*vn(u*6.,6.))*step(.3,u.y);}
 else if(uL==12){vec2 q=fract(u*4.)-.5;float d=9.;for(int i=0;i<4;i++){float s=i<2?1.:-1.;vec2 d1=normalize(vec2(1.,s))*(mod(float(i),2.)<.5?1.:-1.);vec2 p=q-d1*.25;vec2 r=vec2(dot(p,d1),dot(p,vec2(-d1.y,d1.x)));d=min(d,length(r*vec2(1.,1.9))-.20);}c=mix(vec3(.80,.66,.42),vec3(.20,.09,.05),smoothstep(.01,-.01,d));c=mix(c,vec3(.80,.66,.42),smoothstep(.012,.0,abs(d+.07)-.012));c*=.85+.2*hal;h=.2*hal;k=.95;}
 else if(uL==13){vec2 b=cel(u,14.);c=mix(vec3(.13,.12,.11),vec3(.40,.37,.34)*(.6+.6*vn(u*14.,14.)),smoothstep(.02,.22,b.y));h=1.-b.x;k=.9;}
 else if(uL==14){c=vec3(.56,.55,.52)*(.75+.4*n);c*=1.-.25*smoothstep(.6,.8,n2);h=.3*n2+.15*hal;k=.9;}
 else {c=vec3(.92)*(.95+.08*n);h=.15*hal;k=.7;}
 return c;}
void main(){float h,k,e,hx,hy,kk,ee;vec3 c=B(vUv,h,k,e);if(uMode<.5){gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),k);return;}
 float d=1./${N}.;B(vUv+vec2(d,0.),hx,kk,ee);B(vUv+vec2(0.,d),hy,kk,ee);vec2 g=vec2(h-hx,h-hy)*2.2;gl_FragColor=vec4(g*.5+.5,clamp(.55+.45*h,0.,1.),e);}`, { uL: n1(0), uMode: n1(0) });
  for (let j = 0; j < 2; j++) for (let i = 0; i < 16; i++) { m.uniforms.uL.value = i; m.uniforms.uMode.value = j; m.uniformsNeedUpdate = true; lukis(m, rt[j], i); }
  R.setRenderTarget(null); const gl = R.getContext(); for (const r of rt) { const t = R.properties.get(r.texture).__webglTexture; R.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, 1000); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT); const x = R.extensions.get('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(S.mutu > 1 ? 6 : 2, R.capabilities.getMaxAnisotropy())); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); R.state.unbindTexture(); }
  U.uAlb.value = rt[0].texture; U.uNrm.value = rt[1].texture; m.dispose();
}
// ---------- bahan bersama: PBR + peta cahaya kota + basah + kabut ----------
const FRAG = `
precision highp sampler2DArray;
uniform sampler2DArray uAlb,uNrm;uniform sampler2D uPeta,uRef;uniform vec4 uPetaR,uKabut;uniform mat4 uRefM;uniform float uT,uBasah,uHujan,uRefOn;uniform vec3 uKucing;
varying vec3 vWp;varying vec2 vUvT;varying float vLap;
${LANGIT}${NOISE}
vec3 nW;float gen,eMask;`;
export function bahan(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !!o.warna, roughness: o.kasar ?? .9, metalness: 0, side: o.dua ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.tembus, depthWrite: !o.tembus });
  m.defines = { ...m.defines, ...(o.def || {}) }; if (o.larik) m.defines.LARIK = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT,uAngin,uHujan;uniform vec3 uKucing;varying vec3 vWp;varying vec2 vUvT;varying float vLap;\n#ifdef LARIK\nattribute float lapis;\n#endif\n${o.vP || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.v || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWp=(modelMatrix*wp_).xyz;\n#ifdef LARIK\nvUvT=uv;vLap=lapis;\n#else\nvUvT=vec2(0.);vLap=15.;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG}\n${o.fP || ''}`)
      .replace('#include <map_fragment>', `gen=0.;eMask=0.;float nyala=0.;float kr=roughness;vec2 nXY=vec2(0.);float aoT=1.;
#ifdef LARIK
 float lp=vLap;if(lp>19.5){nyala=1.;lp=15.;}lp=floor(lp+.5);vec4 A=texture(uAlb,vec3(vUvT,lp)),Nn=texture(uNrm,vec3(vUvT,lp));diffuseColor.rgb*=A.rgb*A.rgb;kr=A.a;nXY=(Nn.xy-.5)*2.;aoT=mix(1.,Nn.z,.7);eMask=Nn.w;
#endif
${o.f || ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=kr;`)
      .replace('#include <normal_fragment_maps>', `
#ifdef LARIK
 {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUvT),s1=dFdy(vUvT);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);normal=normalize(normal+(T*nXY.x+B*nXY.y)*sc*${(o.lekuk ?? 1.1).toFixed(2)});}
#endif
 nW=normalize((vec4(normal,0.)*viewMatrix).xyz);${o.fN || ''}
 {float up=smoothstep(.55,.95,nW.y);float g=0.;
#ifdef LARIK
 if(vWp.y<.4&&vLap<13.5&&up>.5){g=smoothstep(.50,.66,vn(vWp.xz*.22)+.12*vn(vWp.xz*1.3))*smoothstep(.15,.9,uBasah);}
#endif
 gen=g;float b=uBasah*up;diffuseColor.rgb*=mix(1.,.62,b);roughnessFactor=mix(mix(roughnessFactor,.42,b),.045,g);
 if(g>.02){vec2 rp=vec2(0.);if(uHujan>.05){vec2 c=vWp.xz*3.;for(int i=0;i<2;i++){vec2 id=floor(c),f=fract(c)-.5;float t=fract(uT*1.3+h1(id));float r=length(f-(h2(id)-.5)*.5);rp+=normalize(f+1e-4)*sin(r*42.-t*22.)*smoothstep(.5*t+.06,.5*t,r)*(1.-t)*.35*uHujan;c=c*1.37+3.3;}}nW=normalize(mix(nW,vec3(rp.x,1.,rp.y),g));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}}`)
      .replace('#include <emissivemap_fragment>', `
#ifdef LARIK
 {vec2 id=floor(vUvT);float lq=floor(vLap+.5);float on=step(lq>10.5?.55:(lq>7.5?.25:.38),h1(id+floor(vWp.xz*.02)*3.1+lq));vec3 hangat=mix(vec3(1.,.56,.22),vec3(1.,.78,.5),h1(id+2.7));if(vLap>7.5&&vLap<8.5)hangat*=diffuseColor.rgb*5.+.18;totalEmissiveRadiance+=hangat*eMask*on*uMalam*1.25;
 if(nyala>.5)totalEmissiveRadiance+=vColor.rgb*(.12+uMalam*3.2);}
#endif
${o.fE || ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 {vec4 pl=texture2D(uPeta,(vWp.xz+nW.xz*.8-uPetaR.xy)*uPetaR.zw);float y=max(vWp.y,0.);float ao=mix(1.,pl.a,exp(-y*.33))*aoT;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,aoT,.5);
 float dn=.45+.55*clamp(nW.y*sign(3.6-y)+.35,0.,1.);reflectedLight.indirectDiffuse+=pl.rgb*pl.rgb*uMalam*2.6*exp(-pow(max(y-2.6,0.),2.)*.05)*dn*diffuseColor.rgb*aoT;
 // pantulan warna tanah: cahaya global sederhana
 float bw=clamp(.5-.5*nW.y,0.,1.)*exp(-y*.18);reflectedLight.indirectDiffuse+=uMtrW*max(uMtr.y,0.)*vec3(.30,.24,.18)*bw*pl.a*diffuseColor.rgb*.55;}`)
      .replace('#include <opaque_fragment>', `
 {vec3 E=normalize(cameraPosition-vWp);float Fr=pow(clamp(1.-dot(E,nW),0.,1.),5.);vec3 Rr=reflect(-E,nW);Rr.y=abs(Rr.y);float gk=1.-roughnessFactor;vec3 lk=langitRata(Rr);
 float cam_=clamp((.04+.96*Fr)*gk*gk*1.3,0.,.92);
#ifdef LARIK
 if(uRefOn>.5&&gen>.02&&abs(vWp.y)<.3){vec4 rc=uRefM*vec4(vWp,1.);vec2 ru=rc.xy/rc.w+nW.xz*.05;lk=texture2D(uRef,clamp(ru,.002,.998)).rgb;}
 cam_=max(cam_,gen*(.12+.75*Fr));
#endif
 lk*=${(o.pantul ?? 1).toFixed(2)};outgoingLight=mix(outgoingLight,lk,cam_);}
${o.fA || ''}
#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', KABUT + '\nif(!(dot(gl_FragColor.rgb,vec3(1.))<3e4))gl_FragColor.rgb=uKabut.rgb;gl_FragColor.rgb=max(gl_FragColor.rgb,0.);');
  };
  m.customProgramCacheKey = () => JSON.stringify([o.larik, o.v, o.f, o.fN, o.fE, o.fA, o.vP, o.fP, o.lekuk, o.pantul, o.def]);
  return m;
}
export const KABUT = `{vec3 dv=vWp-cameraPosition;float d=length(dv);vec3 rd=dv/d;float ht=exp(-max(min(vWp.y,cameraPosition.y),0.)*.045);float f=1.-exp(-pow(d*uKabut.w,1.25)*ht);float m=max(dot(rd,uMtr),0.);vec3 kc=uKabut.rgb+uMtrW*(pow(m,8.)*.22);vec4 pk=texture2D(uPeta,(vWp.xz-uPetaR.xy)*uPetaR.zw);kc+=pk.rgb*pk.rgb*uMalam*.10;gl_FragColor.rgb=mix(gl_FragColor.rgb,kc,clamp(f,0.,1.));}`;
export const uKabutan = 'uniform sampler2D uPeta;uniform vec4 uPetaR,uKabut;varying vec3 vWp;';
// ---------- tahap akhir: bloom, DoF lensa tipis, motion blur, berkas matahari, warna ----------
let rtS, rtA = [], rtB = [], rtRef, mTurun, mNaik, mAkhir; const kamRef = new THREE.PerspectiveCamera(), VPs = new THREE.Matrix4(), VP = new THREE.Matrix4();
export const F = { fokus: 3, buka: 0, gerak: .5, malam: 0, vin: 1, jenuh: 1, hangat: 0, sorot: V(.5, .5, 0), kilat: 0, gelap: 0, pita: 0 };
function pascaSiap() {
  mTurun = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float amb;void main(){vec3 c=vec3(0.);c+=min(texture2D(t,vUv+px*vec2(-1.,-1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(1.,-1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(-1.,1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(1.,1.)).rgb,40.);c*=.25;if(amb>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(amb,amb*2.6,l);}gl_FragColor=vec4(c,1.);}`, { t: n1(null), px: { value: new THREE.Vector2() }, amb: n1(0) });
  mNaik = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(t,vUv+px*vec2(cos(a),sin(a))*1.5).rgb*2.;c+=texture2D(t,vUv+px*vec2(cos(a+.785),sin(a+.785))*1.5).rgb;}gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`, { t: n1(null), b: n1(null), px: { value: new THREE.Vector2() }, k: n1(.9) });
  mAkhir = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t,q,bl,dp;uniform vec2 px;uniform float fokus,buka,gerak,uT,uMalam,vin,jenuh,hangat,kilat,gelap,dekat,jauh,pita,asp;uniform vec3 sorot,sorotW;uniform mat4 iVP,VPs;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float z=texture2D(dp,vUv).r;float d=dekat*jauh/(jauh-z*(jauh-dekat));vec3 c=texture2D(t,vUv).rgb;
 if(gerak>.01){vec4 w=iVP*vec4(vUv*2.-1.,z*2.-1.,1.);w/=w.w;vec4 p=VPs*w;vec2 v=(vUv-(p.xy/p.w*.5+.5))*gerak*smoothstep(fokus+.45,fokus+1.6,d);v=clamp(v,-.035,.035);if(dot(v,v)>1e-7){float j=h(gl_FragCoord.xy+fract(uT));for(int i=1;i<5;i++)c+=texture2D(t,vUv-v*(float(i)-j)*.25).rgb;c/=5.;}}
 // lensa tipis: lingkar kabur ~ |1/fokus - 1/jarak|
 float coc=clamp(abs(1./fokus-1./d)*fokus*buka,0.,1.);if(coc>.02){vec3 b=vec3(0.);float n=0.;for(int i=0;i<8;i++){float a=float(i)*2.4+h(gl_FragCoord.xy)*6.28;float r=sqrt(float(i)+.5)*.36;b+=texture2D(q,vUv+vec2(cos(a),sin(a)*asp)*r*coc*.011).rgb;n+=1.;}c=mix(c,b/n,smoothstep(.02,.35,coc));}
 vec3 B=texture2D(bl,vUv).rgb;c+=B*mix(.10,.34,uMalam);
 if(sorot.z>.01){vec2 s=(sorot.xy-vUv)/9.;vec2 p=vUv+s*h(gl_FragCoord.xy+uT);float a=0.;for(int i=0;i<8;i++){a+=smoothstep(.9995,1.,texture2D(dp,p).r)*(1.-float(i)*.09);p+=s;}c+=sorotW*a*.0075*sorot.z;}
 c*=mix(1.18,1.55,uMalam);c=aces(c);float l=dot(c,vec3(.299,.587,.114));
 // teal di bayangan, jingga di terang
 c=mix(c,c*vec3(.86,1.,1.10),(1.-smoothstep(.0,.5,l))*mix(.45,.8,uMalam));c=mix(c,c*vec3(1.07,1.005,.90),smoothstep(.3,.95,l)*(.6+hangat));c=mix(vec3(l),c,jenuh);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);
 vec2 o=vUv-.5;o.x*=mix(1.,.8,step(1.,asp));c*=1.-vin*smoothstep(.28,.92,length(o))*.62;c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*mix(.018,.034,uMalam);c+=kilat;c*=1.-gelap;c*=1.-smoothstep(.5-pita-.002,.5-pita,abs(vUv.y-.5))*step(.004,pita);gl_FragColor=vec4(c,1.);}`,
    { t: n1(null), q: n1(null), bl: n1(null), dp: n1(null), px: { value: new THREE.Vector2() }, fokus: n1(3), buka: n1(0), gerak: n1(0), uT: U.uT, uMalam: U.uMalam, vin: n1(1), jenuh: n1(1), hangat: n1(0), kilat: n1(0), gelap: n1(0), dekat: n1(.06), jauh: n1(620), pita: n1(0), asp: n1(1), sorot: { value: F.sorot }, sorotW: U.uMtrW, iVP: { value: new THREE.Matrix4() }, VPs: { value: VPs } });
}
export function ukuran(w, h, skala) {
  const a = Math.max(2, Math.round(w * skala)), b = Math.max(2, Math.round(h * skala)); R.setPixelRatio(1); R.setSize(w, h, false); R.domElement.width = Math.round(w * Math.min(devicePixelRatio, 1.5)); R.domElement.height = Math.round(h * Math.min(devicePixelRatio, 1.5)); R.setViewport(0, 0, R.domElement.width, R.domElement.height);
  for (const r of [rtS, rtRef, ...rtA, ...rtB]) r?.dispose(); const o = { type: THREE.HalfFloatType, depthBuffer: false };
  rtS = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples: S.mutu > 0 ? 4 : 0, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) });
  { const gl = R.getContext(), cek = () => { R.setRenderTarget(rtS); const o = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; R.setRenderTarget(null); return o; }; if (!cek()) { rtS.dispose(); rtS = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); if (!cek()) { rtS.dispose(); o.type = THREE.UnsignedByteType; rtS = new THREE.WebGLRenderTarget(a, b, { depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); } } }
  rtA = []; rtB = []; for (let i = 0, x = a >> 1, y = b >> 1; i < 6; i++, x >>= 1, y >>= 1) { rtA.push(new THREE.WebGLRenderTarget(Math.max(2, x), Math.max(2, y), o)); rtB.push(new THREE.WebGLRenderTarget(Math.max(2, x), Math.max(2, y), o)); }
  rtRef = new THREE.WebGLRenderTarget(Math.max(2, a >> 2), Math.max(2, b >> 2), { type: THREE.HalfFloatType }); U.uRef.value = rtRef.texture; kam.aspect = w / h; kam.updateProjectionMatrix();
}
const bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), bidang = new THREE.Plane();
export function gambar(cermin, bayang) {
  R.info.reset(); kam.updateMatrixWorld(); R.shadowMap.needsUpdate = bayang; U.uKam.value.copy(kam.position);
  if (cermin && S.mutu > 0) { // pantulan planar di genangan
    U.uRefOn.value = 0; kamRef.copy(kam, false); const p = kam.position, d = V(0, 0, -1).applyQuaternion(kam.quaternion), a = V(p.x, -p.y, p.z); kamRef.position.copy(a); kamRef.up.set(0, 1, 0).applyQuaternion(kam.quaternion); kamRef.up.y *= -1; kamRef.lookAt(a.x + d.x, a.y - d.y, a.z + d.z); kamRef.updateMatrixWorld(); kamRef.projectionMatrix.copy(kam.projectionMatrix); kamRef.layers.set(0); U.uRefM.value.copy(bias).multiply(kamRef.projectionMatrix).multiply(kamRef.matrixWorldInverse);
    U.uRef.value = rtB[5].texture; R.setRenderTarget(rtRef); R.render(sc, kamRef); U.uRef.value = rtRef.texture; U.uRefOn.value = 1; R.shadowMap.needsUpdate = false;
  } else U.uRefOn.value = 0;
  R.setRenderTarget(rtS); R.render(sc, kam);
  const T = mTurun.uniforms; for (let i = 0; i < 6; i++) { const s = i === 0 ? rtS : i === 1 ? rtA[0] : rtA[i - 1]; T.t.value = s.texture; T.px.value.set(.5 / s.width, .5 / s.height).multiplyScalar(i ? 2 : 1); T.amb.value = i === 1 ? camp(1.05, .55, U.uMalam.value) : 0; lukis(mTurun, rtA[i]); }
  const N = mNaik.uniforms; for (let i = 4; i >= 1; i--) { const s = i === 4 ? rtA[5] : rtB[i + 1]; N.t.value = s.texture; N.b.value = rtA[i].texture; N.px.value.set(1 / s.width, 1 / s.height); lukis(mNaik, rtB[i]); }
  const u = mAkhir.uniforms; VP.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); u.iVP.value.copy(VP).invert(); u.t.value = rtS.texture; u.dp.value = rtS.depthTexture; u.q.value = rtA[0].texture; u.bl.value = rtB[1].texture; u.fokus.value = F.fokus; u.buka.value = F.buka; u.gerak.value = F.gerak; u.vin.value = F.vin; u.jenuh.value = F.jenuh; u.hangat.value = F.hangat; u.kilat.value = F.kilat; u.gelap.value = F.gelap; u.pita.value = F.pita; u.asp.value = kam.aspect; u.dekat.value = kam.near; u.jauh.value = kam.far;
  const m = V().copy(U.uMtr.value).multiplyScalar(500).add(kam.position).project(kam), hdp = V(0, 0, -1).applyQuaternion(kam.quaternion).dot(U.uMtr.value); F.sorot.set(m.x * .5 + .5, m.y * .5 + .5, hdp > 0 ? halus(hdp, .2, .75) * (F.kSorot ?? 1) : 0);
  lukis(mAkhir, null); VPs.copy(VP);
}
