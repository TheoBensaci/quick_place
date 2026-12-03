precision mediump float;

uniform sampler2D u_image;

varying vec2 v_uv;

void main() {
    gl_FragColor = vec4(v_uv,1,1);//texture2D(u_image, v_uv);
}