attribute vec4 a_position;
attribute vec2 a_uv;

uniform vec2 u_resolution;
uniform mat3 u_matrix;

varying vec2 v_uv;

varying vec2 v_resolution;

// all shaders have a main function
void main() {
    vec2 pos = (u_matrix * vec3(a_position.xy,1)).xy;
    vec2 normPos = pos / u_resolution;

    gl_Position = vec4((normPos * 2.0 - 1.0) * vec2(1, -1), 0, 1);
    v_uv = a_uv;
    v_resolution=u_resolution;
}