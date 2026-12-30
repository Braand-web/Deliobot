import{nx as e}from"./ipc-B8kWGZgY.js";var t=`'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`,n=`&#8199;&#65279;&#847; `.repeat(60),r=140,i=600,a={width:160,height:60},o={width:280,height:80},s=60,c=/^--[ \t]*$/u,l=/^#[0-9a-f]{6}$/u,u={size:16,line:26,color:`#34303a`},d=`#6f6a75`,f=`#211e25`,p={background:`#ffffff`,padding:16,body:{size:14,line:21,color:`#222222`},rule:`#d9d6dd`,width:520,gap:32,logoGap:14,name:{size:15,line:22,color:f},title:{size:13,line:20,color:d},detail:{size:13,line:21,color:d}},m=/https?:\/\/[^\s<>"']*[^\s<>"'.,;:!?)\]]|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/gu,h=`color:inherit;text-decoration:underline;`,g=`delio-email-design`;RegExp(`<meta name="${g}" content="([^"]*)">`,`u`);function _(e){let t=D(e.text),n=e.card??null,i={letter:n?{...t,signature:[]}:t,palette:j(e.color),logo:e.logo,picture:e.picture,card:n},a=[t.greeting,...t.paragraphs.flat()].filter(e=>e!==null).join(` `).slice(0,r),{background:o,body:s}=N[e.design](i),c=e.marker?JSON.stringify(e.marker):null;return{preheader:a,html:ee({title:e.subject,preheader:a,background:o,body:s,marker:c})}}function v(e){return[e.fullName,e.jobTitle,...e.lines,...e.links.map(C)].map(e=>e.trim()).filter(e=>e!==``).join(`
`)}function y(t){return l.test(t)?t:e}function b(e){let{name:n,title:r,detail:i,logoGap:a,width:o,rule:s,padding:c,gap:l}=p,u=y(e.color),d=e.lines.filter(e=>e.trim()!==``).map(G),f=e.links.map(e=>`<a href="${$(e.url)}" style="color:${u};font-weight:700;text-decoration:underline;">${$(e.label)}</a>`),m=[...d,...f].join(`<br>`),h=[e.fullName.trim()?`<p style="margin:0;font-family:${t};font-size:${n.size}px;line-height:${n.line}px;font-weight:700;color:${n.color};">${$(e.fullName.trim())}</p>`:``,e.jobTitle.trim()?`<p style="margin:0;font-family:${t};font-size:${r.size}px;line-height:${r.line}px;color:${r.color};">${$(e.jobTitle.trim())}</p>`:``].join(``);return`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:${o}px;border-top:1px solid ${s};border-collapse:collapse;">
  <tr><td style="padding:${c}px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
  ${e.logo?`<tr><td style="padding:0 0 ${a}px;">${T(e.logo)}</td></tr>`:``}
  <tr><td style="padding:0;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
      <tr>
        <td valign="top" style="padding:0 ${l}px 0 0;font-family:${t};font-size:${i.size}px;line-height:${i.line}px;color:${i.color};">${m||`&nbsp;`}</td>
        <td valign="top" align="right" style="padding:0;text-align:right;">${h||`&nbsp;`}</td>
      </tr>
    </table>
  </td></tr>
