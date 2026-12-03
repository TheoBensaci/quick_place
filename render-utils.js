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

export function image_to_texture(gl,img){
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
    return tex;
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
export function resizeCanvasToDisplaySize(canvas, multiplier) {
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

export function deg_to_rad(degrees) {
    return degrees * (Math.PI / 180);
}


export function matrice33Mutl(m1,m2){
    return [
        mult_cr(m1,m2,0,0),mult_cr(m1,m2,0,1),mult_cr(m1,m2,0,2),
        mult_cr(m1,m2,1,0),mult_cr(m1,m2,1,1),mult_cr(m1,m2,1,2),
        mult_cr(m1,m2,2,0),mult_cr(m1,m2,2,1),mult_cr(m1,m2,2,2)
    ]
}

function mult_cr(m1,m2,c,r){
    return m1[c*3] * m2[r] + m1[c*3+1] * m2[r+3] + m1[c*3+2] * m2[r+6];
}


/** Tranfrome Matrice 2D */
export class TM2D{
    constructor(){
        this.matrice=[
            1,0,0,
            0,1,0,
            0,0,1
        ];
    }

    static init(){
        return new TM2D();
    }

    translate(x,y){
        this.matrice=matrice33Mutl(this.matrice,[
            1,0,0,
            0,1,0,
            x,y,1
        ]);
        return this;
    }

    rotate(rad){
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        this.matrice=matrice33Mutl(this.matrice, [
        c,-s, 0,
        s, c, 0,
        0, 0, 1,
        ]);
        return this;
    }

    rotate_deg(deg){
        return this.rotate(deg_to_rad(deg));
    }

    scale(x,y){
        this.matrice=matrice33Mutl(this.matrice,[
            x,0,0,
            0,y,0,
            0,0,1
        ]);
        return this;
    }

    apply(mat){
        this.matrice=matrice33Mutl(this.matrice,mat);
        return this;
    }

    build(){
        return this.matrice;
    }
}