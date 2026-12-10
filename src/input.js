import { load_img } from "./api.js";

export function init_input(canvas,place){
    mouse(canvas,place,document.getElementById("cursor_position"));
    keyboard(place);
}


let pan_x=0;
let pan_y=0;
let cam_x=0;
let cam_y = 0;
let panning = false;

let mouse_x=0;
let mouse_y=0;

function start_pan(place){
    pan_x = mouse_x;
    pan_y = mouse_y;
    cam_x = place.camera.x;
    cam_y = place.camera.y;
    panning=true;
}



function keyboard(place){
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
            case 17 :   // ctrl
                start_pan(place);
                break;
            case 32:    // space
                if (true){
                    load_img("./ressource/me.png",(d)=>{
                        console.log("done");
                    });
                }
                break;
        }
    });

    document.addEventListener("keyup",(e)=>{
        const speed=10;
        console.log(e);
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
            case 17:
                panning=false;
                break;
            case 32:
                if (true){
                    load_img("./ressource/me.png",(d)=>{
                        console.log("done");
                    });
                }
                break;
        }
    });
}



function mouse(canvas,place,position_label){

    canvas.addEventListener("mousedown",(e)=>{
        if(e.button === 1){
            start_pan(place);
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
        mouse_x=e.clientX;
        mouse_y=e.clientY;

        if(panning){
            const x = (pan_x-e.clientX)/place.camera.zoomLevel;
            const y = (pan_y-e.clientY)/place.camera.zoomLevel;
            place.camera.set(cam_x+x,cam_y+y)
        }

        place.move_cursor(e.clientX,e.clientY);
        position_label.innerHTML="("+place.cursor_x+", "+place.cursor_y+")";
    });

    document.addEventListener("wheel",(e)=>{
        if(e.deltaY>0){
            place.camera.zoom_out();
            return;
        }
        place.camera.zoom_in();
    });
}