</table>`}function x(e){let{paragraphs:t,greeting:n}=D(e);return n?[[n],...t]:t}function S(e){let{body:n,background:r,padding:i}=p,a=x(e.text).map(e=>H(U(e),n,n.line)).join(``);return`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
<title>${$(e.subject)}</title>
</head>
<body style="margin:0;padding:${i}px;background:${r};">
<div dir="auto" style="font-family:${t};word-break:break-word;overflow-wrap:break-word;">
${a}${b(e.card)}
</div>
</body>
</html>`}function C(e){let t=e.url.replace(/^(?:mailto|tel):/iu,``);return`${e.label.trim()}: ${t}`}function w(e){return J(e,o.width,o.height)}function T(e){let{width:t,height:n}=w(e);return`<img src="${$(e.src)}" width="${t}" height="${n}" alt="" style="display:block;width:${t}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;">`}function E(e,t){return e?`${K(t)}${b(e)}`:``}function D(e){let t=e.replace(/\r\n?/gu,`
`).split(`
`),n=t.findLastIndex(e=>c.test(e)),r=n===-1?t:t.slice(0,n),i=n===-1?[]:A(t.slice(n+1)),a=k(r),[o,...s]=a;return o&&o.length===1&&O(o[0]??``)?{greeting:o[0]??null,paragraphs:s,signature:i}:{greeting:null,paragraphs:a,signature:i}}function O(e){let t=e.trim();return t.length<=s&&/[,!]$/u.test(t)}function k(e){let t=[],n=[];for(let r of e)r.trim()===``?(n.length>0&&t.push(n),n=[]):n.push(r.trimEnd());return n.length>0&&t.push(n),t}function A(e){let t=e.map(e=>e.trimEnd()),n=t.findIndex(e=>e!==``);if(n===-1)return[];let r=t.findLastIndex(e=>e!==``);return t.slice(n,r+1)}function j(t){let n=l.test(t)?t:e;return{accent:n,tint:M(n,`#ffffff`,.88),line:M(n,`#ffffff`,.7),deep:M(n,`#000000`,.78)}}function M(e,t,n){let r=(e,t)=>Number.parseInt(e.slice(1+t*2,3+t*2),16);return`#${[0,1,2].map(i=>Math.round(r(e,i)*(1-n)+r(t,i)*n).toString(16).padStart(2,`0`)).join(``)}`}var N={banner:P,card:F,letter:I,editorial:L};function P(e){let{palette:t,picture:n,logo:r}=e;return{background:`#ffffff`,body:(n?Z(n,t.tint):r?q(t.tint,`28px 48px`,Y(r)):`<tr><td style="background:${t.accent};height:6px;line-height:6px;font-size:6px;">&nbsp;</td></tr>`)+q(`#ffffff`,`40px 48px 44px`,(n&&r?`${Y(r)}${K(28)}`:``)+R(e,u,{size:21,line:28,color:f}))}}function F(e){let{palette:t,picture:n,logo:r}=e,i=r||n?`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" style="padding:0;">${r?Y(r):`&nbsp;`}</td>
          ${n?`<td valign="middle" class="k-art" align="right" width="210" style="width:210px;padding:0;">${X(n,210,140)}</td>`:``}
        </tr>
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 24px;">
        <tr><td style="border-top:1px solid ${t.line};font-size:0;line-height:0;">&nbsp;</td></tr>
      </table>`:``,a=`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border:1px solid ${t.line};border-radius:12px;border-collapse:separate;">
  <tr>
    <td class="k-card" style="padding:28px 36px 38px;">
      ${i}
      ${R(e,{size:16,line:26,color:`#38333c`},{size:22,line:29,color:f})}
    </td>
  </tr>
</table>`;return{background:t.tint,body:q(t.tint,`24px`,a,`k-frame`)}}function I(e){let{palette:n,picture:r,logo:i,letter:a,card:o}=e,s=q(`#ffffff`,`38px 48px 46px`,(i?`${Y(i)}${K(24)}`:``)+z(a.greeting,u)+V(a.paragraphs,u,0)+E(o,u.line)),c=a.signature.length>0;if(!c&&!r)return{background:`#ffffff`,body:s};let[l=``,...d]=a.signature,f=c?`<p style="margin:0 0 7px;font-size:23px;line-height:29px;font-weight:600;color:#ffffff;">${$(l)}</p>${d.length>0?`<p style="margin:0;font-size:13px;line-height:19px;color:${M(n.accent,`#ffffff`,.6)};">${U(d)}</p>`:``}`:`&nbsp;`;return{background:`#ffffff`,body:s+`<tr>
  <td style="background:${n.deep};padding:0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td valign="top" style="padding:32px 12px 28px 48px;font-family:${t};">${f}</td>
        ${r?`<td valign="bottom" class="k-art" align="right" width="300" style="width:300px;padding:0;">${X(r,300,170)}</td>`:``}
      </tr>
    </table>
  </td>
</tr>`}}function L(e){let{palette:n,picture:r,logo:i,letter:a}=e,[o=[],...s]=a.paragraphs,c=a.greeting?`<p style="margin:${i?30:0}px 0 8px;font-family:${t};font-size:15px;line-height:20px;color:${d};">${$(a.greeting)}</p>`:i?K(24):``,l=`<tr>
  <td class="k-pad" style="background:${n.tint};padding:28px 16px 28px 40px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td valign="top" style="padding:0 12px 0 0;">
          ${i?Y(i):``}
          ${c}
          <h1 class="k-hero" style="margin:0;font-family:${t};font-size:25px;line-height:31px;font-weight:600;color:${f};">${U(o)}</h1>
        </td>
        ${r?`<td valign="bottom" class="k-art" align="right" width="240" style="width:240px;padding:0;">${X(r,240,180)}</td>`:``}
      </tr>
    </table>
  </td>
