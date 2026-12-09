'use client';
import {useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {nav} from '../lib/content';
export function Brand(){return <Link href="/" className="brand" aria-label="LP Technology - início"><span className="brandmark">LP<span>.</span></span><span className="brandtext">LUAN PATRICK<small>TECHNOLOGY & SOFTWARE</small></span></Link>}
export default function Header(){const [open,setOpen]=useState(false);const path=usePathname();return <header><div className="topbar"><div className="container topinner"><span>Engenharia de software · Brasil</span><a href="mailto:comercial@luanpatrick.com.br">comercial@luanpatrick.com.br</a></div></div><div className="container nav"><Brand/><button className="menu" type="button" aria-expanded={open} aria-controls="mainnav" onClick={()=>setOpen(!open)}>{open?'Fechar ×':'Menu ☰'}</button><nav id="mainnav" className={open?'open':''} aria-label="Navegação principal">{nav.map(([label,url])=><Link key={url} href={url} onClick={()=>setOpen(false)} aria-current={(url==='/'?path==='/':path.startsWith(url))?'page':undefined}>{label}</Link>)}<Link className="btn navcta" href="/contato" onClick={()=>setOpen(false)}>Fale conosco <span>↗</span></Link></nav></div></header>}
