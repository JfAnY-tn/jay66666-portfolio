import { memo } from 'react';
import './EditBackdrop.css';

const ticks = Array.from({length: 101}, (_, i) => i);
const polar = (i, r) => [r * Math.cos(i * Math.PI / 180), r * Math.sin(i * Math.PI / 180)];

function Sequence() {
  return (
    <svg viewBox="0 0 800 220" className="sequence-art">
      <g stroke="currentColor">
        {ticks.map(i => <path key={i} d={'M' + i*8 + ' 40v' + (i%10 === 0 ? 16 : i%5 === 0 ? 10 : 5)} />)}
        <path d="M0 65H800 M0 111H800 M0 157H800 M0 203H800" opacity=".35"/>
      </g>
      {[0,1,2,3,4].map(i => <text key={i} x={i*160} y="29">00:00:0{i}:00</text>)}
      {[[0,73,174],[182,73,208],[398,73,72],[478,73,130],[616,73,195],[75,119,201],[284,119,275],[567,119,105],[680,119,96],[0,165,380],[388,165,420]].map(([x,y,w]) =>
        <rect key={x+'-'+y} x={x} y={y} width={w} height="31" rx="3" stroke="currentColor" fill="currentColor" fillOpacity=".24" />)}
      <g className="art-accent rail-needle">
        <path d="M480 40v176" stroke="currentColor" strokeWidth="2"/>
        <path d="M472 36h16v9l-8 8-8-8z" fill="currentColor"/>
      </g>
    </svg>
  );
}

function Keyframes() {
  return (
    <svg viewBox="0 0 800 250" className="curve-art">
      <g stroke="currentColor" opacity=".42">
        <path d="M0 50H800 M0 100H800 M0 150H800 M0 200H800"/>
        {ticks.slice(0,17).map(i => <path key={i} d={'M'+i*50+' 0v250'} />)}
      </g>
      <g fill="none" stroke="currentColor">
        <path d="M0 194C156 194 165 80 300 80S477 170 550 170S667 34 800 34" strokeWidth="2"/>
        <path d="M165 80H435 M477 170H623" strokeDasharray="5 4" />
        {[[165,80],[435,80],[477,170],[623,170]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" />)}
      </g>
      <g className="art-accent" fill="currentColor">
        <path d="M300 70l10 10-10 10-10-10zM550 160l10 10-10 10-10-10z" />
        <path d="M300 0V250 M550 0V250" stroke="currentColor" strokeDasharray="3 6" opacity=".55"/>
      </g>
    </svg>
  );
}

function Scope({ leader = false }) {
  return (
    <svg viewBox="-210 -210 420 420" className={leader ? 'leader-art' : 'scope-art'}>
      <g fill="none" stroke="currentColor">
        {(leader ? [135, 151, 194] : [62, 118, 172, 181]).map(r => <circle key={r} r={r}/>)}
        <path d="M-210 0H210M0-210V210" strokeDasharray={leader ? '0' : '4 4'}/>
        {Array.from({length:120}, (_,i) =>
          <path key={i} transform={'rotate('+i*3+')'} d={i%10===0?'M0-184v-16':'M0-184v-5'} />)}
      </g>
      {leader ? <path className="art-accent leader-sweep" d="M0 0V-194A194 194 0 0 1 155-117Z" fill="currentColor" opacity=".28"/> :
        <>
          <g stroke="currentColor" fill="none">
            {['R','Mg','B','Cy','G','Yl'].map((name,i) => (
              <g key={name} transform={'translate('+polar(i*60-105,142)+')'}>
                <rect x="-8" y="-8" width="16" height="16"/>
                <text x="12" y="4" stroke="none">{name}</text>
              </g>
            ))}
          </g>
          <g className="art-accent" stroke="currentColor" opacity=".55">
            {Array.from({length:36},(_,i) =>
              <path key={i} transform={'rotate('+(i*0.67-12)+') scale('+(0.55+0.43*Math.sin(i*7)**2)+')'}
                fill="none" d="M-96-99L-18-48 14-124 19-35 72-66 40-5 129 21 33 15 71 77 9 34 -41 104 -27 15 -99 26 -44-4Z" />)}
          </g>
        </>}
    </svg>
  );
}

// A decorative audio envelope. The live music meter remains in the navbar.
const wave = Array.from({length: 460}, (_,i) => {
  const peak = 2 + 86 * Math.sin(i*.051)**2 * (.36 + .64*Math.sin(i*.017)**2) * (.24 + .76*Math.sin(i*21.2)**2);
  return 'M'+(i*3)+' '+(-peak)+'V'+peak;
}).join(' ');
function Wave() {
  return <svg viewBox="0 -100 1380 200" preserveAspectRatio="none" className="wave-art">
    <path d={wave} stroke="currentColor" strokeWidth="1.6"/>
    <path d="M0 0H1380" stroke="currentColor"/>
  </svg>;
}

const designs = { portfolio: Sequence, services: Keyframes, about: Scope, testimonials: Wave };

export default memo(function EditBackdrop({ section }) {
  const Design = designs[section];
  return (
    <div className={'edit-art art-' + section} aria-hidden="true">
      {Design && <Design />}
      {section === 'hero' && <div className="viewfinder"><i/><i/><i/><i/></div>}
      {section === 'contact' && <div className="film-tail"><span>35 MM　 ▸　END　＋　＋</span></div>}
      {section === 'credits' && <Scope leader />}
    </div>
  );
});
