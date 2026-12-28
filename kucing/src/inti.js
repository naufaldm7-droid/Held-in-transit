// Mesin gambar: renderer, seragam bersama, tekstur prosedural di GPU, bahan, dan tahap akhir film.
import * as THREE from 'three';
export { THREE };
export const jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), camp = (a, b, k) => a + (b - a) * k, halus = (x, a = 0, b = 1) => { x = jepit((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export function acakan(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = h => new THREE.Color(h);
export const S = { mutu: 1 };
const v3 = () => ({ value: V() }), n1 = (v = 0) => ({ value: v });
export const U = { uT: n1(), uMalam: n1(), uBasah: n1(), uHujan: n1(), uAngin: n1(.4), uKabut: { value: new THREE.Vector4(.5, .5, .6, .006) }, uMtr: v3(), uMtrW: v3(), uLA: v3(), uLB: v3(), uPeta: n1(null), uPetaR: { value: new THREE.Vector4() }, uAlb: n1(null), uNrm: n1(null), uRef: n1(null), uRefM: { value: new THREE.Matrix4() }, uRefOn: n1(), uKam: v3(), uKucing: v3(), uLampu: n1(), uEnv: n1(null), uEnvP: v3(), uEnvOn: n1(), uNoda: n1(null) };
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
  R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = S.mutu > 1 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false; R.autoClear = true;
  sc = new THREE.Scene(); kam = new THREE.PerspectiveCamera(58, 1, .06, S.mutu > 1 ? 900 : 620); bakar(); pascaSiap();
  return { R, sc, kam };
}
// ---------- tekstur larik, dihitung GPU sekali saat mulai ----------
export const L = { aspal: 0, paving: 1, tanah: 2, plester: 3, genteng: 4, kayu: 5, bata: 6, jendela: 7, toko: 8, rolling: 9, logam: 10, kaca: 11, batik: 12, kerikil: 13, beton: 14, polos: 15, pandu: 16, titik: 17, keramik: 18, lantai: 19, tegel: 20, kemasan: 21, kulit: 22, selokan: 23, seng: 24, kanvas: 25, cat: 26, retak: 27, marka: 28, kisi: 29, kusam: 30, andesit: 31, heks: 32, gelombang: 33, ukir: 34, cor: 35, buku: 36, rumput: 37, pasir: 38, asbes: 39, NYALA: 40, HANGAT: 64, PUTIH: 128, REDUP: 192 };
export const NL = 40;
export const UK = [2.4, 1.26, 2.4, 3, 1.6, 1.6, 1.6, 3.2, 4, 2, 2, 3, 1, 1.6, 3, 2, .6, .6, 1.2, 1.2, .8, 1, .9, .6, 1.2, 1, 1, 3.6, 1.2, 1, 3.4, 1.2, 1.2, 2.4, 1.6, 4.8, 1.2, 2, 2.2, 1.2];
export const ukl = l => UK[l >= 40 ? 15 : l];
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), null); quad.frustumCulled = false;
const oKam = new THREE.Camera(), oSc = new THREE.Scene(); oSc.add(quad);
export function lukis(mat, rt, lapis = 0) { quad.material = mat; R.setRenderTarget(rt, lapis); R.render(oSc, oKam); }
const vs = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export const penuh = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
function bakar() {
  const N = [288, 448, 640][S.mutu], rt = [0, 1].map(() => { const r = new THREE.WebGLArrayRenderTarget(N, N, NL, { depthBuffer: false }); r.texture.wrapS = r.texture.wrapT = THREE.RepeatWrapping; r.texture.minFilter = THREE.LinearMipmapLinearFilter; r.texture.magFilter = THREE.LinearFilter; r.texture.generateMipmaps = false; return r; });
  const m = penuh(`precision highp float;varying vec2 vUv;uniform int uL;uniform float uMode;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float vnp(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 u,float P){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(u*P,P);P*=2.;a*=.5;}return s;}
vec2 cel(vec2 u,float P){vec2 p=u*P,i=floor(p),f=fract(p);float d=9.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P);vec2 o=g+.15+.7*vec2(h1(c),h1(c+9.7))-f;float l=dot(o,o);if(l<d){e=d;d=l;}else if(l<e)e=l;}return vec2(sqrt(d),sqrt(e)-sqrt(d));}
float kt(vec2 u,vec2 a,vec2 b){vec2 s=smoothstep(a-.006,a+.006,u)*(1.-smoothstep(b-.006,b+.006,u));return s.x*s.y;}
// kembali: warna, h = tinggi, k = kasar, e = nyala
vec3 B(vec2 u,out float h,out float k,out float e){e=0.;k=.9;float n=fb(u,4.),n2=fb(u+.37,8.),hal=vn(u*128.,128.);vec3 c=vec3(.5);h=n;
 if(uL==0){vec2 b=cel(u,64.);c=mix(vec3(.085,.088,.095),vec3(.15,.15,.155),n*.7+hal*.35);c*=.82+.3*smoothstep(.0,.5,b.x);float r=smoothstep(.45,.62,fb(u+.1,2.));c*=1.-.22*r;h=.35*b.x+.2*hal;k=.86;}
 else if(uL==1){vec2 q=u*12.,i0=floor(q),f0=fract(q);float m=mod(i0.x-i0.y,4.);vec2 id,ab;if(m<.5){id=i0;ab=f0;}else if(m<1.5){id=i0-vec2(1.,0.);ab=vec2(1.+f0.x,f0.y);}else if(m<2.5){id=i0-vec2(0.,1.)+vec2(0.,.0);ab=vec2(1.+f0.y,f0.x);}else{id=i0;ab=f0.yx;}id=mod(id,12.);float ed=min(min(ab.x,2.-ab.x),min(ab.y,1.-ab.y));ed+=(vn(u*60.,60.)-.5)*.07;float s=smoothstep(.02,.13,ed);float t=h1(id+3.),t2=h1(id+7.7);c=mix(mix(vec3(.36,.185,.135),vec3(.285,.150,.115),t2),mix(vec3(.42,.235,.165),vec3(.235,.19,.175),step(.80,t2)),step(.55,t))*(.74+.38*t2)*(.76+.42*n2)*(.86+.26*hal);c=mix(vec3(.105,.095,.08)*(.7+.7*n2),c,s);float lm=(1.-s)*smoothstep(.48,.62,fb(u+.31,3.));c=mix(c,vec3(.10,.135,.055),lm*.7);c*=1.-.32*smoothstep(.56,.8,fb(u+.21,3.));float cp=step(.86,h1(id+9.))*smoothstep(.55,.32,length(ab-vec2(2.*step(.5,h1(id+2.)),step(.5,h1(id+6.)))));vec2 mr=vec2(h1(id+1.)-.5,h1(id+4.)-.5);h=s*(.58+.34*t2)+s*dot(vec2(ab.x*.5,ab.y)-.5,mr)*.7+.14*hal-.45*cp;c=mix(c,vec3(.20,.15,.12)*(.7+.5*hal),cp*.8);k=mix(.96,.80,s);}
 else if(uL==2){float g=smoothstep(.30,.52,n2);c=mix(vec3(.25,.19,.13)*(.7+.6*hal),vec3(.13,.20,.07)*(.6+.9*vn(u*vec2(90.,90.),90.)),g);h=n2*.7+hal*.5*g;k=.97;}
 else if(uL==3){c=vec3(.88)*(.86+.2*n);c*=mix(1.,.74,smoothstep(.55,.95,fb(u*vec2(1.,1.)+.6,6.)));c*=1.-.12*vn(u*vec2(40.,2.),40.);h=.4*n2+.1*hal;k=.93;}
 else if(uL==4){vec2 q=u*vec2(8.,8.);float b=floor(q.y);vec2 f=fract(q);float t=h1(vec2(mod(floor(q.x),8.),mod(b,8.)));float lk=.5+.5*cos((f.x-.5)*6.283);h=lk*.55+(1.-f.y)*.55;c=mix(vec3(.38,.15,.085),vec3(.52,.235,.13),t)*(.65+.5*n2);c=mix(c,vec3(.12,.13,.08),.55*smoothstep(.5,.8,n));c*=.55+.45*smoothstep(0.,.18,f.y)*(.6+.4*lk);k=.85;}
 else if(uL==5){vec2 q=u*vec2(6.,1.);float i=floor(q.x);float f=fract(q.x);float s=smoothstep(0.,.04,min(f,1.-f));float g=vn(vec2(u.x*96.,u.y*4.+i*3.),96.)*.6+vn(vec2(u.x*192.,u.y*8.),192.)*.4;c=mix(vec3(.30,.215,.155),vec3(.74,.575,.43),g)*(.75+.4*h1(vec2(i,2.)));c*=.35+.65*s;h=s+.25*g;k=.78;}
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
 else if(uL==16||uL==17){vec2 q=fract(u*2.),i=mod(floor(u*2.),2.);vec2 e=min(q,1.-q);float s=smoothstep(.012,.035,min(e.x,e.y));float t=h1(i+2.);float b;if(uL==16){float y=fract(q.y*4.)-.5;b=smoothstep(.27,.17,abs(y))*smoothstep(.06,.11,q.x)*smoothstep(.94,.89,q.x);}else{vec2 y=fract(q*5.)-.5;b=smoothstep(.31,.2,length(y));}
  c=vec3(.60,.375,.055)*(.72+.2*t)*(.72+.5*n2);c=mix(c,vec3(.33,.27,.16),.55*smoothstep(.5,.75,fb(u+.4,6.)));c*=1.+.22*b;c=mix(vec3(.10,.09,.075),c,s);h=s*(.42+.05*hal)+.42*b;k=mix(.92,.72,b);}
 else if(uL==18){vec2 q=u*vec2(4.,6.);vec2 f=fract(q),i=mod(floor(q),vec2(4.,6.));vec2 e=min(f,1.-f)*vec2(1.5,1.);float s=smoothstep(.015,.045,min(e.x,e.y));c=vec3(.86)*(.88+.14*h1(i+1.))*(.95+.08*n);c=mix(vec3(.30,.28,.25),c,s);c*=1.-.25*smoothstep(.6,.85,n2)*(1.-u.y*.6);h=s*.8;k=mix(.9,.16,s);}
 else if(uL==19){vec2 q=u*2.;vec2 f=fract(q),i=mod(floor(q),2.);vec2 e=min(f,1.-f);float s=smoothstep(.004,.012,min(e.x,e.y));float sp=h1(floor(u*190.));c=mix(vec3(.60,.575,.53),vec3(.70,.67,.62),h1(i+4.))*(.90+.16*n);c=mix(c,vec3(.28,.25,.23),step(.90,sp)*.55);c=mix(c,vec3(.92),step(sp,.06)*.4);c=mix(vec3(.22),c,s);h=s*.5;k=mix(.9,.14+.10*n2,s);}
 else if(uL==20){vec2 q=u*4.;vec2 i=mod(floor(q),4.),f=fract(q)-.5;float s=smoothstep(.495,.480,max(abs(f.x),abs(f.y)));vec2 a=abs(f);float d1=a.x+a.y,r=length(f),r2=length(a-.5);vec3 kr=vec3(.68,.60,.46),mr=vec3(.38,.11,.07),ab=vec3(.17,.20,.21);c=kr;c=mix(c,ab,smoothstep(.012,-.012,d1-.42));c=mix(c,kr,smoothstep(.012,-.012,d1-.33));c=mix(c,mr,smoothstep(.012,-.012,r-.17));c=mix(c,kr,smoothstep(.012,-.012,r-.07));c=mix(c,mr,smoothstep(.012,-.012,r2-.20));c=mix(c,ab,smoothstep(.012,-.012,r2-.10));c*=(.82+.2*h1(i))*(.86+.24*n2);c=mix(vec3(.14,.12,.10),c,s);h=s*.5;k=mix(.9,.28+.2*n2,s);}
 else if(uL==21){vec2 q=u*8.;vec2 i=floor(q),f=fract(q);float t=h1(i+1.3),t2=h1(i+5.1),t3=h1(i+9.4);vec3 a=t<.17?vec3(.42,.035,.03):t<.32?vec3(.62,.36,.04):t<.45?vec3(.055,.10,.26):t<.58?vec3(.05,.19,.09):t<.72?vec3(.58,.50,.36):t<.84?vec3(.20,.10,.05):vec3(.50,.17,.05);vec3 b=t2<.55?vec3(.78,.72,.58):t2<.75?vec3(.72,.46,.08):t2<.88?vec3(.46,.05,.04):vec3(.10,.14,.24);a*=.75+.5*t3;float lb=step(.22+.2*t3,f.y)*step(f.y,.62+.2*t2);c=mix(a,b,lb);float li=length((f-vec2(.5,.52))*vec2(1.,1.3));c=mix(c,a*.35,smoothstep(.17,.14,li)*lb*step(.4,t3));float ln=step(.5,fract(f.y*22.))*step(.16,f.x)*step(f.x,.16+.5*h1(vec2(floor(f.y*22.),t)));c=mix(c,vec3(.08),ln*step(f.y,.2)*step(.05,f.y)*.7);c*=.62+.38*smoothstep(.0,.06,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));h=.4;k=.34;}
 else if(uL==22){float w=fb(u,4.);float a=vnp(vec2(u.x*13.+w*2.4,u.y*3.+w*.7),vec2(13.,3.)),b2=vnp(vec2(u.x*27.+w*4.,u.y*7.+w),vec2(27.,7.));float f1=smoothstep(.015,.20,abs(a-.5)),f2=smoothstep(.0,.22,abs(b2-.5));float hc=smoothstep(.01,.09,abs(fract(u.y*5.+a*2.3+w)-.5));float cr=f1*(.55+.45*f2)*(.72+.28*hc);float sr=vnp(vec2(u.x*90.,u.y*12.),vec2(90.,12.));c=mix(vec3(.070,.052,.040),mix(vec3(.225,.180,.140),vec3(.310,.265,.215),b2),cr)*(.70+.42*sr)*(.80+.34*n2);c=mix(c,vec3(.17,.20,.10)*(.7+.6*sr),.55*smoothstep(.54,.74,n)*cr);c=mix(c,vec3(.42,.43,.38),.35*smoothstep(.66,.74,fb(u+.43,6.))*cr);h=cr*.95+.16*sr;k=.97;}
 else if(uL==23){vec2 f=fract(u*vec2(12.,2.)),e=min(u,1.-u);float br=smoothstep(.22,.30,abs(f.x-.5))+smoothstep(.40,.45,abs(f.y-.5))+smoothstep(.06,.045,min(e.x,e.y));br=clamp(br,0.,1.);c=mix(vec3(.006),vec3(.21,.195,.18)*(.7+.6*n2),br);c=mix(c,vec3(.26,.11,.05),.55*br*smoothstep(.5,.75,n));h=br;k=mix(1.,.5+.3*n,br);}
 else if(uL==24){float w=.5+.5*sin(u.x*6.2832*14.);float rs=smoothstep(.50,.72,n+.14*n2);c=vec3(.52,.54,.55)*(.62+.45*w)*(.85+.25*n2);c=mix(c,vec3(.27,.115,.05)*(.6+.8*n2),rs*.85);c*=1.-.35*smoothstep(.985,1.,fract(u.y*2.));h=w;k=mix(.40,.92,rs);}
 else if(uL==25){float a=sin(u.x*6.2832*64.)*.5+.5,b=sin(u.y*6.2832*64.)*.5+.5;c=vec3(.90)*(.74+.30*n)*(.965+.035*a*b);c*=1.-.30*smoothstep(.50,.85,n2);h=.10*a+.10*b+n*.9;k=.93;}
 else if(uL==26){float ch=smoothstep(.735,.765,fb(u+.6,13.)+.09*hal);c=vec3(.92)*(.90+.12*n);c*=1.-.18*smoothstep(.5,.9,n2);c=mix(c,vec3(.23,.10,.05)*(.6+.8*hal),ch);h=.6-.4*ch+.05*hal;k=mix(.38,.95,ch);}
 else if(uL==27){vec2 b=cel(u,90.);float r=fb(u+.1,2.);c=mix(vec3(.080,.082,.088),vec3(.155,.153,.150),n*.6+hal*.42);c*=.80+.34*smoothstep(0.,.5,b.x);vec2 q=u+.035*vec2(fb(u,6.),fb(u+.5,6.));vec2 ck=cel(q,5.);float rt=smoothstep(.030,.008,ck.y)*smoothstep(.46,.60,fb(u+.33,3.));vec2 tb=step(vec2(.58,.12),u)*step(u,vec2(.86,.34));float tm=tb.x*tb.y;c=mix(c,vec3(.055,.056,.060)*(.8+.5*hal),tm);c*=1.-.82*rt*(1.-tm);c*=1.-.25*smoothstep(.48,.7,r);h=.45+.30*b.x+.14*hal-.75*rt*(1.-tm)+.18*tm;k=mix(.88,.8,tm);}
 else if(uL==28){float w=smoothstep(.40,.62,fb(u+.15,6.)*.75+hal*.33);c=mix(vec3(.66,.65,.60)*(.82+.25*n2),vec3(.12,.12,.125)*(.8+.4*hal),w*.88);h=mix(.8,.3,w)+.1*hal;k=mix(.62,.88,w);}
 else if(uL==29){vec2 f=u-vec2(.40,.5);f.x*=1.45;float r=length(f);c=vec3(.72,.71,.67)*(.86+.2*n);h=.8;float rg=smoothstep(.41,.40,r);float rn=step(.45,fract(r*26.))+step(.93,abs(cos(atan(f.y,f.x)*4.)));vec3 dl=mix(vec3(.02),vec3(.16),step(.5,sin(atan(f.y,f.x)*3.+r*5.)*.5+.5)*step(.08,r));c=mix(c,mix(dl,vec3(.42,.42,.40),clamp(rn,0.,1.)),rg);h=mix(h,.2+.6*clamp(rn,0.,1.),rg);if(u.x>.80){c=mix(c,c*.5,step(.5,fract(u.y*16.))*step(.1,u.y)*step(u.y,.9)*step(u.x,.96));}c=mix(c,vec3(.30,.17,.09),.5*smoothstep(.6,.8,n2)*(1.-u.y));k=.55;}
 else if(uL==30){c=vec3(.86)*(.80+.26*n);float st=vn(vec2(u.x*46.,u.y*2.),64.)*vn(vec2(u.x*17.,u.y*1.),32.);c*=1.-.50*smoothstep(.22,.62,st)*smoothstep(.30,1.,u.y);c=mix(c,vec3(.25,.25,.20),.55*smoothstep(.26,.0,u.y+.16*n2-.05));float pk=smoothstep(.655,.675,fb(u+.27,3.)+.05*hal);c=mix(c,vec3(.44,.41,.36)*(.7+.5*n2),pk);vec2 ck=cel(u+.03*vec2(n,n2),3.);float rt=smoothstep(.012,.003,ck.y)*smoothstep(.45,.6,n);c*=1.-.5*rt;h=.55+.12*n2-.35*pk-.4*rt+.08*hal;k=.94;}
 else if(uL==31){vec2 q=u*vec2(2.,4.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),i=mod(floor(q),vec2(2.,4.));vec2 e=min(f,1.-f)*vec2(2.,1.);float s=smoothstep(.012,.05,min(e.x,e.y));float g=vn(u*vec2(90.,90.),90.);c=mix(vec3(.185,.183,.18),vec3(.30,.295,.285),h1(i+6.))*(.72+.45*g)*(.86+.24*n2);c=mix(vec3(.10,.095,.085),c,s);h=s*(.7+.1*h1(i))+.22*g*s;k=mix(.95,.70,s);}
 else if(uL==32){vec2 q=u*6.,i=floor(q),f=fract(q),d=q-floor(q+.5);float m=abs(d.x)+abs(d.y);vec2 e=min(f,1.-f);vec2 ic=mod(floor(q+.5),6.),io=mod(i,6.);float dia=step(m,.30),s=dia>.5?smoothstep(.295,.245,m):smoothstep(.012,.055,min(e.x,e.y))*smoothstep(.305,.36,m);float t=h1(io+3.),t2=h1(ic+8.);vec3 mr=mix(vec3(.265,.088,.062),vec3(.36,.145,.10),t)*(.74+.42*n2),ab=vec3(.24,.235,.225)*(.72+.5*t2);mr=mix(mr,vec3(.30,.23,.19),.42*step(.80,h1(io+11.)));c=dia>.5?ab:mr;c*=.86+.26*hal;c=mix(vec3(.085,.075,.062)*(.7+.6*n2),c,s);float cp=step(.86,h1(io+9.))*smoothstep(.34,.20,length(f-vec2(step(.5,h1(io+2.)),step(.5,h1(io+6.)))));c=mix(c,vec3(.17,.14,.12)*(.7+.6*hal),cp*.85*(1.-dia));h=s*(.62+.30*t)+.15*hal-.4*cp*(1.-dia)+s*dot(f-.5,vec2(h1(io+1.)-.5,h1(io+4.)-.5))*.7;k=mix(.96,.80,s);}
 else if(uL==33){float st=vn(vec2(u.x*30.,u.y*2.),64.);c=vec3(.345,.35,.35)*(.70+.42*n)*(.9+.14*hal);c*=1.-.45*smoothstep(.5,.85,st)*smoothstep(.3,.8,n2+.2);c=mix(c,vec3(.24,.13,.07)*(.7+.6*n2),.55*smoothstep(.60,.78,fb(u+.23,5.)));float pj=smoothstep(.006,.0,abs(fract(u.y*2.)-.5)*.5);c*=1.-.45*pj;float bt=smoothstep(.010,.006,length((fract(u*vec2(12.,2.))-.5)*vec2(.0833,.5)-vec2(0.,.03)));c=mix(c,vec3(.45),bt*.6);h=.35*n2+.4*bt-.4*pj;k=.58+.3*n2;}
 else if(uL==34){vec2 q=u*vec2(3.,3.);vec2 f=fract(q)-.5;float a=atan(f.y,f.x),r=length(f);float pt=smoothstep(.04,.0,abs(r-.30-.13*cos(a*4.))-.022),bg=smoothstep(.06,.03,abs(r-.12-.05*cos(a*8.))-.012);vec2 g=abs(f);float sl=smoothstep(.035,.012,abs(abs(g.x-g.y)-.17-.05*sin((g.x+g.y)*22.)));float ln=max(max(pt,bg),sl*step(.24,r));float bk=max(smoothstep(.022,.010,min(.5-g.x,.5-g.y)),ln);vec3 tr=vec3(.235,.118,.070)*(.75+.5*n2),bs=vec3(.095,.082,.082)*(.7+.6*n);c=mix(bs,tr,bk);c*=.86+.25*hal;c*=1.-.35*smoothstep(.55,.85,n)*(1.-u.y);h=bk*.9+.12*hal;k=.86;}
 else if(uL==35){vec2 q=u*vec2(2.,4.),f=fract(q),i=mod(floor(q),vec2(2.,4.));vec2 e=min(f,1.-f)*vec2(2.4,1.2);float sb=smoothstep(.0,.022,min(e.x,e.y));c=mix(vec3(.46,.445,.415),vec3(.58,.565,.53),h1(i+2.))*(.76+.38*n)*(.9+.14*hal);float st=vn(vec2(u.x*58.,u.y*2.),64.)*.6+vn(vec2(u.x*23.,u.y*1.),32.)*.5;c*=1.-.62*smoothstep(.52,.95,st)*smoothstep(.12,.95,u.y+.2*n);c=mix(c,vec3(.12,.12,.105)*(.7+.5*n2),.66*smoothstep(.60,.80,fb(u+.41,5.)));c=mix(c,vec3(.55,.53,.50),.45*step(.80,h1(i+5.))*smoothstep(.42,.40,abs(f.x-.5))*smoothstep(.38,.36,abs(f.y-.5)));c=mix(c,vec3(.18,.19,.12),.5*smoothstep(.20,.0,u.y+.14*n2));float lb=smoothstep(.028,.020,length((f-vec2(.25,.5))*vec2(2.4,1.2)))+smoothstep(.028,.020,length((f-vec2(.75,.5))*vec2(2.4,1.2)));c*=1.-.6*lb;c*=.72+.28*sb;h=.45*sb+.22*n2+.10*hal-.4*lb;k=.93;}
 else if(uL==36){float br=floor(u.y*4.),y=fract(u.y*4.);float nb=30.+mod(br*7.,9.);float x=u.x*nb,ii=floor(x),fx=fract(x);float t=h1(vec2(ii,br+3.)),t2=h1(vec2(ii,br+11.)),t3=h1(vec2(ii,br+23.));float tg=.66+.24*t2;float ada=step(y,tg)*step(.05,y)*step(.04,t3);vec3 a=t<.14?vec3(.33,.05,.04):t<.28?vec3(.06,.13,.24):t<.40?vec3(.07,.18,.12):t<.55?vec3(.60,.54,.42):t<.68?vec3(.17,.10,.06):t<.80?vec3(.48,.31,.08):t<.90?vec3(.10,.10,.11):vec3(.55,.20,.10);a*=.7+.5*t2;float lk=.55+.45*sin(fx*3.1416);c=a*lk;float yb=y/tg;float jd=step(.38,yb)*step(yb,.76)*step(.30,fx)*step(fx,.70)*step(.35,h1(vec2(floor(yb*34.),ii)));c=mix(c,t<.55&&t>.40?vec3(.12):vec3(.72,.62,.38),jd*.85);float gr=step(abs(yb-.14),.012)+step(abs(yb-.88),.012)+step(abs(yb-.20),.006);c=mix(c,vec3(.62,.50,.24),clamp(gr,0.,1.)*step(.3,t3)*.8);c*=.62+.38*smoothstep(.0,.16,min(fx,1.-fx));vec3 kosong_=vec3(.045,.030,.020);c=mix(kosong_,c,ada);float pp=step(y,.05);c=mix(c,vec3(.34,.21,.12)*(.8+.4*n2),pp);h=mix(.1,.55+.4*lk,ada);h=mix(h,1.,pp);k=mix(.95,.62,ada);}
 else if(uL==37){float a=vn(u*vec2(150.,120.),150.),b=vn(u*vec2(70.,64.)+3.,70.);float g=smoothstep(.24,.46,n2+.22*(b-.5));vec3 hj=mix(vec3(.052,.098,.022),vec3(.135,.19,.052),a*.65+.35*b);hj=mix(hj,vec3(.22,.20,.085),.65*smoothstep(.56,.80,n));c=mix(vec3(.19,.145,.095)*(.65+.6*hal),hj,g);c*=.62+.62*b;h=g*(.35+.5*a)+.25*n2;k=.97;}
 else if(uL==38){vec2 b=cel(u,26.),b2=cel(u+.3,11.);float kr=step(.62,h1(floor(u*26.)+4.));c=mix(vec3(.26,.205,.145),vec3(.40,.33,.245),n*.6+hal*.4)*(.86+.24*n2);float bt=smoothstep(.20,.13,b.x)*kr,bg=smoothstep(.15,.10,b2.x)*step(.55,h1(floor(u*11.+3.3)));c=mix(c,vec3(.36,.34,.31)*(.6+.7*vn(u*26.,26.)),bt);c=mix(c,vec3(.30,.27,.24)*(.7+.6*n2),bg);h=.28*n2+.12*hal+.4*bt*(1.-b.x*3.)+.6*bg*(1.-b2.x*4.);k=.97;}
 else if(uL==39){float w=.5+.5*sin(u.x*6.2832*8.);c=vec3(.40,.39,.365)*(.55+.5*w)*(.72+.45*n);c=mix(c,vec3(.10,.105,.085),.62*smoothstep(.46,.72,n2+.12*(1.-w)));c=mix(c,vec3(.17,.20,.10),.4*smoothstep(.62,.8,fb(u+.5,6.)));c*=1.-.35*smoothstep(.985,1.,u.y);h=w*.9+.1*hal;k=.95;}
 else {c=vec3(.92)*(.95+.08*n);h=.15*hal;k=.7;}
 return c;}
void main(){float h,k,e,hx,hy,kk,ee;vec3 c=B(vUv,h,k,e);if(uMode<.5){gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),k);return;}
 float d=1./${N}.;B(vUv+vec2(d,0.),hx,kk,ee);B(vUv+vec2(0.,d),hy,kk,ee);vec2 g=vec2(h-hx,h-hy)*2.2;gl_FragColor=vec4(g*.5+.5,clamp(.55+.45*h,0.,1.),e);}`, { uL: n1(0), uMode: n1(0) });
  for (let j = 0; j < 2; j++) for (let i = 0; i < NL; i++) { m.uniforms.uL.value = i; m.uniforms.uMode.value = j; m.uniformsNeedUpdate = true; lukis(m, rt[j], i); }
  { // lembar noda dunia 24 m: R pudar besar, G debu dan lumut, B minyak dan bekas ban, A cekungan tempat air berkumpul
    const Nn = S.mutu ? 1024 : 512, r = new THREE.WebGLRenderTarget(Nn, Nn, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), q = penuh(`precision highp float;varying vec2 vUv;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float fb(vec2 u,float P){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*P,P);P*=2.;a*=.5;}return s;}
void main(){vec2 u=vUv,w=u+.030*vec2(fb(u+.13,8.)-.5,fb(u+.71,8.)-.5)*2.;float mk=fb(w,3.),md=fb(w+.37,11.);
 float o=0.;for(int k=0;k<3;k++){float P=k==0?9.:k==1?17.:70.;vec2 c=(u+(fb(u*1.+.2*float(k),24.)-.5)*(k==2?.0:.035))*P,i=mod(floor(c),P),f=fract(c)-.5;float r=h1(i+float(k)*7.3+2.);vec2 q=(vec2(h1(i+3.7),h1(i+8.9))-.5)*.5;float R=k==2?.10+.12*r:.10+.30*r*r;float d=length((f-q)*vec2(1.,.65+.7*h1(i+5.5)));float t=step(k==2?.80:.60,r)*smoothstep(R,R*(k==2?.7:.25),d);o=max(o,t*(k==2?.75:.55+.45*r));}
 // bekas ban dan seretan searah jalan
 float bn=0.;for(int k=0;k<5;k++){float y0=h1(vec2(float(k),3.3)),x0=h1(vec2(float(k),9.1)),y=u.y-y0-.012*sin((u.x+x0)*12.566);y=abs(fract(y+.5)-.5);float L=smoothstep(.0,.08,fract(u.x-x0))*smoothstep(.42,.26,fract(u.x-x0));bn=max(bn,L*smoothstep(.0052,.0030,y)*(.45+.55*vn(vec2(u.x*220.,u.y*900.),1000.)));}
 float ck=fb(w+.11*vec2(fb(u+.5,5.)-.5,fb(u+.9,5.)-.5)*2.,7.)*.78+fb(u+.6,30.)*.22;gl_FragColor=vec4(smoothstep(.25,.75,mk),smoothstep(.22,.78,md),max(o,bn*.6),smoothstep(.27,.70,ck));}`, {}); lukis(q, r); U.uNoda.value = r.texture; q.dispose(); }
  R.setRenderTarget(null); const gl = R.getContext(); for (const r of rt) { const t = R.properties.get(r.texture).__webglTexture; R.state.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAX_LEVEL, 1000); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT); const x = R.extensions.get('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min([2, 4, 8][S.mutu], R.capabilities.getMaxAnisotropy())); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); R.state.unbindTexture(); }
  U.uAlb.value = rt[0].texture; U.uNrm.value = rt[1].texture; m.dispose();
}
// ---------- bahan bersama: PBR + peta cahaya kota + basah + kabut ----------
const FRAG = `
precision highp sampler2DArray;
uniform sampler2DArray uAlb,uNrm;uniform sampler2D uPeta,uRef;uniform vec4 uPetaR,uKabut;uniform mat4 uRefM;uniform float uT,uBasah,uHujan,uRefOn;uniform vec3 uKucing;
varying vec3 vWp;varying vec2 vUvT;varying float vLap;
${LANGIT}${NOISE}
uniform float uLampu,uEnvOn;uniform vec3 uEnvP;uniform samplerCube uEnv;
uniform sampler2D uNoda;vec3 nW;float gen,eMask,lapN,dlm,mt,tnh,tgB;vec4 nod;
vec3 pantulan(vec3 p,vec3 r){vec3 w=langitRata(r);
#ifdef ENV
 if(uEnvOn>.5){vec3 q=p-uEnvP;q.z=clamp(q.z,-18.,18.);vec3 a=(vec3(70.,16.,18.6)-q)/r,b=(vec3(-70.,-2.2,-18.6)-q)/r,m=max(a,b);float t=max(min(m.x,min(m.y,m.z)),.05);return min(textureCube(uEnv,q+r*t).rgb,vec3(14.));}
#endif
 return mix((uLA+uLB)*.10+vec3(1.,.62,.3)*uLampu*.05,w,smoothstep(.06,.34,r.y));}`;
const KASKADE = `#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
float kaskade(){vec3 a=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;vec2 e=abs(a.xy-.5)*2.;float t=max(e.x,e.y),n=1.;if(t<1.)n=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowIntensity,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#if NUM_DIR_LIGHT_SHADOWS > 1
 if(t>.86)n=mix(n,getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowIntensity,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]),smoothstep(.86,.97,t));
#endif
 return n;}
#endif`, CAHAYA = THREE.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]+;/, 'directLight.color *= ( directLight.visible && receiveShadow ) ? kaskade() : 1.0;');
export function bahan(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !!o.warna, roughness: o.kasar ?? .9, metalness: 0, side: o.dua ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.tembus, depthWrite: !o.tembus });
  m.defines = { ...m.defines, ...(o.def || {}) }; if (o.larik) m.defines.LARIK = 1; if (S.mutu > 0) m.defines.ENV = 1; if (o.geser) { m.polygonOffset = true; m.polygonOffsetFactor = -o.geser; m.polygonOffsetUnits = -o.geser * 2; } if (o.a2c && S.mutu > 0) m.alphaToCoverage = true;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT,uAngin,uHujan;uniform vec3 uKucing;varying vec3 vWp;varying vec2 vUvT;varying float vLap;\n#ifdef LARIK\nattribute float lapis;\n#endif\n${o.vP || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.v || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWp=(modelMatrix*wp_).xyz;\n#ifdef LARIK\nvUvT=uv;vLap=lapis;\n#else\nvUvT=vec2(0.);vLap=15.;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', KASKADE).replace('#include <lights_fragment_begin>', CAHAYA).replace('#include <common>', `#include <common>\n${FRAG}\n${o.fP || ''}`)
      .replace('#include <map_fragment>', `gen=0.;eMask=0.;dlm=0.;lapN=15.;mt=0.;tnh=0.;tgB=1.;nod=vec4(.5,.5,0.,1.);float nyala=0.;float kr=roughness;vec2 nXY=vec2(0.);float aoT=1.;
#ifdef LARIK
 float lp=floor(vLap+.5);dlm=floor(lp/64.+.001);lp-=dlm*64.;if(lp>39.5){nyala=1.;lp=15.;}lapN=lp;vec4 A=texture(uAlb,vec3(vUvT,lp)),Nn=texture(uNrm,vec3(vUvT,lp));diffuseColor.rgb*=A.rgb*A.rgb;kr=A.a;nXY=(Nn.xy-.5)*2.;aoT=mix(1.,Nn.z,.7);eMask=lp>6.5&&lp<11.5?Nn.w:0.;mt=lp==10.||lp==23.||lp==24.||lp==9.?smoothstep(.80,.42,kr):0.;
 {float jk=length(vWp-cameraPosition);if(jk<9.&&nyala<.5){vec3 na=abs((vec4(normalize(vNormal),0.)*viewMatrix).xyz);vec2 q=na.y>.6?vWp.xz:na.x>na.z?vWp.zy:vWp.xy;float a=vn(q*46.)*.55+vn(q*131.)*.45,w=smoothstep(9.,2.5,jk);diffuseColor.rgb*=1.+(a-.5)*.44*w;kr=clamp(kr+(a-.5)*.16*w,.04,1.);nXY+=(vec2(vn(q*61.+3.),vn(q*61.+9.))-.5)*.20*w*smoothstep(.25,.6,kr);}}
 if(dlm<.5&&nyala<.5){vec3 nv=(vec4(normalize(vNormal),0.)*viewMatrix).xyz;if(nv.y>.93&&vWp.y<.62){tnh=1.;nod=texture2D(uNoda,vWp.xz/24.);{vec2 g1=texture2D(uNoda,vWp.xz/7.3).rg,g2=texture2D(uNoda,vWp.zx/2.9).rg;nXY+=(g1-.5)*.20+(g2-.5)*.13;}float mk=texture2D(uNoda,vWp.zx/67.).r;tgB=Nn.z;bool kr_=lp==2.||lp==13.||lp==37.||lp==38.;
   if(lp==16.||lp==17.){vec2 id=floor(vUvT*2.);float h=h1(id+3.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.4)))*vec3(1.1,1.,.85),h>.80?.72:.28*nod.r);if(h<.08){diffuseColor.rgb*=.42;kr=.95;}}
   if(!kr_){diffuseColor.rgb*=(.70+.50*nod.r)*(.82+.34*mk);float nat=smoothstep(.95,.45,Nn.z);float db=clamp(smoothstep(.50,.95,nod.g)*(.30+.65*nat)+nat*.32,0.,.88);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.155,.125,.092)*(.6+.7*nod.r),db);
    float lm=smoothstep(.62,.9,nod.g*(1.15-.45*mk))*smoothstep(.9,.55,Nn.z);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.088,.032),lm*.75);diffuseColor.rgb*=1.-.60*nod.b;kr=mix(kr,.50,nod.b*.75);}
   else diffuseColor.rgb*=.72+.5*nod.r;}
  else if(abs(nv.y)<.4&&vWp.y<9.&&(lp==3.||lp==30.||lp==18.||lp==9.||lp==14.||lp==26.||lp==35.||lp==34.)){vec2 q=vec2(vWp.x*.93+vWp.z*.97,vWp.y);float a=texture2D(uNoda,q*vec2(.13,.13)).g,b=texture2D(uNoda,vec2(q.x*.21,q.y*.012)).g;float ks=lp==26.?.35:1.;float bw=smoothstep(1.15,.0,vWp.y-.12+(a-.5)*.9);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.095,.072)*(.7+.6*a),bw*.62*ks);diffuseColor.rgb*=1.-.30*ks*smoothstep(.52,.86,b);}}
#endif
${o.f || ''}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=kr;`).replace('#include <metalnessmap_fragment>', `float metalnessFactor=mt*.55;`)
      .replace('#include <normal_fragment_maps>', `
#ifdef LARIK
 {vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUvT),s1=dFdy(vUvT);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);normal=normalize(normal+(T*nXY.x+B*nXY.y)*sc*${(o.lekuk ?? 1.1).toFixed(2)});}
#endif
 nW=normalize((vec4(normal,0.)*viewMatrix).xyz);${o.fN || ''}
 {float up=smoothstep(.55,.95,nW.y);float g=0.,b=0.;
#ifdef LARIK
 if(tnh>.5){float lv=mix(.02,.50,uBasah),hh=nod.a*.88+tgB*.10+.04*nod.r;g=smoothstep(lv+.012,lv-.050,hh)*step(.02,uBasah);float tp=smoothstep(lv+.13,lv+.015,hh)*(1.-g);b=uBasah*smoothstep(lv+.42,lv+.06,hh);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.082,.058),max(tp*.50,g*.55)*step(.02,uBasah));}
 else
#endif
 b=uBasah*up*(1.-min(dlm,1.))*.8;
 gen=g;diffuseColor.rgb*=mix(1.,.60,b);roughnessFactor=mix(mix(roughnessFactor,.55,b),.05,g);
 if(g>.02){vec2 rp=vec2(0.);if(uHujan>.05){vec2 c=vWp.xz*3.;for(int i=0;i<2;i++){vec2 id=floor(c),f=fract(c)-.5;float t=fract(uT*1.3+h1(id));float r=length(f-(h2(id)-.5)*.5);rp+=normalize(f+1e-4)*sin(r*42.-t*22.)*smoothstep(.5*t+.06,.5*t,r)*(1.-t)*.35*uHujan;c=c*1.37+3.3;}}nW=normalize(mix(nW,vec3(rp.x,1.,rp.y),g));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);}}`)
      .replace('#include <emissivemap_fragment>', `
#ifdef LARIK
 {vec2 id=floor(vUvT);float lq=lapN;float on=step(lq>10.5?.55:(lq>7.5?.25:.38),h1(id+floor(vWp.xz*.02)*3.1+lq));vec3 hangat=mix(vec3(1.,.56,.22),vec3(1.,.78,.5),h1(id+2.7));if(lapN>7.5&&lapN<8.5)hangat*=diffuseColor.rgb*5.+.18;totalEmissiveRadiance+=hangat*eMask*on*uLampu*1.25;
 if(nyala>.5)totalEmissiveRadiance+=vColor.rgb*(dlm>.5?.35+uLampu*2.6:.12+uLampu*3.2);}
#endif
${o.fE || ''}`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 {vec4 pl=texture2D(uPeta,(vWp.xz+nW.xz*.8-uPetaR.xy)*uPetaR.zw);float y=max(vWp.y,0.);float ao=mix(1.,pl.a,exp(-y*.33))*aoT;if(dlm>.5)ao=aoT;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,aoT,.5);reflectedLight.directSpecular*=.42;
 float dn=.45+.55*clamp(nW.y*sign(3.6-y)+.35,0.,1.);if(dlm<.5)reflectedLight.indirectDiffuse+=pl.rgb*pl.rgb*uLampu*2.6*exp(-pow(max(y-2.6,0.),2.)*.05)*dn*diffuseColor.rgb*aoT;
 // pantulan warna tanah: cahaya global sederhana
 float bw=clamp(.5-.5*nW.y,0.,1.)*exp(-y*.18);reflectedLight.indirectDiffuse+=uMtrW*max(uMtr.y,0.)*vec3(.30,.24,.18)*bw*pl.a*diffuseColor.rgb*.55;
 // dalam toko: cahaya lampu plafon, matahari hanya lewat bukaan
 if(dlm>.5){float jd=distance(vWp.xz,uKucing.xz);reflectedLight.directDiffuse*=${S.mutu ? 'smoothstep(86.,70.,jd)' : 'smoothstep(24.,17.,jd)'};reflectedLight.indirectDiffuse*=.20;vec3 lt=dlm>2.5?vec3(1.,.68,.42)*.10:dlm>1.5?vec3(.90,.96,1.)*.86:vec3(1.,.66,.36)*.92;float a=.52+.34*nW.y+.14*smoothstep(0.,3.,vWp.y);reflectedLight.indirectDiffuse+=lt*(.30+.70*smoothstep(0.,.45,uLampu))*(.62+.55*uLampu)*a*diffuseColor.rgb*aoT*1.55;}}`)
      .replace('#include <opaque_fragment>', `
 {vec3 E=normalize(cameraPosition-vWp);float Fr=pow(clamp(1.-dot(E,nW),0.,1.),5.);vec3 Rr=reflect(-E,nW);Rr.y=abs(Rr.y);float gk=1.-roughnessFactor;vec3 lk=roughnessFactor<.5?pantulan(vWp,Rr):langitRata(Rr);if(dlm>.5)lk=vec3(1.,.72,.44)*(.10+.5*uLampu)*smoothstep(-.2,.9,Rr.y);
 float cam_=clamp((.04+.96*Fr)*gk*gk*1.3,0.,.92);
#ifdef LARIK
 if(uRefOn>.5&&gen>.02&&abs(vWp.y)<.3){vec4 rc=uRefM*vec4(vWp,1.);vec2 ru=rc.xy/rc.w+nW.xz*.05;lk=texture2D(uRef,clamp(ru,.002,.998)).rgb;}
 cam_=max(cam_,gen*(.10+.72*Fr));
#endif
 lk*=${(o.pantul ?? 1).toFixed(2)};outgoingLight=mix(outgoingLight,lk,cam_);outgoingLight+=lk*diffuseColor.rgb*mt*gk*.9;}
