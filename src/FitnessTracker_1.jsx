import { useState, useEffect, useRef, useCallback } from "react";

const MACROS_TARGET = { protein: 175, carbs: 200, fat: 55, calories: 2000 };

const SUPPLEMENTS = [
  { id:"whey",     name:"Whey Protein",        dose:"1–2 scoops",      timing:"Post-workout" },
  { id:"creatine", name:"Creatine Monohydrate", dose:"5g",              timing:"Anytime" },
  { id:"multi",    name:"Multivitamin",          dose:"1 serving",       timing:"Breakfast" },
  { id:"omega3",   name:"Omega-3 Fish Oil",      dose:"2–3g EPA+DHA",   timing:"With meal" },
  { id:"vitd",     name:"Vitamin D3",            dose:"2,000–4,000 IU", timing:"Breakfast" },
];

const MEAL_PLAN_BY_DAY = {
  0:[
    { name:"Breakfast", desc:"5 scrambled eggs + 2 slices whole wheat toast", cal:480,protein:33,carbs:40,fat:14 },
    { name:"Snack 1",   desc:"Greek yogurt (non-fat) + ½ cup blueberries",    cal:140,protein:15,carbs:16,fat:1  },
    { name:"Lunch",     desc:"Grilled chicken (6 oz) + brown rice + broccoli",cal:550,protein:48,carbs:58,fat:8  },
    { name:"Snack 2",   desc:"Apple + 2 tbsp almond butter",                  cal:200,protein:5, carbs:28,fat:10 },
    { name:"Dinner",    desc:"Lean ground beef stir fry + veggies + ½ cup rice",cal:580,protein:40,carbs:52,fat:18},
  ],
  1:[
    { name:"Breakfast", desc:"Protein oats: 1 cup oats + 1 scoop whey + banana",cal:500,protein:35,carbs:62,fat:8 },
    { name:"Snack 1",   desc:"Cottage cheese (1 cup low fat) + ¼ cup pineapple",cal:170,protein:25,carbs:14,fat:2 },
    { name:"Lunch",     desc:"Turkey wrap: 6 oz turkey + lettuce + whole wheat tortilla",cal:480,protein:42,carbs:40,fat:10},
    { name:"Snack 2",   desc:"Hard boiled eggs ×2 + baby carrots",             cal:170,protein:14,carbs:8, fat:10},
    { name:"Dinner",    desc:"Salmon fillet (6 oz) + roasted sweet potato + asparagus",cal:600,protein:42,carbs:52,fat:16},
  ],
  2:[
    { name:"Breakfast", desc:"3 whole eggs + 3 egg whites + spinach omelette + toast",cal:400,protein:38,carbs:24,fat:16},
    { name:"Snack 1",   desc:"Protein shake (1 scoop whey + water + ice)",     cal:120,protein:25,carbs:4, fat:2 },
    { name:"Lunch",     desc:"Chicken Caesar salad: 6 oz chicken + romaine + lite dressing",cal:500,protein:46,carbs:22,fat:18},
    { name:"Snack 2",   desc:"Rice cakes ×2 + peanut butter (1 tbsp)",         cal:200,protein:6, carbs:28,fat:8 },
    { name:"Dinner",    desc:"Grilled shrimp (8 oz) + quinoa ¾ cup + roasted veggies",cal:560,protein:48,carbs:52,fat:10},
  ],
  3:[
    { name:"Breakfast", desc:"Overnight oats: 1 cup oats + Greek yogurt + chia + berries",cal:480,protein:22,carbs:70,fat:10},
    { name:"Pre-HIIT",  desc:"Banana + 1 scoop whey in water (30 min before training)",cal:200,protein:25,carbs:28,fat:1},
    { name:"Lunch",     desc:"Ground turkey bowl: 5 oz turkey + black beans + corn + rice",cal:540,protein:46,carbs:58,fat:10},
    { name:"Snack",     desc:"String cheese ×2 + 1 orange",                    cal:180,protein:14,carbs:20,fat:8 },
    { name:"Dinner",    desc:"Baked cod fillet (7 oz) + mashed cauliflower + green beans",cal:500,protein:42,carbs:22,fat:12},
  ],
  4:[
    { name:"Breakfast", desc:"Protein pancakes: 2 scoops whey + 2 eggs + oats + berries",cal:520,protein:52,carbs:50,fat:10},
    { name:"Snack 1",   desc:"Non-fat Greek yogurt (1 cup) + honey (1 tsp)",   cal:140,protein:17,carbs:18,fat:1 },
    { name:"Lunch",     desc:"Chicken + rice: 6 oz grilled chicken + 1 cup rice + peas",cal:570,protein:48,carbs:60,fat:10},
    { name:"Snack 2",   desc:"Almonds (1 oz) + celery sticks",                 cal:180,protein:6, carbs:8, fat:14},
    { name:"Dinner",    desc:"Sirloin steak (5 oz lean) + baked potato + side salad",cal:560,protein:40,carbs:50,fat:16},
  ],
  5:[
    { name:"Breakfast", desc:"Egg muffins ×4 (eggs + spinach + feta + bell pepper)",cal:380,protein:28,carbs:10,fat:22},
    { name:"Snack 1",   desc:"Protein bar (200 kcal, 20g protein, low sugar)",  cal:200,protein:20,carbs:20,fat:6 },
    { name:"Lunch",     desc:"Large salad: mixed greens + tuna (5 oz) + olive oil + lemon",cal:440,protein:36,carbs:14,fat:22},
    { name:"Snack 2",   desc:"Edamame (1 cup shelled) + light soy sauce",       cal:180,protein:17,carbs:14,fat:8 },
    { name:"Dinner",    desc:"Chicken thighs (skinless 6 oz) + brussels sprouts + brown rice",cal:580,protein:46,carbs:52,fat:14},
  ],
  6:[
    { name:"Breakfast", desc:"Avocado toast ×2 + 3 poached eggs + fruit side", cal:550,protein:26,carbs:52,fat:24},
    { name:"Snack 1",   desc:"Smoothie: whey + banana + almond milk + oats blended",cal:380,protein:30,carbs:50,fat:8},
    { name:"Lunch",     desc:"Turkey pasta: 5 oz turkey + whole wheat pasta + marinara",cal:580,protein:44,carbs:62,fat:10},
    { name:"Snack 2",   desc:"Cottage cheese (1 cup) + walnuts (1 oz)",         cal:250,protein:22,carbs:10,fat:16},
    { name:"Dinner",    desc:"Grilled chicken (6 oz) + large sweet potato + broccoli",cal:580,protein:46,carbs:58,fat:10},
  ],
};

