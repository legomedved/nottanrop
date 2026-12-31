const tf=require('@tensorflow/tfjs');const wasm=require('@tensorflow/tfjs-backend-wasm');const fs=require('fs'),path=require('path');
class MB extends tf.layers.Layer{constructor(c){super({});this.beta=(c&&c.beta)||0.2}call(i){return tf.mul(Array.isArray(i)?i[0]:i,this.beta)}static get className(){return 'MultiplyBeta'}}
class PS extends tf.layers.Layer{computeOutputShape(s){return[s[0],s[1]&&s[1]*3,s[2]&&s[2]*3,3]}call(i){return tf.depthToSpace(Array.isArray(i)?i[0]:i,3,'NHWC')}static get className(){return 'PixelShuffle3x'}}
tf.serialization.registerClass(MB);tf.serialization.registerClass(PS);
(async()=>{const [,,inn,ut,W,H,del,av]=process.argv;const w=+W,h=+H;
wasm.setWasmPaths(path.dirname(require.resolve('@tensorflow/tfjs-backend-wasm/package.json'))+'/dist/');await tf.setBackend('wasm');await tf.ready();
const D=path.join(__dirname,'node_modules/@upscalerjs/esrgan-thick/models/x3/');const j=JSON.parse(fs.readFileSync(D+'model.json'));
const wd=Buffer.concat(j.weightsManifest[0].paths.map(p=>fs.readFileSync(D+p)));
const m=await tf.loadLayersModel(tf.io.fromMemory({modelTopology:j.modelTopology,weightSpecs:j.weightsManifest[0].weights,weightData:wd.buffer.slice(wd.byteOffset,wd.byteOffset+wd.length)}));
const px=new Uint8Array(fs.readFileSync(inn));const T=96,P=12;const out=new Uint8Array(w*h*27);const src=tf.tensor3d(px,[h,w,3],'float32');
const tiles=[];for(let y=0;y<h;y+=T)for(let x=0;x<w;x+=T)tiles.push([x,y]);const t0=Date.now();
for(let n=+del;n<tiles.length;n+=+av){const[x,y]=tiles[n];const x0=Math.max(0,x-P),y0=Math.max(0,y-P),x1=Math.min(w,x+T+P),y1=Math.min(h,y+T+P);
const r=tf.tidy(()=>{const i=src.slice([y0,x0,0],[y1-y0,x1-x0,3]).expandDims(0).div(255);return m.predict(i).clipByValue(0,1).mul(255).squeeze([0]).round()});
const d=await r.data(),rw=r.shape[1];r.dispose();const ex=Math.min(w,x+T),ey=Math.min(h,y+T);
for(let yy=y*3;yy<ey*3;yy++)for(let xx=x*3;xx<ex*3;xx++)for(let c=0;c<3;c++)out[(yy*w*3+xx)*3+c]=d[((yy-y0*3)*rw+(xx-x0*3))*3+c];
if(n<2*av)console.log(n,'/',tiles.length,Date.now()-t0,'ms')}
fs.writeFileSync(ut+'.'+del,out)})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)})
