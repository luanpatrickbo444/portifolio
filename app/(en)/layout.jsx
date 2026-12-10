import '../globals.css';
import '../corporate.css';
import Header from '../../components/Header';
import Footer from '../../components/en/Footer';
export const metadata={title:{default:'Luan Patrick | LP Technology',template:'%s | LP Technology'},description:'Software engineering, business automation, information security and custom digital products. Business presence in Brazil and the United States. Worldwide service.',metadataBase:new URL('https://luanpatrick.com.br'),openGraph:{type:'website',locale:'en_US',siteName:'LP Technology'},icons:{icon:'/icon.svg'}};
export default function RootLayout({children}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><Header lang="en"/><main id="main">{children}</main><Footer/></body></html>}
