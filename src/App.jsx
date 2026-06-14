import { useState, useCallback, useRef, useEffect } from "react";

// ─── Tokens ───────────────────────────────────────────────────────────────────
const C = {
  bg:"#0B0D11", surface:"#13161D", s2:"#1A1E28", s3:"#222738",
  border:"#2A2F42", border2:"#353B52",
  green:"#22D98A", blue:"#4B8EF8", purple:"#9B72F5",
  amber:"#F5A524", red:"#F5445A", teal:"#22C4D9",
  text:"#EDF0FA", sub:"#8A92B2", muted:"#4E566E",
};
const TAG_COLORS = {
  Strength:C.blue,"Fat Loss":C.green,Mobility:C.purple,
  Endurance:C.amber,Rehab:C.red,Hypertrophy:C.blue,General:C.sub,
};
const EXERCISES = [
  "Back Squat","Front Squat","Deadlift","Romanian Deadlift","Sumo Deadlift",
  "Bench Press","Incline DB Press","Decline Press","Overhead Press","Push Press",
  "Pull-up","Chin-up","Barbell Row","Cable Row","Lat Pulldown",
  "Leg Press","Leg Curl","Leg Extension","Hip Thrust","Glute Bridge",
  "Goblet Squat","Split Squat","Lunge","Step-up","Box Jump",
  "Dumbbell Curl","Hammer Curl","Tricep Pushdown","Skull Crusher","Dip",
  "Lateral Raise","Face Pull","Band Pull-apart","Cable Fly","Pec Deck",
  "KB Swing","KB Clean","KB Snatch","Battle Ropes","Sled Push",
  "Plank","Dead Bug","Pallof Press","Ab Wheel","Hanging Leg Raise",
  "Burpee","Mountain Climber","Jump Squat","High Knees","Jumping Jack",
  "Bike Sprint","Row Sprint","Ski Erg","Assault Bike","Treadmill Sprint",
];

// ─── Utils ────────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2,10);
const now = () => new Date().toISOString();
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-US",{month:"short",day:"numeric"}) : "—";
const fmtTime = d => d ? new Date(d).toLocaleTimeString("en-US",{hour:"2-digit",minute:"2-digit"}) : "—";
const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));

function useLS(key, init) {
  const [v,setV] = useState(()=>{ try{const s=localStorage.getItem(key);return s?JSON.parse(s):init;}catch{return init;} });
  const set = useCallback(fn=>{ setV(p=>{ const n=typeof fn==="function"?fn(p):fn; try{localStorage.setItem(key,JSON.stringify(n));}catch{} return n; }); },[key]);
  return [v,set];
}
function useToast(){
  const [ts,setTs]=useState([]);
  const toast=(msg,type="success")=>{ const id=uid(); setTs(p=>[...p,{id,msg,type}]); setTimeout(()=>setTs(p=>p.filter(t=>t.id!==id)),2800); };
  return [ts,toast];
}

// ─── Micro UI ─────────────────────────────────────────────────────────────────
const Avatar=({name="?",size=34,color=C.green})=>(
  <div style={{width:size,height:size,borderRadius:"50%",background:color+"22",border:`1.5px solid ${color}44`,display:"flex",alignItems:"center",justifyContent:"center",color,fontWeight:800,fontSize:size*0.38,flexShrink:0}}>{(name||"?").charAt(0).toUpperCase()}</div>
);
const Pill=({children,color=C.green})=>(
  <span style={{display:"inline-flex",alignItems:"center",fontSize:10,fontWeight:700,letterSpacing:"0.04em",padding:"2px 7px",borderRadius:20,background:color+"1A",color,border:`1px solid ${color}30`}}>{children}</span>
);
const Btn=({children,onClick,variant="primary",color=C.green,disabled,style:sx={}})=>{
  const s={primary:{background:disabled?C.muted:color,color:"#000",border:"none"},ghost:{background:color+"15",color,border:`1px solid ${color}30`},outline:{background:"transparent",color:C.sub,border:`1px solid ${C.border}`},danger:{background:C.red+"18",color:C.red,border:`1px solid ${C.red}40`}};
  return <button disabled={disabled} onClick={onClick} style={{...s[variant],borderRadius:8,cursor:disabled?"not-allowed":"pointer",fontWeight:700,fontSize:12,padding:"8px 14px",whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",gap:5,opacity:disabled?0.5:1,...sx}}>{children}</button>;
};
const Input=({label,value,onChange,placeholder,type="text",required,min,max})=>(
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{color:C.sub,fontSize:12,fontWeight:600}}>{label}{required&&<span style={{color:C.red}}> *</span>}</label>}
    <input type={type} value={value} min={min} max={max} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{background:C.s2,border:`1px solid ${C.border2}`,borderRadius:8,padding:"9px 12px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit",width:"100%"}}/>
  </div>
);
const Select=({label,value,onChange,options,required})=>(
  <div style={{display:"flex",flexDirection:"column",gap:5}}>
    {label&&<label style={{color:C.sub,fontSize:12,fontWeight:600}}>{label}{required&&<span style={{color:C.red}}> *</span>}</label>}
    <select value={value} onChange={e=>onChange(e.target.value)} style={{background:C.s2,border:`1px solid ${C.border2}`,borderRadius:8,padding:"9px 12px",color:value?C.text:C.muted,fontSize:13,outline:"none",fontFamily:"inherit",cursor:"pointer"}}>
      {options.map(o=><option key={o.value??o} value={o.value??o}>{o.label??o}</option>)}
    </select>
  </div>
);
const Card=({children,style:sx={}})=><div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,padding:18,...sx}}>{children}</div>;
const SL=({children,style:sx={}})=><div style={{fontSize:11,fontWeight:700,letterSpacing:"0.1em",textTransform:"uppercase",color:C.muted,marginBottom:10,...sx}}>{children}</div>;
const Divider=()=><div style={{borderTop:`1px solid ${C.border}`,margin:"14px 0"}}/>;

