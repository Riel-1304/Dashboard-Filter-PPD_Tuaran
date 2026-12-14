const C=['#3b82f6','#10b981','#f59e0b','#a855f7','#f43f5e','#22d3ee','#fb923c','#94a3b8'],SC=['#f59e0b','#10b981','#3b82f6'],KC=['#10b981','#3b82f6'];
Chart.defaults.color='#5b6475';Chart.defaults.borderColor='#e3e8f2';Chart.defaults.plugins.legend.position='bottom';Chart.defaults.font.family='Inter,"Segoe UI",system-ui,sans-serif';
Chart.defaults.plugins.tooltip.backgroundColor='#0f2347';Chart.defaults.plugins.tooltip.titleColor='#ffffff';Chart.defaults.plugins.tooltip.bodyColor='#e8eefc';Chart.defaults.plugins.tooltip.borderColor='#0f2347';Chart.defaults.plugins.tooltip.borderWidth=1;Chart.defaults.plugins.tooltip.padding=10;Chart.defaults.plugins.tooltip.cornerRadius=10;Chart.defaults.plugins.legend.labels.usePointStyle=true;Chart.defaults.plugins.legend.labels.boxWidth=8;
Chart.register({id:'ch',afterDraw(c){const a=c.tooltip&&c.tooltip._active;if(c.config.type=='line'&&a&&a.length){const x=a[0].element.x,{top,bottom}=c.chartArea,g=c.ctx;g.save();g.beginPath();g.moveTo(x,top);g.lineTo(x,bottom);g.strokeStyle='#94a3b8';g.lineWidth=1;g.stroke();g.restore()}}});
let SEL=null;const $=id=>document.getElementById(id),KED=['Kuarters/Rumah Guru','Asrama'];
const uniq=k=>[...new Set(DATA.map(d=>d[k]))].sort();
const opt=(el,arr)=>el.innerHTML='<option value="">Semua</option>'+arr.map(a=>`<option>${a}</option>`).join('');
opt($('fKat'),uniq('kat'));opt($('fTuju'),uniq('tuju'));
const YV=DATA.map(d=>d.thn).filter(Boolean),BINS=[];for(let y=Math.floor(Math.min(...YV)/5)*5;y<=Math.max(...YV);y+=5)BINS.push(y);
$('fThn').insertAdjacentHTML('beforeend',BINS.map(y=>`<option value="${y}-${y+4}">${y} - ${y+4}</option>`).join(''));
const count=(rows,key,cats)=>cats.map(c=>rows.filter(r=>r[key]==c).length);
const charts={};
const grad=(base,h)=>ctx=>{const col=Array.isArray(base)?base[(ctx.dataIndex||0)%base.length]:base,a=ctx.chart.chartArea;if(!a)return col;
  const g=ctx.chart.ctx.createLinearGradient(h?a.left:0,h?0:a.top,h?a.right:0,h?0:a.bottom);
  h?(g.addColorStop(0,col+'88'),g.addColorStop(1,col)):(g.addColorStop(0,col),g.addColorStop(1,col+'55'));return g};
