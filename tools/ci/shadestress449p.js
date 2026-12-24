/* shadestress449p — the stress of shadestress449 at phone size only, 449 off first then on. */
process.env.SCREENS=process.env.SCREENS||'phone';process.env.ORDER=process.env.ORDER||'off,on';process.env.STRESS=process.env.STRESS||'150';
require('./shadestress449.js');
