"use strict";

import { RenderObject, Renderer, create_textures_from_images } from "./render.js";
import { Ressource, RessourceType } from "./ressource.js";

const renderer= new Renderer(document.querySelector("#c"));


let mx = 100;
let my = 100;


function main3(time){
    renderer.clear_colors=[0,0,0,1];
    const obj = new RenderObject("default_prog2",Renderer.SHAPES.SQUARE,"test",{
        u_color : {
            val : [[0.5,0,0,1]],
            type : "4fv"
        },
        u_translate :{
            val:[mx,my],
            type : "2f"
        }
    });

    const obj2 = new RenderObject("time_shader",Renderer.SHAPES.SQUARE,"no_ai",{
        u_color : {
            val : [[0.5,0,0,1]],
            type : "4fv"
        },
        u_translate :{
            val:[mx,my],
            type : "2f"
        },
        u_time:{
            val:[time*0.001],
            type:"1f"
        }
    });
    renderer.render([obj,obj2]);
    requestAnimationFrame(main3);
}

function compile_programmes(gl){
    const raw_progs=Ressource.get_all(RessourceType.Program);
    for (const iterator of raw_progs) {
        Ressource.set(iterator.key,iterator.value.compile(gl),RessourceType.Program);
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
        raw_program("default_prog","/shader/default"),
        raw_program("default_prog2","/shader/classic_sprite"),
        raw_program("time_shader","/shader/classic_time")
    ],
    ()=>{
        compile_programmes(renderer.gl);
        create_textures_from_images(renderer.gl);
        requestAnimationFrame(main3);
    }
);


//document.onmousemove = (e)=>{
//    mx=e.clientX;
//    my=e.clientY;
//}