const wrap=t=>{if(String(t).length<=12)return t;const L=[];let c='';String(t).split(' ').forEach(x=>{if(c&&(c+' '+x).length>12){L.push(c);c=x}else c=(c+' '+x).trim()});L.push(c);return L};
function draw(id,type,labels,sets,o={}){
  charts[id]&&charts[id].destroy();
  const pie=type=='doughnut';
  charts[id]=new Chart($(id),{type,data:{labels:(pie||o.h)?labels:labels.map(wrap),datasets:sets.map((s,i)=>({label:s.l,data:s.d,backgroundColor:pie?(o.pc||C):(sets.length==1?grad(o.pc||C,o.h):(o.sc?SC[i]:(s.c||C[i]))),borderColor:pie?'#ffffff':undefined,borderRadius:pie?0:5,maxBarThickness:34}))},
  options:{indexAxis:o.h?'y':'x',responsive:true,plugins:{legend:{display:pie||sets.length>1,position:pie?'right':'bottom'},
  tooltip:{callbacks:{label:c=>` ${c.dataset.label?c.dataset.label+': ':''}${c.label&&pie?c.label+': ':''}${c.raw} blok`}}},
  scales:pie?{}:{x:{stacked:!!o.s,grid:{display:false},ticks:{maxRotation:0,minRotation:0,autoSkip:false}},y:{stacked:!!o.s,beginAtZero:true,ticks:{precision:0}}}}});
}
function filtered(noY){
  const [ya,yb]=(noY?'':$('fThn').value).split('-').map(Number),s=$('fSkala').value,k=$('fKat').value,e=$('fKed').value,r=$('fRmk').value,t=$('fTuju').value;
  return DATA.filter(d=>(!s||d.skala==s)&&(!k||d.kat==k)&&(!r||d.rmk==r)&&(!t||d.tuju==t)&&(!SEL||d.sk==SEL)&&(!ya||(d.thn&&d.thn>=ya&&d.thn<=yb))&&
    (!e||(e=='ked'?KED.includes(d.kat):!KED.includes(d.kat))));
}
function render(){
  const R=filtered(),sch=new Set(R.map(d=>d.sk)),SK=[4,5,6];
  const nb=R.filter(d=>d.rmk=='Tidak').length,kd=R.filter(d=>KED.includes(d.kat)).length,pc=(v,t)=>t?Math.round(v/t*100):0;
  $('kpis').innerHTML=[['Jumlah blok',R.length,'daripada '+DATA.length+' blok keseluruhan'],['Sekolah terlibat',sch.size,'daripada 48 sekolah'],
   ['Belum lulus RMK',nb,pc(nb,R.length)+'% daripada blok dipilih'],['Blok kediaman',kd,'kuarters/rumah guru dan asrama']]
   .map(([a,v,sub])=>`<div class="k"><div class="kt"><span>${a}</span></div><b>${v}</b><small>${sub}</small></div>`).join('');
  const nf=[...document.querySelectorAll('.filters select')].filter(x=>x.value).length+(SEL?1:0);
  $('sum').textContent=R.length?(nf?'Penapis anda memadankan ':'Terdapat ')+R.length+' blok di '+sch.size+' sekolah, PPD Tuaran. '+nb+' blok ('+pc(nb,R.length)+'%) belum lulus RMK.':'Tiada blok sepadan dengan penapis ini. Tekan Set semula.';
  $('af').textContent=[...document.querySelectorAll('.filters select')].filter(x=>x.value).length+(SEL?1:0)+' / 7';
  $('tot').textContent=R.length+' blok'+($('fThn').value?' dalam '+$('fThn').value:'');
  draw('c1','bar',SK.map(x=>'Skala '+x),[{l:'Blok',d:count(R,'skala',SK)}],{pc:SC});
  draw('c2','doughnut',['Sudah lulus RMK','Belum lulus RMK'],[{d:count(R,'rmk',['Ya','Tidak'])}],{pc:KC});
  const TJ=uniq('tuju');
  draw('c3','bar',TJ,SK.map((x,i)=>({l:'Skala '+x,d:TJ.map(t=>R.filter(r=>r.tuju==t&&r.skala==x).length)})),{s:1,h:1,sc:1});
  const KT=uniq('kat');
  draw('c4','doughnut',KT,[{d:count(R,'kat',KT)}]);
  draw('c5','bar',KT,SK.map(x=>({l:'Skala '+x,d:KT.map(k=>R.filter(r=>r.kat==k&&r.skala==x).length)})),{s:1,sc:1});
  const K=R.filter(d=>KED.includes(d.kat));
  draw('c6','bar',SK.map(x=>'Skala '+x),KED.map((k,i)=>({c:['#38bdf8','#f472b6'][i],l:k,d:SK.map(x=>K.filter(r=>r.kat==k&&r.skala==x).length)})));
  draw('c7','doughnut',['Sudah lulus RMK','Belum lulus RMK'],[{d:count(K,'rmk',['Ya','Tidak'])}],{pc:KC});
  const bySch={};R.forEach(d=>bySch[d.sk]=(bySch[d.sk]||0)+1);
  const all=Object.entries(bySch).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  $('sc').textContent='('+all.length+')';
  $('chips').innerHTML=all.length?all.map(([n,v])=>`<span class="chip" data-n="${n}" title="Klik untuk pilih ${n}">${n}<b>${v} blok</b></span>`).join(''):'<p class="em">Tiada sekolah sepadan. Cuba tukar atau set semula penapis.</p>';
  const top=Object.entries(bySch).sort((a,b)=>b[1]-a[1]).slice(0,10);
  $('top').innerHTML=top.map(t=>`<div class="tr" title="${t[0]}: ${t[1]} blok"><div class="tn"><span>${t[0]}</span><b>${t[1]}</b></div><div class="bar"><div style="width:${t[1]/top[0][1]*100}%"></div></div></div>`).join('');
  const dist={};Object.values(bySch).forEach(n=>dist[n]=(dist[n]||0)+1);
  const ks=Object.keys(dist).sort((a,b)=>a-b);
  draw('c9','bar',ks.map(k=>k+' blok'),[{l:'Sekolah',d:ks.map(k=>dist[k])}]);
  const yr=filtered(true).filter(d=>d.thn),selB=+($('fThn').value.split('-')[0])||0,bins=BINS;
  charts.c10&&charts.c10.destroy();
  const inBin=(y,f)=>yr.filter(d=>d.thn>=y&&d.thn<y+5&&f(d)).length,pr=c=>bins[c.dataIndex]==selB?6:0;
  const ln=(l,f,col)=>({label:l,data:bins.map(y=>inBin(y,f)),borderColor:col,backgroundColor:col,borderWidth:1.6,tension:.3,pointRadius:pr,pointBackgroundColor:c=>bins[c.dataIndex]==selB&&selB?'#fff':col,pointBorderColor:col,pointBorderWidth:2,pointHoverRadius:5});
  charts.c10=new Chart($('c10'),{type:'line',data:{labels:bins.map(y=>y+'-'+(y+4)),datasets:[ln('Semua blok',()=>1,'#3b82f6'),ln('Belum lulus RMK',d=>d.rmk=='Tidak','#1d4ed8')]},
   options:{interaction:{mode:'index',intersect:false},
    onClick:(e,el,ch)=>{const p=ch.getElementsAtEventForMode(e,'index',{intersect:false},true);if(!p.length)return;const v=bins[p[0].index]+'-'+(bins[p[0].index]+4);$('fThn').value=$('fThn').value==v?'':v;syncDD();render()},
    onHover:(e,el,ch)=>{e.native.target.style.cursor=ch.getElementsAtEventForMode(e,'index',{intersect:false},true).length?'pointer':'default'},
    plugins:{legend:{display:true},tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+c.raw+' blok',footer:()=>'Klik untuk tapis tempoh ini'}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,ticks:{precision:0},grid:{color:'#e8edf5'}}}}});
  $('cnt').textContent='('+R.length+')';
  $('tbl').innerHTML='<tr><th>Sekolah</th><th>Nama blok</th><th>Kategori</th><th>Skala</th><th>Tahun</th><th>RMK</th><th>Hala tuju</th></tr>'+
   R.map(d=>`<tr><td>${d.sk}</td><td>${d.blok}</td><td>${d.kat}</td><td>${d.skala}</td><td>${d.thn??'-'}</td><td><span class="tg ${d.rmk=='Ya'?'ya':'tdk'}">${d.rmk=='Ya'?'Lulus':'Belum'}</span></td><td>${d.tuju}</td></tr>`).join('');
}
document.querySelectorAll('.filters select').forEach(s=>s.onchange=render);
$('reset').onclick=()=>{SEL=null;$('q').value='';$('qx').hidden=true;$('sg').hidden=true;document.querySelectorAll('.filters select').forEach(s=>s.value='');syncDD();render()};
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(!t)return;
  document.querySelectorAll('nav button,.pane').forEach(x=>x.classList.remove('on'));
  e.target.classList.add('on');$(t).classList.add('on');render()};
