const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;

// ----------------------------------------------------
// CURTAIN LOADER INITIALIZER
// ----------------------------------------------------
window.addEventListener('load', () => {
    setTimeout(() => {
        const curtain = document.getElementById('curtain');
        if (curtain) {
            curtain.classList.add('gone');
        }
    }, 1500);
});

// ----------------------------------------------------
// THREE.JS GLOWING WIREFRAME & PARTICLE ICOSPHERE
// ----------------------------------------------------
(function () {
    if (typeof THREE === 'undefined') return;
    
    const canvas = document.getElementById('webgl');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, .1, 100);
    cam.position.z = 4.2;

    // Core Wireframe Icosahedron Mesh
    const geo = new THREE.IcosahedronGeometry(1.5, 4);
    const basePos = geo.attributes.position.array.slice(0);
    const mat = new THREE.MeshBasicMaterial({ color: 0x46f3da, wireframe: true, transparent: true, opacity: .32 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    // Particle Shell Points
    const pGeo = new THREE.BufferGeometry();
    const COUNT = 900;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
        const r = 2.1 + Math.random() * 1.1;
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
        pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
        pos[i * 3 + 2] = r * Math.cos(ph);
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x9a8bff, size: .022, transparent: true, opacity: .8 });
    const pts = new THREE.Points(pGeo, pMat);
    scene.add(pts);

    // Inner Glow Sphere Mesh
    const glowGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x9a8bff, transparent: true, opacity: .04 });
    const glowMesh = new THREE.Mesh(glowGeo, glowMat);
    scene.add(glowMesh);

    let mx = 0, my = 0, tx = 0, ty = 0;

    window.addEventListener('mousemove', e => {
        tx = (e.clientX / window.innerWidth - .5);
        ty = (e.clientY / window.innerHeight - .5);
    });

    window.addEventListener('resize', () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        cam.aspect = window.innerWidth / window.innerHeight;
        cam.updateProjectionMatrix();
    });

    const arr = geo.attributes.position;
    let t = 0;

    function animate() {
        t += .008;
        mx += (tx - mx) * .05;
        my += (ty - my) * .05;
        
        // Vertex distortion - breathing noise distortion
        for (let i = 0; i < arr.count; i++) {
            const ix = i * 3;
            const bx = basePos[ix];
            const by = basePos[ix + 1];
            const bz = basePos[ix + 2];
            const n = Math.sin(bx * 2.5 + t * 1.6) * Math.cos(by * 2.5 + t * 1.3) * Math.sin(bz * 2.5 + t);
            const d = 1 + n * 0.14;
            arr.array[ix] = bx * d;
            arr.array[ix + 1] = by * d;
            arr.array[ix + 2] = bz * d;
        }
        arr.needsUpdate = true;
        
        mesh.rotation.y += .0015;
        mesh.rotation.x = my * .6;
        mesh.rotation.y += mx * .01;
        pts.rotation.y -= .0008;
        pts.rotation.x = my * .4;
        
        scene.rotation.y = mx * .25;
        scene.rotation.x = my * .18;
        
        renderer.render(scene, cam);
        requestAnimationFrame(animate);
    }

    if (!reduce) {
        animate();
    } else {
        renderer.render(scene, cam);
    }
})();

// ----------------------------------------------------
// CUSTOM STICKY & MAGNETIC CURSOR CONSTRAINTS
// ----------------------------------------------------
(function () {
    if (!fine || reduce) return;

    const cur = document.getElementById('cur');
    const dot = document.getElementById('curdot');
    if (!cur || !dot) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let cx = mx;
    let cy = my;

    window.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate(${mx}px, ${my}px)`;
    });

    (function loop() {
        cx += (mx - cx) * .18;
        cy += (my - cy) * .18;
        cur.style.transform = `translate(${cx}px, ${cy}px)`;
        requestAnimationFrame(loop);
    })();

    // Cursor Expansion Hover listeners
    document.querySelectorAll('a, button, [data-h], [data-mag], .card').forEach(el => {
        el.addEventListener('mouseenter', () => cur.classList.add('big'));
        el.addEventListener('mouseleave', () => cur.classList.remove('big'));
    });

    // Magnetic Button effects
    document.querySelectorAll('[data-mag]').forEach(b => {
        b.addEventListener('mousemove', e => {
            const r = b.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            b.style.transform = `translate(${dx * .25}px, ${dy * .35}px)`;
        });
        b.addEventListener('mouseleave', () => {
            b.style.transform = '';
        });
    });

    // Radial Sheen Hover overlays on cards
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });
})();

// ----------------------------------------------------
// TELEMETRY BOOT TYPEWRITER SIMULATION
// ----------------------------------------------------
(function () {
    const el = document.getElementById('boot');
    if (!el) return;

    const lines = [
        '> initializing aditya.iyer',
        '> loading production_ml_systems...',
        '> 3+ yrs · Data Scientist · status: OPEN_TO_WORK'
    ];
    let li = 0;
    let ci = 0;

    function type() {
        if (li >= lines.length) {
            el.innerHTML = lines.join('<br>') + '<span class="cursorblink"></span>';
            return;
        }
        
        el.innerHTML = lines.slice(0, li).join('<br>') + (li > 0 ? '<br>' : '') + lines[li].slice(0, ci) + '<span class="cursorblink"></span>';
        ci++;
        
        if (ci > lines[li].length) {
            li++;
            ci = 0;
            setTimeout(type, 170);
        } else {
            setTimeout(type, 20);
        }
    }
    
    setTimeout(type, 1400);
})();

// ----------------------------------------------------
// METRICS SCROLL COUNT-UP ANIMATION
// ----------------------------------------------------
(function () {
    function run(el) {
        const target = +el.dataset.target;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const dur = 1300;
        const t0 = performance.now();

        function tick(now) {
            const p = Math.min((now - t0) / dur, 1);
            const ease = 1 - Math.pow(1 - p, 3); // easeOutCubic
            el.innerHTML = prefix + Math.round(target * ease) + suffix;
            if (p < 1) {
                requestAnimationFrame(tick);
            }
        }
        requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                run(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: .5 });

    document.querySelectorAll('.metric .n').forEach(el => observer.observe(el));
})();

// ----------------------------------------------------
// STAGGERED SCROLL REVEALS
// ----------------------------------------------------
(function () {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => entry.target.classList.add('in'), i * 80);
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: .12 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
})();
