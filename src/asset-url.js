// Vite's base path keeps public artwork working on GitHub project Pages.
export function assetURL(file,base=import.meta.env?.BASE_URL||'/'){
 return `${base.endsWith('/')?base:base+'/'}assets/${file.replace(/^\/+/, '')}`;
}
