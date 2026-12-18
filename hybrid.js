(() => {
"use strict";
const KEY="rion_detective_hybrid_v1";
const places=[
 {id:"station",name:"横浜駅",area:"都市の玄関口",desc:"人の流れが絶えない。聞き込みや街の噂を集めやすい。",event:"駅前で落とし物の相談を受けた。持ち主の特徴を聞き、手帳に記録した。"},
 {id:"minatomirai",name:"みなとみらい",area:"湾岸エリア",desc:"オフィスと観光地が並ぶ。仕事帰りの目撃情報が集まる。",event:"遊歩道で不審な封筒を見つけた。中身は空だが、封筒の端に青い繊維が付着している。"},
 {id:"sakuragi",name:"桜木町",area:"駅前・高架下",desc:"古い街並みと新しい店が混ざる。",event:"古書店の店主が、最近この辺りで同じ人物を何度も見たと話してくれた。"},
 {id:"kannai",name:"関内",area:"官庁・オフィス街",desc:"記録や書類に関係する手がかりが見つかるかもしれない。",event:"喫茶店で、数日前に忘れられたメモの話を聞いた。"},
 {id:"yamashita",name:"山下公園",area:"海沿い",desc:"静かな海辺。観察と考察に向いている。",event:"ベンチの近くで、時刻が書かれた小さな紙片を発見した。"},
 {id:"redbrick",name:"赤レンガ倉庫",area:"観光・イベント",desc:"人が多く、目撃情報が交差する。",event:"イベントスタッフから、閉場後に落とし物を探す人がいたと聞いた。"},
 {id:"china",name:"中華街",area:"商店街",desc:"店主や常連客との会話から情報を集めよう。",event:"店主が、青い傘を持った客の忘れ物を預かっている。"},
 {id:"osanbashi",name:"大さん橋",area:"港・展望デッキ",desc:"港を一望できる。遠くからの観察に適した場所。",event:"海側のデッキで、同じ時刻に現れる人物の目撃談を得た。"}
];
const cases=[
 {id:"001",title:"青い封筒の行方",level:"初級",brief:"みなとみらい周辺で見つかった空の封筒。誰が、何のために置いたのか。",clues:[{place:"minatomirai",text:"封筒の端に青い繊維が付着している。"}, {place:"kannai",text:"メモの紙質が、関内の文具店で扱う限定品と一致する。"}, {place:"china",text:"青い傘の客が、封筒を探していたという証言。"}],answer:"封筒を探していた青い傘の客が、関内で書いたメモを落とした。",witness:{place:"china",question:"青い傘の客について詳しく聞く",choices:["客は封筒を探していた。傘の柄には白いテープが巻かれていた。","客は展示カタログを探していた。","客は昨日ではなく一週間前に来た。"],correct:0},solved:false},
 {id:"002",title:"消えた展示カタログ",level:"初級",brief:"赤レンガ倉庫のイベントで、展示カタログが一冊見当たらない。",clues:[{place:"redbrick",text:"閉場後、スタッフがカタログを抱えた人物を見た。"}, {place:"sakuragi",text:"古書店主が、同じ表紙のカタログを探す客を覚えている。"}, {place:"station",text:"駅の案内所に、カタログの落とし物が届けられている。"}],answer:"持ち出されたのではなく、駅の案内所に落とし物として届けられていた。",witness:{place:"station",question:"カタログの届け出について聞く",choices:["案内所には届いていない。","閉場後に来場者が届け、受付時刻も記録されている。","スタッフが自宅へ持ち帰った。"],correct:1},solved:false},
 {id:"003",title:"港の目撃時刻",level:"中級",brief:"大さん橋で寄せられた目撃情報。時刻の食い違いを整理しよう。",clues:[{place:"osanbashi",text:"目撃者は夕方の港で同じ人物を見た。"}, {place:"yamashita",text:"紙片には目撃証言より30分早い時刻が記されている。"}, {place:"minatomirai",text:"遊歩道のイベント記録に、時刻を裏付ける記載がある。"}],answer:"紙片の時刻とイベント記録を照合すると、目撃時刻の記憶違いが分かる。",witness:{place:"osanbashi",question:"目撃時刻について詳しく聞く",choices:["目撃者は時計を見ず、船の汽笛を基準に時刻を推測した。","目撃者は正確な時刻を写真に残した。","目撃者はその日は港に来ていない。"],correct:0},solved:false}
];
let data;
try{data=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){data=null}
if(!data)data={day:1,hour:9,fuel:100,condition:100,weather:"晴れ",talked:[],visits:[],events:0,activeCase:"001",progress:{},solved:[],logs:[],current:"office"};
data.hour=data.hour??9;data.fuel=data.fuel??100;data.condition=data.condition??100;data.weather=data.weather||"晴れ";data.talked=data.talked||[];data.interviews=data.interviews||{};
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function persist(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function note(s){data.logs.unshift("DAY "+data.day+"｜"+s);data.logs=data.logs.slice(0,30)}
function caseProgress(c){return data.progress[c.id]||(data.progress[c.id]=[])}
function visit(id,byCar){
 const p=places.find(x=>x.id===id);if(!p)return;
 if(byCar){if(data.fuel<8){$("hlLocationResult").textContent="燃料が足りません。事務所で給油してください。";return}data.fuel-=8;data.condition=Math.max(0,data.condition-1)}
 data.current=id;advanceTime(byCar?2:1);if(!data.visits.includes(id))data.visits.push(id);
 let msg=p.event;
 const c=cases.find(x=>x.id===data.activeCase&&!x.solved);
 if(c){const clue=c.clues.find(x=>x.place===id&&!caseProgress(c).includes(x.place));if(clue){caseProgress(c).push(id);msg+="【事件 "+c.id+" の証拠】"+clue.text;}}
 data.events++;note(p.name+"を探索。"+msg);$("hlLocationResult").textContent=msg;persist();
}
function advanceTime(hours){data.hour+=hours;while(data.hour>=24){data.hour-=24;data.day++}const weather=["晴れ","くもり","小雨","雨"];data.weather=weather[(data.day+Math.floor(data.hour/6))%weather.length]}
function talkNpc(){
 const p=places.find(x=>x.id===data.current);if(!p)return;
 const c=cases.find(x=>x.id===data.activeCase&&!data.solved.includes(x.id));
 const witness=c&&c.witness&&c.witness.place===p.id?c.witness:null;
 if(!witness){const general={station:"駅員「落とし物は案内所に届くことが多いですよ。」",minatomirai:"警備員「遊歩道の清掃記録なら管理室にあります。」",sakuragi:"古書店主「記録と照合するのが大切だよ。」",kannai:"喫茶店員「この辺りの文具店は紙の種類に詳しいですよ。」",yamashita:"散歩中の人「海風が強い日は紙片が飛ばされやすいですね。」",redbrick:"イベント係員「閉場後の忘れ物は受付に集める決まりです。」",china:"店主「青い傘のお客さんなら、忘れ物を探していましたよ。」",osanbashi:"案内スタッフ「展望デッキの時計は正確です。」"};const msg=general[p.id]||"周囲の人に話を聞いた。";note(p.name+"で周辺情報を聞いた。");persist();$("hlNpcResult").textContent=msg;return;}
 const done=(data.interviews[c.id]||[]).includes(p.id);
 note(p.name+"で聞き込みを開始。");persist();
 const result=$("hlNpcResult");if(result)result.innerHTML="<b>"+esc(witness.question)+"</b><p>"+(done?"この証言は記録済みです。":"質問を選んで証言を確認してください。")+"</p>"+(done?"":witness.choices.map((v,n)=>'<button class="npc-choice" onclick="hybridNpcChoice('+n+')">'+esc(v)+'</button>').join(""));
}
function chooseNpcTopic(index){
 const p=places.find(x=>x.id===data.current);const c=cases.find(x=>x.id===data.activeCase&&!data.solved.includes(x.id));
 if(!p||!c||!c.witness||c.witness.place!==p.id)return;
 if(!data.interviews[c.id])data.interviews[c.id]=[];
 if(data.interviews[c.id].includes(p.id))return;
 let response;
 if(index===c.witness.correct){data.interviews[c.id].push(p.id);data.events++;note("証言を記録："+c.title+"／"+c.witness.choices[index]);response="証言を記録しました。事件ボードで確認できます。";}
 else{response="その話は今回の記録と一致しないようです。別の証言を確認しましょう。";}
 persist();const result=$("hlNpcResult");if(result)result.textContent=response;
}
function refuel(){data.fuel=100;note("事務所でUNIT-01に給油した。");persist();$("hlLocationResult").textContent="給油完了。燃料が満タンになりました。"}
function acceptCase(id){const c=cases.find(x=>x.id===id);if(!c||data.solved.includes(id))return;data.activeCase=id;note("事件「"+c.title+"」の調査を開始。");persist()}
function conclude(id){
 const c=cases.find(x=>x.id===id);if(!c)return;
 const got=caseProgress(c);
 if(got.length<c.clues.length){$("hlRion").textContent="まだ証拠が足りません。必要な場所をすべて調査してから推理しましょう。";return}if(!c.witness||(data.interviews[c.id]||[]).indexOf(c.witness.place)<0){$("hlRion").textContent="現場の証拠は揃いました。最後に関係者への聞き込みを行い、証言を記録しましょう。";return}
 const options=[c.answer,"現時点の証拠だけでは結論を出せない。追加の聞き込みが必要だ。","別々の出来事であり、互いに関係はない。"];
 const box=$("hlDeduction");
 box.innerHTML="<h3>最終推理｜"+esc(c.title)+"</h3><p>集めた証拠をもとに、最も妥当な結論を選んでください。</p>"+options.map((v,i)=>'<button class="deduction-choice" onclick="hybridChoose('+JSON.stringify(id)+','+i+')">'+esc(v)+'</button>').join("");
 box.classList.remove("hidden");box.scrollIntoView({behavior:"smooth",block:"center"});
}
function chooseDeduction(id,index){
 const c=cases.find(x=>x.id===id);if(!c||data.solved.includes(id))return;
 if(index!==0){$("hlRion").textContent="その結論を裏付ける証拠はまだ不足しています。手がかりを読み直して、別の推理を試しましょう。";return}
 data.solved.push(id);note("事件「"+c.title+"」を推理で解決。報酬を獲得。");
 data.activeCase=cases.find(x=>!data.solved.includes(x.id))?.id||"";
 $("hlDeduction").classList.add("hidden");$("hlRion").textContent="事件解決です。証拠を正しく結び付けられました。";persist();
}
window.hybridTalk=function(){
 const c=cases.find(x=>x.id===data.activeCase);
 let msg="「まずは気になる場所を一つ選んで、現地の様子を確かめましょう。」";
 if(c){const next=c.clues.find(x=>!caseProgress(c).includes(x.place));msg=next?"「『"+c.title+"』なら、次は"+places.find(p=>p.id===next.place).name+"を調べると手がかりがありそうです。答えを急がず、証拠を揃えましょう。」":"「『"+c.title+"』の証拠は揃いました。事件ボードで報告内容を確認しましょう。」"}
 if(data.current!=="office")msg="「"+places.find(p=>p.id===data.current).name+"での調査、お疲れさまです。」"+msg;
 $("hlRion").textContent=msg;note("理諳に相談した。");persist()
};
window.hybridRest=function(){data.current="office";data.day++;note("事務所に帰還。資料を整理して次の行動に備えた。");persist();$("hlLocationResult").textContent="事務所に戻りました。ひと息ついて、次の行動を選びましょう。"};
function render(){
 if(!$("hlLocations"))return;
 $("hlDay").textContent="DAY "+data.day+" · "+String(data.hour).padStart(2,"0")+":00";$("hlVisits").textContent=data.visits.length;$("hlCases").textContent=cases.filter(c=>!data.solved.includes(c.id)).length;$("hlEvents").textContent=data.events;$("hlWeather").textContent=data.weather;$("hlFuel").textContent=data.fuel+"%";$("hlCondition").textContent=data.condition+"%";
 $("hlLocations").innerHTML=places.map(p=>'<div class="card pad"><b>'+esc(p.name)+'</b><div class="muted">'+esc(p.area)+'</div><p>'+esc(p.desc)+'</p><button onclick="hybridVisit('+JSON.stringify(p.id)+')">ここを探索</button></div>').join("");
 document.querySelectorAll("#hlLocations .card").forEach((card,index)=>{
  if(card.querySelector(".car-travel"))return;
  const p=places[index];if(!p)return;
  const b=document.createElement("button");b.className="secondary car-travel";b.textContent="UNIT-01で移動";b.onclick=()=>visit(p.id,true);card.appendChild(b);
 });
 $("hlCaseBoard").innerHTML=cases.map(c=>{const got=caseProgress(c).length;const done=data.solved.includes(c.id);return '<div class="card pad"><div class="row"><b>CASE '+c.id+'｜'+esc(c.title)+'</b><span class="tag">'+(done?"解決":esc(c.level))+'</span></div><p>'+esc(c.brief)+'</p><p class="muted">証拠 '+got+'/'+c.clues.length+' 件 · 聞き込み '+((data.interviews[c.id]||[]).includes(c.witness?.place)?"済":"未")+'</p>'+(done?'<p>解決済み</p>':'<div class="muted">'+c.clues.map(x=>(got&&caseProgress(c).includes(x.place)?"✓ ":"○ ")+esc(places.find(p=>p.id===x.place).name)).join("　")+'</div><div class="btnrow"><button onclick="hybridAccept('+JSON.stringify(c.id)+')">この事件を担当</button><button class="secondary" onclick="hybridConclude('+JSON.stringify(c.id)+')">事件を報告</button></div>')+'</div>'}).join("");
 const here=places.find(p=>p.id===data.current);$("hlNpcPanel").innerHTML=here?"<b>現地の人物｜"+esc(here.name)+"</b><p>周辺の人物に話を聞いて、情報を集めよう。</p><button onclick=\"hybridTalkNpc()\">人物に話を聞く</button><div id=\"hlNpcResult\" class=\"dialog\"></div>":"事務所にいます。行き先を選ぶと、現地の人物と会話できます。";$("hlLog").innerHTML=data.logs.length?data.logs.map(x=>'<div class="muted">'+esc(x)+'</div>').join(""):'<p class="muted">まだ活動記録はありません。</p>';
}
window.hybridVisit=(id)=>visit(id,false);window.hybridDriveVisit=(id)=>visit(id,true);window.hybridTalkNpc=talkNpc;window.hybridNpcChoice=chooseNpcTopic;window.hybridRefuel=refuel;window.hybridAccept=acceptCase;window.hybridConclude=conclude;window.hybridChoose=chooseDeduction;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
})();
