import Link from 'next/link';
import {Brand} from '../Header';
import {email,nav} from '../../lib/content-en';
export default function Footer(){return <footer><div className="container footergrid"><div><Brand lang="en"/><p>Software, innovation and security for businesses.</p></div><div><h3>Company</h3>{nav.slice(1).map(([name,href])=><Link key={href} href={href}>{name}</Link>)}</div><div><h3>Contact</h3><a href={'mailto:'+email}>{email}</a><span>Brazil · United States (Miami, Florida) · Worldwide service</span><Link href="/en/contact">Request a proposal ↗</Link></div></div><div className="container footerbottom"><span>© 2026 Luan Patrick Boraschi Santos.</span><span>LP Technology · Software development</span></div></footer>}