const PROGRAM = {
  phases:[
    { weeks:[1,2], name:"Foundation", color:"#4ade80", desc:"Build the habit. Master form." },
    { weeks:[3,4], name:"Adaptation", color:"#60a5fa", desc:"Progressive overload begins." },
    { weeks:[5,6], name:"Intensity",  color:"#fb923c", desc:"Volume up. Fat loss accelerates." },
    { weeks:[7,8], name:"Peak",       color:"#f472b6", desc:"Max effort. Results crystallize." },
  ],
  days:[
    { day:1,label:"Mon",full:"Monday",   focus:"Chest, Shoulders & Triceps + Core", exercises:[
      { name:"Flat Barbell Bench Press",  sets:4,reps:"6–8",   rest:90, note:"Go heavy, full ROM" },
      { name:"Incline Dumbbell Press",    sets:3,reps:"10–12", rest:75, note:"Upper chest emphasis" },
      { name:"Cable Chest Fly",           sets:3,reps:"12–15", rest:60, note:"Low-to-high, constant tension" },
      { name:"Seated DB Shoulder Press",  sets:3,reps:"10–12", rest:75, note:"Control the descent" },
      { name:"Lateral Raises",            sets:3,reps:"15–20", rest:45, note:"Slight bend in elbow" },
      { name:"Tricep Rope Pushdown",      sets:3,reps:"12–15", rest:60, note:"Full extension at bottom" },
      { name:"Overhead Tricep Extension", sets:3,reps:"10–12", rest:60, note:"Long head stretch" },
      { name:"Cable Crunch",              sets:3,reps:"15–20", rest:45, note:"Hips still, crunch with abs" },
      { name:"Plank Hold",                sets:3,reps:"45–60s",rest:45, note:"Squeeze glutes and abs" },
    ]},
    { day:2,label:"Tue",full:"Tuesday",  focus:"Back & Biceps + Core", exercises:[
      { name:"Barbell Deadlift",          sets:4,reps:"5",     rest:120,note:"Hinge at hips, flat back" },
      { name:"Pull-Ups",                  sets:3,reps:"6–10",  rest:90, note:"Full hang to chin over bar" },
      { name:"Cable Seated Row",          sets:3,reps:"10–12", rest:75, note:"Squeeze shoulder blades" },
      { name:"Lat Pulldown (Close Grip)", sets:3,reps:"12–15", rest:60, note:"Drive elbows to hips" },
      { name:"Dumbbell Hammer Curl",      sets:3,reps:"10–12", rest:60, note:"Brachialis + biceps" },
      { name:"Incline Dumbbell Curl",     sets:3,reps:"12–15", rest:60, note:"Full stretch at bottom" },
      { name:"Hanging Leg Raises",        sets:3,reps:"12–15", rest:45, note:"No swinging, control descent" },
      { name:"Bicycle Crunches",          sets:3,reps:"20/side",rest:45,note:"Slow and controlled" },
    ]},
    { day:3,label:"Wed",full:"Wednesday",focus:"Legs — Quads + Core", exercises:[
      { name:"Barbell Back Squat",        sets:4,reps:"6–8",   rest:120,note:"Depth to parallel minimum" },
      { name:"Leg Press (Machine)",       sets:3,reps:"12–15", rest:90, note:"Feet shoulder-width" },
      { name:"Leg Extension (Machine)",   sets:3,reps:"15–20", rest:60, note:"Pause at top" },
      { name:"Walking Lunges (DBs)",      sets:3,reps:"12/leg",rest:75, note:"Long stride for glutes" },
      { name:"Standing Calf Raises",      sets:4,reps:"20–25", rest:45, note:"Full range, pause at top" },
      { name:"Ab Wheel Rollout",          sets:3,reps:"8–12",  rest:60, note:"Keep lower back flat" },
      { name:"Side Plank",                sets:3,reps:"30–45s/side",rest:45,note:"Oblique stability" },
    ]},
    { day:4,label:"Thu",full:"Thursday", focus:"HIIT + Steady-State Cardio", exercises:[
      { name:"Treadmill Warm-Up Walk",    sets:1,reps:"5 min",          rest:0, note:"Brisk pace to warm up" },
      { name:"Sprint Intervals (HIIT)",   sets:10,reps:"30s sprint/60s walk",rest:0,note:"All-out effort on sprint" },
      { name:"Cool-Down Walk",            sets:1,reps:"5 min",          rest:0, note:"Lower heart rate gradually" },
      { name:"Incline Treadmill Walk",    sets:1,reps:"25–30 min",      rest:0, note:"3.5 mph, 8–12% incline, Zone 2" },
    ]},
    { day:5,label:"Fri",full:"Friday",   focus:"Shoulders, Traps & Arms + Core", exercises:[
      { name:"Barbell Overhead Press",    sets:4,reps:"6–8",   rest:90, note:"Strict form, no leg drive" },
      { name:"Arnold Press",              sets:3,reps:"10–12", rest:75, note:"Full rotation palm-in to palm-out" },
      { name:"Face Pulls (Cable)",        sets:3,reps:"15–20", rest:60, note:"Rear delts & rotator cuff" },
      { name:"Barbell Upright Row",       sets:3,reps:"12–15", rest:60, note:"Elbows lead the way up" },
      { name:"EZ Bar Curl",               sets:3,reps:"10–12", rest:60, note:"Full range of motion" },
      { name:"Skull Crushers (EZ Bar)",   sets:3,reps:"10–12", rest:60, note:"Control to forehead level" },
      { name:"Decline Sit-Ups",           sets:3,reps:"15–20", rest:45, note:"Add plate weight over time" },
      { name:"Russian Twists (Weighted)", sets:3,reps:"20/side",rest:45,note:"Rotate fully, obliques" },
    ]},
    { day:6,label:"Sat",full:"Saturday", focus:"Legs — Hamstrings & Glutes", exercises:[
      { name:"Romanian Deadlift",         sets:4,reps:"8–10",  rest:90, note:"Push hips back, feel stretch" },
      { name:"Hack Squat (Machine)",      sets:3,reps:"10–12", rest:90, note:"Deep range, quad & glute" },
      { name:"Lying Leg Curl (Machine)",  sets:3,reps:"12–15", rest:60, note:"Full extension then curl" },
      { name:"Bulgarian Split Squat",     sets:3,reps:"10/leg",rest:75, note:"Rear foot on bench" },
      { name:"Hip Thrust (Barbell)",      sets:3,reps:"12–15", rest:75, note:"Squeeze glutes at the top" },
      { name:"Seated Calf Raise",         sets:4,reps:"20–25", rest:45, note:"Slow and controlled" },
    ]},
    { day:7,label:"Sun",full:"Sunday",   focus:"Active Recovery", exercises:[
      { name:"Easy Outdoor Walk",         sets:1,reps:"20–30 min",rest:0,note:"Low heart rate, enjoy it" },
      { name:"Yoga / Mobility Flow",      sets:1,reps:"30 min",   rest:0,note:"Focus on tight areas" },
      { name:"Foam Rolling",              sets:1,reps:"15 min",   rest:0,note:"Quads, hamstrings, lats, chest" },
    ]},
  ]
};

// ── helpers ──────────────────────────────────────────────────────────────────
const todayStr = () => new Date().toISOString().slice(0,10);
const dowToDay = (dow) => dow===0?7:dow;

