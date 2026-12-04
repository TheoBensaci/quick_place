"use strict";

import { RenderObject, Renderer} from "./src/render.js";
import { Ressource, RessourceType } from "./src/ressource.js";
import {TM2D, image_to_texture} from "./src/render-utils.js";
import { Camera } from "./src/camera.js";
import { Place } from "./src/place.js";
import { MathUtils } from "./src/math-utils.js";
import { COLOR_PALETTE } from "./src/api.js";

const renderer= new Renderer(document.querySelector("#c"));


let mx = 100;
let my = 100;


const place = new Place(renderer);

const pos_label = document.getElementById("cursor_position");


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
function create_textures(gl){
    for (const value of Ressource.get_all(RessourceType.Image)) {
        const img = value.value;
        const key = value.key;
        const tex = image_to_texture(gl,img);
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
        {name : "test_sound", type : RessourceType.Audio, src : "./test_sound.mp3"},
        raw_program("transform","/shader/transfrom_sprite"),
        raw_program("background","/shader/background"),
        raw_program("cursor","/shader/cursor")
    ],
    ()=>{
        compile_programmes(renderer.gl);
        create_textures(renderer.gl);

        place.clear_chunks();

        console.log(MathUtils.rng(),MathUtils.rng(2),MathUtils.rng(20,30))

        requestAnimationFrame(main);
    }
);


//document.onmousemove = (e)=>{
//    mx=e.clientX;
//    my=e.clientY;
//}

// input gestion

document.addEventListener("keydown",(e)=>{
    console.log(e);
    switch(e.keyCode){
        case 87:
            place.camera.move(0,20);
            break;
        case 83:
            place.camera.move(0,-20);
            break;
        case 68:
            place.camera.move(-20,0);
            break;
        case 65:
            place.camera.move(20,0);
            break;
        case 49:
            place.camera.zoom_in();
            break;
        case 50:
            place.camera.zoom_out();
            break;
        case 32 :
            test();
            break;
    }
    console.log(place.camera.x,place.camera.y);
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


window.addEventListener("mousedown",(e)=>{
    if(e.button === 1){
        start_pan(e.clientX,e.clientY);
    }
    if(e.button === 0){
        const ids = place.cursor_pos_to_chunk_pixel(place.cursor_x,place.cursor_y);
        const chunk = place.chuncks[ids[0]];
        chunk[ids[1]] = 2;
        place.set_chunk(ids[0],chunk);
    }
});

window.addEventListener("mouseup",(e)=>{
    if(e.button === 1){
        panning=false;
    }
});


document.addEventListener("mousemove",(e)=>{
    if(panning){
        const x = (pan_x-e.clientX)/place.camera.zoomLevel;
        const y = (pan_y-e.clientY)/place.camera.zoomLevel;
        place.camera.set(cam_x+x,cam_y+y)
    }

    place.set_cursor_pos(e.clientX,e.clientY);
    const ids = place.cursor_pos_to_chunk_pixel(place.cursor_x,place.cursor_y);
    pos_label.innerHTML="("+place.cursor_x+", "+place.cursor_y+") | " +ids[0] +" | "+ids[1];
});

document.addEventListener("wheel",(e)=>{
    if(e.deltaY>0){
        place.camera.zoom_out();
        return;
    }
    place.camera.zoom_in();
});



function test(){
    const d =[];
    for (let index = 0; index < 100 * 100; index++) {
        d.push(MathUtils.rng_int(0,COLOR_PALETTE.length));
    }
    place.set_chunk(0,d);
}