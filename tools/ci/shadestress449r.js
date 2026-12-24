/* shadestress449r — the stress of shadestress449 at Retina size only, 449 off first then on (the WebKit job's 400 s a test hold two blocks). */
process.env.SCREENS=process.env.SCREENS||'retina';process.env.ORDER=process.env.ORDER||'off,on';process.env.STRESS=process.env.STRESS||'90';
require('./shadestress449.js');
