//import "./webglUtils.js";

function createShader(gl, type, source) {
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

function createProgram(gl, vertexShader, fragmentShader) {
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

export class RenderObject{
    constructor(program,vertex_points,draw_count){
        this.program = program;
        this.vertex = vertex_points;
        this.draw_count=draw_count;
    }
}


export class Renderer{
    constructor(canvas){
        this.gl = canvas.getContext("webgl");
        if(!this.gl){
            console.error("NO GL >:[");
        }

        this.position_buffer=this.gl.createBuffer();
        this.objects = [];
    }

    createProgram(vertexShader_source,fragmentShader_source){
        const program = createProgram(
            this.gl,
            createShader(this.gl, this.gl.VERTEX_SHADER, vertexShader_source),
            createShader(this.gl, this.gl.FRAGMENT_SHADER, fragmentShader_source)
        );
        return program;
    }



    draw(program,vertex_values){
        webglUtils.resizeCanvasToDisplaySize(this.gl.canvas);

        // Tell WebGL how to convert from clip space to pixels
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);

        // Clear the canvas
        this.gl.clearColor(0, 0, 0, 0);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);

        // Bind the position buffer.
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.position_buffer);

        // Tell it to use our program (pair of shaders)
        this.gl.useProgram(program);


        const positionAttributeLocation = this.gl.getAttribLocation(program, "a_position");

        // Turn on the attribute
        this.gl.enableVertexAttribArray(positionAttributeLocation);


        // Tell the attribute how to get data out of positionBuffer (ARRAY_BUFFER)
        const size = 2;          // 2 components per iteration
        const type = this.gl.FLOAT;   // the data is 32bit floats
        const normalize = false; // don't normalize the data
        const stride = 0;        // 0 = move forward size * sizeof(type) each iteration to get the next position
        const offset = 0;        // start at the beginning of the buffer

        this.gl.vertexAttribPointer(positionAttributeLocation, size, type, normalize, stride, offset);

        const resolutionUniformLocation = this.gl.getUniformLocation(program, "u_resolution");

        this.gl.uniform2f(resolutionUniformLocation, this.gl.canvas.width, this.gl.canvas.height);

        this.gl.bufferData(
            this.gl.ARRAY_BUFFER,
            new Float32Array(vertex_values),
            this.gl.STATIC_DRAW);

        const count = 6;
        this.gl.drawArrays(this.gl.TRIANGLES, 0, count);
    }
}