function ls(k,d){try{const v=localStorage.getItem(k);return v!==null?JSON.parse(v):d;}catch{return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch{}}

function useLS(key,def){
  const [val,setVal]=useState(()=>ls(key,def));
  const set=useCallback((v)=>{
    setVal(prev=>{const next=typeof v==="function"?v(prev):v;lsSet(key,next);return next;});
  },[key]);
  return [val,set];
}

function computeStreak(workoutData){
  const t=new Date();let streak=0;
  for(let i=0;i<60;i++){
    const d=new Date(t);d.setDate(t.getDate()-i);
    const dk=d.toISOString().slice(0,10);
    const has=Object.keys(workoutData).some(k=>k.includes(`_date_${dk}`)&&(workoutData[k]||[]).some(Boolean));
    if(has)streak++;else if(i>0)break;
  }
  return streak;
}

// ── colors ───────────────────────────────────────────────────────────────────
const C={
  bg:"#070e1e",surface:"#0d1a2e",card:"#111f35",
  border:"rgba(255,255,255,0.07)",border2:"rgba(255,255,255,0.12)",
  green:"#4ade80",blue:"#60a5fa",orange:"#fb923c",
  pink:"#f472b6",purple:"#a78bfa",red:"#f87171",
  text:"#e2e8f0",muted:"#94a3b8",dim:"#475569",dimmer:"#334155",
};

// ── icons ────────────────────────────────────────────────────────────────────
const Icon=({n,s=18,c="currentColor"})=>{
  if(n==="check")   return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>;
  if(n==="timer")   return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
  if(n==="tiktok")  return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.77.39 2.89 2.89 0 012.89-3.28c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 000 12.68 6.34 6.34 0 006.33-6.34V8.94a8.28 8.28 0 004.84 1.55V7.04a4.85 4.85 0 01-1.07-.35z"/></svg>;
  if(n==="play")    return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><polygon points="5 3 19 12 5 21 5 3"/></svg>;
  if(n==="pause")   return <svg width={s} height={s} viewBox="0 0 24 24" fill={c}><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>;
  if(n==="reset")   return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>;
  const paths={
    dumbbell:"M6 4v16M18 4v16M6 8h12M6 16h12M2 6h4v12H2zM18 6h4v12h-4z",
    pill:"M10.5 20.5L3.5 13.5a5 5 0 017-7l7 7a5 5 0 01-7 7zM8.5 11.5h7",
    food:"M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8zM6 1v3M10 1v3M14 1v3",
    chart:"M18 20V10M12 20V4M6 20v-6M2 20h20",
    weight:"M12 4a4 4 0 100 8 4 4 0 000-8zM4 20h16l-2-6H6z",
    calorie:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    plus:"M12 5v14M5 12h14",
    trash:"M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6",
  };
  if(!paths[n])return null;
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={paths[n]}/></svg>;
};

// ── shared UI ─────────────────────────────────────────────────────────────────
const Card=({children,style={}})=>(
  <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:"16px",padding:"16px",...style}}>{children}</div>
);
const SectionHead=({icon,title,sub})=>(
  <div style={{marginBottom:"16px",paddingBottom:"14px",borderBottom:`1px solid ${C.border}`}}>
    <div style={{display:"flex",alignItems:"center",gap:"9px",marginBottom:"2px"}}>
      <div style={{background:`${C.green}18`,borderRadius:"8px",padding:"6px",display:"flex",alignItems:"center",justifyContent:"center"}}>
        <Icon n={icon} s={15} c={C.green}/>
      </div>
      <span style={{fontSize:"16px",fontWeight:"800",color:C.text,letterSpacing:"-0.3px"}}>{title}</span>
    </div>
    {sub&&<div style={{fontSize:"11px",color:C.dim,paddingLeft:"38px"}}>{sub}</div>}
  </div>
);

// ── KPI STRIP ─────────────────────────────────────────────────────────────────
function KPIStrip({workoutData,calorieLog,weightHistory,currentWeek,currentDay}){
  const today=todayStr();
  const dayEx=PROGRAM.days[currentDay-1]?.exercises||[];
  const totalSets=dayEx.reduce((a,e)=>a+e.sets,0);
  const doneSets=dayEx.reduce((a,e,ei)=>{
    const key=`w${currentWeek}d${currentDay}e${ei}_date_${today}`;
    return a+(workoutData[key]||[]).filter(Boolean).length;
  },0);
  const todayPct=totalSets>0?Math.round((doneSets/totalSets)*100):0;

  let wTotal=0,wDone=0;
  const ws=new Date();ws.setDate(ws.getDate()-ws.getDay()+1);
  PROGRAM.days.forEach((d,di)=>d.exercises.forEach((e,ei)=>{
    wTotal+=e.sets;
    for(let dd=0;dd<7;dd++){
      const dt=new Date(ws);dt.setDate(ws.getDate()+dd);
      const dk=dt.toISOString().slice(0,10);
      wDone+=(workoutData[`w${currentWeek}d${di+1}e${ei}_date_${dk}`]||[]).filter(Boolean).length;
    }
  }));
  const weekPct=wTotal>0?Math.round((wDone/wTotal)*100):0;
  const streak=computeStreak(workoutData);

  let oTotal=0,oDone=0;
  for(let w=1;w<=8;w++)PROGRAM.days.forEach((d,di)=>d.exercises.forEach((e,ei)=>{
    oTotal+=e.sets;
    Object.keys(workoutData).forEach(k=>{if(k.startsWith(`w${w}d${di+1}e${ei}_date_`))oDone+=(workoutData[k]||[]).filter(Boolean).length;});
  }));
  const overallPct=oTotal>0?Math.round((oDone/oTotal)*100):0;

  const todayCal=calorieLog[today]?.burned||0;
  const curW=weightHistory.length>0?weightHistory[weightHistory.length-1].weight:null;

  const kpis=[
    {label:"Today",    val:`${todayPct}%`,               sub:"completion",  color:C.green },
    {label:"Week",     val:`${weekPct}%`,                sub:"completion",  color:C.blue  },
    {label:"Streak",   val:`${streak}🔥`,               sub:"days",        color:C.orange},
    {label:"Burned",   val:todayCal>0?`${todayCal}`:"—",sub:"kcal today",  color:C.pink  },
    {label:"Weight",   val:curW?`${curW}`:"—",           sub:"lbs",         color:C.purple},
    {label:"Program",  val:`${overallPct}%`,             sub:"8-wk done",   color:C.green },
  ];

  return(
    <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:"6px",marginBottom:"14px"}}>
      {kpis.map(k=>(
        <div key={k.label} style={{background:`${k.color}0d`,border:`1px solid ${k.color}28`,borderRadius:"12px",padding:"10px 6px",textAlign:"center"}}>
          <div style={{fontSize:"18px",fontWeight:"800",color:k.color,fontFamily:"'DM Mono',monospace",letterSpacing:"-1px",lineHeight:1}}>{k.val}</div>
          <div style={{fontSize:"8px",color:C.muted,textTransform:"uppercase",letterSpacing:"1px",marginTop:"3px"}}>{k.label}</div>
          <div style={{fontSize:"8px",color:C.dim}}>{k.sub}</div>
        </div>
      ))}
    </div>
  );
}

