import {defineConfig} from 'vite';
import {cpSync, mkdirSync} from 'node:fs';
export default defineConfig({plugins:[{name:'pirogovx-copy-icons',closeBundle(){mkdirSync('dist/pirogovx-icons',{recursive:true});cpSync('assets/icons','dist/pirogovx-icons',{recursive:true})}}],build:{lib:{entry:'src/index.ts',name:'PirogovXUI',formats:['es'],fileName:()=> 'pirogovx-ui.js'}}});

