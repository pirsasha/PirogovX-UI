import {LitElement, html, css, nothing} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
type HAState={state:string;attributes:Record<string,unknown>};
type HA={states:Record<string,HAState>;callService:(domain:string,service:string,data:Record<string,unknown>)=>Promise<unknown>;callWS:<T>(data:Record<string,unknown>)=>Promise<T>;callApi:<T>(method:string,path:string)=>Promise<T>};
type Config={type:string;name?:string;temperature?:string;humidity?:string;co2?:string;cover?:string;camera?:string;scene_night?:string;scene_morning?:string};
type HistoryRow={s?:string;state?:string};
import {deviceIcon} from './icons';
import './device-card';
import './editor';
const val=(s?:HAState)=>{if(!s||['unknown','unavailable'].includes(s.state))return undefined;const n=Number(s.state);return Number.isFinite(n)?n:undefined};
const format=(n:number|undefined,unit:string,digits=1)=>n===undefined?'—':n.toLocaleString('ru-RU',{maximumFractionDigits:digits})+unit;
@customElement('pirogovx-room-card')
export class PirogovXRoomCard extends LitElement{
 static styles=css`:host{display:block;container-type:inline-size;color:#f3eadf;font-family:Inter,Roboto,'Segoe UI',sans-serif}*{box-sizing:border-box}.head{display:flex;align-items:center;gap:14px;margin-bottom:16px}.head h2{margin:0;font-size:27px}.muted{color:#b9aa9b;font-size:13px}.pill{margin-left:auto;border-radius:20px;padding:12px;background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.23);backdrop-filter:blur(18px);white-space:nowrap}.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}.panel{padding:15px;border-radius:22px;border:1px solid rgba(255,255,255,.18);background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(190,166,154,.075) 52%,rgba(255,255,255,.035));-webkit-backdrop-filter:blur(20px) saturate(145%);backdrop-filter:blur(20px) saturate(145%);box-shadow:inset 0 1px 0 rgba(255,255,255,.29),0 10px 24px rgba(0,0,0,.12);min-width:0}.half{grid-column:span 6}.third{grid-column:span 4}.wide{grid-column:span 7}.full{grid-column:span 12}.narrow{grid-column:span 5}.label{color:#dfc4ad;font-size:14px}.value{font-size:28px;font-weight:750;margin:8px 0}.title{font-size:19px;font-weight:700;margin-bottom:10px}.graph{display:block;width:100%;height:45px;margin-top:8px}button{background:rgba(255,255,255,.12);color:#f3eadf;border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:12px;cursor:pointer}button:disabled{opacity:.5;cursor:default}.buttons{display:flex;gap:10px;margin-top:10px}.buttons button{flex:1}.range{width:100%;margin-top:10px;accent-color:#e6a15c}.preview{position:relative;min-height:145px;height:clamp(145px,17vw,230px);border-radius:14px;overflow:hidden;background:rgba(20,18,18,.38);display:grid;place-items:center}.preview img{width:100%;height:100%;object-fit:contain;position:absolute;inset:0;z-index:1;background:rgba(0,0,0,.22)}.metric{min-height:140px}.note{color:#ffc071;margin-top:15px}.summary{display:flex;flex-wrap:wrap;gap:12px}.scenes{display:flex;gap:10px}.scenes button{flex:1}ha-icon{--mdc-icon-size:18px;color:#e6a15c;vertical-align:middle}.coverheader{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:105px}.coverheader .title{margin-bottom:5px}.deviceart{width:174px;height:115px;object-fit:contain;filter:drop-shadow(0 7px 8px #0005)}@container (max-width:620px){.third{grid-column:span 6}.half,.wide,.narrow{grid-column:span 12}}@container(max-width:420px){.head{flex-wrap:wrap}.head>div:nth-child(2){min-width:0;flex:1}.pill{margin-left:0;max-width:100%;white-space:normal}.grid{grid-template-columns:repeat(12,minmax(0,1fr))}.half,.third,.wide,.narrow{grid-column:span 12}.coverheader .deviceart{width:118px;height:85px}}@container (max-width:420px){.grid{gap:10px}.panel{padding:14px;border-radius:19px}.head h2{font-size:23px}.pill{font-size:11px}.value{font-size:23px}}`;
 @property({attribute:false}) hass?:HA;
 @state() private config?:Config;
 @state() private history:Record<string,number[]>={};
 private loading=false;
 private loadedAt=0;
 private timer?:ReturnType<typeof setTimeout>;
 private poller?:ReturnType<typeof setInterval>;
 setConfig(c:Config){if(!c||(!c.temperature&&!c.humidity&&!c.co2))throw Error('Укажите датчики');this.config=c;this.history={};this.loadedAt=0;this.schedule()}
 connectedCallback(){super.connectedCallback();this.schedule();this.poller=setInterval(()=>void this.loadHistory(),300000)}
 disconnectedCallback(){super.disconnectedCallback();if(this.timer)clearTimeout(this.timer);if(this.poller)clearInterval(this.poller)}
 private schedule(){if(this.timer)clearTimeout(this.timer);this.timer=setTimeout(()=>void this.loadHistory(),500)}
 protected updated(changed:Map<string,unknown>){if(changed.has('hass')&&!this.loadedAt&&!this.loading)this.schedule()}
 private async loadHistory(){
 if(!this.hass||!this.config||this.loading||Date.now()-this.loadedAt<120000)return;
 this.loading=true;this.loadedAt=Date.now();const ids=[this.config.temperature,this.config.humidity,this.config.co2].filter((x):x is string=>!!x);
 try{
 const url='history/period/'+encodeURIComponent(new Date(Date.now()-86400000).toISOString())+'?filter_entity_id='+encodeURIComponent(ids.join(','))+'&minimal_response&no_attributes';
 const series=await this.hass.callApi<Array<Array<{entity_id?:string;state?:string;s?:string}>>>('GET',url);
 const next:Record<string,number[]>={};for(const id of ids)next[id]=[];
 for(const entries of series){if(!Array.isArray(entries)||!entries.length)continue;
 const id=entries.find(row=>row.entity_id)?.entity_id;if(!id||!Object.hasOwn(next,id))continue;
 for(const row of entries){const raw=row.state??row.s;const n=Number(raw);if(raw!==undefined&&raw!==''&&raw!=='unknown'&&raw!=='unavailable'&&Number.isFinite(n))next[id].push(n)}
 }
 this.history=next;
 }catch(e){this.loadedAt=Date.now();console.warn('PirogovX history unavailable',e)}finally{this.loading=false}
}
 private sensor(id?:string){return id?val(this.hass?.states[id]):undefined}
 private graph(id:string,color:string){const a=this.history[id];if(!a||a.length<2)return html`<div class="muted">Недостаточно истории</div>`;const min=Math.min(...a),max=Math.max(...a),spread=Math.max(max-min,.1);const points=a.map((n,i)=>`${i/(a.length-1)*100},${39-(n-min)/spread*31}`).join(' ');const area='0,45 '+points+' 100,45';return html`<svg class="graph" viewBox="0 0 100 45" preserveAspectRatio="none" aria-label="График показаний за 24 часа"><polygon points=${area} fill=${color} fill-opacity="0.13"/><polyline points=${points} fill="none" stroke=${color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
 private metric(id:string|undefined,label:string,unit:string,color:string,digits=1){return id?html`<div class="panel metric third"><div class="label"><ha-icon icon=${label==='Температура'?'mdi:thermometer':label==='Влажность'?'mdi:water-percent':'mdi:molecule-co2'}></ha-icon> ${label}</div><div class="value">${format(this.sensor(id),unit,digits)}</div>${this.graph(id,color)}</div>`:nothing}
 private async coverAction(service:string){if(this.hass&&this.config?.cover)await this.hass.callService('cover',service,{entity_id:this.config.cover})}
 private async setCover(e:Event){if(this.hass&&this.config?.cover)await this.hass.callService('cover','set_cover_position',{entity_id:this.config.cover,position:100-Number((e.target as HTMLInputElement).value)})}
 private async runScene(entity?:string){if(!entity||!this.hass)return;const domain=entity.split('.')[0];if(domain!=='scene'&&domain!=='script')return;await this.hass.callService(domain,'turn_on',{entity_id:entity})}
 private comfort(){const t=this.sensor(this.config?.temperature),h=this.sensor(this.config?.humidity),co=this.sensor(this.config?.co2);const issues:string[]=[];if(t===undefined&&h===undefined&&co===undefined)return 'Нет данных датчиков';if(t!==undefined&&(t<18||t>23))issues.push(t<18?'Прохладно':'Жарко');if(h!==undefined&&(h<40||h>60))issues.push(h<40?'Низкая влажность':'Высокая влажность');if(co!==undefined&&co>=1000)issues.push('Повышен CO₂');return issues.length?issues.join(' · '):'Показатели в выбранных пределах'}
 render(){const c=this.config;if(!c)return html`<div class="panel">Настройте PirogovX UI</div>`;const cover=c.cover?this.hass?.states[c.cover]:undefined;const position=Number(cover?.attributes?.current_position??0);const closedPercent=100-position;const supportsPos=Boolean(Number(cover?.attributes?.supported_features??0)&4);const co=this.sensor(c.co2);return html`
 <header class="head"><ha-icon style="--mdc-icon-size:32px;color:#e6a15c" icon="mdi:bed-king-outline"></ha-icon><div><h2>${c.name||'Спальня'}</h2><div class="muted">Микроклимат и управление</div></div><div class="pill">${co===undefined?'Микроклимат':co<800?'CO₂ в норме':co<1200?'CO₂ повышен':'CO₂ высокий'}</div></header>
 <div class="grid">
 ${c.cover?html`<section class="panel half"><div class="coverheader"><div><div class="title">Шторы</div><div class="muted">${cover?.state==='open'?'Открыты':cover?.state==='closed'?'Закрыты':cover?.state||'Нет данных'} ${supportsPos?html`· ${closedPercent}%`:nothing}</div></div><img class="deviceart" alt="Шторы" src=${deviceIcon('curtains',cover?.state==='open'||position>0?'open':'closed')}></div>${supportsPos?html`<input class="range" type="range" min="0" max="100" .value=${String(closedPercent)} @change=${this.setCover} aria-label="Положение штор">`:nothing}<div class="buttons"><button @click=${()=>this.coverAction('open_cover')} aria-label="Открыть шторы">↑</button><button @click=${()=>this.coverAction('stop_cover')} aria-label="Остановить шторы">Ⅱ</button><button @click=${()=>this.coverAction('close_cover')} aria-label="Закрыть шторы">↓</button></div></section>`:nothing}
 ${c.camera?html`<section class="panel half"><div class="title">Камера спальни</div><div class="preview">${this.hass?.states[c.camera]?html`<span class="muted">Камера: нет изображения</span><img alt="Камера спальни" @error=${(e:Event)=>(e.currentTarget as HTMLImageElement).style.display='none'} src=${'/api/camera_proxy/'+encodeURIComponent(c.camera)+(this.hass?.states[c.camera]?.attributes?.access_token?'?token='+encodeURIComponent(String(this.hass.states[c.camera].attributes.access_token)):'')}>`:html`<span class="muted">Камера недоступна</span>`}</div></section>`:nothing}
 ${this.metric(c.temperature,'Температура',' °C','#f0a24b')}${this.metric(c.humidity,'Влажность','%','#d2aa8e',0)}${this.metric(c.co2,'Углекислый газ',' ppm','#a5bd77',0)}
 <section class=${c.scene_night||c.scene_morning?"panel wide":"panel full"}><div class="title">Состояние микроклимата</div><div class="summary"><span>Температура: ${format(this.sensor(c.temperature),' °C')}</span><span>Влажность: ${format(this.sensor(c.humidity),'%',0)}</span><span>CO₂: ${format(co,' ppm',0)}</span></div><div class="note">${this.comfort()}</div></section>
 ${c.scene_night||c.scene_morning?html`<section class="panel narrow"><div class="title">Сценарии</div><div class="scenes">${c.scene_night?html`<button @click=${()=>this.runScene(c.scene_night)}>Ночь</button>`:nothing}${c.scene_morning?html`<button @click=${()=>this.runScene(c.scene_morning)}>Утро</button>`:nothing}</div></section>`:nothing}
 </div>`}
 static getConfigElement(){return document.createElement('pirogovx-room-editor')}
 static getStubConfig():Config{return {type:'custom:pirogovx-room-card',name:'Спальня',temperature:'sensor.spalnia_datchik_klimata_temperatura',humidity:'sensor.spalnia_datchik_klimata_vlazhnost',co2:'sensor.datchik_so_uroven_uglekislogo_gaza',cover:'cover.shtory_curtain',camera:'camera.spalnya'}}
 getGridOptions(){return {columns:12,min_columns:3,rows:"auto" as const}}
 getCardSize(){return 6}
}
declare global {interface Window{customCards?:Array<Record<string,unknown>>}}
window.customCards ||= [];
window.customCards.push({type:'pirogovx-room-card',name:'PirogovX — Комната',description:'Карточка комнаты в кофейной палитре',preview:true});
console.info('PirogovX UI v0.2.8 loaded');
