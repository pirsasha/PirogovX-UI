import {Window} from 'happy-dom';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const w=new Window({url:'http://localhost:8123/'});
for(const key of ['window','document','HTMLElement','Element','Node','Document','customElements','CSSStyleSheet','MutationObserver','ShadowRoot','CustomEvent','Event','navigator'])Object.defineProperty(globalThis,key,{configurable:true,value:key==='window'?w:w[key]});
await import(pathToFileURL(path.resolve('dist/pirogovx-ui.js')).href);
assert.ok(customElements.get('pirogovx-room-card'));
assert.ok(customElements.get('pirogovx-device-card'));
assert.deepEqual(customElements.get('pirogovx-room-card').prototype.getGridOptions(),{columns:12,min_columns:3,rows:'auto'});
assert.deepEqual(customElements.get('pirogovx-device-card').prototype.getGridOptions(),{columns:6,min_columns:3,rows:'auto'});
const histories=[
 [{entity_id:'sensor.temp',state:'18.1'},{state:'18.3'},{state:'18.5'}],
 [{entity_id:'sensor.humidity',state:'29'},{state:'30'},{state:'31'}],
 [{entity_id:'sensor.co2',state:'533'},{state:'541'},{state:'520'}]
];
let calls=[];let historyCalls=0;
const ha={states:{'sensor.temp':{state:'18.1',attributes:{}},'sensor.humidity':{state:'29',attributes:{}},'sensor.co2':{state:'533',attributes:{}},'cover.test':{state:'closed',attributes:{current_position:0,supported_features:15}},'camera.test':{state:'idle',attributes:{access_token:'camera-token'}},'light.test':{state:'on',attributes:{friendly_name:'Настольная лампа'}}},callApi:async(method,url)=>{assert.equal(method,'GET');assert.ok(url.startsWith('history/period/'));historyCalls++;return histories;},callService:async(...a)=>{calls.push(a)}};
const room=document.createElement('pirogovx-room-card');room.setConfig({type:'custom:pirogovx-room-card',name:'Спальня',temperature:'sensor.temp',humidity:'sensor.humidity',co2:'sensor.co2',cover:'cover.test',camera:'camera.test',scene_night:'scene.night'});room.hass=ha;document.body.appendChild(room);await new Promise(r=>setTimeout(r,700));await room.updateComplete;
assert.equal(room.shadowRoot.querySelectorAll('svg.graph').length,3,'three live history graphs');
assert.ok(room.shadowRoot.querySelector('img.deviceart').src.includes('curtains-closed.svg'));
assert.ok(room.shadowRoot.querySelector('img[alt="Камера спальни"]').src.includes('token=camera-token'));
assert.equal(historyCalls,1);
assert.ok(room.shadowRoot.querySelector('svg.graph'),'history graph rendered');
const roomSparse=document.createElement('pirogovx-room-card');roomSparse.setConfig({type:'custom:pirogovx-room-card',name:'Спальня',temperature:'sensor.temp',humidity:'sensor.humidity',co2:'sensor.co2'});roomSparse.hass={...ha,callApi:async()=>[[{entity_id:'sensor.temp',s:'18.1'},{s:'18.4'}],[{state:'29',entity_id:'sensor.humidity'},{state:'30'}],[{entity_id:'sensor.co2',state:'530'},{state:'540'}]]};document.body.appendChild(roomSparse);await new Promise(r=>setTimeout(r,700));await roomSparse.updateComplete;assert.equal(roomSparse.shadowRoot.querySelectorAll('svg.graph').length,3,'short form history graph support');roomSparse.remove();
room.shadowRoot.querySelector('button[aria-label="Открыть шторы"]').click();await Promise.resolve();
assert.equal(calls.at(-1)[1],'open_cover');
room.shadowRoot.querySelector('.scenes button').click();await Promise.resolve();assert.equal(calls.at(-1)[0],'scene');assert.equal(calls.at(-1)[1],'turn_on');assert.equal(calls.at(-1)[2].entity_id,'scene.night');
const dev=document.createElement('pirogovx-device-card');dev.setConfig({type:'custom:pirogovx-device-card',name:'Лампа',entity:'light.test',device:'lamp'});dev.hass=ha;document.body.appendChild(dev);await dev.updateComplete;
assert.ok(dev.shadowRoot.querySelector('img').src.includes('lamp-on.svg'));
dev.shadowRoot.querySelector('button').click();await Promise.resolve();assert.equal(calls.at(-1)[1],'toggle');
ha.states['light.test']={state:'off',attributes:{friendly_name:'Настольная лампа'}};dev.hass={...ha};await dev.updateComplete;assert.ok(dev.shadowRoot.querySelector('img').src.includes('lamp-off.svg'));
const editor=customElements.get('pirogovx-device-card').getConfigElement();editor.setConfig({type:'custom:pirogovx-device-card',entity:'light.test',device:'lamp'});document.body.appendChild(editor);await editor.updateComplete;
let editorChanged=false;editor.addEventListener('config-changed',e=>{editorChanged=e.detail.config.device==='kettle'});editor.shadowRoot.querySelector('select').value='kettle';editor.shadowRoot.querySelector('select').dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(editorChanged,true);
const roomEditor=customElements.get('pirogovx-room-card').getConfigElement();roomEditor.setConfig({type:'custom:pirogovx-room-card',name:'Спальня'});document.body.appendChild(roomEditor);await roomEditor.updateComplete;assert.equal(roomEditor.shadowRoot.querySelectorAll('ha-entity-picker').length,7);
console.log('PASS: 2 components, 3 history graphs, camera token, cover action, scene action, on/off icons, light action and editors');room.remove();dev.remove();editor.remove();roomEditor.remove();w.happyDOM.abort();


