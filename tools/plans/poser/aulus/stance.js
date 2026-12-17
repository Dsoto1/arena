// Open stance from the cover illustration. Targets are in millimetres in rig space.
function aulusStance(api) {
  const spec={
    p:[-18,-42,0],f:{L:[213,-100,29],R:[-220,111,-23]},
    j:{pe:[-2,8,1],sp:[-2,-7,1],ch:[0,-4,0],ne:[-2,11,-1],he:[-11,24,-2]},
    h:{R:[-588,1264,96],L:[303,1097,265]},
    hp:{R:[.47,-1,-.26],L:[1,-.16,1.2]}
  };
  api.setPose(api.specPose(spec));
  api.align('R',{tf:[.196,1,-.12]});
  api.align('L',{o:[.61,-.043,1]});
  api.setPose(api.pose());
  api.turn.updateMatrixWorld(true);
}
