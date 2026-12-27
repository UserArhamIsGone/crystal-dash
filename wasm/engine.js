// Optional WebAssembly feature modules. The static game always has a JS fallback.
(() => {
  'use strict';
  const names=['core','math','physics','collision','random','pathfinding','particles','score','level','input','camera','audio','timing','geometry','animation','storage','debug'];
  const root=new URL('.',document.currentScript?.src || document.baseURI);
  async function instantiate(name) {
    const response=await fetch(new URL(name+'.wasm',root));
    if(!response.ok)throw new Error(name+' module returned HTTP '+response.status);
    if(WebAssembly.instantiateStreaming){
      try{return (await WebAssembly.instantiateStreaming(Promise.resolve(response.clone()))).instance;}
      catch { /* MIME type fallback below */ }
    }
    return (await WebAssembly.instantiate(await response.arrayBuffer())).instance;
  }
  (async()=>{
    const results=await Promise.allSettled(names.map(async name=>[name,(await instantiate(name)).exports]));
    const modules={};let ready=0;
    for(const result of results)if(result.status==='fulfilled'){const [name,exports]=result.value;modules[name]=exports;ready++;}
    window.CrystalDashWasm={modules,ready,total:names.length,award:(current,points)=>{
      const award=modules.core?.award;
      return typeof award==='function'?award(current,points):current+points;
    }};
    document.documentElement.dataset.wasm=ready===names.length?'ready':ready?'partial':'fallback';
    window.dispatchEvent(new CustomEvent('crystaldashwasmready',{detail:{ready,total:names.length}}));
    if(ready!==names.length)console.info('Crystal Dash: '+ready+'/'+names.length+' optional WASM modules loaded; JavaScript fallback remains active.');
  })().catch(error=>console.warn('Crystal Dash WASM loader fallback:',error));
})();