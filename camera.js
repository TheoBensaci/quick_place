export class Camera{
    constructor(){
        this.x=0;
        this.y=0;
        this.zoomLevel = 1;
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
}