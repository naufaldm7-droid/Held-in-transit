// Waduk malam: langit, bukit, air yang memantul, cahaya, dan olah gambar akhir.
import {THREE, tex, lerp, clamp} from './kit.js';

const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const CAK = new THREE.Color('#1b3f4c'), BULAN = new THREE.Vector3(.105, .218, -1).normalize();

export function buatDunia(renderer, Q) {
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 90);
  scene.fog = new THREE.FogExp2(CAK.clone().multiplyScalar(.5), .022);
  const U = {t: {value: 0}, terang: {value: 0}};

  // --- langit ---
  const langit = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), new THREE.ShaderMaterial({side: 1, depthWrite: false, uniforms: {...U, bl: {value: BULAN}, cak: {value: CAK}},
    vertexShader: `varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 d;uniform float t;uniform vec3 bl,cak;${NOISE}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);
      vec3 c=mix(cak*.62,vec3(.007,.017,.05),smoothstep(0.,.42,y));
      float a=atan(v.x,-v.z);vec2 uv=vec2(a*4.,asin(v.y)*4.);
      float cl=fbm(uv*vec2(1.1,3.2)+vec2(t*.012,0.));cl=smoothstep(.42,.85,cl);
      float m=max(dot(v,bl),0.);float disk=smoothstep(.99968,.99976,m);
      vec3 mo=vec3(1.,.93,.8);
      c+=mo*(pow(m,1400.)*.5+pow(m,90.)*.11+pow(m,9.)*.028)*(1.-cl*.35);
      c+=cl*mix(vec3(.012,.026,.045),mo*.20,pow(m,14.))*smoothstep(0.,.1,y);
      float mr=smoothstep(.35,.62,fbm(v.xy*150.+4.))*.55+smoothstep(.45,.7,fbm(v.xy*420.))*.18;c=mix(c,mo*(.98-mr*.62),disk*(1.-cl*.5));
      for(int k=0;k<2;k++){float s=k==0?26.:52.;vec2 g=uv*s*.6,i=floor(g);float r=h21(i+float(k)*17.);vec2 p=fract(g)-.5-(vec2(h21(i+3.),h21(i+9.))-.5)*.7;
        float st=step(.955,r)*smoothstep(.11,.0,length(p))*(.55+.45*sin(t*(1.+r*3.)+r*90.));c+=st*vec3(.8,.9,1.1)*(k==0?1.5:.6)*smoothstep(.02,.22,y)*(1.-cl)*(1.-disk);}
      gl_FragColor=vec4(c,1.);}`}));
  langit.renderOrder = -10; scene.add(langit);
  // --- bukit berlapis ---
  [[44, 4.6, .34, 3], [34, 3.0, .2, 8], [25, 1.6, .1, 21]].forEach(([r, hh, l, s], k) => {
    const n = 220, v = [], ix = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = (.45 + .3 * Math.sin(a * 3 + s) + .22 * Math.sin(a * 7 + s * 2) + .12 * Math.sin(a * 17 + s) + .05 * Math.sin(a * 53 + s) + .03 * Math.sin(a * 131)) * hh; v.push(Math.sin(a) * r, -.1, Math.cos(a) * r, Math.sin(a) * r, Math.max(.12, y), Math.cos(a) * r); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix);
    scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({side: 2, uniforms: {c: {value: CAK.clone().multiplyScalar(l * .55)}, f: {value: CAK.clone().multiplyScalar(.52)}, h: {value: hh}}, vertexShader: `varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying float y;uniform vec3 c,f;uniform float h;void main(){gl_FragColor=vec4(mix(f,c,smoothstep(-.1,h*.55,y)),1.);}`})));
  });
  // --- kabut ---
  const kab = new THREE.Group(); scene.add(kab);
  const kt = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 60; i++) { const px = 40 + Math.random() * 176, py = 26 + Math.random() * 14, r = 12 + Math.random() * 24, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 64); } return new THREE.CanvasTexture(c); })();
  for (let i = 0; i < Q.kabut; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.6), new THREE.MeshBasicMaterial({map: kt, transparent: true, depthWrite: false, opacity: .75, fog: false, color: new THREE.Color('#5d8894').multiplyScalar(.55)})); m.position.set((i * 7.3) % 18 - 9, .55, -4 - i * 2.4); m.userData.v = .05 + (i % 3) * .035; kab.add(m); }

  // --- cahaya ---
  const kunci = new THREE.SpotLight('#ffd3a0', 150, 16, .44, .75, 2); kunci.position.set(-3.4, 5.6, 3.4); kunci.target.position.set(0, .3, 0);
  kunci.castShadow = true; kunci.shadow.mapSize.set(Q.bayang, Q.bayang); kunci.shadow.camera.near = 3; kunci.shadow.camera.far = 11; kunci.shadow.bias = -.0004; kunci.shadow.normalBias = .012; kunci.shadow.radius = 4;
  const tepi = new THREE.DirectionalLight('#86b4e6', 2.1); tepi.position.set(2.6, 2.3, -4.4);
  const isi = new THREE.HemisphereLight('#56809c', '#1c1712', .55);
  const lampA = new THREE.PointLight('#ffb35c', 0, 5, 1.8), lampB = new THREE.PointLight('#ffb35c', 0, 5, 1.8);
  scene.add(kunci, kunci.target, tepi, isi, lampA, lampB);
  // studio kecil untuk pantulan logam & kaca
  const st = new THREE.Scene(), pn = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({side: 2})); m.material.color.set(c).multiplyScalar(i); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
  st.background = new THREE.Color('#0a151d'); pn('#ffd9a8', 9, -5, 5, 4, 3.4, 3.4); pn('#9cc6ff', 4.5, 5, 3, -5, 2, 6); pn('#fff0d8', 2.2, 0, 8, 0, 6, 1.2); pn('#2d5f6d', 1.3, 0, 1, -8, 16, 3); pn('#ff9b4a', 1.2, 6, .4, 5, 3, 1);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(st, .03).texture; scene.environmentIntensity = .62;

  // --- air dengan pantulan planar ---
  const RT = Q.pantul ? new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType}) : null, vc = new THREE.PerspectiveCamera(), tm = new THREE.Matrix4();
  const riak = Array.from({length: 10}, () => new THREE.Vector4(0, 0, -99, 0)); let ri = 0;
  const airU = {...U, tR: {value: RT?.texture || null}, tN: {value: null}, tm: {value: tm}, riak: {value: riak}, cak: {value: CAK}, buku: {value: new THREE.Vector4(0, 0, 1, 0)}, hangat: {value: new THREE.Vector3()}, bl: {value: BULAN}};
  const airM = new THREE.Mesh(new THREE.PlaneGeometry(130, 130).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({uniforms: airU, defines: {PANTUL: Q.pantul ? 1 : 0},
    vertexShader: `varying vec3 w;varying vec4 pr;uniform mat4 tm;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;pr=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 w;varying vec4 pr;uniform sampler2D tR,tN;uniform float t;uniform vec4 riak[10];uniform vec3 cak,hangat,bl;uniform vec4 buku;${NOISE}
    float sd(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
    void main(){float ds=length(cameraPosition-w);vec3 V=normalize(cameraPosition-w);
      vec2 n=(texture2D(tN,w.xz*.17+vec2(t*.011,t*.017)).xy+texture2D(tN,w.xz*.29-vec2(t*.016,t*.008)).xy-1.)*.42;
      n+=(texture2D(tN,w.xz*.045+t*.004).xy-.5)*.35; n*=mix(1.,.35,smoothstep(8.,30.,ds));
      float ge=0.;for(int i=0;i<10;i++){float a=t-riak[i].z;if(a<4.5&&a>0.){vec2 e=w.xz-riak[i].xy;float r=length(e),k=r-a*.85;float amp=exp(-k*k*26.)*exp(-a*.95)*riak[i].w;n+=e/(r+.02)*sin(k*21.)*amp*1.5;ge+=amp*max(0.,cos(k*21.));}}
      vec3 N=normalize(vec3(n.x,1.,n.y));float fr=.03+.97*pow(1.-max(dot(V,N),0.),4.);
      vec3 dalam=vec3(.006,.03,.038);
      vec2 g=w.xz*.55+n*.5;vec2 id=floor(g);float r=h21(id);vec2 q=fract(g)-.5-(vec2(h21(id+5.),h21(id+8.))-.5)*.5;
      float lp=step(.72,r)*exp(-dot(q,q)*46.)*(.6+.4*sin(t*(.6+r)+r*40.));dalam+=lp*vec3(1.,.5,.16)*.5*smoothstep(14.,3.,ds);
      #if PANTUL==1
      vec2 uv=pr.xy/pr.w;vec3 rf=texture2D(tR,clamp(uv+n*vec2(.11,.19)*min(1.,4./ds+.25),.002,.998)).rgb;
      #else
      vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 rf=mix(cak*.6,vec3(.01,.02,.05),smoothstep(0.,.5,R.y))+vec3(1.,.93,.8)*(pow(max(dot(R,bl),0.),300.)*3.+pow(max(dot(R,bl),0.),18.)*.18);
      #endif
      vec3 c=mix(dalam,rf,clamp(fr*1.25,0.,1.));
      vec2 bp=w.xz-buku.xy;float s=sd(bp,vec2(buku.z,1.06));
      c*=mix(1.,smoothstep(-.02,.55,s)*.75+.25,buku.w); c+=hangat*exp(-max(s,0.)*2.3)*(.25+.9*pow(max(0.,N.x*-.5+N.z*.4+.55),3.))*.09;
      c+=ge*vec3(.55,.75,.8)*.16;
      c=mix(c,cak*.5,1.-exp(-ds*ds*.00065));
      gl_FragColor=vec4(c,1.);}`}));
  airM.renderOrder = -5; scene.add(airM);

  // --- serbuk cahaya (jejak jari) ---
  const NP = Q.serbuk, pos = new Float32Array(NP * 3), sz = new Float32Array(NP), P = Array.from({length: NP}, () => ({l: 0, m: 1, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0, s: 1})); let pi = 0;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('s', new THREE.BufferAttribute(sz, 1));
  const pu = {dpr: {value: 1}}, pts = new THREE.Points(pg, new THREE.ShaderMaterial({uniforms: pu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute float s;varying float a;uniform float dpr;void main(){a=min(1.,s);vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(40.,s*dpr*46./-p.z);gl_Position=projectionMatrix*p;}`, fragmentShader: `varying float a;void main(){float d=length(gl_PointCoord-.5);float f=smoothstep(.5,0.,d);gl_FragColor=vec4(vec3(1.6,1.05,.55)*(f*f*.6+smoothstep(.13,.0,d)*2.)*a,1.);}`}));
  pts.frustumCulled = false; scene.add(pts);
  const tebar = (x, y, z, n = 1, k = .25, up = .25) => { for (let i = 0; i < n; i++) { const p = P[pi = (pi + 1) % NP]; Object.assign(p, {x: x + (Math.random() - .5) * k * .5, y: y + (Math.random() - .5) * k * .3, z: z + (Math.random() - .5) * k * .5, vx: (Math.random() - .5) * k, vy: Math.random() * up + .03, vz: (Math.random() - .5) * k, l: 0, m: 1.4 + Math.random() * 2.6, s: .5 + Math.random() * .8}); } };

  // --- olah akhir: pendar, warna film, butir ---
  const half = {type: THREE.HalfFloatType, depthBuffer: false}, utama = new THREE.WebGLRenderTarget(4, 4, {type: THREE.HalfFloatType, samples: Q.msaa}), mip = Array.from({length: 5}, () => new THREE.WebGLRenderTarget(4, 4, half));
  const fs = new THREE.Scene(), fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fq.frustumCulled = false; fs.add(fq);
  const vs = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`, sm = (u, f, b) => new THREE.ShaderMaterial({uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false, ...(b ? {blending: THREE.AdditiveBlending, transparent: true} : {})});
  const mT = sm({m: {value: null}, px: {value: new THREE.Vector2()}, a: {value: 1}}, `uniform sampler2D m;uniform vec2 px;uniform float a;void main(){vec3 c=texture2D(m,v).rgb*4.;c+=texture2D(m,v+px).rgb+texture2D(m,v-px).rgb+texture2D(m,v+vec2(px.x,-px.y)).rgb+texture2D(m,v+vec2(-px.x,px.y)).rgb;c/=8.;if(a>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,2.2,l);c=min(c,vec3(12.));}gl_FragColor=vec4(c,1.);}`);
  const mN = sm({m: {value: null}, px: {value: new THREE.Vector2()}, k: {value: 1}}, `uniform sampler2D m;uniform vec2 px;uniform float k;void main(){vec3 c=vec3(0.);c+=texture2D(m,v+vec2(-2.,0.)*px).rgb+texture2D(m,v+vec2(2.,0.)*px).rgb+texture2D(m,v+vec2(0.,2.)*px).rgb+texture2D(m,v+vec2(0.,-2.)*px).rgb;c+=2.*(texture2D(m,v+px).rgb+texture2D(m,v-px).rgb+texture2D(m,v+vec2(px.x,-px.y)).rgb+texture2D(m,v+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(c/12.*k,1.);}`, true);
  const mA = sm({m: {value: null}, b: {value: null}, t: U.t, fd: U.terang, px: {value: new THREE.Vector2()}, asp: {value: 1}, fokus: {value: .36}, bt: {value: window.KLIP ? 0 : .028}}, `uniform sampler2D m,b;uniform float t,fd,asp,fokus,bt;uniform vec2 px;
    vec3 aces(vec3 x){x*=.92;const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
    float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){float k=smoothstep(.20,.62,abs(v.y-fokus))*1.7;vec3 c=texture2D(m,v).rgb;
      if(k>.02){vec2 e=px*k;c=(c*2.+texture2D(m,v+e*vec2(1.,.4)).rgb+texture2D(m,v+e*vec2(-1.,-.4)).rgb+texture2D(m,v+e*vec2(.4,-1.)).rgb+texture2D(m,v+e*vec2(-.4,1.)).rgb+texture2D(m,v+e*vec2(.8,.9)).rgb+texture2D(m,v+e*vec2(-.8,-.9)).rgb)/8.;}
      c+=texture2D(b,v).rgb*.42;vec2 q=(v-.5)*vec2(min(asp,1.)*1.1+.2,1.);c*=1.-dot(q,q)*.95;
      c=aces(c*1.18);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.08);c=pow(c,vec3(1./2.2));c+=(hs(v*917.+fract(t)*3.1)-.5)*bt;
      gl_FragColor=vec4(mix(vec3(.0196,.0431,.0863),c,fd),1.);}`);
  const lukis = (m, t) => { fq.material = m; renderer.setRenderTarget(t); renderer.render(fs, fc); };

  const D = {scene, cam, U, kunci, tepi, isi, lampA, lampB, airU, tebar, dpr: 1,
    riak(x, z, a = 1) { riak[ri = (ri + 1) % 10].set(x, z, U.t.value, a); },
    ukur(w, h, dpr) { renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); const a = w * dpr | 0, b = h * dpr | 0; utama.setSize(a, b); let mw = a, mh = b; for (const r of mip) { mw = Math.max(2, mw >> 1); mh = Math.max(2, mh >> 1); r.setSize(mw, mh); } RT?.setSize(a * Q.pantul | 0, b * Q.pantul | 0); pu.dpr.value = b / 844; mA.uniforms.px.value.set(1 / a * b / 844, 1 / b * b / 844); mA.uniforms.asp.value = w / h; cam.aspect = w / h; cam.updateProjectionMatrix(); },
    maju(dt) { U.t.value += dt; const t = U.t.value; for (const m of kab.children) { m.position.x += m.userData.v * dt; if (m.position.x > 14) m.position.x = -14; }
      P.forEach((p, i) => { p.l += dt; const k = p.l / p.m; if (k >= 1) { sz[i] = 0; pos[i * 3 + 1] = -9; return; } p.vx += Math.sin(t * 1.3 + i) * .05 * dt; p.vz += Math.cos(t * 1.1 + i * 2) * .05 * dt; p.vx *= 1 - .7 * dt; p.vz *= 1 - .7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; sz[i] = p.s * Math.sin(Math.PI * Math.min(1, k * 1.02)) * (.7 + .3 * Math.sin(t * 7 + i)); });
      pg.attributes.position.needsUpdate = pg.attributes.s.needsUpdate = true; },
    gambar() {
      airU.tN.value ||= tex('water_n'); langit.position.copy(cam.position);
      if (RT) { const e = cam.matrixWorld.elements; cam.updateMatrixWorld(); const f = new THREE.Vector3(-e[8], -e[9], -e[10]), up = new THREE.Vector3(e[4], -e[5], e[6]); vc.position.set(cam.position.x, -cam.position.y, cam.position.z); vc.up.copy(up); vc.lookAt(vc.position.x + f.x, vc.position.y - f.y, vc.position.z + f.z); vc.projectionMatrix.copy(cam.projectionMatrix); vc.updateMatrixWorld();
        tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
        airM.visible = false; const sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; langit.position.copy(vc.position); renderer.setRenderTarget(RT); renderer.render(scene, vc); renderer.shadowMap.autoUpdate = sa; airM.visible = true; langit.position.copy(cam.position); }
      renderer.setRenderTarget(utama); renderer.render(scene, cam);
      let s = utama; mip.forEach((r, i) => { mT.uniforms.m.value = s.texture; mT.uniforms.px.value.set(.5 / r.width, .5 / r.height); mT.uniforms.a.value = i ? 0 : 1; lukis(mT, r); s = r; });
      const ac = renderer.autoClear; renderer.autoClear = false; for (let i = 4; i > 0; i--) { mN.uniforms.m.value = mip[i].texture; mN.uniforms.px.value.set(.5 / mip[i].width, .5 / mip[i].height); mN.uniforms.k.value = .95; lukis(mN, mip[i - 1]); } renderer.autoClear = ac;
      mA.uniforms.m.value = utama.texture; mA.uniforms.b.value = mip[0].texture; lukis(mA, null);
    }, fokus: mA.uniforms.fokus};
  return D;
}
