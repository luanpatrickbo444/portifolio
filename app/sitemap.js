import {projects} from '../lib/content';
export default function sitemap(){return ['','/solucoes','/setores','/projetos','/sobre','/contato',...projects.map(p=>'/projetos/'+p.slug)].map(path=>({url:'https://luanpatrick.com.br'+path}))}
