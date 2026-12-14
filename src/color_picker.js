import { COLOR_PALETTE } from "./api.js";

export class ColorPicker{
    constructor(color_picker_holder,color_container,colors){
        this.color_index = -1;
        this.color_selectors=[];
        this.colors=colors;

        this.color_picker_holder=color_picker_holder;

        this.on_color_selected=(index) =>{};
        this.on_color_validated=(index) =>{};


        // init color
        for (const iterator of this.colors) {
            const id = this.color_selectors.length;
            const el = document.createElement("div");
            el.className="color";
            el.style.backgroundColor  = `rgba(${iterator[0]},${iterator[1]},${iterator[2]},${iterator[3]})`;

            el.addEventListener("click",(e)=>{
                this.select_color(id);
            });

            this.color_selectors.push(el);
            color_container.appendChild(el);
        }

        this.unlock_colors();
    }




    select_color(id){
        this.color_index = id;
        this.on_color_selected(id);
        for (const iterator of this.color_selectors) {
            iterator.classList.remove("color_active");
        }
        if(id>=0){
            this.color_selectors[id].classList.add("color_active");
        }
    }

    toggle_cooldown(state){
        if(state){
            this.color_picker_holder.classList.add("cooldown");
        }
        else{
            this.color_picker_holder.classList.remove("cooldown");
        }
    }

    lock_colors(){
        for (const iterator of this.color_selectors) {
            iterator.classList.remove("color_enable");
        }
    }

    unlock_colors(){
        for (const iterator of this.color_selectors) {
            iterator.classList.add("color_enable");
        }
    }

    toggle_color_picker(state){
        if(state){
            this.color_picker_holder.classList.remove("hide");
            return;
        }
        this.color_picker_holder.classList.add("hide");
        this.select_color(-1);
    }
}