'use client';
import {useState} from 'react';
import {projects} from '../lib/content';
import {ProjectCard} from './UI';
export default function ProjectFilter(){const [active,setActive]=useState('Todos');const categories=['Todos',...new Set(projects.map(p=>p.category))];const visible=active==='Todos'?projects:projects.filter(p=>p.category===active);return <><div className="filterbar"><div className="filters" role="group" aria-label="Filtrar projetos">{categories.map(c=><button key={c} type="button" aria-pressed={active===c} onClick={()=>setActive(c)}>{c}</button>)}</div><span aria-live="polite">{visible.length} projetos</span></div><div className="projectgrid">{visible.map(p=><ProjectCard key={p.slug} project={p}/>)}</div></>}
