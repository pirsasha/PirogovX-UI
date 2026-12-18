import {LitElement, html, css, nothing} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
import {deviceIcon, type IconName} from './icons';
type State={state:string;attributes:Record<string,unknown>};
type HA={states:Record<string,State>;callService:(domain:string,service:string,data:Record<string,unknown>)=>Promise<unknown>};
type DeviceConfig={type:string;entity:string;name?:string;device?:IconName;show_button?:boolean};
@customElement('pirogovx-device-card')
export class PirogovXDeviceCard extends LitElement{
 static styles=css`:host{display:block;color:#f3eadf;font-family:Inter,Roboto,'Segoe UI',sans-serif;container-type:inline-size}*{box-sizing:border-box}.card{padding:12px 16px;border-radius:22px;border:1px solid rgba(255,255,255,.23);background:linear-gradient(135deg,rgba(255,255,255,.14) 0%,rgba(180,147,123,.07) 48%,rgba(255,255,255,.035) 100%);-webkit-backdrop-filter:blur(20px) saturate(145%);backdrop-filter:blur(20px) saturate(145%);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(255,255,255,.06),0 12px 32px rgba(0,0,0,.18);display:flex;align-items:center;gap:12px;min-height:98px}.name{font-size:17px;font-weight:700}.state{color:#d8bba2;font-size:13px;margin-top:8px}.art{width:103px;height:95px;object-fit:contain;filter:drop-shadow(0 7px 8px #0007)}.meta{flex:1;min-width:0}button{border:1px solid #ffffff33;border-radius:14px;padding:8px 12px;color:#f3eadf;background:#97705250;cursor:pointer;font-size:14px}button:hover{background:#a67c625e}button:disabled{opacity:.42;cursor:default}.err{color:#f7bba4;font-size:11px}@container(max-width:260px){.card{padding:10px;gap:7px;min-height:98px;flex-wrap:wrap}.art{width:64px;height:67px;flex:0 0 64px}.meta{min-width:0;flex:1 1 50px}.name{font-size:13px;overflow-wrap:anywhere}.state{font-size:11px;margin-top:3px}button{width:100%;padding:7px;font-size:12px}}`;
 @property({attribute:false}) hass?:HA;
 @state() private config?:DeviceConfig;
 @state() private error='';
 setConfig(config:DeviceConfig){if(!config?.entity)throw Error('Для PirogovX Device требуется entity');this.config=config}
 private get stateVal(){return this.config?.entity?this.hass?.states[this.config.entity]?.state:undefined}
 private get active(){
 const state=this.stateVal||'';const domain=this.config?.entity.split('.')[0];
 if(domain==='climate')return !['off','unavailable','unknown',''].includes(state);
 if(domain==='media_player')return !['off','unavailable','unknown','standby',''].includes(state);
 return ['open','on','opening','playing'].includes(state);
}
 private get controllable(){return this.config&&['cover','light','switch','fan','input_boolean','climate','media_player'].includes(this.config.entity.split('.')[0])}
 private async toggle(){if(!this.hass||!this.config||!this.controllable)return;const [domain]=this.config.entity.split('.');const cmd=domain==='cover'?(this.active?'close_cover':'open_cover'):['climate','media_player'].includes(domain)?(this.active?'turn_off':'turn_on'):'toggle';this.error='';try{await this.hass.callService(domain,cmd,{entity_id:this.config.entity})}catch(e){this.error=e instanceof Error?e.message:String(e)}}
 render(){if(!this.config)return nothing;const c=this.config;const device=c.device||'lamp';const on=this.active;const domain=c.entity.split('.')[0];const text=this.stateVal===undefined||this.stateVal==='unavailable'?'Недоступно':this.stateVal==='unknown'?'Неизвестно':domain==='cover'?(on?'Открыты':'Закрыты'):on?'Включено':'Выключено';return html`<div class="card"><img class="art" alt=${c.name||device} src=${deviceIcon(device,on?'on':'off')}><div class="meta"><div class="name">${c.name||this.hass?.states[c.entity]?.attributes?.friendly_name||'Устройство'}</div><div class="state">${text}</div>${this.error?html`<div class="err">${this.error}</div>`:nothing}</div>${this.controllable&&c.show_button!==false?html`<button @click=${this.toggle} ?disabled=${this.stateVal===undefined||this.stateVal==='unavailable'||this.stateVal==='unknown'} aria-label="Переключить устройство">${domain==='cover'?(on?'Закрыть':'Открыть'):(on?'Выключить':'Включить')}</button>`:nothing}</div>`}
 static getConfigElement(){return document.createElement('pirogovx-device-editor')}
 static getStubConfig():DeviceConfig{return {type:'custom:pirogovx-device-card',entity:'light.test',device:'lamp',name:'Свет'}}
 getGridOptions(){return {columns:6,min_columns:3,rows:"auto" as const}}
 getCardSize(){return 2}
}
(window as unknown as {customCards?:Array<Record<string,unknown>>}).customCards ||= [];
(window as unknown as {customCards:Array<Record<string,unknown>>}).customCards.push({type:'pirogovx-device-card',name:'PirogovX — Устройство',description:'Карточка устройства со сменой изображения',preview:true});
