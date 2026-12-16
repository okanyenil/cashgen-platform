// Kullanım: node ingest.js <excel.xlsx> <orijinal dosya adı> <çıktı klasörü> [ai.json]
// ai.json: {"<no>":{"type":"both|ebitda|cash|unknown","budget":"in|out|unknown","why":"..."}}
const XLSX=require('xlsx'),fs=require('fs'),path=require('path');const {parseWorkbook}=require('./parse.js');
const [,,file,name,out,aiFile]=process.argv;
const r=parseWorkbook(XLSX,XLSX.readFile(file),name||path.basename(file));
const ai=aiFile?JSON.parse(fs.readFileSync(aiFile,'utf8')):{};const at=new Date().toISOString();
r.items.forEach(i=>{if(ai[i.no])i.ai={...ai[i.no],at}});
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'group.json'),JSON.stringify(r.group));
r.items.forEach(i=>fs.writeFileSync(path.join(out,'item_'+i.id+'.json'),JSON.stringify(i)));
console.log(JSON.stringify({group:r.group.id,items:r.items.map(i=>({id:i.id,no:i.no,area:i.area,task:i.task,excelType:i.excelType}))},null,1));
