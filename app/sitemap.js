import {projects} from '../lib/content';
const origin='https://luanpatrick.com.br';
export default function sitemap(){const pairs=[['/','/en'],['/solucoes','/en/solutions'],['/setores','/en/industries'],['/projetos','/en/projects'],['/sobre','/en/about'],['/contato','/en/contact'],...projects.map(p=>['/projetos/'+p.slug,'/en/projects/'+p.slug])];return pairs.flatMap(([pt,en])=>{const languages={'pt-BR':origin+pt,en:origin+en,'x-default':origin+pt};return [pt,en].map(path=>({url:origin+path,alternates:{languages}}))})}
