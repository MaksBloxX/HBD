
        /* ================= CANVAS SETUP ================= */
        const canvas = document.getElementById('fx-canvas');
        const ctx = canvas.getContext('2d');

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const sparkles = [];
        const papers = [];

        const sparkleColors = ['#ffffff', '#ffe666', '#4deeea', '#ffb3d9', '#a6b8ff'];
        const paperColors = [
            '#ff2e63', '#ffe600', '#00e5ff', '#a855f7',
            '#ff7b54', '#22c55e', '#ffffff', '#ff66b2'
        ];
        const candleDigitColors = ['#ff4d8d', '#4deeea', '#ffe666', '#a855f7'];

        /* ================= LIGHTWEIGHT WEB AUDIO FX ================= */
        let audioCtx = null;
        function initAudio() {
            if (!audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (AudioContext) audioCtx = new AudioContext();
            }
            if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
        }

        function playPopSound() {
            if (!audioCtx) return;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(320, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(60, audioCtx.currentTime + 0.09);
            gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.09);
        }

        function playPartyChime() {
            if (!audioCtx) return;
            const notes = [523.25, 659.25, 783.99, 1046.5];
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'triangle';
                const start = audioCtx.currentTime + idx * 0.07;
                osc.frequency.setValueAtTime(freq, start);
                gain.gain.setValueAtTime(0.18, start);
                gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(start);
                osc.stop(start + 0.45);
            });
        }

        /* ================= MOUSE SPARKLE TRAIL ================= */
        let lastSparkleTime = 0;
        function spawnSparkles(x, y, count = 2) {
            for (let i = 0; i < count; i++) {
                sparkles.push({
                    x: x + (Math.random() - 0.5) * 6,
                    y: y + (Math.random() - 0.5) * 6,
                    vx: (Math.random() - 0.5) * 1.4,
                    vy: (Math.random() - 0.5) * 1.4 + 0.3,
                    size: Math.random() * 2.5 + 1,
                    alpha: 1,
                    decay: Math.random() * 0.025 + 0.015,
                    color: sparkleColors[Math.floor(Math.random() * sparkleColors.length)]
                });
            }
        }

        window.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastSparkleTime > 15) {
                spawnSparkles(e.clientX, e.clientY, 2);
                lastSparkleTime = now;
            }
        });

        window.addEventListener('touchmove', (e) => {
            const t = e.touches[0];
            if (t) spawnSparkles(t.clientX, t.clientY, 2);
        });

        /* ================= 3D FLUTTERING PAPER CREATOR ================= */
        function createPaper(x, y, vx, vy, color, decay = 0.0032) {
            papers.push({
                x,
                y,
                vx,
                vy,
                w: Math.random() * 7 + 5,
                h: Math.random() * 5 + 3.5,
                color,
                rotation: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.22,
                tilt: Math.random() * Math.PI * 2,
                tiltSpeed: Math.random() * 0.14 + 0.06,
                swayAmp: Math.random() * 1.6 + 0.6,
                gravity: 0.09 + Math.random() * 0.04,
                drag: 0.965,
                alpha: 1,
                decay
            });
        }

        function createPopBurst(x, y, color) {
            for (let i = 0; i < 32; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 8 + 2.5;
                const pColor = Math.random() > 0.35
                    ? color
                    : paperColors[Math.floor(Math.random() * paperColors.length)];
                createPaper(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 2, pColor, 0.012);
            }
        }

        /* ================= MASSIVE 4-POINT PARTY EXPLOSION ================= */
        function launchMassiveExplosion() {
            document.body.classList.remove('shake');
            void document.body.offsetWidth;
            document.body.classList.add('shake');

            const waves = [0, 260, 560];
            waves.forEach((delay, waveIndex) => {
                setTimeout(() => {
                    const countPerCannon = waveIndex === 0 ? 55 : 40;

                    // Bottom-Left
                    for (let i = 0; i < countPerCannon; i++) {
                        const angle = (-Math.PI / 3) + (Math.random() - 0.5) * 0.95;
                        const speed = Math.random() * 16 + 11;
                        createPaper(-10, canvas.height - 20, Math.cos(angle) * speed, Math.sin(angle) * speed,
                            paperColors[Math.floor(Math.random() * paperColors.length)]);
                    }
                    // Bottom-Right
                    for (let i = 0; i < countPerCannon; i++) {
                        const angle = (Math.PI + Math.PI / 3) + (Math.random() - 0.5) * 0.95;
                        const speed = Math.random() * 16 + 11;
                        createPaper(canvas.width + 10, canvas.height - 20, Math.cos(angle) * speed, Math.sin(angle) * speed,
                            paperColors[Math.floor(Math.random() * paperColors.length)]);
                    }
                    // Mid-Left
                    for (let i = 0; i < countPerCannon; i++) {
                        const angle = (-Math.PI / 5) + (Math.random() - 0.5) * 1.1;
                        const speed = Math.random() * 14 + 8;
                        createPaper(-10, canvas.height * 0.45, Math.cos(angle) * speed, Math.sin(angle) * speed - 2,
                            paperColors[Math.floor(Math.random() * paperColors.length)]);
                    }
                    // Mid-Right
                    for (let i = 0; i < countPerCannon; i++) {
                        const angle = (Math.PI + Math.PI / 5) + (Math.random() - 0.5) * 1.1;
                        const speed = Math.random() * 14 + 8;
                        createPaper(canvas.width + 10, canvas.height * 0.45, Math.cos(angle) * speed, Math.sin(angle) * speed - 2,
                            paperColors[Math.floor(Math.random() * paperColors.length)]);
                    }
                }, delay);
            });
        }

        /* ================= FLOATING BALLOONS ================= */
        const balloonContainer = document.getElementById('balloon-container');
        const balloonColors = ['#ffe600', '#ff8fab', '#4deeea', '#f8f9fa', '#c77dff', '#72efdd'];
        const activeBalloons = [];
        let balloonInterval = null;

        function spawnBalloon() {
            if (activeBalloons.length > 10) return;

            const el = document.createElement('div');
            el.className = 'balloon';

            const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
            const scale = 0.85 + Math.random() * 0.3;
            const startX = 6 + Math.random() * 88;
            const speed = 0.75 + Math.random() * 0.85;
            const swayAmp = 16 + Math.random() * 24;
            const swayFreq = 0.008 + Math.random() * 0.012;

            el.style.backgroundColor = color;
            el.style.setProperty('--b-color', color);
            el.style.left = startX + 'vw';
            el.style.transform = `scale(${scale})`;

            const bObj = {
                el,
                color,
                y: window.innerHeight + 80,
                baseX: (startX / 100) * window.innerWidth,
                speed,
                swayAmp,
                swayFreq,
                phase: Math.random() * Math.PI * 2,
                popped: false
            };

            el.addEventListener('click', (e) => {
                e.stopPropagation();
                if (bObj.popped) return;
                bObj.popped = true;
                playPopSound();
                const rect = el.getBoundingClientRect();
                createPopBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, color);
                el.remove();
            });

            balloonContainer.appendChild(el);
            activeBalloons.push(bObj);
        }

        function startBalloons() {
            if (balloonInterval) clearInterval(balloonInterval);
            setTimeout(() => {
                spawnBalloon();
                setTimeout(spawnBalloon, 450);
                setTimeout(spawnBalloon, 1000);
            }, 300);
            balloonInterval = setInterval(spawnBalloon, 1450);
        }

        /* ================= DYNAMIC AGE CANDLES & PARTY LOGIC ================= */
        const introOverlay = document.getElementById('introOverlay');
        const introForm = document.getElementById('introForm');
        const nameInput = document.getElementById('nameInput');
        const ageInput = document.getElementById('ageInput');
        const stage = document.getElementById('stage');
        const displayName = document.getElementById('displayName');
        const candlesRow = document.getElementById('candlesRow');
        const cakeWrapper = document.getElementById('cakeWrapper');
        const editBtn = document.getElementById('editBtn');
        const hintText = document.getElementById('hintText');

        let candlesLit = true;

        function buildAgeCandles(ageStr) {
            candlesRow.innerHTML = '';
            candlesLit = true;
            const digits = String(ageStr).trim().split('');

            digits.forEach((digit, idx) => {
                const candle = document.createElement('div');
                candle.className = 'digit-candle';
                candle.style.setProperty('--num-color', candleDigitColors[idx % candleDigitColors.length]);

                candle.innerHTML = `
                    <div class="flame-area">
                        <div class="flame"></div>
                    </div>
                    <div class="wick"></div>
                    <div class="number-body">${digit}</div>
                `;

                candle.addEventListener('click', toggleAllCandles);
                candlesRow.appendChild(candle);
            });
        }

        function spawnSmokeFromAll() {
            const flameAreas = candlesRow.querySelectorAll('.flame-area');
            flameAreas.forEach((area) => {
                for (let i = 0; i < 6; i++) {
                    setTimeout(() => {
                        const puff = document.createElement('div');
                        puff.className = 'smoke-puff';
                        puff.style.setProperty('--sx', `${(Math.random() - 0.5) * 30}px`);
                        area.appendChild(puff);
                        setTimeout(() => puff.remove(), 1450);
                    }, i * 100);
                }
            });
        }

        function toggleAllCandles() {
            const flames = candlesRow.querySelectorAll('.flame');
            if (candlesLit) {
                candlesLit = false;
                flames.forEach((f) => f.classList.add('out'));
                spawnSmokeFromAll();
                playPartyChime();

                cakeWrapper.classList.remove('celebrate');
                void cakeWrapper.offsetWidth;
                cakeWrapper.classList.add('celebrate');

                launchMassiveExplosion();
            } else {
                candlesLit = true;
                flames.forEach((f) => f.classList.remove('out'));
            }
        }

        function startParty(name, age) {
            initAudio();
            displayName.textContent = name;
            buildAgeCandles(age);

            introOverlay.classList.add('hidden');

            // Reset stage animations cleanly
            stage.classList.remove('active');
            void stage.offsetWidth;
            stage.classList.add('active');

            editBtn.classList.add('visible');
            setTimeout(() => hintText.classList.add('visible'), 2600);
            startBalloons();
        }

        introForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameVal = nameInput.value.trim() || 'Friend';
            const ageVal = ageInput.value.trim() || '18';
            startParty(nameVal, ageVal);
        });

        editBtn.addEventListener('click', () => {
            introOverlay.classList.remove('hidden');
            editBtn.classList.remove('visible');
            hintText.classList.remove('visible');
            nameInput.focus();
        });

        /* ================= MAIN ANIMATION LOOP ================= */
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update Balloons
            for (let i = activeBalloons.length - 1; i >= 0; i--) {
                const b = activeBalloons[i];
                if (b.popped) {
                    activeBalloons.splice(i, 1);
                    continue;
                }
                b.y -= b.speed;
                b.phase += b.swayFreq;
                const offsetX = Math.sin(b.phase) * b.swayAmp;

                b.el.style.top = b.y + 'px';
                b.el.style.bottom = 'auto';
                b.el.style.left = (b.baseX + offsetX) + 'px';

                if (b.y < -140) {
                    b.el.remove();
                    activeBalloons.splice(i, 1);
                }
            }

            // Update Mouse Sparkles
            for (let i = sparkles.length - 1; i >= 0; i--) {
                const s = sparkles[i];
                s.x += s.vx;
                s.y += s.vy;
                s.alpha -= s.decay;

                if (s.alpha <= 0) {
                    sparkles.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = s.alpha;
                ctx.fillStyle = s.color;
                ctx.shadowBlur = 7;
                ctx.shadowColor = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Update 3D Fluttering Papers
            for (let i = papers.length - 1; i >= 0; i--) {
                const p = papers[i];
                p.vx *= p.drag;
                p.vy *= p.drag;
                p.vy += p.gravity;

                p.tilt += p.tiltSpeed;
                p.x += p.vx + Math.sin(p.tilt) * p.swayAmp;
                p.y += p.vy;
                p.rotation += p.rotSpeed;

                if (p.y > canvas.height * 0.75) {
                    p.alpha -= p.decay * 2.5;
                } else {
                    p.alpha -= p.decay * 0.4;
                }

                if (p.alpha <= 0 || p.y > canvas.height + 30) {
                    papers.splice(i, 1);
                    continue;
                }

                ctx.save();
                ctx.globalAlpha = p.alpha;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.scale(1, Math.cos(p.tilt));
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                ctx.restore();
            }

            requestAnimationFrame(animate);
        }

        animate();
    

(() => {
    const sky = document.getElementById('sky');
    const g = sky.getContext('2d');
    const tools = document.getElementById('tools');
    const shareBtn = document.getElementById('shareBtn');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, stars = [], rockets = [], bits = [], px = 0, py = 0;

    function size() {
        W = sky.width = innerWidth;
        H = sky.height = innerHeight;
        stars = Array.from({ length: 110 }, () => ({
            x: Math.random() * W, y: Math.random() * H,
            z: Math.random() * .9 + .1, p: Math.random() * 6.3
        }));
    }
    addEventListener('resize', size);
    size();

    /* 1. Parallax: mouse / phone tilt moves stars and cake */
    function look(x, y) {
        if (calm) return;
        px = Math.max(-1, Math.min(1, x));
        py = Math.max(-1, Math.min(1, y));
        stage.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 7}deg)`;
    }
    addEventListener('pointermove', e => look(e.clientX / W * 2 - 1, e.clientY / H * 2 - 1));
    addEventListener('deviceorientation', e => {
        if (e.gamma !== null) look(e.gamma / 30, (e.beta - 45) / 30);
    });

    /* 2. Fireworks */
    function launch() {
        rockets.push({ x: W * (.15 + Math.random() * .7), y: H, top: H * (.1 + Math.random() * .3),
                       hue: Math.random() * 360 });
    }
    function burst(r) {
        for (let i = 0; i < 60; i++) {
            const a = i / 60 * Math.PI * 2, s = Math.random() * 3 + 2;
            bits.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hue: r.hue });
        }
    }
    function dot(x, y, radius, color, alpha) {
        g.globalAlpha = alpha; g.fillStyle = color;
        g.beginPath(); g.arc(x, y, radius, 0, 6.3); g.fill();
    }
    function draw(t) {
        g.clearRect(0, 0, W, H);
        stars.forEach(s => dot(s.x + px * s.z * 25, s.y + py * s.z * 25, s.z * 1.7, '#fff',
                               .3 + .5 * Math.abs(Math.sin(t / 900 + s.p))));
        rockets = rockets.filter(r => {
            r.y -= 9;
            dot(r.x, r.y, 3, `hsl(${r.hue} 100% 75%)`, 1);
            if (r.y > r.top) return true;
            burst(r);
            return false;
        });
        bits = bits.filter(b => {
            b.x += b.vx; b.y += b.vy;
            b.vx *= .97; b.vy = b.vy * .97 + .05; b.life -= .014;
            if (b.life <= 0) return false;
            dot(b.x, b.y, 2.4, `hsl(${b.hue} 100% 65%)`, b.life);
            return true;
        });
        requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);

    /* 3. Happy Birthday melody (Web Audio, no mp3 needed) */
    let playingUntil = 0;
    function melody() {
        if (!audioCtx || audioCtx.currentTime < playingUntil) return;
        const notes = [[392,.3],[392,.15],[440,.45],[392,.45],[523,.45],[494,.9],
                       [392,.3],[392,.15],[440,.45],[392,.45],[587,.45],[523,.9],
                       [392,.3],[392,.15],[784,.45],[659,.45],[523,.45],[494,.45],[440,.9],
                       [698,.3],[698,.15],[659,.45],[523,.45],[587,.45],[523,.9]];
        let t = audioCtx.currentTime + .5;
        notes.forEach(([f, d]) => {
            const o = audioCtx.createOscillator(), v = audioCtx.createGain();
            o.type = 'triangle'; o.frequency.value = f;
            v.gain.setValueAtTime(.16, t);
            v.gain.exponentialRampToValueAtTime(.001, t + d);
            o.connect(v); v.connect(audioCtx.destination);
            o.start(t); o.stop(t + d);
            t += d;
        });
        playingUntil = t;
    }
    const oldBlast = launchMassiveExplosion;
    launchMassiveExplosion = () => {
        oldBlast();
        melody();
        if (!calm) for (let i = 0; i < 8; i++) setTimeout(launch, i * 350);
    };

    /* 5. Wavy name + shareable link (?name=Rahim&age=22) */
    const oldStart = startParty;
    startParty = (name, age) => {
        oldStart(name, age);
        displayName.textContent = '';
        Array.from(name).forEach((ch, i) => {
            // non-Latin names (e.g. Bangla) stay whole so letters don't break
            if (!/^[\x20-\x7E]+$/.test(name)) { if (i === 0) displayName.textContent = name; return; }
            const s = document.createElement('span');
            s.textContent = ch;
            s.style.animationDelay = i * .09 + 's';
            displayName.appendChild(s);
        });
        history.replaceState(null, '', '?' + new URLSearchParams({ name, age }));
        tools.classList.add('visible');
    };
    editBtn.addEventListener('click', () => { tools.classList.remove('visible'); });


    const q = new URLSearchParams(location.search);
    if (q.get('name')) nameInput.value = q.get('name').slice(0, 24);
    if (/^\d{1,3}$/.test(q.get('age'))) ageInput.value = q.get('age');
})();


(() => {
    /* ---- EDIT YOUR TEXT HERE ---- */
    const balloonWishes = ['Happy Birthday!', 'Stay happy!', 'Stay blessed!', 'Keep smiling!', 'Dream big!', 'Lots of love!'];
    const wishLetter = name => `Dear ${name},\nHappy Birthday! May your days be full of joy, good health and big smiles. Stay happy always. 💛`;
    const TAPS = 5, GIFT_WAIT = 6000;

    const kitten = `<svg viewBox="0 0 120 135"><g stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <g class="tail"><path fill="none" stroke-width="15" d="M82 112 Q112 114 104 80"/><path fill="none" stroke="#ffc078" stroke-width="10" d="M82 112 Q112 114 104 80"/></g>
        <ellipse fill="#ffc078" cx="60" cy="101" rx="29" ry="27"/><ellipse fill="#fff4e0" stroke="none" cx="60" cy="106" rx="17" ry="18"/>
        <ellipse fill="#fff4e0" cx="44" cy="125" rx="13" ry="8"/><ellipse fill="#fff4e0" cx="76" cy="125" rx="13" ry="8"/>
        <path fill="#ffc078" d="M18 40 Q15 2 28 6 L48 18 Q60 15 72 18 L92 6 Q105 2 102 40 Q112 84 60 86 Q8 84 18 40Z"/>
        <path fill="#ff9fb2" stroke="none" d="M24 30 L27 13 L42 21Z M96 30 L93 13 L78 21Z"/>
        <path fill="none" stroke="#e8923c" stroke-width="4" d="M52 23 l2 9 M60 21 v12 M68 23 l-2 9"/>
        <ellipse fill="#fff4e0" stroke="none" cx="60" cy="68" rx="22" ry="14"/>
        <g class="eyes" stroke="none"><ellipse fill="#3b2220" cx="40" cy="53" rx="9" ry="11"/><ellipse fill="#3b2220" cx="80" cy="53" rx="9" ry="11"/>
        <circle fill="#fff" cx="43" cy="48" r="4"/><circle fill="#fff" cx="83" cy="48" r="4"/><circle fill="#fff" cx="37" cy="58" r="2"/><circle fill="#fff" cx="77" cy="58" r="2"/></g>
        <g fill="#ff8fab" stroke="none" opacity=".7"><ellipse cx="28" cy="68" rx="8" ry="5"/><ellipse cx="92" cy="68" rx="8" ry="5"/></g>
        <path fill="#ff6f91" stroke-width="2" d="M55 63 h10 l-5 5z"/><path fill="none" stroke-width="2" d="M60 68 q-4 8 -10 2 M60 68 q4 8 10 2"/>
        <path fill="#ff4d8d" d="M60 87 L42 80 v15Z M60 87 L78 80 v15Z"/><circle fill="#ffe066" cx="60" cy="87" r="5"/></g></svg>`;

    const giftBox = `<svg viewBox="0 0 100 100"><g stroke="#231829" stroke-width="3.5" stroke-linejoin="round">
        <rect fill="#ff5d8f" x="14" y="46" width="72" height="49" rx="6"/><rect fill="#ffe066" x="42" y="46" width="16" height="49"/>
        <rect fill="#ff85ab" x="8" y="30" width="84" height="20" rx="6"/><rect fill="#ffe066" x="42" y="30" width="16" height="20"/>
        <path fill="#ffe066" d="M50 30 C30 2 10 8 18 22 C24 32 40 30 50 30 C60 30 76 32 82 22 C90 8 70 2 50 30Z"/>
        <circle fill="#ffb703" cx="50" cy="28" r="7"/></g>
        <g fill="#fff"><circle cx="27" cy="62" r="4"/><circle cx="72" cy="70" r="4"/><circle cx="28" cy="83" r="3"/><circle cx="74" cy="55" r="3"/></g></svg>`;

    let timer, gift, letter, cat, fall, raf, done = false;
    const add = (cls, html = '') => {
        const el = document.createElement('div');
        el.className = cls; el.innerHTML = html;
        document.body.appendChild(el);
        return el;
    };

    /* 1. Random balloons show a wish (about half of them) */
    balloonContainer.addEventListener('click', e => {
        if (!e.target.classList.contains('balloon') || Math.random() > .5) return;
        const r = e.target.getBoundingClientRect();
        const t = add('pop-text');
        t.textContent = balloonWishes[Math.floor(Math.random() * balloonWishes.length)];
        t.style.left = Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)) + 'px';
        t.style.top = r.top + 'px';
        setTimeout(() => t.remove(), 1800);
    }, true);

    /* 2. Gift box falls after the candles; missed = comes again */
    function schedule() {
        if (done || gift || timer) return;
        timer = setTimeout(() => { timer = null; drop(); }, GIFT_WAIT);
    }
    function drop() {
        const box = gift = add('gift', giftBox + '<small>Catch me!</small>');
        box.style.left = 20 + Math.random() * Math.max(0, innerWidth - 130) + 'px';
        let taps = 0;
        fall = box.animate([{ transform: 'translateY(-110px) rotate(-12deg)' },
            { transform: `translateY(${innerHeight + 20}px) rotate(12deg)` }], { duration: 4500, fill: 'forwards' });
        fall.onfinish = () => { box.remove(); gift = null; schedule(); };
        box.onpointerdown = () => {
            if (taps === 0) {   // caught
                fall.onfinish = null; fall.cancel();
                box.style.left = (innerWidth - 90) / 2 + 'px';
                box.style.top = innerHeight * .12 + 'px';
            }
            taps++;
            playPopSound();
            if (taps <= TAPS) {
                box.querySelector('small').textContent = `Tap ${TAPS - taps + 1} more to open`;
                box.animate([{ transform: 'rotate(-18deg) scale(1.2)' }, { transform: 'rotate(18deg) scale(1.2)' },
                    { transform: 'none' }], 300);
            } else open();
        };
    }

    /* 3. Open: confetti, kitten and old paper letter */
    function open() {
        done = true;
        createPopBurst(innerWidth / 2, innerHeight * .2, '#ffe600');
        playPartyChime();
        gift.remove(); gift = null;
        letter = add('letter', kitten + '<div class="paper"><p></p><button>Close</button></div>');
        const p = letter.querySelector('p');
        p.style.whiteSpace = 'pre-line';
        p.textContent = wishLetter(displayName.textContent);
        letter.querySelector('button').onclick = () => { letter.remove(); letter = null; flyCat(); };
    }

    /* 4. Kitten flies around the screen */
    function flyCat() {
        cat = add('flycat', kitten);
        let x = innerWidth / 2, y = innerHeight / 3, vx = 2.6, vy = 1.9;
        (function move(t = 0) {
            x += vx; y += vy;
            if (x < 0 || x > innerWidth - 90) { vx *= -1; x = Math.max(0, Math.min(x, innerWidth - 90)); }
            if (y < 0 || y > innerHeight - 102) { vy *= -1; y = Math.max(0, Math.min(y, innerHeight - 102)); }
            cat.style.transform = `translate(${x}px, ${y + Math.sin(t / 200) * 8}px) scaleX(${vx > 0 ? 1 : -1}) rotate(${Math.sin(t / 300) * 12}deg)`;
            raf = requestAnimationFrame(move);
        })();
    }

    function reset() {
        clearTimeout(timer); cancelAnimationFrame(raf);
        if (fall) { fall.onfinish = null; fall.cancel(); }
        [gift, letter, cat].forEach(el => el && el.remove());
        timer = gift = letter = cat = null; done = false;
    }
    editBtn.addEventListener('click', reset);
    const blast = launchMassiveExplosion;
    launchMassiveExplosion = () => { blast(); schedule(); };

    /* 5. Share = copy the link, then a kind message */
    const share = document.getElementById('shareBtn');
    share.onclick = async () => {
        try {
            await navigator.clipboard.writeText(location.href);
            share.textContent = '✅ Link copied! Spread the joy 🎉';
        } catch (e) {
            share.textContent = '💛 Copy the link from the address bar';
        }
        setTimeout(() => share.textContent = '🔗 Share link', 2500);
    };
})();
