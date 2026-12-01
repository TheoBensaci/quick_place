// there named "header" but it's just a short hand to avoid the need of declaring basic things like my uv, texture, and other
const VERTEX_SHADER_HEADER = `
attribute vec4 a_POSITION;
attribute vec2 a_UV;

uniform vec2 u_RESOLUTION;
`;
const FRAGEMENT_SHADER_HEADER = "";



export function createShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (success) {
        return shader;
    }
    //console.log(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
}

export function createProgram(gl, vertexShader, fragmentShader) {
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    const success = gl.getProgramParameter(program, gl.LINK_STATUS);
    if (success) {
        return program;
    }

    //console.log(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
}

export function load_img(src,callback){
    const image = new Image();
    image.src = src;
    image.onload = function() {
        callback(image);
    }
}

/**
 * from : WebGLFundamentals
 * Resize a canvas to match the size its displayed.
 * @param {HTMLCanvasElement} canvas The canvas to resize.
 * @param {number} [multiplier] amount to multiply by.
 *    Pass in window.devicePixelRatio for native pixels.
 * @return {boolean} true if the canvas was resized.
 * @memberOf module:webgl-utils
 */
function resizeCanvasToDisplaySize(canvas, multiplier) {
    multiplier = multiplier || 1;
    const width  = canvas.clientWidth  * multiplier | 0;
    const height = canvas.clientHeight * multiplier | 0;
    if (canvas.width !== width ||  canvas.height !== height) {
        canvas.width  = width;
        canvas.height = height;
        return true;
    }
    return false;
    }

export class RenderObject{
    constructor(program,model,draw_count,texture=null,bindings={}){
        this.program = program;
        this.model = model;
        this.draw_count=draw_count;
        this.bindings=bindings;
        this.texture = texture;
        this.texture_parameter_handler = (gl)=>{
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        }
    }
}




export class Renderer{

    static SHAPES={
        SQUARE:{
            vertex:[
                0.0,  0.0,
                100.0,  0.0,
                0.0,  100.0,
                0.0,  100.0,
                100.0,  0.0,
                100.0,  100.0,
            ],
            uv : [
                0.0,  0.0,
                1.0,  0.0,
                0.0,  1.0,
                0.0,  1.0,
                1.0,  0.0,
                1.0,  1.0
            ]
        }
    }

    constructor(canvas){
        this.gl = canvas.getContext("webgl");
        if(!this.gl){
            console.error("NO GL >:[");
        }

        this.position_buffer=this.gl.createBuffer();
        this.objects = [];
        this.clear_colors = [0,0,0,0];
    }

    createProgram(vertexShader_source,fragmentShader_source){
        const program = createProgram(
            this.gl,
            createShader(this.gl, this.gl.VERTEX_SHADER, VERTEX_SHADER_HEADER+vertexShader_source),
            createShader(this.gl, this.gl.FRAGMENT_SHADER, FRAGEMENT_SHADER_HEADER+fragmentShader_source)
        );
        return program;
    }

    render(objects){
        let last_prog = null;
        let last_bindings = {};
        let locals={};

        resizeCanvasToDisplaySize(this.gl.canvas);

        // Tell WebGL how to convert from clip space to pixels
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);

        // Clear the canvas
        this.gl.clearColor.apply(this.gl,this.clear_colors)
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);

        // Bind the position buffer.


        objects.forEach(obj => {
            let force_buffer_binding=false;

            let position_buffer = this.gl.createBuffer();
            let uv_buffer = this.gl.createBuffer();

            if(obj.program !== last_prog){
                last_prog = obj.program;
                this.gl.useProgram(last_prog);
                force_buffer_binding=true;

                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, position_buffer);

                const positionAttributeLocation = this.gl.getAttribLocation(last_prog, "a_POSITION");
                this.gl.enableVertexAttribArray(positionAttributeLocation);

                // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER), in order
                // 2 components per iteration
                // the data is 32bit floats
                // don't normalize the data
                // 0 = move forward size * sizeof(type) each iteration to get the next position
                // start at the beginning of the buffer
                this.gl.vertexAttribPointer(positionAttributeLocation, 2, this.gl.FLOAT, false, 0, 0);

                // UV
                const uv_local = this.gl.getAttribLocation(last_prog, "a_UV");
                this.gl.enableVertexAttribArray(uv_local);

                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, uv_buffer);
                this.gl.vertexAttribPointer(uv_local, 2, this.gl.FLOAT, false, 0, 0);

                this.gl.uniform2f(
                    this.gl.getUniformLocation(last_prog, "u_RESOLUTION"),
                    this.gl.canvas.width,
                    this.gl.canvas.height
                );

                locals={};
                for (const key in obj.bindings) {
                    locals[key] = this.gl.getUniformLocation(last_prog, key)
                }
            }

            if(force_buffer_binding || last_bindings!==obj.bindings){
                for (const key in obj.bindings) {
                    const element = obj.bindings[key];
                    const binding_name = "uniform"+element.type;
                    if(Object.hasOwnProperty.call(Object.getPrototypeOf(this.gl),binding_name)){
                        const args =[locals[key],...element.val];
                        this.gl[binding_name].apply(this.gl,args);
                    }
                }
            }

            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, position_buffer);
            this.gl.bufferData(
                this.gl.ARRAY_BUFFER,
                new Float32Array(obj.model.vertex),
                this.gl.STATIC_DRAW);

            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, uv_buffer);
            this.gl.bufferData(
                this.gl.ARRAY_BUFFER,
                new Float32Array(obj.model.uv),
                this.gl.STATIC_DRAW);


            if(obj.texture){
                const texture = this.gl.createTexture();
                this.gl.bindTexture(this.gl.TEXTURE_2D, texture);

                obj.texture_parameter_handler(this.gl);
                // Upload the image into the texture.
                this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, obj.texture);
            }

            const count = obj.model.vertex.length/2;
            this.gl.drawArrays(this.gl.TRIANGLES, 0, count);
        });
    }
}
