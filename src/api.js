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
];


function get_color_in_pallet(rgba){
    let min_score=260100; // 4(255²)
    let min_index=-1;
    for (let c = 0; c < COLOR_PALETTE.length; c++) {

        let v = 0;
        for (let j = 0; j < 4; j++) {
            v+=Math.pow((COLOR_PALETTE[c][j] - rgba[j]),2);
        }
        if(v<min_score){
            min_index=c;
            min_score=v;
        }
    }
    return min_index;
}

// dummy
let chuncks=[];
let hashs=[];

export function clear_chunks(){
    for (let index = 0; index < FULL_IMAGE_SIZE*FULL_IMAGE_SIZE; index++) {
        const data=[];
        for (let index = 0; index < CHUNK_SIZE*CHUNK_SIZE; index++) {
            data.push(COLOR_PALETTE.length-1);
        }
        chuncks[index] = data
        hashs[index] = 0;
    }
    console.log(chuncks);
}

clear_chunks();

export function load_img(src,callback){
    const canvas = document.createElement("canvas");
    const img = new Image();
    img.src=src;
    img.onload=()=>{
        canvas.width=img.width;
        canvas.height=img.height;
        const c = canvas.getContext("2d");
        c.drawImage(img,0,0);
        // load img
        let data = c.getImageData(0,0,img.width,img.height).data;
        for (let index = 0; index < img.width*img.height; index++) {
            const pixel_id = index * 4;
            const x = index % img.width;
            const y = Math.floor(index / img.width);
            const chunk_x = Math.floor(x/CHUNK_SIZE);
            const chunk_y = Math.floor(y/CHUNK_SIZE);

            const chunk_id = chunk_x + chunk_y * FULL_IMAGE_SIZE;//x + y * FULL_IMAGE_SIZE;
            const p = x % CHUNK_SIZE + ( y % CHUNK_SIZE )*CHUNK_SIZE;
            hashs[chunk_id]++;
            chuncks[chunk_id][p]=get_color_in_pallet(
                [
                    data[pixel_id+0],data[pixel_id+1],
                    data[pixel_id+2],data[pixel_id+3]
                ]);
        }
        callback(chuncks);
    }
}

function deepcopy(array){
    return JSON.parse(JSON.stringify(array))
}



export class API{

    constructor(){
        this.token="";
    }

    async load_token(){

    }


    async get_all_chunks(){
        return new Promise((resolve, reject)=>{
            load_img("./ressource/guns.png",(data)=>{
                resolve([deepcopy(chuncks),deepcopy(hashs)]);
            });
        })
    }

    async get_hashs(){
        return new Promise((resolve,reject) => {
            resolve(deepcopy(hashs));
        });
    }

    async get_chunk(id){
        // todo
        return new Promise((resolve,reject) => {
            resolve([chuncks[id],hashs[id]]);
        });
    }

    async set_pixel(chunck_id,pixel_id,color_id){
        chuncks[chunck_id][pixel_id]=color_id;
        hashs[chunck_id]++;
        return new Promise((resolve,reject) => {
            resolve([chuncks[chunck_id].slice(),chunck_id,hashs[chunck_id]]);
        });
    }
}

