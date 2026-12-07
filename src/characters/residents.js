'use strict';
const NPC_IDLE={manager:'「我以前送信，現在送包裹。怎麼退休了還是在幫大家找東西。」',uncle:'「這棟樓我住了三十年，閉著眼睛都知道哪扇門是誰家。今天可不能閉著眼走。」',aunt:'「我兒子總說我想太多。其實我只是想知道他吃飯了沒有。」',kid:'「我把今天的事都畫下來，媽媽看到就會知道我在這裡。」',gamer:'「現實副本沒有存檔點。希望下一關可以有熱水。」',volunteer:'「先照顧好自己。等我換班，也想打個電話回家。」',nurse:'「你不用忍著不舒服。有需要就告訴我，這不是比誰能撐。」',supply:'「每一批物資都在登記。先說你的需求，不用不好意思。」',reg:'「我先記下聯絡方式；不必因為證件沒帶就不敢來。」',notice:'公告上的時間正在更新。',rest:'休息區有居民坐著等候。'};
function deathArt(){let cv=document.createElement('canvas');cv.width=280;cv.height=80;let c=cv.getContext('2d'),p=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};p(0,0,280,80,'#17232d');for(let i=0;i<8;i++){p(i*35,0,2,80,'#25333b')}p(110,4,60,72,'#35444a');p(114,8,52,64,'#0e1a23');p(119,12,42,3,'#ab9e80');p(119,15,42,3,'#526367');p(140,18,1,42,'#35444a');p(133,37,3,4,'#b5a88a');p(174,61,60,3,'#30414a');p(34,62,72,3,'#30414a');p(22,13,42,20,'#303d45');p(25,16,36,14,'#121c25');c.fillStyle='#ab9082';c.font='bold 12px monospace';c.fillText('—:—',28,27);return cv.toDataURL()}
const PORTRAITS={};function portrait(id){if(PORTRAITS[id])return PORTRAITS[id];let cv=document.createElement('canvas');cv.width=cv.height=32;let c=cv.getContext('2d'),p=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)},col=PERSON[id]?.[1]||'#809b92',hair=id==='uncle'?'#aab4ad':id==='kid'?'#593d35':id==='aunt'?'#65423b':'#37454b';p(0,0,32,32,'#31474d');p(4,23,24,9,col);p(8,5,16,20,'#27353e');p(9,6,14,10,hair);p(10,13,12,10,'#dbb38d');p(12,15,2,2,'#293b44');p(18,15,2,2,'#293b44');p(14,20,4,1,'#98695e');if(id==='uncle'){p(10,14,5,1,'#6c7776');p(17,14,5,1,'#6c7776')}if(id==='kid')p(22,8,4,4,'#ecbd72');if(id==='nurse')p(12,5,8,3,'#e5e8dc');if(id==='manager')p(7,5,18,4,'#bda67d');return PORTRAITS[id]=cv.toDataURL()}

