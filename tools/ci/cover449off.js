/* tcover448 with 449 OFF (its kill switch, set before the page loads) — the same page and the same test: does the WebKit page-crash
   rate of tcover448 on the CI runner follow 449? Workflow webkit.yml, tests="tcover448 ../ci/cover449off tcover448 ../ci/cover449off …". */
const B=require('../tests/_browser');const launch=B.chromium.launch.bind(B.chromium);
B.chromium.launch=async(...a)=>{const b=await launch(...a);const nc=b.newContext.bind(b);
  b.newContext=async(...x)=>{const c=await nc(...x);await c.addInitScript(()=>{try{localStorage.setItem('flavius_shade449off','1')}catch(e){}});
    c.on('page',p=>p.once('load',async()=>{try{console.log('449 on in the page:',await p.evaluate(()=>typeof SHADE449!=='undefined'?SHADE449.on:'absent'))}catch(e){}}));return c};return b};
console.log('REPORT cover449off · 449 OFF (flavius_shade449off=1)');
require('../tests/tcover448.js');
