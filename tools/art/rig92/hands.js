/* A closed power grip for the Studio's field sculptor. Coordinates below are
   millimetres about the actual wrist mount. X reaches along the fingers,
   Y points out through the back of the hand and Z up the handle. The grip
   remains part of the skin and follows the wrist through every pose. */
export function humanGrip({add_, M, C, S, hd, Hn, W0, tip, sx, grip, gripBar, add, mul,
                    radius, tilt}) {
  const mount = gripBar(W0, tip, sx, grip);
  const angle = tilt * Math.PI / 180;
  const X = add(mul(hd.u, Math.sin(angle)), mul(hd.f, -Math.cos(angle)));
  const Z = add(mul(hd.u, Math.cos(angle)), mul(hd.f, Math.sin(angle)));
  const at = (x,y,z) => add(mount.c, mul(add(add(mul(X,x),mul(hd.o,y)),mul(Z,z)), .001));
  const link = (a,b,r,s,k) => add_(C(a,b,r*.001,s*.001,Hn(k*.001)));
  const pad = (a,b,r,d,k) => add_(M(a,b,r*.001,d*.001,Z,Hn(k*.001)));

  // The carpal pad broadens from the wrist into two distinct fleshy heels.
  pad(hd.at(-.08),at(-6, radius+13, 0),22,40,11);
  pad(hd.at(.06,-.006,-.012),at(-12, radius+8, -26),16,19,9);
  pad(hd.at(.03,-.009,.010),at(-radius-7, -7, 32),21,22,9);

  // Four palm rays converge at the wrist. The knuckle ridge steps down
  // towards the little finger. Greater curl on a narrow handle lets the
  // fingertips return under the palm without lengthening the finger bones.
  const arch = radius+10;
  const extra = (23.5-radius)*3.1;
  for (const [level,width,offset,curl] of [
    [32,11.7,  2, 6], [10,12, 0, 12], [-11,11,-5, 7], [-30,9.7,-12,-7]
  ]) {
    const ring = (deg,z,r=arch) => {
      const a=deg*Math.PI/180;
      return at(r*Math.cos(a),r*Math.sin(a),z);
    };
    const knuckle=at(offset-10,arch+2,level);
    const ridge=hd.at(.20,.014,level*.00064);
    link(hd.at(.20,0,level*.00068),knuckle,width+2,width,7);
    link(ridge,knuckle,4.2,7.6,4);
    add_(S(knuckle,(width+1)*.001,Hn(.003)));
    const proximal=ring(46-extra*.27-offset*.54,level*.99,arch+4);
    const middle=ring(-6-extra*.63-offset*.37,level*.95,arch+2);
    const distal=ring(-48-extra*.82-curl*.48,level*.91,arch+1);
    const pulp=ring(-86-extra-curl,level*.88,arch-2);
    link(knuckle,proximal,width,width*.94,3.5);
    link(proximal,middle,width*.94,width*.89,2.6);
    link(middle,distal,width*.89,width*.83,2.8);
    link(distal,pulp,width*.83,width*.78,2.2);
  }

  // Oppose the thumb over the returning index and middle fingers.
  const web=at(-arch-4,8,32), MCP=at(-arch,-15,39);
  const IP=at(-15,-arch-7,35), end=at(8,-arch-11,22);
  link(hd.at(.15,-.016,.023),web,16,15,7);
  link(web,MCP,15,13,5);
  link(MCP,IP,13,12,4);
  link(IP,end,12,10.7,3);

  // The field blends soften the palm. Restore a through-channel under
  // the wrap with 1.8 mm allowance so the skin contacts the handle.
  const bore = (radius-1.8)*.001;
  add_(C(at(0,0,-65), at(0,0,65),bore,bore,{...Hn(.0015),op:'sub'}));
}
