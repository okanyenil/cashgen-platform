/* PARSER-START */
const trl=s=>String(s??'').toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/\s+/g,' ').trim();
const slug=s=>trl(s).replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'grup';
const txt=v=>v==null?'':String(v).trim();
const num=v=>{if(typeof v==='number'&&isFinite(v))return v;const s=txt(v).replace(/[€\s]|eur/gi,'');if(/^-?[\d.]+,\d+$/.test(s))return +s.replace(/\./g,'').replace(',','.');if(/^-?\d+(\.\d+)?$/.test(s))return +s;return null};
const mon=v=>{if(v==null||v==='')return'';let d=v instanceof Date?v:typeof v==='number'?new Date(Math.round((v-25569)*864e5)):null;return d&&!isNaN(d)?d.toISOString().slice(0,7):txt(v)};
function parseWorkbook(XLSX,wb,fileName){
  let rows=null,sheet='';
  for(const n of wb.SheetNames){const r=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null});if(r.some(x=>x.some(c=>/^(business area|iş alani|konu)$/.test(trl(c))))){rows=r;sheet=n;break}}
  if(!rows)throw new Error('“Business Area” başlıklı inisiyatif tablosu bulunamadı.');
  const find=re=>{for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].length;j++)if(re.test(trl(rows[i][j])))return[i,j];return null};
  const right=(p,k=1)=>{if(!p)return null;const r=rows[p[0]];for(let j=p[1]+1;j<r.length;j++)if(txt(r[j])!==''){return k===1?r[j]:[r[j],r[j+1]]}return null};
  const pP=find(/^proje\s*(grubu)?\s*(adi)?\s*:?$/),pL=find(/^(ekip|proje) lideri\s*:?$/),pM=find(/^ekip üyeleri\s*:?$/),pT=find(/^(hedef|hedeflenen) değer\s*:?$/),pC=find(/^(güncel|gerçekleşen) değer\s*:?$/);
  const name=txt(right(pP))||txt(fileName).replace(/\.xlsx?.*$/i,'');
  const lead=pL?{name:txt(rows[pL[0]][pL[1]+1]),dept:txt(rows[pL[0]][pL[1]+2])}:{name:'',dept:''};
  const members=[];
  if(pM){const c=pM[1]+1,stop=pT?pT[0]:rows.length;for(let i=pM[0];i<stop;i++){const r=rows[i]||[];if(i>pM[0]&&txt(r[pM[1]])!=='')break;const n=txt(r[c]);if(n)members.push({name:n.replace(/\s+/g,' '),dept:txt(r[c+1])})}}
  const cur=pT?txt(rows[pT[0]][pT[1]+2])||'eur':'eur';
  const no=(txt(fileName).match(/proje\s*(\d+)/i)||[])[1]||'';
  const gid=slug((no?'proje'+no+'-':'')+name);
  const h=find(/^(business area|iş alani|konu)$/)[0];
  const hdr=rows[h].map(trl),above=(rows[h-1]||[]).map(trl);
  const col=re=>{let j=hdr.findIndex(x=>re.test(x));if(j<0)j=above.findIndex(x=>re.test(x));return j};
  const C={area:col(/^(business area|iş alani|konu)/),owner:col(/responsible|sorumlu/),task:col(/^(task|görev|inisiyatif)/),steps:col(/implementation|uygulama adim/),disadv:col(/disadvantage|dezavantaj/),prob:col(/probability|olasilik/),comments:col(/(comments?|yorum)/),start:col(/başlangiç/),status:col(/güncel durum|status/),actual:col(/fiili/),type:col(/ebitda|nakit/),budget:col(/^(bütçe|budget|in budget)/)};
  const imp={};let actualYear='';hdr.forEach((x,j)=>{const y=(x.match(/(20\d\d)/)||[])[1];if(!y)return;if(/fiili|actual|gerçekleş/.test(x)){actualYear=actualYear||y;return}if(/impact|etki|tahmin|hedef|plan/.test(x))imp[y]=j});
  const items=[];
  for(let i=h+1;i<rows.length;i++){const r=rows[i]||[];if(r.some(c=>/^(toplam|total)$/i.test(txt(c))))break;
    const g=k=>C[k]>=0?txt(r[C[k]]):'';
    if(!g('area')&&!g('task')&&!g('owner'))continue;
    const no2=/^\d+$/.test(txt(r[0]))?txt(r[0]):String(items.length+1);
    const impact={},impactRaw={};for(const y in imp){impact[y]=num(r[imp[y]]);impactRaw[y]=txt(r[imp[y]])}
    items.push({id:gid+'_'+slug(no2),gid,no:no2,area:g('area'),owner:g('owner').replace(/\s*\n\s*/g,', '),task:g('task'),steps:g('steps'),disadv:g('disadv'),prob:g('prob'),comments:g('comments'),status:g('status'),impact,impactRaw,actual:C.actual>=0?num(r[C.actual]):null,actualRaw:g('actual'),excelType:g('type'),start:C.start>=0?mon(r[C.start]):'',excelBudget:g('budget'),order:items.length});
  }
  return{group:{id:gid,no,name,lead,members,target:num(right(pT)),current:num(right(pC)),currency:cur,years:Object.keys(imp),actualYear,sheet,fileName:txt(fileName),updatedAt:new Date().toISOString()},items};
}
/* PARSER-END */
if(typeof module!=='undefined')module.exports={parseWorkbook,slug};
