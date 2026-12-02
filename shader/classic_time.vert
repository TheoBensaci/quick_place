attribute vec4 a_position;
attribute vec2 a_uv;

uniform vec2 u_resolution;
uniform vec2 u_translate;
uniform float u_time;

varying float v_time;

varying vec4 v_color;

varying vec2 v_uv;

// all shaders have a main function
void main() {
    vec2 offset = vec2((a_uv.x - 0.5) * sin(u_time * 10.) * 10.,0);
    vec2 pos = (a_position.xy + offset) * vec2(5) + u_translate;
    vec2 normPos = pos / u_resolution;

    gl_Position = vec4((normPos * 2.0 - 1.0) * vec2(1, -1), 0, 1);

    v_color = gl_Position * 0.5 + 0.5;
    v_uv = a_uv;
    v_time = u_time;
}