// v0.6 — optional character arcs and state-aware epilogues.
const CHARACTERS={
 manager:{role:'周建國・64 歲・退休郵差',trait:'總想親耳聽到每一戶的回應。第一次把住戶簿交出去時，他的手還扣著封面。',object:'折角的住戶簿與短鉛筆',idle:['「以前送信怕漏一戶，退休了還是這個毛病。」','他把鑰匙放回口袋，確認同事是否已接手。']},
 uncle:{role:'陳明德・73 歲・退休計程車司機',trait:'知道城市的每條舊街名，卻不習慣開口求助。妻子過世八年。',object:'妻子的淡水合照',idle:['「以前載客，三句話就能找到路。今天還是得請人帶路。」','他用袖口擦了擦相片。']},
 aunt:{role:'林秀芬・49 歲・便當店老闆娘',trait:'嘴上愛念人，總會多留一份飯。和離家工作的兒子吵了三天。',object:'沒送出去的便當盒',idle:['「我才不是愛念人……你晚餐吃了沒？」','她翻看手機又收起來，怕自己再寫出一長串叮嚀。']},
 kid:{role:'小晴・8 歲・國小二年級',trait:'用畫畫記住地方和人；害怕時會數地磚。',object:'熊熊與折好的畫紙',idle:['「這裡有幾塊藍色磁磚？我數到二十七就忘了。」','她在志工旁邊畫畫，特別在入口上方添了一顆星。']},
 gamer:{role:'陳柏哲・22 歲・大學生',trait:'越不安越愛講遊戲梗，與妹妹為合作遊戲吵過架。',object:'沒存檔的合作遊戲紙條',idle:['「這副本沒有存檔點，也沒有新手禮包，太硬了吧。」','他假裝研究攻略，實際一直看向聯絡服務桌。']},
 volunteer:{role:'許雅雯・35 歲・社區志工',trait:'總是先記下別人的需要，常忘了自己的。',object:'寫滿待辦事項的值班單',idle:['「稍等，我寫一下……奇怪，我剛剛把水放在哪？」','她把名冊交給同事，揉了揉肩膀。']},
 nurse:{role:'周予安・28 歲・護理師',trait:'習慣把照護桌擺在進門就看得見的地方。口袋裡還有一張沒寫完的生日卡。',object:'父親的生日卡',idle:['「先告訴我你哪裡不舒服，不用跟我比誰能忍。」','她檢查交班表，手邊壓著一張沒寫完的生日卡。']},
 reg:{role:'蔡以安・20 歲・登記志工',trait:'第一次參與收容工作，緊張時會把筆蓋開開關關。',object:'改了好幾遍的登記表',idle:['「您好，我是……啊，對不起，先從聯絡需求開始。」','他向資深志工確認流程，妥善收起居民資料。']},
 supply:{role:'張美霞・58 歲・市場雜貨攤老闆',trait:'會心算每箱物資，討厭浪費，也害怕有人因為不好意思而沒領到補給。',object:'畫著格子的庫存簿',idle:['「兩箱半，三十六瓶……慢慢來，先說你的需求。」','她在庫存簿畫了一個圈，和同事核對配發安排。']}
};
PERSON.reg[0]='蔡志工';PERSON.supply[0]='美霞阿姨';
const sf=id=>!!S.flags[id];
const say=(id,fn)=>{byID(id).text=fn};
say('manager',()=> '周管理員蹲在門邊，把住戶簿翻到五樓。「五樓三號的小朋友、四號的陳伯……」他念得像在點名。見你背著包，先把樓梯方向指給你：「我以前送信漏一戶會睡不著；今天可不能讓任何人為了找我耽誤下樓。」');
say('stairsUncle',()=>sf('managerHelp')?'陳伯苦笑：「老周又替我操心了？我以前開夜車，哪條路沒走過。」樓道暗下來，他仍護著胸前的口袋。':'老人扶著欄杆，嘴裡念著「一階、兩階」。他抬頭說：「別看我慢，我以前開計程車的。」他努力不讓自己擋住其他住戶。');
say('phone',()=> '林阿姨打了「你吃飯了嗎」，刪掉，又打「你人在哪」。看見你也在等訊息，她尷尬地笑：「三天前才說不想理他，現在倒希望他趕快回我一句。」手上還提著沒送出去的便當袋。');
say('kidToy',()=>sf('knowKid')?'林阿姨說的小晴就在志工身旁。「二十五、二十六……你知道媽媽會從哪扇門進來嗎？」她畫了兩個入口，卻不知道該把星星畫在哪裡。':'小晴坐在志工旁邊數地磚。「我媽媽知道我在地下室嗎？」她把書包帶捏得皺皺的。你不能替媽媽保證什麼，但可以陪她一會。');
say('gamer',()=> '阿哲盯著完全連不上的遊戲機：「伺服器爆了也就算了，現實世界怎麼沒有重連按鈕？」他指著自己的包，笑說這是全場最爛配裝。笑完後，他小聲問你有沒有收到家人的訊息。');
say('register',()=> '蔡志工把筆蓋開了又關。他看起來跟你年紀差不多，胸前的志工證還很新。「不好意思，我第一次輪這個班。不清楚的我會請前輩確認。」旁邊的資深志工正協助核對。');
say('water',()=> '美霞阿姨一邊核對水箱一邊念：「二十瓶、二十一瓶……我以前在市場數貨明明不會分心。」看見你，她放下筆。「車子晚到了，但我們會照需求配發。你現在有沒有水？」');
say('medical',()=> '小周護理師把交班表移開，露出一張寫著「爸，生日快樂」的卡片。她看一眼，又專心問你：「剛剛撤離有沒有跌倒？先說你的狀況，不用客氣。」');
say('food',()=> '林阿姨掀開空便當盒，笑說以前總嫌兒子吃泡麵。今天輪到她看著泡麵發呆：「有麵沒安全熱水，跟有店面沒瓦斯差不多。」她空出一旁座位。');
say('unclePhoto',()=> (sf('stairsHelp')?'陳伯認出你，從口袋拿出被汗水弄皺的相片。「剛才多虧有人照應。我不肯麻煩人，不是因為勇敢。」':'陳伯望著相片，說那是他和太太第一次去淡水。')+'她過世八年，他還留著她的電話在緊急聯絡人裡。「每次看到那個名字，就不知道怎麼按下刪除。」');
say('auntSon',()=> (sf('contactPlan')?'她認出你幫忙寫的聯絡資料。':'她把便當盒洗乾淨，卻一直沒收起來。')+'手機備忘錄全是沒送出的句子。「我會做三十種便當，偏偏不知道怎麼說一句對不起。」');
say('kidDrawing',()=>sf('bear')?'小晴給熊熊畫了名牌。畫裡有媽媽、志工、一個背著超大包包的人。「你看，我把你畫得比熊還大。」她想請志工收好畫紙，等媽媽來了再看。':'小晴畫了學校、家門口和一個大問號。「媽媽說找不到她就去找穿背心的大人。我有做到喔。」');
say('gamerPromise',()=> (sf('gamerBond')?'阿哲拍了拍旁邊的座位：「你來啦。背包大賽的獎品我想好了。」':'阿哲今天沒急著開玩笑。')+'「我妹以前跟我搶補血道具，昨天還被我嫌雷。現在很想聽她再罵我一次。」');
say('volunteerLetter',()=> (sf('helper')?'許志工把名冊交給同事：「你剛才有幫忙，我終於可以喘一下。」':'許志工第三次經過服務桌，手裡還拿著那杯沒喝完的水。')+'她才發現自己的聯絡欄是空的。「我忙著找別人的家人，忘了留下自己的。」');
say('nurseShift',()=> '小周把交班表收好，生日卡已被壓出折痕。「本來要回家吃蛋糕的。我爸最討厭我忙到不吃飯。」看見你，她又恢復俐落的語氣：「先處理需要照護的事，等交班我再想自己的。」');
const extra=[
 ev('managerHandoff','relief','manager','不必每扇門都自己開',()=>sf('managerCard')?'周管理員認出你手上的聯絡卡。「原來你真的有帶來。」他已把住戶資料交給工作人員，卻下意識又去摸鑰匙。':'周管理員終於坐在椅子上。「我女兒會說，郵差退休還要加班嗎？」他笑了一下。',[
 opt('出示先前的聯絡卡，陪他等同事接班','「這封信總算送到了。」他交出鑰匙，決定先坐下休息。',{trust:6,energy:-2},{requires:'managerCard',rel:{manager:3},flag:'managerHandoff'}),
 opt('提醒他住戶已有工作人員照應','他不太習慣，最後還是把值班簿交給同事。',{trust:4},{rel:{manager:2},flag:'managerHandoff'}),
 opt('讓他完成交接，不打擾','他點頭，寫下下一班的聯絡方式。',{}, {rel:{manager:1}})],'依現場分工互助，避免過度疲勞。',{optional:true}),
 ev('unclePromise','relief','uncle','冰箱上的第二個名字',()=>sf('uncleTrust')?'陳伯拿出先前填的聯絡資料，說工作人員協助他找到親屬的聯絡方式。「回家要把新的緊急聯絡人貼在冰箱上。」':'陳伯從口袋摸出舊名片。「以前乘客總說到了要報平安，現在輪到我自己忘記了。」',[
 opt('用紙本避難資訊示範如何記下集合點與聯絡人','他把紙摺成和相片一樣大小。「下次我會先寫好。」',{trust:7,energy:-2},{need:['contact'],rel:{uncle:3},flag:'unclePromise'}),
 opt('請登記志工協助他更新聯絡方式','他主動拿著紙去詢問。「原來我也可以開口。」',{trust:5},{rel:{uncle:2},flag:'unclePromise'}),
 opt('陪他看看淡水相片','他說那天河風很大，太太還嫌他拍照太慢。',{energy:3},{rel:{uncle:1}})],'預備緊急聯絡資訊，個資交由正式服務人員處理。',{optional:true,after:['unclePhoto']}),
 ev('auntRecipe','relief','aunt','不加蔥的那一份',()=>sf('auntReconcile')?'林阿姨把寫好的話讀了一遍：「這次不問吃飯了。我寫：對不起，等你平安再慢慢說。」她忽然想起兒子不吃蔥，忍不住笑了。':'她把便當盒當寫字板，在紙上寫「等你平安」。她說自己習慣把關心變成命令，想換一種方式。',[
 opt('陪她把簡短訊息交給聯絡服務桌','她沒有再加一長串叮嚀。「這次就這樣，等他方便再回。」',{trust:6,energy:-2},{rel:{aunt:3},flag:'auntRecipe'}),
 opt('分享一份點心，聽她講便當店的趣事','她笑說等安置完成，要請你吃不用加熱的特製便當。',{energy:3,trust:5},{intake:['meal'],need:['snack'],use:['snack'],rel:{aunt:2},flag:'auntRecipe'}),
 opt('讓她自己決定何時送出訊息','她把紙妥善收好，說稍後自己去。',{}, {rel:{aunt:1}})],'尊重當事人意願，透過可靠管道聯絡。',{optional:true,after:['auntSon']}),
 ev('kidPostcard','relief','kid','熊熊也要有名字',()=>sf('kidDrawing')?'小晴在畫紙背面添了志工背心、集合點和熊熊名牌。「我不是迷路，我在等媽媽。」':'小晴想做一張給家人的明信片。「如果媽媽看到，會不會知道我今天也有勇敢一下下？」',[
 opt('一起完成畫紙，交給照顧她的志工','她畫了一顆大星星，說以後要記得集合點。',{trust:7,energy:-2},{rel:{kid:3},flag:'kidPostcard'}),
 opt('讓她給熊熊取名字，請志工保管畫作','她認真地替熊熊取名叫「不會沒電」。',{energy:4,trust:4},{requires:'bear',rel:{kid:2},flag:'kidPostcard'}),
 opt('跟她揮揮手，讓她繼續畫畫','她把紙翻過來，畫了個小笑臉。',{}, {rel:{kid:1}})],'兒童安置及家庭聯絡交由收容工作人員。',{optional:true,after:['kidDrawing','kidReunion']}),
 ev('gamerSave','relief','gamer','下一局一起破關',()=>sf('gamerPromise')?'阿哲攤開紙條。「我把那句你真雷改成：等你平安，下一局我補血。」他在攻略最後一頁畫了兩個玩家。':'阿哲拿著沒電的手機。「以前覺得隊友不夠強就換人。現在知道能一起等到下一關就很好了。」',[
 opt('陪他把短訊息交給聯絡服務人員','他留下聯絡方式，不再反覆消耗手機電力。',{trust:6,energy:-2},{rel:{gamer:3},flag:'gamerSave'}),
 opt('用紙本資料一起做「下次配裝表」','水、照明、聯絡資料寫在最前面，主機被畫在最後。',{energy:5,trust:4},{need:['contact'],rel:{gamer:2},flag:'gamerSave'}),
 opt('跟他一起笑一下這場沒存檔的冒險','他說下次要做個難度低一點的真實人生副本。',{energy:3},{rel:{gamer:1}})],'合理分配物資及通訊電力。',{optional:true,after:['gamerPromise']}),
 ev('volunteerRelay','relief','volunteer','名冊最後一格',()=>sf('volunteerBond')?'許志工在自己的聯絡欄填上家人的姓名。「剛才你提醒我，我才想起我也可以請人幫忙。」':'值班單背面還寫著「回家打電話」。許志工把新的工作留給接班同事，而不是全接下來。',[
 opt('讓接班同事協助，她去辦理家庭聯繫','她終於填了自己的聯絡需求。「謝謝你沒叫我再多撐一下。」',{trust:6},{rel:{volunteer:3},flag:'volunteerRelay'}),
 opt('依現場分工轉告已確認的服務資訊','她交代適合你做的簡單工作，你們沒有越過安全範圍。',{trust:8,energy:-5},{min:{energy:35,health:45},rel:{volunteer:2},flag:'volunteerRelay'}),
 opt('照顧自己的飲食與休息','你在休息區喝了水，也吃了配餐。她鬆一口氣：「這樣就很好。」',{energy:3},{intake:['water','meal'],rel:{volunteer:1}})],'依分工在安全範圍互助，不自行救援。',{optional:true,after:['volunteerLetter']}),
 ev('nurseCake','relief','nurse','沒吹熄的生日蠟燭',()=>sf('nurseTrust')?'小周把先前的照護紀錄交給同事，拿出生日卡。「我爸會問我有沒有吃飯，跟我問你的一模一樣。」':'完成交班的小周才發現父親的未讀訊息。她拿出生日卡，想等有空時報平安。',[
 opt('讓她安心交班，自己依照照護安排休息','她在卡片上補了「等我平安回家再一起吃蛋糕」。',{health:5,trust:4},{rel:{nurse:3},flag:'nurseCake'}),
 opt('自己仍有不適，請接班醫護協助評估','接班醫護確認你的狀況，小周放心離開工作桌。',{health:12,energy:4},{rel:{nurse:2},flag:'nurseCake'}),
 opt('向她道謝，不耽誤下一班工作','她點頭：「你也要記得照顧自己。」',{}, {rel:{nurse:1}})],'有不適應尋求醫療協助，醫護應適當交接。',{optional:true,after:['nurseShift']}),
 ev('regNames','relief','reg','名字不是一張表格',()=>sf('registered')?'蔡志工認出你。他剛填錯一欄，前輩提醒他先確認需求。「我以前以為志工就是幫忙填表，現在每一欄都是一個人在等消息。」':'蔡志工拿著改過的表單向前輩確認流程。他看見有人因為沒帶證件而慌張，想起第一次輪班時自己也怕做錯。',[
 opt('告訴他剛才的協助讓你安心，請他繼續向前輩確認','他不再急著證明自己，安心交給資深同事核對。',{trust:5},{rel:{reg:3},flag:'regNames'}),
 opt('用自己的紙本聯絡資料配合正式核對','他完成核對，把資料交給負責人。',{comm:6,trust:4},{need:['contact'],rel:{reg:2},flag:'regNames'}),
 opt('向他點頭道謝','他收好表單，轉身協助下一位居民。',{}, {rel:{reg:1}})],'依正式程序登記，保護個人資料。',{optional:true,after:['register']}),
 ev('supplyNotebook','relief','supply','最後一欄，不是零',()=> (S.relations.supply||0)>=2?'美霞阿姨說：「你剛才有自備物資，真好。不過需要還是跟我說。」庫存簿最後一欄寫著「待補」。':'美霞阿姨曾遇到颱風後市場供貨延遲。她說：「缺貨先說清楚，比讓大家猜來猜去好。」',[
 opt('依公告核對配發安排，不轉傳未確認的數量','她把已確認的安排記在公佈欄。「不用靠猜，知道怎麼等就好多了。」',{trust:7},{requires:'truth',rel:{supply:3},flag:'supplyNotebook'}),
 opt('詢問正式配發安排，告知實際需求','她核對安排，幫你登記需求，再把簿子交給下一班。',{energy:4,trust:4},{rel:{supply:2},flag:'supplyNotebook'}),
 opt('先休息，等候正式公告','她說有需要再來，不必不好意思。',{}, {rel:{supply:1}})],'依需求及正式安排領取物資。',{optional:true,after:['water','rain']})
];
QUESTS.push(...extra);ARC_IDS.push(...extra.map(e=>e.id));
function addReachablePerson(id,spots){if(objects.some(o=>o.id===id))return;const p=spots.find(([x,y])=>pass(x,y)&&!objects.some(o=>o.x===x&&o.y===y)&&bfs(x,y)!==null);if(p)addNPCs([person(id,p[0],p[1])])}
function characterIdle(id,done){const c=CHARACTERS[id];return c?c.idle[done.length?1:0]:(NPC_IDLE[id]||'請留意工作人員的安排。')}
function characterProfile(id){let c=CHARACTERS[id];return c?'<div class="character-role">'+c.role+' · '+c.object+'</div>':''}
function characterAftermath(id){
 const F=S.flags,R=S.relations[id]||0;
 const lines={
 manager:[F.managerHandoff,'老周把鑰匙交給接班同事，女兒的聯絡需求也已登記。「原來退休真的可以不用自己開每一扇門。」',F.managerCard?'他認出你，謝謝你記得聯絡卡。住戶資料已交給工作人員，他還在學著休息。':'他和同事核對住戶資料，偶爾望向入口。'],
 uncle:[F.unclePromise,'陳伯把新寫的聯絡紙和相片放在一起。「這次冰箱上要多一個名字。謝啦，年輕人。」',F.uncleStory||F.uncleTrust||F.stairsHelp?'他收好相片：「那天有人陪我，心裡就沒那麼慌。」':'他和工作人員確認下一步安置，仍握著相片。'],
 aunt:[F.auntRecipe,'她把簡短訊息留在聯絡服務處。「這次不加一大堆叮嚀。等真的見面，再做不加蔥的便當。」',F.auntReconcile||F.auntBond?'她收好便當盒，等候家人的消息。「有機會來店裡吃飯。」':R>=2?'「地下室那天多虧有人陪我。」':'她整理便當盒，祝你平安。'],
 kid:[F.kidPostcard,F.kidReunion?'小晴在志工身旁向你揮手。家人聯繫已完成。「下次熊熊不用當隊長了！」':'小晴把畫紙交給志工。「這是我今天記住的事。」她仍依安排等候家人。',F.kidReunion?'小晴笑著向你揮手，工作人員已完成家庭聯繫。':F.bear?'她抱著熊熊，在志工身旁等候家人。':'她在志工照顧下安靜畫畫。'],
 gamer:[F.gamerSave,'阿哲收起那張配裝表。「妹妹的消息還要等服務人員確認。不過下一局我一定先當輔助。」',F.gamerPromise?'他拿出聯絡紙條：「不催她回了，等平安再一起玩。」':F.consoleAward?'「最昂貴的磚頭得主！下次先帶水。」':'他坐著等消息，這次沒急著講笑話。'],
 volunteer:[F.volunteerRelay,'許志工收好自己的聯絡單。「以前以為休息是在偷懶。現在知道輪著來，事情才做得下去。」',F.volunteerBond||F.helper?'她向你道謝，終於坐下喝水並留下聯絡需求。':'她和接班同事交接名冊。'],
 nurse:[F.nurseCake,'小周把生日卡放回口袋。「還沒吃到蛋糕，但今天至少有人提醒我休息。」',F.nurseTrust?'她交代你有不適要找接班醫護。':'她剛交班，坐在長椅上等候家庭聯繫。'],
 reg:[F.regNames,'蔡志工扣好筆蓋。「不懂就問不是丟臉。每個名字背後都有人在等。」',R?'他認出你，將資料交給資深志工處理。':'他仍在向同事學習登記與交接。'],
 supply:[F.supplyNotebook,'美霞阿姨寫下「依公告配發」。「不是誰聲音大誰先拿；有需要就說，我們一起核對。」',R?'她清點物資，向你道謝。':'她正核對下一階段補給安排。'],
 family:[F.family,'家人的平安訊息有了回音。你們約好依安置安排再聯絡，不必冒險自行尋找。','聯絡服務人員仍在處理家庭聯繫，你可以留下資料並依安排等候。']
 };
 const l=lines[id];return (l?(l[0]?l[1]:l[2]):'大家正在確認下一步的安置安排。')+(worldAftermath(id)?' '+worldAftermath(id):'')+incidentAftermath(id);
}
// Resident encounters persist on this device. The current run's contacts stay separate.
const residentArchiveKey = 'evac72-residents-v1';
const residentArchive = Object.create(null);
const portraitPrints = new Map();

