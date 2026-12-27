/* 443 · Shared setting boundary for the match, player board and ludus.
   Apply the new trim to the standard interface only. Keep arena locations,
   class colors, custom palettes, zoom and user contrast choices independent. */
(()=>{
  if(typeof document==='undefined')return;
  let off=false;
  try{off=localStorage.getItem('flavius_ui443off')==='1'}catch{}
  let original=false;
  try{original=localStorage.getItem('flavius_ui452off')==='1'}catch{}
  const sync=()=>{
    const base=['ink','panel','panel2','bone','gold','gold2','muted','line2','blood','blood2'].every(k=>THEME[k]===BASE_THEME[k]);
    document.documentElement.classList.toggle('bronze440',base&&!off);
    document.documentElement.classList.toggle('fr452',base&&!off&&!original);
  };
  const apply=applyTheme;
  applyTheme=function(){const result=apply.apply(this,arguments);sync();return result};
  sync();
  const sheet=document.createElement('style');
  sheet.textContent=`
:where(.bronze440) header.bar{
  background:linear-gradient(90deg,#26190fb3,#20150fc2 37%,#281911ca),var(--panel);
  border-bottom-color:#906734;box-shadow:inset 0 -3px #1b110d,inset 0 -4px #ac86443d,0 3px 11px #130c075c
}
:where(.bronze440) header.bar .btn,:where(.bronze440) header.bar .seg{
  border-color:#795534;border-radius:3px;background:linear-gradient(#382819,#241912);
  color:#f6e6cc;box-shadow:inset 0 1px #efcf8217,0 2px 3px #100a0655
}
:where(.bronze440) header.bar .btn:not(:disabled):hover{background:#4d311f;border-color:#dcb36c}
:where(.bronze440) #sideTabs{
  background:linear-gradient(#20140e,#17110e);gap:1px;border:1px solid #795534;
  box-shadow:0 1px 4px #120b07b8,inset 0 0 0 2px #21140e;border-radius:3px;
}
:where(.bronze440) #sideTabs [data-sidetab]{color:#d5bea2;letter-spacing:.018em;border-radius:1px}
:where(.bronze440) #sideTabs [data-sidetab]:hover{color:#ffe8b6;background:#60412459}
:where(.bronze440) #sideTabs [aria-selected=true],:where(.bronze440) #sideTabs .on{
  background:linear-gradient(#61301b,#3d1f16);color:#ffe3a0;box-shadow:inset 0 -2px #dcaf62,inset 0 1px #ffd78736
}
:where(.bronze440) .arena-col>.logbar{
  background:linear-gradient(115deg,#291c15,#1e1511);border-color:#745132;border-radius:4px;
  box-shadow:inset 0 0 0 2px #16100c,inset 0 0 0 3px #95663846
}
:where(.bronze440) .logbar .loghead{color:#efd28d;letter-spacing:.04em}
:where(.bronze440) .logbar #log{background-color:#130e0b6b;border-radius:2px}
:where(.bronze440) .logbar #log :is(.line,.entry){line-height:1.4}
:where(.bronze440) .canvas-wrap{border-color:#956b3c;box-shadow:0 0 0 2px #140e0a,0 0 0 3px #79522e9c,0 5px 14px #100a0754}
:where(.bronze440) :is(#sideTabs,header.bar,.logbar) button:focus-visible{outline:2px solid var(--gold2);outline-offset:-2px}
`;
  document.head.appendChild(sheet);
})();
