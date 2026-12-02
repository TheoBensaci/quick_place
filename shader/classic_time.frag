precision mediump float;

uniform sampler2D u_image;
varying float v_time;

varying vec2 v_uv;

void main() {
    vec2 center = v_uv.xy - vec2(0.5);
    float v = distance(v_uv.x,0.5);
    gl_FragColor = vec4(v_uv.xy, (sin(v_time*5.) + 1.)/2.0, 1);
}