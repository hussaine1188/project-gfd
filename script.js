document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // CONFIG & MEMORY DATA
  // ==========================================
  const START_DATE = new Date('2024-03-23T00:00:00');
  const PASSWORD_CORRECT = "230324";
  
  const MEMORY_MAP = {
    'reel': { img: 'images/reel.jpg', caption: 'Where it all began 🤭' },
    'hug': { img: 'images/firsthug.jpg', caption: 'The BEST hug 🤍' },
    'kiss': { img: 'images/firstkiss.jpg', caption: 'Time stopped... 💫' },
    'chem': { img: 'images/chem.jpg', caption: 'Car talks & practicals 🚗' },
    'raya': { img: 'images/raya.jpg', caption: 'Raya 🤭' },
    'smile': { img: 'images/smile.jpg', caption: 'My favourite smile 🥹' }
  };

  // State
  let heroTapCount = 0;
  let idleTimer = null;

  // DOM Elements
  const secPassword = document.getElementById('sec-password');
  const secMusic = document.getElementById('sec-music');
  const mainContent = document.getElementById('main-content');
  const secQuestion = document.getElementById('sec-question');
  const secFinal = document.getElementById('sec-final');
  
  const passInput = document.getElementById('pass-input');
  const btnUnlock = document.getElementById('btn-unlock');
  const passHint = document.getElementById('pass-hint');
  const lockIcon = document.getElementById('lock-icon');

  const bgMusic = document.getElementById('bg-music');
  const btnPlayMusic = document.getElementById('btn-play-music');
  const audioControl = document.getElementById('audio-control');
  const toggleAudioBtn = document.getElementById('toggle-audio');

  const polaroidOverlay = document.getElementById('polaroid-overlay');
  const toast = document.getElementById('toast');

  // ==========================================
  // AMBIENT CANVAS (Stars, Sparkles, Petals)
  // ==========================================
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const petals = [];
  let petalsEnabled = false;

  // Initialize Stars/Sparkles
  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random(),
      speed: Math.random() * 0.005 + 0.002
    });
  }

  function createPetal() {
    return {
      x: Math.random() * width,
      y: -20,
      size: Math.random() * 6 + 4,
      speedY: Math.random() * 0.8 + 0.4,
      speedX: Math.random() * 0.5 - 0.25,
      rotation: Math.random() * 360,
      rotSpeed: Math.random() * 1 - 0.5,
      alpha: Math.random() * 0.6 + 0.3
    };
  }

  function renderAmbient() {
    ctx.clearRect(0, 0, width, height);

    // Render Particles
    particles.forEach(p => {
      p.alpha += p.speed;
      if (p.alpha > 1 || p.alpha < 0) p.speed = -p.speed;
      ctx.fillStyle = `rgba(232, 201, 139, ${Math.abs(p.alpha) * 0.5})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Render Petals if Triggered
    if (petalsEnabled) {
      if (petals.length < 25 && Math.random() < 0.05) {
        petals.push(createPetal());
      }

      petals.forEach((pt, index) => {
        pt.y += pt.speedY;
        pt.x += pt.speedX;
        pt.rotation += pt.rotSpeed;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate((pt.rotation * Math.PI) / 180);
        ctx.fillStyle = `rgba(246, 216, 222, ${pt.alpha})`;
        
        // Draw Petal Shape
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (pt.y > height + 20) petals.splice(index, 1);
      });
    }

    requestAnimationFrame(renderAmbient);
  }
  renderAmbient();

  // ==========================================
  // PASSWORD LOGIC
  // ==========================================
  function handleUnlock() {
    const val = passInput.value.trim();
    if (val === PASSWORD_CORRECT) {
      // Success sequence
      lockIcon.classList.add('lock-glow');
      lockIcon.innerHTML = '🔓';
      passHint.classList.add('hidden');
      
      setTimeout(() => {
        secPassword.style.opacity = '0';
        setTimeout(() => {
          secPassword.classList.add('hidden');
          secMusic.classList.remove('hidden');
          setTimeout(() => secMusic.style.opacity = '1', 50);
        }, 1500);
      }, 1000);

    } else {
      // Error sequence
      const card = secPassword.querySelector('.glass-card');
      card.classList.add('shake');
      passHint.classList.remove('hidden');
      setTimeout(() => card.classList.remove('shake'), 400);
      passInput.value = '';
    }
  }

  btnUnlock.addEventListener('click', handleUnlock);
  passInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') handleUnlock();
  });

  // ==========================================
  // AUDIO & HERO FLOW
  // ==========================================
  btnPlayMusic.addEventListener('click', () => {
    bgMusic.play().catch(() => console.log('Audio autoplay blocked'));
    audioControl.classList.remove('hidden');
    toggleAudioBtn.querySelector('.disc').classList.add('disc-spinning');

    secMusic.style.opacity = '0';
    setTimeout(() => {
      secMusic.classList.add('hidden');
      mainContent.classList.remove('hidden');
      setTimeout(() => {
        mainContent.style.opacity = '1';
        initScrollObservers();
        initRelationshipCounter();
        resetIdleTimer();
      }, 50);
    }, 1500);
  });

  toggleAudioBtn.addEventListener('click', () => {
    const disc = toggleAudioBtn.querySelector('.disc');
    if (bgMusic.paused) {
      bgMusic.play();
      disc.classList.add('disc-spinning');
    } else {
      bgMusic.pause();
      disc.classList.remove('disc-spinning');
    }
  });

  // Audio Fade Utility
  function fadeOutAudio(durationMs) {
    const step = 0.05;
    const intervalTime = durationMs * step;
    const fade = setInterval(() => {
      if (bgMusic.volume > step) {
        bgMusic.volume -= step;
      } else {
        bgMusic.volume = 0;
        bgMusic.pause();
        clearInterval(fade);
      }
    }, intervalTime);
  }

  // ==========================================
  // INTERSECTION OBSERVERS (Paragraphs & Polaroids)
  // ==========================================
  function initScrollObservers() {
    const paragraphs = document.querySelectorAll('.letter-p');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');

          // Check for memory photo trigger
          const memoryKey = entry.target.getAttribute('data-memory');
          if (memoryKey && MEMORY_MAP[memoryKey]) {
            showPolaroid(MEMORY_MAP[memoryKey]);
          }

          // Check for petal trigger
          if (entry.target.classList.contains('letter-trigger-petals')) {
            petalsEnabled = true;
          }
        }
      });
    }, { threshold: 0.4 });

    paragraphs.forEach(p => observer.observe(p));
  }

  function showPolaroid(data) {
    // Clean existing
    polaroidOverlay.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'polaroid-card';
    
    // Position randomly on left or right margin (Mobile Friendly)
    const isRight = Math.random() > 0.5;
    card.style.top = '20%';
    if (isRight) {
      card.style.right = '5%';
    } else {
      card.style.left = '5%';
    }

    card.innerHTML = `
      <img src="${data.img}" alt="Memory">
      <div class="polaroid-caption">${data.caption}</div>
    `;

    polaroidOverlay.appendChild(card);

    // Fade in and fade out
    setTimeout(() => card.classList.add('active'), 100);
    setTimeout(() => {
      card.classList.remove('active');
      setTimeout(() => card.remove(), 1000);
    }, 4500);
  }

  // ==========================================
  // RELATIONSHIP COUNTER
  // ==========================================
  function initRelationshipCounter() {
    function updateCounter() {
      const now = new Date();
      const diffTime = Math.abs(now - START_DATE);
      
      const years = Math.floor(diffTime / (1000 * 60 * 60 * 24 * 365.25));
      const months = Math.floor((diffTime % (1000 * 60 * 60 * 24 * 365.25)) / (1000 * 60 * 60 * 24 * 30.4375));
      const days = Math.floor((diffTime % (1000 * 60 * 60 * 24 * 30.4375)) / (1000 * 60 * 60 * 24));

      document.getElementById('c-years').innerText = years;
      document.getElementById('c-months').innerText = months;
      document.getElementById('c-days').innerText = days;
    }
    updateCounter();
  }

  // ==========================================
  // YES / NO INTERACTION
  // ==========================================
  const btnToQuestion = document.getElementById('btn-to-question');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');

  btnToQuestion.addEventListener('click', () => {
    secQuestion.classList.remove('hidden');
    setTimeout(() => secQuestion.style.opacity = '1', 50);
    btnToQuestion.parentElement.classList.add('hidden');
    secQuestion.scrollIntoView({ behavior: 'smooth' });
  });

  // Evasive "NO" button logic
  function moveNoButton() {
    const x = (Math.random() - 0.5) * 200;
    const y = (Math.random() - 0.5) * 150;
    btnNo.style.transform = `translate(${x}px, ${y}px)`;
  }

  btnNo.addEventListener('touchstart', (e) => { e.preventDefault(); moveNoButton(); });
  btnNo.addEventListener('mouseover', moveNoButton);

  let noClickCounter = 0;
  btnNo.addEventListener('click', () => {
    noClickCounter++;
    if (noClickCounter === 1) {
      showToast("Babe… Really?😭");
    } else {
      showToast("Nice try. Wrong answer🤨");
      btnNo.style.display = 'none';
    }
  });

  // "YES" button logic
  btnYes.addEventListener('click', () => {
    // Elevate volume slightly
    if (bgMusic.volume <= 0.8) bgMusic.volume += 0.2;

    // Fade to final screen
    mainContent.style.opacity = '0';
    setTimeout(() => {
      mainContent.classList.add('hidden');
      secFinal.classList.remove('hidden');
      setTimeout(() => {
        secFinal.style.opacity = '1';
        // Slowly fade music out over 8 seconds at the end
        fadeOutAudio(8000);
      }, 50);
    }, 1500);
  });

  // ==========================================
  // EASTER EGGS
  // ==========================================
  
  // 1. Clickable Sunflower
  document.getElementById('interactive-sunflower').addEventListener('click', (e) => {
    if (e.target.classList.contains('clickable-emoji')) {
      showToast("Mwahhhhh 🤍");
    }
  });

  // 2. Tap Hero Image 5 Times
  document.getElementById('hero-img').addEventListener('click', () => {
    heroTapCount++;
    if (heroTapCount === 5) {
      showToast("You really like this picture don’t you🤭");
      heroTapCount = 0;
    }
  });

  // 3. Double Tap Background (Hearts explosion)
  let lastTap = 0;
  document.addEventListener('touchend', (e) => {
    const currentTime = new Date().getTime();
    const tapLength = currentTime - lastTap;
    if (tapLength < 300 && tapLength > 0) {
      spawnFloatingHearts();
    }
    lastTap = currentTime;
  });

  function spawnFloatingHearts() {
    for (let i = 0; i < 25; i++) {
      const heart = document.createElement('div');
      heart.innerText = '🤍';
      heart.style.position = 'fixed';
      heart.style.left = Math.random() * 100 + 'vw';
      heart.style.bottom = '-20px';
      heart.style.fontSize = (Math.random() * 15 + 10) + 'px';
      heart.style.opacity = Math.random() * 0.7 + 0.3;
      heart.style.pointerEvents = 'none';
      heart.style.zIndex = '90';
      heart.style.transition = 'transform 3s ease-out, opacity 3s ease-out';
      
      document.body.appendChild(heart);

      setTimeout(() => {
        heart.style.transform = `translateY(-${window.innerHeight + 50}px) rotate(${Math.random() * 360}deg)`;
        heart.style.opacity = '0';
      }, 50);

      setTimeout(() => heart.remove(), 3200);
    }
  }

  // 4. Idle Timer (1 minute)
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      showToast("Still reading?🤭 I love you.");
    }, 60000);
  }
  window.addEventListener('scroll', resetIdleTimer);
  window.addEventListener('touchstart', resetIdleTimer);

  // 5. Scroll back to top title change
  window.addEventListener('scroll', () => {
    if (window.scrollY === 0 && petalsEnabled) {
      document.getElementById('hero-title').innerText = "Thank you for reading, my love 🤍";
    }
  });

  // Utility Toast Function
  function showToast(msg) {
    toast.innerText = msg;
    toast.classList.remove('hidden');
    toast.style.opacity = '1';
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => toast.classList.add('hidden'), 400);
    }, 3000);
  }

});