// ── WORKOUT LOG ───────────────────────────────────────────────────────────────
function WorkoutLog({workoutData,setWorkoutData,onRestStart}){
  const todayDay=dowToDay(new Date().getDay());
  const [week,setWeek]=useLS("curWeek",1);
  const [day,setDay]=useState(todayDay);
  const [notes,setNotes]=useLS("wNotes_v3",{});
  const [weights,setWeights]=useLS("wWeights_v3",{});

  const today=todayStr();
  const dayData=PROGRAM.days[day-1];
  const phase=PROGRAM.phases.find(p=>p.weeks.includes(week));
  const getKey=(ei)=>`w${week}d${day}e${ei}_date_${today}`;
  const getSets=(ei)=>workoutData[getKey(ei)]||Array(dayData.exercises[ei].sets).fill(false);

  const toggleSet=(ei,si,restSecs)=>{
    const key=getKey(ei);
    const sets=[...getSets(ei)];
    sets[si]=!sets[si];
    setWorkoutData(prev=>({...prev,[key]:sets}));
    if(sets[si]&&restSecs>0){onRestStart(restSecs);}
  };

  const totalSets=dayData.exercises.reduce((a,e)=>a+e.sets,0);
  const doneSets=dayData.exercises.reduce((a,e,ei)=>a+getSets(ei).filter(Boolean).length,0);
  const pct=totalSets>0?Math.round((doneSets/totalSets)*100):0;

  return(
    <div>
      {/* Week selector */}
      <div style={{marginBottom:"12px"}}>
        <div style={{fontSize:"10px",color:C.dim,textTransform:"uppercase",letterSpacing:"1px",marginBottom:"6px"}}>Week</div>
        <div style={{display:"flex",gap:"5px"}}>
          {[1,2,3,4,5,6,7,8].map(w=>{
            const ph=PROGRAM.phases.find(p=>p.weeks.includes(w));
            return(
              <button key={w} onClick={()=>setWeek(w)} style={{
                width:"36px",height:"44px",borderRadius:"9px",border:"none",cursor:"pointer",
                background:week===w?(ph?.color||C.green):"rgba(255,255,255,0.06)",
                color:week===w?"#071122":C.muted,fontWeight:"800",fontSize:"13px",
                transition:"all 0.15s",WebkitTapHighlightColor:"transparent",
              }}>{w}</button>
            );
          })}
        </div>
      </div>
      {/* Day selector */}
      <div style={{marginBottom:"12px"}}>
        <div style={{fontSize:"10px",color:C.dim,textTransform:"uppercase",letterSpacing:"1px",marginBottom:"6px"}}>Day</div>
        <div style={{display:"flex",gap:"5px",overflowX:"auto",WebkitOverflowScrolling:"touch"}}>
          {PROGRAM.days.map(d=>(
            <button key={d.day} onClick={()=>setDay(d.day)} style={{
              flexShrink:0,padding:"9px 13px",borderRadius:"9px",border:"none",cursor:"pointer",
              background:day===d.day?C.blue:"rgba(255,255,255,0.06)",
              color:day===d.day?"#071122":C.muted,fontWeight:"700",fontSize:"12px",
              transition:"all 0.15s",minHeight:"44px",WebkitTapHighlightColor:"transparent",
            }}>{d.label}</button>
          ))}
        </div>
      </div>
      {/* Header */}
      <div style={{background:`${phase?.color||C.green}10`,border:`1px solid ${phase?.color||C.green}28`,borderRadius:"12px",padding:"12px 14px",marginBottom:"12px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <div>
          <div style={{fontSize:"14px",fontWeight:"800",color:C.text}}>{dayData.full} · Week {week}</div>
          <div style={{fontSize:"12px",color:phase?.color||C.green,marginTop:"1px"}}>{dayData.focus}</div>
          <div style={{fontSize:"11px",color:C.dim,marginTop:"1px"}}>{phase?.name}: {phase?.desc}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:"22px",fontWeight:"800",color:phase?.color||C.green,fontFamily:"'DM Mono',monospace"}}>{pct}%</div>
          <div style={{fontSize:"9px",color:C.dim}}>{doneSets}/{totalSets} sets</div>
        </div>
      </div>
      {/* Exercises */}
      <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
        {dayData.exercises.map((ex,ei)=>{
          const sets=getSets(ei);
          const done=sets.every(Boolean);
          const nk=`${week}_${day}_${ei}`;
          return(
            <div key={ei} style={{
              background:done?`${C.green}08`:"rgba(255,255,255,0.02)",
              border:`1px solid ${done?C.green+"35":C.border}`,
              borderRadius:"12px",padding:"12px 13px",transition:"all 0.25s",
            }}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:"8px"}}>
                <div style={{flex:1,marginRight:"8px"}}>
                  <div style={{fontSize:"14px",fontWeight:"700",color:done?C.green:C.text,lineHeight:1.2}}>{ex.name}</div>
                  <div style={{fontSize:"11px",color:C.dim,marginTop:"2px"}}>{ex.note}</div>
                </div>
                <button onClick={()=>{const query=encodeURIComponent(ex.name+" exercise tutorial");window.location.href=`snssdk1233://search?keyword=${query}`;setTimeout(()=>{window.open(`https://www.tiktok.com/search?q=${query}`,"_blank");},500);}} style={{
                  flexShrink:0,background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border2}`,
                  borderRadius:"8px",padding:"0",cursor:"pointer",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:"4px",
                  color:C.muted,fontSize:"10px",fontWeight:"600",
                  minWidth:"44px",minHeight:"44px",WebkitTapHighlightColor:"transparent",
                }}>
                  <Icon n="tiktok" s={13} c={C.muted}/>
                </button>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"8px",flexWrap:"wrap"}}>
                <div style={{background:`${C.blue}18`,border:`1px solid ${C.blue}28`,borderRadius:"6px",padding:"4px 8px",fontSize:"11px",fontWeight:"700",color:C.blue,fontFamily:"'DM Mono',monospace",whiteSpace:"nowrap"}}>
                  {ex.sets}×{ex.reps}{ex.rest>0?` · ${ex.rest}s rest`:""}
                </div>
                <div style={{display:"flex",gap:"5px",flexWrap:"wrap"}}>
                  {sets.map((checked,si)=>(
                    <button key={si} onClick={()=>toggleSet(ei,si,ex.rest)} style={{
                      width:"44px",height:"44px",borderRadius:"9px",border:"none",cursor:"pointer",
                      background:checked?C.green:"rgba(255,255,255,0.08)",
                      color:checked?"#071122":C.dim,fontWeight:"800",fontSize:"11px",
                      transition:"all 0.15s",display:"flex",alignItems:"center",justifyContent:"center",
                      WebkitTapHighlightColor:"transparent",
                    }}>
                      {checked?<Icon n="check" s={14} c="#071122"/>:`S${si+1}`}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{display:"flex",gap:"7px"}}>
                <input type="number" inputMode="decimal" placeholder="lbs used"
                  value={weights[nk]||""}
                  onChange={e=>setWeights(prev=>({...prev,[nk]:e.target.value}))}
                  style={{width:"88px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.orange}35`,borderRadius:"8px",padding:"8px 10px",color:C.orange,fontSize:"16px",fontWeight:"700",fontFamily:"'DM Mono',monospace",outline:"none"}}/>
                <input type="text" placeholder="note…"
                  value={notes[nk]||""}
                  onChange={e=>setNotes(prev=>({...prev,[nk]:e.target.value}))}
                  style={{flex:1,background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border2}`,borderRadius:"8px",padding:"8px 10px",color:C.text,fontSize:"16px",outline:"none"}}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── REST TIMER ────────────────────────────────────────────────────────────────
function RestTimer({autoStartSecs,onAutoConsumed}){
  const [total,setTotal]=useState(60);
  const [remaining,setRemaining]=useState(60);
  const [running,setRunning]=useState(false);
  const intRef=useRef(null);
  const wlRef=useRef(null);
  const presets=[30,45,60,90];
  const R=52,CIRC=2*Math.PI*R;
  const dashOffset=CIRC*(1-remaining/total);
  const hue=Math.round((remaining/total)*120);
  const ringColor=`hsl(${hue},85%,55%)`;

  useEffect(()=>{
    if(autoStartSecs>0){setTotal(autoStartSecs);setRemaining(autoStartSecs);setRunning(true);onAutoConsumed?.();}
  },[autoStartSecs]);

  useEffect(()=>{
    if(running&&"wakeLock" in navigator){
      navigator.wakeLock.request("screen").then(wl=>{wlRef.current=wl;}).catch(()=>{});
    }else if(!running&&wlRef.current){wlRef.current.release();wlRef.current=null;}
    return()=>{if(wlRef.current){wlRef.current.release();wlRef.current=null;}};
  },[running]);

  useEffect(()=>{
    if(running){
      intRef.current=setInterval(()=>{
        setRemaining(r=>{if(r<=1){setRunning(false);beep();return 0;}return r-1;});
      },1000);
    }
    return()=>clearInterval(intRef.current);
  },[running]);

  const beep=()=>{
    try{
      const ctx=new(window.AudioContext||window.webkitAudioContext)();
      const osc=ctx.createOscillator(),g=ctx.createGain();
      osc.connect(g);g.connect(ctx.destination);
      osc.frequency.value=880;g.gain.setValueAtTime(0.3,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.45);
      osc.start();osc.stop(ctx.currentTime+0.45);
    }catch(e){}
  };

  const selectPreset=(p)=>{setTotal(p);setRemaining(p);setRunning(false);};
  const reset=()=>{setRemaining(total);setRunning(false);};
  const mins=Math.floor(remaining/60),secs=remaining%60;

  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"20px"}}>
      <div style={{position:"relative",width:"156px",height:"156px"}}>
        <svg width="156" height="156" style={{transform:"rotate(-90deg)"}}>
          <circle cx="78" cy="78" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
          <circle cx="78" cy="78" r={R} fill="none" stroke={ringColor} strokeWidth="10"
            strokeDasharray={CIRC} strokeDashoffset={dashOffset} strokeLinecap="round"
            style={{transition:"stroke-dashoffset 1s linear, stroke 0.5s"}}/>
        </svg>
        <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <div style={{fontSize:"32px",fontWeight:"800",color:C.text,fontFamily:"'DM Mono',monospace",letterSpacing:"-2px",lineHeight:1}}>
            {String(mins).padStart(2,"0")}:{String(secs).padStart(2,"0")}
          </div>
          <div style={{fontSize:"11px",color:C.dim,marginTop:"4px"}}>
            {running?"resting…":remaining===0?"GO! 💪":"ready"}
          </div>
        </div>
      </div>
      <div style={{display:"flex",gap:"8px"}}>
        {presets.map(p=>(
          <button key={p} onClick={()=>selectPreset(p)} style={{
            padding:"10px 16px",borderRadius:"100px",border:"none",cursor:"pointer",
            background:total===p?ringColor:"rgba(255,255,255,0.07)",
            color:total===p?"#071122":C.muted,fontWeight:"700",fontSize:"13px",
            transition:"all 0.15s",minHeight:"44px",WebkitTapHighlightColor:"transparent",
          }}>{p}s</button>
        ))}
      </div>
      <div style={{display:"flex",gap:"10px"}}>
        <button onClick={()=>setRunning(r=>!r)} style={{
          display:"flex",alignItems:"center",gap:"8px",padding:"13px 28px",
          borderRadius:"12px",border:"none",cursor:"pointer",
          background:running?C.orange:C.green,color:"#071122",fontWeight:"800",fontSize:"15px",
          minHeight:"44px",transition:"all 0.15s",WebkitTapHighlightColor:"transparent",
        }}>
          <Icon n={running?"pause":"play"} s={16} c="#071122"/>{running?"Pause":"Start"}
        </button>
        <button onClick={reset} style={{
          display:"flex",alignItems:"center",gap:"7px",padding:"13px 18px",
          borderRadius:"12px",border:`1px solid ${C.border2}`,background:"rgba(255,255,255,0.05)",
          color:C.muted,fontWeight:"700",fontSize:"14px",cursor:"pointer",
          minHeight:"44px",WebkitTapHighlightColor:"transparent",
        }}>
          <Icon n="reset" s={14} c={C.muted}/> Reset
        </button>
      </div>
    </div>
  );
}

// ── SUPPLEMENTS ───────────────────────────────────────────────────────────────
function SupplementTracker(){
  const key=`supps_${todayStr()}`;
  const [checked,setChecked]=useLS(key,{});
  const toggle=(id)=>setChecked(c=>({...c,[id]:!c[id]}));
  const done=Object.values(checked).filter(Boolean).length;
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"12px"}}>
        <span style={{fontSize:"13px",color:C.muted}}>{done}/{SUPPLEMENTS.length} taken today</span>
        <button onClick={()=>setChecked({})} style={{background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border2}`,borderRadius:"8px",padding:"8px 14px",cursor:"pointer",color:C.muted,fontSize:"12px",fontWeight:"600",minHeight:"44px",WebkitTapHighlightColor:"transparent"}}>Reset</button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
        {SUPPLEMENTS.map(s=>(
          <button key={s.id} onClick={()=>toggle(s.id)} style={{
            display:"flex",alignItems:"center",gap:"13px",textAlign:"left",
            background:checked[s.id]?`${C.green}08`:"rgba(255,255,255,0.02)",
            border:`1px solid ${checked[s.id]?C.green+"35":C.border}`,
            borderRadius:"12px",padding:"14px",cursor:"pointer",
            transition:"all 0.2s",width:"100%",minHeight:"60px",WebkitTapHighlightColor:"transparent",
          }}>
            <div style={{width:"24px",height:"24px",borderRadius:"7px",flexShrink:0,background:checked[s.id]?C.green:"rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center",transition:"all 0.15s"}}>
              {checked[s.id]&&<Icon n="check" s={14} c="#071122"/>}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:"14px",fontWeight:"700",color:checked[s.id]?C.green:C.text}}>{s.name}</div>
              <div style={{fontSize:"11px",color:C.dim,marginTop:"1px"}}>{s.dose} · {s.timing}</div>
            </div>
          </button>
        ))}
      </div>
      {done===SUPPLEMENTS.length&&<div style={{marginTop:"12px",background:`${C.green}10`,border:`1px solid ${C.green}28`,borderRadius:"12px",padding:"12px",textAlign:"center",color:C.green,fontWeight:"800",fontSize:"14px"}}>All supplements taken today! 🎯</div>}
    </div>
  );
}

