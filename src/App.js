import { useState, useEffect, useRef } from "react";
import cat from "./assets/cat_img.jpeg";

const CAT_IMAGE = cat;

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

const HOLIDAYS = {
  "1-1":"New Year's Day","1-15":"MLK Day","2-14":"Valentine's Day",
  "2-17":"Presidents' Day","3-17":"St. Patrick's Day","4-20":"Easter",
  "5-26":"Memorial Day","6-19":"Juneteenth","7-4":"Independence Day",
  "9-1":"Labor Day","10-31":"Halloween","11-11":"Veterans Day",
  "11-27":"Thanksgiving","12-25":"Christmas","12-31":"New Year's Eve"
};

function getDaysInMonth(y,m){return new Date(y,m+1,0).getDate();}
function getFirstDay(y,m){return new Date(y,m,1).getDay();}
function dk(y,m,d){return `${y}-${m}-${d}`;}
function isBetween(d,s,e){
  if(!s||!e)return false;
  const [sy,sm,sd]=s.split("-").map(Number);
  const [ey,em,ed]=e.split("-").map(Number);
  const [dy,dm,dd]=d.split("-").map(Number);
  const ds=new Date(sy,sm,sd),de=new Date(ey,em,ed),dt=new Date(dy,dm,dd);
  return dt>ds&&dt<de;
}

const THEMES=[
  {name:"Ocean",accent:"#1e7ab8",light:"#deeef8",text:"#fff"},
  {name:"Gold",accent:"#d4a017",light:"#fdf3d7",text:"#fff"},
  {name:"Rose",accent:"#c0446a",light:"#fce8ef",text:"#fff"},
  {name:"Forest",accent:"#2d7a4f",light:"#dff0e8",text:"#fff"},
];

