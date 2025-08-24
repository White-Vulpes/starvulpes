let fragmentShader = /*glsl*/ `

varying vec3 vPosition;
varying vec2 vUv;
varying vec3 vNormal;

void main() {
    // gl_PointCoord gives us coordinates in [0,1]
    vec2 uv = gl_PointCoord - 0.5;   // center at (0.5,0.5)
    float r = length(uv);            // distance from center

    // Create a smooth circular mask
    float alpha = smoothstep(0.3, 0.29, r); 
    // (outer radius 0.5, inner 0.45 for antialiasing)

    // Pick your disc color here
    vec3 color = vec3(0.224,0.239,0.247);  // white disc

    gl_FragColor = vec4(color, alpha);
}`;

export default fragmentShader;
