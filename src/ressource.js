import { RawProgram, Renderer } from "./render.js";

export class Ressource{
    static #map = {};
    static #loadGestion = {
        n_ok : 0,
        n : 0,
        on_load_callback : ()=>{}
    }

    /**
     *
     * @param {*} objs
     * obj = {
     *  name : String,
     *  type : RessourceType,
     *  src : String
     * }
     */
    static load(objs,load_callback){
        this.#loadGestion.on_load_callback = load_callback;
        for (const iterator of objs) {
            this.#loadGestion.n++;
            iterator.type(iterator.src,(result)=>{
                this.#map[iterator.name] = {value:result, type : iterator.type};
                this.#loadGestion.n_ok++;
                if(this.#loadGestion.n_ok === this.#loadGestion.n){
                    this.#loadGestion.on_load_callback();
                }
            });
        }
    }

    static get(name){
        const result = this.#map[name];
        return result?result.value:null;
    }

    static get_all(type){
        const result=[];
        for (const key in this.#map) {
            if (Object.hasOwnProperty.call(this.#map, key)) {
                const element = this.#map[key];
                if(element.type === type){
                    result.push({key : key, value : element.value});
                }
            }
        }
        return result;
    }

    static set(name, value,type){
        this.#map[name] = {value:value,type:type};
    }

    static map(){
        return this.#map;
    }
}


export const RessourceType = Object.freeze({
    Image : (src, callback) => {
        const image = new Image();
        image.src = src;
        image.onload = ()=>{callback(image);}
    },
    Text : (src,callback) => {
        const req = new XMLHttpRequest();
        req.onload = function () {
            callback(this.responseText);
        }
        req.open("GET", src);
        req.send();
    },
    Program:(src,callback) => {
        RessourceType.Text(src[0],(vertex_source) => {
            RessourceType.Text(src[1],(fragment_source)=>{
                callback(new RawProgram(vertex_source,fragment_source));
            })
        })
    },
    Audio : (src,callback) => {
        callback(new Audio(src));
    }
});