// ── MEAL TRACKER ─────────────────────────────────────────────────────────────
function MealTracker(){
  const dow=new Date().getDay();
  const planIdx=dow===0?6:dow-1;
  const meals=MEAL_PLAN_BY_DAY[planIdx]||MEAL_PLAN_BY_DAY[0];
  const key=`meals_${todayStr()}`;
  const [checked,setChecked]=useLS(key,{});
  const toggle=(i)=>setChecked(c=>({...c,[i]:!c[i]}));
  const tot=meals.reduce((acc,m,i)=>checked[i]?{cal:acc.cal+m.cal,protein:acc.protein+m.protein,carbs:acc.carbs+m.carbs,fat:acc.fat+m.fat}:acc,{cal:0,protein:0,carbs:0,fat:0});
  const dayName=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][dow];
  const MacroBar=({label,val,max,color})=>{
    const pct=Math.min(100,Math.round((val/max)*100));
    return(
      <div style={{marginBottom:"9px"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:"3px"}}>
          <span style={{fontSize:"12px",color:C.muted,fontWeight:"600"}}>{label}</span>
          <span style={{fontSize:"12px",color,fontFamily:"'DM Mono',monospace"}}>{val}g / {max}g</span>
        </div>
        <div style={{background:"rgba(255,255,255,0.06)",borderRadius:"100px",height:"7px",overflow:"hidden"}}>
          <div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:"100px",transition:"width 0.5s"}}/>
        </div>
      </div>
    );
  };
  return(
    <div>
      <div style={{marginBottom:"10px"}}><span style={{background:`${C.blue}18`,border:`1px solid ${C.blue}28`,color:C.blue,borderRadius:"100px",padding:"3px 10px",fontSize:"11px",fontWeight:"700"}}>{dayName}'s meal plan</span></div>
      <div style={{display:"flex",flexDirection:"column",gap:"7px",marginBottom:"16px"}}>
        {meals.map((m,i)=>(
          <button key={i} onClick={()=>toggle(i)} style={{
            display:"flex",alignItems:"center",gap:"11px",textAlign:"left",
            background:checked[i]?`${C.green}07`:"rgba(255,255,255,0.02)",
            border:`1px solid ${checked[i]?C.green+"35":C.border}`,
            borderRadius:"12px",padding:"12px 13px",cursor:"pointer",
            transition:"all 0.2s",width:"100%",minHeight:"58px",WebkitTapHighlightColor:"transparent",
          }}>
            <div style={{width:"22px",height:"22px",borderRadius:"6px",flexShrink:0,background:checked[i]?C.green:"rgba(255,255,255,0.08)",display:"flex",alignItems:"center",justifyContent:"center"}}>
              {checked[i]&&<Icon n="check" s={13} c="#071122"/>}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:"13px",fontWeight:"700",color:checked[i]?C.green:C.text}}>{m.name}</div>
              <div style={{fontSize:"11px",color:C.dim,marginTop:"1px"}}>{m.desc}</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:"13px",fontWeight:"700",color:C.orange,fontFamily:"'DM Mono',monospace"}}>{m.cal}</div>
              <div style={{fontSize:"9px",color:C.dim}}>P:{m.protein} C:{m.carbs} F:{m.fat}</div>
            </div>
          </button>
        ))}
      </div>
      <Card>
        <div style={{fontSize:"11px",fontWeight:"700",color:C.muted,marginBottom:"11px",textTransform:"uppercase",letterSpacing:"1px"}}>Macro Progress</div>
        <MacroBar label="Protein" val={tot.protein} max={MACROS_TARGET.protein} color={C.blue}/>
        <MacroBar label="Carbs"   val={tot.carbs}   max={MACROS_TARGET.carbs}   color={C.orange}/>
        <MacroBar label="Fat"     val={tot.fat}      max={MACROS_TARGET.fat}     color={C.pink}/>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:"10px",paddingTop:"10px",borderTop:`1px solid ${C.border}`}}>
          <span style={{fontSize:"13px",color:C.muted}}>Calories consumed</span>
          <span style={{fontSize:"16px",fontWeight:"800",color:C.orange,fontFamily:"'DM Mono',monospace"}}>{tot.cal} / {MACROS_TARGET.calories}</span>
        </div>
      </Card>
    </div>
  );
}

