/* 476-hasroot.js — style rules that ask "does the page contain X" no longer make the browser re-check the whole page (C17, 2026-12-31).
   Two rules were written as body:has(X) … (208: hide the card tooltip while the try-on box shows; 457: the Manager toast on phones). With body as the
   element that :has() is asked of, every element added or removed ANYWHERE in the page makes the browser doubt body's answer, and Chromium then
   re-works the style of every element a :has() rule could reach (every div, span, b, svg, p, small, .btn…: about 360 elements at each refresh of the
   match panels, three quarters of all style work in a playing match). The released game has done this since v0.92.
   Here the question is answered once, by script, and written on <html> as a mark:   body:has(X)  →  body:is(:where(html[data-has476~="K"]) *, X:not(*))
   The first branch matches body exactly when the mark K is set; the second never matches (:not(*)) and is there only so that the rule keeps the weight
   :has(X) gave it (as 469 does with :is()). The mark is kept true by one observer that asks document.querySelector for each X after the page changed,
   before the next frame is painted. Rules, elements and what a player sees stay as they are.
   BUILT EARLY (right after 00d-bus) so that style sheets are rewritten as they are added: a browser that has once asked body the :has() question
   keeps doubting it. Kill switch: localStorage flavius_has476off=1 (reload). Test thas476. */
const HAS476={on:false,args:[],rules:0,sheets:0,syncs:0,flips:0,
  /* text → text with every :has() that hangs on a body / html / :root compound replaced */
  rewrite(text){if(!HAS476.on||typeof text!=='string'||text.indexOf(':has(')<0)return text;let out='',i=0;
    for(;;){const k=text.indexOf(':has(',i);if(k<0)break;
      let s=k;while(s>0&&!/[\s,>+~{}()]/.test(text[s-1]))s--;const comp=text.slice(s,k);
      let d=1,e=k+5;while(e<text.length&&d>0){const c=text[e];if(c==='(')d++;else if(c===')')d--;e++}
      if(d!==0||!/^(body|html|:root)(?![\w-])/.test(comp)){out+=text.slice(i,k+5);i=k+5;continue}
      const arg=text.slice(k+5,e-1).trim(),parts=[];{let q=0,b=0;for(let j=0;j<=arg.length;j++){const c=arg[j];if(c==='('||c==='[')q++;else if(c===')'||c===']')q--;if(j===arg.length||c===','&&q===0){parts.push(arg.slice(b,j).trim());b=j+1}}}
      const root=/^body/.test(comp)?'body':'html',key=root+'\n'+arg;let K=HAS476.args.findIndex(a=>a.key===key);if(K<0){K=HAS476.args.length;const m=parts.length===1&&/^#([\w-]+)/.exec(arg);HAS476.args.push({key,root,arg,on:false,id:m?m[1]:''})}
      out+=text.slice(i,k)+':is('+(root==='body'?`:where(html[data-has476~="${K}"]) *`:`:where([data-has476~="${K}"])`)+','+parts.map(p=>p+':not(*)').join(',')+')';i=e;HAS476.rules++}
    return out+text.slice(i)},
  /* a style sheet already in the page: its rules one by one */
  sheet(s){let l=null;try{l=s.cssRules}catch(e){}if(!l)return;const walk=list=>{for(const r of list){const was=r.selectorText;
      if(was&&was.indexOf(':has(')>=0){const now=HAS476.rewrite(was);if(now!==was)try{r.selectorText=now}catch(e){}}if(r.cssRules&&r.cssRules.length)walk(r.cssRules)}};walk(l)},
  sweep(){if(!HAS476.on)return;const n=HAS476.args.length;for(const s of document.styleSheets)if(!HAS476.seen.has(s)){HAS476.seen.add(s);HAS476.sheets++;HAS476.sheet(s)}if(HAS476.args.length!==n)HAS476.sync()},
  /* the marks: K is set exactly while the page holds X under body (or under html) */
  sync(){if(!HAS476.on||!document.body)return;HAS476.syncs++;const el=document.documentElement;let v='';
    /* a question that starts with #id is "no" at once while the page holds no such id (0.5 ms a change in Safari's engine otherwise) */
    for(let K=0;K<HAS476.args.length;K++){const a=HAS476.args[K];let hit=false;try{hit=!(a.id&&!document.getElementById(a.id))&&!!(a.root==='body'?document.body:el).querySelector(':scope '+a.arg)}catch(e){}if(hit)v+=(v?' ':'')+K;if(hit!==a.on){a.on=hit;HAS476.flips++}}
    if((el.getAttribute('data-has476')||'')!==v){if(v)el.setAttribute('data-has476',v);else el.removeAttribute('data-has476')}}};
(()=>{let off=false;try{off=localStorage.getItem('flavius_has476off')==='1'}catch(e){}
  if(off||typeof document==='undefined'||typeof MutationObserver!=='function'||!document.head||!document.styleSheets||!document.styleSheets[Symbol.iterator])return;
  try{if(!CSS.supports('selector(:is(:where(a) *,b:not(*)))')||!CSS.supports('selector(:has(a))'))return}catch(e){return}
  HAS476.on=true;HAS476.seen=new WeakSet();
  /* a <style> on its way into the page: its text is rewritten before the browser reads it */
  const fix=n=>{try{if(n&&n.nodeType===1&&n.tagName==='STYLE'&&!n.isConnected){const t=n.textContent,u=HAS476.rewrite(t);if(u!==t)n.textContent=u}}catch(e){}return n};
  for(const host of [document.head,document.documentElement]){for(const m of ['appendChild','insertBefore']){const base=host[m];host[m]=function(n){fix(n);return base.apply(this,arguments)}}
    for(const m of ['append','prepend']){const base=host[m];host[m]=function(){for(const n of arguments)fix(n);return base.apply(this,arguments)}}}
  /* the sheets that were there already (01-head's own), and any that came another way */
  const boot=()=>{HAS476.sweep();HAS476.sync();
    /* the sheets are looked through again only when a style sheet came or changed; the marks are asked again after every change (two querySelector calls) */
    new MutationObserver(recs=>{let st=false;for(const r of recs){if(r.type!=='childList')continue;if(r.target.nodeName==='STYLE'){st=true;break}
        for(const n of r.addedNodes)if(n.nodeName==='STYLE'||n.nodeName==='LINK'){st=true;break}if(st)break}
      if(st)HAS476.sweep();HAS476.sync()}).observe(document.documentElement,{subtree:true,childList:true,attributes:true})};
  HAS476.sweep();if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot,{once:true})})();
