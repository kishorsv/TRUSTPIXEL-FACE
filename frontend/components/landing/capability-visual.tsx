import type { Capability } from '@/lib/content';

export function CapabilityVisual({ type }: { type: Capability['visual'] }) {
  if (type === 'audio') return <AudioVisual />;
  if (type === 'video') return <VideoVisual />;
  if (type === 'fusion') return <FusionVisual />;
  if (type === 'report') return <ReportVisual />;
  return <ImageVisual />;
}

function ImageVisual() {
  return <svg viewBox="0 0 300 150" className="size-full" fill="none" aria-hidden="true"><defs><linearGradient id="iv" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#318BFF"/><stop offset="1" stopColor="#39DFFF"/></linearGradient></defs><rect x="76" y="15" width="148" height="120" rx="12" stroke="url(#iv)" strokeOpacity=".45"/><rect x="88" y="27" width="124" height="96" rx="7" fill="#318BFF" fillOpacity=".04" stroke="#318BFF" strokeOpacity=".18"/><circle cx="121" cy="58" r="13" stroke="#39DFFF" strokeOpacity=".5"/><path d="m96 110 35-35 22 21 23-29 28 43" stroke="url(#iv)" strokeWidth="1.5"/><path d="M30 75h42M228 75h42M150 2v10M150 138v10" stroke="#39DFFF" strokeOpacity=".25" strokeDasharray="3 4"/><path d="M52 52h14M52 59h8M238 96h14M238 103h8" stroke="#A8B3CC" strokeOpacity=".3" strokeLinecap="round"/></svg>;
}
function VideoVisual() {
  return <svg viewBox="0 0 300 150" className="size-full" fill="none" aria-hidden="true"><defs><linearGradient id="vv"><stop stopColor="#39DFFF"/><stop offset="1" stopColor="#318BFF"/></linearGradient></defs>{[0,1,2,3,4].map((x)=><g key={x}><rect x={28+x*50} y={x%2?47:36} width="42" height="66" rx="6" fill="#39DFFF" fillOpacity=".025" stroke="#39DFFF" strokeOpacity={.15+x*.06}/><path d={`M${35+x*50} ${x%2?94:83}l10-12 8 8 8-13`} stroke="url(#vv)" strokeOpacity=".5"/></g>)}<path d="M25 124h250" stroke="#39DFFF" strokeOpacity=".2"/><path d="M75 124v6M125 124v6M175 124v6M225 124v6" stroke="#39DFFF" strokeOpacity=".4"/><path d="m137 9 26 15-26 15V9Z" fill="#39DFFF" fillOpacity=".14" stroke="#39DFFF" strokeOpacity=".5"/></svg>;
}
function AudioVisual() {
  const bars = [18,35,55,38,76,48,92,62,40,70,105,72,45,84,56,30,66,46,26,52,34,18];
  return <svg viewBox="0 0 300 150" className="size-full" fill="none" aria-hidden="true"><defs><linearGradient id="av" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#8857FF"/><stop offset=".5" stopColor="#B18CFF"/><stop offset="1" stopColor="#39DFFF"/></linearGradient></defs><path d="M22 75h256" stroke="#B18CFF" strokeOpacity=".12"/>{bars.map((height,index)=><rect key={index} x={24+index*11} y={75-height/2} width="4" height={height} rx="2" fill="url(#av)" fillOpacity={.35+(index%4)*.12}/>) }<path d="M22 25h256M22 125h256" stroke="#8857FF" strokeOpacity=".12" strokeDasharray="2 6"/></svg>;
}
function FusionVisual() {
  return <svg viewBox="0 0 300 150" className="size-full" fill="none" aria-hidden="true"><defs><linearGradient id="fv"><stop stopColor="#318BFF"/><stop offset="1" stopColor="#8857FF"/></linearGradient></defs><circle cx="150" cy="75" r="25" fill="#318BFF" fillOpacity=".08" stroke="url(#fv)"/><circle cx="150" cy="75" r="6" fill="#39DFFF" fillOpacity=".7"/>{[[55,35],[55,115],[245,35],[245,115]].map(([x,y],i)=><g key={i}><path d={`M${x} ${y} ${x<150?95:205} ${y<75?58:92}`} stroke="url(#fv)" strokeOpacity=".45" strokeDasharray="4 4"/><rect x={x-22} y={y-14} width="44" height="28" rx="7" fill="#10182B" stroke="#A8B3CC" strokeOpacity=".25"/><circle cx={x} cy={y} r="3" fill={i%2?'#8857FF':'#39DFFF'}/></g>)}</svg>;
}
function ReportVisual() {
  return <svg viewBox="0 0 300 150" className="size-full" fill="none" aria-hidden="true"><defs><linearGradient id="rv"><stop stopColor="#39DFFF"/><stop offset="1" stopColor="#318BFF"/></linearGradient></defs><path d="M100 12h80l24 24v102H100V12Z" fill="#39DFFF" fillOpacity=".025" stroke="url(#rv)" strokeOpacity=".45"/><path d="M180 12v24h24" stroke="#39DFFF" strokeOpacity=".4"/><path d="M116 54h70M116 66h52M116 78h64M116 101h28M116 113h42" stroke="#A8B3CC" strokeOpacity=".25" strokeWidth="3" strokeLinecap="round"/><circle cx="181" cy="107" r="16" fill="#10182B" stroke="#39DFFF" strokeOpacity=".5"/><path d="m174 107 5 5 10-11" stroke="#39DFFF" strokeWidth="1.5"/></svg>;
}