function mergeResidentArchive() {
  try {
    const saved = JSON.parse(localStorage.getItem(residentArchiveKey));
    if (!saved || typeof saved !== 'object') return;
    for (const id of Object.keys(CHARACTERS)) {
      const record = saved[id];
      if (!record || typeof record !== 'object' || !Object.hasOwn(LOC,record.first)) continue;
      const target = residentArchive[id] ||= {first:record.first, stories:Object.create(null)};
      for (const [quest,variants] of Object.entries(record.stories||{})) {
        if (!/^[a-zA-Z][a-zA-Z0-9]{0,48}$/.test(quest) || !Array.isArray(variants)) continue;
        const existing = target.stories[quest] ||= [];
        for (const value of variants) {
          if (Number.isInteger(value) && value>=0 && value<24 && !existing.includes(value)) existing.push(value);
        }
      }
    }
  } catch {}
}
mergeResidentArchive();

function saveResidentArchive() {
  try {localStorage.setItem(residentArchiveKey,JSON.stringify(residentArchive));} catch {}
}

function galleryDiscoveredCount() { return Object.keys(residentArchive).length; }

function recordResidentMeeting(id) {
  if (!Object.hasOwn(CHARACTERS,id) || S.phase!=='story') return;
  const met = S.metResidents ||= [];
  if (met.includes(id)) return;
  mergeResidentArchive();
  const firstEver = !residentArchive[id];
  met.push(id);
  if (firstEver) {
    residentArchive[id] = {first:mode,stories:Object.create(null)};
    saveResidentArchive();
  }
  document.dispatchEvent(new CustomEvent('residentmeeting',{detail:{id,firstInRun:true,firstEver}}));
}

