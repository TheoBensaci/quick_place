"use strict";

import { Renderer} from "./src/render.js";
import { Ressource, RessourceType } from "./src/ressource.js";
import { image_to_texture} from "./src/render-utils.js";
import { Place } from "./src/place.js";
import { API, clear_chunks, load_img } from "./src/api.js";
import { ColorPicker } from "./src/color_picker.js";
import { UPDATE_INTERVAL } from "./src/settings.js";

const canvas = document.querySelector("#c");
const renderer= new Renderer(canvas);
const color_picker=new ColorPicker(document.getElementById("color_picker"),document.getElementById("color_container"));
const place = new Place(renderer,color_picker);

const pos_label = document.getElementById("cursor_position");

const api = new API();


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

Ressource.load(
    [
        {name : "test",type : RessourceType.Image, src : "./img.jpeg"},
        {name : "no_ai", type : RessourceType.Image, src : "./.NO_AI/no_ai_1.png"},
        {name : "cursor_texture", type : RessourceType.Image, src : "./ressource/cursor.png"},
        {name : "test_sound", type : RessourceType.Audio, src : "./ressource/test_sound.mp3"},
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
        api.get_all_chunks().then(([chunks,hashs])=>{
            place.set_all_chunks(chunks,hashs);
        });

        api.get_hashs().then(data=>{console.log(data)});
        requestAnimationFrame(main);
    }
);



// input gestion

document.addEventListener("keydown",(e)=>{
    const speed=10;
    switch(e.keyCode){
        case 87:
            place.camera.move(0,-speed);
            break;
        case 83:
            place.camera.move(0,speed);
            break;
        case 68:
            place.camera.move(speed,0);
            break;
        case 65:
            place.camera.move(-speed,0);
            break;
        case 49:
            place.camera.zoom_in();
            break;
        case 50:
            place.camera.zoom_out();
            break;
        case 32:
            if (true){
                load_img("./ressource/peak.jpg",(d)=>{
                });
            }
            break;
    }
});

let pan_x=0;
let pan_y=0;
let cam_x=0;
let cam_y = 0;
let panning = false;

function start_pan(x,y){
    pan_x = x;
    pan_y = y;
    cam_x = place.camera.x;
    cam_y = place.camera.y;
    panning=true;
}


canvas.addEventListener("mousedown",(e)=>{
    if(e.button === 1){
        start_pan(e.clientX,e.clientY);
    }
    if(e.button === 0){
        place.lock_cursor(e.clientX,e.clientY);
    }
    if(e.button === 2){
        place.unlock_cursor();
    }
});

document.addEventListener("mouseup",(e)=>{
    if(panning && e.button === 1){
        panning=false;
    }
});


canvas.addEventListener("mousemove",(e)=>{
    if(panning){
        const x = (pan_x-e.clientX)/place.camera.zoomLevel;
        const y = (pan_y-e.clientY)/place.camera.zoomLevel;
        place.camera.set(cam_x+x,cam_y+y)
    }

    place.move_cursor(e.clientX,e.clientY);
    pos_label.innerHTML="("+place.cursor_x+", "+place.cursor_y+")";
});

document.addEventListener("wheel",(e)=>{
    if(e.deltaY>0){
        place.camera.zoom_out();
        return;
    }
    place.camera.zoom_in();
});


document.getElementById("OK_bnt").onclick=(e)=>{
    const ids = place.cursor_pos_to_chunk_pixel(place.cursor_x,place.cursor_y);
    api.set_pixel(ids[0],ids[1],color_picker.color_index).then(([data,id,hash])=>{
        place.set_chunk(id,data,hash);
        place.unlock_cursor();
    });
};

document.getElementById("CANCEL_bnt").onclick=(e)=>{
    place.unlock_cursor();
};


const interval = setInterval(()=>{
    api.get_hashs().then(hashs=>{
        const result = place.get_outdated_chunks(hashs);
        for(const r of result){
            api.get_chunk(r).then(([data,hash])=>{
                place.set_chunk(r,data,hash);
            });
        }
    });
},UPDATE_INTERVAL);
