export class Camera{
    constructor(canvas){
        this.x=0;
        this.y=0;
        this.zoomLevel = 1;
        this.canvas = canvas;

        this.move_speed
    }

    move(x,y){
        this.x+=x;
        this.y+=y;
    }

    zoom_in(amount){
        this.zoomLevel+=amount;
    }

    zoom_out(amount){
        this.zoomLevel-=amount;
    }

    reset_zoom(){
        this.zoomLevel=1;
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