function recordResidentMemory(quest, choice) {
  const id=quest.npc;
  if (!Object.hasOwn(CHARACTERS,id) || !S.metResidents?.includes(id)) return;
  mergeResidentArchive();
  const record=residentArchive[id];
  if (!record) return;
  const variants=record.stories[quest.id] ||= [];
  if (!variants.includes(choice)) {variants.push(choice);saveResidentArchive();}
}

// The transparent sprite silhouette follows each resident's hair, hat and belongings.
function galleryPortrait(id, locked) {
  const key=id+(locked?'-shadow':'');
  if (portraitPrints.has(key)) return portraitPrints.get(key);
  const cv=document.createElement('canvas');cv.width=36;cv.height=34;
  const c=cv.getContext('2d'), ink='#283337', edge='#4b4840',skin='#e6bb92',light='#f5d5a8';
  const hair={uncle:'#a5aa9c',supply:'#625955',aunt:'#584541',nurse:'#4b4241',kid:'#553e36'}[id] || '#43433c';
  const shirt=PERSON[id][1];
  function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  // Shoulders, neck and face share a small field-badge palette.
  box(7,25,22,9,ink);box(5,28,26,6,ink);box(8,25,20,9,shirt);box(6,28,24,6,shirt);
  box(10,21,16,6,ink);box(15,21,7,6,skin);box(17,25,5,2,'#ae896d');
  box(11,6,15,15,ink);box(9,10,19,9,ink);box(12,5,12,2,ink);
  box(11,10,15,10,skin);box(13,20,11,2,skin);box(10,13,2,4,skin);box(26,13,1,4,skin);
  box(12,10,4,3,light);box(14,19,9,1,'#d7a382');box(17,20,4,1,edge);
  box(11,7,15,4,hair);box(13,6,11,3,hair);box(10,10,3,4,hair);box(24,9,3,4,hair);
  box(13,14,2,2,ink);box(22,14,2,2,ink);box(14,17,2,1,'#ce997c');
  if(id==='manager'){
    box(10,5,15,4,ink);box(12,3,10,3,ink);box(11,5,14,3,'#75816d');box(12,4,11,2,'#87917a');
    box(8,8,19,2,'#344338');box(15,8,6,1,'#d9c293');box(17,27,2,7,'#ece0b4');
    box(22,27,4,2,'#ebd792');
  }else if(id==='uncle'){
    box(11,7,4,4,'#b3b6a8');box(21,7,4,3,'#bbbbaf');box(12,6,13,2,'#b4ada0');
    box(12,13,5,4,edge);box(20,13,5,4,edge);box(17,14,3,1,edge);
    box(13,14,3,2,'#c6ccbb');box(21,14,3,2,'#c6ccbb');box(12,26,2,8,'#6b746d');
    box(28,20,4,2,'#62523c');box(30,21,2,13,'#a18b61');
  }else if(id==='aunt'){
    box(6,7,5,7,ink);box(7,6,4,6,hair);box(10,8,17,3,hair);box(11,23,4,5,'#d9b4a0');
    box(9,29,17,5,'#816b70');box(11,25,2,5,'#816b70');box(23,25,2,5,'#816b70');
  }else if(id==='kid'){
    box(7,8,5,5,ink);box(5,11,5,8,hair);box(25,9,5,4,ink);box(28,12,4,7,hair);
    box(8,10,3,2,'#d28761');box(26,10,3,2,'#d28761');box(13,9,10,3,hair);
    box(10,25,2,8,'#849884');box(24,25,2,8,'#849884');box(15,28,6,5,'#d5aa79');
  }else if(id==='gamer'){
    box(11,3,13,4,ink);box(9,5,3,6,ink);box(24,5,3,6,ink);
    box(7,11,5,7,'#414f56');box(25,11,4,7,'#414f56');box(8,12,2,5,'#98b5b3');
    box(12,25,4,4,'#416877');box(21,25,4,4,'#416877');box(16,28,1,5,'#c5c6af');
  }else if(id==='volunteer'){
    box(14,3,10,4,hair);box(26,7,5,5,hair);box(28,11,2,7,hair);
    box(11,26,3,8,'#b88c48');box(22,26,3,8,'#b88c48');box(8,30,20,2,'#e9deb5');
  }else if(id==='nurse'){
    box(25,4,5,5,hair);box(24,7,5,5,hair);box(10,25,6,3,'#f1eddb');box(19,26,5,3,'#f1eddb');
    box(15,28,6,2,'#658384');box(23,29,3,3,'#81aaa8');
  }else if(id==='reg'){
    box(11,5,4,3,hair);box(15,3,7,6,hair);box(22,5,4,5,hair);
    box(13,25,2,4,'#516e78');box(22,25,2,4,'#516e78');box(15,29,7,2,'#516e78');box(17,31,4,3,'#f5e3ba');
  }else if(id==='supply'){
    box(9,7,3,10,hair);box(23,5,5,6,hair);box(27,6,4,3,hair);
    box(12,8,14,2,'#bc765d');box(23,9,5,2,'#bd7c64');box(23,25,2,6,'#68745e');
    box(10,28,2,5,'#68745e');box(12,30,12,4,'#68745e');
  }
  if(locked){c.globalCompositeOperation='source-in';box(0,0,36,34,'#17272a');}
  const url=cv.toDataURL();portraitPrints.set(key,url);return url;
}

