import { Ressource, RessourceType } from "./ressource.js";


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
    constructor(program_name,model,texture_name,bindings={}){
        this.program = Ressource.get(program_name);
        this.model = model;
        this.bindings=bindings;
        this.texture = Ressource.get(texture_name);
    }
}

export class RawProgram{
    constructor(vertexShader_source,fragmentShader_source){
        this.vertexShader_source=vertexShader_source;
        this.fragmentShader_source=fragmentShader_source;
    }

    compile(gl){
        console.log(this);
        return createProgram(
            gl,
            createShader(gl, gl.VERTEX_SHADER, this.vertexShader_source),
            createShader(gl, gl.FRAGMENT_SHADER, this.fragmentShader_source)
        );
    }
}

export function createShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
    if (success) {
        return shader;
    }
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

    gl.deleteProgram(program);
}

function is_power_of_2(value){
    return (value & (value - 1)) === 0;
}

/**
 * Transfrom all ressource of type Image into a texture usable by webGL
 * @param {*} gl
 */
export function create_textures_from_images(gl){
    for (const value of Ressource.get_all(RessourceType.Image)) {
        const img = value.value;
        const key = value.key;
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,tex);

        // becaus we use webgl1 (yea ancient tech) we need to check for the power of 2 of each dimention of the image befor geneated a mipmap
        // else, we do the clamp + linear filter
        if (is_power_of_2(img.width) && is_power_of_2(img.height)){
            gl.generateMipmap(gl.TEXTURE_2D);
        }
        else{
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }


        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        Ressource.set(
            key,
            {
                width : img.width,
                height : img.height,
                texture : tex
            },
            RessourceType.Image
        );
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
            ],
            draw_count : 6
        }
    }

    constructor(canvas){
        this.gl = canvas.getContext("webgl");
        if(!this.gl){
            console.error("NO GL >:[");
        }

        this.objects = [];
        this.clear_colors = [0,0,0,0];

        this.texture = this.gl.createTexture();

        this.last_prog = null;
        this.last_bindings = {};
        this.locals={};
        this.position_buffer = this.gl.createBuffer();
        this.uv_buffer = this.gl.createBuffer();
    }

    createProgram(vertexShader_source,fragmentShader_source){
        const program = createProgram(
            this.gl,
            createShader(this.gl, this.gl.VERTEX_SHADER, vertexShader_source),
            createShader(this.gl, this.gl.FRAGMENT_SHADER, fragmentShader_source)
        );
        return program;
    }

    render(objects){

        resizeCanvasToDisplaySize(this.gl.canvas);

        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);

        // Clear the canvas
        this.gl.clearColor.apply(this.gl,this.clear_colors)
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);

        objects.forEach(obj => {
            let force_buffer_binding=false;


            if(obj.program !== this.last_prog){
                this.last_prog = obj.program;
                this.gl.useProgram(this.last_prog);
                force_buffer_binding=true;

                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.position_buffer);

                const positionAttributeLocation = this.gl.getAttribLocation(this.last_prog, "a_position");
                this.gl.enableVertexAttribArray(positionAttributeLocation);

                // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER), in order
                // 2 components per iteration
                // the data is 32bit floats
                // don't normalize the data
                // 0 = move forward size * sizeof(type) each iteration to get the next position
                // start at the beginning of the buffer
                this.gl.vertexAttribPointer(positionAttributeLocation, 2, this.gl.FLOAT, false, 0, 0);

                this.gl.bufferData(
                    this.gl.ARRAY_BUFFER,
                    new Float32Array(obj.model.vertex),
                    this.gl.STATIC_DRAW);


                // UV
                const uv_local = this.gl.getAttribLocation(this.last_prog, "a_uv");
                this.gl.enableVertexAttribArray(uv_local);

                this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.uv_buffer);
                this.gl.vertexAttribPointer(uv_local, 2, this.gl.FLOAT, false, 0, 0);

                this.gl.uniform2f(
                    this.gl.getUniformLocation(this.last_prog, "u_resolution"),
                    this.gl.canvas.width,
                    this.gl.canvas.height
                );

                this.gl.bufferData(
                    this.gl.ARRAY_BUFFER,
                    new Float32Array(obj.model.uv),
                    this.gl.STATIC_DRAW);

                this.locals={};
                for (const key in obj.bindings) {
                    this.locals[key] = this.gl.getUniformLocation(this.last_prog, key)
                }
            }

            if(force_buffer_binding || this.last_bindings!==obj.bindings){
                for (const key in obj.bindings) {
                    const element = obj.bindings[key];
                    const binding_name = "uniform"+element.type;
                    if(Object.hasOwnProperty.call(Object.getPrototypeOf(this.gl),binding_name)){
                        const args =[this.locals[key],...element.val];
                        this.gl[binding_name].apply(this.gl,args);
                    }
                }
            }


            if(obj.texture){
                this.gl.bindTexture(this.gl.TEXTURE_2D, obj.texture.texture);
            }

            const count = obj.model.draw_count;
            this.gl.drawArrays(this.gl.TRIANGLES, 0, count);
        });
    }
}
