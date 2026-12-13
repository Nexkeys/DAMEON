(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const markSrc = '/assets/logos/dameon-mark-blue.svg';

  // Mobile navigation
  const menuButton = $('.menu-toggle');
  const nav = $('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      menuButton.innerHTML = `<svg><use href="#${open ? 'i-close' : 'i-menu'}"/></svg>`;
    });
    $$('a', nav).forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      menuButton.innerHTML = '<svg><use href="#i-menu"/></svg>';
    }));
  }

  // Before / after hero comparison
  const comparison = $('#comparison-stage');
  const range = $('#compare-range');
  const setSplit = value => {
    if (!comparison) return;
    comparison.style.setProperty('--split', `${value}%`);
  };
  if (range) {
    setSplit(range.value);
    range.addEventListener('input', () => setSplit(range.value));
    comparison?.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        range.value = String(clamp(Number(range.value) + (event.key === 'ArrowRight' ? 3 : -3), 18, 55));
        setSplit(range.value);
      }
    });
  }

  // SVG liquid distortion: small, restrained movement behind product imagery
  const liquidNoise = $('#liquid-noise');
  if (liquidNoise && !reduceMotion) {
    let tick = 0;
    const animateLiquid = () => {
      tick += 1;
      if (tick % 5 === 0) liquidNoise.setAttribute('baseFrequency', `${0.010 + Math.sin(tick / 70) * 0.002} ${0.016 + Math.cos(tick / 83) * 0.002}`);
      requestAnimationFrame(animateLiquid);
    };
    requestAnimationFrame(animateLiquid);
  }

  // Venom / gooey CTA response
  $$('.venom').forEach(button => {
    button.addEventListener('pointermove', event => {
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      button.style.setProperty('--my', `${event.clientY - rect.top}px`);
      button.classList.add('is-active');
    });
    button.addEventListener('pointerleave', () => button.classList.remove('is-active'));
  });

  // Spiral gallery of actual supplied integration marks plus labelled ecosystem tiles.
  const spiral = $('#spiral-wrap');
  const nodeHost = $('#spiral-nodes');
  const integrationItems = [
    ['Gmail', 'Gmail.svg'], ['Calendar', 'Google_Calendar.svg'], ['Drive', 'Google_Drive.svg'],
    ['Telegram', 'Telegram.svg'], ['WhatsApp', 'WhatsApp.svg'], ['Instagram', 'Instagram.svg'],
    ['Facebook', 'Facebook.svg'], ['Meta', 'Meta.svg'], ['Discord', 'Discord.svg'],
    ['Google', 'Google.svg'], ['ElevenLabs', 'ElevenLabs.svg'], ['Notion', null],
    ['GitHub', null], ['Slack', null], ['Microsoft 365', null], ['Figma', null]
  ];
  const fallbackLetters = {Notion:'N',GitHub:'⌘',Slack:'✳','Microsoft 365':'M',Figma:'F'};
  const nodes = [];
  if (nodeHost) {
    integrationItems.forEach(([name, file]) => {
      const node = document.createElement('div');
      node.className = 'spiral-node';
      node.innerHTML = file
        ? `<img src="/assets/logos/${file}" alt=""/><span>${name}</span>`
        : `<span class="fallback-brand" aria-hidden="true">${fallbackLetters[name]}</span><span>${name}</span>`;
      nodeHost.append(node);
      nodes.push(node);
    });
  }
  let spiralRotation = -.8;
  let spiralVelocity = 0;
  let dragX = null;
  let spiralActive = true;
  if (spiral) {
    spiral.addEventListener('pointerdown', event => {
      dragX = event.clientX;
      spiral.setPointerCapture?.(event.pointerId);
    });
    spiral.addEventListener('pointermove', event => {
      if (dragX === null) return;
      spiralVelocity = (event.clientX - dragX) * .008;
      dragX = event.clientX;
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => spiral.addEventListener(type, () => { dragX = null; }));
    spiral.addEventListener('mouseenter', () => { spiralActive = true; });
    spiral.addEventListener('mouseleave', () => { spiralActive = false; });
  }
  function drawSpiral() {
    if (!spiral || !nodes.length || !spiralActive) return;
    const width = spiral.clientWidth;
    const height = spiral.clientHeight;
    const mobile = width < 560;
    const radiusX = Math.min(width * (mobile ? .30 : .34), mobile ? 128 : 230);
    const radiusY = Math.min(height * .30, mobile ? 90 : 145);
    if (!reduceMotion && dragX === null) spiralRotation += .0018 + spiralVelocity;
    spiralVelocity *= .94;
    nodes.forEach((node, index) => {
      const angle = index * (Math.PI * 2 / nodes.length) + spiralRotation;
      const depth = (Math.sin(angle) + 1) / 2;
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle * 1.22) * radiusY;
      const scale = .78 + depth * .25;
      node.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${depth * 70}px) scale(${scale})`;
      node.style.opacity = String(.55 + depth * .45);
      node.style.zIndex = String(Math.round(depth * 20));
    });
  }

  // Scroll-driven exploded view: one continuous six-layer spread with reduced-motion fallback.
  const workflow = $('.workflow-section');
  const stack = $('#workflow-stack');
  const layers = $$('.process-layer', stack || document);
  const workflowXs = [-205, -115, -35, 48, 130, 205];
  const workflowYs = [30, 12, 0, 6, 24, 42];
  const workflowZs = [90, 55, 22, -12, -47, -82];
  const workflowMobileXs = [-96, -62, -25, 25, 62, 96];
  let workflowProgress = 1;
  function updateWorkflow() {
    if (!workflow || !stack || !layers.length) return;
    if (reduceMotion || window.innerWidth < 560) workflowProgress = 1;
    else {
      const rect = workflow.getBoundingClientRect();
      const travel = Math.max(1, workflow.offsetHeight - window.innerHeight);
      workflowProgress = clamp(-rect.top / travel, 0, 1);
    }
    const p = reduceMotion || window.innerWidth < 560 ? 1 : .12 + workflowProgress * .88;
    const scale = window.innerWidth < 800 ? .82 : 1;
    layers.forEach((layer, index) => {
      const x = (window.innerWidth < 560 ? workflowMobileXs[index] : workflowXs[index]) * p * scale;
      const y = workflowYs[index] * p * scale;
      const z = workflowZs[index] * p;
      const rotate = (index - 2.5) * p * (window.innerWidth < 800 ? 1.2 : 1.7);
      layer.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,${z}px) rotateZ(${rotate}deg)`;
      layer.style.opacity = String(.82 + .18 * p);
    });
    const request = $('.request-card', stack);
    if (request) request.style.transform = `translateZ(${100 + workflowProgress * 40}px) rotate(-7deg) translateY(${workflowProgress * -6}px)`;
  }

  // Image accordion with keyboard access
  const accordionCards = $$('.accordion-card');
  const detail = $('#accordion-detail');
  const caseDetails = {
    personal: { kicker:'PERSONAL OPERATOR', title:'Your day, already in motion.', text:'“Reply to Tolu and move my 3pm to Friday.” DAMEON prepares both changes for your review before it acts.', first:'Inbox', second:'Calendar' },
    communities: { kicker:'COMMUNITY OPERATOR', title:'Keep the community moving.', text:'Welcome new members, organise conversations and surface moderation work for your review.', first:'Members', second:'Moderation' },
    work: { kicker:'WORK OPERATOR', title:'Move projects from plan to done.', text:'Coordinate project updates, prepare follow-ups and keep tasks visible across the tools your team already uses.', first:'Projects', second:'Tasks' }
  };
  function activateCase(card) {
    const id = card.dataset.case;
    accordionCards.forEach(item => {
      const active = item === card;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-expanded', String(active));
    });
    const content = caseDetails[id];
    if (content && detail) {
      detail.innerHTML = `<div><span class="detail-kicker">${content.kicker}</span><strong>${content.title}</strong><p>${content.text}</p></div><div class="detail-metrics"><span><b>01</b> ${content.first}</span><span><b>02</b> ${content.second}</span></div>`;
    }
  }
  accordionCards.forEach(card => {
    card.addEventListener('click', () => activateCase(card));
    card.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activateCase(card); }
    });
  });

  // 3D dashboard parallax
  const heroVisual = $('#hero-visual');
  const dashboard = $('[data-parallax]');
  if (heroVisual && dashboard && !reduceMotion && matchMedia('(pointer:fine)').matches) {
    heroVisual.addEventListener('pointermove', event => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      dashboard.style.transform = `rotateY(${x * -5}deg) rotateX(${y * 4}deg) translateZ(12px)`;
    });
    heroVisual.addEventListener('pointerleave', () => { dashboard.style.transform = 'rotateY(0) rotateX(0) translateZ(0)'; });
  }

  // Shared offscreen DAMEON mark sampler for particle portrait and dither explosion.
  const markImage = new Image();
  markImage.src = markSrc;
  const portraitImage = new Image();
  portraitImage.src = '/assets/photos/01-personal.jpg';
  markImage.addEventListener('load', () => { buildDither(); buildAscii(); });
  portraitImage.addEventListener('load', buildParticleMark);
  let particleFrame = 0;
  const particleCanvas = $('#particle-mark');
  let particleCtx = null;
  let particlePoints = [];
  let particlePointer = {x:-1000,y:-1000};
  function sampleMark(width, height, step) {
    const off = document.createElement('canvas');
    off.width = width; off.height = height;
    const ctx = off.getContext('2d', {willReadFrequently:true});
    const ratio = Math.min((width * .83) / markImage.width, (height * .82) / markImage.height);
    const w = markImage.width * ratio, h = markImage.height * ratio;
    ctx.drawImage(markImage, (width-w)/2, (height-h)/2, w, h);
    const data = ctx.getImageData(0,0,width,height).data;
    const points = [];
    for (let y=0; y<height; y+=step) for (let x=0; x<width; x+=step) if (data[(y*width+x)*4+3] > 110) points.push({x,y});
    return points;
  }
  function samplePortrait(width, height, step) {
    const off = document.createElement('canvas'); off.width=width; off.height=height;
    const ctx = off.getContext('2d', {willReadFrequently:true});
    const ratio = Math.min((width * .86) / portraitImage.width, (height * .94) / portraitImage.height);
    const w = portraitImage.width * ratio, h = portraitImage.height * ratio;
    ctx.drawImage(portraitImage, (width-w)/2, (height-h)/2, w, h);
    const data = ctx.getImageData(0,0,width,height).data; const points=[];
    for(let y=0;y<height;y+=step) for(let x=0;x<width;x+=step) {
      const i=(y*width+x)*4, luminance=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
      if(data[i+3]>50 && luminance<238) points.push({x,y});
    }
    return points;
  }
  function buildParticleMark() {
    if (!particleCanvas || !portraitImage.complete || !portraitImage.naturalWidth) return;
    const rect = particleCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(10, Math.floor(rect.width));
    const height = Math.max(10, Math.floor(rect.height));
    particleCanvas.width = Math.floor(width*dpr); particleCanvas.height = Math.floor(height*dpr);
    particleCtx = particleCanvas.getContext('2d'); particleCtx.setTransform(dpr,0,0,dpr,0,0);
    particlePoints = samplePortrait(width,height,width < 260 ? 3 : 4).map((point,index) => ({...point,homeX:point.x,homeY:point.y,x:point.x + (reduceMotion ? 0 : (Math.random()-.5)*width*.42),y:point.y + (reduceMotion ? 0 : (Math.random()-.5)*height*.45),vx:0,vy:0,blue:index%6===0}));
  }
  function drawParticleMark() {
    if (!particleCtx || !particleCanvas) return;
    const w = particleCanvas.clientWidth, h = particleCanvas.clientHeight;
    particleCtx.clearRect(0,0,w,h);
    particlePoints.forEach(point => {
      const dx = point.x-particlePointer.x, dy = point.y-particlePointer.y;
      const distance = Math.sqrt(dx*dx+dy*dy);
      if (!reduceMotion && distance < 70 && distance > 1) { const force = (1-distance/70)*3.4; point.vx += dx/distance*force; point.vy += dy/distance*force; }
      point.vx = (point.vx + (point.homeX-point.x)*.075)*.84;
      point.vy = (point.vy + (point.homeY-point.y)*.075)*.84;
      point.x += point.vx; point.y += point.vy;
      particleCtx.fillStyle = point.blue ? '#7F9BFF' : '#F2F5FF';
      particleCtx.fillRect(point.x,point.y,2.6,2.6);
    });
  }
  if (particleCanvas) {
    particleCanvas.addEventListener('pointermove', event => { const r=particleCanvas.getBoundingClientRect(); particlePointer.x=event.clientX-r.left; particlePointer.y=event.clientY-r.top; });
    particleCanvas.addEventListener('pointerleave', () => { particlePointer.x=-1000; particlePointer.y=-1000; });
    new ResizeObserver(buildParticleMark).observe(particleCanvas);
  }

  // ASCII character animation sampled from the real DAMEON mark.
  const ascii = $('#ascii-art');
  let asciiFrames = [];
  function buildAscii() {
    if (!ascii || !markImage.complete) return;
    const width = 66, height = 18;
    const points = sampleMark(width,height,1);
    const map = new Set(points.map(point => `${point.x},${point.y}`));
    const chars = ' .:-=+*#%@';
    const lines = [];
    for(let y=0;y<height;y++) {
      let line='';
      for(let x=0;x<width;x++) line += map.has(`${x},${y}`) ? chars[(x*3+y*7)%chars.length] : ' ';
      lines.push(line);
    }
    asciiFrames = [lines.join('\n'), lines.map((line,i)=>line.split('').map((c,j)=>c===' ' ? ((i+j)%17===0?'·':' ') : chars[(chars.indexOf(c)+2)%chars.length]).join('')).join('\n')];
  }
  if (ascii) {
    const observer = new IntersectionObserver(entries => { if(entries[0].isIntersecting && asciiFrames.length) animateAscii(); }, {threshold:.25});
    observer.observe(ascii);
  }
  let asciiTimer = null;
  function animateAscii() {
    if (!ascii || reduceMotion || asciiTimer) { if(ascii && asciiFrames[0]) ascii.textContent=asciiFrames[0]; return; }
    let index=0;
    asciiTimer=window.setInterval(()=>{ascii.textContent=asciiFrames[index%asciiFrames.length] || 'D A M E O N';index++;},850);
  }

  // Dither explosion: image-space halftone particles disperse from the mark and reform.
  const ditherCanvas = $('#dither-canvas');
  let ditherCtx = null, ditherDots = [], ditherPointer = {x:-1000,y:-1000}, ditherVisible = false;
  function buildDither() {
    if (!ditherCanvas || !markImage.complete) return;
    const rect = ditherCanvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(50, Math.floor(rect.width)), height = Math.max(50, Math.floor(rect.height));
    ditherCanvas.width=Math.floor(width*dpr);ditherCanvas.height=Math.floor(height*dpr);
    ditherCtx=ditherCanvas.getContext('2d');ditherCtx.setTransform(dpr,0,0,dpr,0,0);
    const pts=sampleMark(width,height,7);
    ditherDots=pts.map((p,i)=>({hx:p.x,hy:p.y,x:p.x+(Math.random()-.5)*width*.7,y:p.y+(Math.random()-.5)*height*.4,vx:0,vy:0,r:1+(i%4)*.35}));
  }
  function drawDither() {
    if (!ditherCtx || !ditherCanvas || !ditherVisible) return;
    const w=ditherCanvas.clientWidth,h=ditherCanvas.clientHeight;
    ditherCtx.clearRect(0,0,w,h);
    ditherDots.forEach((dot,index)=>{
      const dx=dot.x-ditherPointer.x,dy=dot.y-ditherPointer.y,d=Math.sqrt(dx*dx+dy*dy);
      if(!reduceMotion&&d<110&&d>1){const f=(1-d/110)*4;dot.vx+=dx/d*f;dot.vy+=dy/d*f;}
      dot.vx=(dot.vx+(dot.hx-dot.x)*.026)*.9;dot.vy=(dot.vy+(dot.hy-dot.y)*.026)*.9;
      dot.x+=dot.vx;dot.y+=dot.vy;
      ditherCtx.fillStyle=index%7===0?'#6D8DFF':'#8AA4FF';ditherCtx.fillRect(dot.x,dot.y,dot.r,dot.r);
    });
  }
  if (ditherCanvas) {
    const ditherObserver=new IntersectionObserver(entries=>{ditherVisible=entries[0].isIntersecting;},{threshold:0});ditherObserver.observe(ditherCanvas);
    ditherCanvas.addEventListener('pointermove',event=>{const r=ditherCanvas.getBoundingClientRect();ditherPointer.x=event.clientX-r.left;ditherPointer.y=event.clientY-r.top;});
    ditherCanvas.addEventListener('pointerleave',()=>{ditherPointer.x=-1000;ditherPointer.y=-1000;});
    new ResizeObserver(buildDither).observe(ditherCanvas);
  }

  // Waitlist form (real persistence through Vercel /api/waitlist).
  const waitlistForm = $('#waitlist-form');
  if (waitlistForm) {
    waitlistForm.addEventListener('submit', async event => {
      event.preventDefault();
      const email = $('#waitlist-email', waitlistForm);
      const message = $('.form-message', waitlistForm);
      const submit = $('button[type="submit"]', waitlistForm);
      const website = $('input[name="website"]', waitlistForm);
      const value = email.value.trim().toLowerCase();
      message.className = 'form-message';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || value.length > 254) {
        message.textContent = 'Enter a valid email address to join the list.';
        message.classList.add('error'); email.focus(); return;
      }
      submit.disabled = true;
      const previousText = submit.querySelector('span')?.textContent || submit.textContent;
      if (submit.querySelector('span')) submit.querySelector('span').textContent = 'Joining…'; else submit.textContent = 'Joining…';
      try {
        const response = await fetch('/api/waitlist', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:value,website:website?.value||'',interest:'Personal'})});
        const result = await response.json().catch(()=>({}));
        if (!response.ok) throw new Error(result.error || 'We could not save your request. Please try again.');
        message.textContent = result.duplicate ? 'You are already on the DAMEON waitlist.' : 'You’re on the list. We’ll email you when early access opens.';
        message.classList.add('success'); email.value='';
      } catch (error) {
        message.textContent = error.message || 'We could not save your request. Please try again.';
        message.classList.add('error');
      } finally {
        submit.disabled=false;
        if (submit.querySelector('span')) submit.querySelector('span').textContent=previousText; else submit.textContent=previousText;
      }
    });
  }

  // Lazy observers and single animation loop
  const visible = new Set();
  const animatedTargets = [spiral, particleCanvas, ditherCanvas].filter(Boolean);
  const visibilityObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
  }), {rootMargin:'120px'});
  animatedTargets.forEach(target => visibilityObserver.observe(target));
  let scrollPending = false;
  function requestUpdate() {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => { updateWorkflow(); scrollPending=false; });
  }
  window.addEventListener('scroll', requestUpdate, {passive:true});
  window.addEventListener('resize', () => { requestUpdate(); buildParticleMark(); buildDither(); });
  updateWorkflow(); buildAscii();
  function frame() {
    if (visible.has(spiral)) drawSpiral();
    if (visible.has(particleCanvas)) drawParticleMark();
    if (visible.has(ditherCanvas)) drawDither();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  markImage.addEventListener('load', buildAscii, {once:true});
})();
