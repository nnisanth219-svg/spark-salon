// Small deterministic asset renderer: one outlined S shared by SVG and all raster sizes.
// No font dependencies, remote image services or platform-specific binaries.
type Point = readonly [number, number]
function outline(): Point[] {
  const points: Point[] = [[45, 11]]
  let current: Point = [45, 11]
  function line(x: number, y: number) { current = [x, y]; points.push(current) }
  function curve(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    const [sx, sy] = current
    for (let step = 1; step <= 20; step++) {
      const t = step / 20, u = 1 - t
      points.push([u*u*u*sx + 3*u*u*t*x1 + 3*u*t*t*x2 + t*t*t*x, u*u*u*sy + 3*u*u*t*y1 + 3*u*t*t*y2 + t*t*t*y])
    }
    current = [x, y]
  }
  line(45,23); line(42,23); curve(40,15,36,13,31,13); curve(25,13,22,16,22,20); curve(22,25,27,27,33,29); curve(42,32,47,36,47,44); curve(47,53,40,57,31,57); curve(25,57,21,55,18,53); line(18,40); line(21,40); curve(23,49,27,53,33,53); curve(39,53,42,50,42,46); curve(42,41,37,39,30,36); curve(21,33,17,29,17,22); curve(17,13,23,8,32,8); curve(37,8,41,10,45,11)
  return points
}
function join(parts: Uint8Array[]) { const result=new Uint8Array(parts.reduce((sum,p)=>sum+p.length,0)); let at=0; for(const part of parts){result.set(part,at);at+=part.length}return result }
function u32(value:number){return new Uint8Array([value>>>24,(value>>>16)&255,(value>>>8)&255,value&255])}
function crc(bytes:Uint8Array){let c=0xffffffff;for(const byte of bytes){c^=byte;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(type:string,data:Uint8Array){const body=join([new TextEncoder().encode(type),data]);return join([u32(data.length),body,u32(crc(body))])}
export function faviconPng(size:number):Uint8Array {
  const points=outline(), rows=new Uint8Array(size*(1+size*3)), coverage=new Uint8Array(size*size); let offset=0
  // Supersampled scanline fill keeps even the home-screen icon inexpensive on Workers.
  const samples=size*4
  for(let sampleY=0;sampleY<samples;sampleY++){
    const y=(sampleY+.5)*64/samples, intersections:number[]=[]
    for(let i=0,j=points.length-1;i<points.length;j=i++){
      const a=points[i],b=points[j]
      if((a[1]>y)!==(b[1]>y))intersections.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))
    }
    intersections.sort((a,b)=>a-b)
    for(let i=0;i+1<intersections.length;i+=2){
      const start=Math.max(0,Math.ceil(intersections[i]*samples/64-.5)),end=Math.min(samples,Math.ceil(intersections[i+1]*samples/64-.5))
      for(let x=start;x<end;x++)coverage[Math.floor(sampleY/4)*size+Math.floor(x/4)]++
    }
  }
  for(let y=0;y<size;y++){
    rows[offset++]=0
    for(let x=0;x<size;x++){
      const alpha=coverage[y*size+x]/16
      rows[offset++]=Math.round(21+(199-21)*alpha);rows[offset++]=Math.round(21+(173-21)*alpha);rows[offset++]=Math.round(19+(124-19)*alpha)
    }
  }
  const blocks:Uint8Array[]=[new Uint8Array([0x78,0x01])]
  for(let start=0;start<rows.length;start+=65535){const block=rows.subarray(start,start+65535),length=block.length;blocks.push(new Uint8Array([start+length===rows.length?1:0,length&255,length>>>8,(~length)&255,((~length)>>>8)&255]),block)}
  let a=1,b=0;for(const byte of rows){a=(a+byte)%65521;b=(b+a)%65521}blocks.push(u32(((b<<16)|a)>>>0))
  return join([new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',join([u32(size),u32(size),new Uint8Array([8,2,0,0,0])])),chunk('IDAT',join(blocks)),chunk('IEND',new Uint8Array())])
}
export function faviconIco():Uint8Array {
  const images=[faviconPng(16),faviconPng(32)], directory=new Uint8Array(38),view=new DataView(directory.buffer)
  view.setUint16(2,1,true);view.setUint16(4,2,true)
  let offset=directory.length
  images.forEach((image,index)=>{const at=6+index*16;directory[at]=index===0?16:32;directory[at+1]=directory[at];view.setUint16(at+4,1,true);view.setUint16(at+6,32,true);view.setUint32(at+8,image.length,true);view.setUint32(at+12,offset,true);offset+=image.length})
  return join([directory,...images])
}
export function iconResponse(bytes:Uint8Array,type:string){return new Response(new Uint8Array(bytes).buffer,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}})}
