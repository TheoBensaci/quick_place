import { get_cookie, set_cookie } from "./cookie.js";
import { ADMIN_TOKEN, API_PORT, API_URL, CHUNK_SIZE, DUMMY_API, FULL_IMAGE_SIZE } from "./settings.js";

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

    get_url(){
        return "http://"+window.location.hostname+":"+API_PORT;
    }

    process_chunk(chunk_data){
        chunk_data.value = chunk_data.colors;
        delete chunk_data.colors;
        return chunk_data;
    }

    is_admin(){
        return this.token === ADMIN_TOKEN;
    }

    get_request_id(){
        const date = new Date();
        return date.getTime();
    }

    async get_palette(){
        if(DUMMY_API){
            return new Promise((resolve, reject)=>{
                resolve(COLOR_PALETTE);
            });
        }
        else{
            const request = new XMLHttpRequest();
            request.open("GET", this.get_url()+"/palette");
            request.responseType = "json";
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const obj = request.response;
                    if(obj===null){
                        reject("no palette");
                        return;
                    }
                    // add alpha
                    for (let index = 0; index < obj.length; index++) {
                        obj[index].push(255);
                    }
                    resolve(obj);
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            });
        }
    }

    // from https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API
    async decompress_blob(blob) {
        const ds = new DecompressionStream("gzip");
        const decompressedStream = blob.stream().pipeThrough(ds);
        return await new Response(decompressedStream).blob();
    }

    async load_token(){
        // load token
        this.token=get_cookie("token");

        if(this.token===""){
            const request = new XMLHttpRequest();
            request.open("POST", this.get_url()+"/session");
            request.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const obj =JSON.parse(request.response);
                    this.token=obj.session_id;
                    set_cookie("token",this.token,1);
                    resolve(this.is_admin())
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            })
        }
        return new Promise((resolve, reject)=>{
            resolve(this.is_admin());
        });
    }


    async get_all_chunks(){
        if(DUMMY_API){
            return new Promise((resolve, reject)=>{
                load_img("./ressource/guns.png",(data)=>{
                    resolve([1000,1000,100,deepcopy(dumi_data)]);
                });
            })
        }
        else{
            const request = new XMLHttpRequest();
            request.open("GET", this.get_url()+"/board");
            request.responseType = "json";
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const obj = request.response;
                    if(obj===null){
                        reject("server down");
                        return;
                    }
                    for (let index = 0; index < obj.chunks.length; index++) {
                        this.process_chunk(obj.chunks[index]);
                    }
                    resolve([obj.chunks_width,obj.chunks_height,obj.chunk_size,obj.chunks]);
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            });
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
            const request = new XMLHttpRequest();
            request.open("GET", this.get_url()+"/chunks");
            request.responseType = "json";
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const obj = request.response;
                    if(obj===null){
                        reject("server down");
                        return;
                    }
                    resolve(obj.hashes);
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            });
        }

    }

    async get_chunk(id){
        if(DUMMY_API){
            return new Promise((resolve,reject) => {
                resolve(deepcopy(dumi_data[id]));
            });
        }
        else{
            const request = new XMLHttpRequest();
            request.open("GET", this.get_url()+"/chunks/"+id);
            request.responseType = "json";
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const obj = request.response;
                    if(obj===null){
                        reject("server down");
                        return;
                    }
                    // change
                    resolve(this.process_chunk(obj));
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send();
            });
        }
    }

    async set_pixel(x,y,color_id){
        if(this.click_request_resolve){
            this.click_request_resolve=false;
            this.click_request_id=this.get_request_id();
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
            request.open("POST", this.get_url()+"/pixels");
            request.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    const status = request.status;
                    this.click_request_resolve=true;
                    if(status === 200){
                        resolve(true);
                        return;
                    }

                    // invalide token -> re login
                    if(status === 401){
                        this.logout();
                        return;
                    }
                    resolve(false);
                });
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


    async op_clear(){
        if(DUMMY_API){
            dumi_data=clear_chunks(23,dumi_data[0].hash+1);
            return new Promise((resolve,reject)=>{
                resolve(true);
            });
        }
        else{
            const request = new XMLHttpRequest();
            request.open("POST", this.get_url()+"/admin/reset");
            request.setRequestHeader("X-Admin-Token", this.token);
            return new Promise((resolve, reject)=>{
                request.addEventListener("load", () => {
                    resolve(true);
                });
                request.addEventListener("error", () => reject("XHR error"));
                request.send(JSON.stringify({
                    session_id: this.token
                }));
            })
        }

    }

    async op_timelaps(){
        fetch(this.get_url()+"/admin/history",{
            method : "GET",
            headers:{
                "X-Admin-Token": this.token
            }
        })
            .then(response => response.blob())
            .then(blob => {
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = filename;
                link.click();
            })
            .catch(console.error);
    }

    logout(){
        set_cookie("token","");
        window.location.reload();
    }
}

