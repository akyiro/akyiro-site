// One tap arms the scanner. Inspecting an item never activates its link.
(() => {
 const key=document.createElement('button');
 key.id='touchScan';
 key.type='button';
 key.setAttribute('aria-controls','scannerPanel');
 document.body.append(key);
 let armed=false, open=false;
 function arm(value){
   armed=value;
   key.setAttribute('aria-pressed',String(value));
   key.textContent=value?'SCAN  //  TAP ITEM':open?'×  CLOSE':'⌖  SCAN';
   document.body.classList.toggle('scan-armed',value);
 }
 function close(){
   if(open){
     open=false;
     retractScanner(()=>scannerPanel.classList.remove('touch-result'));
   }
   arm(false);
 }
 arm(false);
 key.addEventListener('click',()=>{if(open||armed)close();else arm(true)});
 document.addEventListener('click',e=>{
   if(e.target===key || (!armed&&!open))return;
   if(open){close();return}
   const el=e.target.closest('.scan-target');
   if(!el){close();return}
   e.preventDefault();e.stopImmediatePropagation();
   resetScanner();
   open=true;arm(false);
   scannerPanel.classList.add('touch-result','is-active');
   scannerPanel.setAttribute('aria-hidden','false');
   scannerStatus.textContent='DATA RETRIEVED';
   scannerTitle.textContent=el.dataset.scanTitle;
   renderScannerLines((el.dataset.scanLines||'STATUS: READY').split('|'));
   const r=el.getBoundingClientRect();
   const {x,y}=placeScan(r,e.clientX,e.clientY,null,true);
   scannerPanel.style.setProperty('--scanner-x',Math.round(x)+'px');
   scannerPanel.style.setProperty('--scanner-y',Math.round(y)+'px');
 },true);
 document.addEventListener('hudhide',()=>{open=false;arm(false);resetScanner();scannerPanel.classList.remove('touch-result')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 window.addEventListener('resize',()=>{if(open)close()});
})();
