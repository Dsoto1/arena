"""Opt-in for a mixed cast that can fill Standard with unused kit variants."""


def stage(dest, patch):
    # Keep 436 strict without a live roster. The fallback check charges the
    # largest possible visible set regardless of which equipment is showing.
    patch(dest / 'src/board/436-fighterpages.js',
          ('function checkBudget(name,pages){', 'function checkBudget(name,pages,guards){'),
          ('    if(pinned+largest>limits[name]*1024*1024)throw Error(\'Combined', """    const cap=limits[name]*1024*1024;
    if(pinned+largest>cap&&pinned<=cap&&typeof guards==='function'){
      const idle=Object.entries(pages).filter(([key])=>key.endsWith('-idle'))
        .map(([,p])=>4*p.w*p.h).sort((a,b)=>b-a);
      // At most eight occupied seats plus room for one incoming kit.
      if(idle.slice(0,9).reduce((n,b)=>n+b,0)+largest<=cap)return;
    }
    if(pinned+largest>cap)throw Error('Combined"""),
          ('    checkBudget(name,pages);\n    return {...tier,pages,cells:',
           '    checkBudget(name,pages,tier.guards);\n    return {...tier,pages,cells:'),
          ('    checkBudget(name,pages);\n    const mounts=',
           '    checkBudget(name,pages,tier.guards);\n    const mounts='),
          ('      if(bytes+reserved+size>limit)return false;', """      // Wait for in-flight decodes. Only if a single page still cannot
      // fit may we release a guard that nobody on the board is wearing.
      if(!reserved&&bytes+size>limit&&tier.guards){
        const inUse=tier.guards();
        for(const [key,item] of live){
          if(bytes+size<=limit)break;
          if(inUse.has(key))continue;
          live.delete(key);
          bytes-=item.size;
          evictions++;
          release(item.image);
        }
      }
      if(bytes+reserved+size>limit)return false;"""))

    patch(dest / 'src/board/437-fitted.js',
          ('    let tier=base||{pages:{},cells:{}};', """    let tier=base||{pages:{},cells:{}};
    if(name==='standard'&&original&&printed.length>=6&&S.players.length<=8)tier.guards=()=>{
      const inUse=new Set();
      for(const p of S.players){
        const shot=playing(p);
        const f=shot?(p===shot.p?shot.attacker:shot.defender):profileFor(p);
        if(f)inUse.add((stock(p,f)?'':'bare-')+f.id+'-idle');
      }
      return inUse;
    };"""),
          ('    if(!actor||actor.body||stock(p,profile))return actor||null;', """    if(!actor)return null;
    if(actor.body||stock(p,profile)){
      // A previously inactive variant may have yielded its slot. Never
      // paint a closed bitmap or the wrong kit while that page reloads.
      if(pages.tier.guards){
        const bare=!stock(p,profile);
        const key=(bare?'bare-':'')+actor.role+'-idle';
        const image=pages.get(key,false);
        if(!image){
          if(!actor.restoring){
            const cache=pages;
            actor.restoring=cache.request(key,true).then(img=>{
              if(img&&pages===cache)refresh();
            }).catch(()=>{}).finally(()=>{actor.restoring=null});
          }
          return null;
        }
        if(!bare)actor.move.bm.idle.bm=image;
      }
      return actor;
    }"""))

    # Validate the mixed library with the same live-set option as the staged
    # game. No bypass of checkBudget, socket validation or manifest counts.
    patch(dest / 'tools/tests/tfitCast.js',
          ('    for(const f of F.cast){',
           """    // Validate every manifest, with only eight occupied seats.
    const seated=[...F.cast,...F.profiles].slice(0,8);
    if(name==='standard')pack.guards=()=>new Set(seated.map(f=>f.id+'-idle'));
    for(const f of F.cast){"""))
