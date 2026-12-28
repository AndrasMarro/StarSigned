import{c,i,n,o,r}from"./zodiac.Cb55Ih9r.js";import{a,i as e,r as s,t}from"./content.D1h0UDTz.js";import{t as l}from"./lore.DY6C0GJa.js";var u=(c,i)=>i[Math.floor(c()*i.length)],d=c=>`<span class="stars" aria-hidden="true">`+`●`.repeat(c)+`<i>`+`●`.repeat(5-c)+`</i></span>`,f=(c,i,n={day:`numeric`,month:`long`})=>i.toLocaleDateString(a[c].locale,n);function p(i,n,l){let p=a[i],m=function(i,n,a){let l=o(`${a}:${n}`),d=t[i];return{text:[(o=>o.replace(`{p}`,e[i][r(n).planet]).replace(`{m}`,s[i][c(new Date(a+`T12:00:00`)).moonSign.id].name))(u(l,d.open)),u(l,d.middle),u(l,d.advice)].join(` `),love:1+Math.floor(l()*5),career:1+Math.floor(l()*5),wellbeing:1+Math.floor(l()*5),number:1+Math.floor(l()*99),color:u(l,d.colors),mood:u(l,d.moods)}}(i,n,l);return`<p class="muted">${f(i,new Date(l+`T12:00:00`),{weekday:`long`,day:`numeric`,month:`long`,year:`numeric`})}</p>
<p class="reading-text">${m.text}</p>
<dl class="ratings">
  <div><dt>${p.love}</dt><dd>${d(m.love)}</dd></div>
  <div><dt>${p.career}</dt><dd>${d(m.career)}</dd></div>
  <div><dt>${p.wellbeing}</dt><dd>${d(m.wellbeing)}</dd></div>
  <div><dt>${p.mood}</dt><dd>${m.mood}</dd></div>
  <div><dt>${p.luckyNumber}</dt><dd>${m.number}</dd></div>
  <div><dt>${p.luckyColor}</dt><dd>${m.color}</dd></div>
</dl>`}function m(n,o){let r=a[n],e=c(o),t=c=>s[n][c.id].name,l=Math.cos(2*Math.PI*e.phase),u=e.phase<.5;return`<svg class="moon" viewBox="-50 -50 100 100" aria-hidden="true">
  <circle r="48" class="moon-dark"/>
  <path class="moon-lit" d="M0,-48 A48,48 0 0 ${+!!u} 0,48 A${Math.abs(48*l)},48 0 0 ${l>0===u?0:1} 0,-48Z"/>
</svg>
<dl class="sky-facts">
  <div><dt>${r.moonPhase}</dt><dd>${r.phases[e.phaseIndex]} <span class="muted">· ${Math.round(e.illumination*100)}% ${r.illuminated}</span></dd></div>
  <div><dt>${r.moonIn}</dt><dd>${i(e.moonSign)} ${t(e.moonSign)}</dd></div>
  <div><dt>${r.sunIn}</dt><dd>${i(e.sunSign)} ${t(e.sunSign)}</dd></div>
  <div><dt>${r.nextFull}</dt><dd>${f(n,e.nextFull)}</dd></div>
  <div><dt>${r.nextNew}</dt><dd>${f(n,e.nextNew)}</dd></div>
</dl>`}function h(c,o){let t=n(o);if(!t)return``;let u=a[c],d=i=>s[c][i.id].name,p=f(c,new Date(o+`T12:00:00`),{day:`numeric`,month:`long`,year:`numeric`});return`<h2>${u.yourChart}</h2><p class="muted">${p}</p>
<dl class="ratings">
  <div><dt>${u.decan(t.decan)}</dt><dd>${u.coRuled(d(t.coRuler))}</dd></div>
  <div><dt>${u.lifePath}</dt><dd>${t.lifePath}</dd></div>
  <div><dt>${u.bornOn}</dt><dd>${e[c].days[t.weekday]}</dd></div>
  <div><dt>${l[c].sidereal}</dt><dd>${i(t.sidereal)} ${d(t.sidereal)}</dd></div>
  <div><dt>${l[c].constellation}</dt><dd>${t.constellation===`ophiuchus`?`⛎︎ `+l[c].ophiuchus:i(r(t.constellation))+` `+d(r(t.constellation))}</dd></div>
  ${t.days>0?`<div><dt>&nbsp;</dt><dd>${u.daysOld(t.days)}</dd></div>`:``}
</dl>
${t.cusp?`<p class="cusp">${u.cusp(...t.cusp.map(d))}</p>`:``}
<p class="more"><a class="ghost" href="../chart/?d=${o}">${u.fullChart}</a></p>`}export{p as n,m as r,h as t};