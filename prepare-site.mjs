import {readFileSync,writeFileSync,mkdirSync,copyFileSync,existsSync,readdirSync,rmSync} from 'node:fs';
import {resolve,join,sep,parse} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

export const assets=['app.js','style.css','mark.svg','social-card.png','aristeidis-lekkas-white.png','ship-blueprint.png'];
const pages=[
 ['index.html','Nereon Dynamics | Vessel Performance & Maritime AI Agents','Vessel performance tools, maritime AI agents and workflow automation. Nereon Dynamics turns vessel reports into practical engineering decisions.'],
 ['solutions.html','Maritime Performance Tools & AI Agents | Nereon Dynamics','M/E and A/E analysis, fuel benchmarking, CII, FuelEU Maritime, EU ETS and AI agents for reporting and maritime workflows.'],
 ['contact.html','Contact Nereon Dynamics | Maritime Engineering, Athens','Discuss vessel performance tools and maritime AI agents with Nereon Dynamics. Based in Athens, Greece. Contact Aristeidis Lekkas.']
];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const hash=(s,algorithm='sha384')=>algorithm+'-'+createHash(algorithm).update(s).digest('base64');
export function normalizeURL(value){
 if(!value)return '';
 const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!u.hostname.includes('.')||/^(localhost|127\.|0\.)/.test(u.hostname))throw Error('Provide the final public HTTPS base URL, including the repository path when needed.');
 u.pathname=u.pathname.replace(/\/+$/,'')+'/';return u.href;
}
export function prepareSite({input,output,url='',index=true}={}){
 input=resolve(input||'.');output=resolve(output||'_site');const base=normalizeURL(url);
 if(input!==output){
  if(output===parse(output).root||input.startsWith(output+sep))throw Error('Output cannot contain the source directory.');
  const allowed=new Set([...assets,...pages.map(p=>p[0]),'404.html','robots.txt','sitemap.xml','_headers','.nojekyll']);
  if(existsSync(output)&&readdirSync(output).some(n=>!allowed.has(n)&&!/^google[a-f0-9]+\.html$/.test(n)))throw Error('Output contains unrelated files. Choose a dedicated empty publishing directory.');
 }
 const pageURL=name=>base?new URL(name==='index.html'?'':name,base).href:'';
 const structured=pages.map(([name,title,description])=>{
  const organization={'@type':'Organization',name:'Nereon Dynamics',description:'Maritime performance tools and AI agents.',email:'info@nereondynamics.com',address:{'@type':'PostalAddress',addressLocality:'Athens',addressCountry:'GR'}};
  const website={'@type':'WebSite',name:'Nereon Dynamics',inLanguage:'en'};
  const webpage={'@type':'WebPage',name:title,description,inLanguage:'en'};
  if(base){Object.assign(organization,{'@id':base+'#organization',url:base,logo:new URL('social-card.png',base).href});Object.assign(website,{'@id':base+'#website',url:base,publisher:{'@id':base+'#organization'}});Object.assign(webpage,{'@id':pageURL(name)+'#webpage',url:pageURL(name),isPartOf:{'@id':base+'#website'},about:{'@id':base+'#organization'}});}
  return JSON.stringify({'@context':'https://schema.org','@graph':[organization,website,webpage]}).replaceAll('<','\\u003c');
 });
 const policy=["default-src 'none'",`script-src 'self' ${structured.map(s=>"'"+hash(s,'sha256')+"'").join(' ')}`,"script-src-attr 'none'","style-src 'self' 'unsafe-inline'","style-src-elem 'self'","style-src-attr 'unsafe-inline'","img-src 'self' data:","font-src 'self'","connect-src 'self'","object-src 'none'","base-uri 'none'","form-action 'none'","frame-src 'none'","worker-src 'none'","upgrade-insecure-requests"].join('; ');
 const integrity={js:hash(readFileSync(join(input,'app.js'))),css:hash(readFileSync(join(input,'style.css')))};
 const documents=pages.map(([name,title,description],i)=>{
  let html=readFileSync(join(input,name),'utf8').replace(/<!-- release-head:start -->[\s\S]*?<!-- release-head:end -->/g,'').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/gi,'').replace(/<meta name="referrer"[^>]*>/gi,'');
  html=html.replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`).replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${esc(description)}">`);
  html=html.replace(/<meta charset="utf-8">/,`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${esc(policy)}"><meta name="referrer" content="strict-origin-when-cross-origin">`);
  html=html.replace(/<script\b[^>]*\bsrc="app\.js[^>]*><\/script>/,`<script src="app.js?v=37" integrity="${integrity.js}" defer></script>`);
  html=html.replace(/<link\b[^>]*\bhref="style\.css[^>]*>/,`<link rel="stylesheet" href="style.css?v=37" integrity="${integrity.css}">`);
  const meta=[`<meta name="robots" content="${index?'index, follow, max-image-preview:large':'noindex, nofollow'}">`,`<meta name="author" content="Nereon Dynamics">`,`<meta property="og:type" content="website">`,`<meta property="og:site_name" content="Nereon Dynamics">`,`<meta property="og:title" content="${esc(title)}">`,`<meta property="og:description" content="${esc(description)}">`,`<meta property="og:locale" content="en_GB">`,`<meta name="twitter:card" content="summary_large_image">`,`<meta name="twitter:title" content="${esc(title)}">`,`<meta name="twitter:description" content="${esc(description)}">`];
  if(base)meta.push(`<link rel="canonical" href="${esc(pageURL(name))}">`,`<meta property="og:url" content="${esc(pageURL(name))}">`,`<meta property="og:image" content="${esc(new URL('social-card.png',base).href)}">`,`<meta property="og:image:width" content="1200">`,`<meta property="og:image:height" content="630">`,`<meta property="og:image:alt" content="Nereon Dynamics. Vessel performance. Engineering intelligence.">`,`<meta name="twitter:image" content="${esc(new URL('social-card.png',base).href)}">`);
  meta.push(`<script type="application/ld+json">${structured[i]}</script>`);
  html=html.replace('</head>','<!-- release-head:start -->'+meta.join('')+'<!-- release-head:end --></head>');
  return [name,html];
 });
 mkdirSync(output,{recursive:true});
 for(const asset of assets){if(!existsSync(join(input,asset)))throw Error('Missing required public asset: '+asset);if(input!==output)copyFileSync(join(input,asset),join(output,asset));}
 for(const [name,html]of documents)writeFileSync(join(output,name),html);
 writeFileSync(join(output,'robots.txt'),`User-agent: *\n${index?'Allow: /':'Disallow: /'}\n${base&&index?'Sitemap: '+new URL('sitemap.xml',base).href+'\n':''}`);
 if(base)writeFileSync(join(output,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(([n])=>`  <url><loc>${esc(pageURL(n))}</loc></url>`).join('\n')+'\n</urlset>\n');
 else rmSync(join(output,'sitemap.xml'),{force:true});
 // Permit Google's plain-text ownership file without publishing arbitrary HTML.
 for(const name of readdirSync(input).filter(n=>/^google[a-f0-9]+\.html$/.test(n))){
  const content=readFileSync(join(input,name),'utf8').trim();
  if(content!=='google-site-verification: '+name)throw Error('Unexpected Google verification file content: '+name);
  if(input!==output)copyFileSync(join(input,name),join(output,name));
 }
 writeFileSync(join(output,'_headers'),'/*\n  Content-Security-Policy: '+policy+"; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n  Cross-Origin-Resource-Policy: same-origin\n  Strict-Transport-Security: max-age=31536000\n  Cache-Control: public, max-age=0, must-revalidate\n");
 writeFileSync(join(output,'.nojekyll'),'');
 const notFound=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${esc(policy)}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Nereon Dynamics</title><link rel="stylesheet" href="${base?esc(new URL('style.css',base).href):'style.css'}" integrity="${integrity.css}"></head><body><main class="section light error-page"><h1>Page not found.</h1><p>The page may have moved.</p><a class="button" href="${base?esc(base):'index.html'}">Return to Nereon Dynamics</a></main></body></html>`;
 writeFileSync(join(output,'404.html'),notFound);
 return {output,base,index,integrity,policy};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');if(!a.startsWith('--')||i<0)throw Error('Use --input=PATH --output=PATH --url=https://your-public-url/');return[a.slice(2,i),a.slice(i+1)];}));
 if(args['require-url']==='true'&&!(args.url||process.env.SITE_URL))throw Error('The publishing URL was not supplied. Configure GitHub Pages before running the workflow.');
 const result=prepareSite({input:args.input||'.',output:args.output||'_site',url:args.url||process.env.SITE_URL||'',index:args.index!=='false'});
 console.log(result.base?'Ready: '+result.base:'Ready. GitHub Actions will configure the public URL and sitemap automatically.');
}
