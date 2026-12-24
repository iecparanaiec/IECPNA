// Visitas y ranking (base del ERP de IEC). La clave es la pública: solo alcanza para llamar a las funciones fiestas_*.
window.FIESTAS_BASE={url:'https://eghdxszwjvwluepophwd.supabase.co',clave:'sb_publishable_JHiRyW8zCl_fAvgM-rybNg_AvpWCaYI'};
window.Datos=(()=>{const B=FIESTAS_BASE,prueba=new URLSearchParams(location.search).has('datos');
 const activo=!navigator.webdriver&&/(^|\.)iec-ia\.com\.ar$/.test(location.hostname)||prueba;
 const id=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
 let quien;try{quien=localStorage.getItem('ieccon-fiestas-id');if(!/^[0-9a-f-]{36}$/.test(quien||'')){quien=id();localStorage.setItem('ieccon-fiestas-id',quien)}}catch(e){quien=id()}
 const visita=id();let seg=0,escena=1,partidas=0,respondio=false,previo='';
 const llama=(f,b,sigue)=>activo?fetch(B.url+'/rest/v1/rpc/'+f,{method:'POST',keepalive:!!sigue,headers:{apikey:B.clave,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(r=>r.ok?(r.status===204?null:r.json()):Promise.reject(r.status)):Promise.reject('sin datos');
 const manda=sigue=>{const b={p_id:visita,p_visitante:quien,p_segundos:Math.round(seg),p_escena:escena,p_partidas:partidas,p_respondio:respondio,p_celular:matchMedia('(pointer:coarse)').matches},s=JSON.stringify(b);if(s===previo)return Promise.resolve();previo=s;return llama('fiestas_visita',b,sigue).catch(()=>{})};
 const alta=manda();let ult=performance.now();
 setInterval(()=>{const n=performance.now();if(!document.hidden)seg+=Math.min(2,(n-ult)/1000);ult=n},1000);setInterval(()=>{if(!document.hidden)manda()},15000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)manda(true)});addEventListener('pagehide',()=>manda(true));
 return{escena:i=>{escena=Math.max(escena,i+1)},partida:()=>{partidas++;manda()},respondio:()=>{respondio=true;manda(true)},
  ranking:()=>llama('fiestas_ranking',{}),activo,puntaje:(n,p,nivel,s,tel)=>alta.then(()=>llama('fiestas_puntaje',{p_visita:visita,p_visitante:quien,p_nombre:n,p_puntos:p,p_nivel:nivel,p_segundos:Math.max(1,Math.round(s)),p_telefono:tel||null}))}})();
