// Adapted from the academic homepage template by Rongsheng Wang, https://github.com/w-r-s/w-r-s.github.io
(() => {
  const water = document.getElementById('whale-water');
  const pen = water.getContext('2d');
  if (!pen) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const tau = Math.PI * 2;
  const clamp = n => Math.min(1, Math.max(0,n));
  const currents = [];
  let w, h, pods, motes, clock=0, frame=0, last=0;

  // Sample a side profile into stable glyphs once per size, not once per frame.
  function whale(length, direction, phase) {
    const mask=document.createElement('canvas');
    mask.width=400; mask.height=210;
    const g=mask.getContext('2d',{willReadFrequently:true});
    function shape(path,gray) {
      g.fillStyle='rgb('+[gray,gray,gray].join(',')+')';
      g.fill(new Path2D(path));
    }
    shape('M294 108 Q292 151 250 175 Q260 149 254 113Z',112);
    shape('M36 56 C89 94 126 74 174 70 Q188 69 191 50 Q206 54 217 66 C279 54 357 49 390 91 Q402 109 373 133 C311 177 209 141 162 121 Q99 101 39 81Z',185);
    shape('M43 88 C21 85 6 64 3 39 Q24 40 45 62 Q55 26 96 19 Q79 59 53 81Z',191);
    shape('M127 109 C215 118 270 158 389 107 Q344 177 211 139Z',65);
    shape('M249 104 C246 135 196 181 151 181 Q176 162 196 124 Q211 103 249 104Z',150);
    shape('M298 111 Q346 117 395 98 Q367 119 298 116Z',236);
    shape('M278 98 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0',255);
    const pixels=g.getImageData(0,0,400,210).data;
    const size=Math.max(7,Math.min(10,length/34));
    const scale=length/400, glyphs=[];
    for(let y=0;y<210;y+=size*.92/scale) {
      for(let x=0;x<400;x+=size*.63/scale) {
        const i=4*(Math.floor(y)*400+Math.floor(x));
        if(pixels[i+3]<115) continue;
        const tone=pixels[i],seed=Math.random();
        const set=tone>240?'●':tone>210?'##':tone>175?'WM8#%&':tone>100?'rxSxo+':'·:;~';
        glyphs.push({u:x/400,x:(x-200)*scale,y:(y-100)*scale,
          letter:set[Math.floor(seed*set.length)],alpha:tone>230?1.55:.56+seed*.35});
      }
    }
    return {length,direction,phase,glyphs,size};
  }
  function resize() {
    w=water.clientWidth; h=water.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    water.width=Math.round(w*ratio); water.height=Math.round(h*ratio);
    pen.setTransform(ratio,0,0,ratio,0,0);
    pen.textAlign='center'; pen.textBaseline='middle';
    const length=w<760?Math.min(220,w*.52):Math.min(350,Math.max(215,(w-800)*.48));
    pods=[whale(length,1,0)];
    if(w>=760) pods.push(whale(length*.81,-1,2.7));
    motes=Array.from({length:Math.min(125,Math.floor(w*h/11500))},()=>({
      x:Math.random()*w,y:Math.random()*h,v:3+Math.random()*9,letter:Math.random()<.8?'·':'°'
    }));
    draw();
  }
  function shade(x) {
    const edge=Math.min(x,w-x);
    if(w<760) return .078+.15*clamp(1-edge/(w*.26));
    const gutter=Math.max(83,(w-800)/2);
    return .055+.37*clamp((gutter+55-edge)/106);
  }
  function swim(p) {
    const {length:L,direction:d,phase:k,glyphs,size}=p;
    // Each whale swims a tall ellipse in its margin, banking at the turns.
    const small=w<760;
    const angle=clock*(d>0 ? .177 : .212)+(d>0 ? -2.08 : 1.06);
    const margin=Math.max(114,(w-800)/2);
    const dx=margin*.27, dy=h*.275;
    const along=margin*.52+dx*Math.cos(angle);
    const cx=small ? ((clock*22+w*.24+L*.5)%(w+L))-L*.5 : d>0?along:w-along;
    const cy=small ? h*(.56+.13*Math.sin(clock*.46)) : h*.51-dy*Math.sin(angle);
    const tilt=small ? .29*Math.cos(clock*.46) : Math.atan2(-dy*.57*Math.cos(angle),-dx*Math.sin(angle));
    const upright=d;
    const cos=Math.cos(tilt),sin=Math.sin(tilt);
    pen.font='600 '+size+'px ui-monospace, Menlo, monospace';
    for(const q of glyphs) {
      const flex=(1-q.u)**2;
      const beat=clock*2.38+q.u*5.1+k;
      const y=q.y*upright+L*.078*flex*Math.sin(beat);
      const x=q.x+L*.027*flex*Math.cos(beat);
      const px=cx+d*(x*cos-y*sin), py=cy+x*sin+y*cos;
      pen.globalAlpha=shade(px)*q.alpha;
      pen.fillText(q.letter,px,py);
    }
    for(let i=0;i<7;i++) {
      const age=(clock*.24+i*.143+k)%1;
      const x=cx+d*L*(.23*cos+.13*sin*upright-age*.1)+5*Math.sin(age*11+i);
      pen.globalAlpha=shade(x)*Math.sin(age*Math.PI)*.83;
      pen.fillText(i%3?'°':'o',x,cy+L*(.23*sin-.13*cos*upright-.38*age));
    }
  }
  function draw() {
    pen.clearRect(0,0,w,h);
    pen.fillStyle=root.dataset.theme==='dark'?'#89d5ff':'#216589';
    pen.font='12px monospace';
    for(const m of motes) {
      pen.globalAlpha=shade(m.x)*.55;
      pen.fillText(m.letter,m.x+6*Math.sin(clock*.4+m.v),(m.y-clock*m.v%h+h)%h);
    }
    pods.forEach(swim);
    for(let i=currents.length-1;i>=0;i--) {
      const c=currents[i],age=clock-c.time;
      if(age>1.25) {currents.splice(i,1);continue;}
      pen.globalAlpha=.34*(1-age/1.25)**2;
      const radius=110*Math.sqrt(age);
      for(let j=0;j<34;j++) {
        const a=tau*j/34;
        pen.fillText(j%3?'·':'°',c.x+radius*Math.cos(a),c.y+.65*radius*Math.sin(a));
      }
    }
    pen.globalAlpha=1;
  }
  function animate(now) {
    if(now-last>=1000/25) {
      if(last) clock+=Math.min(.1,(now-last)/1000);
      last=now;
      draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function play() {
    cancelAnimationFrame(frame);
    last=0;
    if(document.hidden || document.querySelector('dialog[open]')) return;
    draw();
    if(!still.matches) frame=requestAnimationFrame(animate);
  }
  window.addEventListener('pointerdown', e=>{
    if(still.matches || e.button!==0 || e.target.closest('a,button,dialog,input,select,textarea')) return;
    if(currents.length>=4) currents.shift();
    currents.push({x:e.clientX,y:e.clientY,time:clock});
  },{passive:true});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',play);
  still.addEventListener('change',play);
  const watch=new MutationObserver(play);
  watch.observe(root,{attributes:true,attributeFilter:['data-theme']});
  document.querySelectorAll('dialog').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['open']}));
  resize();
  play();
})();