let galleryReturn = null;
function personJournal(onReturn) {
  galleryReturn=typeof onReturn==='function'?onReturn:null;
  showResidentGrid();
}

function showResidentGrid(focusId) {
  mergeResidentArchive();
  const ids=Object.keys(CHARACTERS), count=galleryDiscoveredCount();
  const cards=ids.map((id,index)=>{
    const locked=!residentArchive[id];
    const sprite='<img class="gallery-sprite" width="36" height="34" alt="" src="'+galleryPortrait(id,locked)+'">';
    if (locked) return '<div class="resident-tile is-locked" role="img" aria-label="第 '+(index+1)+' 格，尚未相遇">'+sprite+'</div>';
    return '<button type="button" class="resident-tile" data-resident="'+id+'">'+sprite+'<span>'+PERSON[id][0]+'</span>'+(residentOrigins[id]?'<small class="origin-tag">史實取材</small>':'')+'</button>';
  }).join('');
  openDialog('<div class="gallery-head"><h2 id="dialogTitle">人物圖鑑</h2><span>'+count+'／'+ids.length+'</span></div>'+
    '<p class="gallery-instruction">'+(count===0?'和居民交談，點亮他們的剪影。':count===ids.length?'已遇見所有居民。點肖像看故事。':'點已點亮的肖像，重讀你們的故事。')+'</p>'+
    '<div class="resident-grid">'+cards+'</div><div class="foot"><button type="button" data-gallery-exit>返回</button></div>','codex');
  if (focusId) $('dialog').querySelector('[data-resident="'+focusId+'"]')?.focus({preventScroll:true});
}