const SCH=[...new Set(DATA.map(d=>d.sk))].sort(),NB=n=>DATA.filter(d=>d.sk==n).length;
function pick(n){SEL=n;$('q').value=n||'';$('qx').hidden=!n;$('sg').hidden=true;render()}
function suggest(){
  const v=$('q').value.trim().toUpperCase(),g=$('sg');$('qx').hidden=!$('q').value;
  if(!v){g.hidden=true;if(SEL)pick(null);return}
  const t=v.split(/\s+/),m=SCH.filter(n=>t.every(x=>n.includes(x))).sort((a,b)=>(b.startsWith(v)-a.startsWith(v))||a.localeCompare(b)).slice(0,8);
  g.innerHTML=m.length?m.map(n=>`<div data-n="${n}"><span>${n}</span><small>${NB(n)} blok</small></div>`).join(''):'<p>Tiada sekolah dijumpai. Cuba taip bahagian lain nama.</p>';
  g.hidden=false;sa=-1;
}
$('q').oninput=suggest;
let sa=-1;const sit=()=>[...$('sg').querySelectorAll('[data-n]')];
$('q').onkeydown=e=>{const it=sit(),n=it.length;
  if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();if($('sg').hidden)suggest();const m=sit().length;if(!m)return;const dn=e.key=='ArrowDown';sa=sa<0?(dn?0:m-1):(sa+(dn?1:-1)+m)%m;sit().forEach((x,i)=>x.classList.toggle('act',i==sa));sit()[sa].scrollIntoView({block:'nearest'})}
  else if(e.key=='Enter'){const f=it[sa>=0?sa:0];f&&pick(f.dataset.n)}
  else if(e.key=='Escape')$('sg').hidden=true};
