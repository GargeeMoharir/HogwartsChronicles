(function() {
  const canvas = document.getElementById('shader-canvas-ANIMATION_3');

  // Sync the WebGL drawing-buffer size with the CSS-driven layout size.
  // This fires on initial layout and whenever the element is resized.
  function syncSize() {
    const w = canvas.clientWidth  || 1280;
    const h = canvas.clientHeight || 720;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width  = w;
      canvas.height = h;
    }
  }
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncSize).observe(canvas);
  }
  syncSize();

  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) return;
  const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;
  const fs = `precision highp float;
varying vec2 v_texCoord;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

// Simplex 2D noise
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
    dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 a0 = x - floor(x + 0.5);
  float m3 = 1.0 - 1.5 * (a0.x*a0.x + a0.y*a0.y + h.x*h.x); // Fixed: m was vec3
  m = m * ( 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h ) );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
    vec2 uv = v_texCoord;
    vec2 p = (uv - 0.5) * 2.0;
    p.x *= u_resolution.x / u_resolution.y;

    // Deep background colors
    vec3 color1 = vec3(0.02, 0.02, 0.031); // #050508
    vec3 color2 = vec3(0.039, 0.047, 0.078); // #0a0c14
    
    // Atmospheric noise for fog/clouds
    float n = snoise(uv * 1.5 + u_time * 0.05);
    float n2 = snoise(uv * 3.0 - u_time * 0.03);
    float atmosphere = smoothstep(-1.0, 1.0, n * 0.5 + n2 * 0.5);
    
    vec3 bg = mix(color1, color2, atmosphere);
    
    // Subtle vignette
    float vignette = smoothstep(1.5, 0.5, length(p));
    bg *= vignette;

    // Glowing particles (stars/motes)
    float stars = 0.0;
    for(float i = 0.0; i < 20.0; i++) {
        vec2 starPos = vec2(
            fract(sin(i * 123.456) * 456.789),
            fract(cos(i * 789.123) * 123.456)
        );
        float dist = length(uv - starPos);
        float pulse = sin(u_time * 0.5 + i) * 0.5 + 0.5;
        stars += (0.001 / dist) * pulse;
    }
    
    bg += stars * vec3(0.77, 0.63, 0.35); // Gold glow
    
    gl_FragColor = vec4(bg, 1.0);
}`;
  function cs(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, cs(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, cs(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(prog, 'a_position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uRes = gl.getUniformLocation(prog, 'u_resolution');
  const uMouse = gl.getUniformLocation(prog, 'u_mouse');

  // u_mouse is in pixel coordinates matching u_resolution (ShaderToy convention).
  // Shaders that need normalized coords should use: u_mouse / u_resolution.
  let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
  window.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width && rect.height) {
      const nx = (event.clientX - rect.left) / rect.width;
      const ny = 1.0 - (event.clientY - rect.top) / rect.height;
      mouse.x = nx * canvas.width;
      mouse.y = ny * canvas.height;
    }
  });

  function render(t) {
    if (typeof ResizeObserver === 'undefined') syncSize();
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (uTime) gl.uniform1f(uTime, t * 0.001);
    if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
    if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(render);
  }
  render(0);
})();

document.addEventListener('DOMContentLoaded', () => {
            const particlesContainer = document.getElementById('particles');
            const particleCount = 40; // Dense enough for atmosphere, sparse enough for performance

            function createParticle() {
                const particle = document.createElement('div');
                particle.classList.add('particle');
                
                // Randomize properties
                // Decide what kind of magical particle this is
const typeRoll = Math.random();

let size;
let opacity;
let duration;

if (typeRoll < 0.70) {
    // Distant magical dust
    size = Math.random() * 1 + 0.7;
    opacity = Math.random() * 0.25 + 0.08;
    duration = Math.random() * 12 + 14;

} else if (typeRoll < 0.92) {
    // Closer magical motes
    size = Math.random() * 1.5 + 1.5;
    opacity = Math.random() * 0.35 + 0.2;
    duration = Math.random() * 8 + 12;

} else {
    // Rare bright magical sparks
    size = Math.random() * 2 + 2;
    opacity = Math.random() * 0.3 + 0.45;
    duration = Math.random() * 6 + 10;
}

const posX = Math.random() * 100;
const posY = Math.random() * 100;
const delay = Math.random() * 5;

                particle.style.width = `${size}px`;
                particle.style.height = `${size}px`;
                particle.style.left = `${posX}vw`;
                particle.style.top = `${posY}vh`;
                particle.style.animationDuration = `${duration}s`;
                particle.style.animationDelay = `${delay}s`;
                particle.style.opacity = opacity;

                particlesContainer.appendChild(particle);

                // Recreate particle after animation ends to maintain flow
                setTimeout(() => {
                    particle.remove();
                    createParticle();
                }, (duration + delay) * 1000);
            }

            // Initialize particles
            for (let i = 0; i < particleCount; i++) {
                createParticle();
            }

            // Interactive CTA particles (simple version)
            const ctaBtn = document.querySelector('a[href="story.html"]');
            ctaBtn.addEventListener('mouseenter', () => {
                // Temporary burst of particles near CTA
                for(let i=0; i<5; i++) {
                     createParticle();
                }
            });
        });
        
        // Keyframes for button shimmer effect
        const styleSheet = document.createElement("style");
        styleSheet.innerText = `
            @keyframes shimmer {
                100% { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(styleSheet);