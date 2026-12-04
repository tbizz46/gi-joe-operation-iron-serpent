import {defineConfig} from 'vite';
export default defineConfig({
 base:process.env.PAGES_BASE_PATH||'/',
 server:{host:'0.0.0.0',port:3000,strictPort:true,allowedHosts:['d63608ae04f08191b35898cd671b5139--3000--preview.chatgpt.site']},
});