</tr>`,u={size:15,line:24,color:`#39333e`},p=V(s,u,0)+B(a.signature,u,n)+E(e.card,u.line);return{background:`#ffffff`,body:l+(p?q(`#ffffff`,`30px 40px 34px`,p):``)}}function R(e,n,r){let{letter:i,palette:a,card:o}=e,s=i.greeting?`<h1 style="margin:0 0 24px;font-family:${t};font-size:${r.size}px;line-height:${r.line}px;font-weight:600;color:${r.color};">${$(i.greeting)}</h1>`:``,c=i.signature.length>0;return s+V(i.paragraphs,n,c?n.line:0)+B(i.signature,n,a)+E(o,n.line)}function z(e,t){return e?H($(e),t):``}function B(e,n,r){if(e.length===0)return``;let[i=``,...a]=e,o=`<div style="width:32px;height:2px;line-height:2px;font-size:2px;background:${r.accent};margin:0 0 14px;">&nbsp;</div>`,s=`<p style="margin:0;font-family:${t};font-size:${n.size}px;line-height:${n.line}px;font-weight:600;color:${f};">${$(i)}</p>`,c=a.length>0?`<p style="margin:0;font-family:${t};font-size:13px;line-height:20px;color:${d};">${U(a)}</p>`:``;return o+s+c}function V(e,t,n){return e.map((r,i)=>H(U(r),t,i===e.length-1?n:t.line)).join(``)}function H(e,n,r=n.line){return`<p style="margin:0 0 ${r}px;font-family:${t};font-size:${n.size}px;line-height:${n.line}px;color:${n.color};">${e}</p>`}function U(e){return e.map(G).join(`<br>`)}function W(e){return e.matchAll(m)}function G(e){let t=``,n=0;for(let r of W(e)){let[i]=r;t+=$(e.slice(n,r.index));let a=i.includes(`://`)?i:`mailto:${i}`;t+=`<a href="${$(a)}" style="${h}">${$(i)}</a>`,n=r.index+i.length}return t+$(e.slice(n))}function K(e){return`<div style="height:${e}px;line-height:${e}px;font-size:${e}px;">&nbsp;</div>`}function q(e,t,n,r=`k-pad`){return`<tr><td class="${r}" style="background:${e};padding:${t};">${n}</td></tr>`}function J(e,t,n){let r=Math.min(t/e.width,n/e.height,1);return{width:Math.max(1,Math.round(e.width*r)),height:Math.max(1,Math.round(e.height*r))}}function Y(e){let{width:t,height:n}=J(e,a.width,a.height);return`<img class="k-logo" src="${$(e.src)}" width="${t}" height="${n}" alt="" style="display:block;width:${t}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;">`}function X(e,t,n){let{width:r,height:i}=J(e,t,n);return Q(e.src,r,i,`margin-left:auto;`)}function Z(e,t){let n=i,r=Math.max(1,Math.round(e.height*i/e.width));return`<tr><td style="background:${t};padding:0;font-size:0;line-height:0;">${Q(e.src,n,r)}</td></tr>`}function Q(e,t,n,r=``){return`<img src="${$(e)}" width="${t}" height="${n}" alt="" style="display:block;${r}width:100%;max-width:${t}px;height:auto;border:0;outline:none;text-decoration:none;">`}function $(e){return e.replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`).replaceAll(`"`,`&quot;`).replaceAll(`'`,`&#39;`)}function ee(e){return`<!doctype html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no, url=no">
${e.marker===null?``:`<meta name="${g}" content="${$(e.marker)}">\n`}<title>${$(e.title)}</title>
<!--[if mso]>
<noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
<style>body, table, td, p, h1 { font-family: Arial, sans-serif !important; }</style>
<![endif]-->
<style>
  :root { color-scheme: light only; supported-color-schemes: light only; }
  @media (max-width: 620px) {
    .k-pad { padding-left: 24px !important; padding-right: 24px !important; }
    .k-frame { padding: 12px !important; }
    .k-card { padding-left: 22px !important; padding-right: 22px !important; }
    .k-hero { font-size: 21px !important; line-height: 27px !important; }
    .k-art { width: 42% !important; }
    .k-logo { max-width: 120px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;width:100%;background:${e.background};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;">${$(e.preheader)}${n}</div>
<div role="article" aria-roledescription="email" aria-label="${$(e.title)}" dir="auto">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${e.background};">
  <tr>
    <td align="center" style="padding:0;">
      <!--[if mso]><table role="presentation" width="${i}" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:${i}px;margin:0 auto;word-break:break-word;overflow-wrap:break-word;">
${e.body}
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
</div>
</body>
</html>`}export{S as n,v as r,_ as t};