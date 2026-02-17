(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // Year
  $$('[data-year]').forEach(n => n.textContent = new Date().getFullYear());

  // Page transition
  requestAnimationFrame(() => document.body.classList.add('page-in'));
  $$('a[href]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('http') || href.startsWith('#') || a.target === '_blank') return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      document.body.classList.add('page-out');
      setTimeout(() => location.href = href, 180);
    });
  });

  // Reveal on scroll
  const reveals = $$('section, .card').map(el => {
    if (!el.classList.contains('reveal')) el.classList.add('reveal');
    return el;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));

  // Ember canvas background
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = matchMedia('(max-width: 980px)').matches;
  if (!reduce) {
    const ember = document.createElement('canvas');
    ember.className = 'ember-canvas';
    document.body.prepend(ember);

    const topo = document.createElement('canvas');
    topo.className = 'topology-canvas';
    document.body.prepend(topo);

    const v = document.createElement('div');
    v.className = 'bg-vignette';
    document.body.prepend(v);

    const c = ember.getContext('2d');
    const tcx = topo.getContext('2d');
    const DPR = Math.min(2, window.devicePixelRatio || 1);
    let w=0,h=0,scrollY=0;
    const layers = [
      { count: isMobile ? 24 : 40, size:[0.6,1.8], speed:[0.08,0.24], alpha:[0.08,0.2], color:'255,80,40' },
      { count: isMobile ? 18 : 28, size:[1.6,3.8], speed:[0.25,0.55], alpha:[0.12,0.28], color:'255,110,60' },
      { count: isMobile ? 8 : 14, size:[3.8,7.5], speed:[0.55,0.95], alpha:[0.08,0.16], color:'255,145,90' },
    ];
    const particles = [];
    const nodes = Array.from({length: isMobile ? 12 : 18}, () => ({x:Math.random(), y:Math.random(), vx:(Math.random()-.5)*0.00016, vy:(Math.random()-.5)*0.00016}));
    const rand=(a,b)=>a+Math.random()*(b-a);
    const reset=(p,top=false)=>{p.x=rand(0,w);p.y=top?rand(0,h):h+rand(0,h*.3);p.r=rand(...p._size);p.v=rand(...p._speed);p.a=rand(...p._alpha);p.f=Math.random()*1000};

    function resize(){
      w=innerWidth;h=innerHeight;
      ember.width=w*DPR; ember.height=h*DPR;
      ember.style.width=w+'px'; ember.style.height=h+'px';
      topo.width=w*DPR; topo.height=h*DPR;
      topo.style.width=w+'px'; topo.style.height=h+'px';
      c.setTransform(DPR,0,0,DPR,0,0);
      tcx.setTransform(DPR,0,0,DPR,0,0);
      particles.length=0;
      layers.forEach(L => {
        for(let i=0;i<L.count;i++){
          const p={_size:L.size,_speed:L.speed,_alpha:L.alpha,_color:L.color,x:0,y:0,r:0,v:0,a:0,f:0};
          reset(p,true); particles.push(p);
        }
      });
    }
    resize();
    addEventListener('resize', resize);
    addEventListener('scroll', ()=> scrollY = window.scrollY || 0, {passive:true});

    let t=0;
    const draw=()=>{
      t += 0.016;
      c.clearRect(0,0,w,h);
      for (const p of particles){
        p.y -= p.v;
        p.x += Math.sin((t+p.f)*0.6) * 0.08;
        if (p.y < -20) reset(p,false);
        const flick = 0.75 + Math.sin((t+p.f)*2.1) * 0.25;
        const py = p.y + scrollY * (p.v*0.03);
        const alpha = Math.max(0,p.a*flick);

        c.save();
        c.translate(p.x, py);
        c.rotate(-0.35 + Math.sin(t + p.f) * 0.12);
        c.fillStyle = `rgba(${p._color},${alpha})`;
        c.fillRect(-p.r*0.55, -p.r*0.55, p.r*1.1, p.r*1.1);
        c.restore();

        c.beginPath();
        c.strokeStyle = `rgba(${p._color},${alpha*0.55})`;
        c.lineWidth = Math.max(0.5, p.r*0.22);
        c.moveTo(p.x, py + p.r*0.2);
        c.lineTo(p.x - 1.6, py + p.r*1.9);
        c.stroke();
      }

      tcx.clearRect(0,0,w,h);
      for (const n of nodes){
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > 1) n.vx *= -1;
        if (n.y < 0 || n.y > 1) n.vy *= -1;
      }
      for (let i=0;i<nodes.length;i++){
        for (let j=i+1;j<nodes.length;j++){
          const a = nodes[i], b = nodes[j];
          const dx = (a.x-b.x)*w, dy=(a.y-b.y)*h; const d = Math.hypot(dx,dy);
          if (d < 220){
            const alpha = (1 - d/220) * 0.25;
            tcx.strokeStyle = `rgba(255,120,76,${alpha})`;
            tcx.lineWidth = 1;
            tcx.beginPath(); tcx.moveTo(a.x*w, a.y*h + scrollY*0.02); tcx.lineTo(b.x*w, b.y*h + scrollY*0.02); tcx.stroke();
          }
        }
      }
      for (const n of nodes){
        tcx.beginPath(); tcx.fillStyle='rgba(255,145,92,.45)'; tcx.arc(n.x*w, n.y*h + scrollY*0.02, 1.7, 0, Math.PI*2); tcx.fill();
      }

      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);

    // Cursor ember trail
    if (!isMobile) {
      const trailCanvas = document.createElement('canvas');
      trailCanvas.className = 'cursor-canvas';
      document.body.appendChild(trailCanvas);
      const tc = trailCanvas.getContext('2d');
      let tw=0,th=0;
      const trail=[];
      const tr=()=>{tw=innerWidth;th=innerHeight;trailCanvas.width=tw*DPR;trailCanvas.height=th*DPR;trailCanvas.style.width=tw+'px';trailCanvas.style.height=th+'px';tc.setTransform(DPR,0,0,DPR,0,0)};
      tr(); addEventListener('resize', tr);
      addEventListener('pointermove',(e)=>{
        for(let i=0;i<2;i++) trail.push({x:e.clientX+rand(-3,3),y:e.clientY+rand(-3,3),r:rand(0.8,2.2),a:rand(0.3,0.65),v:rand(0.25,0.7)});
      }, {passive:true});
      const td=()=>{
        tc.clearRect(0,0,tw,th);
        for(let i=trail.length-1;i>=0;i--){
          const p=trail[i];
          p.y -= p.v; p.a -= 0.015; p.r*=0.99;
          if (p.a<=0.01){trail.splice(i,1);continue}
          tc.beginPath(); tc.fillStyle=`rgba(255,118,64,${p.a})`; tc.arc(p.x,p.y,p.r,0,Math.PI*2); tc.fill();
        }
        requestAnimationFrame(td);
      };
      requestAnimationFrame(td);
    }
  }

  // Home page live transaction + speed signal
  if (location.pathname.endsWith('/index.html') || location.pathname === '/' || location.pathname.endsWith('/fogo-institutional-site/')) {
    const txEl = document.getElementById('mainTxCount');
    const tpsEl = document.getElementById('mainTps');
    const fillEl = document.getElementById('mainSpeedFill');
    if (txEl && tpsEl && fillEl) {
      const rpc = async (method, params=[]) => {
        const r = await fetch('https://mainnet.fogo.io',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
        return (await r.json()).result;
      };
      let liveTps = null;
      const fmtCompact = (n) => n==null || !isFinite(n) ? '—' : Number(n).toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2});
      const fmtNum = (n) => n==null || !isFinite(n) ? '—' : Number(n).toLocaleString('en-US',{maximumFractionDigits:2});

      const pull = async () => {
        try {
          const perf = await rpc('getRecentPerformanceSamples',[10]);
          const samples = Array.isArray(perf)?perf:[];
          const tx = samples.reduce((a,s)=>a+Number(s?.numTransactions||0),0);
          const secs = samples.reduce((a,s)=>a+Number(s?.samplePeriodSecs||0),0);
          const tps = tx&&secs ? tx/secs : null;
          if (tps && isFinite(tps)) liveTps = tps;
        } catch {}
      };

      const tick = () => {
        if (liveTps) {
          const tps = liveTps * (1 + Math.sin(Date.now()/420)*0.0055);
          tpsEl.textContent = fmtNum(tps);
          txEl.textContent = fmtCompact(tps*86400);
          fillEl.style.width = `${Math.max(8, Math.min(100, (tps/250)*100))}%`;
        }
      };

      pull();
      tick();
      setInterval(pull, 5000);
      setInterval(tick, 1000);
    }
  }

  // Stats page premium header data
  if (location.pathname.includes('/pages/stats.html')) {
    const ids = ['sumPrice','sumTps','sumTx','sumVal'];
    if (ids.every(id => document.getElementById(id))) {
      const fmt = (n,d=2)=> n==null || !isFinite(n) ? '—' : Number(n).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
      const rpc = async (method, params=[]) => {
        const r = await fetch('https://mainnet.fogo.io',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});
        return (await r.json()).result;
      };
      let lastPrice = null;
      const tick = async () => {
        try {
          const [perf, vote, mk] = await Promise.all([
            rpc('getRecentPerformanceSamples',[10]),
            rpc('getVoteAccounts',[]),
            fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=fogo&price_change_percentage=24h',{cache:'no-store'}).then(r=>r.json())
          ]);
          const samples = Array.isArray(perf)?perf:[];
          const tx = samples.reduce((a,s)=>a+Number(s?.numTransactions||0),0);
          const secs = samples.reduce((a,s)=>a+Number(s?.samplePeriodSecs||0),0);
          const tps = tx&&secs?tx/secs:null;
          const tx24 = tps? tps*86400:null;
          const valCount = (vote?.current||[]).length;
          const price = Array.isArray(mk)&&mk[0]?mk[0].current_price:null;

          document.getElementById('sumTps').textContent = tps==null?'—':fmt(tps,2);
          document.getElementById('sumTx').textContent = tx24==null?'—':Number(tx24).toLocaleString('en-US',{notation:'compact',maximumFractionDigits:2});
          document.getElementById('sumVal').textContent = valCount || '—';
          const arrow = (lastPrice!=null && price!=null) ? (price>=lastPrice?'▲':'▼') : '•';
          document.getElementById('sumPrice').innerHTML = price==null?'—':`$${fmt(price,4)} <span style="color:${arrow==='▲'?'#6af2b3':'#ff9f8f'}">${arrow}</span>`;
          document.getElementById('sumUpdated').textContent = `Updated ${new Date().toLocaleTimeString()}`;
          if (price!=null) lastPrice = price;
        } catch {}
      };
      tick();
      setInterval(tick,1000);
    }
  }
})();