$('sg').onclick=e=>{const d=e.target.closest('[data-n]');d&&pick(d.dataset.n)};
$('qx').onclick=()=>pick(null);
$('chips').onclick=e=>{const d=e.target.closest('[data-n]');d&&pick(d.dataset.n)};
document.onclick=e=>{if(!e.target.closest('.srch'))$('sg').hidden=true;if(!e.target.closest('.dd'))dds.forEach(x=>x.close())};
const dds=[],syncDD=()=>document.querySelectorAll('.filters select').forEach(s=>s.sync&&s.sync());
function enhance(sel){
  const w=document.createElement('div');w.className='dd';
  w.innerHTML='<button type="button" class="ddb" aria-haspopup="listbox" aria-expanded="false"></button><div class="ddl" role="listbox" hidden></div>';
  sel.before(w);sel.hidden=true;
  const b=w.firstChild,l=w.lastChild;let act=0;
  const label=()=>b.textContent=sel.selectedOptions[0].textContent,
   build=()=>{l.innerHTML=[...sel.options].map((o,i)=>`<div role="option" data-i="${i}" class="${o.selected?'sel':''}">${o.textContent}</div>`).join('')},
   mark=()=>{[...l.children].forEach((c,i)=>c.classList.toggle('act',i==act));l.children[act].scrollIntoView({block:'nearest'})},
   close=()=>{l.hidden=true;b.setAttribute('aria-expanded','false')},
   open=()=>{dds.forEach(x=>x.w!==w&&x.close());build();act=sel.selectedIndex;l.hidden=false;b.setAttribute('aria-expanded','true');mark()},
   choose=i=>{sel.selectedIndex=i;label();close();sel.dispatchEvent(new Event('change'));b.focus()};
  b.onclick=()=>l.hidden?open():close();
  b.onkeydown=e=>{const n=sel.options.length,k=e.key;
    if(k=='ArrowDown'||k=='ArrowUp'){e.preventDefault();if(l.hidden)open();else{act=(act+(k=='ArrowDown'?1:-1)+n)%n;mark()}}
    else if(k=='Home'&&!l.hidden){e.preventDefault();act=0;mark()}
    else if(k=='End'&&!l.hidden){e.preventDefault();act=n-1;mark()}
    else if(k=='Enter'||k==' '){e.preventDefault();l.hidden?open():choose(act)}
    else if(k=='Escape'&&!l.hidden){e.preventDefault();close()}
    else if(k=='Tab')close()};
  l.onmousedown=e=>e.preventDefault();
  l.onclick=e=>{const d=e.target.closest('[data-i]');d&&choose(+d.dataset.i)};
  sel.sync=label;label();dds.push({w,close});
}
document.querySelectorAll('.filters select').forEach(enhance);
render();
