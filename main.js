
const TURNOS = ["DC", "DR", "DB", "D5", "DX", "DI", "DJ", "DH"];
const PROCESOS = ["Pick", "Pit", "Pack", "Rebin", "Dock", "Capitan", "Trans", "Cargas", "TDR", "Delibery", "PCNS", "Auditor", "Sort"];
const turnoColors = {"DC": "#8E44AD", "DR": "#E67E22", "DB": "#16A085", "D5": "#2980B9", "DX": "#C0392B", "DI": "#2C3E50", "DJ": "#D35400", "DH": "#7F8C8D"};
const procColors  = {"Pick": "#1B9CFC", "Pit": "#2ECC71", "Pack": "#E74C3C", "Rebin": "#F39C12", "Dock": "#9B59B6", "Capitan": "#34495E", "Trans": "#1ABC9C", "Cargas": "#8E44AD", "TDR": "#27AE60", "Delibery": "#B7950B", "PCNS": "#2E86C1", "Auditor": "#6C3483", "Sort": "#95A5A6"};

let asociados = JSON.parse(localStorage.getItem('asociados') || '[]');
let asignaciones = JSON.parse(localStorage.getItem('asignaciones') || '{}');

let currentDate = new Date();

const calendarEl = document.getElementById('calendar');
const monthYearEl = document.getElementById('monthYear');
const btnManage = document.getElementById('btnManage');
const managePanel = document.getElementById('managePanel');
const procesosChecks = document.getElementById('procesosChecks');
const turnoSelect = document.getElementById('turnoSelect');
const form = document.getElementById('associateForm');
const assocList = document.getElementById('assocList');

const popup = document.getElementById('popup');
const popupDate = document.getElementById('popupDate');
const assignedList = document.getElementById('assignedList');
const selectAssociate = document.getElementById('selectAssociate');
const addBtn = document.getElementById('addAssociateBtn');
const closeBtn = document.getElementById('closeBtn');

const btnExport = document.getElementById('btnExport');
const btnImport = document.getElementById('btnImport');
const fileImport = document.getElementById('fileImport');

TURNOS.forEach(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;turnoSelect.appendChild(o);});
PROCESOS.forEach(p=>{const id='proc_'+p;const w=document.createElement('label');w.innerHTML=`<input type="checkbox" id="${id}" value="${p}"> ${p}`;w.style.borderColor=procColors[p]||'#ddd';w.style.color=procColors[p]||'#000';procesosChecks.appendChild(w);});

function renderCalendar(){
  calendarEl.innerHTML='';
  const y=currentDate.getFullYear(), m=currentDate.getMonth();
  monthYearEl.textContent=currentDate.toLocaleString('es-MX',{month:'long',year:'numeric'});
  const fd=new Date(y,m,1).getDay();
  const dim=new Date(y,m+1,0).getDate();
  for(let i=0;i<fd;i++) calendarEl.appendChild(document.createElement('div'));
  for(let d=1;d<=dim;d++){
    const key=`${y}-${m+1}-${d}`;
    const cell=document.createElement('div');cell.className='day-cell';cell.innerHTML=`<div class="day-number">${d}</div>`;
    const assigns=asignaciones[key]||[];
    if(assigns.length>0) cell.classList.add('assigned');
    const dockCount=assigns.filter(a=>(a.procesos||[]).includes('Dock')).length;
    if(dockCount>=5) {cell.classList.remove('assigned');cell.classList.add('alert');}
    cell.onclick=()=>showPopup(key);
    calendarEl.appendChild(cell);
  }
}

function showPopup(key){
  popup.classList.remove('hidden');
  popupDate.textContent='Asignaciones '+key;
  renderAssignedList(key);
  renderAssociatePicker(key);
  addBtn.onclick=()=>addAssociateToDay(key);
}

function renderAssignedList(key){
  assignedList.innerHTML='';
  const list=asignaciones[key]||[];
  list.forEach(a=>{
    const li=document.createElement('li');li.style.display='flex';li.style.justifyContent='space-between';li.style.alignItems='center';li.style.margin='6px 0';
    const left=document.createElement('span');
    const tl=document.createElement('span');tl.textContent=a.turno;tl.className='badge';tl.style.background=turnoColors[a.turno]||'#555';left.appendChild(tl);
    const name=document.createElement('strong');name.textContent=' '+a.login+' ';left.appendChild(name);
    const procs=document.createElement('span');
    (a.procesos||[]).forEach(p=>{const pb=document.createElement('span');pb.className='proc-badge';pb.textContent=p;pb.style.background=procColors[p]||'#777';procs.appendChild(pb);});
    left.appendChild(procs);
    const btn=document.createElement('button');btn.textContent='Quitar';btn.className='removeBtn';btn.onclick=()=>removeFromDay(key,a.login);
    li.appendChild(left);li.appendChild(btn);assignedList.appendChild(li);
  });
}

