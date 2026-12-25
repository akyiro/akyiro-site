// Keep the WebP as a fallback. Only resample on a change of physical dimensions.
(() => {
  const box = document.querySelector('.brand');
  const source = box.querySelector('img');
  const result = document.createElement('canvas');
  result.setAttribute('aria-hidden','true');
  result.className='brand-render';
  const echo=result.cloneNode();
  echo.classList.add('brand-echo');
  let last='', frame;
  function paint() {
    if (!source.naturalWidth) return;
    const rect=box.getBoundingClientRect();
    const dpr=window.devicePixelRatio || 1;
    const w=Math.round(rect.width*dpr), h=Math.round(rect.height*dpr);
    if (!w || !h || last===w+'x'+h) return;
    const scale=Math.max(w/source.naturalWidth,h/source.naturalHeight);
    const sw=w/scale, sh=h/scale;
    let input=source, x=(source.naturalWidth-sw)/2, y=(source.naturalHeight-sh)/2;
    let width=sw, height=sh;
    // Low-pass reduction in stages. Never sample a thin line with a single nearest pixel.
    for(let factor=Math.max(1,2**Math.floor(Math.log2(1/scale)));factor>=1;factor/=2){
      const stage=document.createElement('canvas');
      stage.width=w*factor;stage.height=h*factor;
      const ctx=stage.getContext('2d');
      if(!ctx)return;
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality=input===source?'high':'low';
      ctx.drawImage(input,x,y,width,height,0,0,stage.width,stage.height);
      input=stage;x=y=0;width=stage.width;height=stage.height;
    }
    const ctx=result.getContext('2d');
    if(!ctx)return;
    result.width=w; result.height=h;
    ctx.drawImage(input,0,0);
    ctx.globalAlpha=Math.min(.61,Math.max(0,(520-w)/460));
    ctx.drawImage(input,0,0);
    echo.width=w;echo.height=h;
    echo.getContext('2d')?.drawImage(result,0,0);
    if(!result.isConnected)box.append(result,echo);
    box.classList.add('rendered');
    last=w+'x'+h;
  }
  function queue(){cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)}
  source.addEventListener('load',queue);
  window.addEventListener('resize',queue,{passive:true});
  if('ResizeObserver' in window)new ResizeObserver(queue).observe(box);
  queue();
})();