${o.fA || ''}
#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', KABUT + '\nif(!(dot(gl_FragColor.rgb,vec3(1.))<3e4))gl_FragColor.rgb=uKabut.rgb;gl_FragColor.rgb=max(gl_FragColor.rgb,0.);');
  };
  m.customProgramCacheKey = () => JSON.stringify([o.larik, o.v, o.f, o.fN, o.fE, o.fA, o.vP, o.fP, o.lekuk, o.pantul, o.def, o.geser, o.a2c]);
  return m;
}
export const KABUT = `{vec3 dv=vWp-cameraPosition;float d=length(dv);vec3 rd=dv/d;float ht=exp(-max(min(vWp.y,cameraPosition.y),0.)*.045);float f=1.-exp(-pow(d*uKabut.w,1.25)*ht);float m=max(dot(rd,uMtr),0.);vec3 kc=uKabut.rgb+uMtrW*(pow(m,8.)*.12);vec4 pk=texture2D(uPeta,(vWp.xz-uPetaR.xy)*uPetaR.zw);kc+=pk.rgb*pk.rgb*uLampu*.10;gl_FragColor.rgb=mix(gl_FragColor.rgb,kc,clamp(f,0.,1.));}`;
export const uKabutan = 'uniform float uLampu;uniform sampler2D uPeta;uniform vec4 uPetaR,uKabut;varying vec3 vWp;';
// ---------- pantulan jalan di kaca: peta kubus dua lapis, satu sisi per giliran ----------
let kub = [], kKub = null, sisi = 6, giliran = 0; const pKub = V();
export function pantulJalan(p, paksa) {
  if (S.mutu < 1 || S.hemat) { U.uEnvOn.value = 0; return; }
  if (!kKub) { const n = S.mutu > 1 ? 192 : 112; kub = [0, 1].map(() => new THREE.WebGLCubeRenderTarget(n, { type: THREE.HalfFloatType, generateMipmaps: false })); kKub = new THREE.CubeCamera(.4, 170, kub[0]); kKub.coordinateSystem = R.coordinateSystem; kKub.updateCoordinateSystem(); }
  const satu = () => { const c = kKub.children[sisi]; kKub.position.copy(pKub); kKub.updateMatrixWorld(true); const a = U.uEnvOn.value, b = U.uRefOn.value; U.uEnvOn.value = 0; U.uRefOn.value = 0; const e = U.uEnv.value; U.uEnv.value = kub[1].texture === e ? e : null; R.shadowMap.needsUpdate = false; R.setRenderTarget(kub[0], sisi); R.render(sc, c); U.uEnv.value = e; U.uEnvOn.value = a; U.uRefOn.value = b; if (++sisi === 6) { U.uEnv.value = kub[0].texture; U.uEnvP.value.copy(pKub); U.uEnvOn.value = 1; kub.reverse(); } };
  if (paksa) { pKub.copy(p); sisi = 0; for (let i = 0; i < 6; i++) satu(); return; }
  if (++giliran % (sisi < 6 ? 4 : 40)) return; if (sisi >= 6) { pKub.copy(p); sisi = 0; } satu();
}
// ---------- tahap akhir: bloom, DoF lensa tipis, motion blur, berkas matahari, warna ----------
let rtS, rtO, rtO2, mAO, mHal, rtA = [], rtB = [], rtRef, mTurun, mNaik, mAkhir; export const kamRef = new THREE.PerspectiveCamera(); const VPs = new THREE.Matrix4(), VP = new THREE.Matrix4();
export const F = { aber: 0, merah: 0, fokus: 3, buka: 0, gerak: .5, malam: 0, vin: 1, jenuh: 1, hangat: 0, sorot: V(.5, .5, 0), kilat: 0, gelap: 0, pita: 0 };
function pascaSiap() {
  mAO = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D dp;uniform vec2 px,tf;uniform float dekat,jauh;
float z(vec2 u){float d=texture2D(dp,u).r;return dekat*jauh/(jauh-d*(jauh-dekat));}vec3 ps(vec2 u){float d=z(u);return vec3((u*2.-1.)*tf*d,-d);}
void main(){vec3 p=ps(vUv);float d=-p.z;if(d>70.){gl_FragColor=vec4(1.);return;}vec3 a=ps(vUv+vec2(px.x,0.))-p,b=p-ps(vUv-vec2(px.x,0.)),c=ps(vUv+vec2(0.,px.y))-p,e=p-ps(vUv-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
 float R=clamp(d*.11,.14,1.1),r=min(R/(2.*tf.y*d),.16);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float o=0.;for(int i=0;i<9;i++){float f=(float(i)+.5+j*.5)/9.5;float t=f*14.+j*6.283;vec2 u=vUv+vec2(cos(t)*tf.y/tf.x,sin(t))*r*f;vec3 q=ps(u)-p;float v=dot(q,q),w=dot(q,n)-.006-d*.0022;float g=max(R*R-v,0.)/(R*R);o+=g*g*g*max(w/(v+.004*R),0.)*R;}
 float k=clamp(1.-o*.34,0.,1.);gl_FragColor=vec4(mix(k,1.,smoothstep(35.,70.,d)));}`, { dp: n1(null), px: { value: new THREE.Vector2() }, tf: { value: new THREE.Vector2() }, dekat: n1(.06), jauh: n1(620) });
  mHal = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t,dp;uniform vec2 px;uniform float dekat,jauh;float z(vec2 u){float d=texture2D(dp,u).r;return dekat*jauh/(jauh-d*(jauh-dekat));}void main(){float d=z(vUv),s=0.,w=0.;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=vUv+(vec2(float(x),float(y))-1.5)*px;float k=max(0.,1.-abs(z(u)-d)/(d*.05+.02))+.001;s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(s/w);}`, { t: n1(null), dp: n1(null), px: { value: new THREE.Vector2() }, dekat: n1(.06), jauh: n1(620) });
  mTurun = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float amb;void main(){vec3 c=vec3(0.);c+=min(texture2D(t,vUv+px*vec2(-1.,-1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(1.,-1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(-1.,1.)).rgb,40.);c+=min(texture2D(t,vUv+px*vec2(1.,1.)).rgb,40.);c*=.25;if(amb>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(amb,amb*2.6,l);}gl_FragColor=vec4(c,1.);}`, { t: n1(null), px: { value: new THREE.Vector2() }, amb: n1(0) });
  mNaik = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(t,vUv+px*vec2(cos(a),sin(a))*1.5).rgb*2.;c+=texture2D(t,vUv+px*vec2(cos(a+.785),sin(a+.785))*1.5).rgb;}gl_FragColor=vec4(texture2D(b,vUv).rgb+c/16.*k,1.);}`, { t: n1(null), b: n1(null), px: { value: new THREE.Vector2() }, k: n1(.9) });
  mAkhir = penuh(`precision highp float;varying vec2 vUv;uniform sampler2D t,q,bl,dp,ao;uniform vec2 px;uniform float kAO;uniform float fokus,buka,gerak,uT,uMalam,vin,jenuh,hangat,kilat,gelap,dekat,jauh,pita,asp,aber,merah;uniform vec3 sorot,sorotW;uniform mat4 iVP,VPs;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ig(vec2 p){p+=5.588*mod(floor(uT*60.),32.);return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float lz(vec2 u){float q=texture2D(dp,u).r;return dekat*jauh/(jauh-q*(jauh-dekat));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float z=texture2D(dp,vUv).r;float d=dekat*jauh/(jauh-z*(jauh-dekat));vec3 c=texture2D(t,vUv).rgb;if(aber>.01){vec2 o=(vUv-.5)*dot(vUv-.5,vUv-.5)*.075*aber;c.r=texture2D(t,vUv-o).r;c.b=texture2D(t,vUv+o).b;}
 if(gerak>.01){vec4 w=iVP*vec4(vUv*2.-1.,z*2.-1.,1.);w/=w.w;vec4 p=VPs*w;vec2 v=(vUv-(p.xy/p.w*.5+.5))*gerak*smoothstep(fokus+.25,fokus+1.8,d);float pv=length(v);v*=min(pv,.030)/max(pv,1e-6);if(pv>.0006){float j=ig(gl_FragCoord.xy),n=1.;for(int i=0;i<7;i++){vec2 u=vUv+v*((float(i)+j)/7.-.5);float w=smoothstep(d*.55-.3,d*.80,lz(u))*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.)+.001;c+=texture2D(t,u).rgb*w;n+=w;}c/=n;}}
 // lensa tipis: lingkar kabur ~ |1/fokus - 1/jarak|
 float coc=clamp(abs(1./fokus-1./d)*fokus*buka,0.,1.);if(coc>.02){vec3 b=vec3(0.);float n=0.,ja=ig(gl_FragCoord.xy)*6.28;for(int i=0;i<11;i++){float a=float(i)*2.4+ja;float r=sqrt((float(i)+.5)/11.);vec2 u=vUv+vec2(cos(a),sin(a)*asp)*r*coc*.011;float w=lz(u)<fokus*1.06&&d>fokus*1.15?.06:1.;b+=texture2D(q,u).rgb*w;n+=w;}c=mix(c,b/n,smoothstep(.02,.35,coc));}
 if(kAO>.01)c*=mix(1.,texture2D(ao,vUv).r,kAO);
 vec3 B=texture2D(bl,vUv).rgb;c+=B*mix(.13,.34,uMalam);
 if(sorot.z>.01){vec2 s=(sorot.xy-vUv)/13.;vec2 p=vUv+s*ig(gl_FragCoord.xy);float a=0.;for(int i=0;i<12;i++){a+=smoothstep(.9995,1.,texture2D(dp,p).r)*(1.-float(i)*.06);p+=s;}c+=sorotW*a*.0050*sorot.z;}
 c*=mix(1.18,1.55,uMalam);c=aces(c);float l=dot(c,vec3(.299,.587,.114));
 // teal di bayangan, jingga di terang
 c=mix(c,c*vec3(.86,1.,1.10),(1.-smoothstep(.0,.5,l))*mix(.45,.8,uMalam));c=mix(c,c*vec3(1.07,1.005,.90),smoothstep(.3,.95,l)*(.6+hangat));c=mix(vec3(l),c,jenuh);c=pow(max(c,0.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);
 vec2 o=vUv-.5;o.x*=mix(1.,.8,step(1.,asp));c*=1.-vin*smoothstep(.28,.92,length(o))*.62;c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*mix(.007,.016,uMalam);c+=kilat;c*=1.-gelap;if(aber>.01){c=mix(c,vec3(dot(c,vec3(.25,.60,.15)))*vec3(1.02,1.03,.92),.30*aber);c*=1.-aber*.55*smoothstep(.30,.72,length(vUv-.5));}if(merah>.005)c=mix(c,vec3(.42,.05,.03)*(.4+l),merah*smoothstep(.22,.75,length((vUv-.5)*vec2(1.,.9)))*.85);c*=1.-smoothstep(.5-pita-.002,.5-pita,abs(vUv.y-.5))*step(.004,pita);gl_FragColor=vec4(c,1.);}`,
    { t: n1(null), q: n1(null), bl: n1(null), dp: n1(null), ao: n1(null), kAO: n1(0), px: { value: new THREE.Vector2() }, fokus: n1(3), buka: n1(0), gerak: n1(0), uT: U.uT, uMalam: U.uMalam, vin: n1(1), jenuh: n1(1), hangat: n1(0), kilat: n1(0), gelap: n1(0), dekat: n1(.06), jauh: n1(620), pita: n1(0), aber: n1(0), merah: n1(0), asp: n1(1), sorot: { value: F.sorot }, sorotW: U.uMtrW, iVP: { value: new THREE.Matrix4() }, VPs: { value: VPs } });
}
export function ukuran(w, h, skala) {
  const a = Math.max(2, Math.round(w * skala)), b = Math.max(2, Math.round(h * skala)); R.setPixelRatio(1); R.setSize(w, h, false); R.domElement.width = Math.round(w * Math.min(devicePixelRatio, 1.5)); R.domElement.height = Math.round(h * Math.min(devicePixelRatio, 1.5)); R.setViewport(0, 0, R.domElement.width, R.domElement.height);
  for (const r of [rtS, rtRef, rtO, rtO2, ...rtA, ...rtB]) r?.dispose(); rtO = new THREE.WebGLRenderTarget(Math.max(2, a >> 1), Math.max(2, b >> 1), { depthBuffer: false }); rtO2 = rtO.clone(); const o = { type: THREE.HalfFloatType, depthBuffer: false };
  rtS = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples: S.mutu > 0 ? 4 : 0, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) });
  { const gl = R.getContext(), cek = () => { R.setRenderTarget(rtS); const o = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; R.setRenderTarget(null); return o; }; if (!cek()) { rtS.dispose(); rtS = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); if (!cek()) { rtS.dispose(); o.type = THREE.UnsignedByteType; rtS = new THREE.WebGLRenderTarget(a, b, { depthTexture: new THREE.DepthTexture(a, b, THREE.UnsignedIntType) }); } } }
  rtA = []; rtB = []; for (let i = 0, x = a >> 1, y = b >> 1; i < 6; i++, x >>= 1, y >>= 1) { rtA.push(new THREE.WebGLRenderTarget(Math.max(2, x), Math.max(2, y), o)); rtB.push(new THREE.WebGLRenderTarget(Math.max(2, x), Math.max(2, y), o)); }
  rtRef = new THREE.WebGLRenderTarget(Math.max(2, a >> 2), Math.max(2, b >> 2), { type: THREE.HalfFloatType }); U.uRef.value = rtRef.texture; kam.aspect = w / h; kam.updateProjectionMatrix();
}
const bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), bidang = new THREE.Plane();
const fT = new THREE.Frustum(), mT = new THREE.Matrix4(), sT = new THREE.Sphere(); export const bidikTampak = () => { kam.updateMatrixWorld(); fT.setFromProjectionMatrix(mT.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); }, tampak = (x, y, z, r) => { sT.center.set(x, y, z); sT.radius = r; return fT.intersectsSphere(sT); };
export function gambar(cermin, bayang) {
  R.info.reset(); kam.updateMatrixWorld(); R.shadowMap.needsUpdate = bayang; U.uKam.value.copy(kam.position);
  if (cermin && S.mutu > 0) { // pantulan planar di genangan
    U.uRefOn.value = 0; kamRef.copy(kam, false); const p = kam.position, d = V(0, 0, -1).applyQuaternion(kam.quaternion), a = V(p.x, -p.y, p.z); kamRef.position.copy(a); kamRef.up.set(0, 1, 0).applyQuaternion(kam.quaternion); kamRef.up.y *= -1; kamRef.lookAt(a.x + d.x, a.y - d.y, a.z + d.z); kamRef.updateMatrixWorld(); kamRef.fov = kam.fov; kamRef.aspect = kam.aspect; kamRef.near = .1; kamRef.far = S.mutu > 1 ? 200 : 80; kamRef.updateProjectionMatrix(); kamRef.layers.set(0); U.uRefM.value.copy(bias).multiply(kamRef.projectionMatrix).multiply(kamRef.matrixWorldInverse);
    R.shadowMap.needsUpdate = false; U.uRef.value = rtB[5].texture; R.setRenderTarget(rtRef); R.render(sc, kamRef); U.uRef.value = rtRef.texture; U.uRefOn.value = 1; R.shadowMap.needsUpdate = bayang; gambar.ada = 1;
  } else U.uRefOn.value = cermin === 0 && gambar.ada ? 1 : 0;
  R.setRenderTarget(rtS); R.render(sc, kam);
  { const u = mAO.uniforms, on = S.mutu > 0 && !S.hemat; if (on) { u.dp.value = rtS.depthTexture; u.px.value.set(1 / rtO.width, 1 / rtO.height); const y = Math.tan(kam.fov * Math.PI / 360); u.tf.value.set(y * kam.aspect, y); u.dekat.value = kam.near; u.jauh.value = kam.far; lukis(mAO, rtO); const h = mHal.uniforms; h.t.value = rtO.texture; h.dp.value = rtS.depthTexture; h.px.value.copy(u.px.value); h.jauh.value = kam.far; lukis(mHal, rtO2); } mAkhir.uniforms.ao.value = rtO2.texture; mAkhir.uniforms.kAO.value = on ? .85 : 0; mAkhir.uniforms.px.value.set(1 / rtO.width, 1 / rtO.height); }
  const T = mTurun.uniforms; for (let i = 0; i < 6; i++) { const s = i === 0 ? rtS : i === 1 ? rtA[0] : rtA[i - 1]; T.t.value = s.texture; T.px.value.set(.5 / s.width, .5 / s.height).multiplyScalar(i ? 2 : 1); T.amb.value = i === 1 ? camp(1.05, .55, U.uMalam.value) : 0; lukis(mTurun, rtA[i]); }
  const N = mNaik.uniforms; for (let i = 4; i >= 1; i--) { const s = i === 4 ? rtA[5] : rtB[i + 1]; N.t.value = s.texture; N.b.value = rtA[i].texture; N.px.value.set(1 / s.width, 1 / s.height); lukis(mNaik, rtB[i]); }
  const u = mAkhir.uniforms; VP.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse); u.iVP.value.copy(VP).invert(); u.t.value = rtS.texture; u.dp.value = rtS.depthTexture; u.q.value = rtA[0].texture; u.bl.value = rtB[1].texture; u.fokus.value = F.fokus; u.buka.value = F.buka; u.gerak.value = F.gerak; u.vin.value = F.vin; u.jenuh.value = F.jenuh; u.hangat.value = F.hangat; u.kilat.value = F.kilat; u.gelap.value = F.gelap; u.pita.value = F.pita; u.aber.value = F.aber; u.merah.value = F.merah; u.asp.value = kam.aspect; u.dekat.value = kam.near; u.jauh.value = kam.far;
  const m = V().copy(U.uMtr.value).multiplyScalar(500).add(kam.position).project(kam), hdp = V(0, 0, -1).applyQuaternion(kam.quaternion).dot(U.uMtr.value); F.sorot.set(m.x * .5 + .5, m.y * .5 + .5, hdp > 0 ? halus(hdp, .2, .75) * (F.kSorot ?? 1) : 0);
  lukis(mAkhir, null); VPs.copy(VP);
}
