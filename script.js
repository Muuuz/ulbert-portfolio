document.getElementById('year').textContent = new Date().getFullYear();

    /* ---------------- loader ---------------- */
    const fill = document.getElementById('loaderFill');
    const sub = document.getElementById('loaderSub');
    let pct = 0;
    const msgs = ['LOADING SAVE FILE...', 'READING MEMORY CARD...', 'RESTORING WORLD DATA...', 'ALMOST THERE...'];
    let mi = 0;
    const loadInt = setInterval(() => {
      pct += Math.random() * 18;
      if (pct > 100) pct = 100;
      fill.style.width = pct + '%';
      if (pct > (mi + 1) * 25 && mi < msgs.length - 1) { mi++; sub.textContent = msgs[mi]; }
      if (pct >= 100) {
        clearInterval(loadInt);
        setTimeout(() => {
          document.getElementById('loader').classList.add('hidden');
          document.querySelectorAll('#hero .reveal').forEach((el, i) => {
            setTimeout(() => el.classList.add('in'), i * 150);
          });
        }, 350);
      }
    }, 220);

    /* ---------------- custom cursor ---------------- */
    

    /* ---------------- ambient canvas: stars + floating petals ---------------- */
    const canvas = document.getElementById('ambient');
    const ctx = canvas.getContext('2d');
    let W, H;
    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    resize(); window.addEventListener('resize', resize);

    const stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + 0.2, tw: Math.random() * Math.PI * 2, sp: Math.random() * 0.02 + 0.005
    }));
    const petals = Array.from({ length: 16 }, () => ({
      x: Math.random() * W, y: Math.random() * H, s: Math.random() * 6 + 4, vy: Math.random() * 0.4 + 0.2, vx: Math.random() * 0.4 - 0.2, rot: Math.random() * 360, rs: Math.random() * 0.6 - 0.3,
      hue: Math.random() > 0.5 ? '232,183,205' : '185,168,222'
    }));

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // stars
      stars.forEach(s => {
        s.tw += s.sp;
        const alpha = 0.3 + Math.sin(s.tw) * 0.3;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${Math.max(0, alpha)})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      // petals
      petals.forEach(p => {
        p.y += p.vy; p.x += p.vx; p.rot += p.rs;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        if (p.x > W + 20) p.x = -20; if (p.x < -20) p.x = W + 20;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = `rgba(${p.hue},0.55)`;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();

    /* ---------------- reveal on scroll ---------------- */
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const els = entry.target.querySelectorAll ? entry.target.querySelectorAll('.reveal') : [];
        }
      });
    }, { threshold: 0.15 });

    document.querySelectorAll('.reveal').forEach(el => {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add('in');
        });
      }, { threshold: 0.15 });
      obs.observe(el);
    });

    /* ---------------- room nav active state + scroll ---------------- */
    const slots = document.querySelectorAll('.room-slot');
    const sections = [...slots].map(s => document.getElementById(s.dataset.target));
    slots.forEach(s => {
      s.addEventListener('click', () => {
        document.getElementById(s.dataset.target).scrollIntoView({ behavior: 'smooth' });
      });
    });
    function updateNav() {
      let current = sections[0];
      sections.forEach(sec => {
        if (sec && sec.getBoundingClientRect().top < window.innerHeight * 0.5) current = sec;
      });
      slots.forEach(s => s.classList.toggle('active', s.dataset.target === current.id));
    }
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();

    /* ---------------- music player ---------------- */
    const playBtn = document.getElementById('playBtn');
    const discSpin = document.getElementById('discSpin');
    const barsWrap = document.getElementById('bars');
    for (let i = 0; i < 28; i++) { const b = document.createElement('span'); barsWrap.appendChild(b); }
    let playing = false;
    let barInt;
    function animateBars() {
      document.querySelectorAll('#bars span').forEach(b => {
        b.style.height = playing ? (Math.random() * 30 + 4) + 'px' : '6px';
      });
    }
    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.textContent = playing ? '❚❚' : '▶';
      discSpin.classList.toggle('playing', playing);
      if (playing) { barInt = setInterval(animateBars, 220); }
      else { clearInterval(barInt); animateBars(); }
    });
    animateBars();

    /* ---------------- hidden ring easter egg ---------------- */
    const ringEl = document.getElementById('ring');
    const ringMsg = document.getElementById('ring-msg');
    function placeRing() {
      const x = Math.random() * (window.innerWidth - 200) + 80;
      const y = Math.random() * (document.body.scrollHeight - 400) + 300;
      ringEl.style.left = x + 'px';
      ringEl.style.top = y + 'px';
    }
    placeRing();
    let ringsFound = Number(sessionStorage.getItem('ringsFound') || 0);
    ringEl.addEventListener('click', () => {
      ringsFound++;
      sessionStorage.setItem('ringsFound', ringsFound);
      ringMsg.classList.add('glass');
      ringMsg.textContent = `✦ RING COLLECTED — ${ringsFound} FOUND THIS VISIT`;
      ringMsg.classList.add('show');
      ringEl.style.display = 'none';
      setTimeout(() => { ringMsg.classList.remove('show'); }, 2600);
      setTimeout(() => { ringEl.style.display = 'block'; placeRing(); }, 6000);
    });

    /* ---------------- keyboard shortcut easter egg ---------------- */
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'm') {
        document.body.style.filter = document.body.style.filter ? '' : 'invert(1) hue-rotate(180deg)';
      }
    });

    /* ---------------- project video modal ---------------- */
    const videoModal = document.getElementById('videoModal');
    const modalMedia = document.getElementById('modalMedia');
    const modalTitle = document.getElementById('modalTitle');
    const modalClose = document.getElementById('modalClose');

    function getEmbedHTML(url) {
      if (!url || !url.trim()) return null;
      url = url.trim();
      let m;
      if ((m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([\w-]{6,})/))) {
        return `<iframe src="https://www.youtube.com/embed/${m[1]}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      }
      if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) {
        return `<iframe src="https://player.vimeo.com/video/${m[1]}?autoplay=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
      }
      if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) {
        return `<video src="${url}" controls autoplay playsinline></video>`;
      }
      return `<iframe src="${url}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
    }

    function openVideoModal(card) {
      const url = card.dataset.video;
      const title = card.dataset.title || 'Project';
      const id = url.match(/video\/(\d+)/)?.[1];
      modalTitle.textContent = title;
      modalMedia.classList.remove('is-tiktok');
      if (/tiktok\.com/i.test(url || '')) {

        modalMedia.classList.add('is-tiktok');

        const videoId = url.match(/video\/(\d+)/)?.[1];

        modalMedia.innerHTML = `
        <blockquote
            class="tiktok-embed"
            cite="${url}"
            data-video-id="${videoId}"
            style="max-width:325px;min-width:280px;margin:0 auto;">
            <section></section>
        </blockquote>
    `;

        if (window.tiktokEmbed) {
          window.tiktokEmbed.load();
        } else {
          const s = document.createElement("script");
          s.src = "https://www.tiktok.com/embed.js";
          s.async = true;
          document.body.appendChild(s);
        }
      }
    }
    function closeVideoModal() {
      videoModal.classList.remove('open');
      modalMedia.classList.remove('is-tiktok');
      modalMedia.innerHTML = '';
    }
    document.querySelectorAll('.disc-card').forEach(card => {
      card.addEventListener('click', () => openVideoModal(card));
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideoModal(card); }
      });
    });
    modalClose.addEventListener('click', closeVideoModal);
    videoModal.addEventListener('click', e => { if (e.target === videoModal) closeVideoModal(); });
    window.addEventListener('keydown', e => { if (e.key === 'Escape') closeVideoModal(); });
    document.querySelectorAll('.disc-card').forEach(card => {
      card.addEventListener('click', () => {
        const url = card.dataset.video;

        // fallback: open TikTok directly (reliable)
        window.open(url, '_blank');
      });
    });
    document.querySelectorAll('.disc-card').forEach(card => {
      const video = card.querySelector('.card-preview');
      const url = card.dataset.video;

      card.addEventListener('mouseenter', () => {
        if (!video) return;

        // you would need local mp4 previews for this
        video.play().catch(() => { });
      });

      card.addEventListener('mouseleave', () => {
        if (!video) return;
        video.pause();
        video.currentTime = 0;
      });

      card.addEventListener('click', () => {
        window.open(url, '_blank');
      });
    });