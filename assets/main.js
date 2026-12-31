'use strict';
const $=id=>document.getElementById(id);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const catalog=[
 ['files/resume.docx','许家华 · 游戏数值策划简历','849 KB'],
 ['game/Border_Protocol_v1.8.html','边境协议：深空行动 v1.8','1.34 MB'],
 ['files/delta-report.docx','三角洲行动 · 枪械数值拆解案','275 KB'],
 ['files/delta-model.xlsx','三角洲行动 · 枪械数值模型','83 KB'],
 ['files/spire-report.docx','杀戮尖塔 2 · 数值拆解与平衡性分析','41 KB'],
 ['files/ironclad.xlsx','铁甲战士卡牌数值数据库','47 KB']
];
function downloads(...indexes){
 return indexes.map(i=>{
   const [url,name,size]=catalog[i],ext=url.split('.').pop(),fileName=i===1?url.split('/').pop():name.replace(' · ','_')+'.'+ext;
   return '<a class="file '+ext+'" download="'+fileName+'" href="'+url+'"><i>'+(ext==='docx'?'W':ext==='xlsx'?'X':icon('play'))+'</i><div><strong>'+name+'</strong><small>'+ext.toUpperCase()+' · '+size+'</small></div>'+icon('download')+'</a>'
 }).join('')
}
const modal=$('modal'),body=$('detail');
function openProject(view){
 $('dialog-title').textContent={files:'全部文件',border:'边境协议：深空行动',delta:'三角洲行动 · 枪械数值',spire:'杀戮尖塔 2 · 卡牌构筑'}[view];
 if(view==='files')body.innerHTML='<p class="note">点击文件即可下载。游戏离线版可在电脑浏览器中直接打开。</p>'+downloads(0,1,2,3,4,5);
 if(view==='border'){
  body.innerHTML='<img class="banner" src="assets/border.webp" alt=""><h3>守住设施，还是引开破墙者？</h3>'+
  '<p class="lead">巨型破墙者会沿直线追击玩家，摧毁途中遇到的军事设施。玩家可以绕到空地上引开它，也可以集中火力提前击杀，但要给它死亡时的环形弹幕留出躲避空间。</p>'+
  '<p class="lead">三个战区逐步提高敌人的移动速度与耐久，并减少补给。消灭最后一名敌人即可通关，剩余生命、幸存设施和用时共同决定评级。</p>'+
  '<div class="panel"><h3>v1.8　两条主动技能路线</h3><p><b>双倍火力</b>　以冲刺换取 3 秒双倍弹丸，每枪耗弹量保持不变。三种枪械共享剩余弹量比例。</p><p><b>冲刺打击</b>　保留位移，沿途造成当关普通兵满血 1.5 倍的伤害。三关分别为 102、168 和 237 点，基础冷却 6 秒。</p></div>'+
  '<h3>请使用电脑键盘和鼠标</h3><p class="note">WASD 移动，鼠标左键射击，数字键 1–3 切枪，R 换弹，空格使用主动技能，靠近急救包按住 E 三秒。Esc 暂停。</p>'+
  '<div class="actions"><a class="btn primary" target="_blank" rel="noopener" href="'+catalog[1][0]+'">'+icon('play')+'打开游戏</a><a class="btn" href="'+catalog[1][0]+'" download="Border_Protocol_v1.8.html">'+icon('download')+'下载离线版</a></div>'
 }
 if(view==='delta')delta();
 if(view==='spire')spire();
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function delta(){
 body.innerHTML='<h3>交战距离如何改变枪械排名？</h3><p class="lead">同一名目标，100 点生命、125 耐久五级甲。使用对应五级弹，连续命中胸部，从首发离膛计时，包含子弹飞行时间。</p>'+
 '<div class="panel"><div class="row"><label for="range">交战距离</label><output id="meters" for="range"></output></div><input id="range" type="range" min="0" max="'+(samples.length-1)+'" step="1" value="1"><div class="scale"><span>5 m</span><span>27 个距离采样点</span><span>95 m</span></div>'+
 '<div class="chart" id="stats"></div><p id="insight" aria-live="polite"></p></div>'+
 '<p class="note">数据取自模型的「距离曲线」表，只展示工作簿中的采样点。横条越短，击倒时间越短。蓝色表示当前最快配置。</p>'+downloads(2,3);
 const guns=['M7 原厂','M7 堤风','K437','M14','AS Val'];
 const show=()=>{
  const [m,t,n]=samples[+$('range').value],best=t.indexOf(Math.min(...t)),max=Math.max(...t);
  $('meters').textContent=m+' m';
  $('range').setAttribute('aria-valuetext',m+' 米');
  $('stats').innerHTML=guns.map((gun,i)=>'<div class="result '+(i===best?'best':'')+'"><div>'+gun+'</div><i style="width:'+t[i]/max*100+'%"></i><span>'+n[i]+' 发</span><b>'+t[i].toFixed(1)+' ms</b></div>').join('');
  const diff=n[0]-n[1];
  $('insight').textContent=m+' 米时，'+guns[best]+' 最快。M7 换装堤风枪管后，'+(diff?'少打 '+diff+' 发，':'所需发数不变，')+'击倒时间缩短 '+(t[0]-t[1]).toFixed(1)+' 毫秒。';
 };
 $('range').oninput=show;show();
}
function chance(size,k,draws){
 let miss=1;
 for(let i=0;i<draws;i++)miss*=Math.max(0,size-k-i)/(size-i);
 return (1-miss)*100
}
function spire(){
 body.innerHTML='<h3>删掉非关键牌，起手能稳定多少？</h3><p class="lead">从 20 张牌中不放回抽取 5 张，牌组里有 3 张关键牌。试着删掉几张非关键牌，观察至少抽到一张关键牌的概率。</p>'+
 '<div class="panel"><div class="row"><label for="remove">移除非关键牌</label><output id="removed" for="remove"></output></div><input type="range" id="remove" min="0" max="5" step="1" value="2">'+
 '<div class="stat" aria-live="polite"><span>原牌组<strong>60.09%</strong></span><span>调整后<strong id="prob"></strong></span><span>提升（百分点）<strong id="gain"></strong></span></div><p id="explain"></p></div>'+
 '<p class="note">按超几何分布计算，假设抽牌顺序随机且没有额外抽牌效果。概率提升只表示关键牌更容易上手。</p>'+
 '<details><summary>查阅铁甲战士卡牌库 · 90 张</summary><div class="row filters"><input type="search" id="search" aria-label="搜索卡牌或机制" placeholder="输入卡名或机制"><select id="kind" aria-label="卡牌类型"><option value="">全部类型</option><option>攻击</option><option>技能</option><option>能力</option></select></div><div id="tally" class="note" role="status"></div><div id="card-list" tabindex="0" aria-label="卡牌列表"></div></details>'+downloads(4,5);
 const show=()=>{
  const r=+$('remove').value,p=chance(20-r,3,5);
  $('removed').textContent=r+' 张';
  $('prob').textContent=p.toFixed(2)+'%';
  $('gain').textContent='+'+(p-chance(20,3,5)).toFixed(2);
  $('explain').textContent='当前牌组剩余 '+(20-r)+' 张，起手平均抽到 '+(15/(20-r)).toFixed(2)+' 张关键牌。'
 };
 const filter=()=>{
  const q=$('search').value.trim(),type=$('kind').value;
  const found=cards.filter(c=>(!type||type===c[1])&&(c[0]+c[5]).includes(q));
  $('tally').textContent='卡池版本 0.111.1 · '+found.length+' 张符合条件';
  $('card-list').replaceChildren();
  for(const [name,kind,rarity,cost,up,effect] of found){
   const el=document.createElement('p'),b=document.createElement('b'),s=document.createElement('span');
   b.textContent=name;s.textContent=[kind,rarity,cost===up?cost+' 费':cost+' → '+up+' 费'].join(' · ');
   el.append(b,s,document.createElement('br'),effect||'');$('card-list').append(el)
  }
  if(!found.length)$('card-list').textContent='没有符合条件的卡牌，请调整关键词或类型。';
  $('card-list').scrollTop=0;
 };
 $('search').oninput=filter;$('kind').onchange=filter;$('remove').oninput=show;show();filter()
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>openProject(b.dataset.view));
document.querySelectorAll('.trial').forEach(a=>a.onclick=e=>{if(matchMedia('(pointer:coarse)').matches||innerWidth<700){e.preventDefault();openProject('border')}});
$('dismiss').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>body.replaceChildren());
$('copy-email').onclick=async()=>{
 const email=document.querySelector('.contact a');
 try{await navigator.clipboard.writeText(email.textContent);$('copy-msg').textContent='已复制'}
 catch{const sel=getSelection();sel.selectAllChildren(email);$('copy-msg').textContent='请手动复制'}
 setTimeout(()=>$('copy-msg').textContent='',2600);
};
const nav=[...document.querySelectorAll('nav a')];
function updateNav(){
 const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-4;
 const here=bottom||$('about').getBoundingClientRect().top<innerHeight*.35?2:$('work').getBoundingClientRect().top<innerHeight*.33?1:0;
 nav.forEach((item,i)=>i===here?item.setAttribute('aria-current','page'):item.removeAttribute('aria-current'));
}
addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();
