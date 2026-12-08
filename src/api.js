import { CHUNK_SIZE, FULL_IMAGE_SIZE } from "./settings.js";

export const COLOR_PALETTE=[
    [190,0,57,255],
    [255,69,0,255],
    [255,168,0,255],
    [255,214,53,255],
    [0,163,104,255],
    [0,204,120,255],
    [126,237,86,255],
    [0,117,111,255],
    [0,158,170,255],
    [36,80,164,255],
    [54,144,234,255],
    [81,233,244,255],
    [73,58,193,255],
    [106,92,255,255],
    [129,30,159,255],
    [180,74,192,255],
    [255,56,129,255],
    [255,153,170,255],
    [109,72,47,255],
    [156,105,38,255],
    [0,0,0,255],
    [137,141,144,255],
    [212,215,217,255],
    [255,255,255,255],
]



export class API{

    constructor(){
        this.token="";
        this.chuncks = [];
        this.hashs=[];
    }

    load_token(callback){

    }

    #clear_chunks(){
        for (let index = 0; index < FULL_IMAGE_SIZE*FULL_IMAGE_SIZE; index++) {
            const data=[];
            for (let index = 0; index < CHUNK_SIZE*CHUNK_SIZE; index++) {
                data.push(COLOR_PALETTE.length-1);
            }
            this.chuncks[index] = data
        }
    }

    get_map(callback){
        this.#clear_chunks();
        callback(this.chuncks);
    }

    async get_hashs(){
        return new Promise((resolve) => {
            resolve([]);
        });
    }

    get_chunk(id,callback){
        // todo
    }

    set_pixel(chunck_id,pixel_id,color_id,callback){
        this.chuncks[chunck_id][pixel_id]=color_id;
        callback(this.chuncks[chunck_id],chunck_id);
    }
}

