/* Görüntü çekirdeği: malzemeler (kesit yüzü taramalı), stüdyo ışığı, salon ve son işlem (temas gölgesi, alan derinliği, parlama, film tonu).
   Kesit: içi görünen arka yüzler, kesme düzleminin üstündeki gerçek noktaya taşınarak boyanır; tarama düzleme yapışık durur. */
window.GORUNTU = (function () {
  "use strict";
  var T = THREE, C = T.ShaderChunk;
  /* Her malzeme, alfa kanalına kameraya uzaklığını yazar; son işlem buradan okur. */
  C.fog_fragment += "\nif(gl_FragColor.a>.999) gl_FragColor.a=1./gl_FragCoord.w;\n";
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }

  var GURULTU = [
    "float kh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}",
    "float kg(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}"
  ].join("\n");
  /* doku: 0 yok, 1 fırçalı, 2 tornalı, 3 ince kum, 4 kauçuk, 5 kumaş */
  var KES = { duz: 0, sac: 1, dolu: 2, celik: 3, kopuk: 4, lam: 5, bakir: 6 };
  function isle(m, o) {
    o = o || {}; var duz = o.duz, U = { uDoku: { value: o.doku || 0 }, uDO: { value: o.dokuOlcek || 1 }, uKesR: { value: lin(o.kesR || "#c9c4c1") }, uKesT: { value: KES[o.kes || "sac"] }, uKesA: { value: (o.adim || 2) * 0.004 }, uSol: o.sol || { value: 0 }, uCad: { value: o.cad ? 1 : 0 } };
    for (var k in (o.u || {})) U[k] = o.u[k];
    if (duz) { m.clippingPlanes = duz; m.clipShadows = true; m.side = T.DoubleSide; }
    m.userData.u = U;
    m.onBeforeCompile = function (s) {
      for (var k in U) s.uniforms[k] = U[k];
      s.vertexShader = "varying vec3 vObj;\n" + (o.vp || "") + "\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj=position;\n" + (o.vb || "")).replace("#include <project_vertex>", (o.vw ? "" : "") + "#include <project_vertex>\n" + (o.vs || ""));
      var f = s.fragmentShader;
      f = "varying vec3 vObj;uniform float uDoku,uDO,uKesT,uKesA,uSol,uCad;uniform vec3 uKesR;\n" + GURULTU + "\nbool kesik=false;vec3 kP=vec3(0.),kN=vec3(0.);\n" + (o.fp || "") + "\n" + f;
      f = f.replace("#include <color_fragment>", [
        "#include <color_fragment>",
        "float cMet=metalness,cRou=roughness;",
        "if(uCad>.5){vec3 q=diffuseColor.rgb;float mx=max(q.r,max(q.g,q.b)),mn=min(q.r,min(q.g,q.b)),st=(mx-mn)/(mx+.001);",
        " if(st<.22){ if(mx<.1){cMet=.35;cRou=.46;diffuseColor.rgb=q*.42;} else if(mx<.62){cMet=.88;cRou=.36;diffuseColor.rgb=q*1.15;} else {cMet=.0;cRou=.42;diffuseColor.rgb=q*.82;} }",
        " else {cMet=.12;cRou=.42;diffuseColor.rgb=pow(q,vec3(1.18));if(q.g>q.r*2.&&q.g>q.b*2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.1,.24,.13),.8);if(q.r>.6&&q.g>.5&&q.b<.2)diffuseColor.rgb*=.8;} }",
        "#if NUM_CLIPPING_PLANES > 0",
        "if(!gl_FrontFacing){float t=0.;for(int i=0;i<UNION_CLIPPING_PLANES;i++){vec4 pl=clippingPlanes[i];float d=dot(vClipPosition,pl.xyz);float q=abs(d)>1e-7?pl.w/d:0.;if(q>t&&q<=1.02){t=q;kN=-pl.xyz;}}",
        " if(t>0.){kesik=true;kP=-vClipPosition*t;}}",
        "{vec3 w=(kP-viewMatrix[3].xyz)*mat3(viewMatrix),n=kN*mat3(viewMatrix);vec3 a=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n+vec3(1e-6)));vec3 b=cross(n,a);vec2 p=vec2(dot(w,a),dot(w,b))/uKesA;",
        " float g=p.x+p.y,fw=max(fwidth(g),1e-4),ln=abs(fract(g)-.5)*2.,cz=(1.-smoothstep(.16-fw*2.,.16+fw*2.,1.-ln))*0.+smoothstep(.72-fw*2.,.72+fw*2.,ln)*clamp(1.2-fw*2.2,0.,1.);",
        " float g2=p.x-p.y,f2=max(fwidth(g2),1e-4),l2=abs(fract(g2)-.5)*2.,c2=smoothstep(.72-f2*2.,.72+f2*2.,l2)*clamp(1.2-f2*2.2,0.,1.);",
        " float ny=kg(vec3(p*7.,3.))*.5+kg(vec3(p*vec2(1.3,31.),9.))*.5,sn=clamp(1.-fwidth(p.y)*6.,0.,1.);",
        " if(kesik){vec3 k=uKesR;float mt=.55;",
        "  if(uKesT<.5){k*=.92+.12*ny*sn;mt=.2;} else if(uKesT<1.5){k*=(1.-.5*cz)*(.9+.16*ny*sn);} else if(uKesT<2.5){k*=1.-.42*cz;mt=0.;} else if(uKesT<3.5){k*=(1.-.45*max(cz,c2))*(.9+.16*ny*sn);mt=.7;}",
        "  else if(uKesT<4.5){float c=kg(vec3(p*.9,1.))*.4+kg(vec3(p*3.7,5.))*.6;k*=.72+.5*c;mt=0.;} else if(uKesT<5.5){float fy=max(fwidth(p.y),1e-4),y=abs(fract(p.y)-.5)*2.;k*=1.-.62*smoothstep(.62-fy*2.,.62+fy*2.,y)*clamp(1.3-fy*2.,0.,1.);mt=.6;} else {k*=.86+.2*ny*sn;mt=.75;}",
        "  diffuseColor.rgb=k;cMet=mt;cRou=.44;}}",
        "#endif", o.fc || ""].join("\n"));
      f = f.replace("#include <roughnessmap_fragment>", "float roughnessFactor=cRou;").replace("#include <metalnessmap_fragment>", "float metalnessFactor=cMet;");
      f = f.replace("#include <normal_fragment_maps>", [
        "#include <normal_fragment_maps>",
        "if(kesik)normal=normalize(kN);",
        "else if(uDoku>.5){vec3 q=vObj*uDO;float h=0.,am=0.;",
        " if(uDoku<1.5){vec3 z=q*vec3(.35,9.,9.);h=kg(z)+.5*kg(z*2.1);am=.05;}",
        " else if(uDoku<2.5){float r=length(q.xz);vec3 z=vec3(r*9.,q.y*9.,0.);h=kg(z)+.5*kg(z*2.3);am=.05;}",
        " else if(uDoku<3.5){h=kg(q*6.);am=.05;} else if(uDoku<4.5){h=kg(q*3.)+.6*kg(q*9.);am=.13;}",
        " else {h=sin(q.x*5.)*sin(q.y*5.)*.5+sin(q.z*5.)*sin(q.y*5.)*.5+kg(q*3.);am=.12;}",
        " vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);float fs=clamp(1.6-length(vec2(length(dFdx(q)),length(dFdy(q))))*(uDoku<2.5?9.:5.),0.,1.);",
        " roughnessFactor=clamp(roughnessFactor*(1.+(h-.75)*.55*fs),.05,1.);",
        " vec3 c1=cross(Y,normal),c3=cross(normal,X);float dt=dot(X,c1);vec3 gr=sign(dt)*(dFdx(h)*c1+dFdy(h)*c3);normal=normalize(abs(dt)*normal-gr*am*fs*length(X)*2.);}", o.fn || ""].join("\n"));
      f = f.replace("#include <lights_fragment_begin>", C.lights_fragment_begin.replace(/receiveShadow/g, "(receiveShadow&&!kesik)"));
      f = f.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + (o.fe || ""));
      f = f.replace("#include <fog_fragment>", "if(uSol>0.){float gr=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(gr),gl_FragColor.rgb,.45)*.3,uSol);}\n#include <fog_fragment>\nif(kesik)gl_FragColor.a=-kP.z;");
      s.fragmentShader = f;
    };
    m.customProgramCacheKey = function () { return [duz ? duz.length : 0, o.vp, o.vb, o.vs, o.fp, o.fc, o.fn, o.fe].join("|"); };
    return m;
  }
  function mal(hex, p, met, o) { return isle(new T.MeshStandardMaterial({ color: lin(hex), roughness: p, metalness: met }), o); }
  /* saydam şeyler uzaklık bilgisini bozmasın */
  function saydam(m) { m.transparent = true; m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; m.depthWrite = false; return m; }

  /* ---- stüdyo: yansımalar için karanlık oda, büyük yumuşak ışık kutuları ---- */
  function cevre(r) {
    var s = new T.Scene(), kg = new T.SphereGeometry(20, 32, 16), kr = [], i; for (i = 0; i < kg.attributes.position.count; i++) { var y = Math.min(1, Math.max(0, kg.attributes.position.getY(i) / 28 + 0.36)); kr.push(0.1 + 0.1 * y, 0.092 + 0.108 * y, 0.088 + 0.122 * y); }
    kg.setAttribute("color", new T.Float32BufferAttribute(kr, 3)); var oda = new T.Mesh(kg, new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })); s.add(oda);
    [[8, 5, 0, 10, 1, 7.5], [3.2, 9, -10, 3, 5, 5.5], [2, 11, 10, 2, 5, 7], [1.2, 12, 6, 2, -10, 5], [1.2, 12, -6, 2, -10, 4], [9, 1.4, 0, -3, 11, 1.6]].forEach(function (p) {
      var m = new T.Mesh(new T.PlaneGeometry(p[0], p[1]), new T.MeshBasicMaterial({ color: new T.Color(p[5], p[5] * 0.98, p[5] * 0.95), side: T.DoubleSide })); m.position.set(p[2], p[3], p[4]); m.lookAt(0, 0, 0); s.add(m);
    });
    var g = new T.PMREMGenerator(r), t = g.fromScene(s, 0.015).texture; g.dispose(); return t;
  }

  /* ---- salon: ufukta ışık perdesi, uzakta dikey ışık yarıkları ---- */
  function salon() {
    var U = { uR: { value: lin("#1f5f63") }, uG: { value: 1 } };
    var m = new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false,
      vertexShader: "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}",
      fragmentShader: "varying vec3 v;uniform vec3 uR;uniform float uG;float kh(vec2 p){return fract(sin(dot(p,vec2(12.99,78.2)))*43758.5);}void main(){vec3 d=normalize(v);float y=d.y,a=atan(d.z,d.x);vec3 c=uR*(.055+.34*exp(-abs(y+.02)*4.6));float k=a*7./3.14159265,i=floor(k),f=abs(fract(k)-.5);float yar=smoothstep(.075,.02,f)*smoothstep(-.03,.03,y)*smoothstep(.42,.05,y);c+=mix(uR,vec3(1.,.9,.78),.55)*yar*(.25+.35*kh(vec2(i,3.)));float yan=smoothstep(.3,.0,f)*smoothstep(-.02,.06,y)*smoothstep(.5,.0,y);c+=uR*yan*.16;c*=mix(1.,.55,smoothstep(.0,-.5,y));gl_FragColor=vec4(c*uG,1.);gl_FragColor.a=900.;}" });
    var o = new T.Mesh(new T.SphereGeometry(50, 48, 24), m); o.frustumCulled = false; o.renderOrder = -10; o.userData.u = U; return o;
  }

  /* ---- son işlem ---- */
  function son(r) {
    var yok = !r.capabilities.isWebGL2, kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sah = new T.Scene(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; sah.add(quad);
    if (yok) { r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; return { boyut: function () {}, ciz: function (s, k) { r.render(s, k); }, u: {} }; }
    var V = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}", hf = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false };
    var a = new T.WebGLMultisampleRenderTarget(4, 4, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, stencilBuffer: true }), ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), b1 = new T.WebGLRenderTarget(4, 4, hf), b2 = new T.WebGLRenderTarget(4, 4, hf); a.samples = 4;
    var U = { t: { value: a.texture }, o: { value: ao.texture }, b: { value: b1.texture }, px: { value: new T.Vector2() }, p: { value: new T.Vector2() }, od: { value: 1 }, ac: { value: 0.6 }, r: { value: 1 }, z: { value: 0 }, poz: { value: 1 }, yon: { value: new T.Vector2() } };
    function sh(f) { return new T.ShaderMaterial({ uniforms: U, vertexShader: V, fragmentShader: "varying vec2 v;uniform sampler2D t,o,b;uniform vec2 px,p,yon;uniform float od,ac,r,z,poz;\n" + f, depthTest: false, depthWrite: false, blending: T.NoBlending }); }
    var AO = sh([ /* p: yarı görüş açısının tanjantı; r: dünya yarıçapı */
      "float gu(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}",
      "vec3 yer(vec2 u){float w=texture2D(t,u).a;return vec3((u*2.-1.)*p*w,w);}",
      "void main(){vec3 c=yer(v);if(c.z>800.){gl_FragColor=vec4(1.);return;}",
      "vec3 x1=yer(v+vec2(px.x,0.))-c,x2=c-yer(v-vec2(px.x,0.)),y1=yer(v+vec2(0.,px.y))-c,y2=c-yer(v-vec2(0.,px.y));vec3 dx=abs(x1.z)<abs(x2.z)?x1:x2,dy=abs(y1.z)<abs(y2.z)?y1:y2;vec3 n=normalize(cross(dy,dx));if(n.z>0.)n=-n;",
      "float g=gu(gl_FragCoord.xy)*6.2831,top=0.;float R=r;vec2 rs=R/(p*2.*c.z);rs=min(rs,vec2(.16));",
      "for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=g+f*6.2831*4.;vec2 u=v+vec2(cos(an),sin(an))*rs*sqrt(f);vec3 d=yer(u)-c;float l=length(d)+1e-6,k=max(0.,dot(d/l,n)-.06);top+=k*smoothstep(R*1.6,R*.2,l);}",
      "gl_FragColor=vec4(clamp(1.-top/14.*2.7,0.,1.));}"].join("\n"));
    var PAR = sh("void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=min(texture2D(t,v+vec2(i,j)*px*2.).rgb,vec3(8.));c/=9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.3,3.5,l),1.);}");
    var BUL = sh("void main(){vec3 c=texture2D(b,v).rgb*.196;for(int i=1;i<7;i++){float f=float(i),w=exp(-f*f/14.)*.17;c+=(texture2D(b,v+yon*f).rgb+texture2D(b,v-yon*f).rgb)*w;}gl_FragColor=vec4(c,1.);}");
    var SON = sh([
      "float gu(vec2 q){return fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))));}",
      "float coc(float w){return clamp(abs(w-od)/w*ac-.012,0.,1.);}",
      "vec3 aces(vec3 x){x*=.5;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}",
      "void main(){vec4 m=texture2D(t,v);float w=m.a,cm=coc(w),mr=.0135;vec2 as=vec2(px.y/px.x,1.);as=vec2(px.x/px.y,1.);vec3 c=min(m.rgb,vec3(12.));float tw=1.,g=gu(gl_FragCoord.xy)*6.2831;",
      "for(int i=0;i<22;i++){float f=(float(i)+.5)/22.,an=float(i)*2.39996+g;float rr=sqrt(f);vec2 u=v+vec2(cos(an),sin(an))*rr*mr*as;vec4 q=texture2D(t,u);float cq=coc(q.a);float k=q.a>w-od*.01?min(cq,cm):cq;k=smoothstep(rr-.12,rr+.12,k);c+=min(q.rgb,vec3(12.))*k;tw+=k;}c/=tw;",
      "float a=0.,aw=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=v+(vec2(i,j)+.5)*px*2.;float d=texture2D(t,u).a,k=exp(-abs(d-w)/w*60.);a+=texture2D(o,u).r*k;aw+=k;}a=aw>1e-4?a/aw:1.;c*=mix(vec3(a),vec3(1.),smoothstep(.0,1.,cm)*.5);",
      "c+=texture2D(b,v).rgb*.5;c=aces(c*poz);vec2 e=v-.5;c*=1.-dot(e,e)*.55;c=mix(12.92*c,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(gu(gl_FragCoord.xy+z*17.)-.5)*.014;gl_FragColor=vec4(c,1.);}"].join("\n"));
    function gec(m, h) { quad.material = m; r.setRenderTarget(h || null); r.render(sah, kam); }
    return { u: U, boyut: function (w, h) { a.setSize(w, h); ao.setSize(w >> 1, h >> 1); b1.setSize(w >> 2, h >> 2); b2.setSize(w >> 2, h >> 2); U.px.value.set(1 / w, 1 / h); },
      ciz: function (s, k, odak, acik, ry) { var au = r.shadowMap.autoUpdate; r.setRenderTarget(a); r.clear(); r.render(s, k); var tn = Math.tan(k.fov * Math.PI / 360); U.p.value.set(tn * k.aspect, tn); U.od.value = odak; U.ac.value = acik; U.r.value = ry; U.z.value = (U.z.value + 0.137) % 1; gec(AO, ao); gec(PAR, b1); U.yon.value.set(U.px.value.x * 4, 0); gec2(b1, b2); U.yon.value.set(0, U.px.value.y * 4); gec2(b2, b1); U.b.value = b1.texture; gec(SON, null); } };
    function gec2(x, y) { U.b.value = x.texture; gec(BUL, y); }
  }
  return { isle: isle, mal: mal, saydam: saydam, lin: lin, cevre: cevre, salon: salon, son: son, GURULTU: GURULTU };
})();