function renderAssociatePicker(key){
  selectAssociate.innerHTML='';
  const day=asignaciones[key]||[];
  const daySet=new Set(day.map(x=>x.login.toLowerCase()));
  asociados.filter(a=>!daySet.has(a.login.toLowerCase())).forEach(a=>{const opt=document.createElement('option');opt.value=a.login;opt.textContent=a.login;selectAssociate.appendChild(opt);});
}

function addAssociateToDay(key){
  const login=selectAssociate.value;if(!login) return;
  const a=asociados.find(x=>x.login.toLowerCase()===login.toLowerCase());
  asignaciones[key]=asignaciones[key]||[];
  if(!asignaciones[key].some(x=>x.login.toLowerCase()===login.toLowerCase())){asignaciones[key].push(a);persist();renderCalendar();renderAssignedList(key);renderAssociatePicker(key);}
}

function removeFromDay(key,login){
  asignaciones[key]=(asignaciones[key]||[]).filter(x=>x.login.toLowerCase()!==login.toLowerCase());
  if(asignaciones[key].length===0) delete asignaciones[key];
  persist();renderCalendar();renderAssignedList(key);renderAssociatePicker(key);
}

btnManage.onclick=()=>{managePanel.classList.toggle('hidden');renderAssocList();};

function renderAssocList(){
  assocList.innerHTML='';asociados.forEach(a=>{
    const li=document.createElement('li');li.className='assoc-item';
    const left=document.createElement('div');
    const tl=document.createElement('span');tl.textContent=a.turno;tl.className='badge';tl.style.background=turnoColors[a.turno]||'#555';left.appendChild(tl);
    const name=document.createElement('strong');name.textContent=' '+a.login+' ';left.appendChild(name);
    const procs=document.createElement('span');
    (a.procesos||[]).forEach(p=>{const pb=document.createElement('span');pb.className='proc-badge';pb.textContent=p;pb.style.background=procColors[p]||'#777';procs.appendChild(pb);});
    left.appendChild(procs);
    li.appendChild(left);
    const del=document.createElement('button');del.textContent='Eliminar';del.className='removeBtn';del.onclick=()=>deleteAssociate(a.login);
    li.appendChild(del);assocList.appendChild(li);
  });
}

function deleteAssociate(login){
  asociados=asociados.filter(a=>a.login.toLowerCase()!==login.toLowerCase());
  Object.keys(asignaciones).forEach(k=>{asignaciones[k]=(asignaciones[k]||[]).filter(x=>x.login.toLowerCase()!==login.toLowerCase());if(asignaciones[k].length===0) delete asignaciones[k];});
  persist();renderAssocList();renderCalendar();
}

form.onsubmit=(e)=>{
  e.preventDefault();
  const login=document.getElementById('loginInput').value.trim();
  const turno=document.getElementById('turnoSelect').value;
  const procesos=PROCESOS.filter(p=>document.getElementById('proc_'+p).checked);
  if(!login||!turno||procesos.length===0) return;
  const key=login.toLowerCase();
  if(asociados.some(a=>a.login.toLowerCase()===key)){alert('Ese login ya existe');return;}
  const nuevo={login,turno,procesos,color:'#000'};asociados.push(nuevo);
  persist();document.getElementById('associateForm').reset();renderAssocList();alert('Asociado agregado');
};

btnExport.onclick=()=>{const blob=new Blob([JSON.stringify({asociados,asignaciones},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='vacaciones_dp_backup.json';a.click();};
btnImport.onclick=()=>fileImport.click();
fileImport.onchange=(e)=>{const f=e.target.files[0];if(!f) return;const r=new FileReader();r.onload=()=>{try{const data=JSON.parse(r.result);if(Array.isArray(data.asociados)) asociados=data.asociados; if(typeof data.asignaciones==='object') asignaciones=data.asignaciones; persist();renderAssocList();renderCalendar();alert('Datos importados');}catch(err){alert('Archivo inválido');}};r.readAsText(f);};

closeBtn.onclick=()=>popup.classList.add('hidden');
document.getElementById('prevMonth').onclick=()=>{currentDate.setMonth(currentDate.getMonth()-1);renderCalendar();};
document.getElementById('nextMonth').onclick=()=>{currentDate.setMonth(currentDate.getMonth()+1);renderCalendar();};

function persist(){localStorage.setItem('asociados',JSON.stringify(asociados));localStorage.setItem('asignaciones',JSON.stringify(asignaciones));}

window.onload=()=>{renderCalendar();renderAssocList();};
