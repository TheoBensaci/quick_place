"use strict";

import { RenderObject, Renderer, load_img } from "./render.js";
function main2(){
    const renderer= new Renderer(document.querySelector("#c"));

    const program = renderer.createProgram(
        document.querySelector("#vertex-shader-2d").text,
        document.querySelector("#fragment-shader-2d").text
    );

    renderer.draw(program,[
        0.0,  0.0,
        100.0,  0.0,
        0.0,  100.0,
        0.0,  100.0,
        100.0,  0.0,
        100.0,  100.0,
        ]);
}


function main3(texture){
    const renderer= new Renderer(document.querySelector("#c"));

    const program = renderer.createProgram(
        document.querySelector("#vertex-shader-2d").text,
        document.querySelector("#fragment-shader-2d").text
    );

    renderer.clear_colors=[0,0,0,1]

    const obj = new RenderObject(program,Renderer.SHAPES.SQUARE,6,texture,{u_color : {
            val : [[0.5,0,0,1]],
            type : "4fv"
        }});
    renderer.render([obj]);
}

load_img("./img.jpeg",(img)=>{
    main3(img);
})
