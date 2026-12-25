// Señal de la home (pantalla.ts paint) en alta, en bucle exacto: node render.cjs <dir> <ancho> <alto> <x> <y> <w> <h> <cuadros> [t0]
// (x,y,w,h) es el recorte en coordenadas de la señal (960x640). Cada seno usa un múltiplo entero de t para cerrar el ciclo.
const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const [dir,W,H,x,y,w,h,n,t0=0]=process.argv.slice(2).map((v,i)=>i?+v:v); fs.mkdirSync(dir,{recursive:true});
  const b=await chromium.launch({channel:'chrome'}); const p=await b.newPage(); await p.setContent('<canvas id=c></canvas>');
  await p.evaluate(([W,H,x,y,w,h])=>{ const c=document.getElementById('c'); c.width=W;c.height=H; const g=c.getContext('2d',{alpha:false}); g.setTransform(W/w,0,0,H/h,-x*W/w,-y*H/h);
    window.paint=t=>{ const a=Math.sin(t), q=Math.cos(t), k=Math.sin(t+1.1); g.globalCompositeOperation='source-over'; g.fillStyle='#10060a'; g.fillRect(-50,-50,1100,800);
      const waves=[[-40,390+140*a,300,-480+50*q,190,700,300,.65],[140+50*k,930,-370+100*q,190,360,-220,310,.88],[580-110*a,-120+200*q,930+60*k,-80+80*q,610,-450,500,1],[710+70*k,20-200*a,1140,150+170*a,430,-200,440,.65]];
      g.globalCompositeOperation='lighter'; const N=90, z=60/N;
      for(const [s,y1,y2,e,wd,tw,sp,pw] of waves) for(let i=0;i<N;i++){ const f=i/N; const it=pw*(.8+.2*Math.cos(i*3.76))*(.35+.65*Math.sin(f*Math.PI))*z*1.02; const core=Math.exp(-Math.pow((f-.4-.1*a)*7,2));
        g.lineWidth=i%7?7:3; g.strokeStyle='rgb('+it*(70+165*core)+','+it*(3+40*core**3)+','+it*(7+23*core**4)+')';
        g.beginPath(); g.moveTo(-8,s+wd*(f-.5)); g.bezierCurveTo(340+70*a,y1+tw*f,640+f*160,y2+f*sp,968,e+(f-.5)*wd); g.stroke(); } };
  },[W,H,x,y,w,h]);
  for(let i=0;i<n;i++){ const d=await p.evaluate(t=>{paint(t);return document.getElementById('c').toDataURL('image/png')},t0+i/n*Math.PI*2); fs.writeFileSync(`${dir}/${String(i).padStart(3,'0')}.png`,Buffer.from(d.split(',')[1],'base64')); }
  await b.close(); })();
