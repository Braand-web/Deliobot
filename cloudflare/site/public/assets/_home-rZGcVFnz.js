const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/agent-machine-painter-CVfao4Fa.js","assets/app-logo-shape-CCoH5iO5.js","assets/provider-logo-shape-1qgHe_32.js","assets/landing-content-CFAUDBvk.js","assets/rival-mark-shapes-Cs66uAFy.js","assets/compare-BL8WbeWx.js","assets/site-metadata-lIWVhK2c.js","assets/landing-links-CmLApbSx.js","assets/agent-machine-CqYeL626.js","assets/AgentAvatar-sNaVKk3I.js","assets/AgentAvatar-2kK18osO.js","assets/web-C1okQiVY.js","assets/solid-Bz30ubL8.js","assets/bloub-avatar-vw3jLpdR.js","assets/ipc-B8kWGZgY.js","assets/runtime-values-DsYdUoN6.js","assets/ipc-chat-channels-B29BTJMl.js","assets/ipc-decoding-DESPU0UI.js","assets/app-language-7KtxebVR.js","assets/ipc-mcp-servers-BqQ-H1Dd.js","assets/ipc-skills-Dc5YKnLF.js","assets/validation-CgAnbwvq.js","assets/agent-template-links-Cw8J651v.js","assets/chat-chart-C8LO3RP1.js","assets/credit-media-CavEK0R6.js","assets/credits-Dw3xkeYK.js","assets/billing-ChRbZXj7.js","assets/plugin-links-808DufX_.js","assets/tint-dFvgcWbP-leMd7mdy.js","assets/utils-Z0O6QBVq.js","assets/document-rendering-AgSoOT-v.js","assets/on-screen-YCGpLP0x.js"])))=>i.map(i=>d[i]);
import{I as e,P as t,W as n,Z as r,_ as i,f as a,n as o,s,u as c,w as l}from"./solid-Bz30ubL8.js";import{J as u,U as d,V as f,a as p,it as m,q as h,rt as g,st as _,t as v,u as y}from"./SiteHeader-BRn5Rokk.js";import{t as b}from"./useMatch-BF1xO6GM.js";import{C as x,D as S,S as C,T as w,_ as T,a as E,c as D,f as O,g as k,j as A,k as j,l as M,o as N,p as P,s as F,u as I,v as L,w as R,x as z,y as B}from"./web-C1okQiVY.js";import{t as V}from"./src-Gdpth0Vl.js";import{n as H,r as U}from"./analytics-CG_wNWxr.js";import{t as W}from"./ContentCallToAction-BxCqjDa8.js";import{Hn as G,Un as ee,la as te,pa as ne}from"./xOPaXELf-B_n4ggNE.js";import{t as K}from"./PlatformLogo-C0jxz0n3.js";import{t as q}from"./ProviderLogo-BJ5aGRKn.js";import{a as J,c as re,i as ie,l as ae,n as oe,o as se,r as ce,s as le,t as Y,u as ue}from"./agent-machine-CqYeL626.js";import{n as de,r as X,t as fe}from"./HeroDownloadSelector-Bx4Hrran.js";import{t as Z}from"./preload-helper-7y9sWmk5.js";import{t as pe}from"./link-2stfNtfV.js";import{t as me}from"./android-apk-CraC3qNM.js";import{n as he,t as ge}from"./download-platforms-LS9RqQVt.js";import{i as _e,r as Q,t as ve}from"./landing-links-CmLApbSx.js";import{n as ye,t as be}from"./mobile-apps-C0oPK_VE.js";import{t as xe}from"./compare-BL8WbeWx.js";import{a as Se,c as Ce,d as we,f as Te,g as Ee,h as De,i as Oe,l as ke,m as Ae,o as je,p as Me,r as Ne,s as Pe,t as Fe,u as Ie}from"./landing-content-CFAUDBvk.js";import{t as Le}from"./RivalMark-BYatZVGd.js";import{n as Re}from"./landing-preview-messages-dixt7Vo7.js";import{a as ze,l as Be}from"./utils-Z0O6QBVq.js";import{t as Ve}from"./LandingGlow-BATP5NKD.js";import{f as He}from"./license-COeFXtDY.js";import"./referral-BUjHleMk.js";import{n as Ue}from"./format-D6ULloF9.js";import{n as We,t as Ge}from"./money-DVNzKJiW.js";import{t as Ke}from"./_home-BE-VEQ9D.js";function qe(e,t,n,r){let i=t.getBoundingClientRect();return[(e.clientX-i.left)*n/i.width,(e.clientY-i.top)*r/i.height]}function Je([e,t],[n,r]){return Math.hypot(e-n,t-r)}function Ye(e,t,n){let r=null,i=n?35:8;for(let a of oe.toReversed()){let o=e.cables[a];if(!o)continue;let s=!n&&o===e.hover?3:0,c=Math.min(Je(t,Y(e,o,`top`)),Je(t,Y(e,o,`bottom`)))-43;for(let e of o.path)c=Math.min(c,Je(t,e)-18);if(c<=s)return o;c-s<i&&(r=o,i=c-s)}return r}function Xe({state:e,draw:t,click:n,connect:r,playing:i,defer:a,syncTasks:o,syncTime:s}){let c=null,l=(e,t,n,r)=>{e.setPointerCapture(t.pointerId),e.style.cursor=`grabbing`,c={id:t.pointerId,element:e,start:[t.clientX,t.clientY],move:n,end:r,dragged:!1},a()},u=e=>{c&&e.pointerId===c.id&&(Je(c.start,[e.clientX,e.clientY])>=4&&(c.dragged=!0),c.move(e,c.dragged))},d=e=>{let n=c;n&&(c=null,n.element.hasPointerCapture(n.id)&&n.element.releasePointerCapture(n.id),n.element.style.cursor=``,n.end(e,n.dragged),a(),t())},f=e=>{e.pointerId===c?.id&&(u(e),d(!1))},p=e=>{e&&e.pointerId!==c?.id||d(!0)},m=e=>{e.key===`Escape`&&p()},h=r=>{let i=Math.max(0,Math.min(100,Math.round(r)))/100;e.level!==i&&(Math.floor(i*12)!==Math.floor(e.level*12)&&n(300+i*600),e.level=i,t())},g=n=>{if(c||!n.isPrimary||n.button!==0)return;let r=n.currentTarget,i=r.querySelector(`input`);if(!i)return;let a=e=>qe(e,r,260,260),[o,s]=a(n),u=e.level*100,d=Math.hypot(o-130,s-130),f=d<48,p=s>211&&Math.abs(o-130)>84,m=Math.atan2(o-130,130-s),g=d>94&&!p?Math.max(0,Math.min(100,50+m*100/4.8)):u,_=t=>{h(t),i.value=String(Math.round(e.level*100))};e.dialing=!0,l(r,n,(e,t)=>{if(!t)return;let[n,r]=a(e);if(f)_(u+(n-o+s-r)/2);else{if(Math.hypot(n-130,r-130)<24)return;let e=Math.atan2(n-130,130-r),t=e-m;m=e,g=Math.min(100,Math.max(0,g+Math.atan2(Math.sin(t),Math.cos(t))*100/4.8)),_(g)}},(t,n)=>{e.dialing=!1,t?_(u):!n&&!f&&_(p?u+(o<130?-5:5):50+m*100/4.8)}),t()},_=t=>{t.settling=i()?{start:e.seconds,top:Y(e,t,`top`),bottom:Y(e,t,`bottom`)}:null},v=(t,n,i)=>{let a=e.cables.find(e=>e[n]===i);a&&a!==t&&(_(a),a[n]=t[n],t[n]=i,r(t))},y=(e,t=1)=>{c||(_(e),v(e,`bottom`,(e.bottom+t+3)%3))},b=n=>{e.hover!==n&&(e.hover=n,t())},x=r=>{if(c||!r.isPrimary||r.button!==0)return;let i=r.currentTarget,a=e=>qe(e,i,637,414),o=a(r),s=Ye(e,o,r.pointerType===`touch`);if(!s)return;let u=o[1]<222?`top`:`bottom`;e.hover=null,e.drag={cable:s,row:u,point:Y(e,s,u),target:null},l(i,r,(r,i)=>{let o=e.drag;if(!o||!i)return;let[s,c]=a(r),l=Math.max(0,Math.min(2,Math.round((s-102)/216.5))),u=Math.abs(c-222)<16?o.row:c<222?`top`:`bottom`,d=re(u,l),f=Je([s,c],d),p=f<92&&s>=0&&s<=637&&c>=0&&c<=414?l:null;p!==null&&(o.target!==p||o.row!==u)&&n(390),p!==null&&(o.row=u),o.target=p;let m=p===null?0:Math.max(0,1-f/65);o.point=[Math.max(36,Math.min(601,s+(d[0]-s)*m)),Math.max(90,Math.min(342,c+(d[1]-c)*m))],t()},(t,n)=>{let r=e.drag;n&&_(s),e.drag=null,r&&!t&&(n?r.target!==null&&v(s,r.row,r.target):y(s))}),t()},S=t=>{c||t.pointerType===`touch`||t.buttons||(b(Ye(e,qe(t,t.currentTarget,637,414),!1)),t.currentTarget.style.cursor=e.hover?`grab`:`default`)},C=n=>{let r=J(e);e.pull=null;let a=(-n%e.tasks.length+e.tasks.length)%e.tasks.length;e.tasks=[...e.tasks.slice(a),...e.tasks.slice(0,a)],e.feedAt=e.seconds,e.feed=i()?r-n:0,o(),t()},w=()=>{e.printAt=1/0;let t=e.tasks.findIndex(t=>t.agent===e.current.agent);if(t<0)return;let n=e.tasks[t];n?.checked&&(n.changedAt=e.seconds+(i()?.1:-1)),C(t===2?1:-t)},T=r=>{let s=e.tasks[r];s&&(e.printAt=1/0,e.tasks[r]={...s,checked:!s.checked,changedAt:e.seconds-+!i()},s.checked?(e.smileAt=-10,e.partyAt=-10):(e.smileAt=e.seconds,e.tasks.every(e=>e.checked)&&(e.partyAt=e.seconds)),n(s.checked?340:1040),o(),a(),t())},E=(r,i)=>{if(c||!r.isPrimary||r.button!==0)return;let a=r.currentTarget,o=a.getBoundingClientRect().height,s=J(e);e.pull=s;let u=e.printAt;e.printAt=1/0;let d=r.clientY;l(a,r,(r,i)=>{if(!i)return;let a=s+(r.clientY-d)/o;Math.round(a)!==Math.round(e.pull??0)&&n(610),e.pull=a,t()},(t,n)=>{let r=e.pull??0;if(!n&&!t){let e=(i-Math.round(r)%3+3)%3;T(e)}t&&(e.printAt=u),C(t?0:Math.round(r))}),t()},D=t=>{c||(e.printAt=1/0,n(610),C(t),a())},O=(n,r=!1)=>{n!==e.minutes&&(e.before=e.minutes,e.minutes=n,e.flipAt=e.seconds-(r||!i()?1:0),s(),t())},k=(t,r,i=!1)=>{let a=t===`hour`?24:60,o=(r%a+a)%a-ce(e.minutes,t);e.advanceAt=1/0,o&&(O(e.minutes+o*(t===`hour`?60:1),i),n(t===`hour`?420:570))},A=(n,r)=>{if(c||!n.isPrimary||n.button!==0)return;let i=n.currentTarget,a=i.getBoundingClientRect(),o=n.clientY,s=ce(e.minutes,r),u=e.advanceAt;e.advanceAt=1/0,e.adjusting=r,l(i,n,(e,t)=>{if(!t)return;let n=Math.round((o-e.clientY)/Math.max(12,a.height/6));k(r,s+n,!0)},(t,n)=>{e.adjusting=null,t?(k(r,s,!0),e.advanceAt=u):n||k(r,s+(o<a.top+a.height*.55?1:-1))}),t()},j=r=>{e.switchFrom=ae(e),e.switchDrag=null,e.switchedAt=e.seconds-+!i(),r!==e.routine&&(e.routine=r,e.advanceAt=1/0,n(r?940:280),s()),t()};return{paper:E,toggleTask:T,roll:D,print:w,clock:A,setField:k,slideRoutine:(n,r)=>{if(c||!n.isPrimary||n.button!==0)return;let i=n.currentTarget,a=i.getBoundingClientRect().width*r,o=ae(e),s=n.clientX;l(i,n,(n,r)=>{r&&(e.switchDrag=Math.max(0,Math.min(1,o+(n.clientX-s)/a)),t())},(t,n)=>{j(t?e.routine:n?(e.switchDrag??o)>=.5:!e.routine)})},toggleRoutine:()=>j(!e.routine),tick:t=>{!t&&e.seconds>=e.printAt&&e.pull===null&&w(),e.seconds>=e.advanceAt&&(O(e.minutes===480?478:e.minutes+1),e.advanceAt=e.seconds+3)},busy:()=>c!==null,dial:g,patch:x,move:u,release:f,cancel:p,cancelOnEscape:m,cycle:y,hoverPatch:S,hoverClock:(e,t)=>{!c&&e.pointerType!==`touch`&&b(t)},leave:()=>b(null),setLevel:h}}var Ze=j(`<section class="landing-section landing-machine"aria-labelledby=machine-title id=machine><div class=landing-section-inner><header class="landing-section-heading machine-heading"><h2 id=machine-title></h2><p id=machine-guide></p></header><div class=machine-case><div class=machine-stage><canvas role=img aria-labelledby=machine-title aria-describedby=machine-guide></canvas><!$><!/></div><!$><!/>`),Qe=j(`<button type=button class=machine-hit>`),$e=j(`<div class=machine-dial><input type=range min=0 max=100 value=61>`),et=j(`<div class=machine-patch>`),tt=j(`<button type=button class="machine-hit machine-routine">`),nt=j(`<button type=button class="machine-hit machine-key">`),rt=j(`<button type=button class="machine-hit machine-task">`),it=j(`<button type=button class="machine-hit machine-plug">`),at=j(`<div class=machine-time><input type=range min=0 aria-orientation=vertical>`),ot=j(`<div class=machine-toolbar><div class=machine-status aria-atomic=true></div><div class=machine-controls><button type=button></button><button type=button>`),st=j(`<bdi class=machine-agent>`),ct=j(`<bdi>`);function lt(e,t,n=0,r=0,i=1,a=1){return{left:`${(t.x+n*t.width)/e.width*100}%`,top:`${(t.y+r*t.height)/e.height*100}%`,width:`${i*t.width/e.width*100}%`,height:`${a*t.height/e.height*100}%`}}function ut(){let e=X();return c(s,{keyed:!0,get when(){return e().machine},children:e=>c(dt,{text:e})})}function dt(t){let n=()=>t.text,[r,a]=i(ue),[s,l]=i(!0),[u,d]=i(!0),[p,m]=i(!1),[h,g]=i(!1),_=se.map((e,t)=>({top:t,bottom:(t+1)%3,path:[],settling:null})),v=e=>{let t=_.find(t=>se[t.top]===e);if(!t)throw RangeError(`Missing connection`);return t},y={seconds:0,level:.61,cables:_,drag:null,hover:null,dialing:!1,dialFocus:!1,held:null,keyAt:-.33,gaze:null,pressedAt:-.33,smileAt:-10,partyAt:-10,tasks:se.toReversed().map(e=>({...ie(n(),v(e)),checked:!0,changedAt:-1})),pull:null,feed:0,feedAt:-1,printAt:.77,routine:!0,switchedAt:-1,switchFrom:1,switchDrag:null,minutes:478,before:478,flipAt:-1,advanceAt:2.12,adjusting:null,current:ie(n(),v(`Claude`))},[b,D]=i(y.tasks.slice()),[j,M]=i(y.minutes),[N,F]=i(y.routine),[V,H]=i(y.current),U=()=>se.map(e=>ie(n(),v(e))),[W,K]=i(U()),q,J,re=-1,ae=!1,oe=!1,Y=0,de=2.67,X,fe=()=>{},pe=()=>{Y&&cancelAnimationFrame(Y),Y=0,X?.(r(),s())},me=()=>{Y||=requestAnimationFrame(pe)},he=e=>{if(window.AudioContext&&u())try{J??=new AudioContext;let t=J.currentTime,n=J.createOscillator(),r=J.createGain();n.type=`triangle`,n.frequency.setValueAtTime(e,t),n.frequency.exponentialRampToValueAtTime(70,t+.041),r.gain.setValueAtTime(.055,t),r.gain.exponentialRampToValueAtTime(1e-4,t+.055),n.connect(r).connect(J.destination),n.start(t),n.stop(t+.06)}catch{d(!1)}},ge=(e,t=!1,r=!1)=>{y.smileAt=-10,y.partyAt=-10,y.current=ie(n(),v(e)),H(y.current),y.pressedAt=y.seconds-(s()?.085:2.4),y.keyAt=t?-1:y.pressedAt,y.printAt=y.seconds+1.02,s()||Q.print(),de=y.seconds+(r?3:9),r||(he(t?480:830),pe())},_e=()=>{de=y.seconds+9},Q=Xe({state:y,draw:me,click:he,playing:s,defer:_e,syncTasks:()=>D(y.tasks.slice()),syncTime:()=>{M(y.minutes),F(y.routine)},connect:e=>{let t=U();K(t),y.tasks=y.tasks.map(e=>({...e,...t.find(t=>t.agent===e.agent)})),D(y.tasks.slice()),ge(ie(n(),e).provider,!0)}}),ve=e=>{y.held!==e&&(y.held=e,me())},ye=e=>{if(!e){Q.cancel();for(let e of _)e.settling=null;y.keyAt=-1,y.feed=0,y.flipAt=-1,y.switchedAt=-1;for(let e of y.tasks)e.changedAt=-1}l(e),fe()},be=()=>{let e=performance.now();e-re<550&&re>=0?y.partyAt=y.seconds:(y.partyAt=-10,y.smileAt=y.seconds),re=e,_e(),he(1300),pe()};e(()=>{let e=q;if(!e)return;let t=window.matchMedia(`(prefers-reduced-motion: reduce)`),i=!1,o=!1,c=0,l=0,u=e=>{if(c=0,i&&!document.hidden&&X){if(!s())pe();else{if(!l||Q.busy()||Y||e-l>=32){if(y.seconds+=l?Math.min(.1,(e-l)/1e3):0,l=e,Q.tick(oe),y.seconds>=de&&!Q.busy()&&!y.held){let e=se.indexOf(y.current.provider);ge(se[(e+1)%3]??`Claude`,!1,!0)}pe()}c=requestAnimationFrame(u)}}};fe=()=>{cancelAnimationFrame(c),l=0,i&&!document.hidden&&X&&(c=requestAnimationFrame(u))};let d=()=>ye(!t.matches);d();let f=()=>{let t=e.clientWidth,n=t<690?le:ue,i=Math.min(n.width,Math.round(t*window.devicePixelRatio));n!==r()&&Q.cancel(),a(n),e.width=i,e.height=Math.round(i*n.height/n.width),X?.(n,s())},p=new ResizeObserver(f);p.observe(e);let h=new IntersectionObserver(([t])=>{i=t?.isIntersecting??!1,i&&!ae&&(ae=!0,Z(async()=>{let{createMachinePainter:e}=await import(`./agent-machine-painter-CVfao4Fa.js`);return{createMachinePainter:e}},__vite__mapDeps([0,1,2,3,4,5,6,7,8])).then(({createMachinePainter:t})=>{o||(X=t(e,y,n()),f(),g(!0),fe())}).catch(()=>{m(!0)})),fe()});h.observe(e);let _=()=>{Q.cancel(),Q.leave(),ve(null)};window.addEventListener(`blur`,_),window.addEventListener(`keydown`,Q.cancelOnEscape),t.addEventListener(`change`,d),document.addEventListener(`visibilitychange`,fe);let v=t=>{if(!s()||t.pointerType!==`mouse`)return;let n=e.getBoundingClientRect(),i=r(),a=i.screen,o=(t.clientX-n.left)/n.width*i.width,c=(t.clientY-n.top)/n.height*i.height,l=e=>Math.max(-1,Math.min(1,e));y.gaze={x:l((o-a.x)/a.width*2-1),y:l((c-a.y)/a.height*2-1)}},b=()=>{y.gaze=null},x=e.parentElement;return x?.addEventListener(`pointermove`,v),x?.addEventListener(`pointerleave`,b),()=>{o=!0,p.disconnect(),h.disconnect(),window.removeEventListener(`blur`,_),window.removeEventListener(`keydown`,Q.cancelOnEscape),cancelAnimationFrame(Y),t.removeEventListener(`change`,d),document.removeEventListener(`visibilitychange`,fe),x?.removeEventListener(`pointermove`,v),x?.removeEventListener(`pointerleave`,b),cancelAnimationFrame(c),J?.close()}});var xe=O(Ze),Se=xe.firstChild.firstChild,Ce=Se.firstChild,we=Ce.nextSibling,Te=Se.nextSibling,Ee=Te.firstChild,De=Ee.firstChild,Oe=De.nextSibling,[ke,Ae]=P(Oe.nextSibling),je=Ee.nextSibling,[Me,Ne]=P(je.nextSibling);k(Ce,C(()=>n().title)),k(we,C(()=>n().description));var Pe=q;return typeof Pe==`function`||Array.isArray(Pe)?B(()=>Pe,De):q=De,k(Ee,C((()=>{var e=T(()=>!!h());return()=>e()?[c(o,{each:se,children:(e,t)=>(()=>{var n=O(nt);return n._$$click=()=>ge(e),n._$$pointerup=()=>ve(null),n.addEventListener(`pointercancel`,()=>ve(null)),n.addEventListener(`pointerleave`,()=>ve(null)),n._$$pointerdown=t=>{t.button===0&&t.isPrimary&&ve(e)},x(n,`aria-label`,e),I(()=>({e:V().provider===e?`true`:`false`,t:L(lt(r(),r().keys,(32+272*t())/868,25/332,260/868,262/332))}),({e,t},r)=>{e!==r?.e&&x(n,`aria-pressed`,e),S(n,t,r?.t)}),z(),n})()}),(()=>{var e=O(Qe);return e._$$click=be,I(()=>({e:n().face,t:L(lt(r(),r().screen))}),({e:t,t:n},r)=>{t!==r?.e&&x(e,`aria-label`,t),S(e,n,r?.t)}),z(),e})(),(()=>{var e=O($e),t=e.firstChild;return E(e,`lostpointercapture`,Q.cancel),E(e,`pointercancel`,Q.cancel),E(e,`pointerup`,Q.release,!0),E(e,`pointermove`,Q.move,!0),E(e,`pointerdown`,Q.dial,!0),t._$$input=e=>{Q.setLevel(e.currentTarget.valueAsNumber),_e()},t.addEventListener(`blur`,()=>{y.dialFocus=!1,me()}),t.addEventListener(`focus`,()=>{y.dialFocus=!0,me()}),I(()=>({e:L(lt(r(),r().speaker,51/362,356/634,260/362,260/634)),t:n().voice}),({e:n,t:r},i)=>{S(e,n,i?.e),r!==i?.t&&x(t,`aria-label`,r)}),z(),e})(),c(o,{each:[0,1,2],children:e=>(()=>{var t=O(rt);return t._$$keydown=e=>{(e.key===`ArrowUp`||e.key===`ArrowDown`)&&(e.preventDefault(),Q.roll(e.key===`ArrowUp`?-1:1))},t._$$click=t=>{t.detail===0&&Q.toggleTask(e)},E(t,`lostpointercapture`,Q.cancel),E(t,`pointercancel`,Q.cancel),E(t,`pointerup`,Q.release,!0),E(t,`pointermove`,Q.move,!0),t._$$pointerdown=t=>Q.paper(t,e),t.addEventListener(`blur`,()=>{oe=!1}),t.addEventListener(`focus`,()=>{oe=!0}),x(t,`data-row`,e),I(()=>({e:L(lt(r(),r().printer,72/660,(123+e*70)/414,516/660,70/414)),t:`${b()[e]?.provider} · ${b()[e]?.task}`,a:b()[e]?.checked?`true`:`false`}),({e,t:n,a:r},i)=>{S(t,e,i?.e),n!==i?.t&&x(t,`aria-label`,n),r!==i?.a&&x(t,`aria-pressed`,r)}),z(),t})()}),(()=>{var e=O(et);return E(e,`lostpointercapture`,Q.cancel),E(e,`pointercancel`,Q.cancel),E(e,`pointerup`,Q.release,!0),E(e,`pointerleave`,Q.leave),e._$$pointermove=e=>{Q.move(e),Q.hoverPatch(e)},E(e,`pointerdown`,Q.patch,!0),k(e,c(o,{each:se,children:(e,t)=>(()=>{var r=O(it);return r._$$keydown=t=>{(t.key===`ArrowLeft`||t.key===`ArrowRight`)&&(t.preventDefault(),Q.cycle(v(e),t.key===`ArrowLeft`?-1:1))},r._$$click=t=>{t.detail===0&&Q.cycle(v(e))},I(()=>({e:`${(102+216.5*t())/637*100}%`,t:`${n().patch} · ${e} → ${W()[t()]?.agent}`}),({e,t},n)=>{e!==n?.e&&w(r,`left`,e),t!==n?.t&&x(r,`aria-label`,t)}),z(),r})()})),I(()=>L(lt(r(),r().patch)),(t,n)=>{S(e,t,n)}),z(),e})(),(()=>{var e=O(tt);return e._$$click=e=>{e.detail===0&&Q.toggleRoutine()},E(e,`lostpointercapture`,Q.cancel),E(e,`pointercancel`,Q.cancel),E(e,`pointerup`,Q.release,!0),E(e,`pointermove`,Q.move,!0),e._$$pointerdown=e=>Q.slideRoutine(e,r().header?40/571:44/445),E(e,`pointerleave`,Q.leave),e.addEventListener(`pointerenter`,e=>Q.hoverClock(e,`routine`)),I(()=>({e:n().morning,t:N()?`true`:`false`,a:L(r().header?lt(r(),r().clock,0,0,1,98/414):lt(r(),r().clock,0,0,445/1012,1))}),({e:t,t:n,a:r},i)=>{t!==i?.e&&x(e,`aria-label`,t),n!==i?.t&&x(e,`aria-pressed`,n),S(e,r,i?.a)}),z(),e})(),c(o,{each:[`hour`,`minute`],children:e=>(()=>{var t=O(at),i=t.firstChild;return E(t,`lostpointercapture`,Q.cancel),E(t,`pointercancel`,Q.cancel),E(t,`pointerup`,Q.release,!0),E(t,`pointermove`,Q.move,!0),t._$$pointerdown=t=>Q.clock(t,e),E(t,`pointerleave`,Q.leave),t.addEventListener(`pointerenter`,t=>Q.hoverClock(t,e)),i._$$input=t=>Q.setField(e,t.currentTarget.valueAsNumber),x(i,`max`,e===`hour`?23:59),I(()=>({e:L(lt(r(),r().clock,((r().header?0:430)+(e===`hour`?27:286))/r().clock.width,(r().header?98:53)/r().clock.height,258/r().clock.width,210/r().clock.height)),t:ce(j(),e),a:n()[e],o:A()}),({e,t:n,a:r,o:a},o)=>{S(t,e,o?.e),n===o?.t&&a||R(i,`value`,n),r!==o?.a&&x(i,`aria-label`,r)}),z(),t})()})]:void 0})()),ke,Ae),k(Te,C((()=>{var e=T(()=>!!h());return()=>e()?(()=>{var e=O(ot),t=e.firstChild,r=t.nextSibling.firstChild,i=r.nextSibling;return k(t,C(()=>f(V().status,{agent:(()=>{var e=O(st);return k(e,C(()=>V().agent)),e})(),provider:(()=>{var e=O(ct);return k(e,C(()=>V().provider)),e})()}))),r._$$click=()=>{d(!u())},k(r,C((()=>{var e=T(()=>!!u());return()=>e()?c(G,{class:`machine-icon`}):c(ee,{class:`machine-icon`})})())),i._$$click=()=>ye(!s()),k(i,C((()=>{var e=T(()=>!!s());return()=>e()?c(te,{class:`machine-icon`}):c(ne,{class:`machine-icon`})})())),I(()=>({e:s()?`off`:`polite`,t:n().sound,a:u()?`true`:`false`,o:n().sound,i:s()?n().pause:n().play,n:s()?n().pause:n().play}),({e,t:n,a,o,i:s,n:c},l)=>{e!==l?.e&&x(t,`aria-live`,e),n!==l?.t&&x(r,`aria-label`,n),a!==l?.a&&x(r,`aria-pressed`,a),o!==l?.o&&x(r,`title`,o),s!==l?.i&&x(i,`aria-label`,s),c!==l?.n&&x(i,`title`,c)}),z(),e})():void 0})()),Me,Ne),I(()=>({e:p(),t:h()?`true`:`false`}),({e,t},n)=>{e!==n?.e&&x(xe,`hidden`,e),t!==n?.t&&x(Te,`data-ready`,t)}),xe}M([`click`,`pointerdown`,`pointermove`,`pointerup`,`input`,`keydown`]);var ft=j(`<div class=landing-download-card-top><!$><!/><span class=landing-download-status>`),pt=j(`<div class=landing-download-card-copy><h3></h3><p></p><!$><!/>`),mt=j(`<span class=landing-download-action><!$><!/><!$><!/>`),ht=j(`<div class=landing-download-actions>`),gt=j(`<section id=download class=landing-download aria-labelledby=download-title><div class=landing-download-inner><header class=landing-download-heading><h2 id=download-title></h2><p></p></header><div class=landing-download-grid><div class=landing-download-card data-download-platform=macos data-state=available></div><a class=landing-download-card data-download-platform=windows data-state=available></a><a class=landing-download-card data-download-platform=linux data-state=available></a></div><div class="landing-download-grid landing-download-grid-mobile"><!$><!/><a class=landing-download-card target=_blank data-state=available></a></div><p class=landing-download-pages><!$><!/><!$><!/><span class=landing-download-pages-mobile>`),_t=j(`<a class="landing-download-action landing-download-card-link"><!$><!/><!$><!/>`),vt=j(`<a class="landing-download-action landing-download-action-alternate"><!$><!/><!$><!/>`),yt=j(`<div class=landing-download-card data-state=available>`),bt=j(`<a class="landing-download-action landing-download-card-link"target=_blank><!$><!/><!$><!/>`),xt=j(`<a class=landing-download-card target=_blank data-state=available>`);function St(e){return[(()=>{var t=O(ft),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling;return k(t,c(K,{get platform(){return e.platform},class:`landing-download-platform-logo`}),r,i),k(a,C(()=>e.status)),t})(),(()=>{var t=O(pt),n=t.firstChild,r=n.nextSibling,i=r.nextSibling,[a,o]=P(i.nextSibling);return k(n,C(()=>e.title)),k(r,C(()=>e.description)),k(t,c(s,{get when(){return e.actions},get fallback(){return c(s,{get when(){return e.action},get children(){var t=O(mt),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling);return k(t,C(()=>e.action),r,i),k(t,c(m,{name:`arrow-up-right`,class:`landing-download-arrow`}),o,s),t}})},children:e=>(()=>{var t=O(ht);return k(t,C(()=>e())),t})()}),a,o),t})()]}function Ct(){let e,t=u(()=>e),n=()=>t()?`true`:`false`,i=X(),a=()=>i().download,s=ge.macos,l=ge.windows,d=ge.linux;var f=O(gt),p=f.firstChild.firstChild,h=p.firstChild,g=h.nextSibling,_=p.nextSibling,v=_.firstChild,y=v.nextSibling,b=y.nextSibling,S=_.nextSibling,w=S.firstChild,[T,E]=P(w.nextSibling),D=T.nextSibling,A=S.nextSibling,j=A.firstChild,[M,N]=P(j.nextSibling),L=M.nextSibling,[R,z]=P(L.nextSibling),V=R.nextSibling,H=r(),W=e;return typeof W==`function`||Array.isArray(W)?B(()=>W,f):e=f,k(h,C(()=>a().title)),k(g,C(()=>a().description)),k(v,c(St,{platform:`macos`,get status(){return a().available},get title(){return s.label},get description(){return s.description},get actions(){return[(()=>{var e=O(_t),t=e.firstChild,[n,i]=P(t.nextSibling),o=n.nextSibling,[l,u]=P(o.nextSibling),d=r();return k(e,C(()=>a().desktop.macos),n,i),k(e,c(m,{name:`arrow-up-right`,class:`landing-download-arrow`}),l,u),I(()=>s.href,t=>{x(e,`href`,t),F(e,d)}),e})(),(()=>{var e=O(vt),t=e.firstChild,[n,i]=P(t.nextSibling),o=n.nextSibling,[s,l]=P(o.nextSibling),u=r();return k(e,C(()=>a().intelMac),n,i),k(e,c(m,{name:`download`,class:`landing-download-action-icon`}),s,l),I(()=>Q.macos,t=>{x(e,`href`,t),F(e,u)}),e})()]}})),k(y,c(St,{platform:`windows`,get status(){return a().available},get title(){return l.label},get description(){return l.description},get action(){return a().desktop.windows}})),k(b,c(St,{platform:`linux`,get status(){return a().available},get title(){return d.label},get description(){return d.description},get action(){return a().desktop.linux}})),k(S,c(o,{each:ye,children:e=>{let t=be[e];if(e===`android`&&me)return(()=>{var i=O(yt);return x(i,`data-download-platform`,e),k(i,c(St,{platform:e,get status(){return a().available},get title(){return t.label},get description(){return a().phone[e].description},get actions(){return[(()=>{var n=O(bt),i=n.firstChild,[o,s]=P(i.nextSibling),l=o.nextSibling,[u,d]=P(l.nextSibling),f=r();return x(n,`rel`,ve),k(n,C(()=>a().phone[e].action),o,s),k(n,c(m,{name:`arrow-up-right`,class:`landing-download-arrow`}),u,d),I(()=>t.href,e=>{x(n,`href`,e),F(n,f)}),n})(),(()=>{var e=O(vt),t=e.firstChild,[n,r]=P(t.nextSibling),i=n.nextSibling,[o,s]=P(i.nextSibling);return x(e,`href`,_e),F(e),k(e,C(()=>a().apk),n,r),k(e,c(m,{name:`download`,class:`landing-download-action-icon`}),o,s),e})()]}})),I(()=>n(),e=>{x(i,`data-revealed`,e)}),i})();var i=O(xt),o=r();return x(i,`rel`,ve),x(i,`data-download-platform`,e),k(i,c(St,{platform:e,get status(){return a().available},get title(){return t.label},get description(){return a().phone[e].description},get action(){return a().phone[e].action}})),I(()=>({e:t.href,t:n()}),({e,t},n)=>{e!==n?.e&&x(i,`href`,e),t!==n?.t&&x(i,`data-revealed`,t),F(i,o)}),i}}),T,E),x(D,`rel`,ve),k(D,c(St,{get platform(){return U.id},get status(){return a().available},get title(){return U.label},get description(){return a().chrome.description},get action(){return a().chrome.action}})),k(A,C(()=>a().pages),M,N),k(A,c(o,{each:he,children:e=>c(pe,{to:`/download/$platform`,params:{platform:e},get children(){return ge[e].label}})}),R,z),k(V,c(o,{each:ye,children:e=>c(pe,{to:`/download/$platform`,params:{platform:e},get children(){return be[e].label}})})),I(()=>({e:n(),t:n(),a:l.href,o:n(),i:d.href,n:n(),s:U.href,h:U.id,r:n()}),({e,t,a:n,o:r,i,n:a,s:o,h:s,r:c},l)=>{e!==l?.e&&x(p,`data-revealed`,e),t!==l?.t&&x(v,`data-revealed`,t),n!==l?.a&&x(y,`href`,n),r!==l?.o&&x(y,`data-revealed`,r),i!==l?.i&&x(b,`href`,i),a!==l?.n&&x(b,`data-revealed`,a),o!==l?.s&&x(D,`href`,o),s!==l?.h&&x(D,`data-download-platform`,s),c!==l?.r&&x(D,`data-revealed`,c),F(y,H),F(b,H),F(D,H)}),f}var wt=j(`<section class="landing-section landing-faq"aria-labelledby=faq-title><div class=landing-section-inner><div class=landing-faq-layout><header class="landing-section-heading landing-faq-heading"><h2 id=faq-title></h2><p></p><!$><!/></header><div class=landing-faq-body><div class=compare-faq-list></div></div></div><nav class=landing-compare-links aria-labelledby=landing-compare-title><h3 id=landing-compare-title></h3><ul>`),Tt=j(`<details class=compare-faq-item><summary class=compare-faq-question><!$><!/><!$><!/></summary><p class=compare-faq-answer><!$><!/><!$><!/>`),Et=j(`<a target=_blank>`),Dt=j(`<span class=landing-compare-art aria-hidden=true><!$><!/><span class=landing-compare-marks><!$><!/><!$><!/>`),Ot=j(`<span class=landing-compare-label>`),kt=j(`<li>`);function At(){let e,t=u(()=>e),n=X(),i=h(),a=()=>n().faq;var l=O(wt),d=l.firstChild.firstChild,f=d.firstChild,g=f.firstChild,_=g.nextSibling,v=_.nextSibling,[y,b]=P(v.nextSibling),S=f.nextSibling.firstChild,E=d.nextSibling.firstChild,D=E.nextSibling,A=e;return typeof A==`function`||Array.isArray(A)?B(()=>A,l):e=l,k(g,C(()=>a().title)),k(_,C(()=>a().description)),k(f,c(pe,{class:`landing-faq-contact`,get to(){return i(`/contact`)},get children(){return[T(()=>a().contact),c(m,{name:`arrow-right`,class:`landing-faq-contact-icon`})]}}),y,b),k(S,c(o,{get each(){return a().questions},children:(e,t)=>(()=>{var n=O(Tt),i=n.firstChild,a=i.firstChild,[o,l]=P(a.nextSibling),u=o.nextSibling,[d,f]=P(u.nextSibling),p=i.nextSibling,h=p.firstChild,[g,_]=P(h.nextSibling),v=g.nextSibling,[y,b]=P(v.nextSibling);return k(i,C(()=>e.question),o,l),k(i,c(m,{name:`chevron-down`,class:`compare-faq-chevron`}),d,f),k(p,C(()=>e.answer),g,_),k(p,c(s,{get when(){return e.link},children:e=>[` `,(()=>{var t=O(Et),n=r();return x(t,`rel`,ve),k(t,C(()=>e().label)),I(()=>e().href,e=>{x(t,`href`,e),F(t,n)}),t})()]}),y,b),I(()=>t(),e=>{w(n,`--landing-index`,e)}),n})()})),k(E,C(()=>a().compare)),k(D,c(o,{each:Ne,children:(e,t)=>{let n;var r=O(kt);return k(r,c(pe,{ref(e){var t=n;typeof t==`function`||Array.isArray(t)?N(t,e):n=e},to:`/compare/$slug`,get params(){return{slug:e.slug}},get children(){return[(()=>{var t=O(Dt),r=t.firstChild,[i,a]=P(r.nextSibling),o=i.nextSibling,s=o.firstChild,[l,u]=P(s.nextSibling),d=l.nextSibling,[f,m]=P(d.nextSibling);return k(t,c(p,{get title(){return e.title},get art(){return{collection:xe,slug:e.slug,shape:`card`}},mode:`hover`,hoverTarget:()=>n}),i,a),k(o,c(V,{variant:`production`,class:`landing-compare-mark`}),l,u),k(o,c(Le,{get name(){return e.mark},class:`landing-compare-mark landing-compare-mark-rival`}),f,m),t})(),(()=>{var t=O(Ot);return k(t,C(()=>e.label)),t})(),c(m,{name:`arrow-right`,class:`landing-compare-arrow`})]}})),I(()=>t(),e=>{w(r,`--landing-index`,e)}),r}})),I(()=>t()?`true`:`false`,e=>{x(l,`data-revealed`,e)}),l}var jt=300,Mt=640,Nt=19;function Pt(e){if(e===`trigger`)return{column:0,lane:null};if(e===`approval`)return{column:3,lane:null};let t=De.find(t=>t.id===e);return{column:t?.column??1,lane:t?.lane??null}}var Ft=e=>e===null?50:25+e*50;function It(){let e=[{id:`trigger`,runMs:jt},...De,{id:`approval`,runMs:Mt}],t=new Map;for(let n of e){let e=Ee.filter(([,e])=>e===n.id).map(([e])=>{let n=t.get(e);return n?n.startMs+n.runMs+240:0});t.set(n.id,{startMs:Math.max(0,...e),runMs:n.runMs})}return t}var Lt=It();function Rt(e){return Lt.get(e)??{startMs:0,runMs:0}}var zt=e=>Math.round(e*100)/100;function Bt(e,t){let n=Pt(e),r=Pt(t),i=n.column*27+Nt,a=r.column*27,o=Ft(n.lane),s=Ft(r.lane),c=zt((i+a)/2),l=(n.column+.5)*25,u=(r.column+.5)*25,d=zt((l+u)/2),f=Rt(e);return{key:`${e}-${t}`,startMs:f.startMs+f.runMs,wide:`M${i} ${o}C${c} ${o} ${c} ${s} ${a} ${s}`,tall:`M${o} ${l}C${o} ${d} ${s} ${d} ${s} ${u}`}}var Vt=Ee.map(([e,t])=>Bt(e,t)),Ht=j(`<span><svg class=landing-face-art viewBox="0 0 40 40"aria-hidden=true><!$><!/><path class=landing-face-shirt d="M5 42C5 33.4 11 29.6 20 29.6S35 33.4 35 42Z"></path><path class=landing-face-skin d="M17.2 23h5.6v7.4c0 1.6-5.6 1.6-5.6 0Z"></path><path class=landing-face-shade d="M17.2 24.6c1.8 1.3 3.8 1.3 5.6 0v1.8c-1.8 1-3.8 1-5.6 0Z"></path><circle class=landing-face-skin cx=12.5 cy=19.2 r=1.9></circle><circle class=landing-face-skin cx=27.5 cy=19.2 r=1.9></circle><ellipse class=landing-face-skin cx=20 cy=18 rx=7.6 ry=8.3></ellipse><!$><!/><path class=landing-face-brow d="M15.4 16q1.5-.9 3 0M21.6 16q1.5-.9 3 0"></path><ellipse class=landing-face-ink cx=16.9 cy=18.7 rx=0.95 ry=1.15></ellipse><ellipse class=landing-face-ink cx=23.1 cy=18.7 rx=0.95 ry=1.15></ellipse><circle class=landing-face-blush cx=15.2 cy=21.4 r=1.4></circle><circle class=landing-face-blush cx=24.8 cy=21.4 r=1.4></circle><!$><!/><!$><!/><path class=landing-face-mouth d="M18.3 22.5h3.4c-.3 1.4-3.1 1.4-3.4 0Z">`),Ut=j(`<svg><path class=landing-face-hair></svg>`,2),Wt=j(`<svg><circle class=landing-face-freckle r=0.35></svg>`,2),Gt=j(`<svg><g class=landing-face-glasses><circle cx=16.9 cy=18.7 r=2.3></circle><circle cx=23.1 cy=18.7 r=2.3></circle><path d="M19.2 18.5q.8-.5 1.6 0"></svg>`,2),Kt=(e,t,n)=>`M${e-n} ${t}a${n} ${n} 0 1 0 ${2*n} 0a${n} ${n} 0 1 0 ${-2*n} 0Z`,qt={long:[`M12.2 18C11.9 10.9 15.5 7.9 20 7.9S28.1 10.9 27.8 18C27.1 14.6 25.3 12.5 22.2 11.9C20.4 14.4 16.4 16.3 12.2 18Z`],short:[`M12.1 17.2C11.5 10.4 15.1 7.2 20.2 7.2C25 7.2 28.6 10 27.9 17.2C27.3 14.4 26 12.9 24 12.6C21 13.9 16.7 13.6 14.3 12.8C13.1 13.9 12.4 15.4 12.1 17.2Z`],curly:[`M12.6 15.4C13.2 11 16.1 9.2 20 9.2S26.8 11 27.4 15.4C25.4 13.4 23 12.6 20 12.6S14.6 13.4 12.6 15.4Z`,[Kt(12.9,15.6,2.5),Kt(13.7,11.7,2.8),Kt(16.7,8.9,3),Kt(20.2,7.9,3.2),Kt(23.8,8.9,3),Kt(26.6,11.7,2.8),Kt(27.1,15.6,2.5)].join(``)]},Jt={long:`M10.6 19.5C10.3 9.8 14.7 6.6 20 6.6S29.7 9.8 29.4 19.5V32C27.4 33.6 12.6 33.6 10.6 32Z`,short:null,curly:null},Yt=[[15,20.7],[16.1,21.3],[15.3,21.9],[25,20.7],[23.9,21.3],[24.7,21.9]];function Xt(e){var t=O(Ht),n=t.firstChild,r=n.firstChild,[i,a]=P(r.nextSibling),l=i.nextSibling.nextSibling.nextSibling.nextSibling.nextSibling.nextSibling.nextSibling,[u,d]=P(l.nextSibling),f=u.nextSibling.nextSibling.nextSibling.nextSibling.nextSibling.nextSibling,[p,m]=P(f.nextSibling),h=p.nextSibling,[g,_]=P(h.nextSibling);return k(n,c(s,{get when(){return Jt[e.person.hair]},children:e=>(()=>{var t=O(Ut);return I(()=>e(),e=>{x(t,`d`,e)}),t})()}),i,a),k(n,c(o,{get each(){return qt[e.person.hair]},children:e=>(()=>{var t=O(Ut);return x(t,`d`,e),t})()}),u,d),k(n,C((()=>{var t=T(()=>e.person.detail===`freckles`);return()=>t()?c(o,{each:Yt,children:e=>(()=>{var t=O(Wt);return I(()=>({e:e[0],t:e[1]}),({e,t:n},r)=>{e!==r?.e&&x(t,`cx`,e),n!==r?.t&&x(t,`cy`,n)}),t})()}):void 0})()),p,m),k(n,C((()=>{var t=T(()=>e.person.detail===`glasses`);return()=>t()?O(Gt):void 0})()),g,_),I(()=>({e:`${e.class} landing-face`,t:e.person.id}),({e,t:n},r)=>{D(t,e,r?.e),n!==r?.t&&x(t,`data-person`,n)}),t}var Zt=j(`<span>`),Qt=j(`<span class=landing-team-copy><span class=landing-team-meta><span class=landing-team-name></span><span class=landing-team-time></span></span><span class=landing-team-text>`),$t=j(`<span class=landing-workflow-status><span class=landing-workflow-spinner></span><!$><!/>`),en=j(`<svg viewBox="0 0 100 100"preserveAspectRatio=none aria-hidden=true>`),tn=j(`<svg><g><path class=landing-workflow-edge></path><path class=landing-workflow-edge-run></svg>`,2),nn=j(`<span class=landing-persist-meta><!$><!/><!$><!/><span class=landing-team-time>`),rn=j(`<span class=landing-team-text>`),an=j(`<div class="landing-window landing-team-window"><div class=landing-window-bar><span class=landing-team-channel><span class=landing-team-hash>#</span><!$><!/></span><span class=landing-team-stack></span></div><ul class=landing-team><!$><!/><li class=landing-team-next><span class=landing-team-typing><span></span><span></span><span></span></span><span class="landing-team-message landing-team-reply">`),on=j(`<li class=landing-team-message>`),sn=j(`<li class=landing-team-system>`),cn=j(`<div class=landing-marquee>`),ln=j(`<div class=landing-marquee-row><ul class=landing-marquee-track>`),un=j(`<li class=landing-provider-pill><!$><!/><!$><!/>`),dn=j(`<div class="landing-window landing-local-window"><div class=landing-window-bar><span class=landing-local-title></span><!$><!/></div><ul class=landing-local-files>`),fn=j(`<li><!$><!/><!$><!/>`),pn=j(`<div class="landing-window landing-team-window landing-multiplayer-window"><div class=landing-window-bar><span class=landing-team-channel><span class=landing-team-hash>#</span><!$><!/></span><span class=landing-team-stack><!$><!/><span class=landing-multiplayer-joined></span><!$><!/></span><span class=landing-multiplayer-invite><!$><!/><!$><!/></span></div><ul class=landing-team>`),mn=j(`<div class=landing-workflow><!$><!/><!$><!/><ol class=landing-workflow-steps><li class=landing-workflow-node data-step=trigger><span class=landing-workflow-card><span class=landing-workflow-head><span class=landing-workflow-badge></span><span class=landing-workflow-title></span><!$><!/></span><span class=landing-workflow-text></span></span></li><!$><!/><li class=landing-workflow-node data-step=approval><span class=landing-workflow-card><span class=landing-workflow-head><span class=landing-workflow-badge></span><span class=landing-workflow-title></span><!$><!/></span><span class=landing-workflow-text></span><span class=landing-workflow-decision><span class=landing-workflow-approve></span><span class=landing-workflow-approved><!$><!/><!$><!/>`),hn=j(`<li class=landing-workflow-node><span class=landing-workflow-card><span class=landing-workflow-head><!$><!/><span class=landing-workflow-title></span><!$><!/><!$><!/></span><span class=landing-workflow-text>`),gn=j(`<div class="landing-window landing-persist-window"><div class=landing-window-bar><!$><!/><span class=landing-team-name></span><span class=landing-persist-select><span class=landing-persist-swap></span><!$><!/></span></div><ul class=landing-persist-thread><li class=landing-persist-reply></li><li class=landing-persist-request></li><li class=landing-persist-reply></li><li class=landing-persist-later><ul><li class=landing-team-system></li><li class=landing-persist-reply>`),_n=j(`<span class=landing-persist-provider><!$><!/><!$><!/>`),vn=j(`<section class="landing-section landing-features"aria-labelledby=features-title><svg class=landing-paint-servers aria-hidden=true><linearGradient id=landing-gemini-gradient x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color=#439ddf></stop><stop offset=0.52 stop-color=#4f87ed></stop><stop offset=0.78 stop-color=#9476c5></stop><stop offset=0.89 stop-color=#bc688e></stop><stop offset=1 stop-color=#d6645d></stop></linearGradient></svg><div class=landing-section-inner><header class=landing-section-heading><h2 id=features-title></h2><p></p></header><ul class=landing-features-grid>`),yn=j(`<li class=landing-feature><div class=landing-feature-visual aria-hidden=true></div><div class=landing-feature-copy><h3></h3><p>`),bn=l(()=>Z(()=>import(`./AgentAvatar-sNaVKk3I.js`).then(e=>({default:e.AgentAvatar})),__vite__mapDeps([9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31]))),xn=[Ie,[...Ie].reverse()];function Sn(e){return e?`true`:void 0}var Cn=new Set([`team`,`multiplayer`,`workflows`,`persist`]);function wn(){let t,n=u(()=>t),r=X(),a=()=>r().features,s=()=>r().picture,[l,d]=i(!1);e(()=>{d(!0)});let f=(e,t)=>T(()=>T(()=>!!l())()?c(bn,{get seed(){return e.avatarSeed},get hue(){return e.avatarHue},motion:`hover`,class:`landing-team-avatar landing-team-avatar-${t}`}):(()=>{var e=O(Zt);return I(()=>`landing-team-avatar landing-team-avatar-${t}`,(t,n)=>{D(e,t,n)}),e})()),p=(e,t)=>c(Xt,{person:e,class:`landing-team-avatar landing-team-avatar-${t}`}),h=(e,t,n,r)=>[e,(()=>{var e=O(Qt),i=e.firstChild,a=i.firstChild,o=a.nextSibling,s=i.nextSibling;return k(a,t),k(o,n),k(s,r),e})()],g=(e,t)=>h(f(e.from,`large`),e.from.name,e.time,t),_=(e,t)=>h(e.kind===`person`?p(e.from,`large`):f(e.from,`large`),e.from.name,e.time,t),v=(e,t)=>{let n=Rt(e);return{"--landing-workflow-column":t+1,"--landing-workflow-start":`${n.startMs}ms`,"--landing-workflow-run":`${n.runMs}ms`}},y=()=>(()=>{var e=O($t),t=e.firstChild.nextSibling,[n,r]=P(t.nextSibling);return k(e,c(m,{name:`check`,class:`landing-workflow-done`}),n,r),e})(),b=e=>(()=>{var t=O(en);return k(t,c(o,{each:Vt,children:t=>(()=>{var n=O(tn),r=n.firstChild,i=r.nextSibling;return I(()=>({e:`${t.startMs}ms`,t:t[e],a:t[e]}),({e,t,a},o)=>{e!==o?.e&&w(n,`--landing-workflow-start`,e),t!==o?.t&&x(r,`d`,t),a!==o?.a&&x(i,`d`,a)}),n})()})),I(()=>`landing-workflow-edges landing-workflow-edges-${e}`,(e,n)=>{D(t,e,n)}),t})(),E=(e,t)=>[(()=>{var t=O(nn),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling),l=o.nextSibling;return k(t,c(q,{get provider(){return e.from.provider},class:`landing-persist-logo`}),r,i),k(t,C(()=>e.from.name),o,s),k(l,C(()=>e.time)),t})(),(()=>{var e=O(rn);return k(e,t),e})()],A={team:()=>(()=>{var e=O(an),t=e.firstChild,n=t.firstChild,r=n.firstChild.nextSibling,[i,a]=P(r.nextSibling),l=n.nextSibling,u=t.nextSibling,d=u.firstChild,[p,m]=P(d.nextSibling),h=p.nextSibling.firstChild.nextSibling;return k(n,C(()=>s().channel),i,a),k(l,c(o,{each:we,children:e=>f(e,`small`)})),k(u,c(o,{each:Ae,children:(e,t)=>[(()=>{var n=O(on);return k(n,C(()=>g(e,s().team.messages[t()]??``))),n})(),T(()=>T(()=>t()===0)()?(()=>{var e=O(sn);return k(e,C(()=>s().team.handoff)),e})():void 0)]}),p,m),k(h,C(()=>g(Me,s().team.reply))),e})(),providers:()=>(()=>{var e=O(cn);return k(e,c(o,{each:xn,children:(e,t)=>(()=>{var n=O(ln),r=n.firstChild;return k(r,c(o,{get each(){return[...e,...e]},children:(t,n)=>(()=>{var r=O(un),i=r.firstChild,[a,o]=P(i.nextSibling),s=a.nextSibling,[l,u]=P(s.nextSibling);return k(r,c(q,{get provider(){return t.provider},class:`landing-provider-pill-logo`}),a,o),k(r,C(()=>t.name),l,u),I(()=>({e:t.provider,t:Sn(n()>=e.length)}),({e,t},n)=>{e!==n?.e&&x(r,`data-provider`,e),t!==n?.t&&x(r,`aria-hidden`,t)}),r})()})),I(()=>Sn(t()>0),e=>{x(n,`aria-hidden`,e)}),n})()})),e})(),local:()=>(()=>{var e=O(dn),t=e.firstChild,n=t.firstChild,r=n.nextSibling,[i,a]=P(r.nextSibling),l=t.nextSibling;return k(n,C(()=>s().local.title)),k(t,c(m,{name:`lock`,class:`landing-lock`}),i,a),k(l,c(o,{get each(){return s().local.items},children:e=>(()=>{var t=O(fn),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling);return k(t,c(m,{name:`folder`,class:`landing-local-folder`}),r,i),k(t,e,o,s),t})()})),e})(),multiplayer:()=>(()=>{var e=O(pn),t=e.firstChild,n=t.firstChild,r=n.firstChild.nextSibling,[i,a]=P(r.nextSibling),l=n.nextSibling,u=l.firstChild,[d,h]=P(u.nextSibling),g=d.nextSibling,v=g.nextSibling,[y,b]=P(v.nextSibling),x=l.nextSibling,S=x.firstChild,[w,T]=P(S.nextSibling),E=w.nextSibling,[D,A]=P(E.nextSibling),j=t.nextSibling;return k(n,C(()=>s().channel),i,a),k(l,c(o,{each:Pe,children:e=>p(e,`small`)}),d,h),k(g,C(()=>p(je,`small`))),k(l,c(o,{each:Se,children:e=>f(e,`small`)}),y,b),k(x,c(m,{name:`user-plus`,class:`landing-multiplayer-invite-icon`}),w,T),k(x,C(()=>s().multiplayer.invite),D,A),k(j,c(o,{each:Ce,children:(e,t)=>(()=>{var n=O(on);return k(n,C(()=>_(e,s().multiplayer.messages[t()]??``))),n})()})),e})(),workflows:()=>(()=>{var e=O(mn),t=e.firstChild,[n,r]=P(t.nextSibling),i=n.nextSibling,[a,l]=P(i.nextSibling),u=a.nextSibling,d=u.firstChild,p=d.firstChild.firstChild,h=p.firstChild,g=h.nextSibling,_=g.nextSibling,[T,E]=P(_.nextSibling),D=p.nextSibling,A=d.nextSibling,[j,M]=P(A.nextSibling),N=j.nextSibling,F=N.firstChild.firstChild,R=F.firstChild,z=R.nextSibling,B=z.nextSibling,[V,H]=P(B.nextSibling),U=F.nextSibling,W=U.nextSibling.firstChild,G=W.nextSibling,ee=G.firstChild,[te,ne]=P(ee.nextSibling),K=te.nextSibling,[J,re]=P(K.nextSibling);return w(e,`--landing-workflow-edge`,`240ms`),k(e,C(()=>b(`wide`)),n,r),k(e,C(()=>b(`tall`)),a,l),k(h,c(m,{name:`zap`,class:`landing-workflow-icon`})),k(g,C(()=>s().workflows.trigger)),k(p,C(()=>y()),T,E),k(D,C(()=>s().workflows.schedule)),k(u,c(o,{each:De,children:e=>(()=>{var t=O(hn),n=t.firstChild.firstChild,r=n.firstChild,[i,a]=P(r.nextSibling),o=i.nextSibling,l=o.nextSibling,[u,d]=P(l.nextSibling),p=u.nextSibling,[m,h]=P(p.nextSibling),g=n.nextSibling;return k(n,C(()=>f(e.teammate,`small`)),i,a),k(o,C(()=>e.teammate.name)),k(n,c(q,{get provider(){return e.provider},class:`landing-workflow-provider`}),u,d),k(n,C(()=>y()),m,h),k(g,C(()=>s().workflows[e.id])),I(()=>({e:e.lane,t:L(v(e.id,e.column))}),({e,t:n},r)=>{e!==r?.e&&x(t,`data-lane`,e),S(t,n,r?.t)}),t})()}),j,M),k(R,c(m,{name:`user-check`,class:`landing-workflow-icon`})),k(z,C(()=>s().workflows.approval)),k(F,C(()=>y()),V,H),k(U,C(()=>s().workflows.question)),k(W,C(()=>s().workflows.approve)),k(G,c(m,{name:`check`,class:`landing-workflow-icon`}),te,ne),k(G,C(()=>s().workflows.approved),J,re),I(()=>({e:L(v(`trigger`,0)),t:L(v(`approval`,3))}),({e,t},n)=>{S(d,e,n?.e),S(N,t,n?.t)}),e})(),persist:()=>(()=>{var e=O(gn),t=e.firstChild,n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,l=a.nextSibling,u=l.firstChild,d=u.nextSibling,[p,h]=P(d.nextSibling),g=t.nextSibling.firstChild,_=g.nextSibling,v=_.nextSibling,y=v.nextSibling.firstChild.firstChild,b=y.nextSibling;return k(t,C(()=>f(Fe,`small`)),r,i),k(a,C(()=>Fe.name)),k(u,c(o,{get each(){return[ke.before,ke.after]},children:e=>(()=>{var t=O(_n),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling);return k(t,c(q,{get provider(){return e.from.provider},class:`landing-persist-logo`}),r,i),k(t,C(()=>e.from.name),o,s),t})()})),k(l,c(m,{name:`chevron-down`,class:`landing-persist-chevron`}),p,h),k(g,C(()=>E(ke.earlier,s().persist.earlier))),k(_,C(()=>s().persist.request)),k(v,C(()=>E(ke.before,s().persist.before))),k(y,C(()=>s().persist.switch)),k(b,C(()=>E(ke.after,s().persist.after))),e})()};var j=O(vn),M=j.firstChild.nextSibling.firstChild,N=M.firstChild,F=N.nextSibling,R=M.nextSibling,z=t;return typeof z==`function`||Array.isArray(z)?B(()=>z,j):t=j,k(N,C(()=>a().title)),k(F,C(()=>a().description)),k(R,c(o,{each:Oe,children:(e,t)=>(()=>{var n=O(yn),r=n.firstChild,i=r.nextSibling.firstChild,o=i.nextSibling;return x(n,`data-feature`,e),k(r,C(()=>A[e]())),k(i,C(()=>a().items[e].title)),k(o,c(Tn,{get parts(){return a().items[e].description}})),I(()=>({e:Cn.has(e)?``:void 0,t:t()}),({e,t},r)=>{e!==r?.e&&x(n,`data-avatar-hover`,e),t!==r?.t&&w(n,`--landing-index`,t)}),n})()})),I(()=>n()?`true`:`false`,e=>{x(j,`data-revealed`,e)}),j}function Tn(e){return c(o,{get each(){return e.parts},children:e=>typeof e==`string`?e:c(pe,{class:`landing-feature-link`,to:`/providers/$slug`,get params(){return{slug:e.slug}},get children(){return e.text}})})}var En=j(`<section id=demo class="landing-preview landing-app-preview t-skel"aria-labelledby=app-preview-title data-enter=preview data-preview-state=idle><h2 id=app-preview-title class=landing-visually-hidden></h2><span class=landing-preview-window-controls aria-hidden=true><i></i><i></i><i></i></span><div class="landing-preview-placeholder t-skel-skeleton"role=status></div><div class="landing-preview-stage t-skel-content"><iframe sandbox="allow-forms allow-same-origin allow-scripts">`),Dn=`/app-preview`,On=2500,kn=300,An=`50% 0px`,jn=`-80px 0px 0px`,Mn=500,Nn=240,Pn={ready:`delio:landing-preview:ready`,shown:`delio:landing-preview:shown`,src:`delio:landing-preview:src`};function Fn(e,t){let n=getComputedStyle(document.documentElement).getPropertyValue(e).trim(),r=Number.parseFloat(n);return Number.isFinite(r)?n.endsWith(`s`)&&!n.endsWith(`ms`)?r*1e3:r:t}function In(e){window.performance.mark?.(e)}function Ln(e){let t,n,r,i=()=>{window.removeEventListener(`load`,i),t&&clearTimeout(t),typeof window.requestIdleCallback==`function`?r=window.requestIdleCallback(e,{timeout:kn}):n=setTimeout(e,kn)};return document.readyState===`complete`?i():(window.addEventListener(`load`,i),t=setTimeout(i,On)),()=>{window.removeEventListener(`load`,i),t&&clearTimeout(t),n&&clearTimeout(n),r!==void 0&&window.cancelIdleCallback(r)}}function Rn(t){let n=X(),r,i,a;e(()=>{let e=r,n=a,o=i;if(!e||!n||!o)return;let s=window.location.origin,c=Be(),l=!1,u=!1,d=!1,f=!0,p,m=()=>{if(!u||d)return;let t=o.contentWindow;t&&(d=!0,e.dataset.previewState=`shown`,n.setAttribute(`aria-hidden`,`true`),In(Pn.shown),t.postMessage({type:Re},s))},h=()=>{if(u)return;u=!0,e.dataset.previewState=`ready`,In(Pn.ready),e.classList.add(`is-revealed`);let t=c?0:Fn(`--reveal-dur`,Nn);t===0?m():p=setTimeout(m,t)},g=()=>{l||(l=!0,e.dataset.previewState=`loading`,In(Pn.src),o.setAttribute(`src`,Dn))},_=e=>{e.origin===s&&e.source===o.contentWindow&&e.data?.type===`delio:landing-preview-ready`&&(t.onReady?.(),t.revealAfter?t.revealAfter.then(()=>{f&&h()}):h())};window.addEventListener(`message`,_);let v,y,b=()=>{v?.disconnect(),g()},x=Ln(()=>{v=new IntersectionObserver(e=>{y&&clearTimeout(y),e.at(-1)?.isIntersecting&&(window.location.hash?y=setTimeout(b,Mn):b())},{rootMargin:window.location.hash===`#machine`?jn:An}),v.observe(e)});return()=>{f=!1,x(),v?.disconnect(),y&&clearTimeout(y),p&&clearTimeout(p),window.removeEventListener(`message`,_)}});var o=O(En),s=o.firstChild,c=s.nextSibling.nextSibling,l=c.nextSibling.firstChild;B(()=>e=>{r=e,t.ref?.(e)},o),k(s,C(()=>n().preview.title));var u=a;typeof u==`function`||Array.isArray(u)?B(()=>u,c):a=c;var d=i;return typeof d==`function`||Array.isArray(d)?B(()=>d,l):i=l,I(()=>({e:n().preview.loading,t:n().preview.title}),({e,t},n)=>{e!==n?.e&&x(c,`aria-label`,e),t!==n?.t&&x(l,`title`,t)}),o}var zn=j(`<div aria-hidden=true><canvas class=landing-beam-canvas>`),Bn=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,Vn=`#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uScale;
uniform float uTime;
uniform float uBeamX;
uniform vec4 uSource;
uniform vec3 uWrap;
uniform float uFall;
uniform vec4 uSurface;
uniform float uRadius;
uniform vec3 uIntro;
uniform vec4 uPour;
uniform vec2 uRun;
uniform vec4 uLens;
uniform float uAtmosphere;
uniform vec4 uAmount;
uniform vec4 uShape;
uniform vec4 uExtra;
uniform vec4 uSmoke;
uniform float uSmokeDrift;
uniform vec3 uTint[16];

#define BEAM uTint[0]
#define LEFT uTint[1]
#define RIGHT uTint[2]
#define CYAN uTint[3]
#define PINK uTint[4]
#define LILAC uTint[5]
#define SKY uTint[6]
#define PURPLE uTint[7]
#define DEEP uTint[8]
#define MIST uTint[9]
#define NAVY uTint[10]
#define WARM uTint[11]
#define EMBER uTint[12]
#define WHITE uTint[13]
#define HAZE uTint[14]
#define LAVENDER uTint[15]

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

// The fog has no fine octaves, so its clouds are soft and have no sharp threads.
float softFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v / 0.875;
}

// The smoke shape. \`detail\` adds the fine octaves that give threads and wisps; at 0 it is \`softFbm\`.
float smokeFbm(vec2 p, float detail) {
  float v = softFbm(p);
  if (detail < 0.01) return v;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  p = m * m * m * p;
  return (v * 0.875 + detail * (0.0625 * noise(p) + 0.03125 * noise(m * p))) / (0.875 + detail * 0.09375);
}

float sq(float x) {
  return x * x;
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 spill(float e, float fall, float strength, float front, float t, out vec3 glow) {
  glow = vec3(0.0);
  if (strength < 0.0005) return vec3(0.0);
  // uFall stretches the light that runs down the side; the reveal front stays in real pixels.
  float fr = max(fall, 0.0);
  float f = fr / uFall;
  float d = max(e, 0.0);
  float u = d / (6.0 + 0.28 * f);
  // The spill starts softly at the corner, and stays on the edge rather than bulging out.
  float start = smoothstep(-12.0, 18.0, fall);
  // Below the white core, a dimmer coloured glow runs much further down the edge, as on huly.io.
  float fade = max(exp(-sq(max(f - 125.0, 0.0) / 40.0)), 0.14 * smoothstep(60.0, 125.0, f) * exp(-sq(max(f - 170.0, 0.0) / 80.0)));
  // Bright and dim streaks run down the side, so the light visibly moves.
  float streak = 0.55 + 0.9 * noise(vec2(u * 5.0, f / 18.0 - t * 2.4));
  // A beam near the corner gives more than full strength; it must not turn the side into a white wall.
  float bright = pow(min(strength, 1.0), 1.5);
  float soft = sqrt(min(strength, 1.0));
  float warmth = smoothstep(90.0, 130.0, f);
  vec3 coreK = mix(WHITE, WARM, warmth * exp(-d / 9.0));
  // A thin bright line runs down the edge, with coloured light outside it, as on React Bits.
  float core = mix(1.6, 0.8, warmth) * exp(-sq(d / (3.5 + 0.03 * f))) * exp(-sq(max(f - 130.0, 0.0) / 38.0));
  float wall = 3.0 * exp(-sq(d / 1.6)) * exp(-sq(max(f - 100.0, 0.0) / 30.0));
  float bandCenter = 0.7 - 0.3 * smoothstep(30.0, 110.0, f) - 0.3 * smoothstep(110.0, 190.0, f);
  float offset = u - bandCenter;
  float decay = (1.05 - bandCenter) / 1.31;
  float profile = offset < 0.0 ? exp(-sq(offset / 0.3)) : exp(-offset / decay);
  profile *= 1.0 - smoothstep(1.0, 1.4, u);
  vec3 bandA = mix(CYAN, PINK, smoothstep(50.0, 75.0, f));
  bandA = mix(bandA, LILAC, smoothstep(100.0, 125.0, f));
  vec3 bandB = mix(SKY, PURPLE, smoothstep(50.0, 75.0, f));
  vec3 fanK = mix(bandA, bandB, smoothstep(0.06, 0.18, offset));
  fanK = mix(fanK, DEEP, smoothstep(0.22, 0.42, offset));
  vec3 thread = (WHITE * wall + coreK * core) * streak * bright;
  glow += fanK * 2.2 * profile * fade * streak * bright;
  glow += MIST * 0.7 * exp(-max(u - 1.0, 0.0) / 0.9) * smoothstep(0.7, 1.2, u) * fade * soft;
  glow += EMBER * 0.35 * exp(-sq((f - 165.0) / 22.0)) * exp(-d / 25.0) * bright;
  float lag = u * (6.0 + 0.28 * f) * 0.35;
  float reveal = 1.0 - smoothstep(front - 70.0, front + 8.0, fr + lag);
  glow *= start * reveal;
  return thread * start * reveal;
}

vec3 easeLight(vec3 light, float amount) {
  return -log(max(1.0 - amount * (1.0 - exp(-light)), vec3(0.0001)));
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 p = frag / uScale;
  float t = uTime;
  float bx = uBeamX / uScale;
  float sl = uSurface.x / uScale;
  float sy = uSurface.y / uScale;
  float sr = uSurface.z / uScale;
  float sb = uSurface.w / uScale;
  float radius = uRadius / uScale;
  float dx = p.x - bx;
  float adx = abs(dx);
  float h = sy - p.y;
  float hp = max(h, 0.0);
  float above = smoothstep(-0.5, 0.5, h);
  float side = smoothstep(-24.0, 24.0, dx);
  vec3 sideK = mix(mix(LAVENDER, LEFT, smoothstep(40.0, 140.0, adx)), RIGHT, side);
  float beamWidth = uShape.x;
  float flare = uShape.y;
  float spread = 250.0 * uShape.z;
  float reachL = max(bx - sl, 1.0);
  float reachR = max(sr - bx, 1.0);
  float reach = dx < 0.0 ? reachL : reachR;
  float layerLen = clamp(0.29 * reach, 20.0, 100.0) * sqrt(uShape.z);
  float run = uRun.x;
  float bead = exp(-sq((adx - run + 16.0) / (18.0 + 0.04 * run))) * uRun.y;
  // The far side of the beam does not spill, so its light along the top stops well before the corner.
  float farSide = dx < 0.0 ? step(reachR, reachL) : 1.0 - step(reachR, reachL);
  float reachHere = spread * mix(1.0, 0.7, farSide);
  float bloom = uIntro.y;
  vec2 center = vec2((sl + sr) * 0.5, (sy + sb) * 0.5);
  vec2 halfSize = vec2((sr - sl) * 0.5, (sb - sy) * 0.5);
  float sd = roundBox(p - center, halfSize, radius);
  // Nothing is drawn inside the surface, and the app preview covers most of the hero.
  if (sd * uScale < -0.75) {
    outColor = vec4(0.0);
    return;
  }
  float outline = max(sd, 0.0);
  // The light that runs along the top reaches the high haze later, and its front gets softer with
  // height, so the haze grows as a soft curve and not as a vertical wall.
  float runSoft = 60.0 + 1.5 * outline;
  float runMask = 1.0 - smoothstep(run - runSoft, run + 0.25 * runSoft, adx + 0.5 * outline);
  float flowMask = (1.0 - smoothstep(0.75 * reachHere, 1.1 * reachHere, adx)) * runMask;
  float edgeMask = (1.0 - smoothstep(0.8 * reachHere, 1.25 * reachHere, adx)) * runMask;
  float below = max(p.y - sy - radius, 0.0);
  float hug = smoothstep(-0.5, 0.5, sd) * exp(-sq(below / 14.0));
  float hugWide = smoothstep(-0.5, 0.5, sd) * exp(-sq(below / 40.0));

  vec3 col = vec3(0.0);

  float breathe = 1.0 + uExtra.x * (0.12 * sin(t * 1.5708) + 0.08 * (noise(vec2(t * 0.5, 3.0)) - 0.5));

  float front = uIntro.x / uScale;
  float drop = smoothstep(front + 10.0, front - 110.0, p.y);
  float falling = 1.0 - smoothstep(sy - 24.0, sy, front);
  // A source element sits near the top of the canvas, so the beam is at full strength sooner.
  float sourced = uWrap.z;
  float top = mix(mix(0.3, 0.6, sourced), 1.0, smoothstep(0.0, 0.3 * sy, p.y));
  // A wide beam keeps a thin core: only its glow grows, so the beam does not turn into a white column.
  float beamCore = 24.0 * exp(-adx / (2.0 * min(beamWidth, 1.9)));
  float beamHalo = 1.3 * exp(-adx / (6.0 * min(beamWidth, 2.1))) + 0.3 * exp(-adx / (22.0 * beamWidth));
  vec3 haloK = mix(BEAM, sideK, exp(-hp / 80.0));
  // Beside the surface, the glow fades out below its top edge rather than stopping at a line.
  float fadeBelow = exp(-sq(max(-h, 0.0) / 70.0));
  col += (BEAM * beamCore + haloK * beamHalo) * top * fadeBelow * drop;
  col += sideK * 0.16 * exp(-adx / (45.0 * beamWidth)) * top * fadeBelow * drop;
  if (sourced > 0.5) {
    // The beam falls onto the source element, its light runs around the element's edge, and the
    // beam leaves again from the element's bottom edge.
    vec4 sb4 = uSource / uScale;
    vec2 sc = vec2(sb4.x + sb4.z, sb4.y + sb4.w) * 0.5;
    float sdS = roundBox(p - sc, vec2(sb4.z - sb4.x, sb4.w - sb4.y) * 0.5, uWrap.x / uScale);
    float outS = max(sdS, 0.0);
    float struck = smoothstep(sb4.y - 4.0, sb4.y + 12.0, front);
    float around = 1.0 - smoothstep(uWrap.y / uScale - 24.0, uWrap.y / uScale, adx);
    float near = 0.4 + 0.6 * exp(-adx / 28.0);
    // The canvas has fewer pixels than the screen, so the element draws its own sharp rim. The
    // beam adds only soft light, which starts under the element's edge so that no step shows there.
    float wrapLine = 1.4 * exp(-outS / 3.0) * near;
    float wrapHalo = (exp(-outS / 7.0) + 0.35 * exp(-outS / 22.0)) * 1.1 * near;
    col += (mix(sideK, WHITE, 0.6) * wrapLine + sideK * wrapHalo) * struck * around * breathe * smoothstep(-3.0, -1.0, sdS);
    float mouth = exp(-length(vec2(dx / 2.2, max(p.y - sb4.w, 0.0))) / 9.0) * smoothstep(sb4.w - 3.0, sb4.w + 6.0, p.y);
    col += mix(WHITE, BEAM, 0.3) * mouth * 7.0 * drop;
  }
  // The falling tip stays as narrow as the beam's glow. A wide tip spread sideways under the source.
  float head = exp(-sq((p.y - front) / 24.0)) * falling;
  float headWidth = min(beamWidth, 1.9);
  col += mix(WHITE, BEAM, 0.35) * head * (7.0 * exp(-adx / (2.6 * headWidth)) + 0.3 * exp(-adx / (6.0 * headWidth)));

  float psi = adx * (outline + 1.0);
  float rise = max(hp - 17.9 * flare, 0.0);
  float skirtAmp = 16.6 * (exp(-sq(rise / (11.8 * flare))) + 0.3 * exp(-rise / (60.0 * flare)));
  float skirtSpread = mix(134.0, 155.0, side) * breathe * flare * flare * mix(0.35, 1.0, min(bloom, 1.0)) * max(bloom, 1.0);
  float skirt = skirtAmp * exp(-psi / skirtSpread) * exp(-sq(adx / (max(layerLen, 60.0 * sqrt(uShape.z)) * 1.48))) * hug;
  // The tall light along the top thins out before the corners; only the edge line and the spill turn over them.
  float overTop = smoothstep(sl - 10.0, sl + 90.0, p.x) * (1.0 - smoothstep(sr - 90.0, sr + 10.0, p.x));
  col += sideK * skirt * flowMask * overTop * min(bloom, 1.0);

  float layer = 12.0 * exp(-adx / layerLen) * exp(-outline / (0.19 * layerLen)) * (1.0 + 0.4 * bead);
  col += sideK * layer * hug * flowMask * overTop * min(bloom, 1.0);
  float washMask = smoothstep(sl - 60.0, sl + 6.0, p.x) * (1.0 - smoothstep(sr - 6.0, sr + 45.0, p.x));
  float wash = 1.4 * exp(-adx / 100.0) * exp(-outline / 30.0);
  col += mix(BEAM, sideK, 0.25) * wash * hugWide * washMask * flowMask * overTop * min(bloom, 1.0);
  float highWash = 0.7 * exp(-adx / 140.0) * exp(-outline / 60.0);
  col += mix(BEAM, NAVY, 0.5) * highWash * hugWide * washMask * runMask * overTop * min(bloom, 1.0);

  float sideSign = dx < 0.0 ? 0.0 : 1.0;
  float along = 0.5 * log((hp + 1.0) / (adx + 1.0));
  float lineScale = 6.0;
  float lp = log(max(psi, 1.0) / (120.0 * flare * flare)) * lineScale;
  float lineIndex = floor(lp) + sideSign * 97.0;
  float wobble = 0.22 * (noise(vec2(lineIndex * 3.7, t * 0.4 + along)) - 0.5);
  float lf = fract(lp + wobble) - 0.5;
  float gradient = lineScale * length(vec2(hp + 1.0, adx)) / max(psi, 1.0) / uScale;
  float halfWidth = max(0.35 * gradient, 0.0001);
  float drawWidth = max(halfWidth, 0.6 * gradient);
  float lineShape = exp(-lf * lf / (drawWidth * drawWidth)) * (halfWidth / drawWidth);
  float lineOn = step(0.3, hash(vec2(lineIndex, 1.3)));
  float lineFlow = smoothstep(0.25, 0.85, noise(vec2(lineIndex * 5.3 + 2.0, along * 3.0 + t * 1.1)));
  float flareArea = 120.0 * flare * flare;
  float lineEnvelope = smoothstep(0.85 * flareArea, 1.4 * flareArea, psi) * (1.0 - smoothstep(3.2 * flareArea, 7.5 * flareArea, psi));
  lineEnvelope *= exp(-adx / (layerLen * 1.5)) * hug * flowMask * overTop * (1.0 - smoothstep(35.0 * flare, 80.0 * flare, hp));
  float lineBright = mix(0.35, 1.0, hash(vec2(lineIndex, 4.0)));
  col += mix(sideK, WHITE, 0.6) * lineShape * lineOn * lineFlow * lineEnvelope * lineBright * 2.6 * uAmount.w * min(bloom, 1.0);

  float edgeGlow = 22.8 * exp(-sq(adx / (0.6 * reachHere))) * edgeMask * (1.0 + 0.9 * bead);
  // The line turns over the corner and fades out down the side, so it does not stop at a step.
  float onTop = exp(-sq(max(p.y - sy - radius, 0.0) / 50.0));
  float edgeLine = (0.5 * exp(-sq(max(sd, 0.0) / 3.0)) + 0.25 * exp(-max(sd, 0.0) / 10.0)) * edgeGlow * onTop;
  col += mix(sideK, WHITE, 0.6) * edgeLine * min(bloom, 1.0);

  float pour = uShape.w;
  float baseline = exp(-sq(130.0 / 150.0));
  float strengthR = exp(-sq(reachR / (150.0 * uShape.z))) * (1.0 - smoothstep(0.8 * spread, 1.25 * spread, reachR)) / baseline * pour;
  float strengthL = exp(-sq(reachL / (150.0 * uShape.z))) * (1.0 - smoothstep(0.8 * spread, 1.25 * spread, reachL)) / baseline * pour;
  // Only the side nearer the beam spills, as on huly.io.
  strengthR *= step(reachR, reachL);
  strengthL *= 1.0 - step(reachR, reachL);
  float fallY = p.y - sy - 0.3 * radius;
  float rightHalf = smoothstep(center.x - 4.0, center.x + 4.0, p.x);
  float haloR = exp(-length(p - vec2(sr - 0.3 * radius, sy + 0.3 * radius)) / 40.0) * sqrt(strengthR);
  float haloL = exp(-length(p - vec2(sl + 0.3 * radius, sy + 0.3 * radius)) / 40.0) * sqrt(strengthL);
  vec3 glowR;
  vec3 glowL;
  // The spill also touches the top edge, so it waits there until the light along the top has run past.
  // It fades out slowly down the side, and is gone well before the bottom edge.
  float spillMask = runMask * exp(-sq(max(fallY - 0.05 * (sb - sy), 0.0) / (0.28 * (sb - sy))));
  col += spill(sd, fallY, strengthR, uPour.y, t, glowR) * rightHalf * spillMask;
  col += spill(sd, fallY, strengthL, uPour.x, t, glowL) * (1.0 - rightHalf) * spillMask;
  col += easeLight((glowR * rightHalf + NAVY * 0.9 * haloR) * spillMask, uPour.w);
  col += easeLight((glowL * (1.0 - rightHalf) + NAVY * 0.9 * haloL) * spillMask, uPour.z);

  vec2 toLens = frag - uLens.xy;
  float lens = exp(-dot(toLens, toLens) / sq(uLens.z)) * uLens.w;
  col *= 1.0 + 0.35 * lens * hug;
  float fogAmount = uAmount.y * uAtmosphere;
  float near = exp(-adx / 150.0);
  float envelope = near * (0.3 + 0.4 * exp(-hp / 50.0) + 1.2 * exp(-p.y / 120.0));
  if (fogAmount > 0.001 && h > -160.0 && envelope * max(0.25, 6.0 * exp(-adx / 50.0)) > 0.002) {
    // Each visit has its own smoke: puff size, fine detail, edge sharpness, swirl and drift speed.
    float ft = t * uSmokeDrift;
    vec2 fq = vec2(dx / 1.7, h) / (120.0 * uSmoke.x) + vec2(ft * 0.012, -ft * 0.03) + uExtra.zw;
    vec2 fw = vec2(softFbm(fq + vec2(1.7, 9.2) + ft * 0.03), softFbm(fq + vec2(8.3, 2.8) - ft * 0.025));
    float cloud = smokeFbm(fq + uSmoke.w * fw, uSmoke.y);
    float density = smoothstep(mix(0.4, 0.52, uSmoke.z), mix(0.95, 0.66, uSmoke.z), cloud);
    float lit = exp(-adx / 50.0);
    float fogMask = fadeBelow;
    float reached = smoothstep(front + 80.0, front - 40.0, p.y);
    vec3 fog = (HAZE * 0.45 + BEAM * 6.0 * lit * reached) * density * envelope * fogMask;
    float surfaceLit = exp(-adx / (layerLen * 1.3)) * exp(-outline / 28.0) * hugWide * flowMask * washMask * min(bloom, 1.0);
    fog += sideK * 2.2 * surfaceLit * (smoothstep(0.3, 0.85, cloud) - 0.35) * fogMask;
    float smoke = smoothstep(0.2, 0.9, cloud);
    fog += BEAM * 0.35 * exp(-adx / (22.0 * beamWidth)) * (0.35 + 0.9 * smoke) * fogMask * top * drop;
    col += fog * fogAmount * (1.0 + 1.2 * lens);
  }

  float haze = col.b;
  float dotGrid = 1.0 - smoothstep(0.16, 0.32, length(fract(frag / 3.0) - 0.5));
  col += BEAM * dotGrid * clamp(haze, 0.0, 1.5) * (1.0 - smoothstep(1.5, 4.0, haze)) * (0.18 + 0.3 * lens) * uExtra.y;
  if (lens > 0.002) {
    vec2 drift = frag - vec2(0.0, t * 14.0);
    vec2 sparkCell = floor(drift / 7.0);
    vec2 sparkPos = (sparkCell + 0.2 + 0.6 * vec2(hash(sparkCell + 5.1), hash(sparkCell + 2.3))) * 7.0;
    float sparkDist = length(drift - sparkPos);
    float sparkOn = step(0.8, hash(sparkCell + 8.8));
    float sparkTwinkle = 0.5 + 0.5 * sin(t * 5.0 + hash(sparkCell + 3.7) * 6.283);
    col += WHITE * exp(-sparkDist * sparkDist / 0.35) * sparkOn * sparkTwinkle * lens * clamp(haze * 1.5, 0.0, 1.0) * 1.6 * uAmount.z;
  }

  float dustAmount = uAmount.z;
  if (dustAmount > 0.001) {
    float dustLp = log(max(psi, 1.0) / (120.0 * flare * flare)) * 2.2;
    vec2 flowCell = vec2(dustLp / 1.1, (along + t * 0.22) / 0.06);
    vec2 cellId = floor(flowCell) + vec2(sideSign * 131.0, 0.0);
    vec2 cellJitter = vec2(hash(cellId + 1.7), hash(cellId + 8.3));
    vec2 particleFlow = (floor(flowCell) + 0.1 + cellJitter * 0.8) * vec2(1.1, 0.06);
    float particlePsi = 120.0 * flare * flare * exp(particleFlow.x / 2.2);
    float particleAlong = particleFlow.y - t * 0.22;
    float particleX = sqrt(particlePsi * exp(-2.0 * particleAlong)) - 1.0;
    float particleH = sqrt(particlePsi * exp(2.0 * particleAlong)) - 1.0;
    float particleDist = length(vec2(adx - particleX, hp - particleH)) * uScale;
    float particleOn = step(0.62, hash(cellId + 3.1));
    float particleTwinkle = 0.5 + 0.5 * sin(t * 5.0 + hash(cellId + 9.2) * 6.283);
    float dustZone = exp(-sq(log(max(psi, 1.0) / (200.0 * flare * flare)) / 0.55)) * hug * flowMask * smoothstep(0.0, 6.0, outline);
    col += WHITE * exp(-particleDist * particleDist / 0.3) * particleOn * particleTwinkle * dustZone * 3.0 * dustAmount * min(bloom, 1.0);

    vec2 glitterCell = vec2(dx / 3.0, (p.y - t * 26.0) / 9.0);
    vec2 glitterId = floor(glitterCell);
    vec2 glitterJitter = vec2(hash(glitterId + 4.4), hash(glitterId + 2.9));
    vec2 glitterPos = (glitterId + 0.15 + glitterJitter * 0.7) * vec2(3.0, 9.0);
    float glitterDist = length(vec2(dx, p.y - t * 26.0) - glitterPos) * uScale;
    float glitterOn = step(0.7, hash(glitterId + 6.6));
    float glitterTwinkle = 0.5 + 0.5 * sin(t * 6.0 + hash(glitterId + 1.1) * 6.283);
    float glitterZone = exp(-adx / (5.0 * beamWidth)) * smoothstep(1.5, 4.0, adx / beamWidth) * above * smoothstep(25.0, 70.0, hp) * top * drop;
    col += WHITE * exp(-glitterDist * glitterDist / 0.25) * glitterOn * glitterTwinkle * glitterZone * 2.2 * dustAmount * uAtmosphere;
  }

  col *= uAmount.x * (1.0 + uIntro.z * 0.9 * exp(-length(vec2(dx, h * 1.6)) / 70.0));
  col *= smoothstep(-0.75, 0.25, sd * uScale);

  vec3 emit = 1.0 - exp(-col);
  // The dark haze changes slowly, so 8-bit output shows each step as a stripe. Pixel noise of about
  // one step hides the stripes. Empty pixels get no noise.
  float dither = (hash(gl_FragCoord.xy) + hash(gl_FragCoord.xy + 17.31) - 1.0) / 255.0;
  emit = clamp(emit + dither * clamp(max(emit.r, max(emit.g, emit.b)) * 255.0, 0.0, 1.0), 0.0, 1.0);
  outColor = vec4(emit, max(emit.r, max(emit.g, emit.b)));
}`,Hn=[[0,1],[-11.5,.77],[9.5,.95],[-53.5,.79],[39.5,.77],[16,.81],[-16.3,.92],[13.3,.96],[3,1.01],[1,.68],[1,1.15],[142.5,.51],[113.6,.28],[-7.5,.13],[-2.7,.32],[7.5,.81]],Un=.78,Wn=[`#3847ff`,`#5b5bff`,`#2f8bff`,`#38a8ff`,`#6f8cff`,`#7b3dff`,`#a46cf5`,`#c03cff`,`#d46cf5`,`#ff3df2`,`#ff4fa3`,`#ff4d6d`],Gn={from:30,to:200};function Kn(e){let t=(e%360+360)%360;return t<=Gn.from||t>=Gn.to?t:t-Gn.from<Gn.to-t?Gn.from:Gn.to}var qn=1600,Jn=1.5,Yn=1.25,Xn=56,Zn=1.4,Qn=2500,$n=1,er=320,tr=240,nr=7.6,rr=40,ir=20,ar=.35,or=420,sr={intensity:1.6,beamWidth:3.2,flare:2.5,spread:3.8,spill:1,fall:2.2,fog:.3,smokeSize:1,smokeDetail:0,smokeEdge:0,smokeSwirl:.8,smokeDrift:1,dust:1.4,streaks:.8,dots:.8,pulse:1.4,speed:1.8,seed:3},cr={soft:{...sr,intensity:1.3,beamWidth:4.2,flare:3,spread:4.2,fall:1.6,fog:.5,dust:.6,streaks:.4,dots:.5,pulse:.8,speed:1.2},laser:{...sr,intensity:1.8,beamWidth:1.2,flare:1.5,spread:3.2,fall:2.6,fog:.15,dust:1,streaks:1.6,dots:1,pulse:1.6,speed:2.2,color:`#6f8cff`},haze:{...sr,intensity:1.5,beamWidth:3,flare:2.8,spread:4,fall:2,fog:.6,dust:1.9,streaks:1,dots:1.2,pulse:1.2,speed:1.6,seed:16,color:`#d46cf5`},blue:{...sr,color:`#3847ff`}};function lr(e){let t=e|0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var ur={intensity:[1.2,2],beamWidth:[.9,5.5],flare:[1.2,3.6],spread:[2.4,6.5],spill:[.7,1.4],fall:[1.4,2.8],fog:[.1,1],smokeSize:[.45,2.2],smokeDetail:[0,1],smokeEdge:[0,1],smokeSwirl:[.3,2],smokeDrift:[.5,2.4],dust:[.4,2.2],streaks:[.3,1.8],dots:[.4,1.4],pulse:[.7,1.8],speed:[1.1,2.4]};function dr(e){let t=lr(e),n=[sr,...Object.values(cr)],r=n.map((e,n)=>(-Math.log(1-t()))**3*(n===0?1.5:1)),i=r.reduce((e,t)=>e+t,0),a=e=>{let a=n.reduce((t,n,a)=>t+n[e]*(r[a]??0)/i,0),[o,s]=ur[e];return mr(a*1.7**(t()*2-1),o,s)},o={settings:{intensity:a(`intensity`),beamWidth:a(`beamWidth`),flare:a(`flare`),spread:a(`spread`),spill:a(`spill`),fall:a(`fall`),fog:a(`fog`),dust:a(`dust`),streaks:a(`streaks`),dots:a(`dots`),pulse:a(`pulse`),speed:a(`speed`),seed:t()*20,smokeSize:1,smokeDetail:0,smokeEdge:0,smokeSwirl:.8,smokeDrift:1},color:fr(t),hueSpread:1+t()*2.5},s=e=>{let[n,r]=ur[e];return n+t()*(r-n)};return o.settings.smokeSize=s(`smokeSize`),o.settings.smokeDetail=s(`smokeDetail`),o.settings.smokeEdge=s(`smokeEdge`),o.settings.smokeSwirl=s(`smokeSwirl`),o.settings.smokeDrift=s(`smokeDrift`),o}function fr(e){let[t,n]=_r(br(Wn[Math.floor(e()*Wn.length)]??`#3847ff`));return vr(Kn(t+(e()-.5)*12),mr(n*(.9+e()*.2),0,1))}function pr(e){let t=new URLSearchParams(window.location.search).get(`beam`)??``,n=t==="default"?sr:Object.hasOwn(cr,t)?cr[t]:void 0;if(n)return{settings:n,color:br(n.color??e),hueSpread:1,seed:t};let r=/^\d+$/.test(t)?Number(t):Math.floor(Math.random()*1e6);return{...dr(r),seed:String(r)}}var mr=(e,t,n)=>Math.min(n,Math.max(t,e)),hr=e=>1-(1-mr(e,0,1))**3,gr=e=>{let t=.62,n=8*Math.sqrt(1-t*t);return 1-Math.exp(-4.96*e)*(Math.cos(n*e)+t*8/n*Math.sin(n*e))};function _r([e,t,n]){let r=Math.max(e,t,n),i=r-Math.min(e,t,n),a=0;return i>0&&(a=r===e?(t-n)/i%6:r===t?(n-e)/i+2:(e-t)/i+4),[(a*60+360)%360,r>0?i/r:0]}function vr(e,t){let n=(e%360+360)%360/60,r=t,i=r*(1-Math.abs(n%2-1)),a=1-r,[o,s,c]=n<1?[r,i,0]:n<2?[i,r,0]:n<3?[0,r,i]:n<4?[0,i,r]:n<5?[i,0,r]:[r,0,i];return[o+a,s+a,c+a]}function yr(e,t){let[n,r]=_r(e),i=r/Un,a=new Float32Array(Hn.length*3);return Hn.forEach(([e,r],o)=>{a.set(vr(Kn(n+e*t),mr(Un*r*i,0,1)),o*3)}),a}function br(e){let t=Number.parseInt(e.replace(`#`,``),16);return[(t>>16&255)/255,(t>>8&255)/255,(t&255)/255]}function xr(e,t,n){let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS)?r:(e.deleteShader(r),null)):null}function Sr(e){let t=xr(e,e.VERTEX_SHADER,Bn),n=xr(e,e.FRAGMENT_SHADER,Vn),r=e.createProgram();return!t||!n||!r?null:(e.attachShader(r,t),e.attachShader(r,n),e.linkProgram(r),e.deleteShader(t),e.deleteShader(n),e.getProgramParameter(r,e.LINK_STATUS)?r:(e.deleteProgram(r),null))}function Cr(e,t){let n=n=>e.getUniformLocation(t,n);return{uResolution:n(`uResolution`),uDpr:n(`uDpr`),uScale:n(`uScale`),uTime:n(`uTime`),uBeamX:n(`uBeamX`),uSource:n(`uSource`),uWrap:n(`uWrap`),uFall:n(`uFall`),uSurface:n(`uSurface`),uRadius:n(`uRadius`),uIntro:n(`uIntro`),uPour:n(`uPour`),uRun:n(`uRun`),uLens:n(`uLens`),uAtmosphere:n(`uAtmosphere`),uAmount:n(`uAmount`),uShape:n(`uShape`),uExtra:n(`uExtra`),uSmoke:n(`uSmoke`),uSmokeDrift:n(`uSmokeDrift`),uTint:n(`uTint`)}}var wr=.35;function Tr(t){let r,i,o={tint:void 0,pace:1,changed:()=>{}};a(()=>({tint:t.tint?.(),pace:t.pace?.()??1}),e=>{o.tint=e.tint,o.pace=e.pace,o.changed()}),e(()=>{let e=!1,a=()=>{e||(e=!0,t.onImpact?.())},s=r,c=i,l=c?.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,failIfMajorPerformanceCaveat:!0});if(!s||!c||!l){a();return}let u=Sr(l);if(!u){a();return}let d=Cr(l,u),f=l.createVertexArray(),p=l.createBuffer();l.bindVertexArray(f),l.bindBuffer(l.ARRAY_BUFFER,p),l.bufferData(l.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),l.STATIC_DRAW);let m=l.getAttribLocation(u,`aPosition`);l.enableVertexAttribArray(m),l.vertexAttribPointer(m,2,l.FLOAT,!1,0,0),l.bindVertexArray(null);let h=Be(),g=n(()=>t.tint?.()),_=g?{settings:sr,color:br(g),hueSpread:1,seed:`tint`}:pr(t.color),v=_.settings;s.dataset.beam=_.seed;let y=!h;y||a();let b=y&&t.start!==void 0,x,S=()=>{clearTimeout(x),b=!1,W()};b&&t.start?.then(S);let C=yr(_.color,_.hueSpread),w=C.slice(),T=()=>Array.from(C.subarray(0,3),e=>Math.round(e*255)).join(`, `),E={"--landing-beam-rim":T()},D={pace:n(()=>t.pace?.()??1),time:0,introTime:y?0:nr,width:1,height:1,ratio:1,pointer:{x:0,y:0,inside:!1},lens:{x:0,y:0,vx:0,vy:0,strength:0,placed:!1}},O,k,A=e=>{if(e!==k){k?.removeAttribute(`data-beam-source`),k?.removeAttribute(`data-beam-struck`);for(let e of Object.keys(E))k?.style.removeProperty(e);e?.setAttribute(`data-beam-source`,``);for(let[t,n]of Object.entries(E))e?.style.setProperty(t,n);s.toggleAttribute(`data-source`,e!==void 0),k=e}},j=0,M=0,N=!0,P=!0,F=1,I=!1,L=[],R=(e,n)=>{let r=t.surface();if(r!==O&&(O&&q.unobserve(O),r&&q.observe(r),O=r),r){let e=s.getBoundingClientRect(),t=r.getBoundingClientRect();if(t.width>0){let n=getComputedStyle(r),i=Math.max(Number.parseFloat(n.borderTopLeftRadius)||0,Number.parseFloat(n.borderTopRightRadius)||0);return{left:t.left-e.left,top:t.top-e.top,right:t.right-e.left,bottom:t.bottom-e.top,radius:Math.min(i,t.width/2,t.height/2),real:!0}}}return{left:-e*2,top:n,right:e*3,bottom:n*3,radius:0,real:!1}},z=()=>{let{width:e,height:n}=D,r=mr(Math.min(e/585,n/507),.2,Yn),i=R(e,n),o=t.beamPosition*e,p=s.getBoundingClientRect(),m=0;for(let e of t.avoid?.()??[])m=Math.max(m,e.getBoundingClientRect().right-p.left+Xn);o=Math.max(o,m);let h=i.radius+6,g,_=t.source?.(),y=_?.getBoundingClientRect();if(_&&y&&y.width>0){let e=(y.left+y.right)/2-p.left;if(i.real&&e>=m&&e>=i.left+h&&e<=i.right-h){let t=Number.parseFloat(getComputedStyle(_).borderTopLeftRadius)||0;g={x:e,left:y.left-p.left,top:y.top-p.top,right:y.right-p.left,bottom:y.bottom-p.top,radius:Math.min(t,y.width/2,y.height/2)},o=e}}if(A(g?_:void 0),i.real){if(o>i.right-h)return l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),a(),!1;o>=i.left?o=mr(o,i.left+h,i.right-h):i={left:-e*2,top:n,right:e*3,bottom:n*3,radius:0,real:!1}}let b=-.15*n,x=i.top-b+.3*n,S=D.introTime,w=S>=nr,T=w?i.top+.3*n:b+x*mr(S/Zn,0,1)**1.3,E=S-Zn*(Math.max(0,i.top-b)/x)**(1/1.3);E>0&&a();let O=w?1:E<=0?0:gr(E),j=w||E<=0?0:Math.exp(-E/.35)*(1-Math.exp(-E/.05)),M=v.spread*250*1.3+80,N=E*$n,P=w?1e5:E<=0?-40:M*(1-Math.exp(-1.15*N)),F=w||E<=0?0:Math.exp(-1.15*N)*(1-Math.exp(-N/.08)),I=e=>{if(w)return[1e3,1];if(E<=0)return[-e,0];let t=Math.min(e,M*.97),n=-Math.log(1-t/M)/1.15,r=N-n,i=mr((r+.15)/.8,0,1),a=i*i*i*(i*(i*6-15)+10);return r<=0?[P-t,a]:[Math.min(1.15*(M-t),er)*r+tr*r*r,a]},[L,z]=I((o-i.left)/r),[B,V]=I((i.right-o)/r),H=g?Zn*mr((g.top-b)/x,0,1)**(1/1.3):0,U=w?1e5:Math.max(0,S-H)*or;k?.toggleAttribute(`data-beam-struck`,w||S>=H);let W=w?1:E<=0?.3*hr(S/Zn):.3+.7*(1-Math.exp(-1.3*N));return l.viewport(0,0,c.width,c.height),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),l.useProgram(u),l.uniform2f(d.uResolution,e,n),l.uniform1f(d.uDpr,D.ratio),l.uniform1f(d.uScale,r),l.uniform1f(d.uTime,D.time),l.uniform1f(d.uBeamX,o),l.uniform4f(d.uSource,g?.left??0,g?.top??0,g?.right??0,g?.bottom??0),l.uniform3f(d.uWrap,g?.radius??0,U,+!!g),l.uniform1f(d.uFall,v.fall),l.uniform4f(d.uSurface,i.left,i.top,i.right,i.bottom),l.uniform1f(d.uRadius,i.radius),l.uniform3f(d.uIntro,T,O,j),l.uniform4f(d.uPour,L,B,z,V),l.uniform2f(d.uRun,P,F),l.uniform4f(d.uLens,D.lens.x,D.lens.y,95*r,D.lens.strength),l.uniform1f(d.uAtmosphere,W),l.uniform4f(d.uAmount,v.intensity,v.fog,v.dust,v.streaks),l.uniform4f(d.uShape,v.beamWidth,v.flare,v.spread,v.spill),l.uniform4f(d.uExtra,v.pulse,v.dots,34.34+v.seed*7.31,11.58+v.seed*3.17),l.uniform4f(d.uSmoke,v.smokeSize,v.smokeDetail,v.smokeEdge,v.smokeSwirl),l.uniform1f(d.uSmokeDrift,v.smokeDrift),l.uniform3fv(d.uTint,C),l.bindVertexArray(f),l.drawArrays(l.TRIANGLES,0,3),l.bindVertexArray(null),!0},B=()=>{let e=Math.max(1,s.clientWidth),t=Math.max(1,s.clientHeight),n=Math.min(window.devicePixelRatio||1,Jn),r=Math.max(e,t)*n,i=(r>qn?n*qn/r:n)*F,a=Math.max(1,Math.round(e*i)),o=Math.max(1,Math.round(t*i));(c.width!==a||c.height!==o)&&(c.width=a,c.height=o),D.width=e,D.height=t,D.ratio=c.width/e},V=()=>{B(),z(),W()},H=e=>{if(L.push(e),L.length<ir)return;L.sort((e,t)=>e-t);let t=L[10]??0;L.length=0,t<=rr||(F>ar?(F=Math.max(ar,F*.7),B()):I=!0)},U=e=>{if(j=0,!P||!N||document.hidden)return;b&&x===void 0&&(x=setTimeout(S,Qn)),M&&!b&&!I&&H(e-M);let t=M?Math.min(.05,(e-M)/1e3):1/60;M=e;let n=!h&&!I,r=G(t);n&&(D.time+=t*v.speed*D.pace);let i=D.introTime<nr;i&&!b&&(D.introTime=Math.min(nr,D.introTime+t));let{pointer:a,lens:o}=D,s=a.inside&&!h;s&&!o.placed&&(o.x=a.x,o.y=a.y,o.vx=0,o.vy=0,o.placed=!0);let c=120*(a.x-o.x)-19*o.vx,l=120*(a.y-o.y)-19*o.vy;o.vx+=c*t,o.vy+=l*t,o.x+=o.vx*t,o.y+=o.vy*t;let u=+!!s;o.strength+=(u-o.strength)*(1-Math.exp(-t/(u>o.strength?.3:.55))),o.strength<.001&&!s&&(o.placed=!1);let d=z(),f=Math.abs(o.strength-u)>.002||Math.hypot(o.vx,o.vy)>.5;d&&(n||i||f||r)?j=requestAnimationFrame(U):M=0},W=()=>{!j&&P&&N&&!document.hidden&&(j=requestAnimationFrame(U))},G=e=>{let t=h?1:1-Math.exp(-e/wr);D.pace+=(o.pace-D.pace)*t;let n=Math.abs(o.pace-D.pace)>.001;n||(D.pace=o.pace);let r=!1;for(let e=0;e<C.length;e+=1){let n=C[e]??0,i=(w[e]??n)-n;i!==0&&(C[e]=Math.abs(i)>.002?n+i*t:n+i,r=!0)}return r&&(E[`--landing-beam-rim`]=T(),k?.style.setProperty(`--landing-beam-rim`,E[`--landing-beam-rim`]),n=!0),n};o.tint=g,o.pace=D.pace,o.changed=()=>{g&&o.tint&&(w=yr(br(o.tint),1)),W()},o.changed();let ee=e=>{let t=s.getBoundingClientRect(),n=e.clientX-t.left,r=e.clientY-t.top;D.pointer.x=n,D.pointer.y=r,D.pointer.inside=n>=0&&r>=0&&n<=t.width&&r<=t.height,W()},te=()=>{D.pointer.inside=!1,W()},ne=()=>{M=0,W()},K=()=>{P=!1,cancelAnimationFrame(j),A(void 0),a()},q=new ResizeObserver(V);q.observe(s);let J=new IntersectionObserver(e=>{N=e.some(e=>e.isIntersecting),N&&(M=0,W())});return J.observe(s),window.addEventListener(`pointermove`,ee,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,te),document.addEventListener(`visibilitychange`,ne),c.addEventListener(`webglcontextlost`,K),V(),W(),()=>{P=!1,clearTimeout(x),cancelAnimationFrame(j),A(void 0),q.disconnect(),J.disconnect(),window.removeEventListener(`pointermove`,ee),document.documentElement.removeEventListener(`pointerleave`,te),document.removeEventListener(`visibilitychange`,ne),c.removeEventListener(`webglcontextlost`,K),l.deleteBuffer(p),l.deleteVertexArray(f),l.deleteProgram(u)}});var s=O(zn),c=s.firstChild,l=r;typeof l==`function`||Array.isArray(l)?B(()=>l,s):r=s;var u=i;return typeof u==`function`||Array.isArray(u)?B(()=>u,c):i=c,I(()=>L(ze(`landing-beam`,t.class)),(e,t)=>{D(s,e,t)}),s}var Er=Object.values([Tr])[0];function Dr(t){return Er?c(Er,t):(e(()=>t.onImpact?.()),null)}var Or={lens:0,blob:1,pill:2,torus:3,prism:4,diamond:5},kr={lens:{tumble:0,sway:0},blob:{tumble:1,sway:0},pill:{tumble:0,sway:0},torus:{tumble:0,sway:1},prism:{tumble:1,sway:0},diamond:{tumble:1,sway:0}},Ar={lens:[0,0,0],blob:[.2,0,0],pill:[0,0,0],torus:[-.5,.18,0],prism:[-.3,.45,0],diamond:[-.35,.5,0]},jr=.3,Mr=Math.sqrt(.18),Nr=.86,Pr=45e-5,Fr=.7,Ir=Math.PI*2,Lr=5e6,Rr=2,zr=16,Br=1/240,Vr=1.1,Hr=.35,Ur=.62,Wr=6,Gr=400,Kr=60,qr=30,Jr=.85,Yr=.5,Xr=`a, button, input, select, textarea, [role='button']`,Zr={lens:1.03,blob:1.08,pill:1.02,torus:1,prism:1.18,diamond:1.05},Qr=.75,$r=1.6,ei=.014,ti=[`uScene`,`uSceneOn`,`uView`,`uRatio`,`uCamera`,`uCenter`,`uUnit`,`uReach`,`uLod`,`uShapes`,`uMorph`,`uAxis`,`uStretch`,`uTurn`,`uTime`,`uRipple`,`uPresence`,`uIor`,`uSpread`,`uColor`,`uTint`],ni=`#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`,ri=`#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform float uSceneOn;
uniform vec2 uView;
uniform float uRatio;
uniform vec3 uCamera;
uniform vec3 uCenter;
uniform float uUnit;
uniform float uReach;
uniform float uLod;
uniform ivec2 uShapes;
uniform float uMorph;
uniform vec2 uAxis;
uniform float uStretch;
uniform mat3 uTurn;
uniform float uTime;
uniform float uRipple;
uniform float uPresence;
uniform float uIor;
uniform float uSpread;
uniform vec3 uColor;
uniform float uTint;
out vec4 outColor;

const float FLOOR = ${Qr.toFixed(2)};
const float MAX_FOOTPRINT = 4.0;
const vec2 GLINT = vec2(-0.6, 0.8);
const vec2 JITTER[3] = vec2[3](vec2(0.3, 0.2), vec2(-0.2, 0.3), vec2(0.1, -0.35));

struct Hit {
  float kind;
  float cover;
  vec3 p;
  vec3 n;
  vec3 q;
  vec3 dir;
  vec3 entered;
  vec3 inner;
  vec3 exitNormal;
  float travel;
  float clarity;
};

vec4 sceneGrad(vec2 point, vec2 gx, vec2 gy) {
  vec2 uv = point / uView;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return textureGrad(uScene, uv, gx / uView, gy / uView) * uSceneOn;
}

vec3 toLocal(vec3 world) {
  vec3 d = (world - uCenter) / uUnit;
  return vec3(d.x, -d.y, d.z);
}

vec2 toWorld(vec2 local) {
  return uCenter.xy + vec2(local.x, -local.y) * uUnit;
}

vec2 landing(vec3 origin, vec3 dir, vec2 fallback) {
  if (dir.z > -0.0005) return fallback;
  return toWorld(origin.xy + dir.xy * ((-FLOOR - origin.z) / dir.z));
}

float smax(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}

float lensBody(vec3 p) {
  return smax(length(p - vec3(0.0, 0.0, -1.87)) - 2.15, length(p - vec3(0.0, 0.0, 1.87)) - 2.15, 0.18);
}

float blobBody(vec3 p) {
  float t = uTime;
  float wave = sin(1.6 * p.x + t * 1.1) * sin(1.8 * p.y - t * 0.9) * sin(1.5 * p.z + t * 0.8);
  float ripple = sin(2.6 * p.x - t * 0.6 + p.z) * sin(3.0 * p.y + t * 1.2 + 0.8 * p.x);
  return (length(p) - 0.92 - 0.085 * wave - 0.04 * ripple) * 0.78;
}

float pillBody(vec3 p) {
  float outline = length(vec2(max(abs(p.x) - 0.56, 0.0), p.y)) - 0.44;
  vec2 w = vec2(outline + 0.17, abs(p.z) - 0.15);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.17;
}

float torusBody(vec3 p) {
  return length(vec2(length(p.xy) - 0.68, p.z)) - 0.3;
}

float prismBody(vec3 p) {
  vec3 q = abs(p);
  float side = max(q.x * 0.866025 + p.y * 0.5, -p.y) - 0.52;
  return max(q.z - 0.34, side) - 0.07;
}

float diamondBody(vec3 p) {
  vec3 q = abs(p);
  return (q.x + q.y * 0.9 + q.z * 1.22 - 0.98) * 0.5;
}

float body(int id, vec3 p) {
  if (id == 1) return blobBody(p);
  if (id == 2) return pillBody(p);
  if (id == 3) return torusBody(p);
  if (id == 4) return prismBody(p);
  if (id == 5) return diamondBody(p);
  return lensBody(p);
}

float map(vec3 p) {
  float along = dot(p.xy, uAxis);
  vec2 across = p.xy - uAxis * along;
  p.xy = uAxis * (along / uStretch) + across * sqrt(uStretch);
  p.z *= sqrt(uStretch);
  vec3 o = uTurn * p;
  float d = body(uShapes.x, o);
  if (uMorph > 0.0) d = mix(d, body(uShapes.y, o), uMorph);
  if (uRipple > 0.0) {
    d += uRipple * sin(o.x * 3.2 + uTime * 2.2) * sin(o.y * 3.3 - uTime * 2.0) * sin(o.z * 3.0 + uTime * 1.7);
  }
  return d / max(1.0 / uStretch, sqrt(uStretch));
}

vec3 normalAt(vec3 p) {
  const vec2 k = vec2(1.0, -1.0);
  const float h = 0.0025;
  return normalize(
    k.xyy * map(p + k.xyy * h) + k.yyx * map(p + k.yyx * h) + k.yxy * map(p + k.yxy * h) + k.xxx * map(p + k.xxx * h)
  );
}

float softbox(vec2 at, vec2 size, float corner, float blur) {
  vec2 q = abs(at) - size + corner;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  return 1.0 - smoothstep(-blur, blur, d);
}

vec4 studio(vec3 d, float gain) {
  float yaw = atan(d.x, d.z);
  float key = softbox(vec2(yaw + 0.62, d.y - 0.5), vec2(0.24, 0.14), 0.12, 0.16);
  float strip = softbox(vec2(yaw - 0.95, d.y - 0.05), vec2(0.05, 0.5), 0.05, 0.06);
  float level = (key * 4.0 + strip * 3.0 + smoothstep(0.0, 1.0, d.z) * 0.04) * gain;
  float cover = clamp(level, 0.0, 1.0);
  return vec4(vec3(cover), cover);
}

Hit trace(vec3 ro, vec3 rd, float eps) {
  Hit hit = Hit(0.0, 0.0, vec3(0.0), vec3(0.0, 0.0, 1.0), vec3(0.0), vec3(0.0, 0.0, -1.0), vec3(0.0), vec3(0.0), vec3(0.0), 0.0, 1.0);
  float b = dot(ro, rd);
  float c = dot(ro, ro) - uReach * uReach;
  float disc = b * b - c;
  if (disc <= 0.0) return hit;
  float root = sqrt(disc);
  float t = max(-b - root, 0.0);
  float end = -b + root;
  float best = 1e5;
  float bestT = t;
  bool found = false;
  for (int i = 0; i < 88; i++) {
    float d = map(ro + rd * t);
    if (d < best) {
      best = d;
      bestT = t;
    }
    if (d < eps) {
      found = true;
      break;
    }
    t += d * 0.9;
    if (t > end) break;
  }
  if (!found && best < eps * 1.4) {
    found = true;
    t = bestT;
  }
  if (!found) {
    hit.cover = clamp(1.0 - best / (eps * 4.8), 0.0, 1.0);
    if (hit.cover > 0.0) {
      hit.kind = 1.0;
      hit.p = ro + rd * bestT;
      hit.n = normalAt(hit.p);
    }
    return hit;
  }
  hit.kind = 2.0;
  hit.p = ro + rd * t;
  hit.n = normalAt(hit.p);
  hit.q = hit.p;
  return hit;
}

vec3 downward(vec3 dir) {
  if (dir.z > -0.2) return normalize(vec3(dir.xy, -0.2 - abs(dir.z)));
  return dir;
}

void crossGlass(inout Hit hit, vec3 rd, float eps) {
  vec3 dir = refract(rd, hit.n, 1.0 / uIor);
  hit.entered = dir;
  vec3 q = hit.p + dir * eps * 4.0;
  bool escaped = false;
  vec3 leaving = dir;
  for (int turn = 0; turn < 3; turn++) {
    for (int i = 0; i < 56; i++) {
      float d = map(q);
      if (d > -eps) break;
      float stride = max(-d * 0.9, eps);
      q += dir * stride;
      hit.travel += stride;
    }
    vec3 n = normalAt(q);
    vec3 outward = refract(dir, -n, uIor);
    if (dot(outward, outward) > 0.0) {
      hit.clarity = dot(outward, n);
      hit.inner = dir;
      hit.exitNormal = n;
      leaving = outward;
      escaped = true;
      break;
    }
    dir = reflect(dir, -n);
    q += dir * eps * 4.0;
  }
  if (!escaped) leaving = dir;
  hit.q = q;
  hit.dir = downward(leaving);
}

float entryBand(float cosi) {
  return smoothstep(0.42, 0.12, cosi);
}

vec2 channelLanding(Hit hit, vec3 rd, float ior, vec2 point) {
  vec3 entered = refract(rd, hit.n, 1.0 / ior);
  vec3 bent = entered - hit.entered;
  vec3 inside = normalize(hit.inner + bent);
  vec3 leaving = refract(inside, -hit.exitNormal, ior);
  if (dot(leaving, leaving) == 0.0) leaving = hit.dir;
  return landing(hit.q + bent * hit.travel, downward(leaving), point);
}

vec4 seenThrough(Hit hit, vec3 rd, vec2 point, vec2 tx, vec2 ty) {
  vec4 green = sceneGrad(landing(hit.q, hit.dir, point), tx, ty);
  if (uSpread <= 0.0 || dot(hit.exitNormal, hit.exitNormal) < 0.5) return green;
  vec4 red = sceneGrad(channelLanding(hit, rd, uIor - uSpread, point), tx, ty);
  vec4 blue = sceneGrad(channelLanding(hit, rd, uIor + uSpread, point), tx, ty);
  return vec4(red.r, green.g, blue.b, max(max(red.a, green.a), blue.a));
}

vec4 mirrorOf(vec3 p, vec3 dir, vec2 point, vec2 rx, vec2 ry, float gain) {
  vec4 sky = studio(dir, gain);
  float onPage = smoothstep(0.0, 0.12, -dir.z);
  if (onPage <= 0.0) return sky;
  return mix(sky, sceneGrad(landing(p, dir, point), rx, ry) * gain, onPage);
}

vec4 shade(Hit hit, vec3 rd, vec4 back, vec4 tone, vec2 point, vec2 tx, vec2 ty, vec2 rx, vec2 ry) {
  if (hit.kind < 0.5) return back;
  vec3 mirrorDir = reflect(rd, hit.n);
  if (hit.kind < 1.5) {
    vec4 edge = tone * 0.8 + studio(mirrorDir, 1.0) * 0.5;
    return mix(back, edge + back * (1.0 - edge.a), hit.cover * 0.7);
  }
  float cosi = clamp(-dot(rd, hit.n), 0.0, 1.0);
  float f0 = pow((uIor - 1.0) / (uIor + 1.0), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosi, 5.0);
  float band = max(entryBand(cosi), smoothstep(0.4, 0.05, hit.clarity));
  vec4 mirror = tone;
  vec4 through = tone;
  if (band < 1.0) {
    mirror = mirrorOf(hit.p, mirrorDir, point, rx, ry, 1.0);
    through = mix(seenThrough(hit, rd, point, tx, ty), tone, band);
    mirror = mix(mirror, tone, band);
  }
  vec3 absorb = pow(max(uColor, vec3(0.001)), vec3(uTint * 1.6 * hit.travel));
  through.rgb *= absorb;
  float cloud = (1.0 - dot(absorb, vec3(0.3333))) * 0.7;
  through += vec4(uColor * cloud, cloud) * (1.0 - through.a);
  vec4 reflected = mix(studio(mirrorDir, fresnel), mirror * fresnel, smoothstep(0.0, 0.12, -mirrorDir.z));
  vec4 glass = reflected + through * (1.0 - reflected.a);
  float grazing = 1.0 - smoothstep(0.04, 0.3, cosi);
  glass = mix(glass, mirror + back * (1.0 - mirror.a), grazing);
  float rim = pow(1.0 - cosi, 3.0) * (0.25 + 0.75 * abs(dot(normalize(hit.n.xy + 1e-5), GLINT))) * 0.55;
  rim *= smoothstep(0.0, 0.08, cosi);
  return vec4(rim) + glass * (1.0 - rim);
}

vec2 footprint(vec2 delta) {
  return delta * min(1.0, MAX_FOOTPRINT / max(length(delta), 1e-4));
}

void main() {
  vec2 frag = gl_FragCoord.xy / uRatio;
  vec2 point = vec2(frag.x, uView.y - frag.y);
  vec4 back = sceneGrad(point, vec2(0.0), vec2(0.0));
  if (uUnit < 0.5) {
    outColor = back;
    return;
  }
  vec3 ro = toLocal(uCamera);
  vec3 rd = normalize(toLocal(vec3(point, 0.0)) - ro);
  float eps = 0.25 / (uRatio * uUnit);
  Hit hit = trace(ro, rd, eps);
  if (hit.kind > 1.5) crossGlass(hit, rd, eps);
  vec2 hitT = hit.kind > 1.5 ? landing(hit.q, hit.dir, point) : point;
  vec2 hitR = hit.kind > 0.5 ? landing(hit.p, reflect(rd, hit.n), point) : point;
  vec2 tx = footprint(dFdx(hitT));
  vec2 ty = footprint(dFdy(hitT));
  vec2 rx = footprint(dFdx(hitR));
  vec2 ry = footprint(dFdy(hitR));
  vec4 tone = hit.kind > 0.5 ? textureLod(uScene, uCenter.xy / uView, uLod) * uSceneOn : vec4(0.0);
  vec4 color = shade(hit, rd, back, tone, point, tx, ty, rx, ry);
  float edgy = hit.kind > 1.5 ? 1.0 - smoothstep(0.3, 0.55, clamp(-dot(rd, hit.n), 0.0, 1.0)) : hit.kind;
  if (edgy > 0.0) {
    for (int k = 0; k < 3; k++) {
      vec2 sub = point + JITTER[k] / uRatio;
      vec3 subDir = normalize(toLocal(vec3(sub, 0.0)) - ro);
      Hit extra = trace(ro, subDir, eps);
      bool clear = entryBand(clamp(-dot(subDir, extra.n), 0.0, 1.0)) < 1.0;
      if (extra.kind > 1.5 && (uTint > 0.0 || clear)) crossGlass(extra, subDir, eps);
      color += shade(extra, subDir, back, tone, sub, tx, ty, rx, ry);
    }
    color *= 0.25;
  }
  outColor = mix(back, color, uPresence);
}`,$=(e,t,n)=>Math.min(n,Math.max(t,e)),ii=[0,0,0,1],ai=(e,t,n,r)=>{let i=Math.sin(r/2);return[e*i,t*i,n*i,Math.cos(r/2)]},oi=(e,t)=>[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]],si=([e,t,n])=>oi(oi(ai(0,0,1,n),ai(0,1,0,t)),ai(1,0,0,e)),ci=(e,t,n)=>{let r=e[0]*t[0]+e[1]*t[1]+e[2]*t[2]+e[3]*t[3],i=r<0?-1:1,a=Math.abs(r),o=1-n,s=n*i;if(a<.9995){let e=Math.acos(a),t=Math.sin(e);o=Math.sin((1-n)*e)/t,s=Math.sin(n*e)/t*i}let c=[e[0]*o+t[0]*s,e[1]*o+t[1]*s,e[2]*o+t[2]*s,e[3]*o+t[3]*s],l=Math.hypot(...c)||1;return[c[0]/l,c[1]/l,c[2]/l,c[3]/l]},li=([e,t,n,r])=>new Float32Array([1-2*(t*t+n*n),2*(e*t-n*r),2*(e*n+t*r),2*(e*t+n*r),1-2*(e*e+n*n),2*(t*n-e*r),2*(e*n-t*r),2*(t*n+e*r),1-2*(e*e+t*t)]),ui=e=>{let t=$(e,0,1);return t*t*t*(t*(t*6-15)+10)},di=(e,t,n,r,i)=>{for(let a=i;a>0;a-=Br){let i=Math.min(Br,a);e.speed+=(n*n*(t-e.value)-2*r*n*e.speed)*i,e.value+=e.speed*i}let a=Math.abs(t-e.value)<5e-4&&Math.abs(e.speed)<.002;return a&&(e.value=t,e.speed=0),!a},fi=new Map,pi=e=>{let t=fi.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=1,n.height=1;let r=n.getContext(`2d`,{willReadFrequently:!0}),i=[1,1,1];if(r){r.fillStyle=`#ffffff`,r.fillStyle=e,r.fillRect(0,0,1,1);let[t=255,n=255,a=255]=r.getImageData(0,0,1,1).data;i=[t/255,n/255,a/255]}return fi.set(e,i),i},mi=(e,t,n)=>{let r=e+n,i=t-n;if(i>=r)return{min:r,max:i};let a=(e+t)/2;return{min:a,max:a}},hi=(e,t)=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),n},gi=(e,t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),r):null},_i=e=>{let t=gi(e,e.VERTEX_SHADER,ni),n=gi(e,e.FRAGMENT_SHADER,ri),r=e.createProgram();return!t||!n||!r?null:(e.attachShader(r,t),e.attachShader(r,n),e.linkProgram(r),e.deleteShader(t),e.deleteShader(n),r)};function vi(e,t,n,r){let{container:i,canvas:a,handle:o,paint:s}=e,c=a.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:`high-performance`});if(!c)return null;let l=_i(c);if(!l)return null;let u=c.getExtension(`KHR_parallel_shader_compile`),d=new Map,f=!1,p=e=>d.get(e)??null,m=c.createVertexArray(),h=hi(c,c.LINEAR_MIPMAP_LINEAR),g=c.getExtension(`EXT_texture_filter_anisotropic`);if(g){let e=c.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT);c.texParameterf(c.TEXTURE_2D,g.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(zr,e))}let _=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches,v=document.createElement(`canvas`),y={width:1,height:1,ratio:1},b=t(),x={x:b.home.x,y:b.home.y,vx:0,vy:0,restX:b.home.x,restY:b.home.y},S={x:1,y:0},C={x:0,y:0,inside:!1,down:!1,grabbed:!1,grabX:0,grabY:0,startX:0,startY:0},w=n&&!_,T={value:1,speed:0},E={value:0,speed:0},D={value:0,speed:0},O={value:+!w,speed:0},k={from:b.shape,to:b.shape,t:1,next:null,asked:b.shape},A=+!w,j=0,M=0,N=0,P=``,F=!1,I=!1,L=!1,R,z=Math.random()*30,B=0,V=0,H=!1,U=!1,W=!0,G=document.visibilityState!==`hidden`,ee=()=>Math.min(t().size/2,Math.min(y.width,y.height)*.36),te=e=>{let t=ee()*Vr,n=mi(Math.max(0,e.left),Math.min(y.width,e.right),t),r=mi(Math.max(0,e.top),Math.min(y.height,e.bottom),t);return{left:n.min,right:n.max,top:r.min,bottom:r.max}},ne=e=>_?{x:0,y:0}:{x:(Math.sin(N*.37)*.35+Math.sin(N*.71+1.3)*.12)*e,y:(Math.sin(N*.29+.8)*.2+Math.cos(N*.53)*.08)*e},K=e=>{_||(T.speed-=e*$(t().wobble,0,1))},q=()=>{let e=[t().scene,a.width,a.height].join(`|`);if(e===P)return;P=e,v.width=a.width,v.height=a.height;let n=v.getContext(`2d`);n&&(n.setTransform(y.ratio,0,0,y.ratio,0,0),n.clearRect(0,0,y.width,y.height),s(n,{width:y.width,height:y.height}),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,h),c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,v),c.pixelStorei(c.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),c.generateMipmap(c.TEXTURE_2D),F=!0)},J=()=>{U=!0;let e=i.getBoundingClientRect(),n=Math.max(1,e.width),r=Math.max(1,e.height),o=Math.min(window.devicePixelRatio||1,Rr,Math.sqrt(Lr/(n*r))),s=Math.max(1,Math.round(n*o)),c=Math.max(1,Math.round(r*o));(a.width!==s||a.height!==c)&&(a.width=s,a.height=c),y.width=n,y.height=r,y.ratio=s/n,q();let l=t();if(!I){I=!0,x.x=l.home.x,x.y=l.home.y,x.restX=l.home.x,x.restY=l.home.y;return}let u=te(l.area);x.restX=$(x.restX,u.left,u.right),x.restY=$(x.restY,u.top,u.bottom)},re=()=>{let e=te(t().area),n=ne(ee());x.restX=$(x.x,e.left,e.right)-n.x,x.restY=$(x.y,e.top,e.bottom)-n.y},ie=(e,t)=>(e.shape!==k.asked&&(k.asked=e.shape,k.next=e.shape),k.next&&k.t>=1&&(k.next!==k.to&&(k.from=k.to,k.to=k.next,k.t=0,K(2.5)),k.next=null),k.t>=1?!1:(k.t=Math.min(1,k.t+t/(_?Jr/2:Jr)),!0)),ae=(e,t)=>{(x.x<e.left||x.x>e.right)&&(x.x=$(x.x,e.left,e.right),K(Math.min(4,Math.abs(x.vx)*.0016)),x.vx*=-t),(x.y<e.top||x.y>e.bottom)&&(x.y=$(x.y,e.top,e.bottom),K(Math.min(4,Math.abs(x.vy)*.0016)),x.vy*=-t)},oe=(e,t)=>{let n=te(e.area);if(L){for(let e=t;e>0;e-=Br){let t=Math.min(Br,e);x.x+=x.vx*t,x.y+=x.vy*t;let r=Math.exp(-1.4*t);x.vx*=r,x.vy*=r,ae(n,Ur)}return Math.hypot(x.vx,x.vy)<qr&&(L=!1,re()),!0}e.interaction===`follow`&&!C.grabbed&&(x.restX=e.home.x,x.restY=e.home.y);let r=ne(ee()),i=x.restX+r.x,a=x.restY+r.y;e.interaction===`follow`&&C.inside&&(i=C.x,a=C.y),C.grabbed&&(i=C.x-C.grabX,a=C.y-C.grabY),i=$(i,n.left,n.right),a=$(a,n.top,n.bottom);let o=(C.grabbed?34:24)*Mr*(_?1.6:1);for(let e=t;e>0;e-=Br){let t=Math.min(Br,e);x.vx+=(o*o*(i-x.x)-2*Nr*o*x.vx)*t,x.vy+=(o*o*(a-x.y)-2*Nr*o*x.vy)*t,x.x+=x.vx*t,x.y+=x.vy*t,ae(n,Hr)}return Math.abs(i-x.x)+Math.abs(a-x.y)>.05||Math.hypot(x.vx,x.vy)>.5},se=(e,t)=>{let n=Math.hypot(x.vx,x.vy);n>1&&(S.x=x.vx/n,S.y=x.vy/n);let r=_?0:$(e.wobble,0,1),i=_?0:Pr,a=di(T,1+$(n/1800,0,.55)*r,13,.32,t),o=di(E,$(x.vy*i,-.7,Fr),9,.5,t),s=di(D,$(x.vx*i,-.7,Fr),9,.5,t),c=di(O,1,11,.52,t);A=Math.min(1,A+t/Yr);let l=k.t<1?.05*r*Math.sin(Math.PI*k.t):0;return j+=(l-j)*(1-Math.exp(-t/.08)),a||o||s||c||A<1||j>1e-4},ce=e=>{if(!o)return;let t=e*2.2;o.style.width=`${t.toFixed(1)}px`,o.style.height=`${t.toFixed(1)}px`,o.style.transform=`translate3d(${(x.x-t/2).toFixed(1)}px, ${(x.y-t/2).toFixed(1)}px, 0)`},le=e=>!_&&(C.grabbed||(N+=e),M+=e*jr,!0),Y=()=>{let e=ui(k.t),t=t=>t(kr[k.from])+(t(kr[k.to])-t(kr[k.from]))*e,n=t(e=>e.tumble),r=t(e=>e.sway),i=M%Ir,a=ci(si(Ar[k.from]),si(Ar[k.to]),e),o=oi(oi(ai(1,0,0,Math.sin(M*.6)*.18*n),ci(ii,ai(0,1,0,i),n)),a),s=oi(ci(ii,ai(0,0,1,i),r),o);return li(oi(si([E.value,D.value,0]),s))},ue=(e,t)=>{let n=ui(k.t),[r,i,o]=pi(e.color),s=Zr[k.from]+(Zr[k.to]-Zr[k.from])*n,u=t*Math.max(0,O.value)/s,d=Math.max(.2,T.value),f=1.3*Math.max(d,1/Math.sqrt(d)),g=Math.max(y.width,y.height)*$r,v=u*Qr,b=(g-v)/g,C=y.width/2+(x.x-y.width/2)*b,w=y.height/2+(x.y-y.height/2)*b;c.useProgram(l),c.bindVertexArray(m),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,h),c.uniform1i(p(`uScene`),0),c.uniform1f(p(`uSceneOn`),+!!F),c.uniform2f(p(`uView`),y.width,y.height),c.uniform1f(p(`uRatio`),y.ratio),c.uniform3f(p(`uCamera`),y.width/2,y.height/2,g),c.uniform3f(p(`uCenter`),C,w,v),c.uniform1f(p(`uUnit`),u),c.uniform1f(p(`uReach`),f),c.uniform1f(p(`uLod`),Math.log2(Math.max(1,u*f*.7*y.ratio))),c.uniform2i(p(`uShapes`),Or[k.from],Or[k.to]),c.uniform1f(p(`uMorph`),n),c.uniform2f(p(`uAxis`),S.x,-S.y),c.uniform1f(p(`uStretch`),d),c.uniformMatrix3fv(p(`uTurn`),!1,Y()),c.uniform1f(p(`uTime`),_?0:z),c.uniform1f(p(`uRipple`),j),c.uniform1f(p(`uPresence`),A);let E=$(e.refraction,0,2);c.uniform1f(p(`uIor`),1+.5*E),c.uniform1f(p(`uSpread`),ei*(.5+.5*E)),c.uniform3f(p(`uColor`),r,i,o),c.uniform1f(p(`uTint`),$(e.tint,0,1)),c.viewport(0,0,a.width,a.height),c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT),c.drawArrays(c.TRIANGLES,0,3)},de=()=>{!B&&!H&&W&&G&&(B=requestAnimationFrame(fe))},X=()=>{if(f)return!0;if(u&&!c.getProgramParameter(l,u.COMPLETION_STATUS_KHR))return!1;if(!c.getProgramParameter(l,c.LINK_STATUS))return pe(),!1;f=!0;for(let e of ti)d.set(e,c.getUniformLocation(l,e));return e.onLive(!0),!0};function fe(e){if(B=0,H)return;if(!X()){V=e,de();return}U||J();let n=t(),r=$((e-V)/1e3||0,0,.05);V=e,z+=r;let i=ie(n,r),a=oe(n,r),o=se(n,r),s=le(r),c=ee();ue(n,c),ce(c),(i||a||o||s)&&de()}let Z=()=>{B||H||(V=performance.now(),de())},pe=()=>{H=!0,cancelAnimationFrame(B),B=0,e.onLive(!1)},me=e=>{let t=i.getBoundingClientRect();return{x:e.clientX-t.left,y:e.clientY-t.top,inside:e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom}},he=(e,t)=>Math.hypot(e-x.x,t-x.y)<ee()*1.1,ge=()=>{C.grabbed=!1,i.removeAttribute(`data-grabbing`)},_e=e=>{let t=me(e);C.x=t.x,C.y=t.y,C.inside=t.inside,Z()},Q=e=>{if(e.target instanceof Element&&e.target.closest(Xr))return;let n=me(e);n.inside&&(Object.assign(C,{x:n.x,y:n.y,inside:!0,down:!0,startX:n.x,startY:n.y}),t().interaction===`drag`&&he(n.x,n.y)&&(C.grabbed=!0,C.grabX=n.x-x.x,C.grabY=n.y-x.y,L=!1,i.setAttribute(`data-grabbing`,``)),Z())},ve=()=>{clearTimeout(R),R=void 0},ye=()=>{R===void 0?R=setTimeout(()=>{R=void 0;let{cycle:e}=t();e.length>1&&(k.next=e[(e.indexOf(k.next??k.to)+1)%e.length]??null),Z()},Gr):ve()},be=e=>{if(!C.down)return;C.down=!1;let t=me(e);C.grabbed&&(ge(),L=Math.hypot(x.vx,x.vy)>Kr,L||re()),Math.hypot(t.x-C.startX,t.y-C.startY)<=Wr&&t.inside&&he(t.x,t.y)&&(K(3),ye()),e.pointerType!==`mouse`&&(C.inside=!1),Z()},xe=()=>{C.inside=!1,C.down=!1,C.grabbed&&(ge(),re()),Z()},Se=e=>{e.preventDefault(),pe()},Ce=()=>{G=document.visibilityState!==`hidden`,Z()},we=()=>{U=!1,Z()},Te=new ResizeObserver(we),Ee=new IntersectionObserver(e=>{W=e.some(e=>e.isIntersecting),Z()});return window.addEventListener(`pointermove`,_e,{passive:!0}),window.addEventListener(`pointerdown`,Q,{passive:!0}),window.addEventListener(`pointerup`,be,{passive:!0}),window.addEventListener(`pointercancel`,xe,{passive:!0}),document.documentElement.addEventListener(`pointerleave`,xe),document.addEventListener(`visibilitychange`,Ce),a.addEventListener(`webglcontextlost`,Se),a.addEventListener(`webglcontextrestored`,r),Te.observe(i),Ee.observe(i),document.fonts?.ready.then(()=>{P=``,we()}),J(),Z(),{refresh(){we()},dispose(){H=!0,cancelAnimationFrame(B),ve(),Te.disconnect(),Ee.disconnect(),window.removeEventListener(`pointermove`,_e),window.removeEventListener(`pointerdown`,Q),window.removeEventListener(`pointerup`,be),window.removeEventListener(`pointercancel`,xe),document.documentElement.removeEventListener(`pointerleave`,xe),document.removeEventListener(`visibilitychange`,Ce),a.removeEventListener(`webglcontextlost`,Se),a.removeEventListener(`webglcontextrestored`,r),i.removeAttribute(`data-grabbing`),c.isContextLost()||(c.deleteProgram(l),c.deleteTexture(h),c.deleteVertexArray(m))}}}function yi(e,t){let n=null,r=()=>{n?.dispose(),n=vi(e,t,!1,r),n||e.onLive(!1)};return n=vi(e,t,!0,r),n?{refresh:()=>n?.refresh(),dispose:()=>n?.dispose()}:null}var bi=/\S+/g,xi=`http://www.w3.org/2000/svg`,Si=e=>`${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`,Ci=e=>e.letterSpacing===`normal`?`0px`:e.letterSpacing;function wi(e,t,n,r,i){let a=t.parentElement,o=t.data;if(!a||!o.trim())return;let s=getComputedStyle(a);e.font=Si(s),e.letterSpacing=Ci(s),e.fillStyle=r??s.color,e.textAlign=`left`,e.textBaseline=`alphabetic`;let c=e.measureText(`Hg`),l=c.fontBoundingBoxAscent,u=l+c.fontBoundingBoxDescent;for(let r of o.matchAll(bi)){i.setStart(t,r.index),i.setEnd(t,r.index+r[0].length);let a=i.getBoundingClientRect();if(!a.width)continue;let o=a.top-n.top+(a.height-u)/2+l;e.fillText(r[0],a.left-n.left,o)}}function Ti(e,t,n){let r=t.getBoundingClientRect(),i=t.viewBox.baseVal;if(!r.width||!i.width)return;let a=getComputedStyle(t),o=e=>e===`currentcolor`||e===`currentColor`?a.color:e,s=o(a.stroke),c=o(a.fill);e.save(),e.translate(r.left-n.left,r.top-n.top),e.scale(r.width/i.width,r.height/i.height),e.translate(-i.x,-i.y),e.lineWidth=Number.parseFloat(a.strokeWidth)||1,e.lineCap=a.strokeLinecap===`round`?`round`:a.strokeLinecap===`square`?`square`:`butt`,e.lineJoin=a.strokeLinejoin===`round`?`round`:a.strokeLinejoin===`bevel`?`bevel`:`miter`,e.strokeStyle=s,e.fillStyle=c;for(let n of t.querySelectorAll(`path`)){if(n.namespaceURI!==xi)continue;let t=new Path2D(n.getAttribute(`d`)??``);c!==`none`&&e.fill(t),s!==`none`&&e.stroke(t)}e.restore()}function Ei(e,t,n,r){let i=document.createRange(),a=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);for(let t=a.nextNode();t;t=a.nextNode())t instanceof Text&&wi(e,t,n,r,i);for(let r of t.querySelectorAll(`svg`))Ti(e,r,n)}function Di(e,t){let{lines:n,center:r,size:i}=t;e.font=`${t.weight} ${i}px ${t.family}`,e.letterSpacing=`${t.letterSpacing*i}px`,e.fillStyle=t.color,e.textAlign=`center`,e.textBaseline=`alphabetic`;let a=e.measureText(n.join(` `)),o=a.actualBoundingBoxAscent||i*.72,s=a.actualBoundingBoxDescent||i*.2,c=i*1.02,l=c*(n.length-1)+o+s,u=r.y-l/2+o;for(let t of n)e.fillText(t,r.x,u),u+=c}function Oi(e,t,n,r){e.font=`${t.weight} 100px ${t.family}`,e.letterSpacing=`${t.letterSpacing*100}px`;let i=Math.max(...t.lines.map(t=>e.measureText(t).width),1);return Math.min(n*100/i,r/(t.lines.length*1.02))}function ki(e,t,n,r){let i=e.getTransform().a||1,a=document.createElement(`canvas`);a.width=Math.ceil(n*i),a.height=Math.ceil(n*i);let o=a.getContext(`2d`);if(!o)return;let s=n*i,c=s/2;o.fillStyle=r,o.beginPath(),o.roundRect(c-.42*s,.26*s,.84*s,.62*s,.2*s),o.roundRect(c-.5*s,.46*s,.1*s,.24*s,.04*s),o.roundRect(c+.4*s,.46*s,.1*s,.24*s,.04*s),o.roundRect(c-.03*s,.1*s,.06*s,.18*s,.03*s),o.moveTo(c+.07*s,.1*s),o.arc(c,.1*s,.07*s,0,Math.PI*2),o.fill(),o.globalCompositeOperation=`destination-out`,o.beginPath(),o.moveTo(c-.095*s,.5*s),o.arc(c-.18*s,.5*s,.085*s,0,Math.PI*2),o.moveTo(c+.265*s,.5*s),o.arc(c+.18*s,.5*s,.085*s,0,Math.PI*2),o.fill(),o.beginPath(),o.roundRect(c-.17*s,.7*s,.34*s,.065*s,.0325*s),o.fill(),e.drawImage(a,t.x-n/2,t.y-n*.52,n,n)}var Ai=`$0`,ji=`delio`,Mi=[`arrowup`,`arrowup`,`arrowdown`,`arrowdown`,`arrowleft`,`arrowright`,`arrowleft`,`arrowright`,`b`,`a`],Ni=[`lens`,`diamond`,`prism`,`torus`,`blob`,`pill`],Pi=`--delio-logo-production`,Fi=`#ffffff`,Ii=30,Li=4,Ri=1500,zi=3600,Bi=2600,Vi=7e3,Hi=13,Ui=4500,Wi=1.05,Gi=1.56,Ki=.96,qi=-.055,Ji=`a, button, input, select, textarea, [role='button']`,Yi=8,Xi={left:0,top:0,right:1/0,bottom:1/0},Zi=e=>e instanceof Element&&!!e.closest(Ji),Qi=e=>e instanceof HTMLElement&&(e.isContentEditable||/^(input|textarea|select)$/i.test(e.tagName));function $i(e,t){let{section:n,amount:r,layer:i}=e,a=getComputedStyle(n).getPropertyValue(Pi).trim()||Fi,o={party:!1,smallPrint:!1,robot:!1,forever:!1,interaction:`follow`},s=new Set,c,l={lastX:NaN,dir:0,travel:0,flips:[]},u=[],d=``,f=!1,p=Number.parseFloat(getComputedStyle(r).fontSize)||230,m={x:0,y:0},h=Xi,g=0,_=()=>o.forever?`forever`:o.robot?`robot`:o.smallPrint?`print`:`amount`,v=yi({container:i,canvas:e.canvas,handle:e.handle,paint:(a,o)=>{let s=t(),c=n.getBoundingClientRect();for(let t of e.copy)Ei(a,t,c);let l=r.getBoundingClientRect(),u=getComputedStyle(r),d=getComputedStyle(i).color;p=Number.parseFloat(u.fontSize)||p,m={x:l.left-c.left+l.width/2,y:l.top-c.top+l.height/2},h={...Xi,bottom:e.actions.getBoundingClientRect().top-c.top-Yi};let f=_();if(f===`amount`){Ei(a,r,c,d);return}if(f===`robot`){ki(a,m,p*Wi,d);return}let g={family:u.fontFamily,weight:u.fontWeight,letterSpacing:qi},v=f===`print`?[s.smallPrint]:[Ai,s.forever],y=f===`print`?Hi:Oi(a,{...g,lines:v},o.width*.84,p*Ki);Di(a,{...g,lines:v,center:m,size:y,color:d})},onLive:e=>{e?n.dataset.glass=`on`:delete n.dataset.glass}},()=>{let e=t();return{scene:[_(),g,e.smallPrint,e.forever].join(`|`),home:m,area:h,shape:o.forever?`diamond`:`lens`,cycle:Ni,size:p*(o.forever?Gi:1),refraction:o.forever?2:1,color:o.party?a:Fi,tint:o.party?.7:0,wobble:o.party?1:.5,interaction:o.interaction}});if(!v)return()=>{};let y=(e,t)=>{let n=setTimeout(()=>{s.delete(n),t()},e);return s.add(n),n},b=e=>{Object.assign(o,e),v.refresh()},x=()=>b({party:!1}),S=()=>{o.party||(b({party:!0}),y(zi,x))},C=e=>{if(Number.isNaN(l.lastX)){l.lastX=e;return}let t=e-l.lastX;l.lastX=e;let n=Math.sign(t);if(n){if(n===l.dir)l.travel+=Math.abs(t);else{if(l.travel>Ii){let e=performance.now();l.flips=[...l.flips.filter(t=>e-t<Ri),e],l.flips.length>=Li&&(l.flips=[],S())}l.dir=n,l.travel=Math.abs(t)}}},w=()=>{c!==void 0&&(clearTimeout(c),s.delete(c),c=void 0)},T=e=>{w(),c=y(Bi,()=>{b({smallPrint:!0}),y(Vi,()=>b({smallPrint:!1}))}),C(e.clientX)},E=()=>{w(),l={lastX:NaN,dir:0,travel:0,flips:[]}},D=e=>{if(Zi(e.target))return;let t=o.interaction===`drag`?`follow`:`drag`;i.dataset.interaction=t,b({interaction:t})},O=e=>{if(!f||e.metaKey||e.ctrlKey||e.altKey||Qi(e.target))return;let t=e.key.toLowerCase();u=[...u,t].slice(-Mi.length),!o.forever&&Mi.every((e,t)=>u[t]===e)&&b({forever:!0}),t.length===1&&(d=(d+t).slice(-7),d!==ji||o.robot||(b({robot:!0}),y(Ui,()=>b({robot:!1}))))},k=()=>{g+=1,v.refresh()},A=new ResizeObserver(k),j=new MutationObserver(k),M=new IntersectionObserver(e=>{f=e.some(e=>e.isIntersecting)});A.observe(n),A.observe(r);for(let t of e.copy)j.observe(t,{childList:!0,characterData:!0,subtree:!0});return M.observe(n),n.addEventListener(`pointermove`,T,{passive:!0}),n.addEventListener(`pointerleave`,E),n.addEventListener(`dblclick`,D),n.addEventListener(`animationend`,k),document.addEventListener(`keydown`,O),document.fonts?.ready.then(k),i.dataset.interaction=o.interaction,()=>{for(let e of s)clearTimeout(e);s.clear(),A.disconnect(),j.disconnect(),M.disconnect(),n.removeEventListener(`pointermove`,T),n.removeEventListener(`pointerleave`,E),n.removeEventListener(`dblclick`,D),n.removeEventListener(`animationend`,k),document.removeEventListener(`keydown`,O),delete n.dataset.glass,delete i.dataset.interaction,v.dispose()}}var ea=j(`<section class=landing-pricing aria-labelledby=pricing-title><div class=landing-pricing-inner><h2 id=pricing-title class=landing-pricing-eyebrow></h2><div class=landing-pricing-stage><p class=landing-pricing-amount data-amount=$0>$0</p></div><ul class=landing-pricing-facts></ul><div class=landing-pricing-actions><!$><!/><!$><!/></div></div><div class=landing-pricing-glass aria-hidden=true><canvas class=landing-pricing-glass-canvas></canvas><div class=landing-pricing-glass-handle>`),ta=j(`<li><!$><!/><!$><!/>`);function na(){let e,t,n,r,i,s,l,d,f=u(()=>e),p=()=>f()?`true`:`false`,_=X(),v=h(),y=()=>_().pricing;a(f,a=>{if(a&&e&&t&&n&&r&&i&&s&&l)return $i({section:e,copy:[t,n],amount:r,actions:i,layer:s,canvas:l,handle:d},()=>y().eggs)});var b=O(ea),S=b.firstChild,w=S.firstChild,T=w.nextSibling,E=T.firstChild,D=T.nextSibling,A=D.nextSibling,j=A.firstChild,[M,N]=P(j.nextSibling),F=M.nextSibling,[L,R]=P(F.nextSibling),z=S.nextSibling,V=z.firstChild,H=V.nextSibling,U=e;typeof U==`function`||Array.isArray(U)?B(()=>U,b):e=b;var W=t;typeof W==`function`||Array.isArray(W)?B(()=>W,w):t=w,k(w,C(()=>y().title));var G=r;typeof G==`function`||Array.isArray(G)?B(()=>G,E):r=E;var ee=n;typeof ee==`function`||Array.isArray(ee)?B(()=>ee,D):n=D,k(D,c(o,{get each(){return y().facts},children:e=>(()=>{var t=O(ta),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling);return k(t,c(m,{name:`check`,class:`landing-pricing-fact-icon`}),r,i),k(t,e,o,s),t})()}));var te=i;typeof te==`function`||Array.isArray(te)?B(()=>te,A):i=A,k(A,c(g,{to:`/download`,variant:`primary`,size:`md`,icon:`download`,get children(){return y().download}}),M,N),k(A,c(g,{get to(){return v(`/pricing`)},variant:`secondary`,size:`md`,icon:`arrow-right`,get children(){return y().license}}),L,R);var ne=s;typeof ne==`function`||Array.isArray(ne)?B(()=>ne,z):s=z;var K=l;typeof K==`function`||Array.isArray(K)?B(()=>K,V):l=V;var q=d;return typeof q==`function`||Array.isArray(q)?B(()=>q,H):d=H,I(()=>({e:p(),t:p(),a:p(),o:p(),i:p()}),({e,t,a:n,o:r,i},a)=>{e!==a?.e&&x(w,`data-revealed`,e),t!==a?.t&&x(E,`data-revealed`,t),n!==a?.a&&x(D,`data-revealed`,n),r!==a?.o&&x(A,`data-revealed`,r),i!==a?.i&&x(z,`data-revealed`,i)}),b}var ra=j(`<section id=teams class="landing-section landing-teams"aria-labelledby=teams-title><div class="landing-section-inner landing-teams-layout"><header class="landing-section-heading landing-teams-aside"><h2 id=teams-title class=landing-teams-title></h2><p class=landing-teams-statement></p><p class=landing-teams-description></p><div class=landing-teams-actions><!$><!/><!$><!/></div><ol class=landing-teams-progress aria-hidden=true></ol></header><ol class=landing-teams-stack>`),ia=j(`<li class=landing-teams-progress-item><span class=landing-teams-progress-number></span><!$><!/>`),aa=j(`<li class=landing-teams-card><span class=landing-teams-card-top><span class=landing-download-status></span><span class=landing-teams-card-number aria-hidden=true><!$><!/> / <!$><!/></span></span><!$><!/><div class=landing-teams-card-copy><h3 class=landing-teams-card-title></h3><p class=landing-teams-card-description>`),oa={servers:`cloud`,environments:`users`,integrations:`puzzle`,support:`heart`},sa=e=>String(e).padStart(2,`0`);function ca(){let[t,n]=i(0),r=X(),a=h(),s=()=>r().teams,l;e(()=>{let e=0,t=()=>{if(e=0,!l)return;let t=Array.from(l.querySelectorAll(`:scope > li`)),r=getComputedStyle(l),i=Number.parseFloat(r.getPropertyValue(`--landing-teams-step`)),a=Number.parseFloat(r.rowGap),o=0;t.forEach((e,n)=>{let r=t[n+1],s=e.getBoundingClientRect(),c=r?r.getBoundingClientRect().top-s.top:0,l=r?Math.min(1,Math.max(0,1-(c-i)/(s.height+a-i))):0;e.style.setProperty(`--landing-teams-covered`,l.toFixed(3)),l>.5&&(o=n+1)}),n(o)},r=()=>{e||=requestAnimationFrame(t)};return window.addEventListener(`scroll`,r,{passive:!0}),window.addEventListener(`resize`,r),t(),()=>{window.removeEventListener(`scroll`,r),window.removeEventListener(`resize`,r),cancelAnimationFrame(e)}});var u=O(ra),d=u.firstChild.firstChild,f=d.firstChild,p=f.nextSibling,_=p.nextSibling,v=_.nextSibling,b=v.firstChild,[S,T]=P(b.nextSibling),E=S.nextSibling,[D,A]=P(E.nextSibling),j=v.nextSibling,M=d.nextSibling;k(f,C(()=>s().title)),k(p,C(()=>s().statement)),k(_,C(()=>s().description)),k(v,c(g,{get to(){return a(`/contact`)},variant:`primary`,size:`lg`,icon:`contact`,get children(){return s().contact}}),S,T),k(v,c(g,{get to(){return a(y)},variant:`secondary`,size:`lg`,icon:`arrow-right`,get children(){return s().learn}}),D,A),k(j,c(o,{each:Te,children:(e,n)=>(()=>{var r=O(ia),i=r.firstChild,a=i.nextSibling,[o,c]=P(a.nextSibling);return x(r,`data-offer`,e),k(i,C(()=>sa(n()+1))),k(r,C(()=>s().offers[e].label),o,c),I(()=>t()===n()?``:void 0,e=>{x(r,`data-active`,e)}),r})()}));var N=l;return typeof N==`function`||Array.isArray(N)?B(()=>N,M):l=M,k(M,c(o,{each:Te,children:(e,t)=>(()=>{var n=O(aa),r=n.firstChild,i=r.firstChild,a=i.nextSibling,o=a.firstChild,[l,u]=P(o.nextSibling),d=l.nextSibling.nextSibling,[f,p]=P(d.nextSibling),h=r.nextSibling,[g,_]=P(h.nextSibling),v=g.nextSibling.firstChild,y=v.nextSibling;return x(n,`data-offer`,e),k(i,C(()=>s().offers[e].label)),k(a,C(()=>sa(t()+1)),l,u),k(a,C(()=>sa(Te.length)),f,p),k(n,c(m,{get name(){return oa[e]},class:`landing-teams-card-icon`}),g,_),k(v,C(()=>s().offers[e].title)),k(y,C(()=>s().offers[e].description)),I(()=>t(),e=>{w(n,`--landing-teams-card`,e)}),n})()})),u}var la=j(`<span class=landing-provider><!$><!/><!$><!/>`),ua=j(`<span class=landing-provider-item><!$><!/><!$><!/>`),da=j(`<div class=landing-page><!$><!/><main><section class=landing-hero aria-labelledby=landing-title><!$><!/><div class=landing-hero-copy><p class="landing-availability landing-hero-line"style=--landing-hero-line:0><span class=landing-availability-new></span><span class=landing-availability-copy></span><span class=landing-availability-platform><!$><!/>macOS</span><span class=landing-availability-separator aria-hidden=true>·</span><span class=landing-availability-platform><!$><!/>Windows</span><span class=landing-availability-separator aria-hidden=true>·</span><span class=landing-availability-platform><!$><!/>Linux</span><span class=landing-availability-divider aria-hidden=true></span><span class=landing-availability-platform><!$><!/>iOS</span><span class=landing-availability-separator aria-hidden=true>·</span><span class=landing-availability-platform><!$><!/>Android</span></p><h1 id=landing-title class="landing-title landing-hero-line"style=--landing-hero-line:1><!$><!/><span class=landing-title-brand dir=ltr><!$><!/>Delio</span><!$><!/></h1><p class="landing-description landing-hero-line"style=--landing-hero-line:2></p><div class="landing-actions landing-hero-line"style=--landing-hero-line:3><!$><!/><!$><!/></div></div><!$><!/></section><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/><!$><!/></main><!$><!/><!$><!/>`),fa=j(`<span>`),pa=.78,ma=24;function ha(e){if(!e)return pa;let t=.5+(e.offsetWidth/2-ma)/window.innerWidth;return Math.min(pa,t)}function ga(){let e=()=>{},t=new Promise(t=>{e=t});return{open:e,opened:t}}function _a(e){return c(de,{get text(){return e.text},get children(){return c(ba,{})}})}function va(e){let t=()=>typeof e.part==`string`?void 0:e.part,n=()=>typeof e.part==`string`?e.part:void 0;return c(s,{get when(){return t()},get fallback(){return n()},children:e=>c(ya,{get part(){return e()}})})}function ya(e){let t=()=>(()=>{var t=O(la),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling,[o,s]=P(a.nextSibling);return k(t,c(q,{get provider(){return e.part.provider},class:`landing-provider-logo`}),r,i),k(t,C(()=>e.part.name),o,s),t})();return T(()=>T(()=>!!e.part.suffix)()?(()=>{var n=O(ua),r=n.firstChild,[i,a]=P(r.nextSibling),o=i.nextSibling,[s,c]=P(o.nextSibling);return k(n,C(()=>t()),i,a),k(n,C(()=>e.part.suffix),s,c),n})():t())}function ba(){let t=X(),n=h(),r=()=>t().hero,i=ga(),a=ga(),l,u,f;e(()=>H.start(document,window.location.hostname));var p=O(da),m=p.firstChild,[_,y]=P(m.nextSibling),b=_.nextSibling,x=b.firstChild,S=x.firstChild,[w,T]=P(S.nextSibling),E=w.nextSibling,D=E.firstChild,A=D.firstChild,j=A.nextSibling,M=j.nextSibling,N=M.firstChild,[F,I]=P(N.nextSibling),L=M.nextSibling.nextSibling,R=L.firstChild,[z,U]=P(R.nextSibling),G=L.nextSibling.nextSibling,ee=G.firstChild,[te,ne]=P(ee.nextSibling),q=G.nextSibling.nextSibling,J=q.firstChild,[re,ie]=P(J.nextSibling),ae=q.nextSibling.nextSibling,oe=ae.firstChild,[se,ce]=P(oe.nextSibling),le=D.nextSibling,Y=le.firstChild,[ue,de]=P(Y.nextSibling),Z=ue.nextSibling,pe=Z.firstChild,[me,he]=P(pe.nextSibling),ge=Z.nextSibling,[_e,Q]=P(ge.nextSibling),ve=le.nextSibling,ye=ve.nextSibling,be=ye.firstChild,[xe,Se]=P(be.nextSibling),Ce=xe.nextSibling,[we,Te]=P(Ce.nextSibling),Ee=E.nextSibling,[De,Oe]=P(Ee.nextSibling),ke=x.nextSibling,[Ae,je]=P(ke.nextSibling),Me=Ae.nextSibling,[Ne,Pe]=P(Me.nextSibling),Fe=Ne.nextSibling,[Ie,Le]=P(Fe.nextSibling),Re=Ie.nextSibling,[ze,Be]=P(Re.nextSibling),He=ze.nextSibling,[Ue,We]=P(He.nextSibling),Ge=Ue.nextSibling,[Ke,qe]=P(Ge.nextSibling),Je=Ke.nextSibling,[Ye,Xe]=P(Je.nextSibling),Ze=b.nextSibling,[Qe,$e]=P(Ze.nextSibling),et=Qe.nextSibling,[tt,nt]=P(et.nextSibling);k(p,c(v,{page:`landing`,downloadRef:e=>{f=e}}),_,y),k(x,c(Dr,{surface:()=>u,source:()=>f,avoid:()=>l?[...l.children]:[],get beamPosition(){return ha(u)},color:`#a46cf5`,get start(){return i.opened},get onImpact(){return a.open}}),w,T);var rt=l;return typeof rt==`function`||Array.isArray(rt)?B(()=>rt,E):l=E,k(A,C(()=>r().new)),k(j,C(()=>r().availableOn)),k(M,c(K,{platform:`macos`}),F,I),k(L,c(K,{platform:`windows`}),z,U),k(G,c(K,{platform:`linux`,solid:!0}),te,ne),k(q,c(K,{platform:`ios`}),re,ie),k(ae,c(K,{platform:`android`}),se,ce),k(le,c(s,{get when(){return r().title.before},children:e=>[(()=>{var t=O(fa);return k(t,C(()=>e())),t})(),` `]}),ue,de),k(Z,c(V,{variant:`production`,animation:`blink`,interactive:!0,class:`landing-hero-logo`}),me,he),k(le,c(s,{get when(){return r().title.after},children:e=>[` `,(()=>{var t=O(fa);return k(t,C(()=>e())),t})()]}),_e,Q),k(ve,c(o,{get each(){return r().description},children:e=>c(va,{part:e})})),k(ye,c(fe,{}),xe,Se),k(ye,c(g,{get to(){return n(`/contact`)},variant:`secondary`,size:`lg`,icon:`contact`,class:`landing-button-glass`,get children(){return r().contact}}),we,Te),k(x,c(Rn,{ref:e=>u=e,get onReady(){return i.open},get revealAfter(){return a.opened}}),De,Oe),k(b,c(ut,{}),Ae,je),k(b,c(wn,{}),Ne,Pe),k(b,c(na,{}),Ie,Le),k(b,c(ca,{}),ze,Be),k(b,c(At,{}),Ue,We),k(b,c(Ct,{}),Ke,qe),k(b,c(W,{}),Ye,Xe),k(p,c(d,{}),Qe,$e),k(p,c(Ve,{}),tt,nt),p}var xa=j(`<span class=referral-pair-initial>`),Sa=j(`<span class=referral-pair aria-hidden=true><!$><!/><span class=referral-pair-logo>`),Ca=j(`<strong>`),wa=j(`<span class=referral-offer-big>`),Ta=j(`<span class=referral-offer-number>`),Ea=j(`<span class=referral-offer-off>`),Da=j(`<svg class=referral-sparkle viewBox="0 0 24 24"aria-hidden=true><path d="M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z">`),Oa=j(`<button type=button class=referral-card-copy><!$><!/><span aria-live=polite>`),ka=j(`<div class=referral-card-stage><!$><!/><div class=referral-card data-tilting=false><div class=referral-card-foil aria-hidden=true></div><div class=referral-card-lines aria-hidden=true></div><div class=referral-card-glare aria-hidden=true></div><div class=referral-card-top><span class=referral-card-brand><!$><!/>Delio</span><!$><!/></div><p class=referral-card-value><span class=referral-card-number></span><span class=referral-card-off></span></p><div class=referral-card-bottom><div class=referral-card-code><span></span><code></code></div><!$><!/>`),Aa=j(`<span class=referral-card-from>`),ja=j(`<span class=referral-card-from data-inviter=true><span class=referral-pair aria-hidden=true></span><!$><!/>`),Ma=j(`<ul class=referral-facts><li><!$><!/><!$><!/></li><li><!$><!/><!$><!/>`),Na=j(`<p class=referral-price-value><s></s><strong></strong><span>`),Pa=j(`<fieldset class=referral-interval><legend class=landing-visually-hidden></legend><!$><!/>`),Fa=j(`<button type=button class=referral-interval-option><!$><!/><!$><!/>`),Ia=j(`<span class=referral-interval-chip>`),La=j(`<div class="landing-page referral-page"><!$><!/><main><section class=referral-hero aria-labelledby=referral-title><div class=landing-hero-grid aria-hidden=true></div><div class=referral-aura aria-hidden=true></div><div class=referral-hero-copy><p class=referral-from><!$><!/><span></span></p><h1 id=referral-title class=referral-offer-title><!$><!/><span class=referral-offer-sub></span></h1><p class=referral-lead></p><div class=referral-actions><!$><!/><!$><!/></div></div><div class=referral-hero-card><!$><!/><!$><!/></div></section><section class=referral-prices aria-labelledby=referral-prices-title><div class=referral-prices-head><div><h2 id=referral-prices-title></h2><p></p></div><!$><!/></div><div class=referral-groups></div><p class=referral-prices-note></p><div class=referral-prices-cta></div></section></main><!$><!/><!$><!/>`),Ra=j(`<article class=referral-group><header class=referral-group-head><span class=referral-group-icon></span><div><h3></h3><p></p></div></header><ul class=referral-price-list>`),za=j(`<li class=referral-price-row><div><p class=referral-price-name></p><p class=referral-price-detail></p></div><!$><!/>`),Ba=[`month`,`year`],Va=[{x:`-4%`,y:`8%`,size:`22px`,delay:`0s`},{x:`96%`,y:`-6%`,size:`16px`,delay:`1.1s`},{x:`102%`,y:`58%`,size:`26px`,delay:`2.3s`},{x:`-3%`,y:`97%`,size:`14px`,delay:`0.6s`},{x:`54%`,y:`-10%`,size:`12px`,delay:`1.7s`}],Ha=1600,Ua=[`--referral-card-mx`,`--referral-card-my`,`--referral-card-rx`,`--referral-card-ry`];function Wa(e,t){let n=Ue(e,t);return{money:e=>Ge(n,e,`eur`),percent:e=>n.percent(e/100)}}function Ga(e){return Math.round(e*10/100)}function Ka(e){return(Array.from(e)[0]??``).toLocaleUpperCase()}function qa(e,t){return f(e,t).join(``)}function Ja(e,t,n){let r=(e,t)=>He({tier:e,interval:t,bundle:!1},`eur`);return[{id:`server`,icon:`cloud`,title:e.server.title,body:e.server.body,rows:t.plans.filter(e=>!e.soldOut).map(t=>({id:t.id,name:e.server.plans[t.id].name,detail:()=>`${e.server.plans[t.id].members} · ${qa(e.server.storage,{size:`${t.diskGb}`})}`,price:e=>t.prices.eur[e]}))},{id:`license`,icon:`key`,title:e.license.title,body:e.license.body,rows:[{id:`license-starter`,name:e.license.starter,detail:()=>e.license.starterDetail,price:e=>r(`starter`,e).base},{id:`license-team`,name:e.license.team,detail:t=>qa(e.license.teamDetail,{price:n.money(r(`team`,t).extraUser)}),price:e=>r(`team`,e).base}]}]}function Ya(e){var t=O(xa);return k(t,C(()=>Ka(e.name))),t}function Xa(e){var t=O(Sa),n=t.firstChild,[r,i]=P(n.nextSibling),a=r.nextSibling;return k(t,c(s,{get when(){return e.name},children:e=>c(Ya,{get name(){return e()}})}),r,i),k(a,c(V,{variant:`production`,animation:`blink`})),I(()=>`${e.name===null}`,e=>{x(a,`data-alone`,e)}),t}function Za(e){return c(s,{get when(){return e.name},get fallback(){return e.text.invited},children:t=>c(o,{get each(){return f(e.text.invitedBy,{name:{name:t()}})},children:e=>typeof e!=`string`&&e?(()=>{var t=O(Ca);return k(t,C(()=>(typeof e==`string`?void 0:e).name)),t})():`${e}`})})}function Qa(e){let t=()=>f(e.text.offer,{percent:{percent:e.format.percent(10)}});var n=O(wa);return k(n,c(o,{get each(){return t()},children:e=>typeof e!=`string`&&e?(()=>{var t=O(Ta);return k(t,C(()=>(typeof e==`string`?void 0:e).percent)),t})():(()=>{var t=O(Ea);return k(t,C(()=>`${e}`.trim())),t})()})),n}function $a(){return c(o,{each:Va,children:e=>(()=>{var t=O(Da);return I(()=>({e:e.x,t:e.y,a:e.size,o:e.delay}),({e,t:n,a:r,o:i},a)=>{e!==a?.e&&w(t,`--referral-sparkle-x`,e),n!==a?.t&&w(t,`--referral-sparkle-y`,n),r!==a?.a&&w(t,`--referral-sparkle-size`,r),i!==a?.o&&w(t,`--referral-sparkle-delay`,i)}),t})()})}function eo(e){let[n,r]=i(!1),a;t(()=>clearTimeout(a));let o=async()=>{try{await navigator.clipboard.writeText(e.code)}catch{return}r(!0),clearTimeout(a),a=setTimeout(()=>r(!1),Ha)};var l=O(Oa),u=l.firstChild,[d,f]=P(u.nextSibling),p=d.nextSibling;return l._$$click=o,k(l,C((()=>{var e=T(()=>!!n());return()=>e()?c(m,{name:`check`}):c(m,{name:`copy`})})()),d,f),k(p,c(s,{get when(){return n()},get fallback(){return e.text.copy},get children(){return e.text.copied}})),I(()=>`${n()}`,e=>{x(l,`data-copied`,e)}),z(),l}function to(e){let t,n=e=>{if(!t||e.pointerType!==`mouse`)return;let n=t.getBoundingClientRect(),r=Math.min(1,Math.max(0,(e.clientX-n.left)/n.width)),i=Math.min(1,Math.max(0,(e.clientY-n.top)/n.height));t.dataset.tilting=`true`,t.style.setProperty(`--referral-card-mx`,`${r*100}%`),t.style.setProperty(`--referral-card-my`,`${i*100}%`),t.style.setProperty(`--referral-card-rx`,`${(.5-i)*14}deg`),t.style.setProperty(`--referral-card-ry`,`${(r-.5)*18}deg`)},r=()=>{if(t){t.dataset.tilting=`false`;for(let e of Ua)t.style.removeProperty(e)}};var i=O(ka),a=i.firstChild,[o,l]=P(a.nextSibling),u=o.nextSibling,d=u.firstChild.nextSibling.nextSibling.nextSibling,f=d.firstChild,p=f.firstChild,[m,h]=P(p.nextSibling),g=f.nextSibling,[_,v]=P(g.nextSibling),y=d.nextSibling,b=y.firstChild,x=b.nextSibling,S=y.nextSibling,w=S.firstChild,T=w.firstChild,E=T.nextSibling,D=w.nextSibling,[A,j]=P(D.nextSibling);i.addEventListener(`pointerleave`,r),i._$$pointermove=n,k(i,c($a,{}),o,l);var M=t;return typeof M==`function`||Array.isArray(M)?B(()=>M,u):t=u,k(f,c(V,{variant:`production`,animation:`blink`}),m,h),k(d,c(s,{get when(){return e.invite.inviterName},get fallback(){var t=O(Aa);return k(t,C(()=>e.text.card.invite)),t},children:t=>(()=>{var n=O(ja),r=n.firstChild,i=r.nextSibling,[a,o]=P(i.nextSibling);return k(r,c(Ya,{get name(){return t()}})),k(n,C(()=>qa(e.text.card.from,{name:t()})),a,o),n})()}),_,v),k(b,C(()=>e.format.percent(10))),k(x,C(()=>e.text.card.offer)),k(T,C(()=>e.text.card.code)),k(E,C(()=>e.invite.code)),k(S,c(eo,{get code(){return e.invite.code},get text(){return e.text.card}}),A,j),z(),i}function no(e){var t=O(Ma),n=t.firstChild,r=n.firstChild,[i,a]=P(r.nextSibling),o=i.nextSibling,[s,l]=P(o.nextSibling),u=n.nextSibling,d=u.firstChild,[f,p]=P(d.nextSibling),h=f.nextSibling,[g,_]=P(h.nextSibling);return k(n,c(m,{name:`check`}),i,a),k(n,C(()=>e.text.keep),s,l),k(u,c(m,{name:`check`}),f,p),k(u,C(()=>e.text.desktop),g,_),t}function ro(e){let t=()=>Ga(e.full),n=()=>e.interval===`month`?e.text.firstMonth:e.text.firstYear;var r=O(Na),i=r.firstChild,a=i.nextSibling,o=a.nextSibling;return k(i,C(()=>e.format.money(e.full))),k(a,C(()=>e.format.money(e.full-t()))),k(o,C(()=>qa(n(),{amount:e.format.money(t())}))),r}function io(e){let t=t=>t===`month`?e.text.monthly:e.text.yearly;var n=O(Pa),r=n.firstChild,i=r.nextSibling,[a,s]=P(i.nextSibling);return k(r,C(()=>e.text.billing)),k(n,c(o,{each:Ba,children:n=>(()=>{var r=O(Fa),i=r.firstChild,[a,o]=P(i.nextSibling),s=a.nextSibling,[c,l]=P(s.nextSibling);return r._$$click=()=>e.onChange(n),k(r,C(()=>t(n)),a,o),k(r,C((()=>{var t=T(()=>n===`year`&&e.yearlyPercent>0);return()=>t()?(()=>{var t=O(Ia);return k(t,C(()=>e.format.percent(-e.yearlyPercent))),t})():void 0})()),c,l),I(()=>`${e.value===n}`,e=>{x(r,`aria-pressed`,e)}),z(),r})()}),a,s),n}function ao(t){let[n,r]=i(`month`),a=h(),l=()=>Wa(t.locale,t.lang),u=()=>Ja(t.text,t.offer,l()),f=()=>Math.min(We(t.offer.plans,`eur`),20),p=()=>l().percent(10);e(()=>H.start(document,window.location.hostname));var _=O(La),y=_.firstChild,[b,S]=P(y.nextSibling),w=b.nextSibling,T=w.firstChild,E=T.firstChild.nextSibling.nextSibling,D=E.firstChild,A=D.firstChild,[j,M]=P(A.nextSibling),N=j.nextSibling,F=D.nextSibling,L=F.firstChild,[R,z]=P(L.nextSibling),B=R.nextSibling,V=F.nextSibling,U=V.nextSibling,W=U.firstChild,[G,ee]=P(W.nextSibling),te=G.nextSibling,[ne,K]=P(te.nextSibling),q=E.nextSibling,J=q.firstChild,[re,ie]=P(J.nextSibling),ae=re.nextSibling,[oe,se]=P(ae.nextSibling),ce=T.nextSibling.firstChild,le=ce.firstChild,Y=le.firstChild,ue=Y.nextSibling,de=le.nextSibling,[X,fe]=P(de.nextSibling),Z=ce.nextSibling,pe=Z.nextSibling,me=pe.nextSibling,he=w.nextSibling,[ge,_e]=P(he.nextSibling),Q=ge.nextSibling,[ve,ye]=P(Q.nextSibling);return k(_,c(v,{page:`landing`}),b,S),k(D,c(Xa,{get name(){return t.invite.inviterName}}),j,M),k(N,c(Za,{get text(){return t.text},get name(){return t.invite.inviterName}})),k(F,c(Qa,{get text(){return t.text},get format(){return l()}}),R,z),k(B,C(()=>t.text.offerDetail)),k(V,C(()=>t.text.lead)),k(U,c(g,{get to(){return a(`/download`)},variant:`primary`,size:`lg`,icon:`download`,get children(){return t.text.download}}),G,ee),k(U,c(g,{to:`/app`,reloadDocument:!0,variant:`secondary`,size:`lg`,icon:`arrow-right`,class:`landing-button-glass`,get children(){return t.text.browser}}),ne,K),k(q,c(to,{get text(){return t.text},get invite(){return t.invite},get format(){return l()}}),re,ie),k(q,c(no,{get text(){return t.text}}),oe,se),k(Y,C(()=>qa(t.text.prices.title,{percent:p()}))),k(ue,C(()=>t.text.prices.description)),k(ce,c(io,{get text(){return t.text.prices},get format(){return l()},get yearlyPercent(){return f()},get value(){return n()},onChange:r}),X,fe),k(Z,c(o,{get each(){return u()},children:e=>(()=>{var r=O(Ra),i=r.firstChild,a=i.firstChild,u=a.nextSibling.firstChild,d=u.nextSibling,f=i.nextSibling;return k(a,c(m,{get name(){return e.icon}})),k(u,C(()=>e.title)),k(d,C(()=>e.body)),k(f,c(o,{get each(){return e.rows},children:e=>(()=>{var r=O(za),i=r.firstChild,a=i.firstChild,o=a.nextSibling,u=i.nextSibling,[d,f]=P(u.nextSibling);return k(a,C(()=>e.name)),k(o,C(()=>e.detail(n()))),k(r,c(s,{get when(){return n()},keyed:!0,children:n=>c(ro,{get text(){return t.text.prices},get format(){return l()},get full(){return e.price(n)},interval:n})}),d,f),r})()})),I(()=>({e:`referral-group-${e.id}`,t:`referral-group-${e.id}`}),({e,t},n)=>{e!==n?.e&&x(r,`aria-labelledby`,e),t!==n?.t&&x(u,`id`,t)}),r})()})),k(pe,C(()=>t.text.prices.note)),k(me,c(g,{get to(){return a(`/pricing`)},variant:`secondary`,size:`md`,icon:`arrow-right`,class:`landing-button-glass`,get children(){return t.text.prices.all}})),k(_,c(d,{}),ge,_e),k(_,c(Ve,{}),ve,ye),I(()=>t.lang,e=>{x(_,`lang`,e)}),_}M([`click`,`pointermove`]);var oo=[`/_home/`,`/_home/ar`,`/_home/de`,`/_home/es`,`/_home/fr`,`/_home/he`,`/_home/id`,`/_home/it`,`/_home/ja`,`/_home/ko`,`/_home/nl`,`/_home/pl`,`/_home/pt`,`/_home/ru`,`/_home/th`,`/_home/tr`,`/_home/zh`];function so(){let e=oo.map(e=>b({from:e,shouldThrow:!1,select:e=>e.loaderData})),t=()=>e.map(e=>e()).find(e=>e!==void 0),n=Ke.useLoaderData();return[c(s,{get when(){return t()},children:e=>c(s,{get when(){return n()},keyed:!0,get fallback(){return c(_a,{get text(){return e().text}})},children:t=>c(ao,{get text(){return e().text.referral},get invite(){return t.invite},get offer(){return t.offer},get lang(){return e().lang},get locale(){return e().locale}})})}),c(_,{})]}export{so as component};