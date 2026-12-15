/* Conteos exactos por conjunto de fechas. Los identificadores se eliminan antes de exportar. */
(function(root){
const fields=['sectores_planificados','sectores_observados','hogares_planificados','hogares_observados','nucleos','personas'];
const modes=['Actualización','Recopilación'], cats=['Actualizado','Nuevo','Sin clasificar'];
const ratio=(a,b)=>b?a/b:null;
function compute(data,filter){
 const base=Date.parse(data.start+'T00:00:00Z'), day=s=>Math.round((Date.parse(s+'T00:00:00Z')-base)/86400000);
 const lo=day(filter.start),hi=day(filter.end);
 if(!Number.isFinite(lo)||!Number.isFinite(hi)||lo>hi)throw Error('Rango de fechas inválido');
 const available=new Set(data.groups.filter(g=>filter.territory!=='C13'||g.Territorio==='C13').map(g=>g.idprovincia));
 const chosen=(filter.provinces||[]).filter(p=>available.has(p));
 const groups=data.groups.filter(g=>(filter.territory!=='C13'||g.Territorio==='C13')&&(!chosen.length||chosen.includes(g.idprovincia)));
 const ids=new Set(groups.map(g=>g.g)), rows=new Map(),lookup=new Map(groups.map(g=>[g.g,g]));
 function get(g){if(!rows.has(g))rows.set(g,{...lookup.get(g),...Object.fromEntries(fields.map(k=>[k,0]))});return rows.get(g);}
 for(const r of data.plan)if(ids.has(r.g))Object.assign(get(r.g),{sectores_planificados:r.sectores_planificados,hogares_planificados:r.hogares_planificados});
 function selected(r){if(!ids.has(r.g))return false;r._days??=r.days.split(',').map(Number);return r._days.some(d=>d>=lo&&d<=hi);}
 for(const [table,key] of [['sectors','sectores_observados'],['homes','hogares_observados'],['nuclei','nucleos']])for(const r of data.tables[table])if(selected(r))get(r.g)[key]+=r.n;
 for(const r of data.tables.people)if(ids.has(r.g)&&r.day>=lo&&r.day<=hi)get(r.g).personas+=r.n;
 const parish=[...rows.values()].map(({g,...r})=>({...r,cobertura_sectores:ratio(r.sectores_observados,r.sectores_planificados),cobertura_hogares:ratio(r.hogares_observados,r.hogares_planificados)}));
 const sum=(rs)=>Object.fromEntries(fields.map(k=>[k,rs.reduce((a,r)=>a+r[k],0)]));
 const ind=sum(parish);ind.hogares_pendientes=Math.max(ind.hogares_planificados-ind.hogares_observados,0);
 ind.cobertura_sectores=ratio(ind.sectores_observados,ind.sectores_planificados);ind.cobertura_hogares=ratio(ind.hogares_observados,ind.hogares_planificados);ind.pct_pendientes=ratio(ind.hogares_pendientes,ind.hogares_planificados);
 const provinces=[...new Set(parish.map(r=>r.idprovincia))].sort().map(id=>{const r=sum(parish.filter(r=>r.idprovincia===id));return {idprovincia:id,...r,cobertura_sectores:ratio(r.sectores_observados,r.sectores_planificados),cobertura_hogares:ratio(r.hogares_observados,r.hogares_planificados),provincia:data.provinces.find(p=>p.idprovincia===id)?.provincia||null};});
 function counts(table,keys,combos){return combos.map(v=>{const match=r=>keys.every((k,i)=>r[k]===v[i]);return {...Object.fromEntries(keys.map((k,i)=>[k,v[i]])),hogares:data.tables[table].filter(r=>selected(r)&&match(r)).reduce((a,r)=>a+r.n,0)};});}
 const modeTotals=counts('modes',['modalidad'],modes.map(x=>[x])).map(r=>({...r,porcentaje:ratio(r.hogares,ind.hogares_observados)}));
 const catTotals=counts('categories',['categoria_hogar'],cats.map(x=>[x])).map(r=>({...r,porcentaje:ratio(r.hogares,ind.hogares_observados)}));
 const modeDeciles=counts('modeDeciles',['decil','modalidad'],Array.from({length:10},(_,i)=>modes.map(m=>[i+1,m])).flat());
 const catDeciles=counts('categoryDeciles',['decil','categoria_hogar'],Array.from({length:10},(_,i)=>cats.slice(0,2).map(c=>[i+1,c])).flat());
 const rawMatrix=counts('matrix',['modalidad','categoria_hogar'],modes.flatMap(m=>cats.map(c=>[m,c])));
 const matrix=modes.map(m=>{const n=c=>rawMatrix.find(r=>r.modalidad===m&&r.categoria_hogar===c).hogares;return {Modalidad:m,Actualizados:n(cats[0]),Nuevos:n(cats[1]),Sin_clasificar:n(cats[2]),Total:cats.reduce((a,c)=>a+n(c),0)};});
 matrix.push({Modalidad:'Total',...Object.fromEntries(['Actualizados','Nuevos','Sin_clasificar','Total'].map(k=>[k,matrix.reduce((a,r)=>a+r[k],0)]))});
 const dailyCounts=new Map();for(const r of data.tables.homes)if(selected(r)){const d=r._days.find(d=>d>=lo&&d<=hi);dailyCounts.set(d,(dailyCounts.get(d)||0)+r.n);}
 let accum=0;const daily=[];for(let d=lo;d<=hi;d++){const n=dailyCounts.get(d)||0;accum+=n;daily.push({fechaencuesta:new Date(base+d*86400000).toISOString().slice(0,10),hogares:n,hogares_acum:accum,meta:ind.hogares_planificados});}
 return {Indicadores:[ind],Cobertura_provincial:provinces,Cobertura_parroquial:parish,Avance_diario:daily,Operativos:modeDeciles,Total_operativos:modeTotals,Categorias_RS:catDeciles,Total_categorias_RS:catTotals,Matriz_hogares:matrix,Filtros:[{territorio:filter.territory,provincias:chosen.length?chosen.join(', '):'Todas',fecha_inicio:filter.start,fecha_fin:filter.end}]};
}
root.Barrido={compute,fields,modes,cats};
if(typeof module!=='undefined')module.exports=root.Barrido;
})(globalThis);