// ── CALORIE LOG ───────────────────────────────────────────────────────────────
function CalorieLog({calorieLog,setCalorieLog}){
  const today=todayStr();
  const entry=calorieLog[today]||{burned:0,consumed:0};
  const [burned,setBurned]=useState(String(entry.burned||""));
  const [consumed,setConsumed]=useState(String(entry.consumed||""));

  const save=(b,c)=>setCalorieLog(prev=>({...prev,[today]:{burned:Number(b)||0,consumed:Number(c)||0}}));
  const net=(Number(consumed)||0)-(Number(burned)||0);
  const netColor=net>2200?C.red:net<1700?C.orange:C.green;

  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",marginBottom:"16px"}}>
        {[{label:"Calories Burned",val:burned,set:setBurned,color:C.green,isB:true},{label:"Calories Consumed",val:consumed,set:setConsumed,color:C.orange,isB:false}].map(f=>(
          <div key={f.label}>
            <div style={{fontSize:"10px",color:C.dim,marginBottom:"5px",textTransform:"uppercase",letterSpacing:"1px"}}>{f.label}</div>
            <input type="number" inputMode="numeric" value={f.val}
              onChange={e=>f.set(e.target.value)}
              onBlur={()=>save(f.isB?f.val:burned,f.isB?consumed:f.val)}
              style={{width:"100%",background:"rgba(255,255,255,0.05)",border:`1px solid ${f.color}35`,borderRadius:"10px",padding:"12px 13px",color:f.color,fontSize:"22px",fontFamily:"'DM Mono',monospace",fontWeight:"700",outline:"none",boxSizing:"border-box"}}
              placeholder="0"/>
          </div>
        ))}
      </div>
      <Card style={{textAlign:"center"}}>
        <div style={{fontSize:"10px",color:C.dim,textTransform:"uppercase",letterSpacing:"1px",marginBottom:"5px"}}>Net Calories Today</div>
        <div style={{fontSize:"40px",fontWeight:"800",color:netColor,fontFamily:"'DM Mono',monospace",letterSpacing:"-2px",lineHeight:1}}>{net.toLocaleString()}</div>
        <div style={{fontSize:"12px",color:C.dim,marginTop:"6px"}}>Target 2,000 · {net<=2000?`${2000-net} under`:`${net-2000} over`}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"7px",marginTop:"12px",paddingTop:"10px",borderTop:`1px solid ${C.border}`}}>
          {[{l:"Burned",v:Number(burned)||0,c:C.green},{l:"Consumed",v:Number(consumed)||0,c:C.orange},{l:"Deficit",v:(Number(burned)||0)+(2000-(Number(consumed)||0)),c:C.blue}].map(k=>(
            <div key={k.l}><div style={{fontSize:"15px",fontWeight:"800",color:k.c,fontFamily:"'DM Mono',monospace"}}>{k.v}</div><div style={{fontSize:"9px",color:C.dim}}>{k.l}</div></div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── WEIGHT HISTORY ────────────────────────────────────────────────────────────
function WeightHistory({weightHistory,setWeightHistory}){
  const [inputW,setInputW]=useState("");
  const [inputD,setInputD]=useState(todayStr());
  const [goal,setGoal]=useLS("goalWeight","");

  const add=()=>{
    if(!inputW)return;
    const updated=[...weightHistory.filter(e=>e.date!==inputD),{date:inputD,weight:parseFloat(inputW)}].sort((a,b)=>a.date.localeCompare(b.date));
    setWeightHistory(updated);setInputW("");
  };
  const remove=(d)=>setWeightHistory(prev=>prev.filter(e=>e.date!==d));

  const cur=weightHistory.length>0?weightHistory[weightHistory.length-1].weight:null;
  const prv=weightHistory.length>1?weightHistory[weightHistory.length-2].weight:null;
  const change=cur&&prv?(cur-prv).toFixed(1):null;
  const toGoal=cur&&goal?(cur-parseFloat(goal)).toFixed(1):null;

  const vals=weightHistory.slice(-16).map(e=>e.weight);
  const cW=320,cH=88;
  const minV=vals.length?Math.min(...vals)-3:140;
  const maxV=vals.length?Math.max(...vals)+3:170;
  const tx=(i)=>(i/(Math.max(vals.length-1,1)))*(cW-16)+8;
  const ty=(v)=>cH-8-((v-minV)/(maxV-minV||1))*(cH-16);
  const pts=vals.map((v,i)=>`${tx(i)},${ty(v)}`).join(" ");
  const area=vals.length>1?`${tx(0)},${cH} ${pts} ${tx(vals.length-1)},${cH}`:"";
  const goalY=goal?ty(parseFloat(goal)):null;

  return(
    <div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"7px",marginBottom:"14px"}}>
        {[
          {l:"Current",  v:cur?`${cur} lbs`:"—",                                     c:C.purple},
          {l:"Change",   v:change?`${change>0?"+":""}${change} lbs`:"—",              c:Number(change)<0?C.green:C.red},
          {l:"To Goal",  v:toGoal?`${Number(toGoal)>0?"+":""}${toGoal} lbs`:"set goal",c:C.orange},
        ].map(k=>(
          <div key={k.l} style={{background:`${k.c}10`,border:`1px solid ${k.c}28`,borderRadius:"12px",padding:"11px",textAlign:"center"}}>
            <div style={{fontSize:"15px",fontWeight:"800",color:k.c,fontFamily:"'DM Mono',monospace"}}>{k.v}</div>
            <div style={{fontSize:"9px",color:C.dim,marginTop:"2px"}}>{k.l}</div>
          </div>
        ))}
      </div>
      {vals.length>1&&(
        <Card style={{marginBottom:"12px",padding:"11px"}}>
          <svg width="100%" viewBox={`0 0 ${cW} ${cH}`}>
            {area&&<polygon points={area} fill={`${C.purple}18`}/>}
            {goalY!==null&&<line x1={0} y1={goalY} x2={cW} y2={goalY} stroke={C.orange} strokeWidth="1.5" strokeDasharray="4 3"/>}
            <polyline points={pts} fill="none" stroke={C.purple} strokeWidth="2.5" strokeLinejoin="round"/>
            {vals.map((v,i)=><circle key={i} cx={tx(i)} cy={ty(v)} r="4" fill={C.purple}/>)}
          </svg>
        </Card>
      )}
      <div style={{marginBottom:"9px"}}>
        <div style={{fontSize:"10px",color:C.dim,textTransform:"uppercase",letterSpacing:"1px",marginBottom:"4px"}}>Goal Weight</div>
        <input type="number" value={goal} onChange={e=>setGoal(e.target.value)} placeholder="e.g. 155 lbs"
          style={{width:"100%",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.orange}35`,borderRadius:"9px",padding:"10px 12px",color:C.orange,fontSize:"16px",fontWeight:"700",fontFamily:"'DM Mono',monospace",outline:"none",boxSizing:"border-box"}}/>
      </div>
      <div style={{display:"flex",gap:"7px",marginBottom:"12px"}}>
        <input type="date" value={inputD} onChange={e=>setInputD(e.target.value)}
          style={{flex:1,background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border2}`,borderRadius:"9px",padding:"10px 12px",color:C.muted,outline:"none",fontSize:"16px"}}/>
        <input type="number" inputMode="decimal" value={inputW} onChange={e=>setInputW(e.target.value)} placeholder="lbs"
          style={{width:"80px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.purple}35`,borderRadius:"9px",padding:"10px 12px",color:C.purple,outline:"none",fontSize:"16px",fontWeight:"700",fontFamily:"'DM Mono',monospace"}}/>
        <button onClick={add} style={{background:C.purple,color:"#071122",border:"none",borderRadius:"9px",padding:"10px",cursor:"pointer",fontWeight:"800",minWidth:"44px",minHeight:"44px",display:"flex",alignItems:"center",justifyContent:"center",WebkitTapHighlightColor:"transparent"}}>
          <Icon n="plus" s={17} c="#071122"/>
        </button>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:"5px",maxHeight:"190px",overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
        {[...weightHistory].reverse().map((e,i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"rgba(255,255,255,0.02)",border:`1px solid ${C.border}`,borderRadius:"9px",padding:"10px 13px"}}>
            <span style={{fontSize:"12px",color:C.dim}}>{e.date}</span>
            <span style={{fontSize:"15px",fontWeight:"700",color:C.purple,fontFamily:"'DM Mono',monospace"}}>{e.weight} lbs</span>
            <button onClick={()=>remove(e.date)} style={{background:"none",border:"none",cursor:"pointer",color:C.red,opacity:0.6,minWidth:"44px",minHeight:"44px",display:"flex",alignItems:"center",justifyContent:"center",WebkitTapHighlightColor:"transparent"}}>
              <Icon n="trash" s={14} c={C.red}/>
            </button>
          </div>
        ))}
        {weightHistory.length===0&&<div style={{textAlign:"center",color:C.dimmer,padding:"22px",fontSize:"13px"}}>No entries yet</div>}
      </div>
    </div>
  );
}