const Toast=({toasts})=>(
  <div style={{position:"fixed",bottom:24,right:24,display:"flex",flexDirection:"column",gap:8,zIndex:9999}}>
    {toasts.map(t=><div key={t.id} style={{background:t.type==="success"?C.green:t.type==="error"?C.red:C.blue,color:"#000",padding:"10px 16px",borderRadius:10,fontWeight:700,fontSize:13,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"}}>{t.msg}</div>)}
  </div>
);

function Modal({title,onClose,children,wide,extraWide}){
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:500,padding:16}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:24,width:extraWide?900:wide?660:440,maxWidth:"98vw",maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{color:C.text,fontWeight:800,fontSize:17}}>{title}</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.muted,fontSize:22,cursor:"pointer",lineHeight:1}}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
function Confirm({msg,onConfirm,onCancel}){
  return <Modal title="Confirm" onClose={onCancel}><p style={{color:C.sub,marginBottom:20}}>{msg}</p><div style={{display:"flex",gap:10,justifyContent:"flex-end"}}><Btn variant="outline" onClick={onCancel}>Cancel</Btn><Btn variant="danger" onClick={onConfirm}>Delete</Btn></div></Modal>;
}

// ─── Exercise Picker ──────────────────────────────────────────────────────────
function ExPicker({onPick,onClose}){
  const [q,setQ]=useState("");
  const hits=EXERCISES.filter(e=>e.toLowerCase().includes(q.toLowerCase()));
  return(
    <div>
      <input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search or type custom name…"
        style={{width:"100%",background:C.s2,border:`1px solid ${C.border2}`,borderRadius:8,padding:"9px 12px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit",marginBottom:10}}/>
      <div style={{maxHeight:240,overflowY:"auto",display:"flex",flexDirection:"column",gap:2}}>
        {q&&!EXERCISES.includes(q)&&<div onClick={()=>{onPick(q);onClose();}} style={{padding:"8px 10px",borderRadius:7,cursor:"pointer",color:C.green,fontSize:13,display:"flex",gap:8,alignItems:"center"}}><Pill color={C.purple}>custom</Pill>{q}</div>}
        {hits.map(e=><div key={e} onClick={()=>{onPick(e);onClose();}} style={{padding:"8px 10px",borderRadius:7,cursor:"pointer",color:C.text,fontSize:13}} onMouseEnter={el=>el.currentTarget.style.background=C.s2} onMouseLeave={el=>el.currentTarget.style.background="transparent"}>{e}</div>)}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROGRAM BUILDER  (weekly blocks → days → exercises)
// ═══════════════════════════════════════════════════════════════════════════════

function ProgramBuilder({programs,setPrograms,clients,setClients,toast,setView}){
  const [selected,setSelected]=useState(null);
  const [modal,setModal]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const prog=programs.find(p=>p.id===selected);

  // ── CRUD programs
  const createProgram=()=>{
    const p={id:uid(),name:"New Program",description:"",weeks:4,daysPerWeek:3,days:[],assignedClients:[],createdAt:now()};
    setPrograms(ps=>[p,...ps]);
    setSelected(p.id);
    toast("Program created");
  };
  const updateProg=(id,patch)=>setPrograms(ps=>ps.map(p=>p.id===id?{...p,...patch}:p));
  const deleteProg=(id)=>{ setPrograms(ps=>ps.filter(p=>p.id!==id)); if(selected===id)setSelected(null); setConfirm(null); toast("Program deleted","error"); };

  // ── Days
  const addDay=()=>{
    const day={id:uid(),label:`Day ${(prog.days?.length||0)+1}`,focus:"",exercises:[]};
    updateProg(prog.id,{days:[...(prog.days||[]),day]});
  };
  const updateDay=(did,patch)=>updateProg(prog.id,{days:prog.days.map(d=>d.id===did?{...d,...patch}:d)});
  const removeDay=(did)=>updateProg(prog.id,{days:prog.days.filter(d=>d.id!==did)});

  // ── Exercises within a day
  const addExToDay=(did,name)=>{
    const ex={id:uid(),name,sets:3,reps:"8-12",rest:90,notes:""};
    updateProg(prog.id,{days:prog.days.map(d=>d.id===did?{...d,exercises:[...d.exercises,ex]}:d)});
  };
  const updateExInDay=(did,eid,patch)=>{
    updateProg(prog.id,{days:prog.days.map(d=>d.id!==did?d:{...d,exercises:d.exercises.map(e=>e.id===eid?{...e,...patch}:e)})});
  };
  const removeExFromDay=(did,eid)=>{
    updateProg(prog.id,{days:prog.days.map(d=>d.id!==did?d:{...d,exercises:d.exercises.filter(e=>e.id!==eid)})});
  };
  const moveEx=(did,eid,dir)=>{
    const day=prog.days.find(d=>d.id===did);
    const idx=day.exercises.findIndex(e=>e.id===eid);
    const newIdx=clamp(idx+dir,0,day.exercises.length-1);
    if(newIdx===idx)return;
    const arr=[...day.exercises];
    [arr[idx],arr[newIdx]]=[arr[newIdx],arr[idx]];
    updateProg(prog.id,{days:prog.days.map(d=>d.id===did?{...d,exercises:arr}:d)});
  };

  // ── Assign to client
  const toggleAssign=(clientId)=>{
    const already=prog.assignedClients?.includes(clientId);
    const updated=already?(prog.assignedClients||[]).filter(id=>id!==clientId):[...(prog.assignedClients||[]),clientId];
    updateProg(prog.id,{assignedClients:updated});
    setClients(cs=>cs.map(c=>c.id===clientId?{...c,programId:already?undefined:prog.id}:c));
    toast(already?"Program unassigned":"Program assigned ✓");
  };

  const [exPicker,setExPicker]=useState(null); // dayId

  return(
    <div style={{display:"grid",gridTemplateColumns:"260px 1fr",gap:16,minHeight:520}}>
      {/* List */}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <Btn onClick={createProgram}>+ New Program</Btn>
        {programs.length===0&&<Card style={{textAlign:"center",padding:32}}><div style={{fontSize:28,marginBottom:8}}>📋</div><div style={{color:C.muted,fontSize:13}}>No programs yet.</div></Card>}
        {programs.map(p=>(
          <div key={p.id} onClick={()=>setSelected(p.id)} style={{background:C.surface,border:`1px solid ${selected===p.id?C.purple:C.border}`,borderRadius:12,padding:14,cursor:"pointer",borderLeft:`3px solid ${selected===p.id?C.purple:C.border}`}}>
            <div style={{color:C.text,fontWeight:700,fontSize:14}}>{p.name}</div>
            <div style={{color:C.muted,fontSize:11,marginTop:3}}>{p.weeks}wk · {p.daysPerWeek}d/wk · {p.days?.length||0} days built</div>
            {p.assignedClients?.length>0&&<div style={{marginTop:5}}><Pill color={C.green}>{p.assignedClients.length} client{p.assignedClients.length>1?"s":""}</Pill></div>}
          </div>
        ))}
      </div>

      {/* Editor */}
      {!prog?(
        <Card style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{textAlign:"center",color:C.muted}}><div style={{fontSize:36,marginBottom:10}}>📋</div>Select or create a program</div>
        </Card>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {/* Program meta */}
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <SL>Program Settings</SL>
              <div style={{display:"flex",gap:8}}>
                <Btn variant="ghost" color={C.green} style={{padding:"5px 10px",fontSize:11}} onClick={()=>setModal("assign")}>👥 Assign</Btn>
                <Btn variant="danger" style={{padding:"5px 10px",fontSize:11}} onClick={()=>setConfirm(prog.id)}>Delete</Btn>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr",gap:12}}>
              <Input label="Program name" value={prog.name} onChange={v=>updateProg(prog.id,{name:v})} required/>
              <Input label="Duration (weeks)" type="number" value={prog.weeks} onChange={v=>updateProg(prog.id,{weeks:v})} min="1" max="52"/>
              <Input label="Days / week" type="number" value={prog.daysPerWeek} onChange={v=>updateProg(prog.id,{daysPerWeek:v})} min="1" max="7"/>
            </div>
            <div style={{marginTop:10}}>
              <Input label="Description / notes" value={prog.description} onChange={v=>updateProg(prog.id,{description:v})} placeholder="Goals, periodisation notes, target population…"/>
            </div>
            {prog.assignedClients?.length>0&&(
              <div style={{marginTop:12,display:"flex",gap:6,flexWrap:"wrap"}}>
                {prog.assignedClients.map(id=>{ const cl=clients.find(c=>c.id===id); return cl?<Pill key={id} color={C.green}>👤 {cl.name}</Pill>:null; })}
              </div>
            )}
          </Card>

          {/* Days */}
          {(prog.days||[]).map((day,di)=>(
            <Card key={day.id} style={{borderColor:C.purple+"44"}}>
              <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:12}}>
                <input value={day.label} onChange={e=>updateDay(day.id,{label:e.target.value})}
                  style={{background:"none",border:"none",color:C.text,fontWeight:700,fontSize:15,outline:"none",fontFamily:"inherit",flex:1,padding:0}}/>
                <input value={day.focus} onChange={e=>updateDay(day.id,{focus:e.target.value})} placeholder="Focus (e.g. Push, Lower)"
                  style={{background:C.s2,border:`1px solid ${C.border}`,borderRadius:7,padding:"5px 10px",color:C.sub,fontSize:12,outline:"none",fontFamily:"inherit",width:160}}/>
                <button onClick={()=>removeDay(day.id)} style={{background:"none",border:"none",color:C.muted,fontSize:18,cursor:"pointer",lineHeight:1}}>×</button>
              </div>

              {day.exercises.length===0&&<div style={{color:C.muted,fontSize:12,textAlign:"center",padding:"10px 0"}}>No exercises — add one below.</div>}

              {day.exercises.map((ex,ei)=>(
                <div key={ex.id} style={{background:C.s2,borderRadius:9,padding:"10px 12px",marginBottom:8,border:`1px solid ${C.border}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                    <div style={{display:"flex",flexDirection:"column",gap:2}}>
                      <button onClick={()=>moveEx(day.id,ex.id,-1)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:12,lineHeight:1,padding:0}}>▲</button>
                      <button onClick={()=>moveEx(day.id,ex.id,1)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:12,lineHeight:1,padding:0}}>▼</button>
                    </div>
                    <span style={{color:C.text,fontWeight:600,fontSize:13,flex:1}}>{ex.name}</span>
                    <button onClick={()=>removeExFromDay(day.id,ex.id)} style={{background:"none",border:"none",color:C.muted,fontSize:16,cursor:"pointer",lineHeight:1}}>×</button>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"60px 80px 80px 1fr",gap:8}}>
                    <div>
                      <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Sets</div>
                      <input type="number" value={ex.sets} min="1" max="20" onChange={e=>updateExInDay(day.id,ex.id,{sets:e.target.value})}
                        style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                    </div>
                    <div>
                      <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Reps / Duration</div>
                      <input value={ex.reps} onChange={e=>updateExInDay(day.id,ex.id,{reps:e.target.value})} placeholder="8-12"
                        style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                    </div>
                    <div>
                      <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Rest (sec)</div>
                      <input type="number" value={ex.rest} min="0" onChange={e=>updateExInDay(day.id,ex.id,{rest:e.target.value})}
                        style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                    </div>
                    <div>
                      <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Notes / cues</div>
                      <input value={ex.notes} onChange={e=>updateExInDay(day.id,ex.id,{notes:e.target.value})} placeholder="Tempo, cues, load %…"
                        style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:12,outline:"none",fontFamily:"inherit"}}/>
                    </div>
                  </div>
                </div>
              ))}

              <Btn variant="ghost" color={C.purple} style={{padding:"5px 12px",fontSize:11,marginTop:4}} onClick={()=>setExPicker(day.id)}>+ Add Exercise</Btn>
            </Card>
          ))}

          <Btn variant="ghost" color={C.teal} onClick={addDay}>+ Add Training Day</Btn>

          {/* Ex picker modal */}
          {exPicker&&(
            <Modal title="Add Exercise" onClose={()=>setExPicker(null)}>
              <ExPicker onPick={name=>addExToDay(exPicker,name)} onClose={()=>setExPicker(null)}/>
            </Modal>
          )}

          {/* Assign modal */}
          {modal==="assign"&&(
            <Modal title={`Assign "${prog.name}"`} onClose={()=>setModal(null)} wide>
              <p style={{color:C.sub,fontSize:13,marginBottom:16}}>Clients assigned to this program can have sessions logged against any of its days.</p>
              {clients.length===0&&<div style={{color:C.muted,textAlign:"center",padding:24}}>No clients yet.</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {clients.map(cl=>{
                  const assigned=prog.assignedClients?.includes(cl.id);
                  return(
                    <div key={cl.id} style={{display:"flex",alignItems:"center",gap:12,background:C.s2,borderRadius:10,padding:"10px 14px",border:`1px solid ${assigned?C.green+"44":C.border}`}}>
                      <Avatar name={cl.name} size={30} color={TAG_COLORS[cl.tag]||C.sub}/>
                      <div style={{flex:1}}>
                        <div style={{color:C.text,fontWeight:600,fontSize:13}}>{cl.name}</div>
                        <div style={{color:C.muted,fontSize:11}}>{cl.tag} · {cl.status}</div>
                      </div>
                      {cl.programId&&cl.programId!==prog.id&&<Pill color={C.amber}>Has program</Pill>}
                      <Btn variant={assigned?"danger":"ghost"} color={assigned?C.red:C.green} style={{padding:"5px 12px",fontSize:11}} onClick={()=>toggleAssign(cl.id)}>{assigned?"Unassign":"Assign"}</Btn>
                    </div>
                  );
                })}
              </div>
              <div style={{display:"flex",justifyContent:"flex-end",marginTop:16}}><Btn onClick={()=>setModal(null)}>Done</Btn></div>
            </Modal>
          )}

          {confirm&&<Confirm msg={`Delete "${prog.name}"?`} onConfirm={()=>deleteProg(confirm)} onCancel={()=>setConfirm(null)}/>}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLASS FORMAT BUILDER  (stations / circuits / AMRAPs / intervals)
// ═══════════════════════════════════════════════════════════════════════════════

const FORMAT_TYPES=[
  {value:"station",label:"Station Rotation"},
  {value:"circuit",label:"Circuit (sequential)"},
  {value:"amrap",label:"AMRAP"},
  {value:"emom",label:"EMOM"},
  {value:"tabata",label:"Tabata"},
  {value:"custom",label:"Custom Rounds"},
];

function ClassFormatBuilder({formats,setFormats,classes,setClasses,toast}){
  const [selected,setSelected]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [stPicker,setStPicker]=useState(false); // show station ex picker
  const [loadModal,setLoadModal]=useState(null); // classId to load into
  const fmt=formats.find(f=>f.id===selected);

  const createFormat=()=>{
    const f={id:uid(),name:"New Class Format",type:"circuit",description:"",totalDuration:45,workSec:40,restSec:20,rounds:3,stations:[],createdAt:now()};
    setFormats(fs=>[f,...fs]);
    setSelected(f.id);
    toast("Format created");
  };
  const updateFmt=(id,patch)=>setFormats(fs=>fs.map(f=>f.id===id?{...f,...patch}:f));
  const deleteFmt=(id)=>{ setFormats(fs=>fs.filter(f=>f.id!==id)); if(selected===id)setSelected(null); setConfirm(null); toast("Format deleted","error"); };

  const addStation=(name)=>{
    const s={id:uid(),name,workSec:fmt.workSec,restSec:fmt.restSec,reps:"",notes:"",equipment:""};
    updateFmt(fmt.id,{stations:[...(fmt.stations||[]),s]});
  };
  const updateStation=(sid,patch)=>updateFmt(fmt.id,{stations:fmt.stations.map(s=>s.id===sid?{...s,...patch}:s)});
  const removeStation=(sid)=>updateFmt(fmt.id,{stations:fmt.stations.filter(s=>s.id!==sid)});
  const moveStation=(sid,dir)=>{
    const arr=[...fmt.stations];
    const i=arr.findIndex(s=>s.id===sid);
    const ni=clamp(i+dir,0,arr.length-1);
    if(ni===i)return;
    [arr[i],arr[ni]]=[arr[ni],arr[i]];
    updateFmt(fmt.id,{stations:arr});
  };

  // Load format into a scheduled class
  const loadIntoClass=(classId)=>{
    setClasses(cs=>cs.map(c=>c.id===classId?{...c,formatId:fmt.id,formatName:fmt.name}:c));
    toast(`Format loaded into class ✓`);
    setLoadModal(null);
  };

  const totalTime=()=>{
    if(!fmt)return 0;
    const s=fmt.stations||[];
    if(fmt.type==="station"||fmt.type==="circuit"){
      return Math.round(s.reduce((a,st)=>a+(Number(st.workSec)||0)+(Number(st.restSec)||0),0)*fmt.rounds/60);
    }
    return fmt.totalDuration;
  };

  const STATION_COLOR=(i)=>{ const cols=[C.green,C.blue,C.purple,C.amber,C.red,C.teal]; return cols[i%cols.length]; };

  return(
    <div style={{display:"grid",gridTemplateColumns:"260px 1fr",gap:16,minHeight:520}}>
      {/* List */}
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <Btn color={C.teal} onClick={createFormat}>+ New Class Format</Btn>
        {formats.length===0&&<Card style={{textAlign:"center",padding:32}}><div style={{fontSize:28,marginBottom:8}}>🏋️</div><div style={{color:C.muted,fontSize:13}}>No formats yet.</div></Card>}
        {formats.map(f=>(
          <div key={f.id} onClick={()=>setSelected(f.id)} style={{background:C.surface,border:`1px solid ${selected===f.id?C.teal:C.border}`,borderRadius:12,padding:14,cursor:"pointer",borderLeft:`3px solid ${selected===f.id?C.teal:C.border}`}}>
            <div style={{color:C.text,fontWeight:700,fontSize:14}}>{f.name}</div>
            <div style={{color:C.muted,fontSize:11,marginTop:3}}>{FORMAT_TYPES.find(t=>t.value===f.type)?.label} · {f.stations?.length||0} stations</div>
            <div style={{marginTop:5}}><Pill color={C.teal}>{totalTime(f)||"—"} min est.</Pill></div>
          </div>
        ))}
      </div>

      {/* Editor */}
      {!fmt?(
        <Card style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{textAlign:"center",color:C.muted}}><div style={{fontSize:36,marginBottom:10}}>🏋️</div>Select or create a class format</div>
        </Card>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {/* Format meta */}
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <SL>Format Settings</SL>
              <div style={{display:"flex",gap:8}}>
                <Btn variant="ghost" color={C.teal} style={{padding:"5px 10px",fontSize:11}} onClick={()=>setLoadModal("pick")}>📅 Load into Class</Btn>
                <Btn variant="danger" style={{padding:"5px 10px",fontSize:11}} onClick={()=>setConfirm(fmt.id)}>Delete</Btn>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:12,marginBottom:12}}>
              <Input label="Format name" value={fmt.name} onChange={v=>updateFmt(fmt.id,{name:v})} required/>
              <Select label="Format type" value={fmt.type} onChange={v=>updateFmt(fmt.id,{type:v})} options={FORMAT_TYPES}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:12}}>
              {(fmt.type==="station"||fmt.type==="circuit"||fmt.type==="custom")&&<>
                <Input label="Default work (sec)" type="number" value={fmt.workSec} onChange={v=>updateFmt(fmt.id,{workSec:v})} min="5"/>
                <Input label="Default rest (sec)" type="number" value={fmt.restSec} onChange={v=>updateFmt(fmt.id,{restSec:v})} min="0"/>
                <Input label="Rounds" type="number" value={fmt.rounds} onChange={v=>updateFmt(fmt.id,{rounds:v})} min="1"/>
              </>}
              {fmt.type==="amrap"&&<Input label="AMRAP duration (min)" type="number" value={fmt.totalDuration} onChange={v=>updateFmt(fmt.id,{totalDuration:v})} min="1"/>}
              {fmt.type==="emom"&&<><Input label="EMOM length (min)" type="number" value={fmt.totalDuration} onChange={v=>updateFmt(fmt.id,{totalDuration:v})} min="1"/><Input label="Work (sec)" type="number" value={fmt.workSec} onChange={v=>updateFmt(fmt.id,{workSec:v})}/></>}
              {fmt.type==="tabata"&&<><Input label="Work (sec)" type="number" value={fmt.workSec} onChange={v=>updateFmt(fmt.id,{workSec:v})}/><Input label="Rest (sec)" type="number" value={fmt.restSec} onChange={v=>updateFmt(fmt.id,{restSec:v})}/><Input label="Rounds" type="number" value={fmt.rounds} onChange={v=>updateFmt(fmt.id,{rounds:v})}/></>}
              <Input label="Total class (min)" type="number" value={fmt.totalDuration} onChange={v=>updateFmt(fmt.id,{totalDuration:v})}/>
            </div>
            <Input label="Description / coach notes" value={fmt.description} onChange={v=>updateFmt(fmt.id,{description:v})} placeholder="Class flow, transitions, music cues…"/>
          </Card>

          {/* Station overview strip */}
          {fmt.stations?.length>0&&(
            <div style={{background:C.s2,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"}}>
              <SL>Station Overview · {fmt.stations.length} stations · ~{totalTime()} min estimated</SL>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                {fmt.stations.map((st,i)=>(
                  <div key={st.id} style={{background:STATION_COLOR(i)+"18",border:`1px solid ${STATION_COLOR(i)}44`,borderRadius:9,padding:"8px 12px",minWidth:100,textAlign:"center"}}>
                    <div style={{color:STATION_COLOR(i),fontSize:10,fontWeight:700,marginBottom:2}}>#{i+1}</div>
                    <div style={{color:C.text,fontSize:12,fontWeight:600}}>{st.name}</div>
                    <div style={{color:C.muted,fontSize:10}}>{st.workSec}s on · {st.restSec}s off</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Station / exercise list */}
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <SL>{fmt.type==="station"?"Stations":"Exercises / Movements"}</SL>
              <Btn variant="ghost" color={C.teal} style={{padding:"5px 12px",fontSize:11}} onClick={()=>setStPicker(true)}>+ Add {fmt.type==="station"?"Station":"Exercise"}</Btn>
            </div>

            {fmt.stations?.length===0&&<div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"20px 0"}}>No stations yet. Add exercises or movements to build this format.</div>}

            {fmt.stations?.map((st,i)=>(
              <div key={st.id} style={{background:C.s2,borderRadius:10,padding:"12px 14px",marginBottom:10,border:`1px solid ${STATION_COLOR(i)}33`}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                  <div style={{width:26,height:26,borderRadius:7,background:STATION_COLOR(i)+"22",border:`1px solid ${STATION_COLOR(i)}44`,display:"flex",alignItems:"center",justifyContent:"center",color:STATION_COLOR(i),fontWeight:800,fontSize:12,flexShrink:0}}>{i+1}</div>
                  <input value={st.name} onChange={e=>updateStation(st.id,{name:e.target.value})}
                    style={{flex:1,background:"none",border:"none",color:C.text,fontWeight:700,fontSize:14,outline:"none",fontFamily:"inherit",padding:0}}/>
                  <div style={{display:"flex",gap:4}}>
                    <button onClick={()=>moveStation(st.id,-1)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13}}>▲</button>
                    <button onClick={()=>moveStation(st.id,1)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:13}}>▼</button>
                    <button onClick={()=>removeStation(st.id)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16,lineHeight:1}}>×</button>
                  </div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"80px 80px 80px 1fr 1fr",gap:8}}>
                  <div>
                    <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Work (sec)</div>
                    <input type="number" value={st.workSec} min="5" onChange={e=>updateStation(st.id,{workSec:e.target.value})}
                      style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:STATION_COLOR(i),fontWeight:700,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
                  </div>
                  <div>
                    <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Rest (sec)</div>
                    <input type="number" value={st.restSec} min="0" onChange={e=>updateStation(st.id,{restSec:e.target.value})}
                      style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
                  </div>
                  <div>
                    <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Reps (opt)</div>
                    <input value={st.reps} onChange={e=>updateStation(st.id,{reps:e.target.value})} placeholder="e.g. 10"
                      style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
                  </div>
                  <div>
                    <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Equipment</div>
                    <input value={st.equipment} onChange={e=>updateStation(st.id,{equipment:e.target.value})} placeholder="Barbell, 20kg KB…"
                      style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
                  </div>
                  <div>
                    <div style={{color:C.muted,fontSize:10,marginBottom:3}}>Coach cue</div>
                    <input value={st.notes} onChange={e=>updateStation(st.id,{notes:e.target.value})} placeholder="Form tip, regression…"
                      style={{width:"100%",background:C.s3,border:`1px solid ${C.border}`,borderRadius:6,padding:"5px 8px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit"}}/>
                  </div>
                </div>
              </div>
            ))}
          </Card>

          {/* Station picker */}
          {stPicker&&<Modal title="Add Station / Exercise" onClose={()=>setStPicker(false)}><ExPicker onPick={name=>{addStation(name);setStPicker(false);}} onClose={()=>setStPicker(false)}/></Modal>}

          {/* Load into class modal */}
          {loadModal==="pick"&&(
            <Modal title={`Load "${fmt.name}" into a Class`} onClose={()=>setLoadModal(null)} wide>
              <p style={{color:C.sub,fontSize:13,marginBottom:16}}>Select a scheduled class to attach this format to.</p>
              {classes.filter(c=>c.status==="scheduled").length===0&&<div style={{color:C.muted,textAlign:"center",padding:24}}>No upcoming classes. Schedule a class first.</div>}
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {classes.filter(c=>c.status==="scheduled").map(cl=>(
                  <div key={cl.id} style={{display:"flex",alignItems:"center",gap:12,background:C.s2,borderRadius:10,padding:"12px 14px",border:`1px solid ${cl.formatId===fmt.id?C.teal+"44":C.border}`}}>
                    <div style={{flex:1}}>
                      <div style={{color:C.text,fontWeight:600,fontSize:14}}>{cl.name}</div>
                      <div style={{color:C.muted,fontSize:11}}>{cl.date} · {cl.time} · {cl.bookings?.length||0}/{cl.capacity} enrolled</div>
                      {cl.formatId&&<Pill color={cl.formatId===fmt.id?C.teal:C.amber}>{cl.formatId===fmt.id?"This format":cl.formatName}</Pill>}
                    </div>
                    <Btn variant={cl.formatId===fmt.id?"outline":"ghost"} color={C.teal} style={{padding:"5px 12px",fontSize:11}} onClick={()=>loadIntoClass(cl.id)}>
                      {cl.formatId===fmt.id?"Loaded ✓":"Load"}
                    </Btn>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",justifyContent:"flex-end",marginTop:16}}><Btn onClick={()=>setLoadModal(null)}>Done</Btn></div>
            </Modal>
          )}
          {confirm&&<Confirm msg={`Delete "${fmt.name}"?`} onConfirm={()=>deleteFmt(confirm)} onCancel={()=>setConfirm(null)}/>}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROGRAMS HUB  (tab between Program Builder and Class Format Builder)
// ═══════════════════════════════════════════════════════════════════════════════

function ProgramsHub({programs,setPrograms,formats,setFormats,clients,setClients,classes,setClasses,toast,setView}){
  const [tab,setTab]=useState("programs");
  return(
    <div>
      <div style={{display:"flex",gap:2,marginBottom:20,borderBottom:`1px solid ${C.border}`}}>
        {[["programs","📋 Training Programs",C.purple],["formats","🏋️ Class Formats",C.teal]].map(([id,label,color])=>(
          <button key={id} onClick={()=>setTab(id)} style={{padding:"10px 18px",border:"none",background:"none",cursor:"pointer",color:tab===id?color:C.sub,fontWeight:tab===id?700:500,fontSize:14,borderBottom:`2px solid ${tab===id?color:"transparent"}`,transition:"color 0.1s"}}>
            {label}
          </button>
        ))}
      </div>
      {tab==="programs"&&<ProgramBuilder programs={programs} setPrograms={setPrograms} clients={clients} setClients={setClients} toast={toast} setView={setView}/>}
      {tab==="formats"&&<ClassFormatBuilder formats={formats} setFormats={setFormats} classes={classes} setClasses={setClasses} toast={toast}/>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENTS (with program badge)
// ═══════════════════════════════════════════════════════════════════════════════

function ClientsScreen({clients,setClients,programs,setView,setActiveClient,toast}){
  const [search,setSearch]=useState("");
  const [modal,setModal]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const EMPTY={name:"",email:"",phone:"",dob:"",tag:"General",status:"active",notes:""};
  const filtered=clients.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||c.email.toLowerCase().includes(search.toLowerCase()));
  const SC={active:C.green,inactive:C.red,prospect:C.amber};

  const save=(f)=>{
    if(modal==="add"){ setClients(p=>[...p,{...f,id:uid(),createdAt:now(),sessionCount:0}]); toast("Client added"); }
    else{ setClients(p=>p.map(c=>c.id===modal.client.id?{...c,...f}:c)); toast("Client updated"); }
    setModal(null);
  };
  const del=(id)=>{ setClients(p=>p.filter(c=>c.id!==id)); setConfirm(null); toast("Deleted","error"); };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",gap:10}}>
        <div style={{flex:1,background:C.surface,border:`1px solid ${C.border}`,borderRadius:9,padding:"10px 14px",display:"flex",alignItems:"center",gap:8}}>
          <span style={{color:C.muted}}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search clients…" style={{background:"none",border:"none",color:C.text,fontSize:14,flex:1,outline:"none",fontFamily:"inherit"}}/>
        </div>
        <Btn onClick={()=>setModal("add")}>+ New Client</Btn>
      </div>
      {filtered.length===0?(
        <Card style={{textAlign:"center",padding:48}}>
          <div style={{fontSize:32,marginBottom:10}}>👥</div>
          <div style={{color:C.sub,marginBottom:16}}>{search?"No clients match.":"Add your first client."}</div>
          {!search&&<Btn onClick={()=>setModal("add")}>+ Add Client</Btn>}
        </Card>
      ):(
        <Card style={{padding:0,overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead style={{background:C.s2}}>
              <tr>{["Client","Focus","Status","Program","Sessions","Added",""].map(h=><th key={h} style={{textAlign:"left",color:C.muted,fontSize:11,fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",padding:"12px 16px",borderBottom:`1px solid ${C.border}`}}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map((c)=>{
                const prog=programs.find(p=>p.id===c.programId);
                return(
                  <tr key={c.id} style={{borderBottom:`1px solid ${C.border}`,cursor:"pointer"}}
                    onMouseEnter={e=>e.currentTarget.style.background=C.s2} onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                    onClick={()=>{setActiveClient(c);setView("client");}}>
                    <td style={{padding:"12px 16px"}}><div style={{display:"flex",alignItems:"center",gap:10}}><Avatar name={c.name} size={30} color={TAG_COLORS[c.tag]||C.sub}/><div><div style={{color:C.text,fontWeight:600,fontSize:14}}>{c.name}</div><div style={{color:C.muted,fontSize:11}}>{c.email||"—"}</div></div></div></td>
                    <td style={{padding:"12px 16px"}}><Pill color={TAG_COLORS[c.tag]||C.sub}>{c.tag}</Pill></td>
                    <td style={{padding:"12px 16px"}}><Pill color={SC[c.status]||C.sub}>{c.status}</Pill></td>
                    <td style={{padding:"12px 16px"}}>{prog?<Pill color={C.purple}>{prog.name}</Pill>:<span style={{color:C.muted,fontSize:12}}>—</span>}</td>
                    <td style={{padding:"12px 16px",color:C.sub,fontSize:14}}>{c.sessionCount||0}</td>
                    <td style={{padding:"12px 16px",color:C.muted,fontSize:13}}>{fmtDate(c.createdAt)}</td>
                    <td style={{padding:"12px 16px"}}><div style={{display:"flex",gap:6}} onClick={e=>e.stopPropagation()}>
                      <Btn variant="ghost" color={C.blue} style={{padding:"5px 10px",fontSize:11}} onClick={()=>setModal({client:c})}>Edit</Btn>
                      <Btn variant="danger" style={{padding:"5px 10px",fontSize:11}} onClick={()=>setConfirm(c.id)}>Delete</Btn>
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      {(modal==="add"||modal?.client)&&(
        <Modal title={modal==="add"?"New Client":"Edit Client"} onClose={()=>setModal(null)} wide>
          <ClientForm initial={modal?.client||EMPTY} onSave={save} onClose={()=>setModal(null)}/>
        </Modal>
      )}
      {confirm&&<Confirm msg="Delete this client?" onConfirm={()=>del(confirm)} onCancel={()=>setConfirm(null)}/>}
    </div>
  );
}

function ClientForm({initial,onSave,onClose}){
  const [f,setF]=useState(initial);
  const set=k=>v=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Input label="Full name" value={f.name} onChange={set("name")} placeholder="Jane Smith" required/>
        <Input label="Email" value={f.email} onChange={set("email")} placeholder="jane@email.com"/>
        <Input label="Phone" value={f.phone} onChange={set("phone")} placeholder="+1 555-0100"/>
        <Input label="Date of birth" value={f.dob} onChange={set("dob")} type="date"/>
        <Select label="Focus" value={f.tag} onChange={set("tag")} options={["General","Strength","Fat Loss","Hypertrophy","Endurance","Mobility","Rehab"]}/>
        <Select label="Status" value={f.status} onChange={set("status")} options={["active","inactive","prospect"]}/>
      </div>
      <Input label="Notes" value={f.notes} onChange={set("notes")} placeholder="Injuries, preferences, goals…"/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}><Btn variant="outline" onClick={onClose}>Cancel</Btn><Btn disabled={!f.name.trim()} onClick={()=>onSave(f)}>Save Client</Btn></div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIENT PROFILE (shows assigned program)
// ═══════════════════════════════════════════════════════════════════════════════

function ClientProfile({client,clients,setClients,sessions,programs,setView,setActiveClient,toast}){
  const [modal,setModal]=useState(null);
  const prog=programs.find(p=>p.id===client.programId);
  const clientSessions=sessions.filter(s=>s.clientId===client.id).sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt));

  const editClient=(f)=>{ setClients(p=>p.map(c=>c.id===client.id?{...c,...f}:c)); setActiveClient(prev=>({...prev,...f})); setModal(null); toast("Updated"); };

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <Card style={{display:"flex",alignItems:"flex-start",gap:16}}>
        <Avatar name={client.name} size={56} color={TAG_COLORS[client.tag]||C.sub}/>
        <div style={{flex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4,flexWrap:"wrap"}}>
            <span style={{color:C.text,fontWeight:800,fontSize:20}}>{client.name}</span>
            <Pill color={client.status==="active"?C.green:client.status==="inactive"?C.red:C.amber}>{client.status}</Pill>
            <Pill color={TAG_COLORS[client.tag]||C.sub}>{client.tag}</Pill>
            {prog&&<Pill color={C.purple}>📋 {prog.name}</Pill>}
          </div>
          <div style={{color:C.sub,fontSize:13}}>{client.email||"No email"} {client.phone&&`· ${client.phone}`}</div>
          {client.notes&&<div style={{color:C.muted,fontSize:12,marginTop:6,fontStyle:"italic"}}>"{client.notes}"</div>}
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn variant="ghost" color={C.blue} onClick={()=>setModal("edit")}>Edit</Btn>
          <Btn onClick={()=>setView("sessions")}>+ Log Session</Btn>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
        {[{label:"Total Sessions",val:clientSessions.length,color:C.green},{label:"Last Session",val:clientSessions[0]?fmtDate(clientSessions[0].startedAt):"Never",color:C.blue},{label:"Client Since",val:fmtDate(client.createdAt),color:C.sub}].map(s=>(
          <Card key={s.label} style={{textAlign:"center",padding:16}}>
            <div style={{color:C.muted,fontSize:11,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4}}>{s.label}</div>
            <div style={{color:s.color,fontWeight:800,fontSize:22}}>{s.val}</div>
          </Card>
        ))}
      </div>

      {prog&&(
        <Card style={{borderColor:C.purple+"44"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <SL>Assigned Program</SL>
            <Pill color={C.purple}>📋 {prog.name}</Pill>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:8}}>
            {prog.days?.map((d,i)=>(
              <div key={d.id} style={{background:C.s2,borderRadius:9,padding:"10px 12px",border:`1px solid ${C.border}`}}>
                <div style={{color:C.text,fontWeight:700,fontSize:13,marginBottom:2}}>{d.label}</div>
                {d.focus&&<div style={{marginBottom:6}}><Pill color={C.purple}>{d.focus}</Pill></div>}
                <div style={{color:C.muted,fontSize:11}}>{d.exercises?.length||0} exercises</div>
                {d.exercises?.slice(0,3).map(e=><div key={e.id} style={{color:C.sub,fontSize:11,marginTop:2}}>· {e.name} {e.sets}×{e.reps}</div>)}
                {d.exercises?.length>3&&<div style={{color:C.muted,fontSize:10,marginTop:2}}>+{d.exercises.length-3} more</div>}
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <SL>Session History</SL>
        {clientSessions.length===0?(
          <div style={{textAlign:"center",padding:"24px 0",color:C.muted}}>No sessions yet. <span onClick={()=>setView("sessions")} style={{color:C.green,cursor:"pointer"}}>Log the first one →</span></div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {clientSessions.map(s=>(
              <div key={s.id} style={{background:C.s2,borderRadius:10,padding:"12px 14px",border:`1px solid ${C.border}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{color:C.text,fontWeight:700,fontSize:14}}>{s.name||"Untitled"}</div>
                    <div style={{color:C.muted,fontSize:12,marginTop:2}}>{fmtDate(s.startedAt)} · {s.exercises?.length||0} exercises · {s.exercises?.reduce((a,e)=>a+(e.sets?.length||0),0)||0} sets{s.programDay?` · ${s.programDay}`:""}</div>
                  </div>
                  <span style={{color:C.muted,fontSize:11}}>{fmtTime(s.startedAt)}</span>
                </div>
                {s.notes&&<div style={{color:C.sub,fontSize:12,marginTop:6,fontStyle:"italic"}}>{s.notes}</div>}
                {s.exercises?.some(e=>e.sets?.some(st=>st.pr))&&(
                  <div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap"}}>
                    {s.exercises.flatMap(e=>e.sets?.filter(st=>st.pr).map(st=><Pill key={st.id} color={C.amber}>🏆 {e.name}: {st.weight}kg×{st.reps}</Pill>))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {modal==="edit"&&<Modal title="Edit Client" onClose={()=>setModal(null)} wide><ClientForm initial={client} onSave={editClient} onClose={()=>setModal(null)}/></Modal>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SESSION LOGGER  (load from program day)
// ═══════════════════════════════════════════════════════════════════════════════

function SessionLogger({clients,sessions,setSessions,setClients,activeClient,programs,toast}){
  const [clientId,setClientId]=useState(activeClient?.id||"");
  const [name,setName]=useState("");
  const [notes,setNotes]=useState("");
  const [exercises,setExercises]=useState([]);
  const [exPicker,setExPicker]=useState(false);
  const [saved,setSaved]=useState(false);
  const [programDay,setProgramDay]=useState("");
  const [loadModal,setLoadModal]=useState(false);

  const client=clients.find(c=>c.id===clientId);
  const prog=programs.find(p=>p.id===client?.programId);

  const loadFromDay=(day)=>{
    setName(day.label+(day.focus?` — ${day.focus}`:""));
    setProgramDay(day.label);
    setExercises(day.exercises.map(e=>({id:uid(),name:e.name,sets:[],templateSets:e.sets,templateReps:e.reps,templateRest:e.rest,notes:e.notes})));
    setLoadModal(false);
    toast("Program day loaded ✓");
  };

  const addSet=(exId)=>setExercises(p=>p.map(e=>e.id===exId?{...e,sets:[...e.sets,{id:uid(),reps:"",weight:"",done:false,pr:false}]}:e));
  const updateSet=(exId,sid,field,val)=>setExercises(p=>p.map(e=>e.id!==exId?e:{...e,sets:e.sets.map(s=>s.id!==sid?s:{...s,[field]:val})}));
  const removeSet=(exId,sid)=>setExercises(p=>p.map(e=>e.id!==exId?e:{...e,sets:e.sets.filter(s=>s.id!==sid)}));
  const removeEx=(exId)=>setExercises(p=>p.filter(e=>e.id!==exId));

  const checkPR=(exId,sid,weight,reps)=>{
    if(!clientId||!weight||!reps)return;
    const exName=exercises.find(e=>e.id===exId)?.name;
    const prev=sessions.filter(s=>s.clientId===clientId).flatMap(s=>s.exercises||[]).filter(e=>e.name===exName).flatMap(e=>e.sets||[]).filter(s=>s.done&&Number(s.reps)===Number(reps)).map(s=>Number(s.weight));
    const isPR=prev.length===0||Number(weight)>Math.max(...prev);
    updateSet(exId,sid,"pr",isPR);
  };

  const save=()=>{
    if(!clientId){toast("Select a client","error");return;}
    setSessions(p=>[{id:uid(),clientId,name:name||`Session ${fmtDate(now())}`,notes,exercises,programDay,startedAt:now()},...p]);
    setClients(p=>p.map(c=>c.id===clientId?{...c,sessionCount:(c.sessionCount||0)+1}:c));
    toast("Session saved! 💪"); setSaved(true);
  };

  const totalSets=exercises.reduce((a,e)=>a+(e.sets?.length||0),0);
  const doneSets=exercises.reduce((a,e)=>a+(e.sets?.filter(s=>s.done)?.length||0),0);
  const hasPR=exercises.some(e=>e.sets?.some(s=>s.pr&&s.done));

  if(saved)return(
    <Card style={{textAlign:"center",padding:48}}>
      <div style={{fontSize:40,marginBottom:12}}>💪</div>
      <div style={{color:C.green,fontWeight:800,fontSize:22,marginBottom:8}}>Session Saved!</div>
      {hasPR&&<div style={{color:C.amber,fontWeight:700,marginBottom:16}}>🏆 New PR detected!</div>}
      <div style={{color:C.sub,marginBottom:24}}>{totalSets} sets logged for {client?.name}</div>
      <Btn variant="ghost" onClick={()=>{setSaved(false);setExercises([]);setName("");setNotes("");setProgramDay("");}}>Log Another</Btn>
    </Card>
  );

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <Card>
        <SL>Session Details</SL>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Select label="Client" value={clientId} onChange={v=>{setClientId(v);setExercises([]);setProgramDay("");}} required options={[{value:"",label:"— Select client —"},...clients.map(c=>({value:c.id,label:c.name}))]}/>
          <Input label="Session name" value={name} onChange={setName} placeholder="e.g. Lower Body Power"/>
        </div>
        <div style={{display:"flex",gap:10,alignItems:"flex-end"}}>
          <div style={{flex:1}}><Input label="Notes" value={notes} onChange={setNotes} placeholder="Coach notes, cues…"/></div>
          {prog&&<Btn variant="ghost" color={C.purple} style={{padding:"9px 14px",whiteSpace:"nowrap"}} onClick={()=>setLoadModal(true)}>📋 Load from Program</Btn>}
        </div>
        {programDay&&<div style={{marginTop:10}}><Pill color={C.purple}>📋 {programDay}</Pill></div>}
      </Card>

      {exercises.length>0&&(
        <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 16px",display:"flex",alignItems:"center",gap:16}}>
          <div style={{flex:1}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}><span style={{color:C.sub,fontSize:12}}>Sets completed</span><span style={{color:C.green,fontWeight:700,fontSize:13}}>{doneSets}/{totalSets}</span></div>
            <div style={{height:6,background:C.s3,borderRadius:3}}><div style={{height:"100%",width:`${totalSets?doneSets/totalSets*100:0}%`,background:C.green,borderRadius:3,transition:"width 0.3s"}}/></div>
          </div>
          {hasPR&&<Pill color={C.amber}>🏆 PR incoming!</Pill>}
        </div>
      )}

      {exercises.map(ex=>(
        <Card key={ex.id}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div>
              <span style={{color:C.text,fontWeight:700,fontSize:15}}>{ex.name}</span>
              {ex.templateSets&&<span style={{color:C.muted,fontSize:11,marginLeft:10}}>Target: {ex.templateSets}×{ex.templateReps} · {ex.templateRest}s rest</span>}
            </div>
            <div style={{display:"flex",gap:8}}>
              <Btn variant="ghost" color={C.green} style={{padding:"5px 10px",fontSize:11}} onClick={()=>addSet(ex.id)}>+ Set</Btn>
              <Btn variant="danger" style={{padding:"5px 10px",fontSize:11}} onClick={()=>removeEx(ex.id)}>Remove</Btn>
            </div>
          </div>
          {ex.notes&&<div style={{color:C.sub,fontSize:11,marginBottom:8,fontStyle:"italic"}}>💡 {ex.notes}</div>}
          {ex.sets.length===0?(
            <div style={{color:C.muted,fontSize:12,textAlign:"center",padding:"10px 0"}}>No sets — <span onClick={()=>addSet(ex.id)} style={{color:C.green,cursor:"pointer"}}>add first set</span></div>
          ):(
            <>
              <div style={{display:"grid",gridTemplateColumns:"32px 1fr 1fr 36px 28px",gap:8,padding:"0 0 6px",borderBottom:`1px solid ${C.border}`}}>
                {["#","Weight (kg)","Reps","✓",""].map((h,i)=><div key={i} style={{color:C.muted,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em"}}>{h}</div>)}
              </div>
              {ex.sets.map((s,si)=>(
                <div key={s.id} style={{display:"grid",gridTemplateColumns:"32px 1fr 1fr 36px 28px",gap:8,padding:"8px 0",borderBottom:`1px solid ${C.border}`,alignItems:"center",background:s.pr&&s.done?C.amber+"08":"transparent"}}>
                  <span style={{color:C.muted,fontSize:13,fontWeight:700}}>{si+1}</span>
                  <input type="number" value={s.weight} placeholder="0" onChange={e=>{updateSet(ex.id,s.id,"weight",e.target.value);if(s.done)checkPR(ex.id,s.id,e.target.value,s.reps);}}
                    style={{background:C.s2,border:`1px solid ${C.border2}`,borderRadius:7,padding:"7px 10px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit",width:"100%"}}/>
                  <input type="number" value={s.reps} placeholder="0" onChange={e=>{updateSet(ex.id,s.id,"reps",e.target.value);if(s.done)checkPR(ex.id,s.id,s.weight,e.target.value);}}
                    style={{background:C.s2,border:`1px solid ${C.border2}`,borderRadius:7,padding:"7px 10px",color:C.text,fontSize:13,outline:"none",fontFamily:"inherit",width:"100%"}}/>
                  <div onClick={()=>{const done=!s.done;updateSet(ex.id,s.id,"done",done);if(done)checkPR(ex.id,s.id,s.weight,s.reps);}}
                    style={{width:32,height:32,borderRadius:7,border:`2px solid ${s.done?C.green:C.border}`,background:s.done?C.green:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:s.done?"#000":C.muted,fontSize:14,fontWeight:800}}>{s.done?"✓":""}</div>
                  <div onClick={()=>removeSet(ex.id,s.id)} style={{color:C.muted,cursor:"pointer",fontSize:16,textAlign:"center"}}>×</div>
                  {s.pr&&s.done&&<div style={{gridColumn:"1/-1"}}><Pill color={C.amber}>🏆 New PR!</Pill></div>}
                </div>
              ))}
            </>
          )}
        </Card>
      ))}

      <div style={{display:"flex",gap:10,alignItems:"center"}}>
        <Btn variant="ghost" color={C.green} onClick={()=>setExPicker(true)}>+ Add Exercise</Btn>
        <div style={{flex:1}}/>
        <Btn disabled={!clientId||exercises.length===0} onClick={save} style={{padding:"10px 24px"}}>Save Session</Btn>
      </div>

      {exPicker&&<Modal title="Add Exercise" onClose={()=>setExPicker(false)}><ExPicker onPick={name=>{setExercises(p=>[...p,{id:uid(),name,sets:[]}]);setExPicker(false);}} onClose={()=>setExPicker(false)}/></Modal>}

      {loadModal&&prog&&(
        <Modal title={`Load from: ${prog.name}`} onClose={()=>setLoadModal(false)} wide>
          <p style={{color:C.sub,fontSize:13,marginBottom:16}}>Select a training day to pre-load exercises. You can still add or remove exercises after loading.</p>
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {prog.days?.map(d=>(
              <div key={d.id} style={{background:C.s2,borderRadius:10,padding:"14px 16px",border:`1px solid ${C.border}`,cursor:"pointer"}} onClick={()=>loadFromDay(d)}
                onMouseEnter={e=>e.currentTarget.style.borderColor=C.purple} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <div style={{color:C.text,fontWeight:700,fontSize:14}}>{d.label}</div>
                    {d.focus&&<Pill color={C.purple}>{d.focus}</Pill>}
                  </div>
                  <div style={{color:C.muted,fontSize:12}}>{d.exercises?.length||0} exercises</div>
                </div>
                {d.exercises?.length>0&&(
                  <div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap"}}>
                    {d.exercises.map(e=><span key={e.id} style={{fontSize:11,color:C.sub,background:C.s3,padding:"2px 7px",borderRadius:5}}>{e.name} {e.sets}×{e.reps}</span>)}
                  </div>
                )}
              </div>
            ))}
            {!prog.days?.length&&<div style={{color:C.muted,textAlign:"center",padding:24}}>No days built yet. Add days in the Programs section.</div>}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// GROUP CLASSES  (shows attached format)
// ═══════════════════════════════════════════════════════════════════════════════

function ClassesScreen({clients,classes,setClasses,formats,toast}){
  const [selected,setSelected]=useState(null);
  const [modal,setModal]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [fmtModal,setFmtModal]=useState(false);
  const sorted=[...classes].sort((a,b)=>new Date(a.date+" "+a.time)-new Date(b.date+" "+b.time));
  const sel=classes.find(c=>c.id===selected);
  const selFmt=sel?formats.find(f=>f.id===sel.formatId):null;
  const EMPTY={name:"",date:"",time:"",duration:45,capacity:12,location:"",notes:""};

  const saveClass=(f)=>{
    if(modal==="add"){const c={...f,id:uid(),bookings:[],status:"scheduled",createdAt:now()};setClasses(p=>[...p,c]);setSelected(c.id);toast("Class scheduled");}
    else{setClasses(p=>p.map(c=>c.id===modal.cls.id?{...c,...f}:c));toast("Class updated");}
    setModal(null);
  };
  const del=(id)=>{setClasses(p=>p.filter(c=>c.id!==id));if(selected===id)setSelected(null);setConfirm(null);toast("Deleted","error");};
  const toggleBooking=(cid,clientId)=>{
    setClasses(p=>p.map(cl=>{
      if(cl.id!==cid)return cl;
      const has=cl.bookings.some(b=>b.clientId===clientId);
      if(has)return{...cl,bookings:cl.bookings.filter(b=>b.clientId!==clientId)};
      if(cl.bookings.length>=Number(cl.capacity)){toast("Class full","error");return cl;}
      return{...cl,bookings:[...cl.bookings,{clientId,bookedAt:now(),attendance:null}]};
    }));
  };
  const markAttendance=(cid,clientId,status)=>{
    setClasses(p=>p.map(cl=>cl.id!==cid?cl:{...cl,bookings:cl.bookings.map(b=>b.clientId!==clientId?b:{...b,attendance:status})}));
  };
  const completeClass=(id)=>{setClasses(p=>p.map(c=>c.id!==id?c:{...c,status:"completed"}));toast("Marked as completed ✓");};
  const detachFormat=(id)=>{setClasses(p=>p.map(c=>c.id!==id?c:{...c,formatId:undefined,formatName:undefined}));toast("Format detached");};
  const AT={attended:C.green,"no-show":C.red,late:C.amber};

  return(
    <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:16,minHeight:500}}>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <Btn onClick={()=>setModal("add")}>+ New Class</Btn>
        {sorted.length===0&&<Card style={{textAlign:"center",padding:32}}><div style={{fontSize:28,marginBottom:8}}>📅</div><div style={{color:C.muted,fontSize:13}}>No classes yet.</div></Card>}
        {sorted.map(c=>(
          <div key={c.id} onClick={()=>setSelected(c.id)} style={{background:C.surface,border:`1px solid ${selected===c.id?C.green:C.border}`,borderRadius:12,padding:14,cursor:"pointer",borderLeft:`3px solid ${c.status==="completed"?C.muted:c.status==="cancelled"?C.red:C.green}`}}>
            <div style={{display:"flex",justifyContent:"space-between"}}><div style={{color:C.text,fontWeight:700,fontSize:14}}>{c.name}</div><Pill color={c.status==="completed"?C.muted:C.green}>{c.status}</Pill></div>
            <div style={{color:C.sub,fontSize:12,marginTop:4}}>{c.date} · {c.time} · {c.duration}min</div>
            <div style={{color:C.muted,fontSize:11,marginTop:2}}>{c.bookings.length}/{c.capacity} enrolled</div>
            {c.formatId&&<div style={{marginTop:5}}><Pill color={C.teal}>🏋️ {c.formatName}</Pill></div>}
          </div>
        ))}
      </div>

      {!sel?(
        <Card style={{display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{textAlign:"center",color:C.muted}}><div style={{fontSize:32,marginBottom:10}}>📅</div>Select a class</div>
        </Card>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
              <div><div style={{color:C.text,fontWeight:800,fontSize:18}}>{sel.name}</div><div style={{color:C.sub,fontSize:13,marginTop:2}}>{sel.date} · {sel.time} · {sel.duration}min{sel.location&&` · ${sel.location}`}</div></div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <Btn variant="ghost" color={C.blue} style={{padding:"6px 12px",fontSize:11}} onClick={()=>setModal({cls:sel})}>Edit</Btn>
                {sel.status==="scheduled"&&<Btn variant="ghost" color={C.green} style={{padding:"6px 12px",fontSize:11}} onClick={()=>completeClass(sel.id)}>✓ Complete</Btn>}
                <Btn variant="danger" style={{padding:"6px 12px",fontSize:11}} onClick={()=>setConfirm(sel.id)}>Delete</Btn>
              </div>
            </div>

            {/* Format section */}
            <div style={{background:C.s2,borderRadius:10,padding:"12px 14px",border:`1px solid ${selFmt?C.teal+"44":C.border}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <SL style={{marginBottom:4}}>Class Format</SL>
                  {selFmt?(
                    <div>
                      <div style={{color:C.text,fontWeight:700,fontSize:14}}>{selFmt.name}</div>
                      <div style={{color:C.muted,fontSize:11}}>{FORMAT_TYPES.find(t=>t.value===selFmt.type)?.label} · {selFmt.stations?.length||0} stations/exercises</div>
                    </div>
                  ):<div style={{color:C.muted,fontSize:13}}>No format attached yet.</div>}
                </div>
                <div style={{display:"flex",gap:8}}>
                  {selFmt&&sel.status==="scheduled"&&<Btn variant="danger" style={{padding:"5px 10px",fontSize:11}} onClick={()=>detachFormat(sel.id)}>Detach</Btn>}
                  {sel.status==="scheduled"&&<Btn variant="ghost" color={C.teal} style={{padding:"5px 10px",fontSize:11}} onClick={()=>setFmtModal(true)}>📋 Attach Format</Btn>}
                </div>
              </div>
              {selFmt?.stations?.length>0&&(
                <div style={{marginTop:12,display:"flex",gap:6,flexWrap:"wrap"}}>
                  {selFmt.stations.map((st,i)=>{
                    const cols=[C.green,C.blue,C.purple,C.amber,C.red,C.teal];
                    const col=cols[i%cols.length];
                    return <div key={st.id} style={{background:col+"18",border:`1px solid ${col}33`,borderRadius:7,padding:"5px 10px",fontSize:11,color:col,fontWeight:600}}>#{i+1} {st.name}<span style={{color:C.muted,fontWeight:400}}> {st.workSec}s</span></div>;
                  })}
                </div>
              )}
            </div>
          </Card>

          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
            {[{label:"Enrolled",val:`${sel.bookings.length}/${sel.capacity}`,color:C.text},{label:"Attended",val:sel.bookings.filter(b=>b.attendance==="attended").length,color:C.green},{label:"No-shows",val:sel.bookings.filter(b=>b.attendance==="no-show").length,color:C.red}].map(s=>(
              <div key={s.label} style={{background:C.s2,border:`1px solid ${C.border}`,borderRadius:9,padding:12,textAlign:"center"}}>
                <div style={{color:C.muted,fontSize:10,textTransform:"uppercase",letterSpacing:"0.06em"}}>{s.label}</div>
                <div style={{color:s.color,fontWeight:800,fontSize:22}}>{s.val}</div>
              </div>
            ))}
          </div>

          <Card>
            <SL>Roster</SL>
            {sel.bookings.length===0&&<div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"10px 0"}}>No one enrolled.</div>}
            <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:14}}>
              {sel.bookings.map(b=>{
                const cl=clients.find(c=>c.id===b.clientId);
                if(!cl)return null;
                return(
                  <div key={b.clientId} style={{display:"flex",alignItems:"center",gap:10,background:C.s2,borderRadius:9,padding:"10px 12px",border:`1px solid ${C.border}`}}>
                    <Avatar name={cl.name} size={28} color={TAG_COLORS[cl.tag]||C.sub}/>
                    <span style={{color:C.text,fontWeight:600,fontSize:13,flex:1}}>{cl.name}</span>
                    {sel.status==="scheduled"&&(
                      <div style={{display:"flex",gap:5}}>
                        {["attended","late","no-show"].map(s=>(
                          <button key={s} onClick={()=>markAttendance(sel.id,b.clientId,b.attendance===s?null:s)} style={{padding:"3px 9px",borderRadius:6,border:`1px solid ${b.attendance===s?(AT[s]||C.green):C.border}`,background:b.attendance===s?(AT[s]||C.green)+"20":"transparent",color:b.attendance===s?(AT[s]||C.green):C.muted,fontSize:11,fontWeight:600,cursor:"pointer"}}>{s}</button>
                        ))}
                      </div>
                    )}
                    {b.attendance&&sel.status!=="scheduled"&&<Pill color={AT[b.attendance]||C.sub}>{b.attendance}</Pill>}
                    <button onClick={()=>toggleBooking(sel.id,b.clientId)} style={{background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:16}}>×</button>
                  </div>
                );
              })}
            </div>
            {sel.status==="scheduled"&&(
              <>
                <SL>Add Client</SL>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {clients.filter(c=>!sel.bookings.some(b=>b.clientId===c.id)).map(c=>(
                    <button key={c.id} onClick={()=>toggleBooking(sel.id,c.id)} style={{display:"flex",alignItems:"center",gap:7,padding:"6px 12px",background:C.s2,border:`1px solid ${C.border}`,borderRadius:8,color:C.sub,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>
                      <Avatar name={c.name} size={20} color={TAG_COLORS[c.tag]||C.sub}/>{c.name}
                    </button>
                  ))}
                  {clients.filter(c=>!sel.bookings.some(b=>b.clientId===c.id)).length===0&&<div style={{color:C.muted,fontSize:12}}>All clients enrolled.</div>}
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {fmtModal&&sel&&(
        <Modal title="Attach Class Format" onClose={()=>setFmtModal(false)} wide>
          <p style={{color:C.sub,fontSize:13,marginBottom:16}}>Choose a format to attach to this class. You can build new formats in the Programs section.</p>
          {formats.length===0?<div style={{color:C.muted,textAlign:"center",padding:24}}>No formats built yet. Go to Programs → Class Formats.</div>:(
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {formats.map(f=>(
                <div key={f.id} style={{background:C.s2,borderRadius:10,padding:"12px 14px",border:`1px solid ${sel.formatId===f.id?C.teal+"55":C.border}`,cursor:"pointer"}}
                  onClick={()=>{setClasses(cs=>cs.map(c=>c.id===sel.id?{...c,formatId:f.id,formatName:f.name}:c));toast("Format attached ✓");setFmtModal(false);}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div><div style={{color:C.text,fontWeight:700,fontSize:14}}>{f.name}</div><div style={{color:C.muted,fontSize:11}}>{FORMAT_TYPES.find(t=>t.value===f.type)?.label} · {f.stations?.length||0} stations · {f.totalDuration}min</div></div>
                    {sel.formatId===f.id&&<Pill color={C.teal}>Attached</Pill>}
                  </div>
                  {f.stations?.length>0&&<div style={{marginTop:8,display:"flex",gap:5,flexWrap:"wrap"}}>{f.stations.slice(0,6).map((s,i)=>{const c=[C.green,C.blue,C.purple,C.amber,C.red,C.teal][i%6];return <span key={s.id} style={{fontSize:10,background:c+"15",color:c,padding:"2px 7px",borderRadius:4}}>{s.name}</span>;})}{f.stations.length>6&&<span style={{fontSize:10,color:C.muted}}>+{f.stations.length-6}</span>}</div>}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {(modal==="add"||modal?.cls)&&<Modal title={modal==="add"?"New Class":"Edit Class"} onClose={()=>setModal(null)} wide><ClassForm initial={modal?.cls||EMPTY} onSave={saveClass} onClose={()=>setModal(null)}/></Modal>}
      {confirm&&<Confirm msg="Delete this class?" onConfirm={()=>del(confirm)} onCancel={()=>setConfirm(null)}/>}
    </div>
  );
}

function ClassForm({initial,onSave,onClose}){
  const [f,setF]=useState(initial);
  const set=k=>v=>setF(p=>({...p,[k]:v}));
  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <Input label="Class name" value={f.name} onChange={set("name")} required/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Input label="Date" value={f.date} onChange={set("date")} type="date" required/>
        <Input label="Time" value={f.time} onChange={set("time")} type="time" required/>
        <Input label="Duration (min)" value={f.duration} onChange={set("duration")} type="number"/>
        <Input label="Max capacity" value={f.capacity} onChange={set("capacity")} type="number"/>
      </div>
      <Input label="Location" value={f.location} onChange={set("location")} placeholder="Studio A…"/>
      <Input label="Notes" value={f.notes} onChange={set("notes")} placeholder="Equipment, format notes…"/>
      <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}><Btn variant="outline" onClick={onClose}>Cancel</Btn><Btn disabled={!f.name.trim()||!f.date||!f.time} onClick={()=>onSave(f)}>Save Class</Btn></div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════

function Dashboard({clients,sessions,classes,programs,formats,setView,setActiveClient}){
  const active=clients.filter(c=>c.status==="active");
  const upcoming=[...classes].filter(c=>c.status==="scheduled").sort((a,b)=>new Date(a.date+" "+a.time)-new Date(b.date+" "+b.time)).slice(0,4);
  const recent=[...sessions].sort((a,b)=>new Date(b.startedAt)-new Date(a.startedAt)).slice(0,5);
  const totalPRs=sessions.reduce((a,s)=>a+(s.exercises||[]).reduce((b,e)=>b+(e.sets||[]).filter(st=>st.pr&&st.done).length,0),0);

  return(
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
        {[{label:"Active Clients",val:active.length,sub:`${clients.length} total`,color:C.green,icon:"👥"},{label:"Sessions Logged",val:sessions.length,sub:"all time",color:C.blue,icon:"⚡"},{label:"Programs Built",val:programs.length,sub:`${formats.length} class formats`,color:C.purple,icon:"📋"},{label:"PRs Logged",val:totalPRs,sub:"all time",color:C.amber,icon:"🏆"}].map(s=>(
          <Card key={s.label} style={{padding:"14px 16px"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:11,color:C.sub}}>{s.label}</span><span style={{fontSize:16}}>{s.icon}</span></div>
            <div style={{fontSize:30,fontWeight:800,color:C.text,lineHeight:1}}>{s.val}</div>
            <div style={{fontSize:11,color:s.color,fontWeight:600,marginTop:4}}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <SL>Upcoming Classes</SL>
            <span onClick={()=>setView("classes")} style={{color:C.green,fontSize:12,cursor:"pointer"}}>View all →</span>
          </div>
          {upcoming.length===0?<div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"16px 0"}}>No classes scheduled. <span onClick={()=>setView("classes")} style={{color:C.green,cursor:"pointer"}}>Add one →</span></div>:
            upcoming.map((c,i)=>(
              <div key={c.id} style={{display:"flex",gap:12,padding:"10px 0",borderBottom:i<upcoming.length-1?`1px solid ${C.border}`:"none"}}>
                <div style={{width:3,borderRadius:2,background:C.green,flexShrink:0,alignSelf:"stretch"}}/>
                <div style={{flex:1}}>
                  <div style={{color:C.text,fontWeight:600,fontSize:13}}>{c.name}</div>
                  <div style={{color:C.muted,fontSize:11}}>{c.date} · {c.time} · {c.bookings.length}/{c.capacity}</div>
                  {c.formatId&&<Pill color={C.teal}>{c.formatName}</Pill>}
                </div>
              </div>
            ))
          }
        </Card>

        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <SL>Recent Sessions</SL>
            <span onClick={()=>setView("sessions")} style={{color:C.green,fontSize:12,cursor:"pointer"}}>Log session →</span>
          </div>
          {recent.length===0?<div style={{color:C.muted,fontSize:13,textAlign:"center",padding:"16px 0"}}>No sessions yet. <span onClick={()=>setView("sessions")} style={{color:C.green,cursor:"pointer"}}>Log first →</span></div>:
            recent.map((s,i)=>{
              const cl=clients.find(c=>c.id===s.clientId);
              const hasPR=s.exercises?.some(e=>e.sets?.some(st=>st.pr&&st.done));
              return(
                <div key={s.id} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:i<recent.length-1?`1px solid ${C.border}`:"none",alignItems:"center"}}>
                  {cl&&<Avatar name={cl.name} size={28} color={TAG_COLORS[cl.tag]||C.sub}/>}
                  <div style={{flex:1}}><div style={{color:C.text,fontSize:13,fontWeight:600}}>{cl?.name||"?"} — {s.name}</div><div style={{color:C.muted,fontSize:11}}>{fmtDate(s.startedAt)}{s.programDay&&` · ${s.programDay}`}</div></div>
                  {hasPR&&<Pill color={C.amber}>🏆</Pill>}
                </div>
              );
            })
          }
        </Card>
      </div>

      {active.length>0&&(
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <SL>Active Clients</SL>
            <span onClick={()=>setView("clients")} style={{color:C.green,fontSize:12,cursor:"pointer"}}>All →</span>
          </div>
          <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
            {active.slice(0,10).map(c=>(
              <div key={c.id} onClick={()=>{setActiveClient(c);setView("client");}} style={{background:C.s2,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px",textAlign:"center",cursor:"pointer",minWidth:90}}>
                <Avatar name={c.name} size={34} color={TAG_COLORS[c.tag]||C.sub}/>
                <div style={{color:C.text,fontWeight:600,fontSize:12,marginTop:8}}>{c.name.split(" ")[0]}</div>
                {c.programId&&<div style={{marginTop:3}}><Pill color={C.purple}>📋</Pill></div>}
                <div style={{color:C.muted,fontSize:10,marginTop:2}}>{c.sessionCount||0} sessions</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════════════════

const NAV=[
  {id:"dashboard",label:"Dashboard",icon:"▦"},
  {id:"clients",  label:"Clients",  icon:"👥"},
  {id:"sessions", label:"Log Session",icon:"⚡"},
  {id:"classes",  label:"Classes",  icon:"📅"},
  {id:"programs", label:"Programs", icon:"📋"},
];

function Sidebar({active,setActive,counts}){
  return(
    <aside style={{width:200,background:C.surface,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",flexShrink:0}}>
      <div style={{padding:"18px 16px 14px",borderBottom:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:28,height:28,borderRadius:7,background:C.green,display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{fontSize:14,fontWeight:900,color:"#000"}}>F</span></div>
          <div><div style={{color:C.text,fontWeight:800,fontSize:14}}>FitOS</div><div style={{color:C.muted,fontSize:10}}>Coach Portal</div></div>
        </div>
      </div>
      <nav style={{padding:"10px 8px",flex:1,display:"flex",flexDirection:"column",gap:2}}>
        {NAV.map(item=>{
          const isActive=active===item.id||(active==="client"&&item.id==="clients");
          const col=item.id==="programs"?C.purple:C.green;
          return(
            <button key={item.id} onClick={()=>setActive(item.id)} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",borderRadius:8,border:"none",cursor:"pointer",textAlign:"left",background:isActive?col+"18":"transparent",color:isActive?col:C.sub,fontWeight:isActive?700:500,fontSize:13}}>
              <span style={{fontSize:14}}>{item.icon}</span>
              {item.label}
              {counts[item.id]>0&&<span style={{marginLeft:"auto",background:col+"22",color:col,fontSize:10,fontWeight:700,padding:"1px 6px",borderRadius:10}}>{counts[item.id]}</span>}
            </button>
          );
        })}
      </nav>
      <div style={{padding:"12px 14px",borderTop:`1px solid ${C.border}`}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <Avatar name="J" size={30} color={C.purple}/>
          <div><div style={{color:C.text,fontSize:12,fontWeight:700}}>Jordan Reeves</div><div style={{color:C.muted,fontSize:10}}>Head Coach</div></div>
        </div>
      </div>
    </aside>
  );
}

export default function App(){
  const [view,setView]     =useState("dashboard");
  const [clients,setClients]=useLS("fitos_clients",[]);
  const [sessions,setSessions]=useLS("fitos_sessions",[]);
  const [classes,setClasses]=useLS("fitos_classes",[]);
  const [programs,setPrograms]=useLS("fitos_programs",[]);
  const [formats,setFormats]=useLS("fitos_formats",[]);
  const [activeClient,setActiveClient]=useState(null);
  const [toasts,toast]=useToast();

  const navigate=v=>{if(v==="clients")setActiveClient(null);setView(v);};

  const TITLES={dashboard:"Dashboard",clients:"Clients",client:"Client Profile",sessions:"Log Session",classes:"Group Classes",programs:"Programs & Class Formats"};
  const SUBS={
    dashboard:`${clients.filter(c=>c.status==="active").length} active clients`,
    clients:`${clients.length} clients`,
    client:activeClient?.name||"",
    sessions:"Track sets, reps & weight",
    classes:`${classes.filter(c=>c.status==="scheduled").length} upcoming`,
    programs:`${programs.length} training programs · ${formats.length} class formats`,
  };
  const counts={clients:clients.length,programs:programs.length+formats.length,dashboard:0,sessions:0,classes:classes.filter(c=>c.status==="scheduled").length};

  return(
    <div style={{display:"flex",height:"100vh",background:C.bg,overflow:"hidden",fontFamily:"'Inter',system-ui,sans-serif"}}>
      <style>{`input[type=number]::-webkit-inner-spin-button{opacity:0.3} *{box-sizing:border-box;} input,select,button{font-family:inherit;}`}</style>
      <Sidebar active={view} setActive={navigate} counts={counts}/>
      <div style={{flex:1,display:"flex",flexDirection:"column",minWidth:0}}>
        <div style={{height:54,borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 22px",background:C.bg,flexShrink:0}}>
          <div><div style={{color:C.text,fontWeight:700,fontSize:16}}>{TITLES[view]}</div><div style={{color:C.muted,fontSize:11}}>{SUBS[view]}</div></div>
          <div style={{display:"flex",gap:8}}>
            {view==="client"&&<Btn variant="outline" style={{padding:"6px 12px",fontSize:11}} onClick={()=>navigate("clients")}>← All Clients</Btn>}
            {view==="dashboard"&&<Btn style={{padding:"6px 14px"}} onClick={()=>setView("sessions")}>⚡ Log Session</Btn>}
          </div>
        </div>
        <main style={{flex:1,overflowY:"auto",padding:20}}>
          {view==="dashboard"&&<Dashboard clients={clients} sessions={sessions} classes={classes} programs={programs} formats={formats} setView={setView} setActiveClient={setActiveClient}/>}
          {view==="clients"&&<ClientsScreen clients={clients} setClients={setClients} programs={programs} setView={setView} setActiveClient={setActiveClient} toast={toast}/>}
          {view==="client"&&activeClient&&<ClientProfile client={clients.find(c=>c.id===activeClient.id)||activeClient} clients={clients} setClients={setClients} sessions={sessions} programs={programs} setView={setView} setActiveClient={setActiveClient} toast={toast}/>}
          {view==="sessions"&&<SessionLogger clients={clients} sessions={sessions} setSessions={setSessions} setClients={setClients} activeClient={activeClient} programs={programs} toast={toast}/>}
          {view==="classes"&&<ClassesScreen clients={clients} classes={classes} setClasses={setClasses} formats={formats} toast={toast}/>}
          {view==="programs"&&<ProgramsHub programs={programs} setPrograms={setPrograms} formats={formats} setFormats={setFormats} clients={clients} setClients={setClients} classes={classes} setClasses={setClasses} toast={toast} setView={setView}/>}
        </main>
      </div>
      <Toast toasts={toasts}/>
    </div>
  );
}