const residentOrigins={
  manager:{person:'黃金俊',place:'1999 年・南投埔里桃米',record:'九二一地震後，桃米里長黃金俊邀新故鄉文教基金會進入社區。居民透過一次次會議，討論家園怎麼重建。',caption:'周管理員是虛構人物。他邀住戶親口說需求的這段故事，取材自桃米居民一起決定家園未來的做法。',url:'https://tcmb.culture.tw/zh-tw/detail?id=560403&indexCode=Culture_Event',source:'新故鄉文教基金會協助桃米社區重建'},
  nurse:{person:'陳里維',place:'1999 年・南投埔里',record:'九二一地震後，陳里維在自家藥局門口設了三天的臨時療傷站，也和藥師同業將醫藥物資送到育英國小。',caption:'小周是虛構的護理師。她把照護桌設在居民一進門就能看見的地方，靈感來自這段藥局門口的故事。',url:'https://tcmb.culture.tw/zh-tw/detail?id=554641&indexCode=Culture_Place',source:'新仁壽藥局協助救災'}
};
function originNote(id){
  const o=residentOrigins[id];
  return o?'<section class="resident-origin"><h3>故事取材 · '+o.person+'</h3><small>'+o.place+'</small><p>'+o.record+'</p><p>'+o.caption+'</p><a href="'+o.url+'" target="_blank" rel="noopener">國家文化記憶庫｜'+o.source+' ↗</a></section>':'';
}
function showResidentDetails(id) {
  const record=residentArchive[id], character=CHARACTERS[id];
  if(!record||!character)return;
  const history=Object.entries(record.stories).map(([qid,picks])=>{
    const quest=byID(qid);
    if (!quest||quest.npc!==id) return '';
    const choices=picks.map(i=>quest.options[i]).filter(Boolean).map(o=>'<li>'+o.t+'</li>').join('');
    return choices?'<section><h3>'+quest.title+'</h3><ul>'+choices+'</ul></section>':'';
  }).join('');
  openDialog('<div class="gallery-head"><h2 id="dialogTitle">'+PERSON[id][0]+'</h2></div>'+
    '<div class="gallery-profile"><div class="portrait-mat"><img width="36" height="34" alt="" src="'+galleryPortrait(id,false)+'"></div>'+
    '<div><div class="resident-role">'+character.role+'</div><p>'+character.trait+'</p></div></div>'+
    '<dl class="resident-notes"><div><dt>初遇地點</dt><dd>'+LOC[record.first]+'</dd></div>'+
    '<div><dt>隨身物</dt><dd>'+character.object+'</dd></div></dl>'+
    originNote(id)+(history?'<div class="resident-history"><h3>共同經歷</h3>'+history+'</div>':'')+
    '<div class="foot"><button type="button" data-gallery-back="'+id+'">返回圖鑑</button></div>','residentDetail');
}

