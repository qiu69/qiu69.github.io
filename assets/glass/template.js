// Adapted from the academic homepage template by Rongsheng Wang, https://github.com/w-r-s/w-r-s.github.io
const chinesePage = document.documentElement.lang.startsWith("zh");
(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  const links = [...document.querySelectorAll('.glass-nav a')];
  const indicator = document.querySelector('.glass-nav-indicator');
  const progress = document.querySelector('.reading-progress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const surface of document.querySelectorAll('.glass-nav,.theme-toggle,#tagFilter,.mountain-actions .mountain-cta,#backToTop')) {
    surface.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || reduced.matches) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty('--shine-x', (event.clientX - rect.left) + 'px');
      surface.style.setProperty('--shine-y', (event.clientY - rect.top) + 'px');
    });
  }
  const key = document.querySelector('.paper-key');
  if (key && !reduced.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      key.classList.add('show-symbols');
      setTimeout(() => key.classList.remove('show-symbols'), 950);
    }, { threshold: .75 });
    observer.observe(key);
  }
  function themeLabel() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-label', chinesePage ? (dark ? '切换浅色模式' : '切换深色模式') : dark ? 'Switch to light theme' : 'Switch to dark theme');
    toggle.setAttribute('aria-pressed', String(dark));
  }
  themeLabel();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme',root.dataset.theme); } catch (_) {}
    themeLabel();
  });
  function select(link) {
    links.forEach(item => item === link ? item.setAttribute('aria-current','location') : item.removeAttribute('aria-current'));
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  }
  let queued = false;
  function update() {
    queued = false;
    let active = links[0];
    links.forEach(link => {
      const target = document.querySelector(link.hash);
      if (target && target.getBoundingClientRect().top <= 180) active = link;
    });
    select(active);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1,scrollY / max) : 0})`;
  }
  function schedule() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll',schedule,{passive:true});
  function realign() {
    indicator.style.transition = 'none';
    update();
    // Settle the new geometry before allowing section transitions again.
    indicator.getBoundingClientRect();
    indicator.style.removeProperty('transition');
  }
  addEventListener('resize', realign);
  links.forEach(link => link.addEventListener('click', () => select(link)));
  document.fonts.ready.then(realign);
  update();
  // Existing filters keep their logic; animate the resulting visible rows only.
  document.querySelector('.publication-tag-board')?.addEventListener('click', event => {
    if (!event.target.closest('button') || reduced.matches) return;
    requestAnimationFrame(() => {
      document.querySelectorAll('.publications-table tr[data-tags]:not([hidden])').forEach(row => {
        if (getComputedStyle(row).display !== 'none') row.animate([
          {opacity:.45,transform:'translateY(6px)'}, {opacity:1,transform:'translateY(0)'}
        ], {duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
      });
    });
  });
})();

(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const reveal = node => {
    if (!motion.matches) node.animate([{opacity:.25, transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
  };
  const dialog = document.querySelector('#figure-view');
  const image = dialog.querySelector('img');
  document.querySelectorAll('.zoom-figure').forEach(button => {
    button.onclick = () => {
      image.src = button.querySelector('img').src;
      image.alt = button.closest('tr').querySelector('papertitle').textContent;
      dialog.showModal();
      reveal(dialog);
    };
  });
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
  document.querySelector('#academic-content').addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const row = event.target.closest('.news-entry,.experience-item,tr[data-tags]');
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const paper = row.hasAttribute('data-tags');
    row.style.setProperty('--light', (event.clientX - rect.left + (paper ? 14 : 0)) + 'px');
    if (paper) row.style.setProperty('--light-y', (event.clientY - rect.top - 3) + 'px');
  });
})();

// The half turn reverses both ribbon edges after one circuit.
(() => {
  const home = document.querySelector('.glass-monogram');
  const canvas = home.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  let phase = 0, speed = 1, target = 1, frame = 0, last = 0;
  function draw() {
    const scale = canvas.width / 48;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.clearRect(0,0,48,48);
    ctx.fillStyle = getComputedStyle(home).color;
    const tilt = .15 * Math.sin(phase);
    for (let i = 0; i < 56; i++) {
      const t = tau * i / 56 + phase;
      const x = Math.cos(t), z = Math.sin(t);
      const twist = t / 2 - phase + .4;
      const light = (1 + z) / 2;
      for (let j = -2; j <= 2; j++) {
        const width = j * 1.84;
        const radius = 17.6 + width * Math.cos(twist);
        const px = radius * x;
        const py = radius * z * (x * .91 + tilt) + width * Math.sin(twist);
        ctx.globalAlpha = .32 + light * .68;
        ctx.beginPath();
        ctx.arc(24 + px,24 + py - px * .13,.59 + .18 * light,0,tau);
        ctx.fill();
      }
    }
  }
  function tick(now) {
    frame = 0;
    if (!last || now - last >= 32) {
      speed += (target - speed) * .14;
      phase += Math.min(65, last ? now - last : 0) * .00053 * speed;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (document.hidden || !canvas.offsetWidth) return;
    canvas.width = canvas.height = 48 * Math.max(2,Math.ceil(devicePixelRatio));
    draw();
    if (!reduced.matches) frame = requestAnimationFrame(tick);
  }
  home.addEventListener('pointerenter', () => target = 2.6);
  home.addEventListener('pointerleave', () => target = 1);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
  new ResizeObserver(refresh).observe(home);
  new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  refresh();
})();

// Keep the native cursor hotspot accurate. Only the decorative ring trails it.
(() => {
  const enabled = matchMedia('(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)');
  const ring = document.createElement('div');
  ring.className = 'pointer-orbit';
  ring.setAttribute('aria-hidden', 'true');
  ring.hidden = true;
  document.body.append(ring);
  const hide = () => { ring.hidden = true; };
  const position = e => e.clientX + 'px ' + e.clientY + 'px';
  document.addEventListener('pointermove', e => {
    if (!enabled.matches || e.pointerType !== 'mouse' || e.buttons) return hide();
    const interactive = e.target.closest('a[href],button:enabled,summary,[role="button"]');
    if (!interactive && e.target.closest('p,blockquote,input,textarea,[contenteditable="true"],.publication-authors')) return hide();
    ring.style.translate = position(e);
    ring.classList.toggle('over-link', !!interactive);
    ring.hidden = false;
  }, {passive:true});
  document.addEventListener('pointerdown', e => {
    if (!enabled.matches || e.pointerType !== 'mouse' || e.button !== 0) return;
    const wave = document.createElement('div');
    wave.className = 'pointer-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.translate = position(e);
    document.body.append(wave);
    setTimeout(() => wave.remove(), 500);
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', hide, {passive:true});
  enabled.addEventListener('change', () => {
    hide();
    document.querySelectorAll('.pointer-wave').forEach(wave => wave.remove());
  });
})();

// The introduction runs only after a visitor opens it.
(() => {
  const story = document.querySelector('#intro-story');
  const play = document.querySelector('#intro-play');
  if (!story || !play) return;
  const slides = [...story.querySelectorAll('.intro-scenes > section')];
  const durations = slides.map(slide => Number(slide.dataset.seconds || 5) * 1000);
  const track = story.querySelector('.intro-track');
  const bars = slides.map(() => track.appendChild(document.createElement('i')));
  const total = durations.reduce((sum, ms) => sum + ms, 0) / 1000;
  const time = play.querySelector('time');
  time.dateTime = 'PT' + total + 'S';
  time.textContent = Math.floor(total/60) + ':' + String(total%60).padStart(2,'0');
  const pause = story.querySelector('[data-action=pause]');
  const prev = story.querySelector('[data-action=prev]');
  const next = story.querySelector('[data-action=next]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index, elapsed, last, tick, paused;
  const languageButtons = story.querySelectorAll('.intro-lang button');
  const copy = [...story.querySelectorAll('[data-en]')].map(node => ({node,zh:node.textContent}));
  let chinese = true;
  function updateControls() {
    if (index !== undefined) labelScene();
    pause.textContent = paused ? (chinese ? '播放' : 'Play') : (chinese ? '暂停' : 'Pause');
    prev.setAttribute('aria-label', chinese ? '上一幕' : 'Previous slide');
    next.setAttribute('aria-label', index === slides.length - 1
      ? (chinese ? '结束' : 'Finish') : (chinese ? '下一幕' : 'Next slide'));
  }
  function setLanguage(lang) {
    chinese = lang === 'zh-CN';
    story.lang = lang;
    story.setAttribute('aria-label', chinese ? '认识邱翔飞' : 'Meet Xiangfei Qiu');
    story.querySelector('[data-action=close] b').textContent = chinese ? '跳过' : 'Skip';
    for (const {node,zh} of copy) node.textContent = chinese ? zh : node.dataset.en;
    languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    updateControls();
  }
  languageButtons.forEach(button => button.onclick = () => setLanguage(button.dataset.lang));

  const canvas = story.querySelector('#intro-flock');
  const sky = story.querySelector('.intro-sky');
  const backdrops = slides.map((slide, i) => {
    const layer = document.createElement('div');
    const name = slide.dataset.backdrop || 'dawn';
    layer.className = 'intro-backdrop';
    layer.dataset.backdrop = name;
    const image = new URL('images/intro-' + name + '.webp', document.currentScript.src);
    layer.style.setProperty('--image', 'url("' + image.href + '")');
    layer.style.setProperty('--duration', durations[i] + 'ms');
    sky.insertBefore(layer, canvas);
    return layer;
  });
  const ctx = canvas.getContext('2d');
  const planes = [];
  let width, height, clock = 0, pointer = null, pulse = null;

  function resizeSky() {
    if (!story.open || !ctx) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    for (const p of planes) { p.x *= w / width; p.y *= h / height; }
    width = w;
    height = h;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    startScene();
  }

  function flockScene() {
    const w = width, h = height;
    const count = Math.max(65, Math.min(210, Math.round(w * h / 4400)));
    planes.length = Math.min(planes.length, count);
    while (planes.length < count) {
      const x = Math.random() * w, y = Math.random() * h;
      const angle = Math.atan2(y/h - .5, x/w - .5) + Math.PI/2 + Math.random() - .5;
      const depth = Math.random();
      planes.push({x,y,vx:Math.cos(angle)*80,vy:Math.sin(angle)*80,depth,
        size:7 + 16 * depth ** 2, phase:Math.random()*6.28});
    }
    return {draw:fly, tap:p => { pulse={...p,t:clock}; }};
  }

  // Reynolds flocking: sample a common velocity field before moving any plane.
  function fly(dt) {
    if (!ctx || !width) return;
    clock += dt;
    const radius = Math.min(132, Math.max(78, Math.sqrt(width*height/planes.length)*1.65));
    const cx = width*(.5 + .08*Math.sin(clock*.65));
    const cy = height*(.5 + .07*Math.cos(clock*.82));
    if (pulse && clock-pulse.t > 1.2) pulse = null;
    for (const p of planes) {
      let alignX=0, alignY=0, groupX=0, groupY=0, avoidX=0, avoidY=0, n=0;
      for (const q of planes) {
        const dx=q.x-p.x, dy=q.y-p.y, d2=dx*dx+dy*dy;
        if (d2 >= radius*radius || !d2) continue;
        n++;
        alignX+=q.vx; alignY+=q.vy;
        groupX+=dx; groupY+=dy;
        const gap = 19 + (p.size+q.size)*.6;
        if (d2 < gap*gap) {
          const push = gap/Math.sqrt(d2)-1;
          avoidX-=dx*push; avoidY-=dy*push;
        }
      }
      // A slow orbit keeps flocks crossing the scene, even without pointer input.
      const x=(p.x-cx)/width, y=(p.y-cy)/height;
      const angle=Math.atan2(y,x)+Math.PI/2 + .34*Math.sin(clock*1.4+p.phase);
      const speed=64+64*p.depth;
      let ax = (Math.cos(angle)*speed-p.vx)*1.35 + avoidX*17;
      let ay = (Math.sin(angle)*speed-p.vy)*1.35 + avoidY*17;
      if (n) {
        ax+=(alignX/n-p.vx)*1.65+groupX/n*1.65;
        ay+=(alignY/n-p.vy)*1.65+groupY/n*1.65;
      }
      // Soft edges let each group bank into its next turn.
      const edge = Math.min(85,width*.17,height*.17);
      ax+=Math.max(0,edge-p.x)*5-Math.max(0,p.x-width+edge)*5;
      ay+=Math.max(0,edge-p.y)*5-Math.max(0,p.y-height+edge)*5;
      if (pointer) {
        const dx=p.x-pointer.x, dy=p.y-pointer.y, d=Math.hypot(dx,dy)||1;
        const force=Math.max(0,1-d/155)**2*1450/d;
        ax+=(dx-dy*.58)*force;
        ay+=(dy+dx*.58)*force;
      }
      if (pulse) {
        const dx=p.x-pulse.x, dy=p.y-pulse.y, d=Math.hypot(dx,dy)||1;
        const age=clock-pulse.t;
        const force=Math.max(0,1-Math.abs(d-age*490)/55)*1800*(1-age/1.2)/d;
        ax+=dx*force; ay+=dy*force;
      }
      p.ax=ax; p.ay=ay;
    }

    ctx.clearRect(0,0,width,height);
    if (pulse) {
      const age = clock - pulse.t;
      ctx.save();
      ctx.strokeStyle = 'rgba(215,235,255,' + .42 * Math.max(0, 1-age*1.8)**2 + ')';
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, age*490, 0, 2*Math.PI);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of planes) {
      p.vx+=p.ax*dt; p.vy+=p.ay*dt;
      const speed=Math.hypot(p.vx,p.vy)||1;
      const limit=Math.min(210,Math.max(42,speed))/speed;
      p.vx*=limit; p.vy*=limit;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
      if (p.x < -24 || p.x > width+24) p.vx = p.x < 0 ? Math.abs(p.vx) : -Math.abs(p.vx);
      if (p.y < -24 || p.y > height+24) p.vy = p.y < 0 ? Math.abs(p.vy) : -Math.abs(p.vy);
      // Quiet the center without interrupting the flight paths behind the copy.
      const dist=Math.hypot((p.x-width/2)/Math.min(width*.47,360),(p.y-height/2)/Math.min(height*.32,174));
      const opacity=.055+.945*Math.min(1,Math.max(0,(dist-.7)/.52));
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(p.vy,p.vx));
      ctx.scale(p.size/24,p.size/24);
      const behindControls = p.y < 95 || (p.y > height-100 && Math.abs(p.x-width/2) < 140);
      const clearance = Math.min(1, Math.abs(p.y < 95 ? p.y-50 : height-p.y-50)/48);
      ctx.globalAlpha=opacity*(.42+.53*p.depth)*(behindControls ? .12+.88*clearance : 1);
      ctx.fillStyle='#f8fbff'; ctx.fill(wing);
      ctx.fillStyle='#a4b9d4'; ctx.fill(fold);
      ctx.fillStyle='#546986'; ctx.fill(keel);
      ctx.restore();
    }
  }
  const wing=new Path2D('M14 0 L-10 -9 L-5 0 L-10 9 Z');
  const fold=new Path2D('M14 0 L-10 9 L-5 1 Z');
  const keel=new Path2D('M14 0 L-5 1 L-8 4 L-5 -1 Z');
  // Contours and gradients share the same rotated quadratic loss.
  function descentScene() {
    const wells = [[.18,.29,-.57],[.81,.72,-.57]].map(([x,y,angle]) => ({
      x:x*width, y:y*height, c:Math.cos(angle), s:Math.sin(angle), angle
    }));
    const span = Math.max(175,Math.min(width*.48,height*.63));
    const traces = [];
    function seed(w, angle = Math.random()*Math.PI*2) {
      return {w,x:span*Math.cos(angle),y:span*.54*Math.sin(angle),trail:[],age:0};
    }
    for (const w of wells) for (let i=0;i<9;i++) {
      const p=seed(w,i*2.4);
      p.age=-i*.21;
      traces.push(p);
    }
    function tap({x,y}) {
      const dist=w => Math.hypot(x-w.x,y-w.y);
      const w=dist(wells[0]) < dist(wells[1]) ? wells[0] : wells[1];
      const dx=x-w.x, dy=y-w.y;
      traces.push({...seed(w),x:w.c*dx+w.s*dy,y:w.c*dy-w.s*dx});
      if (traces.length>32) traces.shift();
    }
    function draw(dt) {
      for (const w of wells) {
        ctx.save(); ctx.translate(w.x,w.y); ctx.rotate(w.angle);
        ctx.lineWidth=1;
        for (let i=1;i<=14;i++) {
          const r=span*i/11;
          ctx.strokeStyle=i%3 ? '#9bcfff35' : '#c1e1ff60';
          ctx.beginPath(); ctx.ellipse(0,0,r,r*.54,0,0,2*Math.PI); ctx.stroke();
        }
        ctx.fillStyle='#dbf6ff'; ctx.beginPath();ctx.arc(0,0,3,0,7);ctx.fill();
        ctx.restore();
      }
      for (const p of traces) {
        p.age+=dt;
        if (p.age<0) continue;
        if (p.age>2.55) Object.assign(p,seed(p.w));
        // f(x,y) = (x² + y² / .54²) / 2. Descend along -grad f.
        const eta=1.48*dt;
        p.x-=eta*p.x; p.y-=eta*p.y/(.54*.54);
        const {x,y,c,s}=p.w;
        const px=x+c*p.x-s*p.y, py=y+s*p.x+c*p.y;
        p.trail.push([px,py,p.age]);
        while(p.trail[0][2]<p.age-.82) p.trail.shift();
        const first=p.trail[0];
        const ink=ctx.createLinearGradient(first[0],first[1],px,py);
        ink.addColorStop(0,'#8ccfff00'); ink.addColorStop(1,'#a6dcffef');
        ctx.strokeStyle=ink; ctx.lineWidth=1.7; ctx.beginPath();
        for(const [tx,ty] of p.trail) ctx.lineTo(tx,ty);
        ctx.stroke();
        ctx.fillStyle='#84cfff35';ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();
        ctx.fillStyle='#f0fbff';ctx.beginPath();ctx.arc(px,py,2.4,0,7);ctx.fill();
      }
    }
    return {draw,tap};
  }

  function lifeScene() {
    const unit=Math.max(10,Math.ceil(width/126));
    const cols=Math.ceil(width/unit), rows=Math.ceil(height/unit);
    let cells=Uint8Array.from({length:cols*rows},()=>Math.random()<.24 ? 1 : 0);
    let buffer=new Uint8Array(cells.length), age=0;
    const at=(x,y)=>((y+rows)%rows)*cols+(x+cols)%cols;
    function generation() {
      for(let i=0;i<cells.length;i++) {
        const x=i%cols,y=Math.floor(i/cols);
        let n=0;
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++)
          if ((dx||dy) && cells[at(x+dx,y+dy)]) n++;
        buffer[i]=n===3 || (n===2 && cells[i]) ? Math.min(8,cells[i]+1) : 0;
      }
      [cells,buffer]=[buffer,cells];
    }
    function draw(dt) {
      age+=dt;
      if(age>=.16) { generation(); age-=.16; }
      for(let i=0;i<cells.length;i++) {
        const x=(i%cols)*unit, y=Math.floor(i/cols)*unit;
        if (!cells[i] && !buffer[i]) {
          ctx.fillStyle='#c5dfff24';ctx.fillRect(x,y,1.3,1.3);continue;
        }
        const fade=Math.min(1,age/.12);
        ctx.globalAlpha=cells[i] ? (buffer[i] ? .78 : .25+.68*fade) : .55*(1-fade);
        ctx.fillStyle=cells[i]===1 ? '#eafaff' : cells[i]>4 ? '#799ac6' : '#92cef6';
        ctx.fillRect(x+1,y+1,unit-2,unit-2);
      }
      ctx.globalAlpha=1;
    }
    function tap(p) {
      const x=Math.floor(p.x/unit),y=Math.floor(p.y/unit);
      for(const [a,b] of [[0,-1],[1,-1],[-1,0],[0,0],[0,1]]) cells[at(x+a,y+b)]=1;
    }
    return {draw,tap};
  }

  // Iterative depth-first traversal. A dead end pops the current path.
  function dfsScene() {
    const step=Math.max(21,Math.ceil(width/58)),cols=Math.ceil(width/step),rows=Math.ceil(height/step);
    const visited=new Set(), stack=[], edges=[];
    let credit=0;
    function tap(p) {
      visited.clear(); stack.length=edges.length=0;
      const root=Math.floor(p.y/step)*cols+Math.floor(p.x/step);
      stack.push(root);visited.add(root);
    }
    tap({x:width*.12,y:height*.25});
    for(let i=0;i<Math.ceil(cols*rows*.15);i++) walk();
    function walk() {
      if (!stack.length) return;
      const v=stack[stack.length-1];
      const options=[v-cols,v+cols];
      if(v%cols) options.push(v-1);
      if(v%cols<cols-1) options.push(v+1);
      const available=options.filter(k=>k>=0 && k<cols*rows && !visited.has(k));
      if(!available.length) {stack.pop();return;}
      const child=available[Math.floor(Math.random()*available.length)];
      edges.push([v,child]);stack.push(child);visited.add(child);
    }
    const x=v=>(v%cols+.5)*step, y=v=>(Math.floor(v/cols)+.5)*step;
    function draw(dt) {
      // Spread the remaining traversal and backtracking over this slide.
      credit+=dt*cols*rows*1.84/(durations[index]/1000);
      while(credit>=1) {walk();credit--;}
      ctx.lineWidth=1.5;ctx.strokeStyle='#85bfff65';ctx.beginPath();
      for(const [a,b] of edges) {ctx.moveTo(x(a),y(a));ctx.lineTo(x(b),y(b));}
      ctx.stroke();
      ctx.strokeStyle='#b6e6ff';ctx.beginPath();
      for(const v of stack) ctx.lineTo(x(v),y(v));
      ctx.stroke();
      const v=stack[stack.length-1];
      if(v!==undefined) {ctx.fillStyle='white';ctx.beginPath();ctx.arc(x(v),y(v),4,0,7);ctx.fill();}
    }
    return {draw,tap};
  }

  // A moving optimum keeps the swarm exploring. Reset bests when the target moves.
  function swarmScene() {
    const count=Math.min(300,Math.max(150,Math.round(width*height/4000)));
    const swarm=Array.from({length:count},()=>({
      x:Math.random()*width,y:Math.random()*height,vx:0,vy:0,trail:[],life:.3+Math.random()*2.2
    }));
    let target, best, age=0, hold=0;
    function tap(p) { target=p; hold=1.1; }
    function draw(dt) {
      age+=dt;
      hold-=dt;
      const goal=pointer || (hold>0 ? target : {
        x:width*(.5+.37*Math.cos(age*1.7+.45)),
        y:height*(.5+.33*Math.sin(age*2.35-.82))
      });
      const loss=p=>(p.x-goal.x)**2+(p.y-goal.y)**2;
      if (!best || !target || loss(target)>64) {
        best=null;
        for(const p of swarm) p.memory={x:p.x,y:p.y};
      }
      target=goal;
      for (const p of swarm) {
        // Stagger restarts so the moving objective always has explorers.
        p.life-=dt;
        if(p.life<=0) {
          p.x=Math.random()*width; p.y=Math.random()*height;
          p.vx=p.vy=0; p.trail.length=0;
          p.life=1.25+Math.random()*1.65;
          p.memory={x:p.x,y:p.y};
        }
        if(loss(p)<loss(p.memory)) p.memory={x:p.x,y:p.y};
        if(!best || loss(p.memory)<loss(best)) best=p.memory;
      }
      const step=Math.min(dt*60,2), inertia=Math.pow(.935,step);
      ctx.lineWidth=1.15;
      for(const p of swarm) {
        const personal=.012*Math.random(), social=.007*Math.random();
        for(const axis of ['x','y']) {
          const v='v'+axis;
          const force=personal*(p.memory[axis]-p[axis])+social*(best[axis]-p[axis]);
          p[v]=p[v]*inertia+force*step;
          const extent=axis==='x' ? width : height;
          p[v]=Math.max(-12,Math.min(12,p[v]));
          p[axis]+=p[v]*step;
          if(p[axis]<0 || p[axis]>extent) {
            p[v]*=-.55;
            p[axis]=Math.max(0,Math.min(extent,p[axis]));
          }
        }
        p.trail.push({x:p.x,y:p.y,t:age});
        while(p.trail[0].t<age-.19) p.trail.shift();
        const head=p.trail[0];
        const ink=ctx.createLinearGradient(head.x,head.y,p.x,p.y);
        ink.addColorStop(0,'#bda6ff00');ink.addColorStop(1,'#d3c6ff95');
        ctx.strokeStyle=ink;ctx.beginPath();
        for(const q of p.trail) ctx.lineTo(q.x,q.y);
        ctx.stroke();
        ctx.fillStyle='#f3ebff';ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,7);ctx.fill();
      }
      ctx.strokeStyle='#f3ebffaa';ctx.beginPath();
      ctx.arc(goal.x,goal.y,9+3*Math.sin(age*5),0,7);ctx.stroke();
    }
    return {draw,tap};
  }

  // Sparse spring graph with pairwise repulsion and travelling signals.
  function networkScene() {
    const count=Math.max(46,Math.min(108,Math.round(width*height/6900)));
    const nodes=Array.from({length:count},()=>({
      x:Math.random()*width,y:Math.random()*height,vx:0,vy:0,r:1.5+Math.random()*2.7
    }));
    const length=Math.sqrt(width*height/count)*1.12;
    const edges=[];
    nodes.forEach((p,i)=>{
      const dist=q=>(p.x-q.x)**2+(p.y-q.y)**2;
      const nearest=nodes.filter(q=>q!==p).sort((a,b)=>dist(a)-dist(b)).slice(0,4);
      for(const q of nearest) if(i<nodes.indexOf(q)) edges.push({p,q,phase:Math.random()*4});
    });
    let age=0;
    function tap(pos) {
      for(const p of nodes) {
        const dx=p.x-pos.x,dy=p.y-pos.y, f=34000/(dx*dx+dy*dy+1200);
        p.vx+=dx*f; p.vy+=dy*f;
      }
    }
    function link(p,q,color) {
      ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
    }
    function dot(p,r,color) {
      ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.fill();
    }
    function draw(dt) {
      age+=dt;
      for(const p of nodes) {
        p.ax=(width/2-p.x)*.6; p.ay=(height/2-p.y)*.6;
      }
      function pair(p,q,spring) {
        const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy)||1;
        const f=spring ? (d-length)*4/d : -length*length*42/((d*d+180)*d);
        p.ax+=dx*f;p.ay+=dy*f;q.ax-=dx*f;q.ay-=dy*f;
      }
      for(let i=0;i<count;i++) for(let k=0;k<i;k++) pair(nodes[i],nodes[k],false);
      for(const {p,q} of edges) pair(p,q,true);
      const drag=Math.exp(-2.8*dt);
      for(const p of nodes) {
        p.vx=(p.vx+p.ax*dt)*drag;p.vy=(p.vy+p.ay*dt)*drag;
        p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.x<12 || p.x>width-12) p.vx*=-.6;
        if(p.y<12 || p.y>height-12) p.vy*=-.6;
        p.x=Math.max(12,Math.min(width-12,p.x));p.y=Math.max(12,Math.min(height-12,p.y));
      }
      for(const {p,q,phase} of edges) {
        link(p,q,'#acd7ff58');
        const t=(age*.85+phase)%4;
        if(t<1) dot({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t},1.9,'#fff');
      }
      for(const p of nodes) {
        const near=pointer && Math.hypot(p.x-pointer.x,p.y-pointer.y)<155;
        if(near) link(p,pointer,'#e4f7ffa8');
        dot(p,p.r*2.6,'#82cfff23');dot(p,p.r,near?'#fff':'#b5dcff');
      }
    }
    return {draw,tap};
  }

  const scenes=[
    [flockScene,'鸟群算法','Boids','Boids'],
    [dfsScene,'深度优先搜索','Depth-First Search','Depth-first_search'],
    [lifeScene,'康威生命游戏','Conway’s Game of Life','Conway%27s_Game_of_Life'],
    [swarmScene,'粒子群优化','Particle Swarm Optimization','Particle_swarm_optimization'],
    [networkScene,'力导向图','Force-Directed Graph','Force-directed_graph_drawing'],
    // Reserved for the next intro slide.
    [descentScene,'梯度下降','Gradient Descent','Gradient_descent'],
  ];
  const caption=story.querySelector('.intro-algorithm a');
  function labelScene() {
    const [,zh,en,article]=scenes[index];
    caption.textContent=chinese ? zh : en;
    caption.href='https://en.wikipedia.org/wiki/'+article;
  }
  caption.addEventListener('click', () => setPaused(true));
  let scene;
  function startScene() {
    if (!ctx || !width) return;
    pointer=pulse=null;
    scene=scenes[index][0]();
    drawScene(0);
  }
  function drawScene(dt) {
    if (!ctx || !scene) return;
    ctx.clearRect(0,0,width,height);
    ctx.save();
    scene.draw(dt);
    ctx.restore();
    if (index===0) return;
    // Fade behind the text and controls, preserving the simulation underneath.
    ctx.save();
    ctx.globalCompositeOperation='destination-out';
    ctx.translate(width/2,height/2);
    ctx.scale(Math.min(width*.72,540), Math.min(height*.43,245));
    const mask=ctx.createRadialGradient(0,0,0,0,0,1);
    mask.addColorStop(0,'#000');mask.addColorStop(.58,'#000f');mask.addColorStop(1,'#0000');
    ctx.fillStyle=mask;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    ctx.save();ctx.globalCompositeOperation='destination-out';
    const fade=ctx.createLinearGradient(0,0,0,height);
    for(const [stop,color] of [[0,'#000d'],[.16,'#0000'],[.84,'#0000'],[1,'#000d']]) fade.addColorStop(stop,color);
    ctx.fillStyle=fade;ctx.fillRect(0,0,width,height);ctx.restore();
  }
  function point(e) {
    const box=canvas.getBoundingClientRect();
    return {x:e.clientX-box.left,y:e.clientY-box.top};
  }
  story.addEventListener('pointermove', e => {
    pointer = e.target.closest('button,a') ? null : point(e);
    if (!paused && !reduced.matches && pointer && e.pointerType === 'mouse') {
      sky.style.setProperty('--sky-x', (width/2-pointer.x)*.014+'px');
      sky.style.setProperty('--sky-y', (height/2-pointer.y)*.014+'px');
    }
  });
  story.addEventListener('pointerdown', e => {
    if (!paused && !reduced.matches && !e.target.closest('button,a')) scene?.tap(point(e));
  });
  story.addEventListener('pointerleave', () => { pointer=null; });
  story.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') pointer=null; });
  story.addEventListener('pointercancel', () => { pointer=null; });
  new ResizeObserver(resizeSky).observe(canvas);

  function paint() {
    bars.forEach((bar,i) => bar.style.setProperty('--done', i < index ? 1 : i > index ? 0 : elapsed / durations[index]));
  }
  function show(i) {
    if (i >= slides.length) return story.close();
    index = Math.max(0,i);
    backdrops.forEach((layer,n) => layer.classList.toggle('is-active', n === index));
    sky.style.removeProperty('--sky-x');
    sky.style.removeProperty('--sky-y');
    elapsed = 0;
    last = performance.now();
    slides.forEach((slide,n) => slide.hidden = n !== index);
    story.querySelector(".intro-scenes").scrollTop = 0;
    if (story.open) startScene();
    prev.disabled = index === 0;
    updateControls();
    paint();
  }
  function advance(now) {
    if (!story.open || paused) return;
    const delta = Math.max(0, now - last);
    if (!reduced.matches) drawScene(Math.min(delta/1000,.06));
    elapsed += delta;
    last = now;
    if (elapsed >= durations[index]) show(index + 1);
    else paint();
    if (story.open) tick = requestAnimationFrame(advance);
  }
  function setPaused(value) {
    paused = value;
    sky.classList.toggle('is-paused', paused);
    updateControls();
    cancelAnimationFrame(tick);
    last = performance.now();
    if (!paused) tick = requestAnimationFrame(advance);
  }
  play.onclick = () => {
    setLanguage(chinesePage ? 'zh-CN' : 'en');
    show(0);
    story.showModal();
    resizeSky();
    setPaused(reduced.matches);
  };
  story.querySelector('[data-action=close]').onclick = () => story.close();
  story.querySelectorAll('.intro-scenes a').forEach(link => {
    link.addEventListener('focus', () => setPaused(true));
    link.addEventListener('click', () => setPaused(true));
  });
  pause.onclick = () => setPaused(!paused);
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  story.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      show(index + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  story.onclose = () => {
    cancelAnimationFrame(tick);
    pointer = pulse = null;
    scene = null;
    planes.length = 0;
    canvas.width = canvas.height = 0;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && story.open) setPaused(true);
  });
})();
