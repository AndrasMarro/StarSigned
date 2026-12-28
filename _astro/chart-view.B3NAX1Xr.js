import{c as e,d as t,f as n,i,l,m,n as o,t as u}from"./astro.CVaFH2x4.js";import{a,f,o as ee,r as te,s,u as ne}from"./almanac.nY9GmJIf.js";import{n as d}from"./ui.H8mhcV-E.js";import{t as re}from"./numerology.B7vN7pba.js";import{a as ie,i as ae,n as p,r}from"./content.D1h0UDTz.js";import{a as oe,c,i as se,n as h,o as ce,r as g,s as _,t as le}from"./cosmos.DAFacGpK.js";import{i as v,r as ue,t as de}from"./zodiac.Cb55Ih9r.js";import{t as et}from"./lore.DY6C0GJa.js";var y=e=>(e%360+360)%360;function tt(e){let t=+new Intl.DateTimeFormat(`en-u-ca-chinese`,{year:`numeric`,timeZone:`UTC`}).formatToParts(new Date(e+`T12:00:00Z`)).find(e=>e.type===`relatedYear`).value;return{year:t,animal:(t-4)%12,element:Math.floor((t-4)%10/2),yang:t%2==0}}var b=e=>23.857+1.3969*(e-Date.UTC(2e3,0,1,12))/315576e7,nt=(e,t)=>Math.floor(y(e-b(t))/(360/27)),rt=(e,t)=>Math.floor(y(e-t)/45),x=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),S=e=>e+`︎`,it={Ari:`aries`,Tau:`taurus`,Gem:`gemini`,Cnc:`cancer`,Leo:`leo`,Vir:`virgo`,Lib:`libra`,Sco:`scorpio`,Sgr:`sagittarius`,Cap:`capricorn`,Aqr:`aquarius`,Psc:`pisces`},C=e=>{let t=Math.floor(e*60+1e-6);return`${Math.floor(t/60)}°${String(t%60).padStart(2,`0`)}′`};function w(e,t,n=i(t),l=new Date){let o=g[e],u=_[e],a=m(n,l).slice(0,6);return a.length?`<ul class="plain cols">${a.map(t=>`<li><strong>${u[t.now][0]} · ${h[e][t.type][0]} · ${u[t.natal][0]}</strong><span class="muted">${p[e].planet[t.now].split(`. `)[0].replace(/\.$/,``)}. ${h[e][t.type][1]}.</span></li>`).join(``)}</ul>`:`<p class="muted">${o.noTransits}</p>`}function T(t,n,i){let l=d[t],m=s[t],o=e(n,i);return`<h3>${l.worldNear(x(n.name.split(`,`)[0]))}</h3>${o.length?`<ul class="plain">${o.map(e=>`<li><strong>${_[t][e.id][0]} ${e.angle.toUpperCase()}</strong> <span class="muted small inline">${Math.round(e.km/10)*10} ${l.km}</span><span class="muted">${m.planets[e.id]}</span></li>`).join(``)}</ul>`:`<p class="muted">${l.worldNone}</p>`}`}function E(e,m,p,y=!1){let{name:b,iso:E,time:D,place:O}=p,k=g[e],A=d[e],j=_[e],M=ae[e],N=se[e],P=new Date,F=i(p),I=re(E,b,P.getFullYear()),L=t=>`${m}${e}/${t}`,R=t=>r[e][t.id].name,z=e=>e.alt?`${R(e.sign)} ${k.or} ${R(e.alt)}`:R(e.sign),B=t=>t.toLocaleDateString(ie[e].locale,{day:`numeric`,month:`long`,year:`numeric`}),V=B(new Date(E+`T12:00:00`)),H=D&&`${String(D.hour).padStart(2,`0`)}:${String(D.minute).padStart(2,`0`)}`,U=e=>F.points.find(t=>t.id===e),at=F.exact&&`${F.offset<0?`−`:`+`}${Math.floor(Math.abs(F.offset)/60)}:${String(Math.round(Math.abs(F.offset)%60)).padStart(2,`0`)}`,W=!D&&!O?k.needTime:D?k.needPlace:k.needClock,G=`<button type="button" class="ghost" data-edit>${A.addDetails}</button>`,K=(e,t)=>`<p class="more"><a href="${L(e)}">${t}</a></p>`,ot=[`sun`,`moon`,`asc`].map(U).filter(Boolean),[q,J]=F.lineages,Y=le[e][F.archetype.join(`.`)],[st,ct,lt]=oe[e][F.tzolkin.sign],ut=it[F.sunConstellation],dt=F.balance.fire+F.balance.earth+F.balance.air+F.balance.water,en=(e,t=``)=>`<div class="bar ${t}"><dt>${M[e]}</dt><dd><span style="--w:${F.balance[e]/dt}"></span><b>${Math.round(F.balance[e]/dt*100)}%</b></dd></div>`,tn=n(t(P).filter(e=>e.id!==`node`),P).slice(0,4),nn=[`lifePath`,`expression`,`soulUrge`,`personality`,`birthday`,`maturity`,`personalYear`].filter(e=>I[e]),rn=[F.exact?0:-.5,F.exact?0:.5].map(e=>{let t=new Date(+F.date+e*864e5),n=l(`moon`,t);return{nak:nt(n,t),type:rt(n,l(`sun`,t))}}),an=(e,t)=>[...new Set(rn.map(t=>t[e]))].map(e=>t[e]),on=an(`nak`,ne[e]),sn=an(`type`,a[e]),X=tt(E),Z=f[e][X.animal],cn=ee[e][X.element],ln=te(U(`sun`).lon,P),Q={overview:`
  <div class="big-three">
    ${ot.map(t=>`<article class="deep-card ${t.sign.element}"><span class="glyph" aria-hidden="true">${v(t.sign)}</span><p class="muted">${j[t.id][0]}</p><h3>${z(t)}</h3><p>${j[t.id][1]}: ${r[e][t.sign.id].keywords.join(`, `).toLocaleLowerCase(e)}.</p>${t.id===`sun`?`<p class="small"><a href="${L(t.sign.id+`/?d=`+E)}">${k.toSign(R(t.sign))}</a></p>`:``}</article>`).join(``)}
  </div>
  ${F.exact?`<p class="muted small note">${k.zone(at)}</p>`:`<div class="hint-box"><p>${W}</p>${G}</div>`}
  <div class="chart-cols">
    <div>${function(e,t){let n=t.points.find(e=>e.id===`asc`)?.lon??0,i=(e,t)=>{let i=(180+e-n)*Math.PI/180;return[t*Math.cos(i),-t*Math.sin(i)].map(e=>e.toFixed(1))},l=(e,t,n,l=``)=>{let[m,o]=i(e,t),[u,a]=i(e,n);return`<line class="${l}" x1="${m}" y1="${o}" x2="${u}" y2="${a}"/>`},m=t.points.filter(e=>e.id!==`asc`&&e.id!==`mc`).map(e=>({...e,show:e.lon})).sort((e,t)=>e.lon-t.lon);for(let e=0;e<60;e++)m.forEach((e,t)=>{let n=m[(t+1)%m.length],i=((n.show-e.show+540)%360+360)%360-180;i<10&&(e.show-=(10-i)/2,n.show+=(10-i)/2)});let u=Object.fromEntries(t.points.map(e=>[e.id,e.lon]));return`<svg class="natal" viewBox="-250 -250 500 500" role="img" aria-label="${g[e].title}">
  <circle r="240"/><circle r="196"/><circle r="112"/>
  ${de.map((e,n)=>{let[m,o]=i(n*30+15,218);return l(n*30,196,240)+(t.exact?l(n*30,112,196,`house`):``)+`<text class="natal-sign ${e.element}" x="${m}" y="${o}">${v(e)}</text>`}).join(``)}
  ${t.aspects.filter(e=>e.type!==`conjunction`).map(e=>{let[t,n]=i(u[e.a],112),[l,m]=i(u[e.b],112);return`<line class="asp ${e.type}" x1="${t}" y1="${n}" x2="${l}" y2="${m}"/>`}).join(``)}
  ${m.map(e=>{let[t,n]=i(e.show,164),[l,m]=i(e.lon,196),[u,a]=i(e.show,180);return`<line class="tick" x1="${l}" y1="${m}" x2="${u}" y2="${a}"/><text class="natal-planet ${e.sign.element}" x="${t}" y="${n}">${S(o[e.id])}</text>`}).join(``)}
  ${t.exact?[`asc`,`mc`].map(e=>{let[t,n]=i(u[e]+7,128);return l(u[e],112,240,`axis`)+`<text class="natal-axis" x="${t}" y="${n}">${o[e]}</text>`}).join(``):``}
</svg>`}(e,F)}</div>
    <div><h3>${k.balance}</h3><dl class="bars">${[`fire`,`earth`,`air`,`water`].map(e=>en(e,e)).join(``)}</dl><dl class="bars">${[`cardinal`,`fixed`,`mutable`].map(e=>en(e)).join(``)}</dl></div>
  </div>
  <p class="more"><a class="ghost" href="${L(`match/`)}">${A.toMatch}</a></p>`,planets:`
  <div class="chart-cols top">
    <div><h3>${k.planetsTitle}</h3>
    <ul class="planets">
      ${F.points.map(e=>`<li class="${e.sign.element}"><span class="glyph" aria-hidden="true">${o[e.id].length>1?o[e.id]:S(o[e.id])}</span><span><strong>${j[e.id][0]}</strong><span class="muted small">${j[e.id][1]}</span></span><span class="where">${z(e)}<span class="muted small">${[e.alt?``:e.id===`moon`&&!F.exact?`≈ ${Math.round(e.deg)}°`:C(e.deg),e.house&&![`asc`,`mc`].includes(e.id)?k.inHouse(e.house):``,e.retro?k.retro:``].filter(Boolean).join(` · `)}</span></span></li>`).join(``)}
    </ul>${K(`planets/`,A.toPlanets)}</div>
    <div><h3>${k.aspectsTitle}</h3><ul class="plain">${F.aspects.slice(0,8).map(t=>`<li><strong>${j[t.a][0]} · ${h[e][t.type][0]} · ${j[t.b][0]}</strong><span class="muted small">${h[e][t.type][1]} (${C(t.orb)})</span></li>`).join(``)}</ul>${K(`houses/`,A.toHouses)}</div>
  </div>
  <h2>${k.solarTitle}</h2>
  <figure class="scene wide" data-orrery="${+F.date}"><canvas tabindex="0" role="img" aria-label="${k.orbitAlt}"></canvas><figcaption class="muted small">${V}</figcaption></figure>`,today:`
  <h2>${k.transitsTitle}</h2>
  ${w(e,p,F,P)}
  <div class="big-three">
    ${ln?`<article class="deep-card"><p class="muted">${A.return}</p><h3>${B(ln)}</h3><p>${A.returnText}</p></article>`:``}
    <article class="deep-card"><p class="muted">${k.weather}</p>${tn.length?tn.map(t=>`<p>${k.weatherLine(j[t.point][0],c[e][t.star][0])} <span class="muted small">(${C(t.orb)})</span></p>`).join(``):`<p>${k.noWeather}</p>`}</article>
  </div>`,numbers:`
  <div class="numbers">
    ${nn.map(t=>`<article class="deep-card"><p class="num">${I[t]}</p><h3>${typeof k[t]==`function`?k[t](P.getFullYear()):k[t]}</h3><p>${ce[e][I[t]]}</p><p class="muted small">${k.numberHints[t]}</p></article>`).join(``)}
  </div>
  ${b?I.expression?I.missing.length?`<p class="muted note">${k.missing(I.missing.join(`, `))}</p>`:``:`<p class="note hint">${k.errName}</p>`:`<div class="hint-box"><p>${k.needName}</p>${G}</div>`}
  ${K(`numbers/`,A.toNumbers)}`,galaxy:`
  <div class="chart-cols">
    <figure class="scene" data-figure="${q.id}"><canvas tabindex="0" role="img" aria-label="${k.figureAlt(N[q.id][0])}"></canvas><figcaption class="muted small">${k.depth}</figcaption></figure>
    <div>
      <p class="muted">${k.lineage}</p>
      <h2 class="hero-line">${N[q.id][0]}</h2>
      <p class="lead">${N[q.id][1]}</p>
      <p>${N[q.id][2]}</p>
      <p class="muted small">${k.lineageWhy(c[e][q.star]?.[0]??q.star,j[q.point][0],C(q.orb))}</p>
      <p>${k.second}: <strong>${N[J.id][0]}</strong>, ${N[J.id][1]}</p>
    </div>
  </div>
  <div class="big-three">
    <article class="deep-card ${F.archetype[0]}"><p class="muted">${k.archetype}</p><h3>${Y[0]}</h3><p>${Y[1]}</p><p><strong>${k.shadow}:</strong> ${Y[2]}</p><p><strong>${k.task}:</strong> ${Y[3]}</p><p class="muted small">${k.archetypeWhy(M[F.archetype[0]],M[F.archetype[1]])}</p></article>
    <article class="deep-card"><p class="muted">${k.contacts}</p>${F.contacts.length?F.contacts.slice(0,3).map(t=>`<p><strong>${k.contact(c[e][t.star][0],j[t.point][0])}</strong> <span class="muted small">(${C(t.orb)})</span><br>${c[e][t.star][1].split(/(?<=[.?!]) /).at(-1)}</p>`).join(``):`<p>${k.noContacts}</p>`}</article>
    <article class="deep-card"><p class="muted">${k.sunBefore}</p><h3>${ut?R(ue(ut)):et[e].ophiuchus}</h3></article>
  </div>
  ${K(`galaxy/`,k.toGalaxy)}`,world:F.exact?`
  <h2>${A.worldTitle}</h2>
  <p class="measure">${s[e].intro}</p>
  <div class="chart-cols top">
    <div>
      <div class="field combo world-search"><label for="world-place">${A.checkPlace}</label><input id="world-place" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="world-places" aria-autocomplete="list" /><ul id="world-places" role="listbox" aria-label="${A.checkPlace}" hidden></ul><p class="error" role="alert" data-world-error hidden></p></div>
      <figure class="scene" data-globe><canvas tabindex="0" role="img" aria-label="${A.worldTitle}"></canvas><figcaption class="muted small">${A.worldKey}</figcaption></figure>
    </div>
    <div>
      <div class="filters start" role="group" aria-label="${A.planetsShown}">${u.map(e=>`<button type="button" data-planet="${e}" aria-pressed="false"><i aria-hidden="true"></i>${j[e][0]}</button>`).join(``)}</div>
      <div data-near aria-live="polite">${T(e,O,F.date)}</div>
    </div>
  </div>
  <dl class="facts-list angles">${Object.entries(s[e].angles).map(([e,t])=>`<div><dt>${e.toUpperCase()}</dt><dd>${t}</dd></div>`).join(``)}</dl>`:`<h2>${A.worldTitle}</h2><p class="measure">${s[e].intro}</p><div class="hint-box"><p>${!D&&!O?A.needForWorld:W}</p>${G}</div>`,more:`
  <div class="big-three two">
    <article class="deep-card"><p class="muted">${A.cn}</p><h3>${cn.name} · ${Z.name}</h3><p>${Z.text}</p><p>${cn.text}</p><p class="small"><strong>${A.best}:</strong> ${Z.best.map(t=>f[e][t].name).join(`, `)}<br><strong>${A.clash}:</strong> ${f[e][Z.clash].name}</p><p class="muted small">${A.cnYear(X.year)}</p></article>
    <article class="deep-card"><p class="muted">${A.moonType}</p>${sn.map(e=>`<h3>${e.title}</h3><p>${e.text}</p>`).join(`<p class="muted">${k.or}</p>`)}</article>
    <article class="deep-card"><p class="muted">${A.nak}</p>${on.map(e=>`<h3>${e.name}</h3><p>${e.text}</p><p class="small">${A.symbol}: ${e.symbol}</p>`).join(`<p class="muted">${k.or}</p>`)}<p class="muted small">${on.length>1?A.nakMaybe:A.nakText}</p></article>
    <article class="deep-card"><p class="muted">${k.maya}</p><h3>${F.tzolkin.tone} ${st}</h3><p>${ct}: ${lt}.</p><p class="muted small">${k.tone} ${F.tzolkin.tone} / 13</p></article>
  </div>
  ${K(`traditions/`,A.toTraditions)}`},$=Object.keys(Q);return{date:F.date,html:`<header class="chart-head">
  <div><h1 tabindex="-1" data-focus>${b?x(b):k.title}</h1>
  <p class="muted">${V}${H?`, ${H}`:``}${O?`, ${x(O.name)}`:``}</p></div>
  <button type="button" class="ghost" data-edit>${A.edit}</button>
</header>
${y?`<div class="hint-box guest"><p>${A.guest}</p><p class="actions-inline"><button type="button" class="ghost" data-mine>${A.mine}</button><button type="button" class="link" data-adopt>${A.adopt}</button></p></div>`:``}
<div class="tabs" role="tablist" aria-label="${A.tabsLabel}">${$.map(e=>`<button type="button" role="tab" id="tab-${e}" aria-controls="p-${e}" data-tab="${e}">${A.tabs[e]}</button>`).join(``)}</div>
${$.map((e,t)=>`<section class="tab-panel" role="tabpanel" id="p-${e}" aria-labelledby="tab-${e}" tabindex="-1" hidden>${/^\s*<h2/.test(Q[e])?``:`<h2 class="sr-only">${A.tabs[e]}</h2>`}${Q[e]}${$[t+1]?`<p class="next-tab"><button type="button" class="ghost" data-goto="${$[t+1]}">${A.next}: ${A.tabs[$[t+1]]}</button></p>`:`<p class="muted small note">${k.fun}</p>`}</section>`).join(``)}${y?``:`<p class="chart-foot"><button type="button" class="link" data-forget>${A.forget}</button></p>`}`}}export{w as a,T as i,C as n,tt as o,x as r,E as t};