(() => {
"use strict";
const $=id=>document.getElementById(id);
const input=$("fileInput"),statusEl=$("status"),welcome=$("welcome"),chatArea=$("chatArea");
const messagesEl=$("messages"),titleEl=$("chatTitle"),subEl=$("chatSub"),searchEl=$("search");
const resultInfo=$("resultInfo"),olderBtn=$("older"),progress=$("progress"),progressBar=$("progressBar"),deleteBtn=$("deleteSaved");
const DB_DIR="WhatsAppViewer", ZIP_NAME="conversation.zip", META_NAME="meta.json";
let zipFile=null,entries=[],byBase=new Map(),allMessages=[],visibleStart=0,contactName="",objectUrls=[],currentArchiveName="";
function sayStatus(s){statusEl.textContent=s}
function baseName(s){return(s.split("/").pop()||s).toLowerCase()}
function mime(name){const ext=(name.split(".").pop()||"").toLowerCase();return({jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif",mp4:"video/mp4",mov:"video/quicktime",opus:'audio/ogg; codecs="opus"',ogg:"audio/ogg",mp3:"audio/mpeg",m4a:"audio/mp4",aac:"audio/aac",wav:"audio/wav",amr:"audio/amr"})[ext]||"application/octet-stream"}
function makeEl(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function setProgress(n){progress.classList.remove("hidden");progressBar.style.width=Math.max(0,Math.min(100,n))+"%"}
function hideProgress(){progress.classList.add("hidden");progressBar.style.width="0%"}
function u64(dv,p){return Number(dv.getBigUint64(p,true))}
async function readZipDirectory(file){
 const tailStart=Math.max(0,file.size-1024*1024),tail=await file.slice(tailStart).arrayBuffer(),tv=new DataView(tail);
 let e=-1;for(let i=tv.byteLength-22;i>=Math.max(0,tv.byteLength-65557);i--){if(tv.getUint32(i,true)===0x06054b50){e=i;break}}
 if(e<0)throw Error("لم أستطع قراءة فهرس ZIP. تأكدي أن التصدير اكتمل.");
 let count=tv.getUint16(e+10,true),cdSize=tv.getUint32(e+12,true),cdOffset=tv.getUint32(e+16,true);
 const absEocd=tailStart+e;
 if(absEocd>=20){
  const locBuf=await file.slice(absEocd-20,absEocd).arrayBuffer(),lv=new DataView(locBuf);
  if(lv.getUint32(0,true)===0x07064b50){
   const zoff=u64(lv,8),zbuf=await file.slice(zoff,zoff+56).arrayBuffer(),zv=new DataView(zbuf);
   if(zv.getUint32(0,true)!==0x06064b50)throw Error("ملف ZIP64 غير مكتمل.");
   count=u64(zv,32);cdSize=u64(zv,40);cdOffset=u64(zv,48);
  }
 }
 if(!Number.isSafeInteger(cdOffset)||!Number.isSafeInteger(cdSize)||cdSize>128*1024*1024)throw Error("فهرس ZIP أكبر من الحد المدعوم في المتصفح.");
 const cdBuf=await file.slice(cdOffset,cdOffset+cdSize).arrayBuffer(),dv=new DataView(cdBuf),dec=new TextDecoder("utf-8");
 const list=[];let p=0;
 for(let i=0;i<count&&p+46<=dv.byteLength;i++){
  if(dv.getUint32(p,true)!==0x02014b50)break;
  const flags=dv.getUint16(p+8,true),method=dv.getUint16(p+10,true);
  let comp=BigInt(dv.getUint32(p+20,true)),uncomp=BigInt(dv.getUint32(p+24,true)),off=BigInt(dv.getUint32(p+42,true));
  const nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);
  const name=dec.decode(new Uint8Array(cdBuf,p+46,nl)),extraStart=p+46+nl,extraEnd=extraStart+el;
  if(comp===0xffffffffn||uncomp===0xffffffffn||off===0xffffffffn){
   let q=extraStart;
   while(q+4<=extraEnd){const id=dv.getUint16(q,true),len=dv.getUint16(q+2,true);q+=4;if(q+len>extraEnd)break;
    if(id===1){let r=q;if(uncomp===0xffffffffn&&r+8<=q+len){uncomp=dv.getBigUint64(r,true);r+=8}
     if(comp===0xffffffffn&&r+8<=q+len){comp=dv.getBigUint64(r,true);r+=8}
     if(off===0xffffffffn&&r+8<=q+len){off=dv.getBigUint64(r,true);r+=8}break}
    q+=len;
   }
  }
  const compSize=Number(comp),uncompSize=Number(uncomp),localOffset=Number(off);
  if(Number.isSafeInteger(compSize)&&Number.isSafeInteger(uncompSize)&&Number.isSafeInteger(localOffset)&&!name.endsWith("/"))list.push({name,flags,method,compSize,uncompSize,localOffset});
  p+=46+nl+el+cl;
 }
 return list;
}
async function extractEntry(file,entry){
 if(entry.flags&1)throw Error("يوجد ملف مشفّر داخل ZIP ولا يمكن فتحه.");
 const head=await file.slice(entry.localOffset,entry.localOffset+30).arrayBuffer(),hv=new DataView(head);
 if(hv.getUint32(0,true)!==0x04034b50)throw Error("تعذّر قراءة الملف: "+entry.name);
 const start=entry.localOffset+30+hv.getUint16(26,true)+hv.getUint16(28,true);
 const compressed=file.slice(start,start+entry.compSize);
 if(entry.method===0)return compressed;
 if(entry.method===8){
  if(typeof DecompressionStream==="undefined")throw Error("هذا المتصفح لا يدعم فك ضغط ملفات ZIP. حدّثي iOS/Safari.");
  try{return await new Response(compressed.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob()}
  catch(e){throw Error("تعذّر فك ضغط "+entry.name+". جرّبي Safari محدّثاً.")}
 }
 throw Error("طريقة ضغط غير مدعومة داخل ZIP: "+entry.name);
}
async function getAppDir(){if(!navigator.storage||!navigator.storage.getDirectory)throw Error("التخزين المحلي الدائم غير مدعوم في هذا المتصفح. افتحي التطبيق من Safari محدّث.");return await navigator.storage.getDirectory()}
async function saveArchive(file){
 const dir=await getAppDir();
 if(navigator.storage.persist)await navigator.storage.persist();
 if(navigator.storage.estimate){
  const est=await navigator.storage.estimate(),free=(est.quota||0)-(est.usage||0);
  if(est.quota&&file.size>free*0.92)throw Error("مساحة التخزين المتاحة قد لا تكفي لحفظ هذا الملف ("+(file.size/1024/1024).toFixed(0)+" MB). احذفي ملفات غير ضرورية أو جرّبي على جهاز بمساحة أكبر.");
 }
 sayStatus("جاري حفظ ملف المحادثة داخل التطبيق… لا تغلقي الصفحة.");
 const handle=await dir.getFileHandle(ZIP_NAME,{create:true}),w=await handle.createWritable();
 const reader=file.stream().getReader();let written=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;await w.write(value);written+=value.byteLength;setProgress(written/file.size*100);sayStatus("جاري حفظ الملف… "+Math.round(written/file.size*100)+"%")};await w.close()}
 catch(e){try{await w.abort()}catch(_){};throw e}
 const meta=await dir.getFileHandle(META_NAME,{create:true}),mw=await meta.createWritable();await mw.write(JSON.stringify({name:file.name,updated:Date.now()}));await mw.close();
 return await handle.getFile();
}
async function loadSaved(){
 try{
  const dir=await getAppDir(),h=await dir.getFileHandle(ZIP_NAME),f=await h.getFile();
  if(!f.size)return false;
  let originalName="WhatsApp Chat.zip";
  try{const mh=await dir.getFileHandle(META_NAME),mf=await mh.getFile(),meta=JSON.parse(await mf.text());if(meta.name)originalName=meta.name}catch(_){}
  currentArchiveName=originalName;
  await processZip(f,originalName,true);
  return true;
 }catch(e){return false}
}
function parseDate(date,time){
 const m=date.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);if(!m)return null;
 let day=+m[1],month=+m[2],y=+m[3];if(y<100)y+=y<50?2000:1900;
 if(day<=12&&month>12){const t=day;day=month;month=t}
 const tm=time.trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AP]M)?$/i);
 let hh=0,mm=0,ss=0;if(tm){hh=+tm[1];mm=+tm[2];ss=+(tm[3]||0);const ap=(tm[4]||"").toUpperCase();if(ap==="PM"&&hh<12)hh+=12;if(ap==="AM"&&hh===12)hh=0}
 const d=new Date(y,month-1,day,hh,mm,ss);return{date:d,dayKey:y+"-"+String(month).padStart(2,"0")+"-"+String(day).padStart(2,"0"),time}
}
function parseChat(text){
 const lines=text.replace(/^\uFEFF/,"").replace(/\r/g,"").split("\n"),out=[];let cur=null;
 const regs=[/^\[?(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M)?)\]?\s+-\s+(.*)$/i,/^\[(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?\s*(?:[AP]M)?)\]\s+(.*)$/i];
 for(const line of lines){let m=null;for(const r of regs){m=line.match(r);if(m)break}
  if(m){if(cur)out.push(cur);const payload=m[3]||"",colon=payload.indexOf(":");let sender="WhatsApp",body=payload;if(colon>0&&colon<120){sender=payload.slice(0,colon).trim();body=payload.slice(colon+1).trimStart()}cur={sender,body,date:parseDate(m[1],m[2])?.date||null,dayKey:parseDate(m[1],m[2])?.dayKey||m[1],time:m[2]}}
  else if(cur)cur.body+=(cur.body?"\n":"")+line;
 }if(cur)out.push(cur);return out
}
function attachmentName(body){
 const re=/([^\s<>:"|?*]+\.(?:opus|ogg|mp3|m4a|aac|wav|amr|jpg|jpeg|png|webp|gif|mp4|mov|pdf|vcf|docx?|xlsx?|zip))/ig;
 let m,last=null;while((m=re.exec(body))!==null)last=m[1];return last?last.replace(/[),.;]+$/,""):null
}
function findEntry(name){const a=byBase.get(name.split("/").pop().toLowerCase());return a?.[0]||null}
function objectUrl(blob){const u=URL.createObjectURL(blob);objectUrls.push(u);return u}
function isMine(sender){return contactName?sender.toLowerCase()!==contactName.toLowerCase():false}
function renderAttachment(parent,msg){
 const name=attachmentName(msg.body);if(!name)return;const entry=findEntry(name),ext=name.split(".").pop().toLowerCase(),wrap=makeEl("div","attachment");parent.appendChild(wrap);
 if(!entry){wrap.appendChild(makeEl("div","missing","المرفق غير موجود داخل ملف التصدير: "+name));return}
 if(["jpg","jpeg","png","webp","gif"].includes(ext)){
  const img=document.createElement("img");img.alt="صورة مرفقة";img.loading="lazy";wrap.appendChild(img);
  const b=makeEl("button","secondary","عرض الصورة");b.style.marginTop="6px";wrap.appendChild(b);
  b.addEventListener("click",async()=>{b.disabled=true;b.textContent="جاري التحميل…";try{img.src=objectUrl(await extractEntry(zipFile,entry));b.remove()}catch(e){b.disabled=false;b.textContent="إعادة المحاولة";alert(e.message)}},{once:false});
 }else if(["opus","ogg","mp3","m4a","aac","wav","amr"].includes(ext)){
  const card=makeEl("div","filecard");card.appendChild(makeEl("div","fileicon","🎙️"));card.appendChild(makeEl("div","filename",name));const b=makeEl("button","","تشغيل");card.appendChild(b);wrap.appendChild(card);
  const audio=document.createElement("audio");audio.controls=true;audio.preload="none";audio.className="audio-wrap hidden";wrap.appendChild(audio);
  b.addEventListener("click",async()=>{b.disabled=true;b.textContent="…";try{const blob=await extractEntry(zipFile,entry);audio.src=objectUrl(blob);audio.classList.remove("hidden");await audio.play();b.classList.add("hidden")}catch(e){b.disabled=false;b.textContent="تعذّر التشغيل";alert(e.message)}},{once:true});
  wrap.appendChild(makeEl("div","note","قد يختلف دعم تشغيل OPUS حسب إصدار iOS. إذا لم يعمل، يمكن حفظ الملف الصوتي وفتحه بتطبيق يدعم OPUS."));
 }else if(["mp4","mov"].includes(ext)){
  const b=makeEl("button","secondary","عرض الفيديو");wrap.appendChild(b);const v=document.createElement("video");v.controls=true;v.playsInline=true;v.className="hidden";wrap.appendChild(v);
  b.addEventListener("click",async()=>{try{v.src=objectUrl(await extractEntry(zipFile,entry));v.classList.remove("hidden");b.remove()}catch(e){alert(e.message)}},{once:true});
 }else{
  const card=makeEl("div","filecard");card.appendChild(makeEl("div","fileicon","📎"));card.appendChild(makeEl("div","filename",name));const b=makeEl("button","","حفظ");card.appendChild(b);wrap.appendChild(card);
  b.addEventListener("click",async()=>{try{const a=document.createElement("a");a.href=objectUrl(await extractEntry(zipFile,entry));a.download=name;a.click()}catch(e){alert(e.message)}},{once:true})
 }
}
function renderMessages(){
 messagesEl.innerHTML="";const q=searchEl.value.trim().toLowerCase();let list=allMessages.map((m,i)=>({...m,index:i})).filter(m=>!q||(m.body+" "+m.sender).toLowerCase().includes(q));
 resultInfo.textContent=q?`نتائج البحث: ${list.length} من ${allMessages.length} رسالة`:`عدد الرسائل: ${allMessages.length} رسالة`;
 const start=q?Math.max(0,list.length-500):visibleStart;if(!q&&start>0)olderBtn.classList.remove("hidden");else olderBtn.classList.add("hidden");
 let day="";for(const m of list.slice(start)){if(m.dayKey!==day){messagesEl.appendChild(makeEl("div","day",m.dayKey));day=m.dayKey}
  const mine=isMine(m.sender),row=makeEl("div","msgrow "+(mine?"me":"them")),bubble=makeEl("div","bubble");
  if(!mine&&new Set(allMessages.map(x=>x.sender)).size>2)bubble.appendChild(makeEl("div","sender",m.sender));
  const att=attachmentName(m.body);let body=m.body;if(att)body=body.replace(att,"").replace(/\(file attached\)/ig,"").trim();
  if(body)bubble.appendChild(makeEl("div","body",body));renderAttachment(bubble,m);
  const meta=makeEl("div","meta",m.time||"");if(mine)meta.appendChild(makeEl("span","ticks","✓✓"));bubble.appendChild(meta);row.appendChild(bubble);messagesEl.appendChild(row)
 }
 if(!list.length)messagesEl.appendChild(makeEl("div","empty","ما لقيت رسائل مطابقة."))
}
async function processZip(file,fileName,restoring=false){
 sayStatus("جاري قراءة فهرس المحادثة…");zipFile=file;currentArchiveName=fileName;entries=await readZipDirectory(file);byBase.clear();
 for(const e of entries){const k=baseName(e.name);if(!byBase.has(k))byBase.set(k,[]);byBase.get(k).push(e)}
 const txts=entries.filter(e=>e.name.toLowerCase().endsWith(".txt"));if(!txts.length)throw Error("لم أجد ملف TXT للمحادثة داخل ZIP.");
 const chosen=txts.find(e=>/chat|محادثة/i.test(baseName(e.name)))||txts[0];sayStatus("جاري تجهيز الرسائل…");const blob=await extractEntry(file,chosen);const text=await blob.text();allMessages=parseChat(text);
 if(!allMessages.length)throw Error("لم أستطع التعرّف على تنسيق ملف المحادثة TXT.");
 contactName=fileName.replace(/\.zip$/i,"").replace(/^WhatsApp Chat with /i,"").replace(/^محادثة واتساب مع /i,"");
 if(contactName===fileName||!fileName.toLowerCase().endsWith(".zip"))contactName="";
 titleEl.textContent=contactName||"محادثة واتساب";subEl.textContent="محفوظة على هذا الجهاز • "+(restoring?"جاهزة دون إنترنت":"تم استيرادها");
 visibleStart=Math.max(0,allMessages.length-450);welcome.classList.add("hidden");chatArea.classList.remove("hidden");deleteBtn.classList.remove("hidden");hideProgress();sayStatus("");renderMessages();
}
async function importFile(file){
 try{
  if(file.name.toLowerCase().endsWith(".txt")){
   const text=await file.text();allMessages=parseChat(text);if(!allMessages.length)throw Error("لم أستطع قراءة تنسيق TXT.");
   contactName="";zipFile=null;entries=[];byBase.clear();titleEl.textContent="محادثة واتساب";subEl.textContent="ملف نصي — لا يحتوي على الوسائط";visibleStart=Math.max(0,allMessages.length-450);welcome.classList.add("hidden");chatArea.classList.remove("hidden");renderMessages();sayStatus("");return
  }
  if(!file.name.toLowerCase().endsWith(".zip"))throw Error("اختاري ملف ZIP أو TXT.");
  const saved=await saveArchive(file);await processZip(saved,file.name,false);
 }catch(e){hideProgress();sayStatus(e.message||"حدث خطأ أثناء استيراد الملف.");}
}
input.addEventListener("change",e=>{const f=e.target.files?.[0];if(f)importFile(f);input.value=""});
$("changeFile").addEventListener("click",()=>{chatArea.classList.add("hidden");welcome.classList.remove("hidden");sayStatus("اختاري ملف ZIP آخر.");});
searchEl.addEventListener("input",renderMessages);
olderBtn.addEventListener("click",()=>{visibleStart=Math.max(0,visibleStart-450);renderMessages()});
deleteBtn.addEventListener("click",async()=>{if(!confirm("هل تريدين حذف المحادثة المحفوظة من هذا التطبيق؟"))return;try{const d=await getAppDir();await d.removeEntry(ZIP_NAME);try{await d.removeEntry(META_NAME)}catch(_){};allMessages=[];zipFile=null;chatArea.classList.add("hidden");welcome.classList.remove("hidden");deleteBtn.classList.add("hidden");sayStatus("تم حذف النسخة المحفوظة من التطبيق. احتفظي بنسخة ZIP في الملفات إذا أردتِ.");}catch(e){alert("تعذّر حذف الملف: "+e.message)}});
(async()=>{if("serviceWorker"in navigator){try{await navigator.serviceWorker.register("./sw.js")}catch(e){}}
 try{const ok=await loadSaved();if(ok){sayStatus("");return}}catch(e){}
 try{const d=await getAppDir(),h=await d.getFileHandle(ZIP_NAME);if(h)deleteBtn.classList.remove("hidden")}catch(e){}
})();
})();