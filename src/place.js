import { COLOR_PALETTE } from "./api.js";
import { Camera } from "./camera.js";
import { MathUtils } from "./math-utils.js";
import { TM2D, texture_info_from_color_array } from "./render-utils.js";
import { RenderObject, Renderer } from "./render.js";
import { Ressource } from "./ressource.js";


function texture_from_chunk(gl,width,height,chunk,colors){
    const data = [];
    for (let index = 0; index < width * height; index++) {
        const col = colors[chunk[index]];
        data.push(col[0]);
        data.push(col[1]);
        data.push(col[2]);
        data.push(col[3]);
    }
    return texture_info_from_color_array(gl,width,height,data);
}


export class Place{
    constructor(renderer,color_picker,chunk_size,canavas_size,colors){

        this.chunk_size = chunk_size;
        this.canavas_chunk_size = Math.ceil(canavas_size/chunk_size);
        this.total_size = this.chunk_size * this.canavas_chunk_size;

        this.colors = colors;

        this.camera = new Camera(renderer.gl.canvas,[-50,this.total_size-50,-50,this.total_size-50]);
        const center = (this.chunk_size*this.canavas_chunk_size)/2 - this.chunk_size/2;
        this.camera.x = center;
        this.camera.y = center;

        this.camera.zoom(0.2);


        this.color_picker=color_picker;
        this.color_picker.on_color_selected=(index)=>{
            this.cursor_color=index;
            this.recompute_cursor_chunk(false);
        }


        this.chunks_data=[];

        this.renderer = renderer;
        this.textures=[];

        this.cursor_x=0;
        this.cursor_y=0;

        this.cursor_color=-1;

        this.mouse_x=0;
        this.mouse_y=0;


        this.is_lock_cusor=false;
        this.#set_cursor_pos(center, center);

        this.spectate=false;

        this.dirty = false;     // if true, every chunk with the dirty flag will be considerate as outdated

        this.hide=false;

        this.couldown=0;
    }


    set_chunk(index,value){
        this.chunks_data[index] = value;
        this.chunks_data[index].dirty = false;
        this.compute_chunk_texture(value,index);
    }

    set_pixel(x,y,value){
        const ids = this.cursor_pos_to_chunk_pixel(x,y);
        this.chunks_data[ids[0]].value[ids[1]]=value;
        this.chunks_data[ids[0]].dirty = true;
        this.dirty=true;
        this.compute_chunk_texture(this.chunks_data[ids[0]],ids[0]);
    }

    set_all_chunks(values){
        for (let index = 0; index < values.length; index++) {
            this.chunks_data[index]=values[index];
        }
        this.compute_textures(this.chunks_data);
    }

    get_outdated_chunks(hashs){
        const result = [];
        for (let index = 0; index < this.chunks_data.length; index++) {
            if((this.chunks_data[index].dirty && !this.dirty) || hashs[index] !== this.chunks_data[index].hash){
                result.push(index);
            }
        }
        return result;
    }

    compute_textures(chunks){
        for (let index = 0; index < this.canavas_chunk_size*this.canavas_chunk_size; index++) {
            this.compute_chunk_texture(chunks[index],index);
        }
    }

    compute_chunk_texture(chunkData,index,preview_cursor=true){
        const d = chunkData.value.slice();
        if(preview_cursor&&this.cursor_color>=0){
            const ids = this.cursor_pos_to_chunk_pixel(this.cursor_x,this.cursor_y);
            if(index === ids[0]){
                d[ids[1]]=this.cursor_color;
            }
        }
        this.textures[index]=texture_from_chunk(this.renderer.gl,this.chunk_size,this.chunk_size,d,this.colors);
    }

