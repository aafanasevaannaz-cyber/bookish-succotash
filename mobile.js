/* Mobile preferences and two input modes. Original game state remains compatible. */
Object.assign(prefs,{font:'sans',size:prefs.big?'large':'normal',weight:'bold',lines:'normal',keys:'auto',input:'cell',...load('prefs',{})});
let armed=0, applying=false;
const baseRender=render, baseEnter=enter, baseActivate=activate;
render=function(){
  for(const k of ['font','size','weight','lines','keys','input'])document.body.dataset[k]=prefs[k];
  baseRender();
  for(let i=0;i<9;i++){const b=$('keys').children[i];if(!b)continue;const on=prefs.input==='digit'&&armed===i+1;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))}
  if(prefs.input==='digit'&&armed&&prefs.highlight)for(let i=0;i<81;i++)if(g.v[i]===armed&&i!==selected)$('board').children[i].classList.add('same');
};
activate=function(game){armed=0;baseActivate(game)};
enter=function(d,force=false){
  if(prefs.input==='digit'&&!applying&&!force){if(paused||g.done)return;armed=armed===d?0:d;msg(armed?'Выбрана цифра '+armed+'. Нажмите на пустую клетку.':'Выбор цифры отменён.');render();return}
  baseEnter(d,force);
};
$('board').addEventListener('click',e=>{
 const b=e.target.closest('.cell');
 if(!b||prefs.input!=='digit'||!armed||paused||g.done||g.p[selected])return;
 applying=true;try{enter(armed)}finally{applying=false}
});
const selectSetting=(k,title,opts)=>'<label class="setting">'+title+'<select data-choice="'+k+'">'+opts.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';
$('settings').onclick=()=>{
 const choices=[
 ['theme','Цветовая тема',[['paper','Светлая бумага'],['contrast','Высокий контраст'],['warm','Тёплый песок'],['gray','Серо-зелёная'],['night','Вечерняя']]],
 ['font','Шрифт цифр',[['sans','Простой'],['serif','Книжный'],['mono','Равномерный']]],
 ['size','Размер цифр',[['small','Обычный'],['normal','Крупный'],['large','Очень крупный']]],
 ['weight','Толщина цифр',[['regular','Средняя'],['bold','Жирная']]],
 ['lines','Линии сетки',[['normal','Обычные'],['thick','Толстые']]],
 ['keys','Клавиатура',[['auto','Автоматически'],['wide','Крупная 3 × 3'],['compact','Компактная']]],
 ['input','Способ ввода',[['cell','Сначала клетка'],['digit','Сначала цифра']]]
 ];
 const switches=[['timer','Показывать время'],['highlight','Подсветка областей'],['errors','Сразу показывать ошибки'],['auto','Убирать связанные заметки'],['count','Показывать остаток цифр']];
 show('<h2>Настройки</h2><p class="topnote">Изменения сохраняются сразу.</p><div class="preview-digits" aria-label="Образец цифр">1 4 6 8 9</div>'+choices.map(a=>selectSetting(...a)).join('')+switches.map(([k,t])=>'<label class="setting">'+t+'<input type="checkbox" data-k="'+k+'" '+(prefs[k]?'checked':'')+'></label>').join(''),()=>{
 content.querySelectorAll('[data-choice]').forEach(e=>{e.value=prefs[e.dataset.choice];e.onchange=()=>{prefs[e.dataset.choice]=e.value;armed=0;save('prefs',prefs);render()}});
 content.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>{prefs[e.dataset.k]=e.checked;save('prefs',prefs);render()});
 });
};
render();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{});
