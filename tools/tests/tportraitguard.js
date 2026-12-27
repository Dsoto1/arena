/* A14. Old looks can specify a named style, a boolean, or both. Exercise
   the built game, including the classic fallback and cached token sheets. */
const {chromium}=require('./_browser');
const assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
  const b=await chromium.launch();
  try{
    const pg=await b.newPage({viewport:{width:1440,height:900}});
    const errors=[];
    pg.on('pageerror',e=>errors.push(e.message));
    await pg.route(/fonts\.g/,r=>r.abort());
    await pg.addInitScript(()=>{
      Object.defineProperty(navigator,'webdriver',{get:()=>false});
      localStorage.setItem('flavius_firstrun','shown');
      localStorage.setItem('flavius_tok93auto','0');
    });
    await pg.goto('file://'+path.resolve(process.argv[2]||'flavius-arena.html'),{timeout:120000});
    await pg.waitForFunction(()=>window.FLAVIUS_READY,null,{timeout:60000});
    const result=await pg.evaluate(()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const base=Object.freeze({skin:SKINS[2],hair:HAIRS[2],helm:'none',fem:true,fx:'1'});
      const styles=BEARDS.map(([k])=>k).filter(Boolean);
      const raw=p=>FACE99.geom(p,'#a3281f');
      const detail=SETTINGS.face99;
      SETTINGS.face99='off';
      for(const bs of [...styles,'','none']){
        const p=Object.freeze({...base,bs,beard:true});
        const rec={portrait:p,cls:'soldier'};
        for(const f of [faceNorm99(p),fromGlad99({look:p}),fromSpect99(p),fromRecord99(rec),
                        fromLanista99(rec),fromOnlLook99(rec),t93Parts(rec).look]){
          check(f.fem&&!f.bs&&!f.beard,'female look with '+bs);
        }
        check(!face99Out(p).bs,'exported portrait '+bs);
        check(raw(p)===raw(base)&&portraitSVG(p)===portraitSVG(base),'legacy drawing '+bs);
        check(!sc82Spec('soldier',{portrait:p,token:{sc:'1',beard:'full'}}).beard,'online sculpt '+bs);
        check(!t94RefCh({id:'a',look:rec,tok94:{h:'old'}}),'stale online sheet '+bs);
        if(styles.includes(bs)){
          const man={...p,fem:false,beard:false};
          check(faceNorm99(man).bs===bs&&raw(man)!==raw({...man,bs:''}),'male style lost '+bs);
        }
      }
      SETTINGS.face99=detail;
      const cached=faceNorm99({bs:'goatee',fx:'1'});
      cached.fem=true;
      check(!faceNorm99(cached).bs,'old normalized draft');
      const old=Object.freeze({bs:'forked',beard:true});
      check(!fromRecord99({fem:true,portrait:old}).bs&&!fromRecord99({cls:'amazonia',portrait:old}).bs,'inherited build');
      const token=Object.freeze({kind:'human',beard:'full'});
      check(!tokenOfChar({portrait:base,token}).beard&&tokenOfChar({portrait:old,token}).beard==='full','shared token');
      const seat={cls:'soldier',_onlLook:{portrait:base},_onlSc:token};
      check(!tokenForP(seat).beard&&token.beard==='full','resumed online seat');
      check(!specFig({...base,beard:true}).beard,'spectator');
      const sheet=look=>({mode:'3d',sheet:'old',meta:[1,2,3,4],parts:{look}});
      const use=look=>t93Rec({portrait:base,tok93:sheet(look)});
      check(!use(old)&&!use({...old,fem:true})&&!use(null)&&use(base),'3D sheet fallback');
      check(!portraitControlsHTML(base,'data-lnpt').includes('data-lnpt="bs"')&&
              portraitControlsHTML(old,'data-lnpt').includes('data-lnpt="bs"'),'lanista controls');
      for(let i=0;i<100;i++){
        const seed='test'+i,w=gladPortrait(seed,'soldier',true),m=gladPortrait(seed,'soldier');
        for(const p of [w,gladPortrait(seed,'amazonia'),randomPortrait(true)]){
          check(p.fem&&!p.bs&&!p.beard,'generated portrait '+seed);
        }
        for(const k of ['skin','hair','helm','smile','long','bg','scar','paint']){
          check(w[k]===m[k],'seed drift '+k+' '+seed);
        }
      }
      // The match briefing shows the face its player made, never one drawn from the name.
      for(const [id,look] of [['gw',{...base,bs:'full',beard:true}],['gm',{...base,fem:false,bs:'forked'}]]){
        const c={...blankChar(),id,name:'Guard '+id,portrait:look};
        CUSTOM.chars.push(c);registerCustoms();
        const seen=faceNorm99(bf100Look({cls:'cc_'+id,name:c.name,id:1}));
        check(seen.skin===look.skin&&seen.hair===look.hair&&seen.fem===look.fem&&seen.bs===(look.fem?'':'forked'),'briefing face '+id);
        CUSTOM.chars.pop();delete CLASSES['cc_'+id];
      }
      return styles.length;
    });
    // The Ludus rolls and the Liberti keep the face the player made. An older roll whose face was only
    // drawn from its id gets it back; a printed fighter, a kept earlier look and a deleted character do not change.
    const rolls=await pg.evaluate(async()=>{
      const woman={skin:SKINS[4],hair:HAIRS[3],helm:'none',fem:true,hs:'braid',bg:BGS[1]};
      CUSTOM.chars.push({...blankChar(),id:'rw',name:'Rolls Vibia',portrait:woman});registerCustoms();
      const same=(a,b)=>!!a&&Object.keys({...a,...b}).every(k=>a[k]===b[k]),real=S;
      S={...(S||{}),ev:'democritus',locIdx:6,seed:1,players:[],attendance:0,over:true};
      const row=(cls,name)=>({p:{id:1,name,cls,trophies:[],coin:3,stats:{},hp:{},cpu:false},won:true,f:55}),out={};
      try{
        const r=row('cc_rw','Rolls Vibia'),rec=await saveGladiator(r);
        out.saved=same(rec&&rec.portrait,woman)&&same((await Store.getDoc('gladiators',rec.id)).portrait,woman);
        await claimFreedom(r);
        out.freed=same((await Store.getDoc('hall','liberti')).list.find(x=>x.name==='Rolls Vibia').portrait,woman);
        const f=row('cc_rw','Never Saved');await claimFreedom(f);
        out.freedUnsaved=same((await Store.getDoc('hall','liberti')).list.find(x=>x.name==='Never Saved').portrait,woman);
        const old=(id,cls,portrait)=>Store.put('gladiators',id,{id,name:id,cls,portrait,cf:9,wins:1,events:1,status:'active',history:[]});
        const kept={...woman,hs:'long'},gen=gladPortrait('gOld3','soldier'),lost=gladPortrait('gOld4','cc_gone');
        await old('gOld1','cc_rw',gladPortrait('gOld1','cc_rw'));await old('gOld2','cc_rw',kept);await old('gOld3','soldier',gen);await old('gOld4','cc_gone',lost);
        await loadLudus();const by=id=>LUDUS_CACHE.find(g=>g.id===id).portrait;
        Object.assign(out,{healed:same(by('gOld1'),woman),kept:same(by('gOld2'),kept),printed:same(by('gOld3'),gen),deleted:same(by('gOld4'),lost)});
        out.apart=by('gOld1')!==CLASSES.cc_rw.portrait;
      }finally{S=real;CUSTOM.chars.pop();delete CLASSES.cc_rw}
      return out;
    });
    assert.deepEqual(rolls,{saved:true,freed:true,freedUnsaved:true,healed:true,kept:true,printed:true,deleted:true,apart:true});
    await pg.evaluate(async()=>{
      for(let i=0;i<6&&CUR_MODAL;i++){CUR_MODAL.done(null);await new Promise(r=>setTimeout(r,300))}
      menuHide();openStudio('chars');
    });
    const select=(k,v)=>pg.selectOption('#studio [data-f="portrait.'+k+'"]',v,{force:true,timeout:5000});
    await select('fem','');
    await select('bs','goatee');
    assert.equal(await pg.evaluate(()=>ST.draft.portrait.bs),'goatee');
    await select('fem','1');
    assert.ok(await pg.evaluate(()=>{
      const p=ST.draft.portrait;
      return p.fem&&!p.bs&&!p.beard&&!document.querySelector('#studio [data-f="portrait.bs"]');
    }));
    await select('fem','');
    assert.equal(await pg.locator('#studio [data-f="portrait.bs"]').inputValue({timeout:5000}),'');
    assert.deepEqual(errors,[]);
    console.log('PASS portrait guard · '+result+' facial hair styles, legacy records, 300 generated looks, tokens and Studio switches');
  }finally{await b.close()}
})().catch(err=>{console.error('FAIL',err);process.exitCode=1});
