// The in-page fallback keeps a visible exit on iPhone Safari.
export function bindModelFullscreen({host,button,stage,onChange=()=>{}}){
  const style=document.createElement('style');
  style.textContent=`
  .atlas-expanded{position:fixed!important;inset:0!important;width:100%!important;height:100vh!important;height:100dvh!important;min-height:0!important;max-height:none!important;margin:0!important;border-radius:0!important;z-index:10000!important;overflow:hidden!important;isolation:isolate;background:var(--bg,#000)}
  .atlas-expanded #stage{position:absolute!important;inset:calc(60px + env(safe-area-inset-top,0px)) 0 0!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;touch-action:none;overscroll-behavior:none}
  .atlas-expanded #load-status,.atlas-expanded #status{position:absolute!important;top:calc(64px + env(safe-area-inset-top))!important;left:12px!important;right:12px!important;bottom:auto!important;max-width:100%;font-size:11px;line-height:1.4}
  .atlas-expanded canvas{touch-action:none;overscroll-behavior:none}
  .atlas-fullscreen-actions{position:absolute;z-index:100;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));left:max(10px,env(safe-area-inset-left));display:flex;gap:8px;justify-content:flex-end;pointer-events:none}
  .atlas-fullscreen-actions[hidden]{display:none!important}
  .atlas-fullscreen-actions button{pointer-events:auto;min-height:44px;padding:8px 14px;border:1px solid var(--line,#7b6c49);border-radius:8px;background:var(--panel,#131617);color:var(--paper,#f2efe6);font:600 14px var(--sans,system-ui);cursor:pointer}
  .atlas-fullscreen-actions button:focus-visible{outline:3px solid #f5d789;outline-offset:2px}
  .atlas-expanded .titulo-placa{display:none!important}
  .atlas-expanded .toolbar,.atlas-expanded .controles-placa{position:absolute!important;left:max(10px,env(safe-area-inset-left))!important;right:max(10px,env(safe-area-inset-right))!important;bottom:max(10px,env(safe-area-inset-bottom))!important;top:auto!important;max-height:32vh;overflow:auto!important;width:auto!important;z-index:10}
  .atlas-expanded .details,.atlas-expanded .lista-placa{position:absolute!important;top:calc(70px + env(safe-area-inset-top))!important;right:max(10px,env(safe-area-inset-right))!important;left:auto!important;bottom:auto!important;width:min(270px,75vw)!important;max-height:34vh!important;overflow:auto!important;z-index:10}
  .atlas-expanded .model-toolbar{position:absolute;top:calc(64px + env(safe-area-inset-top));left:10px;right:10px;z-index:15;max-height:90px;overflow:auto}
  .atlas-expanded #part-inspector{position:absolute;right:10px;top:160px;bottom:max(10px,env(safe-area-inset-bottom));width:min(310px,80vw);max-height:none;z-index:20}
  .atlas-expanded.atlas-clean .placa,.atlas-expanded.atlas-clean .model-toolbar,.atlas-expanded.atlas-clean #part-inspector{display:none!important}
  @media(prefers-reduced-motion:reduce){.atlas-expanded *{scroll-behavior:auto!important}}
  `;
  document.head.append(style);
  let active=false,placeholder=null,previousFocus=null,savedScroll=0,savedBody=null;
  const actions=document.createElement('div');actions.className='atlas-fullscreen-actions';actions.hidden=true;
  const panels=document.createElement('button'),exit=document.createElement('button');panels.type=exit.type='button';
  panels.textContent='Controles e peças';panels.setAttribute('aria-pressed','false');exit.textContent='Sair da tela cheia';actions.append(panels,exit);host.append(actions);
  const isOpen=()=>document.fullscreenElement===host||host.classList.contains('fullscreen-fallback');
  function sync(){
    const open=isOpen();host.classList.toggle('atlas-expanded',open);actions.hidden=!open;button.setAttribute('aria-pressed',String(open));button.setAttribute('aria-label',open?'Sair da tela cheia':'Abrir em tela cheia');
    if(open&&!active){previousFocus=document.activeElement;savedScroll=window.scrollY;savedBody={position:document.body.style.position,top:document.body.style.top,width:document.body.style.width,overflow:document.body.style.overflow};Object.assign(document.body.style,{position:'fixed',top:`-${savedScroll}px`,width:'100%',overflow:'hidden'});active=true;host.classList.toggle('atlas-clean',matchMedia('(max-width:600px)').matches);exit.focus({preventScroll:true});}
    if(!open&&active){if(placeholder){placeholder.replaceWith(host);placeholder=null;}Object.assign(document.body.style,savedBody);active=false;host.classList.remove('atlas-clean');window.scrollTo(0,savedScroll);previousFocus?.focus?.({preventScroll:true});}
    panels.setAttribute('aria-pressed',String(!host.classList.contains('atlas-clean')));requestAnimationFrame(onChange);
  }
  async function toggle(){
    if(document.fullscreenElement===host){await document.exitFullscreen();sync();return;}
    if(host.classList.contains('fullscreen-fallback')){host.classList.remove('fullscreen-fallback');sync();return;}
    try{if(matchMedia('(max-width:700px)').matches||!host.requestFullscreen||!document.fullscreenEnabled)throw Error('in-page');await host.requestFullscreen();}
    catch{placeholder=document.createComment('fullscreen-return');host.before(placeholder);document.body.append(host);host.classList.add('fullscreen-fallback');}
    sync();
  }
  button.disabled=false;button.addEventListener('click',toggle);exit.addEventListener('click',toggle);
  panels.addEventListener('click',()=>{host.classList.toggle('atlas-clean');panels.setAttribute('aria-pressed',String(!host.classList.contains('atlas-clean')));});
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&host.classList.contains('fullscreen-fallback')){host.classList.remove('fullscreen-fallback');sync();}});
  stage.style.touchAction='none';stage.addEventListener('touchmove',event=>{if(isOpen()&&event.target.closest('canvas'))event.preventDefault();},{passive:false});
  window.visualViewport?.addEventListener('resize',()=>{if(active)requestAnimationFrame(onChange);});
  return {toggle,isOpen};
}
