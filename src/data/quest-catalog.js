'use strict';
// v0.4 survival sandbox. Keep v0.3 renderer and assets; replace forced linear script with a branching world.
const LOC={home:'自家公寓・三房兩廳',hall:'五樓・電梯大廳',stairs:'公寓樓梯間',basement:'B1・地下避難空間',relief:'國小體育館・救濟站',final:'校園中庭・下一站'};
const PERSON={manager:['周管理員','#c3aa76'],uncle:['陳伯','#9a9d89'],aunt:['林阿姨','#bf8b91'],kid:['小晴','#e8b870'],gamer:['阿哲','#78a7c2'],volunteer:['許志工','#d3a95b'],nurse:['小周護理師','#c5d9d1'],reg:['登記志工','#d7af62'],supply:['補給站阿姨','#93b598'],notice:['廣播與公告','#87aab4'],rest:['休息區','#a8a0bc'],family:['家人','#c7ad83']};
const person=(id,x,y)=>({id,x,y,n:PERSON[id][0],col:PERSON[id][1],npc:true});
const portal=(id,x,y,n,kind)=>({id,x,y,n,kind,npc:true,col:'#d4c782'});
const opt=(t,r,d={},other={})=>({t,r,d,...other});
const ev=(id,loc,npc,title,text,options,fact,other={})=>({id,loc,npc,title,text,options,fact,...other});
const QUESTS=[
 ev('manager','hall','manager','五樓的住戶名單','周管理員拿著一串鑰匙，手上夾著住戶名單。樓道裡有人還沒搞清楚狀況。你聽見他問：「有人知道陳伯在哪裡嗎？」',[
 opt('告訴他陳伯住哪一側，請管理員協助','管理員點頭，聯繫了其他住戶。', {trust:5},{rel:{manager:2},flag:'managerHelp'}),opt('先走到樓梯入口，不耽誤避難','他揮手示意你注意腳下。',{}, {rel:{manager:1}})],'警報響起後以立即避難為優先，在安全情況下協助他人。'),
 ev('stairsUncle','stairs','uncle','樓梯上的陳伯','陳伯走得慢，緊張地扶著扶手。他身後的住戶放慢了腳步。',[
 opt('用手電筒照明，請管理員安排協助','陳伯看清台階，記住了你。', {trust:12,energy:-3},{need:['flash'],rel:{uncle:3},flag:'stairsHelp'}),
 opt('陪陳伯等管理員，聽他怎麼想','陳伯想坐穩後親口報平安，託你向地下室的許志工借對講機。',{trust:7},{rel:{uncle:2},flag:'stairsHelp',extraFlag:'uncleWantsRadio'}),
 opt('專心走樓梯，將通道留給其他人','你跟著居民向下，陳伯也有人照應。',{}),
 opt('和接應員輪流背陳伯下樓','在陳伯同意、接應員確認路段後，你們輪流背他走了一層。下一組在平台接手，陳伯還回頭跟你揮手。',{trust:9},{effort:28,rel:{uncle:3},flag:'stairsHelp',extraFlag:'uncleWantsRadio',
   strainResult:'你才走了幾階就拉傷肩膀。接應員立刻接手，把陳伯送到下一層平台，也替你留了休息的位置。',
   strainReply:'換他們接就好。你肩膀不舒服，陪我在平台歇一下，好嗎？'})],'避難時遵循現場指引，在自身能力範圍內協助。'),
 ev('blackout','basement','volunteer','黑暗中的腳步聲','許志工把營燈放到通道邊。長椅另一頭還暗著，一位居民伸手摸索座位。',[
 opt('拿出手電筒，協助安全照明','志工騰出了雙手整理通道。陳伯遠遠向你點頭。',{trust:12,energy:-2},{need:['flash'],rel:{volunteer:2,uncle:1},flag:'light'}),opt('把備用電池交給志工','志工的手電筒重新亮了起來。',{trust:10},{need:['battery'],use:['battery'],rel:{volunteer:2},flag:'light'}),opt('留在安全位置，請志工協助','你在原地等。許志工把營燈移近，帶你和那位居民坐下。',{trust:3,energy:-3}),opt('用手機當手電筒，留在原地照亮附近','有了一點光，但電力變得更緊張。',{comm:-14,trust:5},{min:{comm:15},rel:{volunteer:1}}),opt('請許志工把對講機借給陳伯','陳伯親口報了平安。周管理員在折角那頁寫下回報時間。',{trust:5},{requires:'uncleWantsRadio',rel:{uncle:2,manager:1},flag:'uncleRadioReply'})],'停電時使用手電筒等安全照明，無照明時避免冒險移動。',{source:sourceDanas,history:'史實啟發：2025 丹娜絲颱風造成大範圍停電。'}),
 ev('phone','basement','aunt','最後的 3%','林阿姨的手機沒訊號。你的家人傳來「還好嗎？」她也在等兒子的回覆。兩個人盯著同一格訊號，像在等考試成績。',[
 opt('接上自己的行動電源與線，聯絡家人','你的訊息傳出去了。林阿姨也鬆了一口氣。',{comm:35,trust:3},{need:['power','cable'],once:'charge',flag:'family',rel:{aunt:1}}),opt('簡短傳出平安訊息，關閉非必要功能','訊息有機會送出；你省下剩餘的電。',{comm:-7},{min:{comm:8},flag:'family',rel:{aunt:1}}),opt('一起寫下紙本聯絡資料，請現場人員協助','你們留下可靠聯絡方式，林阿姨記得你的名字。',{trust:8},{need:['contact'],flag:'contactPlan',rel:{aunt:3}}),opt('先等通訊恢復，和林阿姨聊天','她告訴你小晴住在附近，請你有機會關心她。',{energy:-3,trust:4},{rel:{aunt:2},flag:'knowKid'})],'保留通訊設備電力，使用簡短訊息報平安，備妥紙本聯絡資料。',{source:sourceDanas,history:'史實啟發：颱風造成基地臺及通訊服務受損。'}),
 ev('rumor','basement','notice','三十七個未讀訊息','群組瘋傳一張「解除警報」截圖。阿哲說：「這個轉傳次數超多欸。」廣播還沒說可以離開。',[
 opt('用收音機核對廣播','你聽到正式訊息尚未解除，轉告阿哲不要急。',{trust:13},{need:['radio'],flag:'truth',rel:{gamer:2,volunteer:1}}),opt('向現場人員查證','許志工請大家等待正式通知。',{trust:8},{flag:'truth',rel:{volunteer:1}}),opt('不轉傳，暫時留在原位','截圖沒有可靠來源。你選擇先等待。',{energy:2}),opt('轉傳截圖給朋友問真假','朋友提醒你來源不明。你收回訊息，重新等候正式通知。',{comm:-8,trust:-8},{flag:'rumorShared',rel:{gamer:-1}})],'解除警報及撤離消息以正式管道為準，勿散布未經查證資訊。'),
 ev('kidToy','basement','kid','一隻不會發電的熊','小晴一直捏著書包帶。她小聲問：「等一下媽媽會來嗎？」你不知道答案，但可以陪她一會。',[
 opt('把玩偶交給志工，留給小晴陪伴','小晴抱緊熊熊，志工替它做上記號並代為保管。',{trust:9,energy:3},{need:['plush'],use:['plush'],flag:'bear',rel:{kid:4}}),opt('分一份點心，先向照顧她的志工確認','志工確認可以後，小晴開心收下。',{trust:8},{need:['snack'],use:['snack'],rel:{kid:3},flag:'kidFriend'}),opt('陪她畫出和家人約好的集合地點，交給志工','她不再一直看入口了。',{trust:6,energy:-3},{rel:{kid:2},flag:'kidFriend'})],'在安全環境中陪伴、安撫兒童，並由工作人員協助家庭聯繫。',{optional:true}),
 ev('gamer','basement','gamer','地下室聯機失敗','阿哲拿著一台遊戲機，無線網路卻完全斷線。他看見你，說：「要不要比賽誰的背包最沒有用？」',[
 opt('拿出遊戲主機，聊聊各自的收藏','你們沒有浪費電玩遊戲，只是聊了一下。阿哲說下次幫你留個位置。',{energy:5,trust:3},{need:['console'],flag:'gamerBond',rel:{gamer:3}}),opt('拿出筆電，抱怨期末作業還沒存檔','阿哲笑出聲。他答應去收容站再找你。',{energy:4},{need:['laptop'],flag:'gamerBond',rel:{gamer:3}}),opt('和他交換紙本聯絡方式','阿哲把自己的電話抄在紙上。',{trust:5},{need:['contact'],rel:{gamer:2},flag:'gamerBond'}),opt('先留著體力，簡單打個招呼','阿哲也安靜坐了下來。',{energy:3},{rel:{gamer:1}})],'娛樂用品不是優先維生物資；社交及適度休息有助於舒緩緊張。',{optional:true}),
 ev('cold','basement','uncle','風從地下室吹來','陳伯的外套很薄。這裡空氣偏冷，大家正找安全位置等候。',[
 opt('用保暖毯或雨衣外套，讓自己暖和起來','你保持體力，陳伯也得到志工協助。',{energy:13},{any:['blanket','jacket'],rel:{uncle:1}}),opt('請志工幫忙安排較舒適的等候位置','你們找到適當位置，等候後續通知。',{energy:5,trust:5},{rel:{uncle:2}})],'依季節與自身需求準備保暖物品，向工作人員求助。',{optional:true}),
 ev('offline','basement','gamer','沒有網路的一小時','阿哲把手機舉得很高，還是只有一格訊號。你們開始討論要怎樣在收容站找到彼此。',[
 opt('拿紙本資訊寫下集合點','你們約好到了救濟站再碰面。',{trust:7},{need:['contact'],rel:{gamer:3},flag:'meetPlan'}),opt('用哨子提醒附近志工（不干擾現場指揮）','志工回應並協助確認安置安排。',{trust:5},{need:['whistle'],rel:{volunteer:2},flag:'signal'}),opt('一起詢問志工，記住集合處','你們知道接下來去哪裡。',{trust:4},{rel:{gamer:2}})],'預先約定聯絡方式與集合點；依現場指揮使用求救用品。',{optional:true}),
 ev('register','relief','reg','名字先寫這裡','你走進國小體育館。桌上放著一疊登記表，志工忙得連原子筆都快找不到。',[
 opt('出示證件和紙本聯絡資訊','資料很快核對完成，志工幫你登記聯繫需求。',{trust:8,comm:12},{need:['id','contact'],flag:'registered',rel:{reg:3},extraFlag:'contactPlan'}),opt('出示證件，口頭提供聯絡方式','你完成登記。',{trust:5},{need:['id'],flag:'registered',rel:{reg:2}}),opt('請志工協助確認登記方式','志工依程序協助登記。沒有證件也能求助。',{trust:4,energy:-3},{flag:'registered',rel:{reg:1}})],'救濟站可提供臨時安置及聯繫等協助。沒有證件仍應尋求協助。'),
 ev('water','relief','supply','水桶只剩一半','下一批飲水的車子延遲了。補給站阿姨看著名冊，問你是否需要飲水。',[
 opt('喝自己的飲用水，把配發留給需要的人','你補充水分，阿姨向你道謝。',{energy:14,health:8,trust:6},{intake:['water'],need:['water'],use:['water'],rel:{supply:2}}),opt('告知需求，依序領取安全飲水','輪到你時，阿姨替你倒了一杯水。你喝完才離開。',{energy:8,health:5},{intake:['water'],rel:{supply:1}}),opt('先休息，等下一批補給','你沒有勉強自己外出尋找來路不明的水。',{energy:-7})],'使用安全飲水；缺水向救濟站反映需求，不喝來源不明的水。',{source:sourceDanas,history:'史實啟發：臺灣颱風、地震可能造成供水與道路中斷。'}),
 ev('food','relief','aunt','泡麵富翁','今晚的餐點延遲。林阿姨看著你背包，忍不住問：「你那個泡麵有附熱水嗎？」',[
 opt('吃即食乾糧，留住體力','不用開火就能吃。林阿姨十分羨慕。',{energy:18},{intake:['meal'],any:['food','snack'],useAny:['food','snack'],rel:{aunt:1}}),opt('在配餐處確認是否有安全熱水','這裡暫時沒有安全煮食條件。你收起泡麵，等待配餐。',{energy:-4},{need:['noodle'],flag:'noodles',rel:{aunt:2}}),opt('等待配餐，和林阿姨聊天','餐點到了，阿姨還把空位留給你。',{energy:7,trust:3},{intake:['meal'],rel:{aunt:2}})],'優先準備可即食且耐保存的食物，不在不安全的室內煮食。'),
 ev('medical','relief','nurse','小周的急救桌','小周護理師正處理一位居民的擦傷。她看了看你，問：「你自己有沒有不舒服？」',[
 opt('提供急救包，由護理師接手使用','護理師接過適用用品，幫你確認自身狀況。',{trust:12,health:8},{need:['aid'],use:['aid'],rel:{nurse:3},flag:'helper'}),opt('說明自己的不適，請護理師評估','她依需要安排休息與進一步處理。',{health:12,energy:3},{rel:{nurse:1}}),opt('將自己常備藥與用藥資訊交給護理師確認','她確認你有適當的後續用藥安排，提醒不任意共用處方藥。',{health:8,trust:5},{need:['med'],flag:'medPlan',rel:{nurse:2}}),opt('說明撤離時身體不適，請護理師安排進一步照護','工作人員協助你轉介醫療照護。這是另一條安全的故事路線。',{trust:3},{max:{health:95},flag:'medicalTransfer'})],'傷病應尋求醫護協助；依本人醫囑用藥，不任意分享處方藥。'),
 ev('night','relief','rest','床位旁的機車聲',()=>S.scenario==='rain'?'夜裡雨水敲著體育館外的屋簷，休息區只剩幾個空位，陳伯正在打瞌睡。':'夜裡有人在外頭搬運物資，休息區只剩幾個空位，陳伯正在打瞌睡。',[
 opt('用保暖毯或外套，安靜休息','你睡得不錯。隔天終於有精神。',{energy:20,health:5},{any:['blanket','jacket'],flag:'rested'}),opt('找陳伯聊兩句，再向志工詢問床位','他認得你，告訴你哪邊有空位。',{energy:16,trust:5},{relation:{uncle:2},rel:{uncle:1},flag:'rested'}),opt('向收容人員詢問適合的休息位置','志工安排了位置，你稍微休息。',{energy:12,health:3},{flag:'rested'})],'向收容人員反映保暖、休息需求。'),
 ev('reconnect','relief','notice','終於有訊號','公告說通訊協助已開放。有人焦急地想搶用公用充電處。你有幾個方法能聯絡家人。',[
 opt('用尚未耗盡的行動電源與充電線聯絡','你傳出訊息，確定家人平安。',{comm:32,trust:5},{need:['power','cable'],once:'charge',flag:'family'}),opt('用紙本資料透過工作人員聯繫','資料幫了大忙，你找到家人的聯絡方式。',{comm:22,trust:4},{any:['contact','id'],flag:'family'}),opt('請認識的林阿姨一起去通訊服務桌','她記得先前的約定，陪你完成登記。',{comm:20,trust:6},{relation:{aunt:2},flag:'family',rel:{aunt:1}}),opt('排隊使用公共通訊協助','你耐心等待，成功留下聯絡需求。',{comm:13,energy:-4},{flag:'family'})],'依官方或可信工作人員的通訊協助方式報平安。'),
 ev('kidReunion','relief','kid','等待家人消息的小晴',()=>S.flags.bear?'小晴抱著你送的熊熊，志工正在協助聯絡家人。她看見你便揮手。':hasSharedConversation('kid')?'小晴在志工身旁等候，認出你曾在地下室陪她說話。':'小晴坐在志工身旁等候家人。你們在救濟站第一次見面。',[
 opt('陪她等志工完成家庭聯繫','她握著玩偶，告訴志工你之前陪過她。',{trust:13,energy:-3},{requires:'bear',rel:{kid:3},flag:'kidReunion'}),opt('和她一起回憶之前約好的集合點','小晴記得你。志工完成後續聯繫，她終於笑了。',{trust:10},{relation:{kid:2},rel:{kid:2},flag:'kidReunion'}),opt('請志工照顧她，向她打個招呼','你沒有擅自帶她離開，而是把事情交給工作人員。',{trust:4},{rel:{kid:1}})],'兒童家庭聯繫及照護應由收容工作人員協助。',{optional:true}),
 ev('gamerTrade','relief','gamer','背包最沒用物品頒獎典禮',()=>hasSharedConversation('gamer')?'你在救濟站再次遇到阿哲，他邀請你參加不用插電的背包道具頒獎。':'救濟站有位叫阿哲的學生正在主持不用插電的背包道具頒獎，你們第一次見面。',[
 opt('拿遊戲主機參賽，提名自己為冠軍','大家笑了。這不會讓你變得更能存活，但這一刻大家放鬆了。',{energy:7,trust:8},{need:['console'],flag:'consoleAward',rel:{gamer:3}}),opt('拿筆電參賽，宣稱它是「最昂貴的磚頭」','阿哲笑到差點嗆到水。',{energy:7,trust:5},{need:['laptop'],flag:'consoleAward',rel:{gamer:3}}),opt('和以前約好見面的阿哲一起休息','他留了位置給你，你們聊起開局時的選擇。',{energy:10,trust:6},{relation:{gamer:2},rel:{gamer:2},flag:'gamerBond'}),opt('當觀眾，聽大家講笑話','一點幽默讓等待不再那麼難熬。',{energy:4},{rel:{gamer:1}})],'適當休息與互助有益；娛樂電子產品不是優先避難物資。',{optional:true}),
 ev('hygiene','relief','nurse','今天最搶手的物品','洗手處供水有限，清潔用品暫時還沒送到。護理師安排大家分批使用。',[
 opt('使用自己的衛生包並遵守清潔安排','你照顧了自己的衛生需求。',{health:9,trust:3},{need:['hygiene'],use:['hygiene'],flag:'clean',rel:{nurse:1}}),opt('向志工詢問可使用的清潔用品','志工指引你使用公共資源。',{health:5},{rel:{nurse:1}})],'準備基本衛生用品，遵守收容場所的衛生安排。',{optional:true}),
 ev('volunteer','relief','volunteer','幫忙之前','許志工忙著確認補給名冊，說如果你狀態還好，可以幫忙轉告附近居民，但不要離開指定區域。',[
 opt('在安全範圍協助轉告已確認的消息','你讓更多居民知道補給安排。',{trust:16,energy:-9},{min:{energy:40,health:45},requires:'truth',rel:{volunteer:3},flag:'helper'}),opt('協助整理紙本聯絡資料','你把資料交還志工，不公開個人資訊。',{trust:10,energy:-4},{need:['contact'],rel:{volunteer:2},flag:'helper'}),opt('告知志工自己需要休息','他說：「照顧好自己也是在幫忙。」',{energy:10,health:3},{rel:{volunteer:1}})],'依現場指揮在能力範圍內互助，不冒險、不自行執行救援。',{optional:true}),
 ev('shoe','relief','uncle','鞋子的重要性','陳伯指著腳下，笑說自己差點穿拖鞋就出門。體育館地面濕滑，志工提醒注意腳下。',[
 opt('換上耐走鞋，沿安全通道移動','腳下踏實多了。',{energy:8,health:4},{need:['shoes'],rel:{uncle:2},flag:'shoeSafe'}),opt('沿乾燥通道慢慢走，向志工詢問','你保持安全，不勉強走遠路。',{energy:2},{rel:{uncle:1}})],'避難時穿著合適鞋具，遵循安全通道。',{optional:true}),
 ev('rain','relief','supply','補給車晚到了','雨勢影響運輸，配發時間延後。阿姨拿著新公告，請大家按需求等待。',[
 opt('使用自備食物或點心','你留住體力，晚一點再領取需要的補給。',{energy:14,trust:3},{intake:['meal'],any:['food','snack'],useAny:['food','snack'],rel:{supply:2}}),opt('告知自己的需求，等候工作人員安排','你沒有自行前往受阻道路。',{energy:4},{rel:{supply:1}})],'災害中補給可能延誤，遵循官方配發與安置安排。',{optional:true,source:sourceDanas}),
 ev('auntAfter','relief','aunt','收到家人消息的林阿姨',()=>hasSharedConversation('aunt')?'林阿姨終於收到兒子的消息。看到你，她想起地下室一起等消息的時候。':'林阿姨收到兒子的平安消息，在救濟站第一次向你招呼。',[
 opt('一起交換平安消息，謝謝她','她把自己的後續聯絡方式寫下來，說以後可以互相照應。',{trust:11,comm:8},{relation:{aunt:2},rel:{aunt:2},flag:'auntBond'}),opt('向她道賀，繼續自己的安置程序','她微笑著祝你平安。',{trust:4},{rel:{aunt:1}})],'社區互助及可靠聯絡有助於危機後安置。',{optional:true})
];
// v0.5 Character arcs. Story progression is optional, and remembers prior actions.
const ARC_IDS=['managerLedger','unclePhoto','auntSon','kidDrawing','gamerPromise','volunteerLetter','nurseShift'];
QUESTS.push(
 ev('managerLedger','hall','manager','最後一份住戶名單','周管理員把一張名單摺進制服口袋。你才知道，他退休前是郵差，搬來這棟樓後每天替鄰居收包裹。他的女兒一直希望他退休，今晚他卻想確認還有誰需要協助。',[
 opt('記住他交代的集合點，請他交由現場指揮處理','他把一張聯絡卡交給你：「別耽誤自己。」',{trust:5},{rel:{manager:3},flag:'managerCard'}),opt('向他道別，立刻下樓','他說了一句「路上小心」，轉身聯繫其他管理人員。',{}, {rel:{manager:1}})],'避難優先，協助應交由現場指揮。',{optional:true}),
 ev('unclePhoto','relief','uncle','一張泛黃的相片',()=>S.flags.stairsHelp?'陳伯認出你，從胸前口袋拿出妻子的舊照片。「樓梯那時候，我不是怕死。我是怕沒有人知道我在哪。」他說妻子過世後，他獨自住了八年。':'陳伯盯著照片，說妻子過世後他就獨自住在五樓。照片是兩人年輕時在淡水拍的。他不太願意麻煩別人。',[
 opt('請他把緊急聯絡資訊交給登記志工，自己陪他走到服務處','他終於願意請別人幫忙，說下次要把你的電話抄在冰箱上。',{trust:10,energy:-4},{rel:{uncle:3},flag:'uncleTrust'}),opt('坐下來聽他講完這張相片的故事','原來他以前開計程車，對這座城市每條路都熟。你們交換了名字。',{energy:5,trust:5},{rel:{uncle:2},flag:'uncleStory'})],'支持獨居居民並透過正式管道聯繫。',{optional:true}),
 ev('auntSon','relief','aunt','一盒沒有送出去的便當',()=>S.done.includes('phone')&&S.flags.contactPlan?'林阿姨看到你便打開便當盒。「還記得我們寫的那張紙嗎？我兒子終於聯絡上了。」她原本和兒子吵架，做了晚餐卻沒送出去。':'林阿姨打開便當盒，說自己和兒子吵架三天了。停電之後，她才發現兒子的電話一直沒有回覆。她想道歉，卻不知道該怎麼開口。',[
 opt('陪她到聯絡服務桌，寫下想說的話','她把便當盒收起來，第一次笑了。',{trust:8,comm:4},{rel:{aunt:3},flag:'auntReconcile'}),opt('把自己的紙本聯絡資訊分享給她，提醒約好集合點','她記下聯絡方式，說等恢復後要請你吃飯。',{trust:7},{need:['contact'],rel:{aunt:3},flag:'auntReconcile'}),opt('給她一些獨處時間','她點了點頭，稍後主動前往服務桌。',{}, {rel:{aunt:1}})],'使用可靠聯絡管道，尊重他人的需求。',{optional:true,after:['phone','food','auntAfter']}),
 ev('kidDrawing','relief','kid','畫裡的那個人',()=>S.flags.bear?'小晴抱著你的熊，拿出一張畫。畫裡有一棟樓、她的媽媽，還有一個背著超大包包的人。她說那個人就是你。':'小晴畫了學校、家門口和一個大大的問號。她問：「如果媽媽來了，她怎麼知道我在哪？」',[
 opt('陪她把集合點畫清楚，交給照顧她的志工','志工收下畫，小晴又添上一個笑臉。你沒有承諾不能保證的事。',{trust:9,energy:-2},{rel:{kid:3},flag:'kidDrawing'}),opt('把自己的玩偶送給小晴，請志工保管','她說熊熊也需要一張名牌，並謝謝你把它留下來。',{trust:10},{need:['plush'],use:['plush'],rel:{kid:3},flag:'bear',extraFlag:'kidDrawing'}),opt('請她把畫留給家人','小晴點頭，把紙仔細摺好。',{trust:3},{rel:{kid:1}})],'兒童照護與家庭聯繫由工作人員協助。',{optional:true,after:['kidToy','kidReunion']}),
 ev('gamerPromise','relief','gamer','沒存檔的那一關',()=>S.flags.gamerBond?'阿哲記得你們在地下室的玩笑。他說自己和妹妹玩合作遊戲總吵架，最近甚至沒回她訊息。這次他想先確認妹妹在哪。':'阿哲忽然不再開玩笑。他的妹妹住在另一區，手機早就沒電。他說自己平常只會講遊戲攻略，現在卻什麼都不知道。',[
 opt('一起到服務桌留下聯絡方式，約好平安後再聯機','阿哲在紙上寫「下次要帶水，不帶整台主機」。',{trust:8,energy:-2},{rel:{gamer:3},flag:'gamerPromise'}),opt('把行動電源和充電線借他聯繫妹妹','他傳出短訊息後把設備還給你。',{comm:10,trust:10},{need:['power','cable'],once:'charge',rel:{gamer:4},flag:'gamerPromise'}),opt('讓他先休息，不打擾','他把手機放下，深深呼吸。',{energy:4},{rel:{gamer:1}})],'節約電力，使用可靠聯繫方式。',{optional:true,after:['gamer','gamerTrade','offline']}),
 ev('volunteerLetter','relief','volunteer','志工也有一個家',()=>S.flags.helper?'許志工將最後一份名冊交給同事，終於坐下。你發現她的聯絡欄竟然也是空白。她說自己也沒收到家人的消息。':'許志工一直在協助居民。換班時她才承認自己還沒聯絡上家人，剛剛忙到連水都忘了喝。',[
 opt('提醒她換班休息，請其他人接手工作','她笑說終於有人記得志工也需要休息。',{trust:12},{rel:{volunteer:3},flag:'volunteerBond'}),opt('分享一份安全飲水，由她自行決定是否需要','她感謝你，接著把值班工作交給同事。',{trust:12},{need:['water'],use:['water'],rel:{volunteer:3},flag:'volunteerBond'})],'互助不等於勉強自己，應遵循工作分配。',{optional:true,after:['blackout','volunteer']}),
 ev('nurseShift','relief','nurse','護理師的第三次交班','小周捏著一張寫滿名字的交班表。她本來今晚要替爸爸慶生，現在只能拜託同事輪替。她注意到你走路有些不穩。',[
 opt('如實說明自己是否受傷，接受評估','她安排適當處置，你也聽見她終於和家人報了平安。',{health:20,energy:3,trust:4},{rel:{nurse:3},flag:'nurseTrust',extraFlag:'treated'}),opt('用急救包協助物資桌，依照她的安排','她記下你提供的用品，請你先休息。',{health:8,trust:9},{need:['aid'],use:['aid'],rel:{nurse:3},flag:'nurseTrust'})],'有傷病應尋求醫療協助。',{optional:true,after:['medical']})
);
// A genuinely unsafe action can end the simulation. These choices are never required.
byUnsafe();function byUnsafe(){QUESTS.find(e=>e.id==='rumor').options.push(opt('相信轉傳，擅自穿越尚未開放的出口','外面的危險尚未解除，你遭遇致命意外。',{health:-100},{risky:true,fatal:'在尚未解除警報時擅自離開防空避難場所。'}));QUESTS.find(e=>e.id==='rain').options.push(opt('無視管制，自己穿越已封閉的受損道路找物資','道路尚未安全，你在意外中未能存活。',{health:-100},{risky:true,fatal:'無視封路與救災指引，進入危險區域。'}));}
const coreIDs=['blackout','phone','rumor','register','water','food','medical','night','reconnect'];
const byID=id=>QUESTS.find(e=>e.id===id);
function hasSharedConversation(npc){return Array.isArray(S?.done)&&S.done.some(id=>byID(id)?.npc===npc);}
function shuffle(a){let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function sampleIDs(loc,n,always=[]){let ids=QUESTS.filter(e=>e.loc===loc&&e.optional&&!always.includes(e.id)).map(e=>e.id);return [...always,...shuffle(ids).slice(0,Math.max(0,n-always.length))]}
