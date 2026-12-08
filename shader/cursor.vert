attribute vec4 a_position;
attribute vec2 a_uv;

uniform vec2 u_resolution;
uniform mat3 u_matrix;
uniform vec2 u_mouse_pos;

varying vec2 v_uv;
varying vec2 v_mouse_distance;

vec4 norm_to_res(vec2 v){
    return vec4(((v / u_resolution) * 2.0 - 1.0) * vec2(1, -1), 0, 1);
}

// all shaders have a main function
void main() {
    vec2 pos = (u_matrix * vec3(a_position.xy,1)).xy;

    gl_Position = norm_to_res(pos);
    v_uv = a_uv;

    v_mouse_distance = norm_to_res(u_mouse_pos).xy-gl_Position.xy;
}