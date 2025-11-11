let scene, camera, renderer;
let sun, earth, moon;
let planets = {}; // Store all planets
let orbitalRings = []; // Store orbital path rings
let controls;
let animationPhase = 0; // 0: solar system view, 1: flying through planets, 2: zooming to earth, 3: rotating to africa, 4: showing button
let targetCameraPosition = { x: 0, y: 0, z: 0 };
let targetCameraLookAt = { x: 0, y: 0, z: 0 };
let earthRotation = 0;
let mouseX = 0;
let mouseY = 0;
let isHoveringEarth = false;
let raycaster = null;
let mouse = new THREE.Vector2();
let planetFlyThroughIndex = 0;
let phase1StartTime = 0;

// Africa coordinates (approximate center)
const AFRICA_LAT = 8; // degrees
const AFRICA_LON = 20; // degrees

function init() {
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Camera setup
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 5, 60); // Start further back to see solar system

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Add stars
    addStars();

    // Create sun
    const sunGeometry = new THREE.SphereGeometry(3, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 1
    });
    sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // Add sun glow
    const sunGlow = new THREE.PointLight(0xffff00, 2, 100);
    sun.add(sunGlow);

    // Create all planets and orbital paths
    createSolarSystem();

    // Initialize raycaster for mouse interaction
    raycaster = new THREE.Raycaster();

    // Add ambient light - increase for better texture visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    // Add directional light (sunlight) - point it at Earth
    const directionalLight = new THREE.DirectionalLight(0xffffff, 2.0);
    directionalLight.position.set(10, 5, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Ensure button and title start hidden
    const button = document.getElementById('buy-ticket-button');
    if (button) {
        button.classList.add('hidden');
    }
    const title = document.getElementById('title');
    if (title) {
        title.classList.add('hidden');
    }

    // Start animation sequence
    setTimeout(() => {
        document.getElementById('loading').classList.add('hidden');
        startAnimationSequence();
    }, 1000);

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Add mouse move event for Earth rotation control
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    animate();
}

let isDragging = false;
let lastMouseX = 0;

function onMouseMove(event) {
    // Update mouse coordinates for raycaster
    mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    
    mouse.x = mouseX;
    mouse.y = mouseY;
    
    // If dragging, rotate Earth
    if (isDragging && earth && animationPhase >= 3) {
        const deltaX = event.clientX - lastMouseX;
        earth.rotation.y += deltaX * 0.01;
        lastMouseX = event.clientX;
    }
}

function onMouseDown(event) {
    // Check hover again on mousedown to be sure
    if (animationPhase >= 3 && raycaster && earth) {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth, false);
        if (intersects.length > 0) {
            isDragging = true;
            lastMouseX = event.clientX;
            event.preventDefault();
        }
    }
}

function onMouseUp(event) {
    isDragging = false;
}

