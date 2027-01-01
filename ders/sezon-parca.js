/* Sezon parçaları. Boylar kılavuzların nominal değerleridir. 1 sahne birimi = 10 cm.
   Küçük pahlar, kumaş kırışıkları, dikişler ve renk tonları görsel temsildir. */
(function (w) {
  'use strict';
  var PI = Math.PI, inch = 0.254;
  var toplar = {
    // çap, renk, yüzey
    top: [1.5, 0xffdf18, 'köpük'],
    top1995: [24 * inch, 0xeac649, 'vinil'],
    top1995buyuk: [30 * inch, 0xee6539, 'vinil'],
    top2004: [13 * inch, 0x7f42b9, 'vinil'],
    top2004buyuk: [30 * inch, 0xffdb17, 'vinil'],
    top2006: [7 * inch, 0xe66b34, 'köpük'],
    top2008: [40 * inch, 0xd52332, 'kumaş'],
    top2008mavi: [40 * inch, 0x2051be, 'kumaş'],
    top2010: [27.5 * inch / PI, 0xe1e0d5, 'futbol'],
    top2012: [25 * inch / PI, 0xf37e22, 'basket'],
    top2014: [24 * inch, 0xd72336, 'kumaş'],
    top2014mavi: [24 * inch, 0x254fad, 'kumaş'],
    top2016: [10 * inch, 0x888d92, 'köpük'],
    top2019: [13 * inch, 0xff641a, 'kauçuk'],
    top2020: [7 * inch, 0xfcdc23, 'köpük'],
    top2022: [9.5 * inch, 0xe4333b, 'tenis'],
    top2022mavi: [9.5 * inch, 0x2860c5, 'tenis'],
    algae: [16.25 * inch, 0x16b47b, 'kauçuk']
  };
  toplar.top2021 = toplar.top2020;
  toplar.top2025 = toplar.algae;
  toplar.top2026 = toplar.top;

  function yap(c, ad) {
    var T = (c && c.THREE) || w.THREE, grup = new T.Group();
    grup.name = 'sezon-' + ad;
    grup.userData.ad = ad;

    function malzeme(renk, puruz, ek) {
      return new T.MeshStandardMaterial(Object.assign({
        color: new T.Color(renk).convertSRGBToLinear(), roughness: puruz, metalness: 0
      }, ek));
    }
    function ekle(geo, mat, isim) {
      var m = new T.Mesh(geo, mat);
      m.name = isim;
      m.castShadow = m.receiveShadow = true;
      grup.add(m);
      return m;
    }
    function yuzey(konum, indis, renk, mat, isim) {
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(konum, 3));
      if (renk.length) {
        mat.vertexColors = true;
        geo.setAttribute('color', new T.Float32BufferAttribute(renk, 3));
      }
      geo.setIndex(indis);
      geo.computeVertexNormals();
      return ekle(geo, mat, isim);
    }
    // Dıştan yukarı, içten aşağı dolaşan kesit. Eğriyi çevre boyunca birleştirir.
    // Her satır [yarıçap, y, ton, köşe üssü]. Sıfır yarıçap tek köşedir.
    function kesit(profil, n, mat, isim, kapali, duzelt) {
      var pos = [], idx = [], rgb = [], sira = [];
      profil.forEach(function (p, j) {
        var r = p[0], satir = [];
        for (var i = 0; i < (r === 0 ? 1 : n); i++) {
          var a = i * 2 * PI / n, x = Math.sin(a), z = Math.cos(a), k = p[3];
          var boy = k ? r / Math.pow(Math.pow(Math.abs(x), k) + Math.pow(Math.abs(z), k), 1 / k) : r;
          var v = [x * boy, p[1], z * boy, p[2] == null ? 1 : p[2]];
          if (duzelt) duzelt(v, a, j, i);
          satir.push(pos.length / 3);
          pos.push(v[0], v[1], v[2]);
          if (Array.isArray(v[3])) rgb.push.apply(rgb, v[3]);
          else rgb.push(v[3], v[3], v[3]);
        }
        sira.push(satir);
      });
      for (var j = 0; j < sira.length - (kapali ? 0 : 1); j++) {
        var alt = sira[j], ust = sira[(j + 1) % sira.length];
        for (var i = 0; i < n; i++) {
          var a = alt[i % alt.length], b = alt[(i + 1) % alt.length];
          var d = ust[i % ust.length], e = ust[(i + 1) % ust.length];
          if (a !== b) idx.push(a, b, d);
          if (d !== e) idx.push(b, e, d);
        }
      }
      return yuzey(pos, idx, rgb, mat, isim);
    }
    function top(s) {
      var r = s[0] / 2, tip = s[2], tenis = tip === 'tenis', basket = tip === 'basket';
      var prof = [], lat = [];
      for (var j = -12; j <= 12; j++) {
        if (!j) lat.push(-0.036, -0.02, 0, 0.02, 0.036);
        else lat.push(j * PI / 24);
      }
      lat.forEach(function (t) {
        var oluk = Math.abs(t) === 0.02 ? 0.997 : 1;
        prof.push([Math.abs(t) === PI / 2 ? 0 : r * Math.cos(t) * oluk, r * Math.sin(t)]);
      });
      // Tenis topundaki kesintisiz açık renkli eğri, diğerlerinde kalıp birleşimi.
      var mat = malzeme(tenis || basket ? 0xffffff : s[1], tip === 'vinil' ? 0.38 : tip === 'kauçuk' ? 0.57 : 0.85);
      var temel = new T.Color(s[1]).convertSRGBToLinear();
      kesit(prof, 48, mat, 'top', false, function (v, a, j, i) {
        var t = lat[j], ol = Math.abs(t) < 0.025;
        if (tenis) {
          var enlem = t + Math.sin(2 * a) * 0.73 * Math.cos(t);
          var boy = r * Math.cos(enlem);
          v[0] = boy * Math.sin(a); v[1] = r * Math.sin(enlem); v[2] = boy * Math.cos(a);
          v[3] = ol ? [0.99, 0.94, 0.78] : temel.toArray();
        } else if (tip === 'kumaş') {
          v[3] = i % 8 === 0 ? 0.67 : 1;
        } else if (tip === 'futbol') {
          v[3] = (i + (j > 14 ? 4 : 0)) % 8 === 0 || ol ? 0.69 : 1;
        } else if (basket) {
          v[3] = ol || i % 12 === 0 ? [0.038, 0.028, 0.021] : temel.toArray();
        } else {
          v[3] = (t === 0 ? 0.82 : 1) * (0.99 + 0.01 * Math.sin(i * 23 + j * 73));
        }
      });
    }
    function delikliTop() {
      // 2017, Şekil 3-36. Deliklerin dağılımı ve cidar görsel yaklaşımdır.
      // Her ikosahedron yüzüne bir dairesel açıklık ve bir iç çeper örülür.
      var r = 2.5*inch, temel = new T.IcosahedronGeometry(1,0);
      var p = temel.attributes.position, pos = [], rgb = [], idx = [], normal = [];
      for (var f=0; f<p.count; f+=3) {
        var v = [0,1,2].map(function (i) {return new T.Vector3().fromBufferAttribute(p,f+i);});
        var kutup = v[0].clone().add(v[1]).add(v[2]).normalize();
        var bas = pos.length/3;
        for (var i=0; i<12; i++) {
          var k = Math.floor(i/4);
          var dis = v[k].clone().lerp(v[(k+1)%3],i%4/4).normalize();
          var yan = dis.clone().addScaledVector(kutup,-kutup.dot(dis)).normalize();
          var agiz = kutup.clone().multiplyScalar(Math.cos(0.213)).addScaledVector(yan,Math.sin(0.213));
          var ara = dis.clone().add(agiz).normalize();
          [dis,ara,agiz,agiz,ara,dis].forEach(function (u,j) {
            var ic = j>=3, boy = ic ? r*0.961 : r, tint = ic ? 0.54 : 1;
            pos.push(u.x*boy,u.y*boy,u.z*boy);
            var n = u.clone().multiplyScalar(ic?-1:1);
            if (j===2 || j===3) n.addScaledVector(yan,-0.64).normalize();
            normal.push(n.x,n.y,n.z);
            rgb.push(tint,tint,tint);
          });
          for (var j=0; j<5; j++) {
            var a=bas+6*i+j, b=bas+6*((i+1)%12)+j;
            idx.push(a,b,a+1,b,b+1,a+1);
          }
        }
      }
      temel.dispose();
      var m = yuzey(pos,idx,rgb,malzeme(0xd6e73b,0.46),'delikli polietilen top');
      m.geometry.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
    }
    function halka(dis, ic, renk, sisik) {
      var r = (dis - ic) / 4, R = (dis + ic) / 4, p = [];
      for (var i = 0; i < 20; i++) {
        var a = i * PI / 10;
        p.push([R + r * Math.cos(a), r * Math.sin(a), sisik && i % 10 === 0 ? 0.86 : 1]);
      }
      var saydam = sisik && ad !== 'tup2011';
      kesit(p, 64, malzeme(renk, sisik ? 0.31 : 0.86,
        saydam ? {transparent: true, opacity: 0.83} : {}), 'halka', true);
      grup.userData.icCapCm = 10 * ic;
    }
    function boru() {
      var R = 2.25 * inch, r = 2 * inch, y = 11.875 * inch / 2, b = 0.006;
      kesit([[R, -y+b], [R, y-b], [R-b, y], [r+b, y], [r, y-b, 0.78],
        [r, y-0.12, 0.66], [r, -y+0.12, 0.66], [r, -y+b, 0.78],
        [r+b, -y], [R-b, -y]], 64, malzeme(0xf4f5f1, 0.42), 'PVC boru', true);
      grup.userData.icCapCm = 20 * r;
    }
    function koni() {
      // 2023, Şekil 5-26. Kare taban, dört köşe ayağı, uç ve taban açıklığı.
      var h = 12.8125 * inch, y = h / 2, ayak = 0.25 * inch, taban = -y + ayak;
      var dis = 8.375 * inch / 2, omuz = 6.625 * inch / 2, uc = 1.75 * inch / 2, delik = inch / 2;
      var gomlek = malzeme(0xffd914, 0.56);
      kesit([[dis-0.014, taban, 0.91, 20], [dis, taban+0.014, 1, 20],
        [dis, taban+0.12, 1, 20], [dis-0.012, taban+0.147, 1, 20],
        [dis-0.035, taban+0.16, 1, 20], [omuz, taban+0.16],
        [omuz-0.064, taban+0.19], [omuz-0.088, taban+0.25],
        [uc+0.012, y-0.07], [uc, y-0.012], [uc-0.01, y],
        [delik+0.01, y], [delik, y-0.012, 0.81], [delik, y-0.05, 0.69],
        [omuz-0.18, taban+0.11, 0.61], [omuz-0.166, taban+0.015, 0.71],
        [omuz-0.15, taban, 0.84]], 64, gomlek, 'içi açık kauçuk koni', true);
      var ayakGeo = new T.BoxGeometry(0.35, ayak, 0.35);
      [-1, 1].forEach(function (x) {
        [-1, 1].forEach(function (z) {
          ekle(ayakGeo, gomlek, 'ayak').position.set(x * (dis-0.23), -y + ayak/2, z * (dis-0.23));
        });
      });
      grup.userData.icCapCm = 20 * delik;
    }
    function disk() {
      // 2013, §2.2.10. Taşınan diskin altındaki çanak açık kalır.
      var R = 5.5 * inch, h = 0.7 * inch;
      var p = [[0, h-0.035, 0.89], [0.66*R, h-0.046, 0.89], [0.79*R, h-0.073, 0.88],
        [0.88*R, h-0.12, 0.83], [0.929*R, -h+0.08, 0.77], [0.924*R, -h+0.025, 0.86],
        [0.932*R, -h], [0.967*R, -h], [0.989*R, -h+0.025], [R, -h+0.094],
        [0.996*R, 0.018], [0.984*R, 0.066], [0.95*R, 0.106], [0.895*R, 0.134],
        [0.85*R, 0.15], [0.825*R, 0.153], [0.81*R, 0.146, 0.85], [0.8*R, 0.157],
        [0.76*R, 0.16], [0.69*R, 0.166], [0, h]];
      kesit(p, 64, malzeme(ad === 'diskmavi' ? 0x285abe : ad === 'diskbeyaz' ? 0xeef0eb : 0xe12d39, 0.44), 'uçan disk', false);
    }
    function hatch() {
      // Çizgiler baskının sade geometrik temsili. İki yüzün dış bandı beyazdır.
      var R = 9.5 * inch, r = 3 * inch, h = 3 * inch / 32, k = R - inch;
      var p = [[k, -h], [k, h], [r+0.002, h], [r, h-0.002], [r, -h+0.002], [r+0.002, -h]];
      kesit(p, 64, malzeme(0xafc5d2, 0.32, {transparent:true, opacity:0.42, depthWrite:false}), 'polikarbonat', true);
      kesit([[R, -h+0.006], [R, h-0.006], [R-0.006, h], [k, h], [k, -h], [R-0.006, -h]],
        64, malzeme(0xf3f1e9, 0.98), 'beyaz tutunma bandı', true);
      var sari = malzeme(0xeeb210, 0.61), gri = malzeme(0x3b4347, 0.69);
      function serit(ic, dis, aci, yay, mat, yon, adet) {
        var m = ekle(new T.RingGeometry(ic, dis, adet, 1, aci, yay), mat, 'panel şeridi');
        m.rotation.x = -yon * PI/2;
        m.position.y = yon * (h + 0.012); // panel yüzeyiyle çakışmasın
      }
      [1,-1].forEach(function (yon) {
        serit(r,r+0.19,0,2*PI,gri,yon,64);
        serit(k-0.16,k,0,2*PI,sari,yon,64);
        for (var i=0; i<4; i++) {
          var a = i * PI/2 + PI/4;
          serit(r+0.19,k-0.16,a-0.054,0.108,gri,yon,3);
          if (i%2 === 0) {
            serit(r+0.19,r+0.31,a+0.054,PI/2-0.108,sari,yon,16);
            serit(r+0.31,k-0.16,a+0.054,PI/2-0.108,gri,yon,16);
          }
        }
      });
      grup.userData.icCapCm = 20 * r;
    }
    function kup() {
      // Şişkin altı yüz, yüz birleşimlerinde kaynak dikişi. Ortak köşeler
      // tek indisle tanımlandığından yumuşak yüzeyde aydınlatma kopmaz.
      var r = 9.5 * inch / 2, pos = [], idx = [], rgb = [], ortak = {};
      var adim = [-1,-0.976,-0.93,-0.83,-0.67,-0.48,-0.25,0,0.25,0.48,0.67,0.83,0.93,0.976,1];
      function nokta(x,y,z) {
        var key = [x,y,z].join('/');
        if (ortak[key] != null) return ortak[key];
        var kenar = [x,y,z].filter(function (v) {return Math.abs(v) === 1;}).length > 1;
        var k = r * (kenar ? 0.987 : 1) / Math.pow(Math.pow(x,4)+Math.pow(y,4)+Math.pow(z,4), 0.25);
        var ton = kenar ? 0.65 : 1;
        rgb.push(ton,ton,ton);
        pos.push(x*k,y*k,z*k);
        ortak[key] = pos.length/3-1;
        return ortak[key];
      }
      [0,1,2].forEach(function (eksen) {
        [-1,1].forEach(function (yon) {
          var once;
          adim.forEach(function (v) {
            var satir = adim.map(function (u) {
              var p = [];
              p[eksen] = yon;
              p[(eksen+1)%3] = u * yon;
              p[(eksen+2)%3] = v;
              return nokta(p[0],p[1],p[2]);
            });
            if (once) {
              for (var i=1; i<satir.length; i++) {
                idx.push(once[i-1],once[i],satir[i-1],once[i],satir[i],satir[i-1]);
              }
            }
            once = satir;
          });
        });
      });
      yuzey(pos,idx,rgb,malzeme(0x9632ba,0.47),'şişme PVC küp');
    }
    function kasa() {
      // 2018, Şekil 3-22. Kapalı sarı kılıfın altında kasanın ağzı ve sert çeperi.
      var r = 6.5 * inch, y = 5.5 * inch, f = y - 0.425;
      var profil = [[0,-y], [r-0.1,-y], [r-0.044,-y+0.03], [r-0.015,-y+0.089],
        [r-0.014,-y+0.19], [r-0.049,-y+0.225], [r-0.042,-0.43], [r-0.049,0.02],
        [r-0.067,0.056], [r-0.04,0.09], [r-0.052,f-0.12], [r-0.018,f-0.056],
        [r-0.013,f-0.026], [r-0.014,f+0.026], [r-0.014,f+0.091], [r,y-0.114],
        [r,y-0.053], [r-0.037,y-0.009], [r-0.073,y], [r-0.137,y-0.027],
        [r-0.43,y-0.022], [0,y-0.015]];
      profil.forEach(function (p) {p[3]=34;});
      var sari = malzeme(0xffd918,0.84);
      kesit(profil,64,sari,'naylon kılıflı süt kasası',false,function (v,a,j,i) {
        if (j<3 || j>14) return;
        var kiris = Math.sin(16*a+0.48*j) * Math.cos(i*2+j*0.47);
        var genlik = j>=11 ? 0.003 : 0.017;
        v[0] += Math.sin(a)*genlik*kiris;
        v[2] += Math.cos(a)*genlik*kiris;
        v[3] = (j===8 ? 0.79 : 0.97) + 0.03*kiris;
      });
      kesit([[r-0.02,f-0.027,0.76,34],[r-0.005,f-0.022,1,34],
        [r-0.005,f+0.022,1,34],[r-0.02,f+0.027,0.76,34]],
        64,malzeme(0xbcc4bd,0.7),'fermuar',false);
      var klips = ekle(new T.BoxGeometry(0.092,0.128,0.03),malzeme(0x83877f,0.38,{metalness:0.41}),'fermuar ucu');
      klips.position.set(0.74,f-0.036,r-0.015);
    }

    if (Object.prototype.hasOwnProperty.call(toplar, ad)) top(toplar[ad]);
    else switch (ad) {
      case 'top2017': delikliTop(); break;
      case 'tup': case 'tup2007': case 'tup2007mavi':
        halka(32*inch,13*inch,ad==='tup2007mavi'?0x2260d4:0xdd2834,true); break;
      case 'tup2011':
        // 12 in iç açıklık, 7–8 in aralığının ortasındaki 7,5 in kesit.
        halka(27*inch,12*inch,0xdcdedc,true); break;
      case 'disk': case 'diskmavi': case 'diskbeyaz': disk(); break;
      case 'kasa': kasa(); break;
      case 'kup': kup(); break;
      case 'koni': koni(); break;
      case 'hatch': hatch(); break;
      case 'halka': halka(14*inch,10*inch,0xff6516,false); break;
      case 'coral': boru(); break;
      default: throw new RangeError('Bilinmeyen sezon parçası: ' + ad);
    }
    var boy = new T.Box3().setFromObject(grup).getSize(new T.Vector3());
    grup.userData.olcuCm = boy.toArray().map(function (v) {return Math.round(v*1e5)/1e4;});
    return grup;
  }
  w.SEZONPARCA = {yap: yap};
})(window);
