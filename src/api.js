import { API_URL, CHUNK_SIZE, DUMMY_API, FULL_IMAGE_SIZE } from "./settings.js";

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
function clear_chunks(value = 23,default_hash=0){
    const c=[];
    for (let index = 0; index < FULL_IMAGE_SIZE*FULL_IMAGE_SIZE; index++) {
        const data=[];
        for (let index = 0; index < CHUNK_SIZE*CHUNK_SIZE; index++) {
            data.push(value);
        }
        c[index] = {value:data,hash:default_hash};
    }
    return c;
}

function create_replay(n){
    const result = [];
    for (let index = 0; index < n; index++) {
        result.push(clear_chunks(index%COLOR_PALETTE.length)[0]);
    }
    return result;
}


let dumi_data = clear_chunks();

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
            dumi_data[chunk_id].hash++;
            dumi_data[chunk_id].value[p]=get_color_in_pallet(
                [
                    data[pixel_id+0],data[pixel_id+1],
                    data[pixel_id+2],data[pixel_id+3]
                ]);
        }
        callback(dumi_data[0]);
    }
}

function deepcopy(array){
    return JSON.parse(JSON.stringify(array))
}


export class API{

    constructor(){
        this.token="";
        this.click_request_id=0;
        this.click_request_resolve=true;
    }

    async load_token(){
        // load token
        this.token="token";
        return new Promise((resolve, reject)=>{
            resolve(true); // operator or not
        });
    }


    async get_all_chunks(){
        if(DUMMY_API){
            return new Promise((resolve, reject)=>{
                load_img("./ressource/guns.png",(data)=>{
                    setTimeout(()=>{
                        resolve(deepcopy(dumi_data));
                    },2000);
                });
            })
        }
        else{
            const request = new XMLHttpRequest();
            request.open("GET", API_URL+"/board");
            request.responseType = "json";
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => resolve(request.response));
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            })
        }
    }

    async get_hashs(){
        if(DUMMY_API){
            const r = [];
            for (const h of dumi_data){
                r.push(h.hash);
            }
            return new Promise((resolve,reject) => {
                resolve(r);
            });
        }
        else{
            // TODO
        }

    }

    async get_chunk(id){
        if(DUMMY_API){
            return new Promise((resolve,reject) => {
                resolve(deepcopy(dumi_data[id]));
            });
        }
        else{
            // TODO
        }
    }

    async set_pixel(x,y,color_id){
        if(this.click_request_resolve){
            this.click_request_resolve=false;
            this.click_request_id++;
        }
        if(DUMMY_API){
            const cx= Math.floor(x/CHUNK_SIZE);
            const cy= Math.floor(y/CHUNK_SIZE);
            const chunck_id = cx + cy*FULL_IMAGE_SIZE;
            const pixel_id = (x-cx*CHUNK_SIZE) + (y-cy*CHUNK_SIZE)*CHUNK_SIZE;
            dumi_data[chunck_id].value[pixel_id]=color_id;
            return new Promise((resolve,reject) => {
                setTimeout(()=>{
                    this.click_request_resolve=true;
                    resolve(true);
                },2000);
            });

        }
        else{
            const request = new XMLHttpRequest();
            request.open("POST", API_URL+"/pixels");
            xhr.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => resolve(request.response));
                request.addEventListener("error", () => reject("XHR error"));
                request.send(JSON.stringify({
                    request_id: this.click_request_id,
                    session_id: this.token,
                    x: x,
                    y: y,
                    color: color_id
                }));
            })
        }
    }

    async get_replay(){
        return new Promise((resolve,reject)=>{
            resolve(create_replay(100));
        });
    }


    async op_clear(){
        if(DUMMY_API){
            dumi_data=clear_chunks(23,dumi_data[0].hash+1);
            return new Promise((resolve,reject)=>{
                resolve(true);
            });
        }
        else{
            // TODO
        }

    }

    async op_timelaps(){
        const url = "https://pbs.twimg.com/media/HZE6_t4awAALpTV?format=jpg&name=medium";
        const filename="img.jpg";
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = filename;
                link.click();
            })
            .catch(console.error);
    }
}

