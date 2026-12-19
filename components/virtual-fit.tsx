'use client';

import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import type {PointerEvent as ReactPointerEvent,WheelEvent as ReactWheelEvent} from 'react';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,ShoppingBag,CalendarDays,UserRound,Shirt,ArrowUpRight} from 'lucide-react';

const ROOM='https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080623_c94c85a3-23d5-4a0c-afff-41be1b5b8191.png&w=2400&q=85';
const MODEL='https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080717_e02cb856-b812-4c9b-9b86-8a741c7f65eb.png&w=2688&q=85';
const GARMENTS='https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261104_080719_f5a4cca2-cf42-4957-ab3b-ddec34d2b71a.png&w=2048&q=85';
type Colour=[string,string];
type Item={n:string;p:number;g:[number,number];m:number;c:Colour[]};
const ITEMS:Item[]=[
 {n:'Basic T-shirt',p:45,g:[1.14,3.06],m:.37,c:[['White','#f4f2ee'],['Ash','#c9c7c2'],['Charcoal','#3b3c3f'],['Navy','#27324d']]},
 {n:'Basic Sweater',p:105,g:[49.7,1.39],m:25,c:[['White','#f6f4ef'],['Oat','#ddd3c2'],['Sage','#b9c2ae'],['Black','#1f1f21']]},
 {n:'Linen Shirt',p:95,g:[98.2,3.33],m:49.86,c:[['White','#f7f6f1'],['Sand','#d9ccb4'],['Sky','#bcd0e2'],['Olive','#717556']]},
 {n:'Grey Hoodie',p:110,g:[1.14,93.3],m:74.77,c:[['Heather','#a9a9a8'],['Bone','#e6e1d6'],['Forest','#33463a'],['Black','#1f1f21']]},
 {n:'Ringer Tee',p:55,g:[49.7,95.3],m:99.35,c:[['White / Black','#f4f2ee'],['Cream / Navy','#efe6d3'],['Grey / Red','#c9c7c2'],['White / Green','#e9efe8']]}
];
const TABS=['Tops','Bottoms','Outerwear','Shoes','Accessories'];
const mod=(n:number,m:number)=>((n%m)+m)%m;
export function VirtualFit(){
 const stage=useRef<HTMLDivElement>(null),cardRefs=useRef<(HTMLButtonElement|null)[]>([]),cursor=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0),[size,setSize]=useState('M'),[colour,setColour]=useState(0),[tab,setTab]=useState('Tops'),[hint,setHint]=useState('DRAG');
 const [scan,setScan]=useState(true),[previous,setPrevious]=useState(ITEMS[0]);
 const pos=useRef(0),targetRef=useRef(0),shownRef=useRef(0),drag=useRef<{x:number;p:number;last:number;velocity:number;start:number}|null>(null);
 const shown=ITEMS[active%5],cards=useMemo(()=>Array.from({length:10},(_,i)=>ITEMS[i%5]),[]);
 const choose=useCallback((next:number)=>{targetRef.current=next;},[]);
 useEffect(()=>{let frame=0,intro=0,sx=0,sy=0,tx=0,ty=0,cx=0,cy=0;let running=true;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const move=(e:globalThis.PointerEvent)=>{tx=(e.clientX/window.innerWidth)-.5;ty=(e.clientY/window.innerHeight)-.5;};
 const tick=(time:number)=>{if(!running)return;
 sx+=(tx-sx)*.06;sy+=(ty-sy)*.06;intro=reduced?1:Math.min(1,intro+.012);
 if(!drag.current)pos.current+= (targetRef.current-pos.current)*(reduced?1:.11);
 if(Math.abs(targetRef.current-pos.current)<.02){const next=mod(Math.round(targetRef.current),5);if(next!==shownRef.current){const old=shownRef.current;shownRef.current=next;setPrevious(ITEMS[old]);setActive(next);setColour(0);setScan(!reduced);if(reduced)setPrevious(ITEMS[next]);}}
 const ie=1-Math.pow(1-intro,3),W=window.innerWidth,H=window.innerHeight,small=W<=767;
 const xs=(small?[0,.36,.5,.56,.6,.62]:[0,.215,.345,.432,.49,.52]).map(v=>v*W);
 const xAt=(a:number)=>{const k=Math.min(4,Math.floor(a)),f=Math.min(1,a-k);return xs[k]+(xs[k+1]-xs[k])*f;};
 cardRefs.current.forEach((el,i)=>{if(!el)return;const u=mod(i-pos.current+5,10)-5,a=Math.abs(u),sg=Math.sign(u);let s:number,z:number,ry:number,blur=0,opacity=1;
 if(a<1){s=.55+.45*a;z=-260*(1-a);opacity=a;ry=-sg*16*a;}else{s=1/(1+.3*Math.pow(a-1,1.15));z=-110*(a-1);ry=-sg*(16+9*Math.min(2,a-1));blur=Math.max(0,a-1.6)*2.4;}
 if(a>3.4)opacity=1-(a-3.4)/.8;
 const bob=reduced?0:Math.sin(time*.0011+i*1.7)*H*.006*Math.min(1,a),y=bob-(1-s)*H*.04;
 el.style.transform=`translate3d(${sg*xAt(a)*ie}px,${y}px,0) perspective(1300px) translateZ(${z}px) rotateY(${ry+sx*10}deg) rotateX(${-sy*6}deg) scale(${s*(.6+.4*ie)})`;
 el.style.opacity=String(Math.max(0,opacity*ie));el.style.filter=blur? `blur(${blur}px)`:'';el.style.zIndex=String(a<1?1:Math.round(100-10*a));el.style.visibility=opacity*ie<.01?'hidden':'visible';
 });
 if(cursor.current){cx+=(tx*window.innerWidth+window.innerWidth/2-cx)*.22;cy+=(ty*window.innerHeight+window.innerHeight/2-cy)*.22;cursor.current.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;}
 frame=requestAnimationFrame(tick);};
 const shownRefInit=active;shownRef.current=shownRefInit;
 window.addEventListener('pointermove',move);frame=requestAnimationFrame(tick);
 return()=>{running=false;cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);};
 // shownRef is deliberately updated inside the animation loop.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowRight'){e.preventDefault();choose(targetRef.current+1);}if(e.key==='ArrowLeft'){e.preventDefault();choose(targetRef.current-1);}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[choose]);
 useEffect(()=>{if(!scan)return;const timer=window.setTimeout(()=>{setPrevious(ITEMS[active]);setScan(false);},950);return()=>window.clearTimeout(timer);},[scan,active]);
 const onDown=(e:ReactPointerEvent<HTMLDivElement>)=>{if((e.target as HTMLElement).closest('button'))return;drag.current={x:e.clientX,p:pos.current,last:performance.now(),velocity:0,start:e.clientX};setHint('DRAG');stage.current?.setPointerCapture(e.pointerId);};
 const onMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(!drag.current)return;const now=performance.now(),dx=e.clientX-drag.current.x;pos.current=drag.current.p-dx/(window.innerWidth*(window.innerWidth<=767?.36:.215));drag.current.velocity=(e.clientX-drag.current.start)/(now-drag.current.last||1);};
 const onUp=()=>{if(!drag.current)return;const d=drag.current;drag.current=null;choose(Math.round(pos.current-d.velocity*3.2));};
 const wheel=useRef(0),wheelAt=useRef(0);
 const onWheel=(e:ReactWheelEvent)=>{wheel.current+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(wheel.current)>60&&performance.now()-wheelAt.current>260){choose(targetRef.current+(wheel.current>0?1:-1));wheel.current=0;wheelAt.current=performance.now();}};
 const selectCard=(i:number)=>choose(i);
 return <section className="vf" aria-label="VirtualFit spatial try-on">
  <div className="vf-room" style={{backgroundImage:`url("${ROOM}")`}}/>
  <div className="vf-ghost" aria-hidden="true"><span>F</span><span>I</span><span>T</span></div>
  <div className="vf-tabs vf-glass" role="tablist" aria-label="Clothing category">{TABS.map(t=><button key={t} role="tab" aria-selected={tab===t} className={tab===t?'selected':''} onClick={()=>{setTab(t);choose(targetRef.current+5);}}>{t}</button>)}</div>
  <div className="vf-rail vf-glass" aria-label="Quick links"><Link href="/shop/" aria-label="Browse clothing"><Shirt/></Link><Link href="/waitlist/" aria-label="Join waiting list"><ShoppingBag/></Link><Link href="/about/" aria-label="Our story"><CalendarDays/></Link><Link href="/contact/" aria-label="Contact Exclusive Apparel"><UserRound/></Link></div>
  <div className="vf-stage" ref={stage} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel}>
   <div className="vf-arc">{cards.map((item,i)=><button key={i} ref={el=>{cardRefs.current[i]=el;}} className="vf-card vf-glass" onMouseEnter={()=>setHint('TRY ON')} onMouseLeave={()=>setHint('DRAG')} onClick={()=>selectCard(i)} aria-label={`Try on ${item.n}`}><span className="vf-garment" style={{backgroundImage:`url("${GARMENTS}")`,backgroundPosition:`${item.g[0]}% ${item.g[1]}%`}}/><span className="vf-card-name">{item.n}</span><span className="vf-card-price">COMING SOON</span><span className="vf-sheen"/></button>)}</div>
  </div>
  <div className="vf-model" aria-hidden="true"><div className="vf-model-layer vf-model-current" style={{backgroundImage:`url("${MODEL}")`,backgroundPositionX:`${previous.m}%`}}/><div key={active} className="vf-model-layer vf-model-next" style={{backgroundImage:`url("${MODEL}")`,backgroundPositionX:`${shown.m}%`,clipPath:scan?'inset(0 0 0 0)':'inset(0 0 100% 0)'}}/>{scan&&<><div className="vf-scan-grid"/><div className="vf-scan-line"/></>}</div>
  <button className="vf-arrow vf-arrow-left vf-glass" onClick={()=>choose(targetRef.current-1)} aria-label="Previous garment"><ArrowLeft/></button><button className="vf-arrow vf-arrow-right vf-glass" onClick={()=>choose(targetRef.current+1)} aria-label="Next garment"><ArrowRight/></button>
  <div className="vf-buy vf-glass"><div className="vf-thumb"><span style={{backgroundImage:`url("${GARMENTS}")`,backgroundPosition:`${shown.g[0]}% ${shown.g[1]}%`}}/></div><div className="vf-buy-info"><div className="vf-buy-name">{shown.n}</div><div className="vf-buy-price">COMING SOON <small>First drop preview</small></div></div><div className="vf-buy-options"><div className="vf-size"><span>Size</span><div>{['S','M','L','XL'].map(s=><button key={s} className={size===s?'active':''} onClick={()=>setSize(s)}>{s}</button>)}</div></div><div className="vf-colour"><span>Color · {shown.c[colour]?.[0]}</span><div>{shown.c.map(([name,hex],i)=><button key={name} aria-label={name} title={name} className={colour===i?'active':''} style={{background:hex}} onClick={()=>setColour(i)}/>)}</div></div></div><Link className="vf-join" href="/waitlist/">Get launch access <ArrowUpRight size={16}/></Link></div>
  <div className={`vf-cursor ${hint==='TRY ON'?'try':'drag'}`} ref={cursor} aria-hidden="true"><span className="vf-cursor-dot"/><b>{hint}</b></div>
  <div className="vf-caption">EXCLUSIVE APPAREL <span>FIND YOUR FIT. WEAR YOUR CROWN.</span></div>
  <div className="vf-note">Virtual try-on concept · Collection preview only. No purchase available yet.</div>
 </section>;
}
