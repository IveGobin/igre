/* Zajedničko za sve igre: bez zumiranja na brzi dvostruki dodir.
   iOS zna zumirati i kad je touch-action postavljen (npr. na onemogućenom gumbu), pa na drugom
   brzom dodiru gasimo zadanu radnju i sami šaljemo klik. Zumiranje s dva prsta ostaje. */
(()=>{
const s=document.createElement('style');s.textContent='html{touch-action:manipulation}';document.head.prepend(s);
let zadnji=-1e9;
addEventListener('touchstart',p=>{
 const m=p.target,t0=p.changedTouches[0],brzo=p.timeStamp-zadnji<500;
 if(p.touches.length>1||!m.closest||m.closest('input,select,textarea,[contenteditable]')){zadnji=-1e9;return}
 // slušamo na samoj meti jer je igra može maknuti iz stranice prije kraja dodira
 m.addEventListener('touchend',e=>{
  const t=e.changedTouches[0],x=t.clientX,y=t.clientY;
  const tap=!e.touches.length&&t.identifier==t0.identifier&&Math.hypot(x-t0.clientX,y-t0.clientY)<12&&e.timeStamp-p.timeStamp<500;
  zadnji=tap?e.timeStamp:-1e9;
  // ako je igra već ugasila dodir, preglednik ne zumira i ne šalje klik, pa ga ne šaljemo ni mi
  if(!tap||!brzo||!e.cancelable||e.defaultPrevented||p.defaultPrevented)return;
  e.preventDefault();
  let c=document.elementFromPoint(x,y);
  // dodir na granici dvaju elemenata: klik ide zajedničkom roditelju, kao i u pregledniku
  if(m.isConnected&&!m.contains(c))while(c&&!c.contains(m))c=c.parentElement;
  if(!c||c.closest(':disabled')||m.closest(':disabled'))return;
  c.dispatchEvent(new PointerEvent('click',{bubbles:true,cancelable:true,composed:true,view:window,detail:1,clientX:x,clientY:y,pointerType:'touch'}));
 },{passive:false,once:true});
},{capture:true,passive:true});
})();