function createEarthTexture() {
    // Create a better Earth-like texture programmatically with more detail
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Base color (ocean blue) - use solid color for better contrast
    ctx.fillStyle = '#0ea5e9'; // Lighter blue ocean for better visibility
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add continents with more realistic shapes and colors - use much brighter/more contrasting colors
    ctx.fillStyle = '#22c55e'; // Very bright green for land - maximum contrast
    ctx.strokeStyle = '#15803d'; // Darker green outline for definition
    ctx.lineWidth = 3;
    
    // Africa - more detailed and recognizable shape
    ctx.beginPath();
    // Main body (wider at top, narrower at bottom)
    ctx.moveTo(750, 300);
    ctx.bezierCurveTo(750, 300, 850, 350, 900, 450);
    ctx.bezierCurveTo(900, 450, 920, 550, 900, 650);
    ctx.bezierCurveTo(900, 650, 850, 700, 750, 700);
    ctx.bezierCurveTo(750, 700, 700, 650, 700, 550);
    ctx.bezierCurveTo(700, 550, 720, 450, 750, 350);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Horn of Africa
    ctx.beginPath();
    ctx.ellipse(920, 380, 50, 100, 0.4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    
    // Madagascar
    ctx.beginPath();
    ctx.ellipse(980, 550, 30, 80, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // North America
    ctx.beginPath();
    ctx.ellipse(350, 300, 180, 140, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    
    // Central America
    ctx.beginPath();
    ctx.ellipse(480, 480, 50, 100, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // South America
    ctx.beginPath();
    ctx.ellipse(480, 680, 120, 180, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Asia
    ctx.beginPath();
    ctx.ellipse(1250, 350, 200, 180, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    
    // India
    ctx.beginPath();
    ctx.ellipse(1100, 520, 80, 120, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Europe
    ctx.beginPath();
    ctx.ellipse(1000, 250, 100, 120, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    // Australia
    ctx.beginPath();
    ctx.ellipse(1350, 720, 100, 80, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.flipY = false; // Important: don't flip the texture
    texture.needsUpdate = true;
    return texture;
}

function addStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 });

    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
}

function createSolarSystem() {
    // Planet data: name, distance from sun, size, color, speed
    const planetData = [
        { name: 'mercury', distance: 5, size: 0.4, color: 0x8c7853, speed: 0.01 },
        { name: 'venus', distance: 7, size: 0.6, color: 0xffc649, speed: 0.008 },
        { name: 'earth', distance: 10, size: 0.7, color: 0x6b93d6, speed: 0.006 },
        { name: 'mars', distance: 13, size: 0.5, color: 0xc1440e, speed: 0.005 },
        { name: 'jupiter', distance: 18, size: 1.5, color: 0xd8ca9d, speed: 0.003 },
        { name: 'saturn', distance: 23, size: 1.2, color: 0xfad5a5, speed: 0.002 },
        { name: 'uranus', distance: 28, size: 0.9, color: 0x4fd0e7, speed: 0.0015 },
        { name: 'neptune', distance: 33, size: 0.85, color: 0x4b70dd, speed: 0.001 }
    ];

    planetData.forEach((data, index) => {
        // Create orbital ring
        const ringGeometry = new THREE.RingGeometry(data.distance - 0.1, data.distance + 0.1, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0x444444,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.3
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = -Math.PI / 2;
        scene.add(ring);
        orbitalRings.push(ring);

        // Create planet
        const planetGeometry = new THREE.SphereGeometry(data.size, 32, 32);
        let planetMaterial;
        
        if (data.name === 'earth') {
            // Special handling for Earth with texture
            const earthTexture = createEarthTexture();
            planetMaterial = new THREE.MeshLambertMaterial({ 
                map: earthTexture,
                transparent: false,
                side: THREE.FrontSide
            });
        } else {
            planetMaterial = new THREE.MeshPhongMaterial({ 
                color: data.color,
                shininess: 0.3
            });
        }
        
        const planet = new THREE.Mesh(planetGeometry, planetMaterial);
        planet.userData = {
            distance: data.distance,
            speed: data.speed,
            angle: index * 0.5 // Stagger planets
        };
        planets[data.name] = planet;
        scene.add(planet);

        // Special handling for Earth
        if (data.name === 'earth') {
            earth = planet;
            
            // Add Earth atmosphere
            const atmosphereGeometry = new THREE.SphereGeometry(data.size * 1.05, 64, 64);
            const atmosphereMaterial = new THREE.MeshPhongMaterial({
                color: 0x87ceeb,
                transparent: true,
                opacity: 0.1,
                side: THREE.BackSide
            });
            const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
            earth.add(atmosphere);

            // Create Moon
            const moonGeometry = new THREE.SphereGeometry(0.2, 32, 32);
            const moonMaterial = new THREE.MeshPhongMaterial({ color: 0x888888 });
            moon = new THREE.Mesh(moonGeometry, moonMaterial);
            moon.userData = {
                distance: 1.5,
                speed: 0.02,
                angle: 0
            };
            scene.add(moon);
        }

        // Special handling for Saturn - add rings
        if (data.name === 'saturn') {
            const saturnRingGeometry = new THREE.RingGeometry(data.size * 1.2, data.size * 1.8, 64);
            const saturnRingMaterial = new THREE.MeshBasicMaterial({
                color: 0xc9a961,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.6
            });
            const saturnRing = new THREE.Mesh(saturnRingGeometry, saturnRingMaterial);
            saturnRing.rotation.x = Math.PI / 2;
            planet.add(saturnRing);
        }
    });

}

function startAnimationSequence() {
    animationPhase = 1; // Start flying through planets
    planetFlyThroughIndex = 0;
    phase1StartTime = Date.now();
    
    // Fallback: After 5 seconds total, show button and title regardless
    setTimeout(() => {
        if (animationPhase < 4) {
            animationPhase = 4; // Skip to final phase
            showTitle();
            showBuyButton();
        }
    }, 5000);
}

function showBuyButton() {
    const button = document.getElementById('buy-ticket-button');
    if (!button) {
        return;
    }
    
    // Remove the hidden class
    button.classList.remove('hidden');
    
    // Force set all styles with !important
    button.style.setProperty('opacity', '1', 'important');
    button.style.setProperty('pointer-events', 'auto', 'important');
    button.style.setProperty('visibility', 'visible', 'important');
    button.style.setProperty('display', 'block', 'important');
}

function showTitle() {
    const title = document.getElementById('title');
    if (!title) {
        return;
    }
    
    // Remove the hidden class
    title.classList.remove('hidden');
    
    // Force set all styles with !important
    title.style.setProperty('opacity', '1', 'important');
    title.style.setProperty('pointer-events', 'auto', 'important');
    title.style.setProperty('visibility', 'visible', 'important');
    title.style.setProperty('display', 'block', 'important');
}

function latLonToVector3(lat, lon, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);

    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = (radius * Math.sin(phi) * Math.sin(theta));
    const y = (radius * Math.cos(phi));

    return new THREE.Vector3(x, y, z);
}

function animate() {
    requestAnimationFrame(animate);

    // Check for Earth hover (only in phase 3 or 4)
    if (animationPhase >= 3 && raycaster && earth) {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(earth, false);
        isHoveringEarth = intersects.length > 0;
        
        // Change cursor style
        if (isHoveringEarth) {
            document.body.style.cursor = isDragging ? 'grabbing' : 'grab';
        } else if (!isDragging) {
            document.body.style.cursor = 'default';
        }
    } else if (!isDragging) {
        document.body.style.cursor = 'default';
        isHoveringEarth = false;
    }

    // Update planet positions (orbit around sun)
    Object.keys(planets).forEach(planetName => {
        const planet = planets[planetName];
        if (planet && planet.userData) {
            planet.userData.angle += planet.userData.speed;
            const x = Math.cos(planet.userData.angle) * planet.userData.distance;
            const z = Math.sin(planet.userData.angle) * planet.userData.distance;
            planet.position.set(x, 0, z);
        }
    });

    // Rotate Earth slowly (only if not in animation phase 3 or 4, and not being dragged)
    if (earth && animationPhase <= 1 && !isDragging) {
        earth.rotation.y += 0.005;
        earthRotation = earth.rotation.y;
    }
    
    // If hovering and not dragging, slow auto-rotation
    if (earth && animationPhase >= 3 && isHoveringEarth && !isDragging) {
        earth.rotation.y += 0.002;
    }

    // Rotate Moon around Earth
    if (moon && earth && moon.userData) {
        moon.userData.angle += moon.userData.speed;
        const moonX = earth.position.x + Math.cos(moon.userData.angle) * moon.userData.distance;
        const moonZ = earth.position.z + Math.sin(moon.userData.angle) * moon.userData.distance;
        moon.position.set(moonX, earth.position.y, moonZ);
    }

    // Animation phases
    if (animationPhase === 1) {
        // Phase 1: Fly through 2 planets quickly (max 2 seconds)
        const elapsed = Date.now() - phase1StartTime;
        
        if (elapsed > 2000) {
            // After 2 seconds, go straight to Earth
            animationPhase = 2;
        } else if (planetFlyThroughIndex === 0 && planets.mercury) {
            // Fly by Mercury quickly
            const mercuryPos = planets.mercury.position;
            const offset = new THREE.Vector3(1.5, 1, 1.5);
            const targetPos = mercuryPos.clone().add(offset);
            camera.position.lerp(targetPos, 0.08);
            camera.lookAt(mercuryPos);
            if (elapsed > 1000) {
                planetFlyThroughIndex = 1;
            }
        } else if (planetFlyThroughIndex === 1 && planets.venus) {
            // Fly by Venus quickly
            const venusPos = planets.venus.position;
            const offset = new THREE.Vector3(-1, -0.5, 1);
            const targetPos = venusPos.clone().add(offset);
            camera.position.lerp(targetPos, 0.08);
            camera.lookAt(venusPos);
            if (elapsed > 1500) {
                planetFlyThroughIndex = 2;
            }
        } else if (planetFlyThroughIndex === 2 && earth) {
            // Approach Earth
            const earthPos = earth.position;
            const offset = new THREE.Vector3(0, 0, 8);
            const targetPos = earthPos.clone().add(offset);
            camera.position.lerp(targetPos, 0.08);
            camera.lookAt(earthPos);
            if (elapsed > 2000) {
                animationPhase = 2;
            }
        } else if (!planets.mercury || !planets.venus || !earth) {
            animationPhase = 2;
        }
    } else if (animationPhase === 2) {
        // Phase 2: Zoom to Earth (max 1.5 seconds)
        const earthPos = earth.position;
        const targetPos = new THREE.Vector3(earthPos.x, earthPos.y, earthPos.z + 5);
        camera.position.lerp(targetPos, 0.02);
        camera.lookAt(earthPos);

        const distance = camera.position.distanceTo(targetPos);
        if (distance < 1 || (Date.now() - phase1StartTime > 3500)) {
            animationPhase = 3;
        }
    } else if (animationPhase === 3) {
        // Phase 3: Rotate Earth to show Africa (max 1 second)
        const targetRotation = calculateRotationForAfrica();
        const rotationDiff = targetRotation - earth.rotation.y;
        
        if (Math.abs(rotationDiff) > 0.05) {
            earth.rotation.y += rotationDiff * 0.1; // Faster rotation
        } else {
            earth.rotation.y = targetRotation;
        }

        // Keep camera focused on Earth
        const earthPos = earth.position;
        camera.lookAt(earthPos);
        
        // After 1 second or rotation complete, show button
        if (Math.abs(rotationDiff) < 0.05 || (Date.now() - phase1StartTime > 4500)) {
            animationPhase = 4;
            showTitle();
            showBuyButton();
        }
    } else if (animationPhase === 4) {
        // Phase 4: STOP - Keep Earth still and button visible
        const targetRotation = calculateRotationForAfrica();
        earth.rotation.y = targetRotation; // Lock rotation
        
        // Keep camera focused and still
        const earthPos = earth.position;
        const targetPos = new THREE.Vector3(earthPos.x, earthPos.y, earthPos.z + 5);
        camera.position.lerp(targetPos, 0.1); // Snap to position
        camera.lookAt(earthPos);
    }

    renderer.render(scene, camera);
}

function calculateRotationForAfrica() {
    // Convert Africa coordinates to rotation
    // Africa is at approximately 20°E longitude
    // In the texture, Africa is centered around x=800 in a 2048px wide texture
    // That's about 800/2048 = 0.39 of the width
    // We need to rotate so Africa faces the camera
    // Since texture wraps, we calculate: (800/2048) * 2π - π (to center it)
    const africaTexturePosition = 800 / 2048;
    return (africaTexturePosition - 0.5) * Math.PI * 2;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function handleBuyTickets() {
    // Replace this with your actual ticket purchase logic
    alert('Redirecting to ticket purchase...');
    // window.location.href = 'https://your-ticket-platform.com';
}

// Initialize when page loads
init();