    draw(time){
        const objs = [];
        objs.push(
            new RenderObject("background",Renderer.SHAPES.SQUARE,Ressource.get("test"),{
                u_color : {
                    val : [[0.5,0,0,1]],
                    type : "4fv"
                },
                u_matrix :{
                    val:[false,
                        TM2D.init()
                            .scale(this.renderer.gl.canvas.width,this.renderer.gl.canvas.height)
                            .translate(this.renderer.gl.canvas.width/2,this.renderer.gl.canvas.height/2)
                        .build()],
                    type : "Matrix3fv"
                },
                u_time:{
                    val:[time*0.001],
                    type:"1f"
                }
            })
        )

        if(this.hide){
            this.renderer.render(objs);
            return;
        }

        for (let index = 0; index < this.canavas_chunk_size*this.canavas_chunk_size; index++) {

            const x = (index % this.canavas_chunk_size) * this.chunk_size;
            const y = Math.floor(index / this.canavas_chunk_size) * this.chunk_size;


            objs.push(new RenderObject("transform",Renderer.SHAPES.SQUARE,this.textures[index],{
                u_color : {
                    val : [[0.5,0,0,1]],
                    type : "4fv"
                },
                u_matrix :{
                    val:[false,
                        TM2D.init().scale(this.chunk_size,this.chunk_size)
                            .translate(x,y)
                            .apply(this.camera.get_tranform_matrix())
                        .build()],
                    type : "Matrix3fv"
                }
            }));
        }
        if(!this.spectate){
            objs.push(
                new RenderObject("cursor",Renderer.SHAPES.SQUARE,Ressource.get("cursor_texture"),{
                    u_color_1 : {
                        val : [[0.2,0.2,0.2,0.5]],
                        type : "4fv"
                    },
                    u_color_2 : {
                        val : [[0.4,0.4,0.4,0.5]],
                        type : "4fv"
                    },
                    u_mouse_pos:{
                        val : [[this.mouse_x,this.mouse_y]],
                        type:"2fv"
                    },
                    u_zoom:{
                        val : [this.camera.zoomLevel],
                        type:"1f"
                    },
                    u_matrix :{
                        val:[false,
                            TM2D.init()
                                .translate(-49.5 + this.cursor_x,-49.5 + this.cursor_y)
                                .apply(this.camera.get_tranform_matrix())
                            .build()],
                        type : "Matrix3fv"
                    }
                })
            )
        }
        this.renderer.render(objs);
    }

    #set_cursor_pos(clientX,clientY){
        const r = this.client_pos_to_cursor_pos(clientX,clientY);
        this.cursor_x = r[0];
        this.cursor_y = r[1];
    }

    client_pos_to_cursor_pos(clientX,clientY){
        let x = Math.floor(this.camera.x + (clientX - this.renderer.gl.canvas.width/2)/this.camera.zoomLevel);
        let y = Math.floor(this.camera.y + (clientY - this.renderer.gl.canvas.height/2)/this.camera.zoomLevel);
        return [MathUtils.clamp(x,-50,this.total_size-51)+50,MathUtils.clamp(y,-50,this.total_size-51)+50,x+50,y+50];
    }

    is_cursor_pos_out_of_canvas(x,y){
        return x<0 || y<0 || x>this.total_size-1 || y>this.total_size-1;
    }

    move_cursor(clientX,clientY){
        if(this.spectate)return;
        this.mouse_x = clientX;
        this.mouse_y = clientY;
        if(this.is_lock_cusor)return;
        this.#set_cursor_pos(clientX,clientY);
    }

    cursor_pos_to_chunk_pixel(x,y){
        const cx= Math.floor(x/this.chunk_size);
        const cy= Math.floor(y/this.chunk_size);
        const chunck_id = cx + cy*this.canavas_chunk_size;
        const pixel_id = (x-cx*this.chunk_size) + (y-cy*this.chunk_size)*this.chunk_size;
        return [chunck_id,pixel_id];
    }

    recompute_cursor_chunk(clear){
        const ids = this.cursor_pos_to_chunk_pixel(this.cursor_x,this.cursor_y);
        this.compute_chunk_texture(this.chunks_data[ids[0]],ids[0],!clear);
    }

    lock_cursor(clientX,clientY){
        if(this.spectate || this.couldown>0)return;
        const r = this.client_pos_to_cursor_pos(clientX,clientY);
        if(this.is_lock_cusor){
            if((r[0]===this.cursor_x && r[1] === this.cursor_y) || this.is_cursor_pos_out_of_canvas(r[2],r[3])){
                this.unlock_cursor();
                return;
            }
        }
        if(this.is_cursor_pos_out_of_canvas(r[2],r[3]))return;
        this.recompute_cursor_chunk(true);
        this.#set_cursor_pos(clientX,clientY);
        this.is_lock_cusor=true;
        this.color_picker.toggle_color_picker(true);
        this.recompute_cursor_chunk(false);
    }

    unlock_cursor(){
        this.is_lock_cusor=false;
        this.cursor_color=-1;
        this.recompute_cursor_chunk(true);
        this.color_picker.toggle_color_picker(false);
    }
}