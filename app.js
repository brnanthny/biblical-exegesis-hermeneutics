(() => {
"use strict";
const KJV_URL = "https://offlinebible.org/data/kjv.72bec70fcd.json";
const DB_NAME = "bible-exegesis-assistant-v221";
const DB_VERSION = 1;
const BOOKS = [
["GEN","Genesis",50],["EXO","Exodus",40],["LEV","Leviticus",27],["NUM","Numbers",36],["DEU","Deuteronomy",34],
["JOS","Joshua",24],["JDG","Judges",21],["RUT","Ruth",4],["1SA","1 Samuel",31],["2SA","2 Samuel",24],
["1KI","1 Kings",22],["2KI","2 Kings",25],["1CH","1 Chronicles",29],["2CH","2 Chronicles",36],["EZR","Ezra",10],
["NEH","Nehemiah",13],["EST","Esther",10],["JOB","Job",42],["PSA","Psalms",150],["PRO","Proverbs",31],
["ECC","Ecclesiastes",12],["SOL","Song of Solomon",8],["ISA","Isaiah",66],["JER","Jeremiah",52],["LAM","Lamentations",5],
["EZE","Ezekiel",48],["DAN","Daniel",12],["HOS","Hosea",14],["JOE","Joel",3],["AMO","Amos",9],
["OBA","Obadiah",1],["JON","Jonah",4],["MIC","Micah",7],["NAH","Nahum",3],["HAB","Habakkuk",3],
["ZEP","Zephaniah",3],["HAG","Haggai",2],["ZEC","Zechariah",14],["MAL","Malachi",4],["MAT","Matthew",28],
["MAR","Mark",16],["LUK","Luke",24],["JOH","John",21],["ACT","Acts",28],["ROM","Romans",16],
["1CO","1 Corinthians",16],["2CO","2 Corinthians",13],["GAL","Galatians",6],["EPH","Ephesians",6],["PHI","Philippians",4],
["COL","Colossians",4],["1TH","1 Thessalonians",5],["2TH","2 Thessalonians",3],["1TI","1 Timothy",6],["2TI","2 Timothy",4],
["TIT","Titus",3],["PHM","Philemon",1],["HEB","Hebrews",13],["JAM","James",5],["1PE","1 Peter",5],
["2PE","2 Peter",3],["1JO","1 John",5],["2JO","2 John",1],["3JO","3 John",1],["JUD","Jude",1],["REV","Revelation",22]
];
const QUESTIONS = [
"Who is speaking or writing, and who is being addressed?",
"What is happening or being taught in the passage? Summarize the main idea.",
"When does the event or teaching occur? Identify historical and redemptive-historical timing.",
"Where does the event occur, or where is the audience situated?",
"Why is this passage given? What purpose or problem does the context reveal?",
"How is the message communicated? Examine literary form, structure, and rhetorical features.",
"What words, phrases, commands, promises, contrasts, or repetitions are emphasized?",
"What do the grammar and syntax reveal about relationships between words and clauses?",
"What does the immediate context (before and after) contribute to the meaning?",
"What historical and cultural background is necessary—and what remains uncertain?",
"How does this passage relate to the book's theme and the rest of Scripture?",
"What doctrines are explicitly taught or reasonably inferred? What interpretations must be rejected by context?",
"What is the author's intended point, and what faithful application follows for believers and the church today?"
];
const $ = id => document.getElementById(id);
let db = null, bible = null, adbBible = null, deferredInstall = null;
let garnerHowesData = null, garnerHowesPromise = null, builtInCommentaryPromptText = "";
let occurrenceIndex = null;
let orderedGreek = null, orderedHebrew = null;
function status(message){ $("status").textContent = message; }
function openDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,DB_VERSION);
  req.onupgradeneeded=()=>{const d=req.result;if(!d.objectStoreNames.contains("data"))d.createObjectStore("data");if(!d.objectStoreNames.contains("studies"))d.createObjectStore("studies",{keyPath:"id"});};
  req.onsuccess=()=>{db=req.result;resolve(db);};req.onerror=()=>reject(req.error);
 });
}
function storeGet(store,key){return new Promise((resolve,reject)=>{const r=db.transaction(store,"readonly").objectStore(store).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
function storePut(store,value,key){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");const r=key===undefined?tx.objectStore(store).put(value):tx.objectStore(store).put(value,key);tx.oncomplete=()=>resolve(r.result);tx.onerror=()=>reject(tx.error);});}
function storeAll(store){return new Promise((resolve,reject)=>{const r=db.transaction(store,"readonly").objectStore(store).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function validBible(data){
 if(!data||typeof data!=="object")return false;
 const required=["GEN","EXO","MAT","JOH","REV"];
 for(const c of required){if(!Array.isArray(data[c])||!Array.isArray(data[c][0]))return false;}
 return data.GEN.length===50 && data.REV.length===22 && typeof data.JOH[2][15]==="string";
}
async function loadBibleFromDB(){
 const cached=await storeGet("data","kjv");
 if(cached&&validBible(cached)){bible=cached;return true;}
 return false;
}
async function downloadBible(){
 status("Downloading KJV library… please keep this page open.");
 $("downloadBible").disabled=true;
 try{
  const response=await fetch(KJV_URL,{cache:"no-store"});
  if(!response.ok)throw new Error("Download server returned HTTP "+response.status);
  const data=await response.json();
  if(!validBible(data))throw new Error("The downloaded file did not match the expected KJV data structure.");
  await storePut("data",data,"kjv");bible=data;afterBibleReady();
  status("KJV downloaded and saved on this device. Offline reading is ready.");
 }catch(e){
  status("KJV download failed: "+e.message+". You can retry or import the KJV JSON file manually.");
  $("bibleInfo").textContent="Download failed. Manual fallback: download kjv.json from https://offlinebible.org/download/ on this device, then tap Import KJV JSON. The imported library is stored locally.";
 }finally{$("downloadBible").disabled=false;}
}
function afterBibleReady(){
 $("bibleInfo").textContent="KJV library is available on this device. It is stored locally in this browser and remains available offline unless browser site data is cleared.";
 $("bookSelect").innerHTML=BOOKS.map(b=>`<option value="${b[0]}">${b[1]}</option>`).join("");
 $("loadChapter").click();
}
function chapterVerses(code,chapter){const book=bible&&bible[code];return book&&book[chapter-1]||null;}
function adbChapterVerses(code,chapter){return adbBible&&adbBible[code]&&adbBible[code][chapter-1]||null;}
function normalizeADB(raw){
 if(!raw||typeof raw!=="object")throw new Error("The downloaded file is not a Bible JSON object.");
 if(raw.GEN&&Array.isArray(raw.GEN))return raw;
 const source=Array.isArray(raw.books)?raw.books:(Array.isArray(raw.data)?raw.data:null);
 if(!source||source.length!==66)throw new Error("Expected a 66-book Ang Dating Biblia dataset.");
 const orderedBooks=source.slice().sort((a,b)=>Number(a.nr||0)-Number(b.nr||0));const out={};
 BOOKS.forEach((meta,bi)=>{
  const b=orderedBooks[bi];const chapters=(Array.isArray(b.chapters)?b.chapters:[]).slice().sort((a,c)=>Number(a.chapter||0)-Number(c.chapter||0));
  out[meta[0]]=chapters.map(ch=>{
   const vs=(Array.isArray(ch.verses)?ch.verses:[]).slice().sort((a,c)=>Number(a.verse||0)-Number(c.verse||0));
   return vs.map(v=>typeof v==="string"?v:String(v.text??v.verseText??""));
  });
 });
 if(out.GEN.length!==50||out.JOH.length!==21||out.REV.length!==22||!out.JOH[2]||!out.JOH[2][15])throw new Error("ADB data did not pass book/chapter validation.");
 return out;
}
function validADB(data){try{const d=normalizeADB(data);return !!(d.GEN&&d.GEN.length===50&&d.REV&&d.REV.length===22);}catch(_){return false;}}
async function loadADBFromDB(){const saved=await storeGet("data","adb1905");if(saved&&validADB(saved)){adbBible=normalizeADB(saved);$("adbInfo").textContent="Ang Dating Biblia 1905 is installed on this device and available offline.";return true;}return false;}
async function downloadADB(){
 const btn=$("downloadADB");btn.disabled=true;status("Downloading Ang Dating Biblia (1905). Keep this page open while the Tagalog text is saved locally.");
 try{
  const response=await fetch("https://api.getbible.net/v2/tagalog.json",{cache:"no-store"});
  if(!response.ok)throw new Error("ADB source returned HTTP "+response.status);
  const raw=await response.json();const data=normalizeADB(raw);
  await storePut("data",data,"adb1905");adbBible=data;$("adbInfo").textContent="Ang Dating Biblia (1905) is installed and stored on this device for offline reading. Source: getBible.net; transcription credit: Richard & Dolores Long; public-domain text.";
  if(bible)loadChapter();status("Ang Dating Biblia (1905) installed successfully for offline use.");
 }catch(e){status("ADB download failed: "+e.message+". Check your connection and retry. The source is https://api.getbible.net/v2/tagalog.json");}
 finally{btn.disabled=false;}
}
function parseRefKey(ref){
 const m=String(ref||"").match(/^(.+?)\s+(\d+):(\d+)/);if(!m)return null;
 const token=m[1].toLowerCase().replace(/[^a-z0-9]/g,"");
 const book=BOOKS.find(b=>{const n=b[1].toLowerCase().replace(/[^a-z0-9]/g,"");return token===n||n.startsWith(token)||token.startsWith(n.slice(0,Math.min(3,n.length)));});
 return book?`${book[0]} ${Number(m[2])}:${Number(m[3])}`:null;
}
function buildOccurrenceIndex(){
 if(occurrenceIndex||!concordanceData)return;occurrenceIndex=new Map();
 for(const entry of concordanceEntries){
  const language=entry.language;if(language!=="Greek"&&language!=="Hebrew")continue;
  for(const raw of entry.occurrences||[]){const o=concOccurrence(raw,language);const key=parseRefKey(o.reference);if(!key)continue;
   if(!occurrenceIndex.has(key))occurrenceIndex.set(key,[]);
   const list=occurrenceIndex.get(key);const sig=[o.form,entry.lemma,o.parsing].join("|");
   if(!list.some(x=>x.sig===sig))list.push({sig,entry,occurrence:o});
  }
 }
}
function originalWordsFor(code,chapter,verse){
 const bookIndex=BOOKS.findIndex(b=>b[0]===code);const lang=bookIndex>=0&&bookIndex<39?"Hebrew":"Greek";
 const source=lang==="Greek"?orderedGreek:orderedHebrew;
 if(!source||!source.verses)return {language:lang,words:[]};
 return {language:lang,words:source.verses[`${code} ${chapter}:${verse}`]||[]};
}
function showOrderedWordDetail(index){
 const hit=(window._readerWordHits||[])[index];if(!hit)return;
 const w=hit.word,lang=hit.language;
 const strong=lang==="Greek"?w.strongs:(w.simpleStrongs||w.strongs||"");
 const baseStrong=String(strong).replace(/[{}]/g,"").match(/^[GH]\d+/)?.[0]||"";
 const entry=concordanceEntries.find(e=>e.language===lang&&baseStrong&&String(e.strongs||"").replace(/[{}]/g,"").match(/^[GH]\d+/)?.[0]===baseStrong)
  ||concordanceEntries.find(e=>e.language===lang&&w.lemma&&e.lemma===w.lemma);
 const detail=$("readerWordDetail");if(!detail)return;
 detail.innerHTML=`<h4>${escapeHTML(lang)} word detail</h4><p class="word-detail-form">${escapeHTML(w.form||"")} <span class="muted">${escapeHTML(w.transliteration||"")}</span></p><p><strong>English rendering / gloss:</strong> ${escapeHTML(w.translation||w.gloss||"Not supplied")}</p><p><strong>Lemma:</strong> ${escapeHTML(w.lemma||entry?.lemma||"Not supplied")}</p><p><strong>Strong's / source identifier:</strong> ${escapeHTML(strong||"Not supplied")}</p><p><strong>Morphology:</strong> ${escapeHTML(w.morphology||"Not supplied")}</p>${w.editions?`<p><strong>Greek editions:</strong> ${escapeHTML(w.editions)}</p>`:""}${w.variants?`<p><strong>Recorded variant:</strong> ${escapeHTML(w.variants)}</p>`:""}${entry?`<p><strong>Concordance gloss:</strong> ${escapeHTML(entry.gloss||"Not supplied")} · <strong>Indexed occurrences:</strong> ${(entry.occurrences||[]).length.toLocaleString()}</p><p><strong>Concordance lemma:</strong> ${escapeHTML(entry.lemma)}</p>`:"<p class='muted'>Install the Greek/Hebrew concordance to see the full lexical entry and occurrence list.</p>"}<div class="actions"><button class="secondary small" id="speakOriginalWord">🔊 Hear pronunciation</button><button class="secondary small" id="closeReaderWordDetail">Close word detail</button></div><p class="muted">Pronunciation is synthesized by your device, when a suitable Greek or Hebrew voice is available. It is an approximation, not a historical audio reconstruction.</p>`;
 $("closeReaderWordDetail").addEventListener("click",()=>{detail.innerHTML="";});
 $("speakOriginalWord").addEventListener("click",()=>speakText(w.form||w.transliteration||"",lang==="Greek"?"el-GR":"he-IL"));
}
async function installOrderedText(language){
 const isGreek=language==="Greek",key=isGreek?"orderedGreek":"orderedHebrew",file=isGreek?"STEPBible_Ordered_Greek_v1.json.gz":"STEPBible_Ordered_Hebrew_v1.json.gz",button=$(isGreek?"installGreekText":"installHebrewText");
 button.disabled=true;status(`Installing ordered ${language} verse text. Downloading compressed STEPBible data; keep this page open.`);
 try{
  if(typeof DecompressionStream==="undefined")throw new Error("This browser does not support built-in gzip decompression. Update Chrome or use the browser version of the PWA.");
  const response=await fetch(`./data/${file}`,{cache:"no-store"});if(!response.ok)throw new Error(`Download returned HTTP ${response.status}`);
  const compressed=await response.arrayBuffer();const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
  const data=await new Response(stream).json();if(!data||!data.verses||typeof data.verses!=="object")throw new Error("The downloaded original-language file failed validation.");
  await storePut("data",data,key);await storePut("data",true,key+"Installed");if(isGreek)orderedGreek=data;else orderedHebrew=data;
  $(isGreek?"greekTextInfo":"hebrewTextInfo").textContent=`Ordered ${language} text installed: ${Object.keys(data.verses).length.toLocaleString()} verse records. Stored on this device for offline reading.`;
  if(bible&&$("readerMode").value==="interlinear")loadChapter();status(`Ordered ${language} verse text installed successfully.`);
 }catch(e){status(`${language} text installation failed: ${e.message}`);}
 finally{button.disabled=false;}
}
async function loadOrderedText(){
 const greekReady=await storeGet("data","orderedGreekInstalled");const hebrewReady=await storeGet("data","orderedHebrewInstalled");
 if(greekReady)$("greekTextInfo").textContent="Ordered Greek NT text is installed on this device. It will load when you open an NT chapter in Interlinear View.";
 if(hebrewReady)$("hebrewTextInfo").textContent="Ordered Hebrew OT text is installed on this device. It will load when you open an OT chapter in Interlinear View.";
}

async function loadChapter(){
 if(!bible){status("Download or import the KJV library first.");return;}
 const code=$("bookSelect").value||"GEN",chapter=Math.max(1,Number($("chapterInput").value)||1);
 const meta=BOOKS.find(b=>b[0]===code);if(!meta||chapter>meta[2]){status("Chapter number is outside this book's range.");return;}
 const verses=chapterVerses(code,chapter);if(!Array.isArray(verses)){status("This chapter is missing or malformed in the imported file.");return;}
 $("chapterInput").value=chapter;$("contextRef").value=`${meta[1]} ${chapter}`;await loadContextNotes();
 const mode=$("readerMode").value;window._readerWordHits=[];
 if(mode==="interlinear"){
  const idx=BOOKS.findIndex(b=>b[0]===code);const isOT=idx>=0&&idx<39;const key=isOT?"orderedHebrew":"orderedGreek";
  if(isOT&&!orderedHebrew)orderedHebrew=await storeGet("data",key)||null;
  if(!isOT&&!orderedGreek)orderedGreek=await storeGet("data",key)||null;
 }
 $("chapterView").innerHTML=`<h3>${meta[1]} ${chapter}${mode==="kjv"?" (KJV)":mode==="parallel"?" (KJV + ADB 1905)":" (KJV + ADB 1905 + original-language verse index)"}</h3>`+verses.map((v,i)=>{
  const adb=adbChapterVerses(code,chapter)?.[i];
  let original="";
  if(mode==="interlinear"){
   const ordered=originalWordsFor(code,chapter,i+1);const wordItems=ordered.words.map((w,j)=>{const globalIndex=window._readerWordHits.push({language:ordered.language,word:w})-1;return `<button class="word-chip ordered-word" data-reader-word="${globalIndex}"><span>${escapeHTML(w.form||"")}</span><small>${escapeHTML(w.translation||w.gloss||"")}</small></button>`;}).join(" ");
   original=ordered.words.length?`<div class="original-line ${ordered.language==="Hebrew"?"hebrew-line":"greek-line"}"><strong>${ordered.language} · source word order; gloss beneath each word</strong><div>${wordItems}</div></div>`:`<div class="original-line"><strong>${ordered.language} text</strong><span class="muted">Install the ${ordered.language} original-language text below to display this verse.</span></div>`;
  }
  const kjvLine=`<p class="verse"><sup class="vnum">${i+1}</sup><span class="translation-label">KJV</span> ${escapeHTML(v).replace(/¶/g,"")}</p>`;
  const adbLine=`<p class="verse tagalog"><sup class="vnum">${i+1}</sup><span class="translation-label">ADB 1905</span> ${adb?escapeHTML(adb):"<span class='muted'>ADB 1905 is not installed or this verse is unavailable.</span>"}</p>`;
  return `<div class="verse-block">${mode==="kjv"?kjvLine:`<div class="parallel-pair">${kjvLine}${adbLine}</div>`}${original}</div>`;
 }).join("")+(mode==="interlinear"?`<div id="readerWordDetail" class="reader-word-detail"></div>`:"");
 status(`Loaded ${meta[1]} ${chapter}. ${mode!=="kjv"&&!adbBible?"Download ADB 1905 to display the Tagalog text. ":""}${mode==="interlinear"&&((BOOKS.findIndex(b=>b[0]===code)<39&&!orderedHebrew)||(BOOKS.findIndex(b=>b[0]===code)>=39&&!orderedGreek))?"Install the matching ordered Greek/Hebrew text to display original-language words.":""}`);
}
function findBookByName(name){const normalized=name.toLowerCase().replace(/\./g,"").replace(/\s+/g," ").trim();return BOOKS.find(b=>b[1].toLowerCase()===normalized)||BOOKS.find(b=>b[1].toLowerCase().replace(/\s/g,"")===normalized.replace(/\s/g,""));}
function getPassage(ref){
 if(!bible)return null;
 const m=String(ref).trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
 if(!m)return null;
 const book=findBookByName(m[1]);if(!book)return null;
 const ch=Number(m[2]),start=Number(m[3]||1);
 const verses=chapterVerses(book[0],ch);const end=Number(m[4]||(m[3]?start:(verses||[]).length));if(!verses||start<1||end<start||end>verses.length)return null;
 return {text:verses.slice(start-1,end).map((v,i)=>`${book[1]} ${ch}:${start+i} ${v}`).join("\n"),book:book[1],chapter:ch};
}
function runSearch(){
 if(!bible){status("Download or import KJV first.");return;}
 const term=$("bibleSearch").value.trim().toLowerCase();if(term.length<2){$("bibleResults").innerHTML="";return;}
 const hits=[];
 outer:for(const b of BOOKS){for(let c=0;c<b[2];c++){const verses=bible[b[0]]&&bible[b[0]][c]||[];for(let v=0;v<verses.length;v++){if(String(verses[v]).toLowerCase().includes(term)){hits.push({ref:`${b[1]} ${c+1}:${v+1}`,text:verses[v]});if(hits.length>=100)break outer;}}}}
 $("bibleResults").innerHTML=hits.length?hits.map(h=>`<div class="result"><strong>${escapeHTML(h.ref)}</strong><div>${escapeHTML(h.text)}</div><button class="secondary" data-ref="${escapeHTML(h.ref)}">Use in Study</button></div>`).join(""):"<p class='muted'>No matches found.</p>";
}
function profileText(){return `INTERPRETIVE METHOD:\n${$("profileMethod").value}\n\nDOCTRINAL FRAMEWORK:\n${$("profileDoctrine").value}\n\nSTYLE:\n${$("profileStyle").value}`;}
function studyData(){return {title:$("studyTitle").value,reference:$("studyRef").value,passage:$("studyText").value,context:$("studyContext").value,observations:$("studyObservations").value,answers:QUESTIONS.map((q,i)=>({question:q,answer:$("q"+i)?.value||""})).filter(x=>x.answer.trim())};}
function buildStudyPrompt(){
 const s=studyData();
 const answerText=s.answers.map((a,i)=>`${i+1}. ${a.question}\n${a.answer}`).join("\n\n");
 return `You are assisting with a careful biblical exegesis study. Analyze the passage using the KJV and the grammatical-historical method. Do not invent facts, quotations, Greek/Hebrew forms, parsing, lexical definitions, historical details, manuscript evidence, or citations. If uncertain, say so and identify what must be checked in a reliable source.\n\n${profileText()}\n\nSTUDY:\nTitle: ${s.title}\nPassage: ${s.reference}\nKJV TEXT:\n${s.passage}\n\nHISTORICAL / LITERARY CONTEXT:\n${s.context}\n\nINITIAL OBSERVATIONS:\n${s.observations}\n\n13-QUESTION OBSERVATION NOTES:\n${answerText}\n\nREQUIRED OUTPUT:\n1. Passage boundaries and literary context.\n2. Historical setting, author, audience, and purpose—with confidence levels and no unsupported claims.\n3. Verse-by-verse grammatical and syntactical observations.\n4. Key terms and original-language notes only when verifiable; distinguish transliteration, lemma, morphology, and semantic range.\n5. Structure and flow of thought.\n6. Main idea / author's intended meaning.\n7. Cross-references with explanation of their relevance.\n8. Doctrinal synthesis: distinguish explicit statements, necessary implications, and broader theological conclusions.\n9. Common misinterpretations and why the context does not support them.\n10. Practical application for believers and the local church.\n11. A concise exegetical summary.\nCite references for claims. Do not treat application as the original meaning.`;
}

function generateQuestionAnswers(){
 const raw=$("studyText").value.trim();
 if(!raw){status("Enter or paste the KJV passage first.");$("studyText").focus();return;}
 const text=raw.replace(/\s+/g," ").trim();
 const ref=$("studyRef").value.trim()||"Reference not supplied";
 const clean=text.replace(/\b\d{1,3}\s+(?=[A-Z])/g,"").replace(/[¶]/g,"");
 const sentences=(clean.match(/[^.!?]+[.!?]?/g)||[clean]).map(s=>s.trim()).filter(Boolean);
 const words=(clean.toLowerCase().match(/[a-z']+/g)||[]);
 const stop=new Set(("the and for that with from this they them their there then when where what which who whom into unto upon have hath had were was are is be been being shall will would should could can may might not but or of to in on by as at an a he she it his her you your ye we our us i me my").split(" "));
 const freq={};words.forEach(w=>{if(w.length>3&&!stop.has(w))freq[w]=(freq[w]||0)+1;});
 const repeated=Object.entries(freq).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>`${x[0]} (${x[1]}×)`);
 const commands=sentences.filter(s=>/\b(let|go|come|follow|believe|repent|love|keep|behold|hear|see|pray|give|do|make|take|seek|ask|knock|watch|remember|fear|rejoice|forgive|walk|stand|put|put on|abide)\b/i.test(s)).slice(0,4);
 const contrasts=sentences.filter(s=>/\b(but|however|rather|yet|nevertheless|whereas|not .* but)\b/i.test(s)).slice(0,4);
 const temporal=(clean.match(/\b(before|after|when|while|until|then|now|today|that day|in those days|at that time|the same day|on the morrow|from that time|straightway|immediately)\b[^,;.!?]*/gi)||[]).slice(0,5);
 const locations=(clean.match(/\b(in|into|unto|from|through|near|by|at|upon)\s+(?:the\s+)?(?:city|village|house|temple|synagogue|mountain|sea|river|wilderness|land|country|coast|region|Jerusalem|Galilee|Judaea|Bethlehem|Nazareth|Capernaum|Samaria|Egypt|Rome|Corinth|Ephesus|Philippi|Thessalonica)\b[^,;.!?]*/gi)||[]).slice(0,5);
 const purpose=(clean.match(/\b(?:that|so that|in order that|to the end that|for this cause|therefore|wherefore|because|for)\b[^.!?]{0,120}/gi)||[]).slice(0,5);
 const pronouns=(clean.match(/\b(I|me|my|we|us|our|you|ye|your|he|him|his|she|her|they|them|their)\b/gi)||[]);
 const connectors=(clean.match(/\b(and|but|for|therefore|wherefore|because|if|that|when|while|so|yet|lest|except)\b/gi)||[]);
 const negations=(clean.match(/\b(not|no|never|neither|nor|none)\b/gi)||[]);
 const keyTerms=repeated.length?repeated.join(", "):"No clear repeated content word was detected by the simple frequency scan.";
 const quote=(s)=>`“${s.replace(/^["“]|["”]$/g,"")}”`;
 const first=sentences.slice(0,3).join(" ");
 const last=sentences.slice(-2).join(" ");
 const hasSpeech=/\b(saith|said|say|spake|speak|answered|answereth|wrote|write|writeth)\b/i.test(clean);
 const speaker=hasSpeech?"The passage contains a speech/reporting marker. The exact speaker and addressee must be identified from the surrounding dialogue and book context; the pasted wording alone may not establish both.":"The pasted passage does not explicitly identify an author/speaker and addressee. Check the book's introduction and surrounding context rather than guessing.";
 const answer=[
 `${speaker}\nEvidence to inspect: ${quote(first.slice(0,260))}`,
 `The passage's observable content begins: ${quote(first.slice(0,420))}${sentences.length>3?" The closing statement(s) are: "+quote(last.slice(0,300)):""}\nDraft summary: describe the principal action, instruction, or claim stated in these sentences; do not extend it beyond the supplied wording.`,
 `Time indicators detected: ${temporal.length?temporal.map(quote).join("; "):"No explicit time marker was detected in the supplied text."}\nThe date, historical period, and redemptive-historical placement require the book's context and reliable historical evidence.`,
 `Place indicators detected: ${locations.length?locations.map(quote).join("; "):"No unambiguous place-name or location phrase was detected."}\nThe broader geographical setting cannot be established from this excerpt alone unless it is explicitly named.`,
 `Purpose/reason indicators detected: ${purpose.length?purpose.map(quote).join("; "):"No explicit purpose clause was confidently detected."}\nRead these expressions in their sentence context. The ultimate occasion or problem addressed may require the preceding and following context.`,
 `Observable literary signals: ${contrasts.length?"Contrasts: "+contrasts.map(quote).join("; ")+". ":""}${commands.length?"Potential exhortations/instructional sentences: "+commands.map(quote).join("; ")+". ":""}${connectors.length?"Connectors detected include "+[...new Set(connectors.map(x=>x.toLowerCase()))].slice(0,10).join(", ")+".":""}\nThis is a preliminary textual scan, not a complete genre or discourse analysis.`,
 `Repeated content words detected: ${keyTerms}\nPotential commands/instructions: ${commands.length?commands.map(quote).join("; "):"No clear imperative candidate was identified by the keyword scan."}\nPotential contrasts: ${contrasts.length?contrasts.map(quote).join("; "):"No clear contrast marker was detected."}\nConfirm each observation in the actual sentence and its context.`,
 `Pronouns detected: ${[...new Set(pronouns.map(x=>x.toLowerCase()))].join(", ")||"none detected"}; conjunctions/connectors detected: ${[...new Set(connectors.map(x=>x.toLowerCase()))].join(", ")||"none detected"}; negations detected: ${[...new Set(negations.map(x=>x.toLowerCase()))].join(", ")||"none detected"}.\nThis surface-level observation does not parse Greek/Hebrew morphology or establish syntactical function. Use the original-language analyzers and verified morphology data for that work.`,
 `The immediate before-and-after context was not included with the pasted passage. This answer therefore cannot establish the argument's preceding premise, subsequent development, or passage boundaries. Add the surrounding verses for a reliable contextual answer.`,
 `Historical/cultural details cannot be responsibly inferred from the passage text alone unless explicitly stated. Verify author, date, audience circumstances, geography, and customs from reliable sources; mark disputed details as uncertain.`,
 `The excerpt can be compared with the book's stated purpose and the wider canon, but neither the book's full theme nor a responsible canonical synthesis can be established from this excerpt alone. Supply the book context and verify proposed cross-references.`,
 `Doctrinal statements should be limited to what the passage actually asserts. Textual claims visible here: ${quote(first.slice(0,280))}\nFurther doctrinal implications require examining the complete paragraph, book argument, and relevant Scripture. Do not attribute a doctrine to the passage merely because it is compatible with it.`,
 `Provisional summary based only on the supplied wording: ${quote((first+" "+last).slice(0,520))}\nFaithful application must follow the author's intended meaning, audience, and covenantal context. Treat this as a starting draft, not a final exegetical conclusion.`
 ];
 answer.forEach((a,i)=>{const el=$("q"+i);if(el)el.value=a;});
 $("studyObservations").value=[`Repeated terms: ${keyTerms}`,`Time markers: ${temporal.join("; ")||"none detected"}`,`Place markers: ${locations.join("; ")||"none detected"}`,`Connectors: ${[...new Set(connectors.map(x=>x.toLowerCase()))].join(", ")||"none detected"}`].join("\n");
 status("Draft answers generated for all 13 questions. Review evidence and unresolved context before accepting them.");
}

function fillQuestions(){
 $("questionList").innerHTML=QUESTIONS.map((q,i)=>`<div class="question"><strong>${i+1}. ${escapeHTML(q)}</strong><textarea id="q${i}" rows="2" placeholder="Write your observation or answer..."></textarea></div>`).join("");
}
function setOutput(id,value){$(id).value=value;status("Prompt prepared. Review it before copying.");}
async function copyText(value){try{await navigator.clipboard.writeText(value);status("Copied to clipboard.");return true;}catch(e){status("Clipboard access was blocked. Select and copy the text manually.");return false;}}
async function handoff(value){
  // Open during the original click event to reduce popup-blocker problems.
  window.open("https://chatgpt.com/","_blank","noopener,noreferrer");
  const ok=await copyText(value);
  if(ok)status("Prompt copied. ChatGPT opened; choose your conversation and paste the prompt.");
  else status("ChatGPT opened. Clipboard access was blocked; copy the prepared prompt manually.");
}
async function saveProfile(){await storePut("data",{method:$("profileMethod").value,doctrine:$("profileDoctrine").value,style:$("profileStyle").value},"profile");status("Study profile saved on this device.");}
async function loadProfile(){const p=await storeGet("data","profile");if(p){$("profileMethod").value=p.method||$("profileMethod").value;$("profileDoctrine").value=p.doctrine||$("profileDoctrine").value;$("profileStyle").value=p.style||$("profileStyle").value;}}
async function saveStudy(){
 const s=studyData();if(!s.reference&&!s.title){status("Enter at least a study title or passage reference before saving.");return;}
 const record={...s,id:Date.now(),updated:new Date().toISOString()};
 await storePut("studies",record);status("Study saved locally.");renderSaved();
}
async function renderSaved(){
 const items=(await storeAll("studies")).sort((a,b)=>b.id-a.id);
 $("savedList").innerHTML=items.length?items.map(s=>`<div class="saved-item"><strong>${escapeHTML(s.title||"Untitled study")}</strong><div>${escapeHTML(s.reference||"No passage reference")} · ${escapeHTML(new Date(s.updated).toLocaleString())}</div><button class="secondary" data-open="${s.id}">Open</button><button class="secondary" data-delete="${s.id}">Delete</button></div>`).join(""):"<p class='muted'>No saved studies yet.</p>";
}
function loadStudy(s){$("studyTitle").value=s.title||"";$("studyRef").value=s.reference||"";$("studyText").value=s.passage||"";$("studyContext").value=s.context||"";$("studyObservations").value=s.observations||"";for(const a of s.answers||[]){const i=QUESTIONS.indexOf(a.question);if(i>=0&&$("q"+i))$("q"+i).value=a.answer;}document.querySelector('[data-tab="study"]').click();status("Study loaded.");}
async function exportAll(){const items=await storeAll("studies");const blob=new Blob([JSON.stringify({format:"BibleExegesisStudies",version:"2.1",studies:items},null,2)],{type:"application/json"});downloadBlob(blob,"bible-exegesis-studies.json");}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function exportCurrent(){const s=studyData();const text=`${s.title||"Bible Study"}\n${s.reference}\n\nKJV TEXT\n${s.passage}\n\nCONTEXT\n${s.context}\n\nOBSERVATIONS\n${s.observations}\n\n13 QUESTIONS\n${s.answers.map(a=>a.question+"\n"+a.answer).join("\n\n")}`;downloadBlob(new Blob([text],{type:"text/plain;charset=utf-8"}),(s.title||"bible-study").replace(/[^a-z0-9-_]+/gi,"_")+".txt");}
async function importBible(file){
 try{status("Reading imported KJV JSON…");const data=JSON.parse(await file.text());if(!validBible(data))throw new Error("File does not match the expected 66-book KJV structure.");await storePut("data",data,"kjv");bible=data;afterBibleReady();status("KJV JSON imported and saved for offline use.");}
 catch(e){status("KJV import failed: "+e.message);}
}
async function importStudies(file){
 try{const parsed=JSON.parse(await file.text());const items=Array.isArray(parsed)?parsed:parsed.studies;if(!Array.isArray(items))throw new Error("No studies array found.");for(const s of items){if(s&&s.id)await storePut("studies",s);}await renderSaved();status("Study import complete.");}
 catch(e){status("Study import failed: "+e.message);}
}
function wordPrompt(){
 return `Prepare a cautious Greek/Hebrew word study. Do not guess missing data. Verify the lemma, script, Strong's number, morphology, and lexical claims; clearly identify the source used and distinguish lexical range from contextual meaning.\n\nWord: ${$("wordTerm").value}\nLanguage: ${$("wordLang").value}\nOriginal script: ${$("wordOriginal").value}\nIdentifier: ${$("wordStrong").value}\nParsing: ${$("wordParsing").value}\nLexical source supplied: ${$("wordSource").value}\nContext: ${$("wordContext").value}\n\nExplain: (1) verified form and parsing, (2) root/derivation only if established, (3) semantic range with lexicon citations, (4) usage in the immediate passage, (5) relevant usage by the same author and elsewhere, (6) syntactical contribution, (7) translation considerations, and (8) exegetical conclusion. Do not commit an etymological fallacy.`;
}

function validConcordance(data){
 if(!data||typeof data!=="object"||!Array.isArray(data.entries))return false;
 return data.entries.every(e=>e&&["Greek","Hebrew","Aramaic"].includes(e.language)&&typeof e.lemma==="string"&&e.lemma.trim());
}
let concordanceEntries=[];
let concordanceData=null;
async function loadConcordance(){
 const saved=await storeGet("data","concordance");
 if(saved&&Array.isArray(saved.entries)){concordanceData=saved;concordanceEntries=saved.entries;$("concInfo").textContent=`Offline concordance loaded: ${concordanceEntries.length.toLocaleString()} lexical entries. ${saved.datasetName||"Imported dataset"}.`;}
}
async function importConcordance(file){
 try{
  const data=JSON.parse(await file.text());
  if(!validConcordance(data))throw new Error("Unsupported format. See CONCORDANCE-DATA-FORMAT.json.");
  await storePut("data",data,"concordance");concordanceData=data;concordanceEntries=data.entries;
  $("concInfo").textContent=`Imported ${data.entries.length} entries from ${data.datasetName||file.name}. Saved for offline use on this device.`;
  $("concResults").innerHTML="";$("concDetail").innerHTML="<p class='muted'>Dataset imported. Search for a word or Strong's number.</p>";
  status("Concordance dataset imported and saved offline.");
 }catch(e){status("Concordance import failed: "+e.message);}
}
async function loadBundledConcordance(){
 const button=$("concLoadBundled");button.disabled=true;
 status("Downloading the Greek NT and Hebrew OT databases separately. Keep this page open; each file is under 25 MB.");
 try{
  const files=["./data/STEPBible_Greek_NT_Concordance_v1.json","./data/STEPBible_Hebrew_OT_Concordance_v1.json"];
  const responses=await Promise.all(files.map(url=>fetch(url,{cache:"no-store"})));
  const failed=responses.findIndex(r=>!r.ok);
  if(failed!==-1)throw new Error("Database download returned HTTP "+responses[failed].status+" for "+files[failed]);
  const [greek,hebrew]=await Promise.all(responses.map(r=>r.json()));
  if(!validConcordance(greek)||!validConcordance(hebrew))throw new Error("One of the downloaded databases failed its structure check.");
  if(!greek.entries.every(e=>e.language==="Greek")||!hebrew.entries.every(e=>e.language==="Hebrew"))throw new Error("The Greek/Hebrew database language check failed.");
  const data={
   datasetName:"STEP Bible Original-Language Concordance – Greek NT + Hebrew OT",
   datasetVersion:"split-v1",source:"STEPBible-Data",sourceUrl:"https://github.com/STEPBible/STEPBible-Data",
   credit:[greek.credit,hebrew.credit].filter(Boolean).join(" | "),
   license:"CC BY 4.0; see LICENSE-NOTES.txt and source repository for attribution",
   conversionNote:"Two separately hosted language files merged in-browser for local storage.",
   textualBasis:[greek.textualBasis,hebrew.textualBasis].filter(Boolean).join(" | "),
   entries:greek.entries.concat(hebrew.entries),
   morphologyCodes:{...(greek.morphologyCodes||{}),...(hebrew.morphologyCodes||{})}
  };
  if(data.entries.length!==14600)throw new Error("Unexpected combined entry count: "+data.entries.length);
  await storePut("data",data,"concordance");concordanceData=data;concordanceEntries=data.entries;
  $("concInfo").textContent=`STEP Bible databases installed: ${data.entries.length.toLocaleString()} lexical entries (${greek.entries.length.toLocaleString()} Greek; ${hebrew.entries.length.toLocaleString()} Hebrew). Saved on this device for offline search.`;
  $("concResults").innerHTML="";$("concDetail").innerHTML="<p class='muted'>Databases installed. Search by original form, lemma, transliteration, Strong's number, or gloss.</p>";
  if(bible)loadChapter();status("Greek and Hebrew databases installed successfully and saved offline.");
 }catch(e){status("Database installation failed: "+e.message+". You can retry while online.");}
 finally{button.disabled=false;}
}
function concOccurrence(raw,language){
 if(!Array.isArray(raw))return raw||{};
 const o={reference:raw[0]||"",form:raw[1]||"",parsing:raw[2]||"",translation:raw[3]||"",edition:raw[4]||""};
 const table=concordanceData&&concordanceData.morphologyCodes&&concordanceData.morphologyCodes[language]||{};
 if(language==="Greek")o.parsingDescription=table[o.parsing]||"";
 else{
  const bits=o.parsing.split("/").map(x=>x.trim()).filter(Boolean);
  o.parsingDescription=bits.map(x=>table[x]||table["H"+x]||"").filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join("; ");
 }
 return o;
}
function concNorm(v){return String(v||"").normalize("NFC").toLocaleLowerCase().trim();}
function searchConcordance(){
 const lang=$("concLanguage").value,field=$("concField").value,q=concNorm($("concSearch").value);
 if(!q){$("concResults").innerHTML="";return;}
 const hits=concordanceEntries.filter(e=>{
  if(e.language!==lang)return false;
  const fields=field==="any"?["lemma","original","transliteration","strongs","gloss","definition"]: [field];
  return fields.some(k=>concNorm(e[k]).includes(q));
 }).slice(0,100);
 $("concResults").innerHTML=hits.length?hits.map((e,i)=>`<div class="result"><strong>${escapeHTML(e.original||e.lemma)}</strong> <span class="muted">${escapeHTML(e.transliteration||"")}</span><div>${escapeHTML(e.lemma)} · ${escapeHTML(e.strongs||"No Strong's ID")} · ${escapeHTML(e.gloss||"")}</div><button class="secondary small" data-conc-index="${i}">Open word entry</button></div>`).join(""):"<p class='muted'>No matches in the imported offline dataset. Check spelling or consult the online reference.</p>";
 window._concHits=hits;
}
function showConcordanceDetail(index){
 const e=(window._concHits||[])[index];if(!e)return;
 const occurrences=Array.isArray(e.occurrences)?e.occurrences.map(o=>concOccurrence(o,e.language)):[];
 const list=occurrences.length?occurrences.map(o=>`<li><strong>${escapeHTML(o.reference||"Reference not supplied")}</strong> — ${escapeHTML(o.form||"")} ${escapeHTML(o.parsing||"")}<br>${o.parsingDescription?`<span class="muted">${escapeHTML(o.parsingDescription)}</span><br>`:""}<span class="muted">${escapeHTML(o.translation||"")}</span>${o.edition?` <small>(${escapeHTML(o.edition)})</small>`:""}</li>`).join(""):"<li>No occurrence index supplied for this entry.</li>";
 $("concDetail").innerHTML=`<h3>${escapeHTML(e.original||e.lemma)} <span class="muted">${escapeHTML(e.transliteration||"")}</span></h3>
 <p><strong>Lemma:</strong> ${escapeHTML(e.lemma)} &nbsp; <strong>Identifier:</strong> ${escapeHTML(e.strongs||"Not supplied")}</p>
 <p><strong>Gloss:</strong> ${escapeHTML(e.gloss||"Not supplied")}</p>
 <p><strong>Part of speech:</strong> ${escapeHTML(e.partOfSpeech||"Not supplied")}</p>
 <p><strong>Lexical definition:</strong><br>${escapeHTML(e.definition|| (e.language==="Hebrew" ? "No extended Hebrew definition supplied by this dataset. Use the gloss as an index aid only; consult a cited Hebrew lexicon for semantic range and contextual sense." : "No definition supplied by this dataset."))}</p>
 <p><strong>Occurrence-level morphology:</strong> ${escapeHTML(e.morphologyNote||"Consult individual occurrences; lemma-level parsing is not assumed.")}</p>
 <h4>Biblical occurrences (${occurrences.length})</h4><ol>${list}</ol>
 <p class="muted"><strong>Source:</strong> ${escapeHTML(e.source||"Not identified")} ${e.edition?` · Edition: ${escapeHTML(e.edition)}`:""}</p>
 <button class="primary" id="concToChat">Prepare contextual word-study prompt</button>`;
 $("concToChat").addEventListener("click",()=>{
  const occ=occurrences.map(o=>`${o.reference||""}: ${o.form||""} ${o.parsing||""} ${o.translation||""}`).join("\n");
  const prompt=`Conduct a grammatical-historical word study. Do not invent missing data. Distinguish lexical gloss (an index aid, not a full definition), semantic range, morphology of each actual occurrence, syntax, and contextual meaning. For Hebrew, identify niqqud and possible matres lectionis only when the actual pointed form and grammatical context support the analysis; do not infer that א, ה, ו, or י is functioning as a vowel letter from the isolated letter alone. Do not invent a lexical definition when the dataset supplies only a gloss.\n\nLanguage: ${e.language}\nOriginal form: ${e.original||""}\nLemma: ${e.lemma}\nTransliteration: ${e.transliteration||""}\nIdentifier: ${e.strongs||""}\nGloss: ${e.gloss||""}\nDefinition: ${e.definition||""}\nPart of speech: ${e.partOfSpeech||""}\nSource/edition: ${e.source||"STEP Bible / Tyndale House Cambridge"} / ${e.edition||"See occurrence edition labels"}\nOccurrences:\n${occ}\n\nExplain the form and parsing only where supplied, assess the word in its immediate passage context, compare relevant uses, and state what can and cannot be concluded. Identify any missing evidence.`;
  $("chatgptPrompt").value=prompt;document.querySelector('[data-tab="chatgpt"]').click();status("Word-study prompt prepared. Review before sending to ChatGPT.");
 });
}
function downloadConcordanceFormat(){
 const template={format:"biblical-exegesis-concordance-v1",datasetName:"Example dataset - replace with properly licensed data",source:"Identify original source and attribution",license:"Identify license",entries:[{language:"Greek",original:"λόγος",lemma:"λόγος",transliteration:"logos",strongs:"G3056",gloss:"word; speech",partOfSpeech:"Noun",definition:"Illustrative placeholder only; not a lexical entry.",source:"Example only",edition:"Example edition",occurrences:[{reference:"John 1:1",form:"λόγος",parsing:"Nominative masculine singular",translation:"Word",edition:"Example edition"}]}]};
 const blob=new Blob([JSON.stringify(template,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="CONCORDANCE-DATA-FORMAT.json";a.click();URL.revokeObjectURL(url);
}

function contextNoteKey(){return "contextNotes:"+String($("contextRef").value||"").trim().toLowerCase().replace(/\s+/g," ");}
async function saveContextNotes(){
 const ref=$("contextRef").value.trim();if(!ref){status("Enter a passage reference before saving notes.");return;}
 const record={reference:ref,notes:$("contextNotes").value,updated:new Date().toISOString()};
 await storePut("data",record,contextNoteKey());status(`Background notes saved locally for ${ref}.`);
}
async function loadContextNotes(){
 const ref=$("contextRef").value.trim();if(!ref){status("Enter a passage reference before loading notes.");return;}
 const record=await storeGet("data",contextNoteKey());$("contextNotes").value=record?.notes||"";
 status(record?`Saved background notes loaded for ${ref}.`:`No saved background notes found for ${ref}.`);
}

async function buildContextPrompt(){
 const ref=$("contextRef").value.trim();const kjv=getPassage(ref);
 if(!kjv){status("Enter a valid passage reference, such as Galatians 5:16 or John 3:14-18.");return null;}
 const parsed=ref.match(/^(.+?)\s+(\d+)/);let adbText="ADB 1905 text is not installed or the passage could not be matched.";let originalText="Ordered original-language text has not been installed on this device. Do not invent Greek or Hebrew forms.";
 let b=null,ch=0,start=1,end=1,vs=null;
 if(parsed){b=findBookByName(parsed[1]);const m=ref.match(/\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/);if(b&&m){ch=Number(m[1]);start=Number(m[2]||1);vs=adbChapterVerses(b[0],ch);end=Number(m[3]||(m[2]?start:(chapterVerses(b[0],ch)||[]).length));if(vs&&start>=1&&end>=start&&end<=vs.length)adbText=vs.slice(start-1,end).map((v,i)=>`${b[1]} ${ch}:${start+i} ${v}`).join("\n");
  const idx=BOOKS.findIndex(x=>x[0]===b[0]),isOT=idx>=0&&idx<39,key=isOT?"orderedHebrew":"orderedGreek";
  let source=isOT?orderedHebrew:orderedGreek;if(!source)source=await storeGet("data",key)||null;if(isOT)orderedHebrew=source;else orderedGreek=source;
  if(source&&source.verses){const language=isOT?"Hebrew":"Greek";const rows=[];for(let n=start;n<=end;n++){const words=source.verses[`${b[0]} ${ch}:${n}`]||[];if(words.length){rows.push(`${b[1]} ${ch}:${n}`);for(const w of words)rows.push(`${w.form||""} (${w.transliteration||""}) — ${w.translation||w.gloss||""}; lemma: ${w.lemma||"not supplied"}; Strong's: ${w.simpleStrongs||w.strongs||"not supplied"}; morphology: ${w.morphology||"not supplied"}; editions: ${w.editions||"TAHOT L source"}`);}}if(rows.length)originalText=`${language} ordered source words (STEPBible TAGNT/TAHOT; source edition details retained):\n${rows.join("\n")}`;}
 }}
 return `You are assisting with a careful biblical exegesis study. Establish the author's intended meaning through grammatical-historical exegesis. Use the KJV as the primary English text and Ang Dating Biblia (1905) as a Tagalog comparison. Do not invent quotations, historical details, Greek/Hebrew forms, parsing, lexical definitions, manuscript evidence, or citations. If evidence is uncertain, identify the uncertainty and what source should be checked.\n\n${profileText()}\n\nUSER-SUPPLIED BACKGROUND / EXEGETICAL NOTES (evaluate rather than assume):\n${$("contextNotes").value}\n\nPASSAGE: ${ref}\n\nKJV TEXT:\n${kjv.text}\n\nANG DATING BIBLIA (1905):\n${adbText}\n\nORIGINAL-LANGUAGE SOURCE DATA:\n${originalText}\n\nREQUIRED STUDY: (1) passage boundaries and immediate literary context; (2) author, original audience, date/setting and purpose with confidence levels; (3) historical-cultural background only where relevant and supportable; (4) verse-by-verse grammar, syntax, discourse flow and key terms; (5) identify the original-language source and textual edition accurately; distinguish lemma/form/morphology/gloss and do not infer missing data; (6) compare KJV and ADB wording without assuming either is a word-for-word interlinear; (7) state the author's main point and intended meaning; (8) distinguish explicit textual statements, necessary implications and interpretive inferences; (9) doctrinal synthesis with relevant KJV cross-references; (10) faithful application that follows from the meaning. Do not infer the author's identity or date beyond the evidence. Do not treat the Greek text as a pure Textus Receptus transcription; do not claim exact word-for-word alignment between the source words and KJV/ADB.\n\nUse headings and cite verifiable sources for historical and lexical claims.`;
}
async function prepareContextStudy(){const prompt=await buildContextPrompt();if(!prompt)return;$("chatgptPrompt").value=prompt;document.querySelector('[data-tab="chatgpt"]').click();status("Background and exegetical prompt prepared. Review it, then copy and open ChatGPT.");}

function doctrinePrompt(){
 return `Analyze the doctrinal question by beginning with the immediate passage and its literary-historical context. Use KJV references and explain how each cross-reference contributes. Distinguish explicit teaching, necessary implication, theological synthesis, and disputed inference. Present serious alternative interpretations fairly, then evaluate them from the text. Do not force a doctrinal system onto the passage or invent source citations.\n\nDoctrinal topic: ${$("doctrineTopic").value}\nQuestion / passage: ${$("doctrineQuestion").value}\n\nSTUDY FRAMEWORK:\n${profileText()}\n\nProvide: context, exegesis, key terms and grammar, cross-references, doctrinal conclusion, possible objections, and pastoral application.`;
}
function sermonPrompt(){
 return `Create a Bible teaching outline based on the passage below. First establish the author's intended meaning through grammatical-historical exegesis. Do not invent a KJV quotation or add unsupported historical / Greek / Hebrew claims. Quote KJV text in English even if the lesson language is Taglish.\n\nPassage: ${$("sermonRef").value}\nAudience: ${$("sermonAudience").value}\nFormat: ${$("sermonFormat").value}\nLanguage: ${$("sermonLanguage").value}\nTeaching aim: ${$("sermonAim").value}\n\nFramework:\n${profileText()}\n\nOutput: title, theme, aim, context, key verse, introduction, clear main points with verse-by-verse explanation, supporting cross-references, illustrations only where appropriate, application, conclusion, and discussion questions if suitable for the audience.`;
}
function speakText(text,lang="en-US"){
 if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window)){status("Text-to-speech is not supported by this browser or device.");return;}
 const value=String(text||"").trim();if(!value){status("There is no text to read aloud.");return;}
 window.speechSynthesis.cancel();
 const utterance=new SpeechSynthesisUtterance(value);utterance.lang=lang;
 const voices=window.speechSynthesis.getVoices();
 const base=lang.toLowerCase().split("-")[0];
 const voice=voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(base));
 if(voice)utterance.voice=voice;
 utterance.onstart=()=>status(`Reading aloud (${lang}).`);
 utterance.onend=()=>status("Voice playback finished.");
 utterance.onerror=()=>status(`Voice playback failed. Check whether a ${lang} voice is installed on your device.`);
 window.speechSynthesis.speak(utterance);
}

async function loadGarnerHowesData(){
 if(garnerHowesData)return garnerHowesData;
 if(garnerHowesPromise)return garnerHowesPromise;
 garnerHowesPromise=(async()=>{
  status("Loading the built-in Garner–Howes commentary database…");
  const response=await fetch("./data/Garner_Howes_Baptist_Commentary_v1.json.gz");
  if(!response.ok)throw new Error("Commentary database download failed (HTTP "+response.status+").");
  if(!("DecompressionStream" in window))throw new Error("This browser does not support local gzip decompression. Please update Chrome or use a current browser.");
  const compressed=await response.arrayBuffer();
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("gzip"));
  const parsed=JSON.parse(await new Response(stream).text());
  if(!parsed||!Array.isArray(parsed.entries)||parsed.entries.length<10000)throw new Error("The commentary database failed its integrity check.");
  garnerHowesData=parsed;
  return parsed;
 })();
 try{return await garnerHowesPromise;}catch(error){garnerHowesPromise=null;throw error;}
}
function commentaryReferenceParts(ref){
 const m=String(ref).trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
 if(!m)return null;
 const book=findBookByName(m[1]);if(!book)return null;
 const chapter=Number(m[2]),start=Number(m[3]||1),end=Number(m[4]||(m[3]?start:Number.MAX_SAFE_INTEGER));
 if(chapter<1||chapter>book[2]||start<1||end<start)return null;
 return {bookId:BOOKS.findIndex(b=>b[0]===book[0])+1,bookName:book[1],chapter,start,end};
}
function formatCommentaryVerseRange(entry){
 return entry.startVerse===entry.endVerse?`v. ${entry.startVerse}`:`vv. ${entry.startVerse}–${entry.endVerse}`;
}
async function searchGarnerHowes(){
 const ref=$("commentaryRef").value.trim();
 if(!ref){status("Enter a Bible reference first.");return;}
 const parsedRef=commentaryReferenceParts(ref);
 if(!parsedRef){status("Use a reference such as Matthew 9:35-38 or Galatians 5:16.");return;}
 const button=$("loadGarnerHowes");button.disabled=true;
 try{
  const data=await loadGarnerHowesData();
  const hits=data.entries.filter(e=>e.book===parsedRef.bookId&&e.chapter===parsedRef.chapter&&e.startVerse<=parsedRef.end&&e.endVerse>=parsedRef.start);
  builtInCommentaryPromptText=hits.map(e=>`${parsedRef.bookName} ${parsedRef.chapter}:${formatCommentaryVerseRange(e)} [Garner–Howes entry ${e.id}]\n${e.text}`).join("\n\n");
  const results=$("garnerHowesResults");
  if(!hits.length){
   results.innerHTML="<p class='muted'>No commentary entry was indexed for that reference in this module. This does not establish that the source has no discussion elsewhere.</p>";
   status("No matching Garner–Howes entries found for "+ref+".");
   return;
  }
  const attribution=escapeHTML(data.attribution||"Garner–Howes Baptist Commentary");
  results.innerHTML=`<p class="muted"><strong>${hits.length}</strong> matching source entr${hits.length===1?"y":"ies"} · ${escapeHTML(data.title)} ${escapeHTML(data.edition)} · ${attribution}. These are the commentators' historical observations, not automatically the final doctrinal conclusion.</p>`+
   hits.map(e=>`<details class="commentary-entry"><summary><strong>${escapeHTML(parsedRef.bookName)} ${parsedRef.chapter}:${escapeHTML(formatCommentaryVerseRange(e))}</strong><span class="muted"> · Source entry ${e.id}</span></summary><div class="commentary-body">${escapeHTML(e.text)}</div></details>`).join("");
  status(`Loaded ${hits.length} Garner–Howes commentary entr${hits.length===1?"y":"ies"} for ${ref}.`);
 }catch(error){
  $("garnerHowesResults").innerHTML=`<p class="muted">Could not load the built-in commentary: ${escapeHTML(error.message||String(error))}</p>`;
  status("Garner–Howes commentary could not be loaded.");
 }finally{button.disabled=false;}
}
function clearGarnerHowes(){
 builtInCommentaryPromptText="";
 $("garnerHowesResults").innerHTML="<p class='muted'>Commentary results cleared.</p>";
 status("Built-in commentary results cleared.");
}

function commentaryKey(){
 return "commentary:"+$("commentaryRef").value.trim().toLowerCase().replace(/\\s+/g," ");
}
async function saveCommentary(){
 const ref=$("commentaryRef").value.trim();if(!ref){status("Enter a passage reference before saving commentary.");return;}
 const record={reference:ref,source:$("commentarySource").value.trim(),notes:$("commentaryNotes").value,updated:new Date().toISOString()};
 await storePut("data",record,commentaryKey());status(`Commentary notes saved locally for ${ref}.`);
}
async function loadCommentary(){
 const ref=$("commentaryRef").value.trim();if(!ref){status("Enter a passage reference before loading commentary.");return;}
 const record=await storeGet("data",commentaryKey());
 $("commentarySource").value=record?.source||"";$("commentaryNotes").value=record?.notes||"";
 status(record?`Saved commentary loaded for ${ref}.`:`No saved commentary found for ${ref}.`);
}
async function prepareCommentary(){
 const ref=$("commentaryRef").value.trim();if(!ref){status("Enter a passage reference for the commentary study.");return;}
 const passage=getPassage(ref);if(!passage){status("Enter a valid passage reference and make sure the KJV library is installed.");return;}
 const prompt=`Prepare a careful verse-by-verse Bible commentary on ${ref} using the KJV and grammatical-historical method. Establish the human author's intended meaning before theological synthesis or application.\n\nKJV TEXT:\n${passage.text}\n\nSTUDY FRAMEWORK:\n${profileText()}\n\nSOURCE / USER NOTES (evaluate, do not assume):\nSource: ${$("commentarySource").value.trim()||"No commentary source supplied"}\n${$("commentaryNotes").value.trim()||"No user commentary notes supplied"}\n\nBUILT-IN GARNER–HOWES SOURCE EXCERPTS (only if loaded for this passage; evaluate critically):\n${builtInCommentaryPromptText||"No built-in Garner–Howes excerpts selected."}\n\nREQUIRED COMMENTARY FORMAT:\n1. Passage boundaries and immediate literary context.\n2. Author, audience, historical setting, and purpose; label uncertainty and do not invent historical details.\n3. Verse-by-verse explanation grounded in the KJV text.\n4. Grammar, syntax, key words, and Greek/Hebrew observations only when supported by identifiable source data; do not invent forms, parsing, or lexical definitions.\n5. Cross-references with an explanation of their relevance.\n6. Doctrinal implications, distinguishing explicit statements, necessary implications, and interpretive inferences.\n7. Fair treatment of significant alternative interpretations.\n8. Practical application clearly distinguished from original meaning.\n9. List sources actually consulted; never fabricate quotations, page numbers, citations, or commentator attributions.\n\nDo not reproduce copyrighted commentary text at length. Summarize in original words and identify sources.`;
 $("chatgptPrompt").value=prompt;document.querySelector('[data-tab="chatgpt"]').click();status("Commentary prompt prepared. Review it, then copy and open ChatGPT.");
}
function initTabs(){
 document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id===btn.dataset.tab));}));
}

function analyzerRefParts(ref){
 const m=String(ref||"").trim().match(/^(.+?)\s+(\d+)(?::(\d+)(?:\s*[-–]\s*(\d+))?)?$/);
 if(!m)return null;
 const book=findBookByName(m[1]);if(!book)return null;
 const chapter=Number(m[2]),start=Number(m[3]||1);
 if(chapter<1||chapter>book[2]||start<1)return null;
 let end=Number(m[4]||(m[3]?start:0));
 if(!end){
  const idx=BOOKS.findIndex(b=>b[0]===book[0]),source=idx<39?orderedHebrew:orderedGreek;
  const keyPrefix=`${book[0]} ${chapter}:`;
  const indexed=source?.verses?Object.keys(source.verses).filter(k=>k.startsWith(keyPrefix)).map(k=>Number(k.slice(keyPrefix.length))).filter(Number.isFinite):[];
  const verses=chapterVerses(book[0],chapter);
  end=verses?.length||Math.max(0,...indexed);
 }
 if(!end||end<start)return null;
 return {book,chapter,start,end};
}
function getOriginalVerseWords(code,chapter,verse){
 const idx=BOOKS.findIndex(b=>b[0]===code),isOT=idx>=0&&idx<39;
 const data=isOT?orderedHebrew:orderedGreek;
 return {language:isOT?"Hebrew":"Greek",words:data?.verses?.[`${code} ${chapter}:${verse}`]||[],data};
}
function originalWordReport(parsed){
 const idx=BOOKS.findIndex(b=>b[0]===parsed.book[0]),isOT=idx<39,language=isOT?"Hebrew":"Greek";
 const source=isOT?orderedHebrew:orderedGreek;
 if(!source?.verses)return {language,report:`${language} ordered text is not installed in this browser. Open KJV Bible and install the ${language==="Greek"?"Ordered Greek NT":"Ordered Hebrew OT"} text, then run the analysis again.`,count:0};
 const lines=[];let total=0,missing=0;
 for(let v=parsed.start;v<=parsed.end;v++){
  const words=source.verses[`${parsed.book[0]} ${parsed.chapter}:${v}`]||[];
  if(!words.length){missing++;lines.push(`${parsed.book[1]} ${parsed.chapter}:${v} — no word records supplied for this verse.`);continue;}
  total+=words.length;
  lines.push(`${parsed.book[1]} ${parsed.chapter}:${v}`);
  words.forEach((w,i)=>{
   const fields=[
    `Form: ${w.form||"not supplied"}`,
    `Transliteration: ${w.transliteration||"not supplied"}`,
    `English alignment: ${w.translation||"not supplied"}`,
    `Lemma: ${w.lemma||"not supplied"}`,
    `Strong's: ${w.strongs||w.simpleStrongs||"not supplied"}`,
    `Morphology code: ${w.morphology||"not supplied"}`,
    `Gloss: ${w.gloss||"not supplied"}`,
    `Editions: ${w.editions||"not supplied"}`,
    `Variants: ${w.variants||"none recorded in this entry"}`
   ];
   lines.push(`  ${i+1}. ${fields.join(" | ")}`);
  });
 }
 const basis=source.textualBasis||source.datasetName||"STEPBible ordered text dataset";
 return {language,count:total,report:`${language} ordered-text source: ${source.source||"STEPBible"}\nDataset: ${source.datasetName||"not supplied"} ${source.datasetVersion||""}\nTextual basis: ${basis}\n${total} word records; ${missing} verse(s) without records.\n\n${lines.join("\n")}`};
}
function repeatedTerms(text){
 const stop=new Set(("the and that with from this they their them then when were have hath unto upon into which shall there what where why how who whom whose said saith was are for not but all out his her she him you your our").split(" "));
 const words=(String(text).toLowerCase().match(/[a-z']{3,}/g)||[]).filter(w=>!stop.has(w));
 const counts=new Map();words.forEach(w=>counts.set(w,(counts.get(w)||0)+1));
 return [...counts.entries()].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>`${x[0]} (${x[1]})`);
}
function buildThirteenObservations(parsed,passageText,original){
 const book=parsed.book[1],ch=parsed.chapter,all=chapterVerses(parsed.book[0],ch)||[];
 const prev=parsed.start>1?`${book} ${ch}:${parsed.start-1} ${all[parsed.start-2]}`:"No preceding verse is included in the same chapter data.";
 const next=parsed.end<all.length?`${book} ${ch}:${parsed.end+1} ${all[parsed.end]}`:"No following verse is included in the same chapter data.";
 const terms=repeatedTerms(passageText);
 const lines=[
  `Passage evidence: ${passageText}\nThe selected verses do not always identify the human author or full audience. Check the book's introduction and literary context before naming them.`,
  `Direct observation: ${passageText}\nSummarize the main action/teaching from these verses; distinguish explicit statements from inference.`,
  `The reference identifies ${book} ${ch}:${parsed.start}${parsed.end!==parsed.start?"-"+parsed.end:""}. The verses alone do not establish the full historical or redemptive-historical date. Consult the book's historical setting.`,
  `The text reference is ${book} ${ch}. The selected verses may name places; do not infer an unmentioned geographic setting. Consult the surrounding narrative/letter context.`,
  `Purpose must be established from the author's stated purpose and the argument around this passage. The selected verses alone may not state why the whole passage or book was written.`,
  `Observable structure: ${parsed.end-parsed.start+1} verse(s) selected. Examine sentence boundaries, conjunctions, parallelism, contrasts, commands, and rhetorical movement in the full literary unit; verse divisions are not necessarily sentence divisions.`,
  `Repeated English terms in this selection: ${terms.length?terms.join(", "):"No repeated content terms detected by the simple English-word count."} Also inspect commands, promises, contrasts, key phrases, and repetitions manually.`,
  `Original-language data: ${original.count?`${original.count} ${original.language} word records are listed below.`:"No original-language word records are currently available."} Morphology codes are reproduced as source codes; this analyzer does not automatically parse clauses or assign syntactical functions.`,
  `Immediate context (same chapter):\nBefore: ${prev}\nAfter: ${next}\nRead the whole paragraph and chapter; these adjacent verses alone may not define the complete unit.`,
  `Historical/cultural background is not established by the KJV verse text or word-index alone. Verify any proposed background with reliable, cited historical and linguistic sources; mark uncertain claims as uncertain.`,
  `Book-wide theme and canonical relationships require reading the book in context and comparing relevant Scripture. No cross-reference conclusion is asserted automatically by this analyzer.`,
  `Doctrinal conclusions require grammatical-historical interpretation of the whole unit and canonical context. The analyzer does not assign a doctrinal position or label a view as rejected without textual demonstration.`,
  `Provisional authorial point: summarize only what the selected verses explicitly communicate, then verify it against the paragraph, chapter, and book. Application should follow the established meaning and be appropriate to believers and the church; it is not generated as a substitute for exegesis.`
 ];
 return QUESTIONS.map((q,i)=>`${i+1}. ${q}\n${lines[i]}`).join("\n\n");
}
async function runLanguageAnalysis(){
 const ref=$("languageRef").value.trim(),scope=$("languageScope").value,parsed=analyzerRefParts(ref);
 if(!parsed){$("languageAnalysisStatus").textContent="Enter a valid reference, for example Matthew 9:35-38 or Genesis 1:1-3. For a whole chapter, use a reference such as Matthew 9.";return;}
 const passage=scope==="original"?null:getPassage(ref);
 if(scope!=="original"&&!passage){$("languageAnalysisStatus").textContent="The KJV passage is unavailable. Download/import the KJV library and check the book, chapter, and verse range.";return;}
 const original=originalWordReport(parsed);
 const observation=passage?buildThirteenObservations(parsed,passage.text,original):"";
 const output=[];
 output.push(`BIBLICAL EXEGESIS & ORIGINAL-LANGUAGE REPORT\nReference: ${ref}\nPrimary English text: KJV when included\nMethod: Grammatical-historical; source data separated from interpretation\n`);
 if(scope!=="original")output.push(`KJV PASSAGE\n${passage.text}\n\nTHE 13 EXEGESIS QUESTIONS\n${observation}`);
 if(scope!=="questions")output.push(`ORIGINAL-LANGUAGE TEXT ANALYZER\n${original.language} · ${original.count} word records\n${original.report}`);
 output.push(`\nLIMITATIONS\nThis report is a data-backed observation aid, not a completed exegesis. It does not invent author, audience, date, geography, cultural background, parsing expansions, clause syntax, lexical definitions, manuscript conclusions, or doctrinal judgments. Verify these from reliable sources and the full literary context.`);
 const text=output.join("\n\n"+("—".repeat(24))+"\n\n");
 $("languageAnalysisText").value=text;
 $("languageAnalysisOutput").innerHTML=`<h3>${escapeHTML(ref)}</h3><p class="muted">${passage?"KJV passage loaded · ":""}${original.count} ${original.language} word records ${original.count?"found":"not available"}</p><pre class="analysis-pre">${escapeHTML(text)}</pre>`;
 $("languageAnalysisStatus").textContent="Analysis generated from the locally installed KJV and available STEPBible ordered-text records. Review limitations and verify context before drawing conclusions.";
 status("Passage analysis generated for "+ref+".");
}
function initEvents(){
 $("runLanguageAnalysis").addEventListener("click",runLanguageAnalysis);
 $("languageRef").addEventListener("keydown",e=>{if(e.key==="Enter")runLanguageAnalysis();});
 $("copyLanguageAnalysis").addEventListener("click",()=>copyText($("languageAnalysisText").value));
 $("sendLanguageAnalysis").addEventListener("click",()=>handoff($("languageAnalysisText").value));
 $("downloadBible").addEventListener("click",downloadBible);
 $("downloadADB").addEventListener("click",downloadADB);
 $("installGreekText").addEventListener("click",()=>installOrderedText("Greek"));
 $("installHebrewText").addEventListener("click",()=>installOrderedText("Hebrew"));
 $("readerMode").addEventListener("change",loadChapter);
 $("contextStudy").addEventListener("click",prepareContextStudy);
 $("prepareCommentary").addEventListener("click",prepareCommentary);
 $("loadGarnerHowes").addEventListener("click",searchGarnerHowes);
 $("clearGarnerHowes").addEventListener("click",clearGarnerHowes);
 $("saveCommentary").addEventListener("click",saveCommentary);
 $("loadCommentary").addEventListener("click",loadCommentary);
 $("commentaryRef").addEventListener("change",()=>{builtInCommentaryPromptText="";$("garnerHowesResults").innerHTML="<p class='muted'>Reference changed. Search again to load commentary for this passage.</p>";loadCommentary();});
 $("speakCommentary").addEventListener("click",()=>speakText([builtInCommentaryPromptText,$("commentaryNotes").value].filter(Boolean).join("\n\n"),$("commentaryVoiceLang").value));
 $("stopVoice").addEventListener("click",()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();status("Voice playback stopped.");});
 $("saveContextNotes").addEventListener("click",saveContextNotes);
 $("loadContextNotes").addEventListener("click",loadContextNotes);
 $("contextRef").addEventListener("change",loadContextNotes);
 $("chapterView").addEventListener("click",e=>{const b=e.target.closest("[data-reader-word]");if(b)showOrderedWordDetail(Number(b.dataset.readerWord));});
 $("concLoadBundled").addEventListener("click",loadBundledConcordance);
 $("concImportBtn").addEventListener("click",()=>$("concImportFile").click());
 $("concImportFile").addEventListener("change",e=>{if(e.target.files[0])importConcordance(e.target.files[0]);});
 $("concFind").addEventListener("click",searchConcordance);
 $("concSearch").addEventListener("keydown",e=>{if(e.key==="Enter")searchConcordance();});
 $("concExportFormat").addEventListener("click",downloadConcordanceFormat);
 $("concResults").addEventListener("click",e=>{const b=e.target.closest("[data-conc-index]");if(b)showConcordanceDetail(Number(b.dataset.concIndex));});
 $("importBibleBtn").addEventListener("click",()=>$("importBibleFile").click());
 $("importBibleFile").addEventListener("change",e=>{if(e.target.files[0])importBible(e.target.files[0]);});
 $("loadChapter").addEventListener("click",loadChapter);
 $("bookSelect").addEventListener("change",()=>{$("chapterInput").value=1;loadChapter();});
 $("bibleSearch").addEventListener("input",runSearch);
 $("bibleResults").addEventListener("click",e=>{const b=e.target.closest("[data-ref]");if(b){$("studyRef").value=b.dataset.ref;$("studyText").value=getPassage(b.dataset.ref)?.text||b.parentElement.innerText;document.querySelector('[data-tab="study"]').click();}});
 $("buildPrompt").addEventListener("click",()=>setOutput("promptOutput",buildStudyPrompt()));
 $("autoAnswerQuestions").addEventListener("click",generateQuestionAnswers);
 $("studyText").addEventListener("change",()=>{if($("studyText").value.trim())generateQuestionAnswers();});
 $("saveStudy").addEventListener("click",saveStudy);$("exportTxt").addEventListener("click",exportCurrent);
 $("copyPrompt").addEventListener("click",()=>handoff($("promptOutput").value||buildStudyPrompt()));
 $("copyOnly").addEventListener("click",()=>copyText($("promptOutput").value||buildStudyPrompt()));
 $("prepareChatGPT").addEventListener("click",()=>{
  const type=$("chatPromptType").value;
  const prompts={study:buildStudyPrompt(),word:wordPrompt(),doctrine:doctrinePrompt(),sermon:sermonPrompt()};
  $("chatgptPrompt").value=prompts[type]||buildStudyPrompt();
  status("ChatGPT prompt prepared. Review it before copying.");
 });
 $("copyOpenChatGPT").addEventListener("click",()=>{
  const value=$("chatgptPrompt").value||buildStudyPrompt();
  $("chatgptPrompt").value=value;
  handoff(value);
 });
 $("copyChatGPTOnly").addEventListener("click",()=>{
  const value=$("chatgptPrompt").value||buildStudyPrompt();
  $("chatgptPrompt").value=value;
  copyText(value);
 });
 $("questionsToPrompt").addEventListener("click",()=>{setOutput("promptOutput",buildStudyPrompt());document.querySelector('[data-tab="study"]').click();});
 $("wordPrompt").addEventListener("click",()=>setOutput("wordOutput",wordPrompt()));
 $("copyWordPrompt").addEventListener("click",()=>copyText($("wordOutput").value||wordPrompt()));
 $("doctrinePrompt").addEventListener("click",()=>setOutput("doctrineOutput",doctrinePrompt()));
 $("copyDoctrinePrompt").addEventListener("click",()=>copyText($("doctrineOutput").value||doctrinePrompt()));
 $("sermonPrompt").addEventListener("click",()=>setOutput("sermonOutput",sermonPrompt()));
 $("copySermonPrompt").addEventListener("click",()=>copyText($("sermonOutput").value||sermonPrompt()));
 $("saveProfile").addEventListener("click",saveProfile);
 $("exportAll").addEventListener("click",exportAll);
 $("importStudiesBtn").addEventListener("click",()=>$("importStudiesFile").click());
 $("importStudiesFile").addEventListener("change",e=>{if(e.target.files[0])importStudies(e.target.files[0]);});
 $("savedList").addEventListener("click",async e=>{const o=e.target.closest("[data-open]"),d=e.target.closest("[data-delete]");if(o){const s=(await storeAll("studies")).find(x=>String(x.id)===o.dataset.open);if(s)loadStudy(s);}if(d){const tx=db.transaction("studies","readwrite");tx.objectStore("studies").delete(Number(d.dataset.delete));tx.oncomplete=renderSaved;}});
}
async function init(){
 try{
  if(!("indexedDB" in window))throw new Error("This browser does not support IndexedDB.");
  await openDB();fillQuestions();initTabs();initEvents();await loadProfile();await loadConcordance();await loadOrderedText();await renderSaved();
  const hasBible=await loadBibleFromDB();await loadADBFromDB();if(hasBible){afterBibleReady();status("KJV library loaded from this device. Offline reading is ready.");}
  else status("Ready. Download the KJV library once to enable offline Bible reading.");
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
 }catch(e){status("Startup error: "+e.message);}
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").classList.remove("hidden");});
$("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").classList.add("hidden");});
init();
})();