// ── PROGRESS CHART ────────────────────────────────────────────────────────────
function ProgressChart({workoutData}){
  const weeks=Array.from({length:8},(_,wi)=>{
    const w=wi+1;let total=0,done=0;
    PROGRAM.days.forEach((d,di)=>d.exercises.forEach((e,ei)=>{
      total+=e.sets;
      Object.keys(workoutData).forEach(k=>{if(k.startsWith(`w${w}d${di+1}e${ei}_date_`))done+=(workoutData[k]||[]).filter(Boolean).length;});
    }));
    const ph=PROGRAM.phases.find(p=>p.weeks.includes(w));
    return{week:w,pct:total>0?Math.round((done/total)*100):0,color:ph?.color||C.green,phase:ph?.name};
  });
  const maxH=108;
  const activeWks=weeks.filter(w=>w.pct>0);
  const bestW=weeks.reduce((a,w)=>w.pct>weeks[a-1].pct?w.week:a,1);
  const avgPct=activeWks.length>0?Math.round(activeWks.reduce((a,w)=>a+w.pct,0)/activeWks.length):0;

  return(
    <div>
      <div style={{display:"flex",gap:"6px",alignItems:"flex-end",justifyContent:"space-between",marginBottom:"8px"}}>
        {weeks.map(({week,pct,color,phase})=>{
          const h=Math.max(4,(pct/100)*maxH);
          return(
            <div key={week} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:"4px"}}>
              <div style={{fontSize:"9px",color:C.muted,fontFamily:"'DM Mono',monospace"}}>{pct}%</div>
              <div style={{width:"100%",height:`${maxH}px`,display:"flex",alignItems:"flex-end"}}>
                <div style={{width:"100%",height:`${h}px`,background:pct===0?"rgba(255,255,255,0.05)":color,borderRadius:"5px 5px 2px 2px",transition:"all 0.5s"}}/>
              </div>
              <div style={{fontSize:"10px",color:C.dim,fontWeight:"700"}}>W{week}</div>
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",gap:"10px",marginBottom:"14px",justifyContent:"center",flexWrap:"wrap"}}>
        {PROGRAM.phases.map(ph=>(
          <div key={ph.name} style={{display:"flex",alignItems:"center",gap:"4px"}}>
            <div style={{width:"8px",height:"8px",borderRadius:"2px",background:ph.color}}/>
            <span style={{fontSize:"10px",color:C.dim}}>W{ph.weeks[0]}–{ph.weeks[1]} {ph.name}</span>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"7px"}}>
        {[{l:"Weeks Logged",v:activeWks.length,c:C.green},{l:"Best Week",v:`W${bestW}`,c:C.blue},{l:"Avg Completion",v:`${avgPct}%`,c:C.orange}].map(k=>(
          <div key={k.l} style={{background:`${k.c}10`,border:`1px solid ${k.c}28`,borderRadius:"11px",padding:"11px",textAlign:"center"}}>
            <div style={{fontSize:"17px",fontWeight:"800",color:k.c,fontFamily:"'DM Mono',monospace"}}>{k.v}</div>
            <div style={{fontSize:"9px",color:C.dim,marginTop:"2px"}}>{k.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── TABS ──────────────────────────────────────────────────────────────────────
const TABS=[
  {id:"workout", label:"Workout", icon:"dumbbell"},
  {id:"timer",   label:"Timer",   icon:"timer"   },
  {id:"supps",   label:"Supps",   icon:"pill"    },
  {id:"meals",   label:"Meals",   icon:"food"    },
  {id:"calories",label:"Cals",    icon:"calorie" },
  {id:"weight",  label:"Weight",  icon:"weight"  },
  {id:"progress",label:"Progress",icon:"chart"   },
];

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App(){
  const [activeTab,   setActiveTab]   =useState("workout");
  const [workoutData, setWorkoutData] =useLS("workoutData_v4",{});
  const [calorieLog,  setCalorieLog]  =useLS("calorieLog_v3", {});
  const [weightHistory,setWeightHistory]=useLS("weightHistory_v3",[]);
  const [autoRest,    setAutoRest]    =useState(0);
  const [curWeek]                     =useLS("curWeek",1);
  const curDay=dowToDay(new Date().getDay());

  const handleRestStart=(secs)=>{setAutoRest(secs);setActiveTab("timer");};
  const handleAutoConsumed=()=>setAutoRest(0);

  const content={
    workout:  <><SectionHead icon="dumbbell" title="8-Week Program"   sub="Tap sets to check off · auto-starts timer · log weight"/><WorkoutLog workoutData={workoutData} setWorkoutData={setWorkoutData} onRestStart={handleRestStart}/></>,
    timer:    <><SectionHead icon="timer"    title="Rest Timer"        sub="Screen stays on · beeps when done · auto-starts on set completion"/><RestTimer autoStartSecs={autoRest} onAutoConsumed={handleAutoConsumed}/></>,
    supps:    <><SectionHead icon="pill"     title="Daily Supplements" sub="Resets each day · tap to mark taken"/><SupplementTracker/></>,
    meals:    <><SectionHead icon="food"     title="Today's Meals"     sub="Auto-loads today's plan · tracks macros"/><MealTracker/></>,
    calories: <><SectionHead icon="calorie"  title="Calorie Log"       sub="Manual entry · net calorie summary"/><CalorieLog calorieLog={calorieLog} setCalorieLog={setCalorieLog}/></>,
    weight:   <><SectionHead icon="weight"   title="Weight History"    sub="Log weight · trend chart · goal tracker"/><WeightHistory weightHistory={weightHistory} setWeightHistory={setWeightHistory}/></>,
    progress: <><SectionHead icon="chart"    title="8-Week Progress"   sub="Completion across all 8 weeks"/><ProgressChart workoutData={workoutData}/></>,
  };

  return(
    <div style={{
      minHeight:"100vh",
      // iOS fill-available fallback
      minHeight:"-webkit-fill-available",
      background:C.bg,
      fontFamily:"'DM Sans','SF Pro Display',system-ui,sans-serif",
      color:C.text,display:"flex",flexDirection:"column",
      paddingBottom:"env(safe-area-inset-bottom,0px)",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,700;0,9..40,800&family=DM+Mono:wght@500;700&display=swap');
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
        body{margin:0;background:${C.bg};}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:100px;}
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;margin:0;}
        input[type=date]{color-scheme:dark;}
        input,textarea,select{-webkit-appearance:none;appearance:none;border-radius:0;}
        /* Prevent iOS zoom on focus — keep font-size 16px on all inputs */
        input,textarea,select{font-size:16px!important;}
      `}</style>

      {/* ─ Sticky header ─ */}
      <div style={{
        background:"rgba(7,14,30,0.92)",
        borderBottom:`1px solid ${C.border}`,
        WebkitBackdropFilter:"blur(20px)",
        backdropFilter:"blur(20px)",
        padding:`calc(14px + env(safe-area-inset-top,0px)) 18px 14px`,
        display:"flex",justifyContent:"space-between",alignItems:"center",
        position:"sticky",top:0,zIndex:100,
      }}>
        <div>
          <div style={{fontSize:"18px",fontWeight:"800",color:C.text,letterSpacing:"-0.5px",lineHeight:1}}>
            <span style={{color:C.green}}>LEAN</span>STACK
          </div>
          <div style={{fontSize:"9px",color:C.dimmer,letterSpacing:"2px",textTransform:"uppercase",marginTop:"2px"}}>5'7" · 165 LBS · FAT LOSS</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:"6px",background:`${C.orange}14`,border:`1px solid ${C.orange}28`,borderRadius:"100px",padding:"6px 13px"}}>
          <span style={{fontSize:"15px",lineHeight:1}}>🔥</span>
          <span style={{fontSize:"14px",fontWeight:"800",color:C.orange,fontFamily:"'DM Mono',monospace"}}>{computeStreak(workoutData)}</span>
          <span style={{fontSize:"9px",color:"#92400e"}}>day streak</span>
        </div>
      </div>

      {/* ─ Scrollable body ─ */}
      <div style={{flex:1,overflowY:"auto",WebkitOverflowScrolling:"touch"}}>
        <div style={{padding:"14px 14px 0",maxWidth:"860px",margin:"0 auto"}}>
          <KPIStrip workoutData={workoutData} calorieLog={calorieLog} weightHistory={weightHistory} currentWeek={curWeek} currentDay={curDay}/>
        </div>
        <div style={{padding:"0 14px 28px",maxWidth:"860px",margin:"0 auto"}}>
          <div style={{background:"rgba(255,255,255,0.015)",border:`1px solid ${C.border}`,borderRadius:"18px",padding:"18px"}}>
            {content[activeTab]}
          </div>
        </div>
      </div>

      {/* ─ Fixed bottom tab bar ─ */}
      <div style={{
        position:"sticky",bottom:0,zIndex:100,
        background:"rgba(7,14,30,0.96)",
        WebkitBackdropFilter:"blur(24px)",
        backdropFilter:"blur(24px)",
        borderTop:`1px solid ${C.border}`,
        display:"flex",
        paddingBottom:"env(safe-area-inset-bottom,0px)",
      }}>
        {TABS.map(t=>{
          const active=activeTab===t.id;
          return(
            <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{
              flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
              gap:"3px",padding:"10px 0",border:"none",cursor:"pointer",
              background:"transparent",color:active?C.green:C.dimmer,
              transition:"color 0.15s",minHeight:"56px",
              borderTop:`2px solid ${active?C.green:"transparent"}`,
              WebkitTapHighlightColor:"transparent",
            }}>
              <Icon n={t.icon} s={20} c={active?C.green:C.dimmer}/>
              <span style={{fontSize:"8px",fontWeight:active?"700":"600",letterSpacing:"0.5px",textTransform:"uppercase"}}>{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
