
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
            if (now - lastSparkleTime > 40) {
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
            if (papers.length > (innerWidth < 700 ? 250 : 450)) return;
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
            el.dataset.s = scale;
            el.style.transform = `translate3d(${startX}vw, 110vh, 0) scale(${scale})`;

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

                b.el.style.transform = `translate3d(${b.baseX + offsetX}px, ${b.y}px, 0) scale(${b.el.dataset.s})`;
                
                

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
        stars = Array.from({ length: innerWidth < 700 ? 40 : 70 }, () => ({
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

    /* species hands: paw, bunny, monkey, hoof, wing. Drawn pointing right from the shoulder */
    const handShape = (type, c, tip) => {
        const line = 'stroke="#4a2c2a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
        const p = (d, f) => `<path d="${d}" fill="${f}" ${line}/>`;
        const o = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${line}/>`;
        if (type === 'wing') return p('M-2 -8Q20 -20 35 -7Q29 -5 32 1Q25 1 27 7Q19 7 19 11Q8 15 -2 7Z', c) + p('M8 -3Q17 -6 24 -3M8 4Q13 3 18 4', 'none');
        if (type === 'bunny') return o(17, 1, 12, c) + p('M28 -3l-5 1M29 4h-5', 'none');
        if (type === 'monkey') return `<path d="M0 0Q14 11 29 1" fill="none" stroke="#4a2c2a" stroke-width="13" stroke-linecap="round"/>
            <path d="M0 0Q14 11 29 1" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`
            + o(31, -8, 4, tip) + o(35, 1, 9, tip) + p('M44 -2h-7M43 4h-6', 'none');
        const arm = p('M0 -7C10 -7 14 -11 23 -10C36 -9 36 11 23 11C14 12 10 8 0 8Z', c);
        if (type === 'hoof') return arm + p('M24 -10C36 -9 36 11 24 11Z', tip);
        return arm + `<ellipse cx="25" cy="1" rx="6" ry="7" fill="${tip}"/>` + p('M32 -3l-5 1M32 5l-5-1', 'none');
    };
    const arms = (c, type = 'paw', tip = c) =>
        `<g transform="translate(36 93) scale(-1 1) rotate(48)"><g class="swing">${handShape(type, c, tip)}</g></g>
         <g transform="translate(84 93) rotate(-22)"><g class="wave">${handShape(type, c, tip)}</g></g>`;

const kitten = `<svg viewBox="-12 0 144 135"><g stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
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
        <path fill="#ff4d8d" d="M60 87 L42 80 v15Z M60 87 L78 80 v15Z"/><circle fill="#ffe066" cx="60" cy="87" r="5"/>${arms('#ffc078', 'paw', '#fff4e0')}</g></svg>`;

    const giftBox = `<svg viewBox="0 0 100 100"><g stroke="#231829" stroke-width="3.5" stroke-linejoin="round">
        <rect fill="#ff5d8f" x="14" y="46" width="72" height="49" rx="6"/><rect fill="#ffe066" x="42" y="46" width="16" height="49"/>
        <rect fill="#ff85ab" x="8" y="30" width="84" height="20" rx="6"/><rect fill="#ffe066" x="42" y="30" width="16" height="20"/>
        <path fill="#ffe066" d="M50 30 C30 2 10 8 18 22 C24 32 40 30 50 30 C60 30 76 32 82 22 C90 8 70 2 50 30Z"/>
        <circle fill="#ffb703" cx="50" cy="28" r="7"/></g>
        <g fill="#fff"><circle cx="27" cy="62" r="4"/><circle cx="72" cy="70" r="4"/><circle cx="28" cy="83" r="3"/><circle cx="74" cy="55" r="3"/></g></svg>`;


    /* ---- RANDOM PETS (hand-drawn SVG) ---- */
    const L = '#4a2c2a';
    const el = (cx, cy, rx, ry, f, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
    const pa = (d, f, extra = '') => `<path d="${d}" fill="${f}" ${extra}/>`;
    const pair = (cx, cy, rx, ry, f, extra) => el(cx, cy, rx, ry, f, extra) + el(120 - cx, cy, rx, ry, f, extra);
    const flat = 'stroke="none"';
    const nose = pa('M55 63h10l-5 5z', '#ff6f91') + pa('M60 68q-4 8-10 2M60 68q4 8 10 2', 'none');
    const beak = pa('M51 62h18l-9 12z', '#ff9f1c');

    function draw({ fur, belly = '#fff4e0', limb = fur, tail = '', ears = '', head, marks = '', mouth = nose, top = '', arm = limb, hand = 'paw', tip = arm }) {
        return `<svg viewBox="-12 -14 144 149"><g stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
            <g class="tail">${tail}</g>${ears}
            ${el(60, 101, 29, 27, fur)}${el(60, 106, 17, 18, belly, flat)}${pair(44, 125, 13, 8, limb)}
            ${head || el(60, 52, 43, 36, fur)}${marks}
            <g class="eyes" stroke="none">${pair(41, 53, 8, 10, '#3b2220')}${el(44, 49, 3.5, 3.5, '#fff')}${el(82, 49, 3.5, 3.5, '#fff')}</g>
            ${pair(29, 68, 7, 4.5, '#ff8fab', 'stroke="none" opacity=".7"')}${mouth}${top}${arms(arm, hand, tip)}</g></svg>`;
    }
    const bushy = (c, tip) => pa('M82 115Q118 122 112 78Q90 82 82 115Z', c) + pa('M112 78Q102 80 99 90Q108 96 114 93Z', tip);
    const curl = c => pa('M84 112Q112 112 104 82', 'none', 'stroke-width="12"') + pa('M84 112Q112 112 104 82', 'none', `style="stroke:${c};stroke-width:7"`);
    const pointy = (c, in_) => pa('M20 42L22 4L52 22ZM100 42L98 4L68 22Z', c) + pa('M27 28L27 13L42 22ZM93 28L93 13L78 22Z', in_, flat);

    const pets = [
        { name: 'Baby Cat', svg: kitten },
        { name: 'Baby Dog', svg: draw({ tip: '#fff4e0', fur: '#e0a875', tail: curl('#e0a875'), top: pa('M28 24Q4 18 8 62Q24 70 30 40ZM92 24Q116 18 112 62Q96 70 90 40Z', '#9c6644'), marks: el(60, 68, 22, 15, '#fff4e0', flat) }) },
        { name: 'Baby Monkey', svg: draw({ hand: 'monkey', tip: '#f6d3a8', fur: '#a0673f', belly: '#f6d3a8', tail: curl('#a0673f'), ears: pair(17, 52, 15, 15, '#a0673f') + pair(16, 52, 8, 8, '#f6d3a8', flat),
            marks: pair(43, 52, 17, 18, '#f6d3a8', flat) + el(60, 68, 25, 16, '#f6d3a8', flat) }) },
        { name: 'White Rabbit', svg: draw({ hand: 'bunny', fur: '#fff', belly: '#ffe4ec', tail: el(91, 112, 11, 11, '#fff'), ears: pair(43, 16, 11, 27, '#fff') + pair(43, 17, 5, 19, '#ff9fb2', flat) }) },
        { name: 'Panda', lucky: true, svg: draw({ fur: '#fff', belly: '#fff', limb: '#2f2a33', ears: pair(27, 22, 15, 15, '#2f2a33'),
            marks: pair(40, 53, 14, 16, '#2f2a33', flat) + pair(41, 53, 10, 12, '#fff', flat) }) },
        { name: 'Baby Sheep', svg: draw({ hand: 'hoof', arm: '#fff', tip: '#6d5a57', fur: '#fff', limb: '#6d5a57', ears: pair(12, 56, 15, 8, '#f2c9a5'),
            head: [[30,34],[46,22],[64,19],[82,25],[94,40],[97,58],[86,74],[68,80],[48,80],[31,73],[23,56]].map(([x, y]) => el(x, y, 15, 15, '#fff')).join('') + el(60, 55, 35, 29, '#f8dcc0', flat) }) },
        { name: 'Baby Tiger', svg: draw({ tip: '#fff4e0', fur: '#ff9f43', tail: curl('#ff9f43'), ears: pair(27, 22, 15, 15, '#ff9f43') + pair(27, 22, 7, 7, '#ffd9b0', flat),
            marks: el(60, 68, 22, 14, '#fff4e0', flat) + pa('M60 17v15M46 20l4 11M74 20l-4 11M19 48l13 4M19 59l12 0M101 48l-13 4M101 59l-12 0', 'none', 'stroke-width="5"') }) },
        { name: 'Unicorn', lucky: true, svg: draw({ hand: 'hoof', arm: '#fff', tip: '#c9a7ff', fur: '#fff', belly: '#f3e8ff', limb: '#c9a7ff', tail: bushy('#ff8fcf', '#8ee3f5'), ears: pointy('#fff', '#ff9fb2'),
            marks: el(60, 70, 24, 14, '#ffd6e8', flat), mouth: pair(52, 68, 2, 3, L) + pa('M52 77q8 6 16 0', 'none'),
            top: pa('M52 22L60-1L68 22Z', '#ffd166') + pa('M38 26Q48 10 62 22Q52 26 50 38Q46 28 38 26Z', '#c9a7ff') }) },
        { name: 'Baby Owl', svg: draw({ hand: 'wing', fur: '#9b7653', limb: '#ff9f1c', arm: '#7a5a3c', ears: pointy('#9b7653', '#7a5a3c'), tail: '', marks: pair(41, 53, 18, 18, '#fff4e0'),
            mouth: beak }) },
        { name: 'Baby Chick', svg: draw({ hand: 'wing', fur: '#ffe066', belly: '#fff0a3', limb: '#ff9f1c', arm: '#ffd43b', mouth: beak,
            top: pa('M60 17Q48 2 58 3Q62 8 60 17Q66 1 73 7Q70 14 60 17Z', '#ffe066') }) },
        { name: 'Baby Fox', svg: draw({ arm: '#f9732f', tip: '#5a3324', fur: '#f9732f', limb: '#5a3324', tail: bushy('#f9732f', '#fff'), ears: pointy('#f9732f', '#5a3324'),
            marks: pa('M18 58Q38 58 60 70Q82 58 102 58Q94 88 60 87Q26 88 18 58Z', '#fff', flat) }) }
    ];
    /* Lucky pets are rare: 5% each */
    function pickPet() {
        const r = Math.random(), lucky = pets.filter(p => p.lucky), normal = pets.filter(p => !p.lucky);
        return r < .1 ? lucky[r < .05 ? 0 : 1] : normal[Math.floor(Math.random() * normal.length)];
    }

    let friend, timer, gift, letter, cat, fall, raf, done = false;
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
        friend = pickPet();
        const badge = `<b class="badge${friend.lucky ? ' lucky' : ''}">${friend.lucky ? '★ Legendary Lucky ' : 'You got a '}${friend.name}!</b>`;
        letter = add('letter', badge + friend.svg + '<div class="paper"><p></p><button>Close</button></div>');
        const p = letter.querySelector('p');
        p.style.whiteSpace = 'pre-line';
        p.textContent = wishLetter(displayName.textContent);
        letter.querySelector('button').onclick = () => { letter.remove(); letter = null; flyCat(); };
    }

    /* 4. Kitten flies around the screen */
    function flyCat() {
        cat = add('flycat', friend.svg);
        const me = cat;
        me.onpointerdown = () => {   // tap the pet: jump, spin and hearts
            me.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-35px) rotate(180deg) scale(1.3)' },
                { transform: 'rotate(360deg)' }], 700);
            const b = me.getBoundingClientRect();
            for (let i = 0; i < 6; i++) {
                const h = add('pop-text', '♥');
                h.style.color = '#ff5d8f';
                h.style.left = b.left + Math.random() * b.width + 'px';
                h.style.top = b.top + Math.random() * 40 + 'px';
                setTimeout(() => h.remove(), 1800);
            }
            playPopSound();
        };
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
