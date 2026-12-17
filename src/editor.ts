import {LitElement, html, css} from 'lit';
import {customElement, property, state} from 'lit/decorators.js';
type EditorConfig={type:string;name?:string;temperature?:string;humidity?:string;co2?:string;cover?:string;camera?:string;entity?:string;device?:string};
const fields=[['temperature','Температура'],['humidity','Влажность'],['co2','CO₂'],['cover','Шторы'],['camera','Камера'],['scene_night','Сцена «Ночь»'],['scene_morning','Сцена «Утро»']];
const styling=css`:host{display:block;color:var(--primary-text-color,#f3eadf);font-family:Roboto,Arial,sans-serif}.row{display:flex;align-items:center;gap:12px;padding:8px 0}.row label{min-width:110px;font-size:13px}.row input,.row select{flex:1;min-width:0;padding:10px;border:1px solid var(--divider-color,#88685a);background:var(--card-background-color,#322822);color:var(--primary-text-color,#f3eadf);border-radius:8px}ha-entity-picker{flex:1;min-width:0}`;
class BaseEditor extends LitElement{
 static styles=styling;
 @property({attribute:false}) hass?:unknown;
 @state() protected config:EditorConfig={type:''};
 setConfig(config:EditorConfig){this.config={...config}}
 protected setValue(key:string,value:string){const next={...this.config,[key]:value};this.config=next;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:next},bubbles:true,composed:true}))}
 protected field(key:string,label:string){return html`<div class="row"><label>${label}</label><ha-entity-picker .hass=${this.hass} .value=${(this.config as Record<string,unknown>)[key]||''} @value-changed=${(e:CustomEvent)=>this.setValue(key,e.detail.value||'')}></ha-entity-picker></div>`}
 protected nameInput(){return html`<div class="row"><label>Название</label><input .value=${this.config.name||''} @change=${(e:Event)=>this.setValue('name',(e.target as HTMLInputElement).value)}></div>`}
}
@customElement('pirogovx-room-editor')
export class RoomEditor extends BaseEditor{
 render(){return html`${this.nameInput()}${fields.map(([id,label])=>this.field(id,label))}`}
}
@customElement('pirogovx-device-editor')
export class DeviceEditor extends BaseEditor{
 render(){return html`${this.nameInput()}${this.field('entity','Устройство')}<div class="row"><label>Изображение</label><select .value=${this.config.device||'lamp'} @change=${(e:Event)=>this.setValue('device',(e.target as HTMLSelectElement).value)}><option value="curtains">Шторы</option><option value="kettle">Чайник</option><option value="bathtub">Ванна</option><option value="aircon">Кондиционер</option><option value="lamp">Светильник</option><option value="tv">Телевизор</option></select></div>`}
}
