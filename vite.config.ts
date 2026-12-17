import {defineConfig} from 'vite';
export default defineConfig({build:{lib:{entry:'src/index.ts',name:'PirogovXUI',formats:['es'],fileName:()=> 'pirogovx-ui.js'}}});
