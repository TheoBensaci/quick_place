import { Camera } from "./camera.js";
import { TM2D } from "./render-utils.js";
import { RenderObject, Renderer } from "./render.js";
import { Ressource } from "./ressource.js";


function random_texture(gl,width,height){
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const data = [];
    for (let index = 0; index < width * height; index++) {
        for (let j = 0; j < 3; j++) {
            data.push(Math.floor(Math.random() * 255));
        }
        data.push(255);
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0,
        gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data));

    // set the filtering so we don't need mips and it's not filtered
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    return {
        width : width,
        height : height,
        texture : tex
    };
}

const CHUNK_SIZE = 100;
const FULL_IMAGE_SIZE=10;

export class Place{
    constructor(renderer){
        const size = CHUNK_SIZE*FULL_IMAGE_SIZE;
        this.camera = new Camera(renderer.gl.canvas,[-50,size-50,-50,size-50]);
        const center = (CHUNK_SIZE*FULL_IMAGE_SIZE)/2 - CHUNK_SIZE/2;
        this.camera.x = center;
        this.camera.y = center;
        this.renderer = renderer;
        this.textures=[];
    }

    compute_textures(){
        for (let index = 0; index < FULL_IMAGE_SIZE*FULL_IMAGE_SIZE; index++) {
            this.textures[index] = this.compute_chunk(index);
        }
    }

    compute_chunk(index){
        return random_texture(this.renderer.gl,100,100);
    }

    draw(time){
        const objs = [];
        for (let index = 0; index < FULL_IMAGE_SIZE*FULL_IMAGE_SIZE; index++) {

            const x = (index % FULL_IMAGE_SIZE) * CHUNK_SIZE;
            const y = Math.floor(index / FULL_IMAGE_SIZE) * CHUNK_SIZE;


            objs[index] = new RenderObject("transform",Renderer.SHAPES.SQUARE,this.textures[index],{
                u_color : {
                    val : [[0.5,0,0,1]],
                    type : "4fv"
                },
                u_matrix :{
                    val:[false,
                        TM2D.init().scale(CHUNK_SIZE,CHUNK_SIZE)
                            .translate(x,y)
                            .apply(this.camera.get_tranform_matrix())
                        .build()],
                    type : "Matrix3fv"
                }
            });
        }

        //objs.push(
        //    new RenderObject("transform",Renderer.SHAPES.SQUARE,Ressource.get("test"),{
        //        u_color : {
        //            val : [[0.5,0,0,1]],
        //            type : "4fv"
        //        },
        //        u_matrix :{
        //            val:[false,
        //                TM2D.init().scale(CHUNK_SIZE,CHUNK_SIZE)
        //                    .translate(this.renderer.gl.canvas.width/2,this.renderer.gl.canvas.height/2)
        //                .build()],
        //            type : "Matrix3fv"
        //        }
        //    })
        //)
        this.renderer.render(objs);
    }
}