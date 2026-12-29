/* Stüdyo ışığı: metal yüzeylerde yansıyan softbox'lar. */
window.ISIK = function (r) {
    var T = THREE;
    var s = new T.Scene(), oda = new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: new T.Color(0.34, 0.33, 0.34), side: T.BackSide })); s.add(oda);
    [[7, 7, -4, 7, 6, 6.5], [3, 9, 8.5, 1, 3, 5], [9, 2.4, 1, -9, 4, 3.2], [2.2, 10, -9, -2, 2, 2.6], [5, 5, 3, 2, 9.4, 5]].forEach(function (p) {
      var m = new T.Mesh(new T.PlaneGeometry(p[0], p[1]), new T.MeshBasicMaterial({ color: new T.Color(p[5], p[5], p[5] * 0.98), side: T.DoubleSide })); m.position.set(p[2], p[3], p[4]); m.lookAt(0, 0, 0); s.add(m);
    });
    var g = new T.PMREMGenerator(r); var t = g.fromScene(s, 0.02).texture; g.dispose(); return t;
};
