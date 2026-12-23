import React, {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {ShieldPlus, LayoutDashboard, FileText, Activity, ClipboardCheck, IndianRupee, ListChecks, ArrowRight, ArrowLeft, CalendarDays, Stethoscope, ShieldCheck, CircleAlert, Check, ChevronRight, Building2, LockKeyhole, LogOut, Menu, X, HeartPulse, Info} from 'lucide-react';
import {policy, timeline, documents, waitingAnniversary} from './data';
import {rooms, money, calculateEstimate} from './estimate';
import {readSession, saveSession, routeScreen, writeRoute} from './demoSession';
import './style.css';
import './refinements.css';
import './design.css';

const nav = [
  ['dashboard','Dashboard',LayoutDashboard], ['policy','Policy reader',FileText],
  ['timeline','Medical timeline',Activity], ['assessment','Pre-admission check',ClipboardCheck],
  ['cost','Cost estimator',IndianRupee], ['checklist','Claim checklist',ListChecks]
];
const flow = ['policy','timeline','assessment','cost','checklist'];
const flowLabels = ['Policy Reader','Medical Timeline','Assessment','Cost Estimator','Claim Checklist'];
function FlowProgress({index}){
  return <section className="flow-progress" aria-label="Pre-admission journey">
    <div className="flow-caption"><span>Pre-admission journey<span className="mobile-step-label"> · {flowLabels[index]}</span></span><strong>Step {index+1} of {flow.length}</strong></div>
    <ol>{flow.map((id,i)=><li key={id} className={i===index?'current':i<index?'past':''} aria-current={i===index?'step':undefined}>
      <span className="step-number">{i+1}</span><span>{flowLabels[i]}</span>
    </li>)}</ol>
  </section>
}
function CostBreakdown({estimate: e}){
  const deductions=[
    ['Room rent deduction',e.roomDeduction,`${e.days} days × (${money(e.room.dailyRate)} − ${money(e.roomLimit)} daily limit)`],
    ['Proportionate deduction',e.surgeryDeduction,`${money(e.surgery)} surgery and nursing × ${Number((e.proportion*100).toFixed(2))}%`],
    ['10% co-payment',e.copayment,`10% of ${money(e.eligible)} remaining eligible amount`]
  ];
  const largest=Math.max(...deductions.map(d=>d[1]),1);
  return <section className="card deduction-card">
    <div className="deduction-heading"><div><h3>Scenario B deductions</h3><p>How the family contribution is calculated. Bars compare each deduction with the largest.</p></div></div>
    <div className="deduction-list">{deductions.map(([title,amount,detail],i)=><div className="deduction-row" key={title}>
      <span className="deduction-number">{i+1}</span><div><strong>{title}</strong><p>{detail}</p><div className="deduction-track" aria-hidden="true"><i style={{width:(amount/largest*100)+'%'}}/></div></div><b>{money(amount)}</b>
    </div>)}</div>
    <div className="row"><span>Remaining eligible amount</span><strong>{money(e.eligible)}</strong></div>
    <div className="deduction-total"><span>Total family contribution</span><strong>{money(e.family)}</strong></div>
  </section>
}
function CostEstimator(){
  const [roomId,setRoomId]=useState('higher');
  const e=calculateEstimate(roomId);
  const familyPercent=e.family/e.total*100;
  return <>
    <PageTitle title="Cost estimator" sub="Compare illustrative payment scenarios for the planned surgery."/>
    <fieldset className="card room-select"><legend>Choose a hospital room</legend>
      <div className="room-options">{rooms.map(room=><label className={roomId===room.id?'selected':''} key={room.id}>
        <input type="radio" name="room" value={room.id} checked={roomId===room.id} onChange={()=>setRoomId(room.id)}/>
        <span><strong>{room.label}</strong><small>{money(room.dailyRate)} / day</small></span>
      </label>)}</div>
      <p>Choosing a room above the {money(e.roomLimit)} daily policy limit can increase room and proportionate deductions, raising the family’s expense.</p>
    </fieldset>
    <div className="card rows"><h3>Sample hospital bill</h3>
      {[[`Room charges · ${e.days} × ${money(e.room.dailyRate)}`,e.roomCharges],['Surgery and nursing',e.surgery],['Implants and medicines',e.implants],['Total estimated bill',e.total]].map(([label,amount])=><div className="row" key={label}><span>{label}</span><strong>{money(amount)}</strong></div>)}
    </div>
    <div className="section-heading"><h2>Payment scenarios</h2></div>
    <div className="scenario-grid">
      <div className="card scenario"><Pill tone="danger">Scenario A</Pill><h3>Claim rejected</h3><small>Family pays</small><strong className="amount">{money(e.total)}</strong><div className="bar"><i style={{width:'100%',background:'#d66b55'}}/></div></div>
      <div className="card scenario"><Pill>Scenario B</Pill><h3>Claim approved with deductions</h3><small>Family contribution</small><strong className="amount">{money(e.family)}</strong>
        <div className="bar split-bar" role="img" aria-label={`Family ${familyPercent.toFixed(1)} percent, insurer ${(100-familyPercent).toFixed(1)} percent`}><i style={{width:familyPercent+'%'}}/><i style={{width:(100-familyPercent)+'%'}}/></div>
        <div className="split-legend"><span>Family · {familyPercent.toFixed(1)}%</span><span>Insurer · {(100-familyPercent).toFixed(1)}%</span></div>
        <div className="row"><span>Potential insurer payment</span><strong>{money(e.insurer)}</strong></div>
      </div>
    </div>
    <div aria-live="polite"><CostBreakdown estimate={e}/></div>
    <div className="demo-note"><Info size={18}/><span>Illustrative estimate only. Scenario B assumes insurer approval despite the identified waiting-period risk, continuous coverage, the stated room-rent limit, proportionate deduction applied only to surgery and nursing, and 10% co-payment on the remaining eligible amount. Actual settlement depends on insurer assessment, policy wording and other applicable deductions.</span></div>
  </>
}
function Brand(){return <div className="brand"><span className="brandmark"><ShieldPlus size={25} strokeWidth={2.4}/></span><span>Coverstory<span className="branddot">.</span></span></div>}
function Pill({children, tone=''}){return <span className={'pill '+tone}>{children}</span>}
function PrototypeDisclaimer(){return <>Coverstory is an interactive prototype using fictional sample data. Insurance assessments and cost estimates are illustrative only and do not guarantee coverage or claim approval.</>}
function PageTitle({title,sub}){return <div className="page-title"><h1 tabIndex={-1}>{title}</h1>{sub&&<p>{sub}</p>}</div>}
function App(){
  const [initial]=useState(readSession);
  const [signedIn,setSignedIn]=useState(!!initial);
  const [screen,setScreen]=useState(()=>initial?(routeScreen()||initial.screen):'login');
  const [phone,setPhone]=useState(''),[otp,setOtp]=useState(''),[verify,setVerify]=useState(false),[error,setError]=useState(''),[checked,setChecked]=useState(initial?.checked||[]),[menu,setMenu]=useState(false);
  const signedInRef=useRef(signedIn);
  const menuButton=useRef(null);
  useEffect(()=>{
    writeRoute(screen,true);
    const sync=()=>{
      const next=signedInRef.current?(routeScreen()||'dashboard'):'login';
      writeRoute(next,true);
      setScreen(next);setMenu(false);setError('');window.scrollTo(0,0);
    };
    window.addEventListener('popstate',sync);window.addEventListener('hashchange',sync);
    return()=>{window.removeEventListener('popstate',sync);window.removeEventListener('hashchange',sync)};
  },[]);
  useEffect(()=>{saveSession(signedIn,screen,checked)},[signedIn,screen,checked]);
  useEffect(()=>{if(screen!=='login')document.querySelector('.content h1')?.focus({preventScroll:true})},[screen]);
  useEffect(()=>{if(!menu)return;const close=e=>{if(e.key==='Escape'){setMenu(false);menuButton.current?.focus()}};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[menu]);
  useEffect(()=>{const query=window.matchMedia('(min-width: 681px)');const close=()=>{if(query.matches)setMenu(false)};query.addEventListener('change',close);return()=>query.removeEventListener('change',close)},[]);
  const go=(s,replace=false)=>{if(s!==screen)writeRoute(s,replace);setScreen(s);setMenu(false);setError('');window.scrollTo(0,0)};
  const logout=()=>{signedInRef.current=false;setSignedIn(false);setChecked([]);setVerify(false);setOtp('');setPhone('');go('login',true)};
  const submit=(e)=>{e.preventDefault();if(!verify){if(phone.replace(/\D/g,'').length!==10){setError('Enter a 10-digit mobile number.');return}setError('');setVerify(true)}else{if(otp!=='123456'){setError('Use the demo code 123456.');return}signedInRef.current=true;setSignedIn(true);setPhone('');setOtp('');go('dashboard',true)}};
  const toggle=(i)=>setChecked(old=>old.includes(i)?old.filter(n=>n!==i):[...old,i]);
  if(screen==='login')return <div className="login-shell"><header className="login-header"><Brand/><Pill><span className="dot"/> Demo workspace</Pill></header><main className="login-grid">
    <section className="login-intro"><div className="eyebrow"><ShieldCheck size={16}/> HEALTH COVERAGE ASSISTANT</div><h1>Clarity before<br/>care begins.</h1><p>Understand your policy, review potential coverage risks and prepare for a planned hospital admission.</p><div className="login-guide"><strong>Your pre-admission workspace</strong><span>Policy review · Cost estimates · Document checklist</span></div></section>
    <section className="login-card card"><div className="iconbox"><LockKeyhole size={23}/></div><h2>{verify?'Verify your number':'Welcome to Coverstory'}</h2><p>{verify?'Enter the demo verification code to continue.':'Sign in to your family’s pre-admission workspace.'}</p>
    <form onSubmit={submit}><label htmlFor="entry">{verify?'Verification code':'Mobile number'}</label><div className="input-wrap">{verify?<LockKeyhole size={18}/>:<><span className="country">+91</span><span className="divider"/></>}<input id="entry" inputMode="numeric" autoComplete="off" maxLength={verify?6:10} placeholder={verify?'6-digit code':'Enter 10-digit number'} value={verify?otp:phone} onChange={e=>verify?setOtp(e.target.value.replace(/\D/g,'')):setPhone(e.target.value.replace(/\D/g,''))}/></div>
    {error&&<p className="error">{error}</p>}{verify&&<p className="hint">Demo code is <strong>123456</strong>.</p>}
    <button className="primary full" type="submit">{verify?'Verify and continue':'Continue'} <ArrowRight size={18}/></button></form>
    {verify&&<button className="textbtn" onClick={()=>{setVerify(false);setError('')}}><ArrowLeft size={16}/> Change number</button>}
    <div className="demo-note"><Info size={17}/><span>Demo sign-in only. No SMS is sent or personal data verified.</span></div></section>
  </main><footer className="login-footer"><PrototypeDisclaimer/></footer></div>;
  const index=flow.indexOf(screen);
  return <div className="app-shell"><header className="mobile-head"><Brand/><button ref={menuButton} className="icon-button" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu} aria-controls="workspace-nav">{menu?<X/>:<Menu/>}</button></header>
    {menu&&<button className="menu-backdrop" aria-label="Close navigation" onClick={()=>setMenu(false)}/>}
    <aside id="workspace-nav" className={'sidebar '+(menu?'open':'')}><Brand/><div className="nav-label">WORKSPACE</div><nav aria-label="Workspace">{nav.map(([id,label,Icon])=><button key={id} aria-current={screen===id?'page':undefined} className={'nav-item '+(screen===id?'active':'')} onClick={()=>go(id)}><Icon size={19}/>{label}</button>)}</nav>
    <div className="side-bottom"><div className="profile"><span className="avatar">M</span><div><strong>Meera</strong><small>Family workspace</small></div><button className="icon-button" onClick={logout} aria-label="Sign out"><LogOut size={18}/></button></div></div></aside>
    <main className="main"><div className="topbar"><span>Family workspace <ChevronRight size={14}/> <strong>{nav.find(n=>n[0]===screen)?.[1]}</strong></span><Pill><span className="dot"/> Fictional demo</Pill></div>
    <div className="content">
    {index>=0&&<FlowProgress index={index}/>}
    {screen==='dashboard'&&<>
      <PageTitle eyebrow="FAMILY WORKSPACE" title="Welcome back, Meera" sub="Your family’s pre-admission overview."/>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><CalendarDays size={16}/> UPCOMING ADMISSION</div><h2>Dad’s surgery is in 18 days.</h2><p>Review his policy and medical history to understand potential coverage and costs before admission.</p><button className="primary" onClick={()=>go('policy')}>Start Pre-admission Check <ArrowRight size={18}/></button></div><div className="hero-summary"><span className="summary-icon"><Stethoscope size={23}/></span><div><small>Planned procedure</small><strong>Knee replacement</strong><span>Father, 62 · 10 January 2027</span></div></div></section>
      <div className="section-heading"><h2>Quick access</h2></div><div className="quick-grid">{[['policy','Policy','Review policy limits',FileText],['timeline','Medical records','View medical timeline',Activity],['checklist','Claim checklist','Track documents',ListChecks]].map(([id,t,d,I])=><button className="quick" key={id} onClick={()=>go(id)}><span className="iconbox"><I size={20}/></span><span className="quick-copy"><strong>{t}</strong><small>{d}</small></span><ChevronRight className="quick-arrow" size={17}/></button>)}</div>
    </>}
    {screen==='policy'&&<><PageTitle eyebrow="PRE-ADMISSION WORKSPACE" title="Policy reader" sub="Review the extracted details of the sample health policy."/><div className="card sample-head"><span className="iconbox"><FileText size={22}/></span><div><h3>Sample health insurance policy</h3><small>Sample policy — extracted information</small></div></div><div className="info-grid">{policy.map(([a,b,c])=><div className="card info-card" key={a}><small>{a}</small><strong>{b}</strong><span>{c}</span></div>)}</div></>}
    {screen==='timeline'&&<><PageTitle eyebrow="PRE-ADMISSION WORKSPACE" title="Medical timeline" sub="Key events in Father’s knee treatment history."/><div className="card timeline">{timeline.map(([date,title,desc],i)=><div className="event" key={date}><span className="event-dot">{i===0?<HeartPulse size={16}/>:i===1?<Activity size={16}/>:<Stethoscope size={16}/>}</span><div><div className="eyebrow">{date}</div><h3>{title}</h3><p>{desc}</p></div></div>)}</div></>}
    {screen==='assessment'&&<><PageTitle eyebrow="PRE-ADMISSION WORKSPACE" title="Pre-admission assessment" sub="Review potential coverage risks before the planned admission."/>
      <section className="risk card"><div className="risk-top"><span className="risk-icon"><CircleAlert size={19}/></span><strong>High coverage risk</strong></div><h2>Pre-existing disease waiting period</h2><p>The planned surgery on 10 January 2027 is before the illustrative 36-month anniversary on {waitingAnniversary()}. The knee condition was diagnosed before the policy began, so coverage may be affected. The exact completion date depends on policy wording and date-counting rules.</p>
      <details className="clause"><summary>View sample policy clause — Clause 4.1</summary><small>Illustrative sample policy wording</small><p>Pre-existing Disease Waiting Period: Expenses related to pre-existing diseases or conditions diagnosed before the commencement of the policy may not be covered until the applicable waiting period of 36 months has been completed, subject to the terms and conditions of the policy.</p></details>
      <div className="recommend"><ShieldCheck size={20}/><span><strong>Recommended action</strong><br/>Contact the insurer and obtain written confirmation before admission.</span></div></section>
      <div className="section-heading"><h2>Assessment details</h2></div><div className="card rows">{[['Procedure','Knee replacement'],['Planned admission','10 January 2027'],['Patient age','62'],['Policy start date','1 April 2024'],['Waiting period','36 months'],['36-month anniversary',waitingAnniversary()]].map(([a,b])=><div className="row" key={a}><span>{a}</span><strong>{b}</strong></div>)}<small>The anniversary assumes continuous coverage. Actual completion depends on the sample clause’s date-counting rules.</small></div>
      <div className="card network"><span className="iconbox"><Building2 size={21}/></span><div><Pill>Fictional sample data</Pill><h3>Sample hospital network status</h3><p>Example hospital is listed as in-network. Cashless treatment is subject to insurer pre-authorisation and policy eligibility.</p></div></div>
    </>}
    {screen==='cost'&&<CostEstimator/>}
    {screen==='checklist'&&<><PageTitle eyebrow="PRE-ADMISSION WORKSPACE" title="Claim checklist" sub="Track the documents needed to prepare for admission."/><div className="card progress-card"><div className="section-heading"><h3>Document readiness</h3><strong>{checked.length} of {documents.length} ready</strong></div><div className="bar"><i style={{width:(checked.length/documents.length*100)+'%'}}/></div></div>
      <div className="card checklist">{documents.map((d,i)=><label key={d} className={checked.includes(i)?'done':''}><input type="checkbox" checked={checked.includes(i)} onChange={()=>toggle(i)}/><span className="checkvisual"><Check size={15}/></span><span>{d}</span></label>)}</div><div className="demo-note"><Info size={18}/><span>This checklist helps prepare for admission. It does not guarantee claim approval.</span></div></>}
    {index>=0&&<div className="flow-nav"><button className="secondary" onClick={()=>go(index===0?'dashboard':flow[index-1])}><ArrowLeft size={17}/> {index===0?'Dashboard':'Back'}</button><button className="primary" onClick={()=>go(index===flow.length-1?'dashboard':flow[index+1])}>{['Continue to Medical Timeline','Continue to Assessment','Continue to Cost Estimator','Continue to Claim Checklist','Return to Dashboard'][index]} <ArrowRight size={18}/></button></div>}
    <footer className="main-footer"><ShieldCheck size={17}/><span><PrototypeDisclaimer/></span></footer>
    </div></main></div>
}
createRoot(document.getElementById('root')).render(<App/>);


