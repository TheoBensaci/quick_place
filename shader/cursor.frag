precision mediump float;

#define LINE_SIZE 0.1;
#define MULT 3.0;

uniform sampler2D u_image;

uniform vec4 u_color_1;

varying vec2 v_uv;

void main() {
    vec2 uv = v_uv * MULT;
    uv = fract(uv);

    float line_size = LINE_SIZE;
    vec2 line= vec2(line_size/2.0,(1.-line_size/2.0));
    if(uv.x >= line.x && uv.x <= line.y && uv.y >= line.x && uv.y <= line.y){
        discard;
    }




    gl_FragColor=vec4(0,0,0,0.2);
}