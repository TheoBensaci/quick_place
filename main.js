"use strict";

import { Renderer} from "./src/render.js";
import { Ressource, RessourceType } from "./src/ressource.js";
import { image_to_texture} from "./src/render-utils.js";
import { Place } from "./src/place.js";
import { API, COLOR_PALETTE, load_img } from "./src/api.js";
import { ColorPicker } from "./src/color_picker.js";
import { CHUNK_SIZE, PLACE_TIMEOUT, UPDATE_INTERVAL } from "./src/settings.js";
import { init_input } from "./src/input.js";
import { MathUtils } from "./src/math-utils.js";

const canvas = document.querySelector("#c");
const renderer= new Renderer(canvas);

let place=null;

const api = new API();
const picker_info = document.getElementById("color_picker_info");


function init(chunk_size,canavas_size,colors,spectate){
    let color_picker=new ColorPicker(document.getElementById("color_picker"),document.getElementById("color_container"),colors);
    place = new Place(renderer,color_picker,chunk_size,canavas_size,colors);
    place.spectate=spectate;
    const interval = setInterval(()=>{
        api.get_hashs().then(hashs=>{
            const result = place.get_outdated_chunks(hashs);
            for(const r of result){
                api.get_chunk(r).then((data)=>{
                    place.set_chunk(r,data);
                });
            }
        });
    },UPDATE_INTERVAL);

    init_input(canvas,place);

    document.getElementById("OK_bnt").onclick=(e)=>{
        const ids = place.cursor_pos_to_chunk_pixel(place.cursor_x,place.cursor_y);
        const color = color_picker.color_index;
        if(color<0)return;
        place.set_pixel(place.cursor_x,place.cursor_y,color);
        place.unlock_cursor();
        color_picker_cooldown(PLACE_TIMEOUT);
        api.set_pixel(place.cursor_x,place.cursor_y,color).then((result)=>{
            if(!result){
                place.dirty=false;
                place.couldown=0;
            }
        });
    };

    document.getElementById("CANCEL_bnt").onclick=(e)=>{
        place.unlock_cursor();
    };

    requestAnimationFrame(main);
}

function main(time){
    place.draw(time);
    requestAnimationFrame(main);
}


function compile_programmes(gl){
    const raw_progs=Ressource.get_all(RessourceType.Program);
    for (const iterator of raw_progs) {
        Ressource.set(iterator.key,iterator.value.compile(gl),RessourceType.Program);
    }
}

/**
 * Transfrom all ressource of type Image into a texture usable by webGL
 * @param {*} gl
 */
function create_textures(gl,textures_params){
    for (const value of Ressource.get_all(RessourceType.Image)) {
        const img = value.value;
        const key = value.key;
        const tex = image_to_texture(gl,img,(textures_params[key]?textures_params[key]:null));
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


function raw_program(name, source){
    return {name : name,type : RessourceType.Program, src : [source+".vert",source+".frag"]}
}


function color_picker_cooldown(sec){
    place.couldown=sec;
    picker_info.classList.add("info_disabled");
    picker_info.innerHTML=place.couldown+"s";
    function f(){
        place.couldown--
        picker_info.innerHTML=place.couldown+"s";
        if(place.couldown<=0){
            picker_info.classList.remove("info_disabled");
            picker_info.innerHTML="click to place";
        }
        else{
            setTimeout(f,1000);
        }
    }
    setTimeout(f,1000);
}

Ressource.load(
    [
        {name : "test",type : RessourceType.Image, src : "./img.jpeg"},
        {name : "no_ai", type : RessourceType.Image, src : "./.NO_AI/no_ai_1.png"},
        {name : "cursor_texture", type : RessourceType.Image, src : "./ressource/cursor.png"},
        raw_program("transform","./shader/transfrom_sprite"),
        raw_program("background","./shader/background"),
        raw_program("cursor","./shader/cursor")
    ],
    ()=>{
        const texture_params={
            cursor_texture : (gl)=>{
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            }
        }

        compile_programmes(renderer.gl);
        create_textures(renderer.gl,texture_params);

        api.load_token().then((op)=>{
                api.get_palette().then((colors)=>
                api.get_all_chunks().then(([chunks_width,chunks_height,chunk_size,chunks])=>{
                    init(chunk_size,chunks_width,colors,op);
                    place.set_all_chunks(chunks);
                    document.getElementById("loading_icon").classList.add("hidden")
                    if (op){
                        document.getElementById("operator_menu").classList.remove("hidden");
                    }
                    else{
                        document.getElementById("color_picker_info").classList.remove("hidden");
                        document.getElementById("color_picker").classList.remove("hidden");
                        document.getElementById("cam_info").classList.remove("hidden");
                    }
                }))
            }
        )
    }
);


document.getElementById("OP_CLEAR_bnt").onclick=(e)=>{
    api.op_clear();
};

document.getElementById("OP_TIMELAPS_bnt").onclick=(e)=>{
    api.op_timelaps();
};

document.getElementById("OP_TIMELAPS_logout").onclick=(e)=>{
    api.logout();
};

const loading_icon =document.getElementById("icon");
loading_icon.addEventListener("animationiteration", (event) => {
    const c = COLOR_PALETTE[MathUtils.rng_int(0,COLOR_PALETTE.length)];
    loading_icon.style.backgroundColor = `rgba(${c[0]},${c[1]},${c[2]},${c[3]})`;
});