function leaveGallery() {
  const callback=galleryReturn;galleryReturn=null;
  if (callback){callback();return;}
  closeDialog();renderUI();
  const btn=phoneLayout.matches?$('touchJournal'):$('peopleJournal');
  if (btn?.getClientRects().length) btn.focus({preventScroll:true});
}

$('dialog').addEventListener('click',event=>{
  const b=event.target.closest('button');if(!b)return;
  if (b.dataset.resident)showResidentDetails(b.dataset.resident);
  else if(b.dataset.galleryBack) showResidentGrid(b.dataset.galleryBack);
  else if(b.hasAttribute('data-gallery-exit'))leaveGallery();
});

window.addEventListener('keydown',event=>{
  if (event.key!=='Escape')return;
  if (modalType==='residentDetail')showResidentGrid($('dialog').querySelector('[data-gallery-back]')?.dataset.galleryBack);
  else if(modalType==='codex')leaveGallery();
});

function discoveredPeople() {
  return Object.keys(CHARACTERS).filter(id=>S.metResidents?.includes(id)||(S.relations[id]||0)!==0||S.decisions.some(d=>d.id&&byID(d.id)?.npc===id)||S.gains.includes(id));
}

function characterEndingCards(){if(S.stats.health<=0||S.flags.deathCause)return '';let ids=discoveredPeople(),cards=ids.map(id=>'<article class="character-card"><div class="portrait-row"><img src="'+portrait(id)+'" alt=""><div><b>'+PERSON[id][0]+'</b><div class="small muted">'+CHARACTERS[id].role+'</div></div></div><p>'+characterAftermath(id)+'</p></article>').join('');return '<h2 class="endHeading">你們後來怎麼了？</h2>'+(cards||'<p class="caption">你把時間留給自己的安全與安置，沒有深入認識其他角色。</p>')}


