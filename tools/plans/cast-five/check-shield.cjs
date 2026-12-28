// Offline rig check. From the cast-five directory, pass the Aulus studio
// and the cast-2b tools/plans paths used by bake.cjs. Emit JSON to stdout.
const fs=require('node:fs'),{resolve,join}=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const [studio,plans,root=process.cwd()]=process.argv.slice(2).map(x=>resolve(x));
const role=require(join(root,'roles.json')).find(f=>f.id==='thraex');
const profile=require(join(root,'../../../src/board/436-fighterpages')).profiles.find(f=>f.id===role.rig);
const keys=[...new Set(Object.values(profile.clips).flat().map(String))];
assert.equal(keys.length,69);
keys.push(...require(join(root,'diagonal.json')).thraex.map(k=>'d'+k));
async function check(){
  const browser=await chromium.launch();
  try{
    const pg=await browser.newPage(),errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    for(const f of ['three93','tok93'])await pg.addScriptTag({path:resolve(studio,'../../../../assets/'+f+'.js')});
    const game=fs.readFileSync(join(root,'../../../src/board/311-v100anim.js'),'utf8');
    await pg.addScriptTag({content:game.slice(game.indexOf('const AN100L='),game.indexOf('/* ANIM100_LIB:END'))});
    const scripts=(base,files)=>files.map(f=>join(base,f+'.js'));
    for(const path of [
      ...scripts(studio,['figure','fighters','build-human','stance','visage','arms','cuirass','boots','lighting','attire','grip-check','rival','duel','match-walk','match-stride']),
      ...scripts(plans,['soldier/mesh','soldier/portrait','soldier/lorica','cast2b/rig']),
      ...scripts(root,['atelier','thraex'])
    ])await pg.addScriptTag({path});
    assert.deepEqual(errors,[]);
    const result=await pg.evaluate(async({role,keys})=>{
      const T=THREE93,actor=await sculpt(T,role),{api,board,right,left}=actor;
      const {turn,B}=api,b=B.rig.bones,V=(...xyz)=>new T.Vector3(...xyz);
      const node=k=>b[k].getWorldPosition(V()),mm=n=>Math.round(n*10000)/10;
      const deg=(x,y)=>+(x.angleTo(y)*180/Math.PI).toFixed(1);
      // Measure the actual rim in shield space. The grip supports belong
      // to the shield, so fist-to-bar contact is checked by the pose solver.
      turn.updateMatrixWorld(true);
      const origin=board.matrixWorld.clone().invert(),box=new T.Box3(),a=V();
      board.traverseVisible(m=>{
        if(!m.isMesh)return;
        const mat=origin.clone().multiply(m.matrixWorld),pos=m.geometry.attributes.position;
        for(let i=0;i<pos.count;i++)box.expandByPoint(a.fromBufferAttribute(pos,i).applyMatrix4(mat));
      });
      const xEdge=Math.max(-box.min.x,box.max.x),yEdge=Math.max(-box.min.y,box.max.y);
      if(!(xEdge>.22 && yEdge>.30))throw Error('No shield rim');
      // Conservative envelope in metres for the arched leather, rim and
      // shield boss. Positive scores separate samples from this envelope.
      function score({x,y,z}){
        const a=Math.abs(x),h=Math.abs(y),curve=.72*Math.min(xEdge,a)**2;
        const shell=Math.max(a-xEdge,h-yEdge,-.010-curve-z,z+curve-.041);
        const boss=Math.max(a-.150,h-.160,-.023-z,z-.125);
        return Math.min(shell,boss);
      }
      const frames={},worst={},changed={};
      for(const key of keys){
        positionActor(T,actor,key.replace(/^d/,''),true);
        const shoulder=node('sL'),elbow=node('eL'),wrist=node('wL');
        changed[key]={
          drop:mm(shoulder.y-elbow.y),rise:mm(wrist.y-elbow.y),
          bend:deg(elbow.clone().sub(shoulder),wrist.clone().sub(elbow)),
          hand:left.getWorldPosition(V()).toArray().map(mm)
        };
        const {tip}=positionActor(T,actor,key);
        turn.updateMatrixWorld(true);
        const inv=board.matrixWorld.clone().invert();
        const [s,e,w]=['sL','eL','wL'].map(node);
        const n=V(0,0,1).transformDirection(board.matrixWorld);
        const local=o=>o.getWorldPosition(V()).applyMatrix4(inv);
        const grip=local(left);
        const row=frames[key]={
          tip:tip.map(mm),ankles:['aL','aR'].map(k=>node(k).toArray().map(mm)),
          hand:left.getWorldPosition(V()).toArray().map(mm),
          drop:mm(s.y-e.y),rise:mm(w.y-e.y),bend:deg(e.clone().sub(s),w.clone().sub(e)),
          foreNormal:deg(w.clone().sub(e),n),grip:grip.toArray().map(mm),sicaGap:Infinity
        };
        const q=V(),coords=V(),tmp=V();
        turn.traverseVisible(m=>{
          if(!m.isMesh)return;
          let sword=false;
          for(let g=m;g;g=g.parent){
            if(g===board||g===left||g.userData.shieldPart)return;
            if(g===right)sword=true;
          }
          const name=sword?'sica':m.isSkinnedMesh?'body':'kit';
          const {position,skinIndex,skinWeight}=m.geometry.attributes;
          const mat=inv.clone().multiply(m.matrixWorld);
          let skin;
          if(m.isSkinnedMesh){
            m.skeleton.update();
            skin=m.skeleton.bones.map((bone,k)=>mat.clone().multiply(m.bindMatrixInverse)
              .multiply(bone.matrixWorld).multiply(m.skeleton.boneInverses[k]).multiply(m.bindMatrix));
          }
          let best=Infinity;
          function sample(){
            const gap=score(q);
            if(gap>=best)return;
            best=gap;
            if(!worst[name]||gap<worst[name].score)
              worst[name]={score:gap,key,part:m.name||name,point:q.toArray().map(mm)};
          }
          for(let i=0;i<position.count;i++){
            if(skin){
              coords.fromBufferAttribute(position,i);
              q.setScalar(0);
              for(let j=0;j<4;j++){
                const a=skinWeight.getComponent(i,j);
                if(a)q.addScaledVector(tmp.copy(coords).applyMatrix4(skin[skinIndex.getComponent(i,j)]),a);
              }
            }else q.fromBufferAttribute(position,i).applyMatrix4(mat);
            // If every sword vertex lies outside the same rim plane,
            // every triangle connecting those vertices does too.
            if(sword)row.sicaGap=Math.min(row.sicaGap,mm(box.min.x-q.x));
            sample();
          }
          // The sica is triangulated. Include edge midpoints and face
          // centroids, so the broad flat cannot slip past a tip-only test.
          if(sword){
            const idx=m.geometry.index;
            const pt=i=>V().fromBufferAttribute(position,idx?idx.getX(i):i).applyMatrix4(mat);
            for(let i=0;i<(idx?.count??position.count);i+=3){
              const a=pt(i),b=pt(i+1),c=pt(i+2);
              q.addVectors(a,b).multiplyScalar(.5);sample();
              q.addVectors(b,c).multiplyScalar(.5);sample();
              q.addVectors(a,c).multiplyScalar(.5);sample();
              q.addVectors(a,b).add(c).multiplyScalar(1/3);sample();
            }
          }
          if(Number.isFinite(best))row[name]=Math.min(row[name]??Infinity,mm(best));
        });
      }
      return {halfExtentsMm:[mm(xEdge),mm(yEdge)],worst,frames,changed};
    },{role,keys});
    assert.deepEqual(errors,[]);
    process.stdout.write(JSON.stringify(result,null,2)+'\n');
    for(const [key,r] of Object.entries(result.frames)){
      const free=result.changed[key];
      assert(free.drop>100 && free.rise>20 && free.bend<135,'Free arm at '+key);
      if(key==='0'){
        // Cover the chest. The fist rises and moves both inward and back.
        const [x,y,z]=free.hand,[sx,sy,sz]=r.hand;
        assert(x<sx && z<sz && y>sy && Math.hypot(x-sx,z-sz)>40 && y-sy>70,'Open off-hand guard');
      }
      assert(r.drop>100 && r.rise>25 && r.bend>50 && r.bend<125,'Shield arm posture at '+key);
      assert(Number.isFinite(r.sicaGap)&&r.sicaGap>0,'Sica and shield need clearance at '+key);
      assert(r.body>0&&r.kit>0&&r.sica>0,'Shield intrusion at '+key);
      assert(r.grip[0]===0 && r.grip[1]===0 && r.grip[2]===-92,'Shield bar displaced at '+key);
    }
    const short=result.frames['52'],long=result.frames.d52;
    assert(long.tip[2]-short.tip[2]>250 && Math.abs(long.tip[0])<45,'Diagonal point of contact');
    assert.deepEqual(long.ankles[1],short.ankles[1],'Planted rear foot');
    assert(Math.abs(long.ankles[0][2]-short.ankles[0][2]-95)<1,'Lead step');
    for(const name of ['sica','body','kit'])assert(result.worst[name]?.score>0,'Check shield clearance for '+name);
  } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
