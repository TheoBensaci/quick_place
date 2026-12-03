import { MathUtils } from "./math-utils.js";

const MIN_ZOOM_LEVEL = 0.5;
const MAX_ZOOM_LEVEL = 100;

const ZOOM_STRENGHT = 0.02;
export class Camera{
    #zoomT;

    constructor(canvas,limits){
        this.x=0;
        this.y=0;
        this.#zoomT=0.25;
        this.zoomLevel = 0;
        this.zoom(this.#zoomT);
        this.canvas = canvas;
        this.max_limite=limits
    }

    move(x,y){
        this.set(this.x+x, this.y+y);
    }

    set(x,y){
        this.x = MathUtils.clamp(x,this.max_limite[0],this.max_limite[1]);
        this.y = MathUtils.clamp(y,this.max_limite[2],this.max_limite[3]);
    }

    zoom_in(){
        this.zoom(MathUtils.clamp(this.#zoomT+ZOOM_STRENGHT,0,1));
    }

    zoom_out(){
        this.zoom(MathUtils.clamp(this.#zoomT-ZOOM_STRENGHT,0,1));
    }

    zoom(t){
        this.#zoomT=t;
        this.zoomLevel = MathUtils.log_lerp(MIN_ZOOM_LEVEL,MAX_ZOOM_LEVEL,t);
    }

    reset_zoom(){
        this.zoom(0.25);
    }

    get_tranform_matrix(){
        const w = this.canvas.width/2;
        const h = this.canvas.height/2;
        const x = this.x * this.zoomLevel;
        const y = this.y * this.zoomLevel;
        return [
            this.zoomLevel,0,0,
            0,this.zoomLevel,0,
            w-x,h-y,1
        ];
    }
}