"use strict";

import { RenderObject, Renderer } from "./render.js";
import { Ressource, RessourceType } from "./ressource.js";

const renderer= new Renderer(document.querySelector("#c"));


let mx = 0;
let my=0;

function main3(){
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
    const obj2 = new RenderObject("default_prog2",Renderer.SHAPES.SQUARE,"test",{
        u_color : {
            val : [[0.5,0,0,1]],
            type : "4fv"
        },
        u_translate :{
            val:[mx+100,my],
            type : "2f"
        }
    });
    renderer.render([obj,obj2]);
    requestAnimationFrame(main3);
}

function compile_programmes(gl){
    const raw_progs=Ressource.get_all(RessourceType.RawProgram);
    for (const iterator of raw_progs) {
        Ressource.set(iterator.key,iterator.value.compile(gl),RessourceType.Program);
    }
}

function raw_program(name, source){
    return {name : name,type : RessourceType.RawProgram, src : [source+".vert",source+".frag"]}
}

Ressource.load(
    [
        {name : "test",type : RessourceType.Image, src : "./img.jpeg"},
        raw_program("default_prog","/shader/default"),
        raw_program("default_prog2","/shader/classic_sprite")
    ],
    ()=>{
        compile_programmes(renderer.gl);
        console.log(Ressource.map())

        requestAnimationFrame(main3);
    }
);


document.onmousemove = (e)=>{
    mx=e.clientX;
    my=e.clientY;
}