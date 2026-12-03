"use strict";

import { RenderObject, Renderer} from "./render.js";
import { Ressource, RessourceType } from "./ressource.js";
import {TM2D, image_to_texture} from "./render-utils.js";
import { Camera } from "./camera.js";
import { Place } from "./place.js";

const renderer= new Renderer(document.querySelector("#c"));


let mx = 100;
let my = 100;


const place = new Place(renderer);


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
        raw_program("default","/shader/default"),
        raw_program("default_prog2","/shader/classic_sprite"),
        raw_program("transform","/shader/transfrom_sprite"),
        raw_program("time_shader","/shader/classic_time")
    ],
    ()=>{
        compile_programmes(renderer.gl);
        create_textures(renderer.gl);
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
            place.camera.zoom_in(0.2);
            break;
        case 50:
            place.camera.zoom_out(0.2);
            break;
        case 32 :
            place.compute_textures();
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
});

document.addEventListener("wheel",(e)=>{
    if(e.deltaY>0){
        place.camera.zoom_out();
        return;
    }
    place.camera.zoom_in();
});