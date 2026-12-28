import type { OcrDetectedBox } from './scannedPageOcr';
import { isRtlDominant } from './bidiText';

// Project dark pixels onto rows at candidate angles. Horizontal text produces
// sharp peaks; avoid rotating sparse diagrams or pages with weak evidence.
export function rotationEstimate(points: [number,number][], auto=true) {
  if (points.length<90) return 0;
  let best=0, peak=0, baseline=0;
  const bins=new Uint32Array(2048);
  for (const base of auto ? [0,90] : [0]) {
    for (let d=-6;d<=6;d+=.5) {
      const angle=base+d, rad=angle*Math.PI/180;
      const c=Math.cos(rad),s=Math.sin(rad);
      bins.fill(0);
      let score=0;
      for (const [x,y] of points) {
        const row=Math.round(x*s+y*c)+1024;
        if (row<0 || row>=bins.length) continue;
        score+=2*bins[row]+1;
        bins[row]++;
      }
      if (!angle) baseline=score;
      if (score>peak) { peak=score; best=angle; }
    }
  }
  return baseline>0 && peak>baseline*1.075 ? best : 0;
}

export function prepareScan(source:HTMLCanvasElement,rotation:'auto'|number,deskew=true) {
  const thumb=document.createElement('canvas');
  const factor=Math.min(1,540/Math.max(source.width,source.height));
  thumb.width=Math.max(1,Math.round(source.width*factor)); thumb.height=Math.max(1,Math.round(source.height*factor));
  const ctx=thumb.getContext('2d')!;
  ctx.drawImage(source,0,0,thumb.width,thumb.height);
  const pixels=ctx.getImageData(0,0,thumb.width,thumb.height).data;
  const points:[number,number][]=[];
  for (let i=0;i<pixels.length;i+=4) {
    if (pixels[i]+pixels[i+1]+pixels[i+2]<525) points.push([i/4%thumb.width,Math.floor(i/4/thumb.width)]);
  }
  const raw=points.length>thumb.width*thumb.height*.4 ? 0 : rotationEstimate(points);
  const estimate=deskew?raw:Math.round(raw/90)*90;
  const angle=rotation==='auto'?estimate:rotation+estimate-Math.round(estimate/90)*90;
  const radians=angle*Math.PI/180;
  const c=Math.abs(Math.cos(radians)),s=Math.abs(Math.sin(radians));
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(source.width*c+source.height*s);
  canvas.height=Math.ceil(source.width*s+source.height*c);
  const draw=canvas.getContext('2d')!;
  draw.fillStyle='white'; draw.fillRect(0,0,canvas.width,canvas.height);
  draw.translate(canvas.width/2,canvas.height/2);
  draw.rotate(radians);
  draw.translate(-source.width/2,-source.height/2);
  draw.drawImage(source,0,0);
  const inverse=draw.getTransform().inverse();
  function original(box:OcrDetectedBox) {
    const corners=[box.x,box.x+box.width].flatMap((x)=>[box.y,box.y+box.height].map((y)=>inverse.transformPoint({x,y})));
    const xs=corners.map((p)=>p.x),ys=corners.map((p)=>p.y);
    return {...box,x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
  }
  return {angle,canvas,original};
}

export function orderColumns(boxes:OcrDetectedBox[],width:number,rtl=isRtlDominant(boxes.map((b)=>b.text).join(' '))) {
  const rows=[...boxes].sort((a,b)=>a.y-b.y || (rtl?b.x-a.x:a.x-b.x));
  // Find a consistent gutter. Full-width headings split the page into bands.
  let split=0,score=0;
  for (let i=30;i<=70;i++) {
    const x=width*i/100;
    let left=0,right=0;
    for (const b of rows) {
      if (b.x+b.width<=x) left++;
      else if (b.x>=x) right++;
    }
    const rating=Math.min(left,right)-(rows.length-left-right)*.35;
    if (Math.min(left,right)>=2 && rating>score) {split=x;score=rating;}
  }
  if (!split) return rows;
  const ordered:OcrDetectedBox[]=[],left:OcrDetectedBox[]=[],right:OcrDetectedBox[]=[];
  function flush() {
    ordered.push(...(rtl?right:left),...(rtl?left:right)); left.length=right.length=0;
  }
  for (const box of rows) {
    if (box.x>=split) right.push(box);
    else if (box.x+box.width<=split) left.push(box);
    else {flush();ordered.push(box);}
  }
  flush();
  return ordered;
}
