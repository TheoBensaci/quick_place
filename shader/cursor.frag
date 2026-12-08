precision mediump float;

#define HILIGHT_STRENGHT = 500.;

uniform sampler2D u_image;

uniform vec4 u_color_1;
uniform vec4 u_color_2;

uniform float u_zoom;

varying vec2 v_mouse_distance;

varying vec2 v_uv;

void main() {
    vec4 tex = texture2D(u_image,v_uv);
    float strength HILIGHT_STRENGHT;
    strength/=u_zoom;
    float t = 1.-clamp(length(v_mouse_distance)*strength,0.,1.);

    vec4 color = mix(u_color_1,u_color_2,t);


    gl_FragColor=tex * color;
}