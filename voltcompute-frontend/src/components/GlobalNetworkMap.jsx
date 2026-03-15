import React, { useEffect, useRef, useState } from 'react';

const GlobalNetworkMap = () => {
    const canvasRef = useRef(null);
    const [isHovering, setIsHovering] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let width = canvas.offsetWidth;
        let height = canvas.offsetHeight;

        // Handle High DPI
        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.scale(dpr, dpr);

        // --- Configuration ---
        const GLOBE_RADIUS = 180;
        const DOT_COUNT = 35000; // Ultra high density
        const DOT_SIZE = 0.8; // Smaller dots for finer detail
        const ROTATION_SPEED = 0.001;
        const PROJECTION_CENTER_Z = 400;
        const FIELD_OF_VIEW = 400;

        // Velo Colors - Premium Palette
        const COLOR_DOT_LAND = '#7F84F6'; // Core Velo Purple
        const COLOR_DOT_RIM = '#BFFF37';  // Rim Light Color (Volt Green)
        const COLOR_DOT_ACTIVE = '#FFFFFF';

        // --- State ---
        const dots = [];
        let rotation = 0;
        let animationFrameId;

        // 1. Initial "Wireframe" Sphere (Loading State)
        // We'll replace this once the map loads, but it looks cool in the meantime
        const generateSphere = (useMask = false, imgData = null, mapWidth = 0, mapHeight = 0) => {
            const newDots = [];

            // Fibonacci Sphere
            const phi = Math.PI * (3 - Math.sqrt(5));

            // Adjust count based on mode
            const count = useMask ? DOT_COUNT : 2000; // Less dots for loading state

            for (let i = 0; i < count; i++) {
                const y = 1 - (i / (count - 1)) * 2;
                const radius = Math.sqrt(1 - y * y);
                const theta = phi * i;

                const x = Math.cos(theta) * radius;
                const z = Math.sin(theta) * radius;

                let isLand = false;

                if (useMask && imgData) {
                    const lat = Math.asin(y) * (180 / Math.PI);
                    const lon = Math.atan2(z, x) * (180 / Math.PI);

                    // Equirectangular projection mapping
                    const mapX = Math.floor((lon + 180) / 360 * mapWidth);
                    const mapY = Math.floor((90 - lat) / 180 * mapHeight);

                    // Clamp
                    const clampX = Math.max(0, Math.min(mapWidth - 1, mapX));
                    const clampY = Math.max(0, Math.min(mapHeight - 1, mapY));

                    const index = (clampY * mapWidth + clampX) * 4;
                    // Check alpha or brightness. Map is usually black/white.
                    // Let's assume white land, transparent/black water.
                    const brightness = imgData[index];
                    isLand = brightness > 90;
                } else {
                    isLand = true; // Show all for wireframe
                }

                if (isLand) {
                    newDots.push({
                        x: x * GLOBE_RADIUS,
                        y: y * GLOBE_RADIUS,
                        z: z * GLOBE_RADIUS,
                        baseColor: COLOR_DOT_LAND,
                        size: DOT_SIZE,
                    });
                }
            }
            return newDots;
        };

        // Initialize Loading Sphere
        dots.push(...generateSphere(false));

        // 2. Texture Loading
        const mapImage = new Image();
        mapImage.crossOrigin = "Anonymous";
        // Improved map source (high contrast)
        mapImage.src = "https://raw.githubusercontent.com/shuding/cobe/main/website/public/map.png";

        mapImage.onload = () => {
            const tempCanvas = document.createElement('canvas');
            const tempCtx = tempCanvas.getContext('2d');
            tempCanvas.width = mapImage.width;
            tempCanvas.height = mapImage.height;
            tempCtx.drawImage(mapImage, 0, 0);
            const imgData = tempCtx.getImageData(0, 0, mapImage.width, mapImage.height).data;

            const maskedDots = generateSphere(true, imgData, mapImage.width, mapImage.height);
            dots.length = 0;
            dots.push(...maskedDots);
        };

        // 3. Active Nodes
        // 3. Active Nodes
        const activeRegions = [
            { lat: 40, lon: -74, label: "NYC" },
            { lat: 51, lon: 0, label: "LDN" },
            { lat: 35, lon: 139, label: "TKY" },
            { lat: 1, lon: 103, label: "SGP" },
            { lat: 37, lon: -122, label: "SFO" }, // San Francisco
            { lat: 52, lon: 13, label: "BER" },  // Berlin
            { lat: -33, lon: 151, label: "SYD" }, // Sydney
            { lat: 19, lon: 72, label: "BOM" },  // Mumbai
            { lat: -23, lon: -46, label: "GRU" }, // São Paulo
            { lat: -33, lon: 18, label: "CPT" },  // Cape Town
            { lat: 25, lon: 55, label: "DXB" },  // Dubai
            { lat: 31, lon: 121, label: "SHA" }   // Shanghai
        ];

        const nodes = activeRegions.map(region => {
            const phi = (90 - region.lat) * (Math.PI / 180);
            const theta = (region.lon + 180) * (Math.PI / 180);

            const x = -(GLOBE_RADIUS * Math.sin(phi) * Math.cos(theta));
            const z = (GLOBE_RADIUS * Math.sin(phi) * Math.sin(theta));
            const y = (GLOBE_RADIUS * Math.cos(phi));

            return { x, y, z, label: region.label, isNode: true };
        });

        // Loop 
        const render = () => {
            ctx.clearRect(0, 0, width, height);

            // Add slight "bloom" effect
            ctx.globalCompositeOperation = 'lighter';

            const cx = width / 2;
            const cy = height / 2;

            if (!isHovering) {
                rotation += ROTATION_SPEED;
            }

            const project = (p) => {
                const xRot = p.x * Math.cos(rotation) - p.z * Math.sin(rotation);
                const zRot = p.z * Math.cos(rotation) + p.x * Math.sin(rotation);
                const yRot = p.y;

                const scale = FIELD_OF_VIEW / (FIELD_OF_VIEW + zRot + PROJECTION_CENTER_Z * 0.1);
                const x2d = cx + xRot * scale;
                const y2d = cy + yRot * scale;

                return { x: x2d, y: y2d, z: zRot, scale, visible: zRot > -GLOBE_RADIUS * 0.65 };
            };

            // 1. Draw Mesh (Dots)
            dots.forEach(dot => {
                const p = project(dot);
                if (p.visible) {
                    // Fresnel Effect: Dots are smaller and fainter in center, larger/brighter at rim
                    // Normalized distance from center (0 to 1)
                    // Actually for a sphere, z represents depth. 
                    // Rim is where z is close to 0 (mid-plane) AND x,y are far? 
                    // No. Rim is where normal dot product with view vector is 0.
                    // For a sphere at (0,0,0), normal is (x,y,z). View is (0,0,1).
                    // Dot product is z. So rim is where z is 0.
                    // Center is where z is Radius.

                    // Simple Z-based depth fog
                    // Map z: -R to R.
                    // scale 0.1 to 1.
                    const depth = (p.z + GLOBE_RADIUS) / (2 * GLOBE_RADIUS);

                    // But we want Rim Light?
                    // Rim light means dots on the "edge" 
                    // Edge is where distance_2d from center is close to R*scale?

                    const distFromCenter = Math.sqrt(Math.pow(p.x - cx, 2) + Math.pow(p.y - cy, 2));
                    const maxDist = GLOBE_RADIUS * p.scale;
                    const rimFactor = Math.pow(distFromCenter / maxDist, 3); // Higher power = sharper rim

                    const alpha = Math.max(0.2, depth * 0.8 + rimFactor * 0.5);
                    const size = dot.size * p.scale * (1 + rimFactor);

                    // Color mixing
                    // Base purple, but rim gets green
                    if (rimFactor > 0.6) {
                        ctx.fillStyle = COLOR_DOT_RIM;
                        ctx.globalAlpha = alpha * rimFactor;
                    } else {
                        ctx.fillStyle = dot.baseColor;
                        ctx.globalAlpha = alpha;
                    }

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
                    ctx.fill();
                }
            });
            ctx.globalAlpha = 1.0; // Reset

            // 2. Draw Arcs
            ctx.lineWidth = 1;
            for (let i = 0; i < nodes.length; i++) {
                for (let j = i + 1; j < nodes.length; j++) {
                    const n1 = nodes[i];
                    const n2 = nodes[j];
                    const p1 = project(n1);
                    const p2 = project(n2);

                    if (p1.visible && p2.visible) {
                        const dist = Math.sqrt(Math.pow(n1.x - n2.x, 2) + Math.pow(n1.y - n2.y, 2) + Math.pow(n1.z - n2.z, 2));
                        if (dist < GLOBE_RADIUS * 1.8) {
                            ctx.beginPath();
                            ctx.moveTo(p1.x, p1.y);
                            const mx = (n1.x + n2.x) / 2;
                            const my = (n1.y + n2.y) / 2;
                            const mz = (n1.z + n2.z) / 2;
                            const mLen = Math.sqrt(mx * mx + my * my + mz * mz);
                            const curveHeight = 1.4;
                            const pc = project({
                                x: (mx / mLen) * GLOBE_RADIUS * curveHeight,
                                y: (my / mLen) * GLOBE_RADIUS * curveHeight,
                                z: (mz / mLen) * GLOBE_RADIUS * curveHeight
                            });
                            ctx.quadraticCurveTo(pc.x, pc.y, p2.x, p2.y);

                            const avgZ = (p1.z + p2.z) / 2;
                            const alpha = Math.max(0.1, (avgZ + GLOBE_RADIUS) / (2.5 * GLOBE_RADIUS));
                            ctx.strokeStyle = `rgba(191, 255, 55, ${alpha * 0.6})`;
                            ctx.stroke();
                        }
                    }
                }
            }

            // 3. Draw Nodes
            nodes.forEach(node => {
                const p = project(node);
                if (p.z > -GLOBE_RADIUS * 0.8) {
                    const pulse = 1 + Math.sin(Date.now() * 0.005) * 0.3;

                    const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10 * p.scale * pulse);
                    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
                    gradient.addColorStop(0.4, 'rgba(191, 255, 55, 0.5)');
                    gradient.addColorStop(1, 'rgba(191, 255, 55, 0)');
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 10 * p.scale * pulse, 0, Math.PI * 2);
                    ctx.fill();
                }
            });

            animationFrameId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(animationFrameId);

    }, [isHovering]);

    return (
        <div
            className="relative w-full h-[500px] bg-[#0B0E14] rounded-3xl border border-[#273140] overflow-hidden shadow-2xl group flex items-center justify-center translate-z-0"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
        >
            <div className="absolute top-8 left-8 z-10 pointer-events-none">
                <div className="flex items-center gap-2 mb-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#BFFF37] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-[#BFFF37]"></span>
                    </span>
                    <span className="text-xs font-bold text-[#BFFF37] tracking-widest uppercase">Live Network v2.4</span>
                </div>
                <div className="text-4xl font-bold text-white mb-1 tracking-tight">Global Mesh</div>
                <div className="text-gray-400 text-sm font-medium">Latency: <span className="text-white">14ms</span> • throughput: <span className="text-white">842 TB/s</span></div>
            </div>

            <canvas
                ref={canvasRef}
                className="w-full h-full cursor-grab active:cursor-grabbing opacity-90 hover:opacity-100 transition-opacity duration-500"
                style={{ width: '100%', height: '100%' }}
            />

            <div className="absolute inset-0 bg-radial-gradient from-transparent via-[#0B0E14]/20 to-[#0B0E14] pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0B0E14] to-transparent pointer-events-none"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#7F84F6] opacity-5 blur-[120px] rounded-full pointer-events-none mix-blend-screen"></div>
        </div>
    );
};

export default GlobalNetworkMap;
