/* Aulus study. Keep the modeller's wrist bones, grips and shaft-fit pass.
   Rebuild only the two rigid meshes in their own local frames (metres).
   The straps, brackets and handle behind the shield still come from rig92. */
function aulusArms(T, api, haftCut=0, pad=0) {
  const { wR, wL } = api._dbg.B.rig.bones;
  const axe = wR.children.find(m => m.userData.w4?.k === 'axe');
  const shield = wL.children.find(m => m.userData.g102 && m.geometry.type === 'CylinderGeometry'
    && m.geometry.parameters.radiusTop === 0.34);
  const oldBoss = wL.children.find(m => m.userData.g102 && m.geometry.type === 'SphereGeometry'
    && m.geometry.parameters.radius === 0.05);
  if (!axe || !shield || !oldBoss) throw new Error('Aulus needs the axe and round shield mounts from rig92');

  // One indexed mesh per item, including its relief, so every detail takes
  // part in the same fit measurement and rendering costs one draw per hand.
  const gold = '#f6b94f', light = '#ffe499', brass = '#bf7530', bronze = '#704023';
  const tau = Math.PI * 2;
  function assemble(build) {
    const pos = [], norm = [], rgb = [], indices = [];
    build((g, tint, x = 0, y = 0, z = 0) => {
      const c = new T.Color(tint), offset = pos.length / 3;
      const p = g.attributes.position, n = g.attributes.normal;
      for (let i = 0; i < p.count; ++i) {
        pos.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z);
        norm.push(n.getX(i), n.getY(i), n.getZ(i));
        rgb.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < (g.index ? g.index.count : p.count); ++i)
        indices.push(offset + (g.index ? g.index.getX(i) : i));
    });
    const out = new T.BufferGeometry();
    for (const [k, a] of [['position', pos], ['normal', norm], ['color', rgb]])
      out.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    out.setIndex(indices);
    return out;
  }
  const disc = (r, h, n = 36) => new T.CylinderGeometry(r, r, h, n).rotateX(Math.PI / 2);
  const hoop = (r, w, n = 48) => new T.TorusGeometry(r, w, 6, n);
  const dome = (x, y, z) => new T.SphereGeometry(1, 12, 8).scale(x, y, z);
  const relief = (path, depth, bevel) => new T.ExtrudeGeometry(path, {
    depth, curveSegments: 12, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2
  }).translate(0, 0, -depth / 2);
  function vesper(add) {
    // The palm surrounds y=0. The thong winds up to the polished wood.
    const band = (r, h, y, c) => add(new T.CylinderGeometry(r, r, h, 16), c, 0, y);
    band(0.021, 0.64-haftCut, 0.19-haftCut/2, '#6c3521');
    band(0.023, 0.28, 0.013, '#751d1a');
    for (let i = 0; i < 12; i++)
      add(hoop(0.021, 0.004, 16).rotateX(1.35), '#bb4225', 0, -0.108 + 0.022 * i);
    for (const y of [-0.13, 0.15, 0.374, 0.438, 0.565]) {
      const at=y>.2?y-haftCut:y;
      band(0.029, 0.023, at, brass);
      band(0.030, 0.007, at + 0.005, light);
    }
    // Move the entire iron as one piece, preserving the position of the grip.
    const mount=add;
    add=(g,c,x,y,z)=>mount(g,c,x,y-haftCut,z);
    // The back of the iron is square. Two deep arcs flare into the bit.
    const iron = new T.Shape();
    iron.moveTo(-0.087, -0.05);
    iron.lineTo(0, -0.05);
    iron.quadraticCurveTo(0.157, -0.027, 0.156, -0.171);
    iron.quadraticCurveTo(0.303, 0, 0.156, 0.171);
    iron.quadraticCurveTo(0.157, 0.027, 0, 0.05);
    iron.lineTo(-0.087, 0.05);
    iron.closePath();
    add(relief(iron, 0.034, 0.006), '#7a8995', 0, 0.5);
    const edge = new T.Shape();
    edge.moveTo(0.156, -0.171);
    edge.quadraticCurveTo(0.303, 0, 0.156, 0.171);
    edge.quadraticCurveTo(0.388, 0, 0.156, -0.171);
    add(relief(edge, 0.026, 0.004), '#f3f5f3', 0, 0.5);
    add(new T.BoxGeometry(0.018, 0.115, 0.058), '#404654', -0.082, 0.5);
    add(new T.BoxGeometry(0.009, 0.112, 0.055), gold, -0.067, 0.5);
    for (const sign of [-1, 1]) {
      add(disc(0.045, 0.02), bronze, 0, 0.5, sign * 0.025);
      add(hoop(0.038, 0.005, 18), gold, 0, 0.5, sign * 0.035);
      add(dome(0.02, 0.02, 0.015), light, 0, 0.5, sign * 0.036);
      for (let j = 0; j < 8; ++j) {
        const a = j * tau / 8;
        add(new T.ConeGeometry(0.008, 0.023, 4).rotateZ(a), gold,
          -0.022 * Math.sin(a), 0.5 + 0.022 * Math.cos(a), sign * 0.037);
      }
    }
  }
  function sol(mount) {
    // Back the central boss with a leather grip pad to leave room at the rim
    // for the mantle. Retain the modeller's handle, straps and wrist pivot.
    if(pad){
      mount(disc(.162,pad,48),'#40221b',0,0,pad/2-.015);
      mount(hoop(.153,.009,48),bronze,0,0,-.015);
    }
    const add=(g,c,x=0,y=0,z=0)=>mount(g,c,x,y,z+pad);
    // Dark lacquer, turned bronze rim and sixteen repoussé rays.
    add(disc(0.332, 0.03, 64), '#141e25');
    add(disc(0.322, 0.004, 64), '#472b24', 0, 0, -0.015);
    add(hoop(0.322, 0.018, 64), brass);
    add(hoop(0.322, 0.008, 64), light, 0, 0, 0.014);
    add(hoop(0.302, 0.0045, 64), gold, 0, 0, 0.015);
    add(hoop(0.298, 0.006, 64), brass, 0, 0, -0.016);
    for (let i = 0; i < 16; ++i) {
      const a = tau * i / 16, b = a + tau / 32;
      const tip = i % 2 ? 0.194 : 0.257;
      // The ridge splits each ray into a lit facet and a shadow facet.
      for (const sign of [-1, 1]) {
        const tri = new T.BufferGeometry();
        tri.setAttribute('position', new T.Float32BufferAttribute([
          0, 0.081, 0.047, sign * 0.021, 0.093, 0.016, 0, tip, 0.019
        ], 3));
        if (sign === -1) tri.setIndex([0, 2, 1]);
        tri.computeVertexNormals();
        add(tri.rotateZ(a), sign === 1 ? gold : light);
      }
      add(dome(0.012, 0.012, 0.01), gold, Math.cos(b) * 0.274, Math.sin(b) * 0.274, 0.016);
    }
    // A sculpted face on the central boss, legible as one gold disc at 1×.
    add(disc(0.098, 0.02), bronze, 0, 0, 0.025);
    add(hoop(0.09, 0.01), gold, 0, 0, 0.035);
    add(dome(0.077, 0.089, 0.043), gold, 0, -0.003, 0.038);
    for (const sign of [-1, 1]) {
      add(dome(0.03, 0.008, 0.011).rotateZ(sign * 0.25), light, sign * 0.032, 0.02, 0.075);
      add(dome(0.016, 0.005, 0.005).rotateZ(sign * 0.12), bronze, sign * 0.031, 0.005, 0.076);
      add(dome(0.018, 0.011, 0.009), gold, sign * 0.038, -0.011, 0.07);
    }
    add(new T.ConeGeometry(0.012, 0.05, 6), light, 0, 0, 0.083);
    add(dome(0.02, 0.004, 0.006), bronze, 0, -0.038, 0.076);
    add(dome(0.016, 0.005, 0.006), light, 0, -0.045, 0.074);
  }
  function replace(mesh, name, geo) {
    mesh.name = name;
    mesh.geometry.dispose();
    mesh.geometry = geo;
    mesh.material.map?.dispose();
    mesh.material.dispose();
    mesh.material = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.22, roughness: 0.48, side: T.DoubleSide });
    if (mesh.userData.ink) mesh.userData.ink.visible = false;
  }
  // Vesper and the stock axe both have their cutting bit on +X. Keep the
  // wrist's knuckle direction and let the camera determine the silhouette.
  replace(axe, 'Vesper', assemble(vesper));
  if(pad){
    const support=wL.children.find(m=>m.userData.shieldPart==='brace');
    if(!support)throw Error('Missing forearm brace');
    const g=support.geometry;
    g.computeBoundingBox();
    const depth=g.boundingBox.max.z-g.boundingBox.min.z;
    // The pad moves the disc, leaving the strap on the forearm. Extend just
    // the disc end of its post along local +Z until it meets the new back.
    g.scale(1,1,(depth+pad)/depth).translate(0,0,pad/2);
  }
  const up = new T.Vector3(0, 1, 0).applyQuaternion(shield.getWorldQuaternion(new T.Quaternion()).invert());
  replace(shield, 'Sol', assemble(sol).rotateZ(Math.atan2(-up.x, up.y)));
  oldBoss.visible = false;
  if (oldBoss.userData.ink) oldBoss.userData.ink.visible = false;
  return { axe, shield };
}
