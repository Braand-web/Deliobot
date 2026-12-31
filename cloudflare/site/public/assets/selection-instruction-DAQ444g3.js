import{c as e,u as t}from"./chat-tag-references-Bg-8u_nP.js";var n={Explain:`Explain this selected text.`,Improve:`Improve this selected text.`,Shorten:`Shorten this selected text.`,Tone:`Change the tone of this selected text.`,Grammar:`Fix the grammar in this selected text.`};function r(e,t){return`${e.trim()}\n\n${t.replace(/\r\n?/gu,`
`).trim().split(`
`).map(e=>`> ${e}`).join(`
`)}`}function i(n,r,i){return`${t(`quote`,e(r.trim()),i)}\n\n${n.trim()}`}function a(e){let t=e.lastIndexOf(`

>`);if(t<=0)return null;let n=e.slice(0,t).trim(),r=e.slice(t+2).split(`
`);if(!n||r.length===0||r.some(e=>!/^>(?: |$)/u.test(e)))return null;let i=r.map(e=>e.replace(/^> ?/u,``)).join(`
`).trim();return i?{instruction:n,quote:i}:null}export{r as i,a as n,i as r,n as t};