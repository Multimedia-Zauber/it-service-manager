(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ServiceCore=api;})(globalThis,function(){
'use strict';
const fail=e=>{throw Error(e);},clone=x=>JSON.parse(JSON.stringify(x)),id=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const status=['new','diagnosis','waiting','working','ready','closed','cancelled'],priority=['normal','high','urgent'];
const blank=()=>({version:1,nextNumber:1,customers:[],devices:[],orders:[]});
function text(v,max=200,required=false){if(typeof v!=='string'||v.length>max||(required&&!v.trim()))fail('invalidText');return v.trim();}
function integer(v,min=0,max=100000000){if(typeof v==='string'){if(!/^\d+$/.test(v.trim()))fail('invalidNumber');v=Number(v);}if(!Number.isSafeInteger(v)||v<min||v>max)fail('invalidNumber');return v;}
function ident(v){if(typeof v!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(v))fail('invalidData');return v;}
function date(v,required=false){if(v===''&&!required)return '';if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))fail('invalidDate');const parsed=new Date(v+'T00:00:00Z');if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==v)fail('invalidDate');return v;}
function enumValue(v,items){if(!items.includes(v))fail('invalidData');return v;}
function find(list,key){const x=list.find(x=>x.id===key);if(!x)fail('notFound');return x;}
function customerData(x,key=id()){return {id:ident(key),name:text(x.name,200,true),company:text(x.company||'',200),email:text(x.email||'',250),phone:text(x.phone||'',100),address:text(x.address||'',500),notes:text(x.notes||'',2000)};}
function deviceData(s,x,key=id()){const customerId=ident(x.customerId);find(s.customers,customerId);return {id:ident(key),customerId,type:text(x.type,100,true),brand:text(x.brand||'',120),model:text(x.model||'',160),serial:text(x.serial||'',160),accessories:text(x.accessories||'',500),notes:text(x.notes||'',2000)};}
function workData(x,key=id()){return {id:ident(key),date:date(x.date,true),description:text(x.description,2000,true),minutes:integer(x.minutes,0,1440)};}
function materialData(x,key=id()){return {id:ident(key),description:text(x.description,200,true),quantity:integer(x.quantity,1,1000),unitCents:integer(x.unitCents,0,100000000)};}
function unique(list){if(new Set(list.map(x=>x.id)).size!==list.length)fail('invalidData');}
function orderData(s,x,key=id(),number){
 const customerId=ident(x.customerId),deviceId=ident(x.deviceId);find(s.customers,customerId);if(find(s.devices,deviceId).customerId!==customerId)fail('wrongCustomer');
 const received=date(x.received,true),due=date(x.due||'');if(due&&due<received)fail('invalidDate');
 if(!Array.isArray(x.work)||!Array.isArray(x.materials)||x.work.length>500||x.materials.length>500)fail('limit');
 const work=x.work.map(w=>workData(w,ident(w.id))),materials=x.materials.map(m=>materialData(m,ident(m.id)));unique(work);unique(materials);
 return {id:ident(key),number:integer(number??x.number,1,1000000000),customerId,deviceId,received,due,status:enumValue(x.status,status),priority:enumValue(x.priority,priority),issue:text(x.issue,4000,true),diagnosis:text(x.diagnosis||'',4000),outcome:text(x.outcome||'',4000),rateCents:integer(x.rateCents??0,0,10000000),work,materials};
}
function insert(list,item,old){if(old)list[list.indexOf(old)]=item;else{if(list.length>=5000)fail('limit');list.push(item);}return item;}
function putCustomer(s,x,key){const old=key?find(s.customers,key):null;return insert(s.customers,customerData(x,key),old);}
function putDevice(s,x,key){const old=key?find(s.devices,key):null;const d=deviceData(s,x,key);if(old&&old.customerId!==d.customerId&&s.orders.some(o=>o.deviceId===key))fail('deviceUsed');return insert(s.devices,d,old);}
function putOrder(s,x,key){const old=key?find(s.orders,key):null;const n=old?old.number:integer(s.nextNumber,1,1000000000);const o=orderData(s,{...x,work:old?.work||[],materials:old?.materials||[]},key,n);insert(s.orders,o,old);if(!old)s.nextNumber=n+1;return o;}
function removeCustomer(s,key){find(s.customers,key);if(s.devices.some(d=>d.customerId===key)||s.orders.some(o=>o.customerId===key))fail('customerUsed');s.customers=s.customers.filter(x=>x.id!==key);}
function removeDevice(s,key){find(s.devices,key);if(s.orders.some(o=>o.deviceId===key))fail('deviceUsed');s.devices=s.devices.filter(x=>x.id!==key);}
function removeOrder(s,key){find(s.orders,key);s.orders=s.orders.filter(x=>x.id!==key);}
function putWork(s,orderId,x,key){const o=find(s.orders,orderId),old=key?find(o.work,key):null;if(!old&&o.work.length>=500)fail('limit');return insert(o.work,workData(x,key),old);}
function removeWork(s,orderId,key){const o=find(s.orders,orderId);find(o.work,key);o.work=o.work.filter(x=>x.id!==key);}
function putMaterial(s,orderId,x,key){const o=find(s.orders,orderId),old=key?find(o.materials,key):null;if(!old&&o.materials.length>=500)fail('limit');return insert(o.materials,materialData(x,key),old);}
function removeMaterial(s,orderId,key){const o=find(s.orders,orderId);find(o.materials,key);o.materials=o.materials.filter(x=>x.id!==key);}
function cost(o){const minutes=o.work.reduce((n,w)=>n+w.minutes,0),laborCents=Math.round(minutes*o.rateCents/60),materialCents=o.materials.reduce((n,m)=>n+m.quantity*m.unitCents,0);return {minutes,laborCents,materialCents,totalCents:laborCents+materialCents};}
function cents(value){const s=String(value).trim().replace(',','.');if(!/^\d{1,8}(?:\.\d{1,2})?$/.test(s))fail('invalidNumber');const [w,f='']=s.split('.');return integer(Number(w)*100+Number(f.padEnd(2,'0')),0,100000000);}
function money(v){return (v/100).toFixed(2);}
function number(o){return 'IT-'+String(o.number).padStart(6,'0');}
function validate(raw){
 if(!raw||raw.version!==1||!['customers','devices','orders'].every(k=>Array.isArray(raw[k])&&raw[k].length<=5000))fail('invalidData');
 const s=blank();s.customers=raw.customers.map(x=>customerData(x,ident(x.id)));unique(s.customers);
 s.devices=raw.devices.map(x=>deviceData(s,x,ident(x.id)));unique(s.devices);
 s.orders=raw.orders.map(x=>orderData(s,x,ident(x.id),x.number));unique(s.orders);if(new Set(s.orders.map(x=>x.number)).size!==s.orders.length)fail('invalidData');
 s.nextNumber=integer(raw.nextNumber,1,1000000001);if(s.orders.some(o=>o.number>=s.nextNumber))fail('invalidData');
 return s;
}
return {status,priority,blank,clone,validate,putCustomer,putDevice,putOrder,putWork,putMaterial,removeCustomer,removeDevice,removeOrder,removeWork,removeMaterial,cost,cents,money,number,date};
});