export default function WallCalendar(){
  const today=new Date();
  const [month,setMonth]=useState(today.getMonth());
  const [year,setYear]=useState(today.getFullYear());
  const [startDate,setStartDate]=useState(null);
  const [endDate,setEndDate]=useState(null);
  const [selecting,setSelecting]=useState(false);
  const [hover,setHover]=useState(null);
  const [notes,setNotes]=useState({});
  const [noteInput,setNoteInput]=useState("");
  const [themeIdx,setThemeIdx]=useState(0);
  const [flipping,setFlipping]=useState(false);
  const [flipDir,setFlipDir]=useState(1);
  const [imgLoaded,setImgLoaded]=useState(false);
  const theme=THEMES[themeIdx];

  const daysInMonth=getDaysInMonth(year,month);
  const firstDay=getFirstDay(year,month);

  function navigate(dir){
    if(flipping)return;
    setFlipDir(dir);setFlipping(true);
    setTimeout(()=>{
      let m=month+dir,y=year;
      if(m<0){m=11;y--;}if(m>11){m=0;y++;}
      setMonth(m);setYear(y);
      setStartDate(null);setEndDate(null);setSelecting(false);setHover(null);
      setFlipping(false);
    },350);
  }

  function handleDay(day){
    const key=dk(year,month,day);
    if(!selecting||(startDate&&endDate)){
      setStartDate(key);setEndDate(null);setSelecting(true);
    } else {
      if(key<startDate){setEndDate(startDate);setStartDate(key);}
      else{setEndDate(key);}
      setSelecting(false);
    }
  }

  const effectiveEnd=selecting&&hover?(hover>=startDate?hover:startDate):endDate;
  const effectiveStart=selecting&&hover?(hover>=startDate?startDate:hover):startDate;

  function dayState(day){
    const key=dk(year,month,day);
    if(key===effectiveStart||key===effectiveEnd)return"endpoint";
    if(effectiveStart&&effectiveEnd&&isBetween(key,effectiveStart,effectiveEnd))return"between";
    return"";
  }

  // noteKey only valid when a date is fully selected (not mid-selection)
  const noteKey = !selecting && startDate ? (endDate ? `${startDate}||${endDate}` : startDate) : null;
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(()=>{
    if(noteKey !== null){
      setNoteInput(notes[noteKey]||"");
      setSavedMsg(false);
    }
  },[noteKey]);

  function saveNote(){
    if(!noteKey||!noteInput.trim())return;
    setNotes(n=>({...n,[noteKey]:noteInput.trim()}));
    setSavedMsg(true);
    setTimeout(()=>setSavedMsg(false), 2000);
  }

  const totalDays=(()=>{
    if(!startDate||!endDate)return 0;
    const [sy,sm,sd]=startDate.split("-").map(Number);
    const [ey,em,ed]=endDate.split("-").map(Number);
    return Math.round((new Date(ey,em,ed)-new Date(sy,sm,sd))/86400000)+1;
  })();

  const rangeLabel=(()=>{
    if(!startDate)return"Select a start date";
    const [,, sd]=startDate.split("-");
    if(!endDate)return`${MONTHS[month]} ${sd} → pick end`;
    const [,,ed]=endDate.split("-");
    return`${MONTHS[month]} ${sd} – ${ed}`;
  })();

  return(
    <div style={{fontFamily:"'DM Sans',sans-serif",minHeight:"100vh",background:"#e8e0d5",display:"flex",alignItems:"center",justifyContent:"center",padding:"2rem 1rem",boxSizing:"border-box"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
        *{box-sizing:border-box;}
        .cal-wrap{width:100%;max-width:860px;}
        .cal-card{
          background:#fff;border-radius:4px 4px 12px 12px;
          box-shadow:0 20px 60px rgba(0,0,0,0.22),0 4px 16px rgba(0,0,0,0.1),inset 0 1px 0 rgba(255,255,255,0.8);
          overflow:hidden;
          transform-origin:top center;
          transition:transform 0.35s cubic-bezier(.4,0,.2,1),opacity 0.35s;
        }
        .cal-card.flip-out{transform:perspective(1200px) rotateX(-8deg) scaleY(0.97);opacity:0.6;}
        .cal-card.flip-in{animation:pageFlip 0.35s cubic-bezier(.4,0,.2,1);}
        @keyframes pageFlip{
          0%{transform:perspective(1200px) rotateX(8deg) scaleY(0.97);opacity:0.6;}
          100%{transform:perspective(1200px) rotateX(0deg) scaleY(1);opacity:1;}
        }
        .spiral-bar{
          height:28px;background:#c8bfb0;
          display:flex;align-items:center;justify-content:center;gap:14px;
          border-radius:4px 4px 0 0;
          box-shadow:0 2px 4px rgba(0,0,0,0.15);
        }
        .spiral-ring{
          width:14px;height:14px;border-radius:50%;
          background:#fff;border:2px solid rgba(0,0,0,0.2);
          box-shadow:0 1px 3px rgba(0,0,0,0.2),inset 0 1px 0 rgba(255,255,255,0.6);
        }
        .cal-body{display:grid;grid-template-columns:1fr 1fr;}
        @media(max-width:600px){.cal-body{grid-template-columns:1fr;}}
        .hero-section{
          position:relative;overflow:hidden;min-height:420px;
          background:#0a1628;
        }
        @media(max-width:600px){.hero-section{min-height:260px;}}
        .hero-img{
          width:100%;height:100%;object-fit:cover;
          display:block;opacity:0;transition:opacity 0.8s ease;
          position:absolute;inset:0;
        }
        .hero-img.loaded{opacity:1;}
        .hero-overlay{
          position:absolute;inset:0;
          background:linear-gradient(to bottom,rgba(0,0,0,0.05) 0%,rgba(0,0,0,0.1) 50%,rgba(0,0,0,0.55) 100%);
        }
        .hero-content{
          position:absolute;bottom:0;left:0;right:0;
          padding:1.5rem 1.4rem;
        }
        .hero-month{
          font-family:'Playfair Display',serif;
          font-size:clamp(2.2rem,5vw,3.2rem);font-weight:700;
          color:#fff;line-height:1;letter-spacing:-0.02em;
          text-shadow:0 2px 20px rgba(0,0,0,0.5);
        }
        .hero-year{
          font-size:0.85rem;font-weight:500;color:rgba(255,255,255,0.65);
          letter-spacing:0.18em;margin-top:6px;text-shadow:0 1px 8px rgba(0,0,0,0.4);
        }
        .nav-btns{
          position:absolute;top:14px;right:14px;z-index:10;
          display:flex;gap:8px;
        }
        .nav-btn{
          width:34px;height:34px;border-radius:50%;border:none;
          background:rgba(255,255,255,0.18);color:#fff;cursor:pointer;
          font-size:16px;display:flex;align-items:center;justify-content:center;
          backdrop-filter:blur(6px);transition:background 0.2s,transform 0.15s;
          box-shadow:0 1px 6px rgba(0,0,0,0.2);
        }
        .nav-btn:hover{background:rgba(255,255,255,0.32);transform:scale(1.08);}
        .nav-btn:active{transform:scale(0.95);}
        .butterflies{position:absolute;inset:0;pointer-events:none;overflow:hidden;}
        .butterfly{
          position:absolute;font-size:13px;opacity:0;
          animation:flutter linear infinite;
        }
        @keyframes flutter{
          0%{opacity:0;transform:translateY(0px) translateX(0px) rotate(0deg);}
          10%{opacity:0.7;}
          50%{opacity:0.5;transform:translateY(-30px) translateX(15px) rotate(20deg);}
          90%{opacity:0.6;}
          100%{opacity:0;transform:translateY(-80px) translateX(-10px) rotate(-10deg);}
        }
        .grid-section{
          display:flex;flex-direction:column;
          border-left:1px solid #f0ece8;
        }
        .grid-inner{padding:1.4rem 1.3rem 0.8rem;}
        .grid-header{
          display:flex;align-items:baseline;justify-content:space-between;
          margin-bottom:1rem;
        }
        .grid-month-name{
          font-family:'Playfair Display',serif;font-size:1.05rem;font-weight:700;
          color:#1a1a1a;letter-spacing:-0.01em;
        }
        .grid-year-sm{font-size:0.8rem;color:#aaa;font-weight:400;}
        .day-names{
          display:grid;grid-template-columns:repeat(7,1fr);
          margin-bottom:4px;
        }
        .day-name-cell{
          text-align:center;font-size:10px;font-weight:600;
          color:#bbb;letter-spacing:0.08em;padding:4px 0;
        }
        .days-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;}
        .day-cell{
          aspect-ratio:1/1;display:flex;flex-direction:column;
          align-items:center;justify-content:center;
          border-radius:8px;cursor:pointer;
          font-size:clamp(10px,1.8vw,13px);font-weight:500;
          position:relative;transition:all 0.12s;
          color:#333;user-select:none;
        }
        .day-cell:hover:not(.endpoint){background:#f7f4f0;transform:scale(1.08);}
        .day-cell.weekend{color:#e8773a;}
        .day-cell.today-marker::after{
          content:'';position:absolute;bottom:3px;left:50%;transform:translateX(-50%);
          width:4px;height:4px;border-radius:50%;background:var(--acc);
        }
        .day-cell.endpoint{
          background:var(--acc);color:#fff !important;
          border-radius:50%;transform:scale(1.12);z-index:1;
          box-shadow:0 2px 10px rgba(0,0,0,0.2);
          font-weight:600;
        }
        .day-cell.endpoint:hover{transform:scale(1.15);}
        .day-cell.between{
          background:var(--acc-light);color:var(--acc) !important;
          border-radius:0;
        }
        .day-cell.between:hover{transform:none;}
        .hol-dot{
          position:absolute;bottom:2px;left:50%;transform:translateX(-50%);
          width:3px;height:3px;border-radius:50%;background:#e8773a;
        }
        .endpoint .hol-dot{background:rgba(255,255,255,0.7);}
        .note-indicator{
          position:absolute;top:3px;right:4px;
          width:4px;height:4px;border-radius:50%;background:#8b5cf6;
        }
        .notes-section{
          border-top:1px solid #f0ece8;
          padding:1rem 1.3rem;
        }
        .range-info{
          display:flex;align-items:center;gap:8px;flex-wrap:wrap;
          margin-bottom:10px;
        }
        .range-label{font-size:12px;color:#999;font-weight:500;}
        .range-chip{
          background:#f0ece6;border-radius:20px;
          padding:3px 10px;font-size:11px;font-weight:600;color:#888;
        }
        .clear-btn{
          font-size:11px;color:#ccc;cursor:pointer;background:none;border:none;
          padding:0;font-family:inherit;
        }
        .clear-btn:hover{color:#999;}
        .note-textarea{
          width:100%;border:1.5px solid #e8e4df;border-radius:10px;
          padding:10px 12px;font-size:13px;font-family:inherit;
          resize:none;outline:none;color:#333;background:#fafaf8;
          line-height:1.6;transition:border-color 0.2s,background 0.2s;
        }
        .note-textarea:focus{border-color:var(--acc);background:#fff;}
        .note-actions{display:flex;align-items:center;gap:10px;margin-top:8px;}
        .save-btn{
          padding:7px 20px;border:none;border-radius:20px;cursor:pointer;
          font-size:12px;font-family:inherit;font-weight:600;color:#fff;
          background:var(--acc);transition:opacity 0.15s,transform 0.1s;
        }
        .save-btn:hover{opacity:0.85;}
        .save-btn:active{transform:scale(0.97);}
        .save-btn:disabled{opacity:0.35;cursor:not-allowed;}
        .saved-text{font-size:11px;color:#aaa;}
        .bottom-bar{
          border-top:1px solid #f0ece8;background:#fafaf8;
          padding:8px 1.3rem;
          display:flex;align-items:center;gap:10px;
        }
        .theme-label{font-size:11px;color:#bbb;margin-right:2px;}
        .theme-dot{
          width:18px;height:18px;border-radius:50%;cursor:pointer;
          border:2.5px solid transparent;transition:transform 0.15s;
        }
        .theme-dot:hover{transform:scale(1.2);}
        .theme-dot.active{border-color:#1a1a1a;}
        .legend{display:flex;gap:12px;margin-left:auto;}
        .legend-item{display:flex;align-items:center;gap:4px;font-size:10px;color:#bbb;}
        .legend-dot{width:6px;height:6px;border-radius:50%;}
      `}</style>

      <div className="cal-wrap">
        <div className={`cal-card${flipping?" flip-out":""}`} style={{"--acc":theme.accent,"--acc-light":theme.light}}>

          {/* Spiral binding */}
          <div className="spiral-bar">
            {Array.from({length:22}).map((_,i)=><div key={i} className="spiral-ring"/>)}
          </div>

          <div className="cal-body">
            {/* === HERO SECTION === */}
            <div className="hero-section">
              <img
                src={CAT_IMAGE}
                className={`hero-img${imgLoaded?" loaded":""}`}
                onLoad={()=>setImgLoaded(true)}
                alt="cat by the ocean"
              />
              <div className="hero-overlay"/>

              {/* Animated butterflies */}
              <div className="butterflies">
                {[
                  {left:"18%",top:"25%",delay:"0s",dur:"4.2s"},
                  {left:"32%",top:"18%",delay:"0.8s",dur:"5.1s"},
                  {left:"48%",top:"30%",delay:"1.6s",dur:"3.8s"},
                  {left:"62%",top:"22%",delay:"0.4s",dur:"4.7s"},
                  {left:"75%",top:"38%",delay:"2.1s",dur:"5.5s"},
                  {left:"25%",top:"45%",delay:"1.2s",dur:"4.0s"},
                  {left:"55%",top:"50%",delay:"2.8s",dur:"3.6s"},
                  {left:"70%",top:"15%",delay:"0.2s",dur:"6.0s"},
                ].map((b,i)=>(
                  <span key={i} className="butterfly" style={{left:b.left,top:b.top,animationDelay:b.delay,animationDuration:b.dur}}>🦋</span>
                ))}
              </div>

              {/* Nav buttons */}
              <div className="nav-btns">
                <button className="nav-btn" onClick={()=>navigate(-1)}>‹</button>
                <button className="nav-btn" onClick={()=>navigate(1)}>›</button>
              </div>

              {/* Month label */}
              <div className="hero-content">
                <div className="hero-month">{MONTHS[month]}</div>
                <div className="hero-year">{year}</div>
              </div>
            </div>

            {/* === CALENDAR GRID === */}
            <div className="grid-section">
              <div className="grid-inner">
                <div className="grid-header">
                  <span className="grid-month-name">{MONTHS[month]} <span className="grid-year-sm">{year}</span></span>
                  {totalDays>0&&<span className="range-chip" style={{background:theme.light,color:theme.accent}}>{totalDays}d</span>}
                </div>

                <div className="day-names">
                  {DAYS.map(d=><div key={d} className="day-name-cell">{d}</div>)}
                </div>

                <div className="days-grid">
                  {Array.from({length:firstDay}).map((_,i)=><div key={`e${i}`}/>)}
                  {Array.from({length:daysInMonth}).map((_,i)=>{
                    const day=i+1;
                    const key=dk(year,month,day);
                    const state=dayState(day);
                    const isToday=today.getDate()===day&&today.getMonth()===month&&today.getFullYear()===year;
                    const isWeekend=new Date(year,month,day).getDay()%6===0;
                    const holiday=HOLIDAYS[`${month+1}-${day}`];
                    const hasNote=Object.keys(notes).some(nk=>{
                      if(!notes[nk])return false;
                      const parts=nk.split("||");
                      if(parts.length===1)return parts[0]===key;
                      return parts[0]===key||parts[1]===key||isBetween(key,parts[0],parts[1]);
                    });
                    return(
                      <div
                        key={day}
                        className={`day-cell${state?" "+state:""}${isWeekend&&state!=="endpoint"?" weekend":""}${isToday&&state!=="endpoint"?" today-marker":""}`}
                        onClick={()=>handleDay(day)}
                        onMouseEnter={()=>selecting&&setHover(key)}
                        onMouseLeave={()=>setHover(null)}
                        title={holiday||""}
                      >
                        {isToday&&state!=="endpoint"&&(
                          <span style={{position:"absolute",inset:0,borderRadius:8,border:`1.5px solid ${theme.accent}`,pointerEvents:"none"}}/>
                        )}
                        {day}
                        {holiday&&<div className="hol-dot"/>}
                        {hasNote&&!holiday&&<div className="note-indicator"/>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div className="notes-section">
                <div className="range-info">
                  <span className="range-label">📅 {rangeLabel}</span>
                  {startDate&&<button className="clear-btn" onClick={()=>{setStartDate(null);setEndDate(null);setSelecting(false);setNoteInput("");setSavedMsg(false);}}>✕</button>}
                </div>
                <textarea
                  className="note-textarea"
                  rows={3}
                  value={noteInput}
                  onChange={e=>setNoteInput(e.target.value)}
                  placeholder={noteKey?"Write a note for this range…":"Select dates to add a note"}
                  disabled={!noteKey}
                />
                <div className="note-actions">
                  <button className="save-btn" onClick={saveNote} disabled={!noteKey||!noteInput.trim()}>Save</button>
                  {savedMsg&&<span className="saved-text">✓ Saved!</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom bar: themes + legend */}
          <div className="bottom-bar">
            <span className="theme-label">Theme</span>
            {THEMES.map((t,i)=>(
              <div key={i} className={`theme-dot${themeIdx===i?" active":""}`}
                style={{background:t.accent}} onClick={()=>setThemeIdx(i)} title={t.name}/>
            ))}
            <div className="legend">
              <span className="legend-item"><span className="legend-dot" style={{background:"#e8773a"}}/> holiday</span>
              <span className="legend-item"><span className="legend-dot" style={{background:"#8b5cf6"}}/> note</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
