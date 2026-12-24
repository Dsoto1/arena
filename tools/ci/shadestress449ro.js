/* shadestress449ro — the stress of shadestress449 at Retina size with 449 ON only (one block fills the WebKit job's 400 s a test:
   off and on together never fitted, so the "on" block at this size had not run to its end). */
process.env.SCREENS=process.env.SCREENS||'retina';process.env.ORDER=process.env.ORDER||'on';process.env.STRESS=process.env.STRESS||'90';
require('./shadestress449.js');
