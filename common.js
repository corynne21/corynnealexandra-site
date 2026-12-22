window.FX={
 reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
 load(src){return new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src})},
 sample(img,cols){const rows=Math.round(cols*img.height/img.width),c=document.createElement('canvas');c.width=cols;c.height=rows;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,cols,rows);const d=x.getImageData(0,0,cols,rows).data,n=cols*rows,v=new Float32Array(n),a=new Float32Array(n);for(let i=0;i<n;i++){v[i]=d[i*4]/255;a[i]=d[i*4+3]/255}return{cols,rows,v,a}},
 bayer:[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),
 dpr(){return Math.min(devicePixelRatio||1,2)},
 visible(el,cb){const io=new IntersectionObserver(es=>es.forEach(e=>cb(e.isIntersecting)));io.observe(el);return io}
};
/* prototype switcher bar */
document.addEventListener("DOMContentLoaded",()=>{if(window.self!==window.top)return;const m=location.pathname.match(/([abc][12])\.html/);if(!m)return;const ids=['a1','a2','b1','b2','c1','c2'],i=ids.indexOf(m[1]);const bar=document.createElement('div');bar.className='proto';bar.innerHTML=`<span>Option ${m[1].toUpperCase()}</span><a href="index.html">All options</a><a href="${ids[(i+1)%6]}.html">Next</a>`;document.body.append(bar)});
