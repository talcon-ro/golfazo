(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var c=Math.PI/180,o=e=>Math.round(e*1e3)/1e3,s=class{w;x=0;v=0;a=90;h=0;ab=!1;medio=null;d={nombre:``,par:3,salida:[0,1.6],hoyos:[],pisos:[],abiertos:[],muros:[],cajas:[],bumpers:[],trampolines:[],ventiladores:[],aspas:[],portales:[],impulsos:[],moviles:[],bloques:[],enlaces:[]};constructor(e=4.4){this.w=e}P(e,t){let n=Math.cos(this.a*c),r=Math.sin(this.a*c);return[o(this.x+n*e+r*t),o(this.v+r*e-n*t)]}poli(e,t){return this.d.pisos.push({p:e.flat(),h:t}),this}abrir(e,t){this.d.abiertos.push([...e,...t])}ancho(e){return this.w=e,this}cornisa(e=!0){return this.ab=e,this}recto(e,t=0){let n=this.w/2,r=[this.P(0,-n),this.P(0,n),this.P(e,n),this.P(e,-n)];return this.poli(r,[this.h,this.h,this.h+t,this.h+t]),this.ab&&(this.abrir(r[1],r[2]),this.abrir(r[3],r[0])),this.ir(...this.P(e,0)),this.h+=t,this}sala(e,t,n=0){let r=this.w,[i,a]=this.P(0,n);return this.x=i,this.v=a,this.w=t,this.recto(e),this.w=r,this.ir(...this.P(0,-n)),this}curva(e,t,n=0){let r=Math.sign(e),i=Math.max(2,Math.round(Math.abs(e)/11.25)),[a,s]=this.P(0,r*t),l=this.a+r*90,u=this.w/2,d=(t,n)=>{let r=(l-e*n/i)*c;return[o(a+t*Math.cos(r)),o(s+t*Math.sin(r))]};for(let e=0;e<i;e++){let r=this.h+n*e/i,a=this.h+n*(e+1)/i,o=[d(t-u,e),d(t+u,e),d(t+u,e+1),d(t-u,e+1)];this.poli(o,[r,r,a,a]),this.ab&&(this.abrir(o[1],o[2]),this.abrir(o[3],o[0]))}return this.ir(...d(t,i)),this.a-=e,this.h+=n,this}esquina(e,t=2,n=this.w){let r=this.w/2,i=Math.min(t,this.w-.4,n-.4),a=i>0?[this.P(0,-r*e),this.P(0,r*e),this.P(n,r*e),this.P(n,-r*e+i*e),this.P(n-i,-r*e)]:[this.P(0,-r*e),this.P(0,r*e),this.P(n,r*e),this.P(n,-r*e)];return this.poli(a,a.map(()=>this.h)),this.ir(...this.P(n/2,r*e)),this.a-=90*e,this.w=n,this}disco(e,t=20){let[n,r]=this.P(e*.96,0),i=Array.from({length:t},(i,a)=>[o(n+e*Math.cos((a+.5)*2*Math.PI/t)),o(r+e*Math.sin((a+.5)*2*Math.PI/t))]);return this.poli(i,i.map(()=>this.h))}hueco(e,t=0,n=this.w){let r=this.w/2;this.abrir(this.P(0,-r),this.P(0,r)),this.ir(...this.P(e,0)),this.h+=t,this.w=n;let i=n/2;return this.abrir(this.P(0,-i),this.P(0,i)),this}escalon(e){return this.h+=e,this}abre(e,t,n,r){return this.abrir(this.P(e,t),this.P(n,r)),this}ir(e,t,n=this.a,r=this.h){return this.x=e,this.v=t,this.a=n,this.h=r,this}rama(e){let{x:t,v:n,a:r,h:i,w:a,ab:o}=this;return e(this),Object.assign(this,{x:t,v:n,a:r,h:i,w:a,ab:o}),this}mueve(e,t,n=0){return this.ir(...this.P(e,t)),this.a-=n,this}crudo(...e){return this.d.pisos.push(...e),this}hoyo(e,t=0){return this.d.hoyos.push(this.P(e,t)),this}bloques(...e){for(let[t,n]of e)this.d.bloques.push(this.P(t,n));return this}bumper(...e){for(let[t,n]of e)this.d.bumpers.push(this.P(t,n));return this}caja(e,t,n=1.2,r=1.2,i=.8,a=0){return this.d.cajas.push([...this.P(e,t),n,r,i,this.a-90-a]),this}muro(e,t,n,r){return this.d.muros.push([...this.P(e,t),...this.P(n,r)]),this}tramp(e,t,n,r,i=1.8){return this.d.trampolines.push([...this.P(e,t),...this.P(n,r),i]),this}largada(e,t=0,n=2){let r=this.w/2;return this.muro(-1.6,-r,-1.6,-1.12).muro(-1.6,r,-1.6,1.12),this.tramp(-1.5,0,e,t,n)}viento(e,t,n,r,i,a){return this.d.ventiladores.push([...this.P(e,t),this.a+n,r,i,a]),this}aspa(e,t,n,r,i,a=0){return this.d.aspas.push([...this.P(e,t),n,r,i,a]),this}impulso(e,t=0,n=0,r=2.2,i=1.8){return this.d.impulsos.push([...this.P(e,t),this.a+n,r,i]),this}movil(e,t,n,r,i,a,s,c=0){let[l,u]=this.P(e,t),[d,f]=this.P(e+a,t+i);return this.d.moviles.push([l,u,n,r,.8,this.a-90,o(d-l),o(f-u),s,c]),this}portal(e,t,n=180){let r=this.P(e,t),i=this.a+n;return this.medio?(this.d.portales.push([...this.medio,...r,i]),this.medio=null):this.medio=[...r,i],this}enlace(e,t,n,r){return this.d.enlaces.push([...this.P(e,t),...this.P(n,r)]),this}};function e(e,t,n,r=4.4){let i=new s(r);return n(i),{...i.d,nombre:e,par:t}}var i=(e,t,n,r,i=0,a=28)=>Array.from({length:a},(o,s)=>{let c=s*2*Math.PI/a,l=(s+1)*2*Math.PI/a,u=(n,r)=>[e+n*Math.cos(r),t+n*Math.sin(r)];return{p:[...u(n,c),...u(r,c),...u(r,l),...u(n,l)],h:[i,i,i,i]}}),a=(e,t,n,r,i=0)=>({p:[e,t,n,t,n,r,e,r],h:[i,i,i,i]}),t=[e(`Arranque`,2,e=>e.recto(12).caja(-4,0,1.3,1.3).bloques([-4,-1.5],[-4,1.5]).recto(5,1).recto(10).bloques([-6,0]).hoyo(-2.2)),e(`Codo doble`,3,e=>e.recto(13).bloques([-5,0]).esquina(1).recto(10).impulso(-6).bloques([-2,-1.2]).esquina(-1).recto(13).bumper([-8,-1.1],[-5.6,1.1]).bloques([-8,1.2]).hoyo(-2)),e(`Dos caminos`,3,e=>e.recto(9).bloques([-3,0]).sala(5.5,9.4).tramp(-1.6,-2.6,13.6,-2.6,2.6).bloques([-1.4,2.4],[14.8,-3.8]).mueve(0,2.5).recto(3).esquina(1).recto(4.5).bloques([-1,0]).esquina(-1).recto(4.5).esquina(-1).recto(9).caja(-4,.9,1.6,1).sala(8,8.4).hoyo(-2.2,-1.6)),e(`Puente angosto`,4,e=>e.recto(9).bloques([-3,-1.3],[-3,1.3]).ancho(2.7).cornisa().recto(7).cornisa(!1).ancho(6.4).recto(1).esquina(1,2.6).recto(1).caja(-2.4,-1.4,1,1,.8,45).bloques([-4.4,1.6]).ancho(2.7).cornisa().recto(8).cornisa(!1).ancho(6).recto(8).bumper([-5.6,0]).bloques([-5.6,1.8]).hoyo(-2)),e(`Caracol`,4,e=>e.recto(8).bloques([-2,0]).curva(67.5,8.6).curva(45,8.6,.8).curva(67.5,8.6).bloques([0,1]).curva(67.5,5.4).curva(45,5.4,.7).curva(67.5,5.4).recto(2.4).hoyo(-.6)),e(`Gran plaza`,5,e=>e.recto(11).impulso(-5.5).bloques([-2,1.2]).curva(-90,6).recto(7).caja(-3.6,-1,1.4,1.4).caja(-1.2,1,1.4,1.4).bloques([-3.6,1.2]).recto(5,1.4).recto(5).largada(7.6,0,1.8).hueco(4.6,1).sala(9,9).movil(-3.8,0,2.4,.9,2.6,0,4).bloques([-3,-3.6],[-3,3.6]).ancho(4.4).recto(2).esquina(1).recto(9).bumper([-5.6,-1],[-3.6,1]).impulso(-8).esquina(1).recto(10,-1).sala(7,6).bloques([-5,2]).hoyo(-2.2))],n=[e(`Tres tapitas`,2,e=>e.recto(25).bumper([-14,0],[-10.6,-1.9],[-10.6,1.9]).bloques([-10.6,0],[-17,-1.8],[-17,1.8]).hoyo(-2.4),6.4),e(`Carambola`,3,e=>e.recto(13).bloques([-4,0]).esquina(1,3.4).recto(11).bumper([-7,-1.5],[-4,1.5]).bloques([-4,-1]).esquina(1,3.4).recto(12).bumper([-7,0]).bloques([-4.6,-1.6],[-4.6,1.6]).hoyo(-2),5),e(`Flipper`,3,e=>e.recto(3).sala(23,12).bumper([-17,0],[-14.4,-3.4],[-14.4,3.4],[-11.6,-1.4],[-11.6,1.4],[-9,-4.2],[-9,4.2]).bloques([-14.4,0],[-8.6,0],[-18,-4.4],[-18,4.4]).muro(-7,-6,-4.6,-1.7).muro(-7,6,-4.6,1.7).recto(4).hoyo(-2.2),5),e(`Escalera loca`,3,e=>e.escalon(4).recto(8).bloques([-3,0]).escalon(-1.2).sala(8,6.4).bumper([-4,-1.4],[-4,1.4]).bloques([-4,0]).escalon(-1.2).sala(8,8).bumper([-4.4,0],[-2.6,-2.4],[-2.6,2.4]).escalon(-1.2).sala(11,9.6).bumper([-7,-2],[-7,2],[-4.6,-3.4],[-4.6,3.4]).bloques([-7,0],[-3,-3],[-3,3]).hoyo(-2.2),5),e(`La calesita`,4,e=>{e.recto(8.4).bloques([-3,0]),e.crudo(...i(0,15,4.3,8.8),a(-1.5,17.3,1.5,19.6)),e.ir(0,15).mueve(-2.7,0).disco(2.8),e.ir(0,15),e.bumper([-2.6,-6.4],[-2.6,6.4],[2.6,-5.6],[2.6,5.6]).bloques([0,-6.6],[0,6.6],[5,-4.4],[5,4.4]).hoyo(-.6)},5),e(`Tormenta de tapas`,5,e=>e.recto(9).bloques([-3,0]).recto(6,1.2).sala(17,14).bumper([-14,0],[-12,-3.4],[-12,3.4],[-9.4,-1.6],[-9.4,1.6],[-7,-5],[-7,5],[-5.4,0],[-3,-2.8],[-3,2.8]).bloques([-12,0],[-9.4,-5],[-9.4,5],[-2,0]).mueve(0,-4.4).recto(2).esquina(-1).recto(9).impulso(-6).esquina(1).recto(8,1).bloques([0,0]).sala(9,8).bumper([-6,-1.6],[-6,1.6],[-3.8,0]).hoyo(-1.8),5)],r=[e(`Primer salto`,3,e=>e.recto(10).bloques([-4,0]).largada(8).hueco(5).recto(14).bloques([-7,-1.4],[-7,1.4]).caja(-5,0,1.6,.8).hoyo(-2.2),4.8),e(`Rampa de largada`,3,e=>e.recto(8).bloques([-2.4,1.4]).impulso(-2).recto(5,1.5).enlace(-.6,0,8,0).hueco(5,-1.5,7).recto(10).bloques([-5,-2.2],[-5,2.2]).ancho(4.8).esquina(-1).recto(9).bumper([-5,0]).bloques([-3.4,-1.4]).hoyo(-2),4.8),e(`Tres islotes`,5,e=>{e.recto(8).bloques([-3.6,0]).largada(7.4,6.4),e.hueco(4),e.ir(6.4,11.4,90,1),e.disco(3.6).bloques([3.4,2]),e.ir(6.4,15),e.tramp(1.8,-1.2,6.6,-8.4,2),e.ir(-2,18.4,90,.4).disco(3.6).bloques([3.4,-2]),e.ir(-2,22),e.tramp(2,.9,9.2,3.4,2),e.ir(2,28,90,1.4).sala(10,7).caja(-6,0,1.4,.8).bloques([-6,1.8]).hoyo(-2.2)},4.8),e(`Barranca`,4,e=>e.escalon(4.4).recto(9).bloques([-3,0]).escalon(-1.6).sala(9,7).caja(-4.5,0,1.6,1).bloques([-4.5,-2],[-4.5,2]).esquina(1).escalon(-1.6).recto(9).largada(8.4,0,2.2).hueco(5.4,1.2,7).recto(8).bumper([-4,-1.6],[-4,1.6]).bloques([-2.4,0]).ancho(4.8).recto(6,-1.2).recto(6).hoyo(-2),4.8),e(`Atajo aéreo`,4,e=>{e.recto(8).bloques([-3,0]).tramp(-1.6,-1.4,8.6,-6.8,2.4),e.rama(e=>{e.ir(-6.6,14.6,90,1.6).disco(3.4).bloques([3,-1.6]),e.ir(-6.6,17.6).tramp(1.6,.8,14.6,5,2.6)}),e.esquina(1).recto(8).bloques([-3,0]).impulso(-5).esquina(-1).recto(5,1).recto(8).movil(-4,0,1.6,.8,1.3,0,3.4).recto(5,-1).esquina(-1).recto(8).bumper([-4,0]).bloques([-4,1.4]).sala(9,8).hoyo(-2.4,-.8)},4.8),e(`Escalera al cielo`,5,e=>{e.recto(9).bloques([-4,0]).largada(7.6).hueco(4.6,1.2,6.4).recto(7).bloques([-3,-2]).ancho(4.8).mueve(-3.4,3.2,90).recto(6,1).recto(4).largada(7.8).hueco(4.6,1.2),e.disco(4).aspa(3.8,0,2,2.2,5).bloques([3.8,3],[3.8,-3]),e.mueve(7,0).recto(3),e.esquina(-1).recto(6).largada(7.6).hueco(4.6,1.2,8).recto(9).bumper([-5.6,-1.8],[-5.6,1.8]).bloques([-3.6,0]).hoyo(-1.9)},4.8)],l=[e(`Primera brisa`,2,e=>e.recto(26).viento(-13,-4,-90,8,5,6).viento(-7,4,90,8,4,5).bloques([-17,0],[-10,-1.4],[-10,1.4]).hoyo(-2.2),4.8),e(`Cornisa`,3,e=>e.recto(10).bloques([-3,1.3]).recto(13).abre(-12.6,2.4,-.4,2.4).viento(-9,-4,-90,8,4,5).viento(-3.4,-4,-90,8,3.4,6).bloques([-9,-1.4],[-6,1.5]).recto(2).esquina(-1).recto(10).caja(-5,.9,1.5,1).bloques([-5,-1.2]).hoyo(-2),4.8),e(`Viento de cola`,3,e=>e.viento(-1.8,0,0,17,4.6,6.5).recto(7).bloques([-2,-1.3]).recto(8,3).recto(8).bloques([-4,0]).esquina(1,2.6).recto(12).viento(-6,-4,-90,7,3.4,5).bloques([-6,1.4]).bumper([-3.6,-.9]).hoyo(-2),4.8),e(`Contra la corriente`,4,e=>e.recto(12).caja(-4,.9,1.5,1).bloques([-4,-1.3]).curva(180,6.2).viento(2.4,0,180,13,4.4,4.2).recto(8).bloques([-3,-1.2],[-3,1.2]).curva(-180,6.2).viento(17.4,0,180,16,4.6,4.2).recto(15).caja(-10,-1,1.5,1).bloques([-6,1]).hoyo(-2.2),4.8),e(`Remolinos`,4,e=>e.recto(4).sala(27,11).muro(-21.4,-5.5,-21.4,2).muro(-14.8,5.5,-14.8,-2).muro(-8.2,-5.5,-8.2,2).viento(-24.4,-6.8,-90,12,4,5).viento(-18,6.8,90,12,4,5).viento(-11.4,-6.8,-90,12,4,5).viento(-4.4,6.8,90,12,4,4).bloques([-24.4,4],[-18,-4],[-11.4,4],[-4.4,0]).bumper([-18,1.6],[-11.4,-1.6]).hoyo(-2.4,-3.4),4.8),e(`Temporal`,5,e=>e.recto(10).bloques([-3.6,0]).largada(8,0,2.2).hueco(5,1).recto(18.6).abre(-6.4,2.4,-1.2,2.4).viento(-3.8,-4,-90,8,4,4.6).bloques([-9,1.4],[-3.8,-1.4]).esquina(-1,2.6).recto(12).impulso(-9).movil(-4.4,0,1.7,.8,1.3,0,3.6).bloques([-2,1.4]).esquina(1,2.6).viento(16.6,0,180,15,4.6,4).recto(6,1.2).recto(9).bumper([-6,0]).bloques([-4,-1.5],[-4,1.5]).hoyo(-2.2),4.8)],u=[e(`Semáforo`,2,e=>e.recto(26).movil(-16,0,2.2,.9,1,0,3.2).movil(-9,0,2.2,.9,1,0,3.2,.5).bloques([-19,0],[-12.5,-1.4],[-12.5,1.4]).hoyo(-2.2),5),e(`Molinete`,3,e=>e.recto(10).bloques([-3,0]).sala(10,10).aspa(-5,0,3,3.9,9).bloques([-5,-4.2],[-5,4.2]).recto(5).esquina(1).recto(9).aspa(-5.4,0,2,1.7,6).bloques([-3,-1.5]).hoyo(-1.8),5),e(`Compuertas`,4,e=>e.recto(12).muro(-4,-2.5,-4,-1.2).muro(-4,2.5,-4,1.2).movil(-3,0,1.4,.7,1.3,0,3).bloques([-7,0]).esquina(-1,2.6).recto(10).muro(-5,-2.5,-5,-1.2).muro(-5,2.5,-5,1.2).movil(-4,0,1.4,.7,1.3,0,3,.5).bloques([-7.5,0]).esquina(1,2.6).recto(12).muro(-6,-2.5,-6,-1.2).muro(-6,2.5,-6,1.2).movil(-5,0,1.4,.7,1.3,0,3).bloques([-8.4,0]).hoyo(-2),5),e(`Pista rápida`,4,e=>e.recto(11).impulso(-6,0,0,2.4,2.4).bloques([-2,0]).curva(-180,8.4).recto(4).impulso(-2,0,0,2.4,2.4).recto(9).movil(-4,0,2,.9,1.1,0,3.4).bloques([-1.5,-1.6]).curva(90,6).recto(10).impulso(-7,0,0,2.4,2.4).bumper([-3.6,-1],[-3.6,1]).sala(7,8).bloques([-4.6,2.8],[-4.6,-2.8]).hoyo(-2.2),5),e(`Engranajes`,5,e=>e.recto(8).bloques([-2.5,0]).sala(9,9).aspa(-4.5,0,3,3.3,9).bloques([-4.5,3.9]).esquina(1).recto(5).sala(9,9).aspa(-4.5,0,3,3.3,-9,.06).bloques([-4.5,-3.9]).esquina(-1).recto(5,1).recto(9).movil(-5,0,2,.9,1.1,0,3).bloques([-7,-1.6],[-3,1.6]).hoyo(-1.8),5),e(`Autopista`,5,e=>e.recto(12).impulso(-7,-1.2).movil(-3,.4,1.4,.9,1.2,0,3).bloques([-7,1.4]).curva(90,6).recto(14).movil(-10,0,1.6,.9,1.3,0,3).movil(-5,0,1.6,.9,1.3,0,3,.5).bloques([-7.5,0]).esquina(1,3).recto(8).aspa(-4,0,2,1.8,6).recto(5,-1.2).bloques([-2,0]).recto(4).largada(8).hueco(5,0,8).recto(11).aspa(-6.4,0,3,3.1,9).bloques([-6.4,3.5],[-6.4,-3.5]).hoyo(-2),5)],d=[e(`Toc toc`,3,e=>{e.recto(13).bloques([-6,0]).portal(-1.2,0),e.ir(7.4,6,90,1).recto(13).portal(-11.8,0,0).caja(-6,0,1.4,1).bloques([-6,-1.6],[-6,1.6]).hoyo(-2.2)},5),e(`Dos llaves`,3,e=>{e.recto(8).bloques([-3,0]).sala(9,11).caja(-5,0,1.4,3.4).portal(-1.3,-3.6).ir(-11,10,90,1.2).recto(12).portal(-10.8,0,0).movil(-5,0,2,.9,1.1,0,3.2).bloques([-3,1.6]).esquina(1,2.6).recto(6,-1.2).recto(5),e.ir(3.6,17,90,0).portal(-1.3,0).ir(11,10,90,0).recto(12).portal(-10.8,0,0).impulso(-7).bloques([-3,-1.6]).esquina(-1,2.6).recto(6).bumper([-3,0]),e.crudo(a(-2.5,19,2.5,22),a(-2.5,27,2.5,30)).ir(0,30,90).hoyo(-2).bloques([-9,0])},5),e(`Ascensor`,3,e=>{e.recto(12).bumper([-5,-1],[-5,1]).bloques([-5,0]).portal(-1.2,0),e.ir(8,14,-90,4).recto(9).portal(-7.8,0,0).bloques([-3,0]).recto(8,-3).esquina(-1,2.6).recto(10).bumper([-6,0]).bloques([-4,-1.5],[-4,1.5]).hoyo(-2)},5),e(`Laberinto`,3,e=>{e.recto(4).sala(16,16).muro(-16,-2.8,-4,-2.8).muro(-12,2.8,0,2.8),e.ir(0,20),e.bloques([-9,0],[-9,5.4],[-9,-5.4]).portal(-1.4,0).portal(-14.4,5.4,0).portal(-1.4,5.4).portal(-14.4,-5.4,0).portal(-1.4,-5.4),e.ir(0,24.4,90,1.2).sala(9,9).portal(-7.8,0,0).bumper([-4.4,-1.4],[-4.4,1.4]).bloques([-3,-3],[-3,3]).hoyo(-1.9)},5),e(`Ida y vuelta`,4,e=>{e.recto(11).bloques([-4,0]).esquina(1).recto(10).impulso(-7).portal(-1.2,0),e.ir(7.6,6,0,1.2).recto(12).portal(-10.8,0,0).movil(-6,0,1.6,.9,1.3,0,3).bloques([-3,0]).esquina(1).recto(6).portal(-1.2,0),e.ir(-6,19.4,90,.6).recto(11).portal(-9.8,0,0).aspa(-5,0,2,1.8,6).bloques([-7.4,0]).esquina(1).recto(9).bumper([-5,0]).bloques([-3,1.4]).hoyo(-1.9)},5),e(`Mil puertas`,5,e=>{e.recto(10).bloques([-4,0]).portal(-1.2,0).ir(10,0,90,1.2).recto(13).portal(-11.8,0,0).movil(-5,0,2,.9,1.1,0,3).bloques([-7,-1.6],[-3,1.6]).portal(-1.2,0),e.ir(-1,15,90,0).sala(12,12).portal(-10.7,0,0).aspa(-5.8,0,2,1.9,6).bloques([-5.8,-4.4],[-5.8,4.4]).portal(-1.3,-4),e.ir(-14,19,90,1.5).recto(15).portal(-13.8,0,0).bumper([-8,-1],[-5.6,1]).bloques([-8,1.4]).esquina(1,2.6).recto(5.5,-1.5),e.ir(-1,27,90,0).portal(-1.3,4).ir(13,19,90,2.2).recto(15).portal(-13.8,0,0).impulso(-9).bloques([-3,0]).esquina(-1,2.6).recto(2.5).enlace(-.6,0,7,0).hueco(4,-2.2,10).recto(10).hoyo(-7,2.6).caja(-5,-1.4,1.4,1.4)},5)],f=[{id:`plaza`,nombre:`Plaza Prisma`,lema:`Un poco de todo para entrar en calor`,hoyos:t},{id:`rebote`,nombre:`Villa Rebote`,lema:`Bumpers por todos lados`,hoyos:n},{id:`salto`,nombre:`Salto Grande`,lema:`Trampolines, rampas y huecos`,hoyos:r},{id:`ventolera`,nombre:`Ventolera`,lema:`Ventiladores que te corren el tiro`,hoyos:l},{id:`neon`,nombre:`Noche Neón`,lema:`Bloques y aspas en movimiento`,hoyos:u},{id:`puertas`,nombre:`Mil Puertas`,lema:`Portales que cortan camino`,hoyos:d}],p={G:22,RB:.2,RXL:.38,RXS:.11,RH:.5,PROF:1.5,ALTO_PARED:.5,ANCHO_PARED:.4,ANCHO_MURO:.36,R_BUMPER:.56,ALTO_BUMPER:.3,R_TRAMPOLIN:.8,R_ASPA:.17,ALTO_ASPA:.25,R_EJE:.34,R_PORTAL:.66},m=function(e){return e[e.PISO=0]=`PISO`,e[e.BORDE=1]=`BORDE`,e[e.MURO=2]=`MURO`,e}({}),h=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[(n+1)%e.length];t+=e[n].x*-r.z-r.x*-e[n].z}return t};function g(e){let t=e.map((e,t)=>t),n=[],r=(t,n,r)=>(e[n].x-e[t].x)*-(e[r].z-e[t].z)+(e[n].z-e[t].z)*(e[r].x-e[t].x),i=0;for(;t.length>3&&i++<500;){let e=!1;for(let i=0;i<t.length;i++){let a=t[(i+t.length-1)%t.length],o=t[i],s=t[(i+1)%t.length];if(!(r(a,o,s)<=1e-9)&&!t.some(e=>e!==a&&e!==o&&e!==s&&r(a,o,e)>=-1e-9&&r(o,s,e)>=-1e-9&&r(s,a,e)>=-1e-9)){n.push(a,o,s),t.splice(i,1),e=!0;break}}if(!e)break}return t.length===3&&n.push(t[0],t[1],t[2]),n}function _(e,t,n,r){let i=e[t],a=e[t+1],o=e[t+2],s=e[t+3],c=e[t+4],l=e[t+5],u=e[t+6],d=e[t+7],f=e[t+8],p=(l-f)*(i-u)+(u-s)*(o-f),m=((l-f)*(n-u)+(u-s)*(r-f))/p,h=((f-o)*(n-u)+(i-u)*(r-f))/p,g=1-m-h;return m>=-1e-6&&h>=-1e-6&&g>=-1e-6?m*a+h*c+g*d:NaN}function v(e,t,n){let r=NaN;for(let i=0;i<e.length;i+=9){let a=_(e,i,t,n);a===a&&!(a<=r)&&(r=a)}return r}function y(e,t,n,r=1/0){let i=Math.floor(t-e.cx),a=Math.floor(n-e.cz),o=NaN;if(i<0||a<0||i>=e.nx||a>=e.nz)return o;for(let s of e.celdas[a*e.nx+i])if(e.mat[s]===0){let i=_(e.tri,s*9,t,n);i<=r&&!(i<=o)&&(o=i)}return o}var b=(e,t,n,r,i,a)=>{let o=i-n,s=a-r,c=o*o+s*s,l=c?((e-n)*o+(t-r)*s)/c:0;return l=l<0?0:l>1?1:l,Math.hypot(e-n-o*l,t-r-s*l)},x=(e,t,n)=>{let r=t-e.x,i=n-e.z,a=Math.sin(e.ang),o=Math.cos(e.ang);return[r*o-i*a,-r*a-i*o]},S=(e,t)=>{let n=e.om*t+e.fase,r=Math.sin(n),i=Math.cos(n)*e.om;return{x:e.x+e.mx*r,z:e.z+e.mz*r,vx:e.mx*i,vz:e.mz*i}};function C(e){let t=(e,t,n=[])=>e?.map(e=>e.map((e,r)=>t.includes(r)?-e:n.includes(r)?180-e:e));return{...e,salida:[-e.salida[0],e.salida[1]],hoyos:t(e.hoyos,[0]),pisos:e.pisos.map(e=>({h:e.h,p:e.p.map((e,t)=>t%2?e:-e)})),abiertos:t(e.abiertos,[0,2]),muros:t(e.muros,[0,2]),cajas:t(e.cajas,[0,5]),bumpers:t(e.bumpers,[0]),trampolines:t(e.trampolines,[0,2]),ventiladores:t(e.ventiladores,[0],[2]),aspas:t(e.aspas,[0,4])?.map(e=>[e[0],e[1],e[2],e[3],e[4],.5-e[5]]),portales:t(e.portales,[0,3],[2,5]),impulsos:t(e.impulsos,[0],[2]),moviles:t(e.moviles,[0,5,6]),bloques:t(e.bloques,[0]),enlaces:t(e.enlaces,[0,2])}}function w(e){let t=[],n=[],r=Math.PI/180,i=(e,...r)=>{t.push(...r),n.push(e)},a=(e,t,n,r,a)=>{i(e,t.x,t.y,t.z,n.x,n.y,n.z,r.x,r.y,r.z),i(e,t.x,t.y,t.z,r.x,r.y,r.z,a.x,a.y,a.z)},o=[],s=(e,t,n)=>{let r=o.find(r=>Math.abs(r.x-e)<.03&&Math.abs(r.z-n)<.03&&Math.abs(r.y-t)<.03);if(r)return r;let i={x:e,y:t,z:n};return o.push(i),i},c=e.pisos.map(e=>{let t=e.h.map((t,n)=>s(e.p[n*2],t,-e.p[n*2+1])).filter((e,t,n)=>e!==n[(t+1)%n.length]);return h(t)<0?t.reverse():t}),l=[],u=[];for(let e of c){let t=[],n=g(e);for(let r=0;r<n.length;r++){let i=e[n[r]];t.push(i.x,i.y,i.z)}u.push(t),l.push(...t)}for(let e=0;e<l.length;e+=9)i(0,...l.slice(e,e+9));let d=(t,n)=>(e.abiertos||[]).some(e=>b(t,-n,e[0],e[1],e[2],e[3])<.12),f=[],m=[];c.forEach((e,t)=>{for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length],o=Math.hypot(i.x-r.x,i.z-r.z),s=Math.max(1,Math.round(o/.2)),l=-(i.z-r.z)/o,p=(i.x-r.x)/o,h=e=>e<=0?r:e>=1?i:{x:r.x+(i.x-r.x)*e,y:r.y+(i.y-r.y)*e,z:r.z+(i.z-r.z)*e},g=0,_=-1,y=0,b=e=>{if(_<0||e===g)return;let t={a:h(g/s),b:h(e/s)};if(_===1&&m.push(t),_!==3){let e=_===2&&y>0?y+.2:40,n=Math.min(e,7);f.push({...t,h:e,pared:_===1}),a(1,t.a,{...t.a,y:t.a.y-n},{...t.b,y:t.b.y-n},t.b)}};for(let e=0;e<=s;e++){let n=-1,r=0;if(e<s){let i=h((e+.5)/s),a=i.x+l*.07,o=i.z+p*.07,f=NaN;for(let e=0;e<c.length;e++)if(e!==t){let t=v(u[e],a,o);t===t&&(f!==f||Math.abs(t-i.y)<Math.abs(f-i.y))&&(f=t)}f!==f||f<i.y-3.2?n=d(i.x,i.z)?2:1:Math.abs(f-i.y)<=.12||f>i.y?n=3:(n=2,r=i.y-f)}n===_?y=Math.max(y,r):(b(e),g=e,_=n,y=r)}}});let _=(e,t)=>Math.abs(e.x-t.x)<.05&&Math.abs(e.z-t.z)<.05&&Math.abs(e.y-t.y)<.15,y=new Set,x=[],S=e=>{let t=[e.a],n=e,r=!1;for(;n;){y.add(n),t.push(n.b);let i=n.b;if(_(i,e.a)){r=!0,t.pop();break}n=m.find(e=>!y.has(e)&&_(e.a,i))}let i=t.length,a={ix:[],iz:[],ox:[],oz:[],y:[],cerrada:r},o=(e,t)=>{let n=Math.hypot(t.x-e.x,t.z-e.z)||1;return[-(t.z-e.z)/n,(t.x-e.x)/n]};for(let e=0;e<i;e++){let n=e>0?o(t[e-1],t[e]):r?o(t[i-1],t[0]):null,s=e<i-1?o(t[e],t[e+1]):r?o(t[i-1],t[0]):null,c=n||s,l=s||n,u=Math.max(.35,1+c[0]*l[0]+c[1]*l[1]);a.ix.push(t[e].x),a.iz.push(t[e].z),a.y.push(t[e].y),a.ox.push(t[e].x+(c[0]+l[0])/u*p.ANCHO_PARED),a.oz.push(t[e].z+(c[1]+l[1])/u*p.ANCHO_PARED)}x.push(a)};for(let e of m)!y.has(e)&&!m.some(t=>_(t.b,e.a))&&S(e);for(let e of m)y.has(e)||S(e);for(let e of x){let t=e.ix.length,n=(t,n,r)=>({x:n?e.ox[t]:e.ix[t],y:e.y[t]+r,z:n?e.oz[t]:e.iz[t]}),r=p.ALTO_PARED;for(let i=0;i<(e.cerrada?t:t-1);i++){let e=(i+1)%t;a(1,n(i,!1,-.1),n(e,!1,-.1),n(e,!1,r),n(i,!1,r)),a(1,n(i,!1,r),n(e,!1,r),n(e,!0,r),n(i,!0,r)),a(1,n(e,!0,-7),n(i,!0,-7),n(i,!0,r),n(e,!0,r))}if(!e.cerrada)for(let e of[0,t-1])a(1,n(e,!1,-.1),n(e,!0,-.1),n(e,!0,r),n(e,!1,r))}let C=(t,n)=>{let r=v(l,t,-n);if(r!==r)throw Error(`${e.nombre}: no hay piso en (${t.toFixed(1)}, ${n.toFixed(1)})`);return r},w=(e,t)=>({x:e,y:C(e,t),z:-t}),T=[],E=(e,t,n,r,i,o,s)=>{let c=C(e,t),l=Math.cos(o),u=Math.sin(o),d=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,a])=>{let o=i*n/2,s=a*r/2;return[e+o*l-s*u,-(t+o*u+s*l)]});T.push({x:e,y:c,z:-t,w:n,d:r,h:i,ang:o,muro:s,esq:d});for(let e=0;e<4;e++){let t=d[e],n=d[(e+1)%4];a(2,{x:t[0],y:c-.3,z:t[1]},{x:n[0],y:c-.3,z:n[1]},{x:n[0],y:c+i,z:n[1]},{x:t[0],y:c+i,z:t[1]})}a(2,...d.map(e=>({x:e[0],y:c+i,z:e[1]})))};for(let t of e.cajas||[])E(t[0],t[1],t[2],t[3],t[4],t[5]*r,!1);for(let t of e.muros||[]){let e=Math.hypot(t[2]-t[0],t[3]-t[1]);E((t[0]+t[2])/2,(t[1]+t[3])/2,e,p.ANCHO_MURO,p.ALTO_PARED,Math.atan2(t[3]-t[1],t[2]-t[0]),!0)}let O=[];(e.portales||[]).forEach((e,t)=>{O.push({...w(e[0],e[1]),dx:Math.cos(e[2]*r),dz:-Math.sin(e[2]*r),par:t*2+1,color:t}),O.push({...w(e[3],e[4]),dx:Math.cos(e[5]*r),dz:-Math.sin(e[5]*r),par:t*2,color:t})});let k=[...(e.aspas||[]).map(e=>Math.abs(e[4])/e[2]),...(e.moviles||[]).map(e=>e[8])],A=0;if(k.length){let e=Math.max(...k);A=e;for(let t=1;t<=6;t++)if(k.every(n=>Math.abs(e*t/n-Math.round(e*t/n))<.02)){A=e*t;break}}let j={x0:1/0,z0:1/0,x1:-1/0,z1:-1/0,y0:1/0,y1:-1/0};for(let e=0;e<l.length;e+=3)j.x0=Math.min(j.x0,l[e]),j.x1=Math.max(j.x1,l[e]),j.y0=Math.min(j.y0,l[e+1]),j.y1=Math.max(j.y1,l[e+1]),j.z0=Math.min(j.z0,l[e+2]),j.z1=Math.max(j.z1,l[e+2]);let M=Math.floor(j.x0-2),N=Math.floor(j.z0-2),ee=Math.ceil(j.x1+2)-M,te=Math.ceil(j.z1+2)-N,ne=Array.from({length:ee*te},()=>[]),re=p.RXL+.06;for(let e=0;e<n.length;e++){let n=e*9,r=Math.min(t[n],t[n+3],t[n+6])-re,i=Math.max(t[n],t[n+3],t[n+6])+re,a=Math.min(t[n+2],t[n+5],t[n+8])-re,o=Math.max(t[n+2],t[n+5],t[n+8])+re;for(let t=Math.max(0,Math.floor(a-N));t<=Math.min(te-1,Math.floor(o-N));t++)for(let n=Math.max(0,Math.floor(r-M));n<=Math.min(ee-1,Math.floor(i-M));n++)ne[t*ee+n].push(e)}let ie=null,ae={datos:e,par:e.par,salida:w(...e.salida),hoyos:e.hoyos.map(e=>w(...e)),tri:Float64Array.from(t),mat:Uint8Array.from(n),nTri:n.length,piso:l,polis:c,costados:f,paredes:x,cajas:T,bumpers:(e.bumpers||[]).map(e=>w(...e)),trampolines:(e.trampolines||[]).map(e=>{let t=w(e[0],e[1]),n=w(e[2],e[3]);return{...t,destino:n,arco:e[4],vy:Math.sqrt(2*p.G*(Math.max(0,n.y-t.y)+e[4]))}}),ventiladores:(e.ventiladores||[]).map(e=>{let t=Math.cos(e[2]*r),n=-Math.sin(e[2]*r),i=NaN;for(let r=0;r<e[3]&&i!==i;r+=.5)i=v(l,e[0]+t*r,-e[1]+n*r);return{x:e[0],y:i===i?i:0,z:-e[1],dx:t,dz:n,largo:e[3],ancho:e[4],fuerza:e[5]}}),aspas:(e.aspas||[]).map(e=>({...w(e[0],e[1]),n:e[2],largo:e[3],w:Math.PI*2/e[4],fase:e[5]*Math.PI*2})),portales:O,impulsos:(e.impulsos||[]).map(e=>({...w(e[0],e[1]),dx:Math.cos(e[2]*r),dz:-Math.sin(e[2]*r),largo:e[3],ancho:e[4]})),moviles:(e.moviles||[]).map(e=>({...w(e[0],e[1]),w:e[2],d:e[3],h:e[4],ang:e[5]*r,mx:e[6],mz:-e[7],om:Math.PI*2/e[8],fase:e[9]*Math.PI*2})),bloques:(e.bloques||[]).map(e=>w(...e)),enlaces:(e.enlaces||[]).map(e=>[w(e[0],e[1]),w(e[2],e[3])]),ciclo:A,caja:j,celdas:ne.map(e=>Int32Array.from(e)),cx:M,cz:N,nx:ee,nz:te,get nav(){return ie??=D(ae,[])}};return ae}var T=.4,E=new WeakMap;function D(e,t){let{x0:n,z0:r,nx:i,nz:a,y:o}=function(e){let t=E.get(e);if(t)return t;let n=e.caja.x0,r=e.caja.z0,i=Math.ceil((e.caja.x1-n)/T)+1,a=Math.ceil((e.caja.z1-r)/T)+1,o=new Float32Array(i*a).fill(NaN),s=p.RB+.04,c=(e,t,o,s,c)=>{for(let l=Math.max(0,Math.ceil((t-r)/T));l<=Math.min(a-1,Math.floor((s-r)/T));l++)for(let t=Math.max(0,Math.ceil((e-n)/T));t<=Math.min(i-1,Math.floor((o-n)/T));t++)c(l*i+t,n+t*T,r+l*T)},l=e.piso;for(let e=0;e<l.length;e+=9)c(Math.min(l[e],l[e+3],l[e+6]),Math.min(l[e+2],l[e+5],l[e+8]),Math.max(l[e],l[e+3],l[e+6]),Math.max(l[e+2],l[e+5],l[e+8]),(t,n,r)=>{let i=_(l,e,n,r);i===i&&!(i<=o[t])&&(o[t]=i)});for(let t of e.paredes)for(let e=0;e<t.ix.length-+!t.cerrada;e++){let n=(e+1)%t.ix.length,r=t.ix[e],i=t.iz[e],a=t.ix[n],l=t.iz[n];c(Math.min(r,a)-s,Math.min(i,l)-s,Math.max(r,a)+s,Math.max(i,l)+s,(n,s,c)=>{Math.abs(t.y[e]-o[n])<1&&b(s,c,r,i,a,l)<p.RB*.9&&(o[n]=NaN)})}for(let t of e.cajas){let e=Math.hypot(t.w,t.d)/2+s;c(t.x-e,t.z-e,t.x+e,t.z+e,(e,n,r)=>{let[i,a]=x(t,n,r);Math.hypot(Math.max(0,Math.abs(i)-t.w/2),Math.max(0,Math.abs(a)-t.d/2))<s&&(o[e]=NaN)})}for(let t of e.bumpers){let e=p.R_BUMPER+s;c(t.x-e,t.z-e,t.x+e,t.z+e,(n,r,i)=>{Math.hypot(r-t.x,i-t.z)<e&&(o[n]=NaN)})}let u={x0:n,z0:r,nx:i,nz:a,y:o};return E.set(e,u),u}(e),s=i*a,c=o.slice(),l=new Float64Array(s).fill(1/0),u=e=>n+e%i*T,d=e=>r+(e/i|0)*T,f=(e,t)=>Math.max(0,Math.min(a-1,Math.round((t-r)/T)))*i+Math.max(0,Math.min(i-1,Math.round((e-n)/T))),m=(e,t,n)=>{let r=[],o=Math.ceil(n/T)+1,s=f(e,t),l=s%i,p=s/i|0;for(let s=Math.max(0,p-o);s<=Math.min(a-1,p+o);s++)for(let a=Math.max(0,l-o);a<=Math.min(i-1,l+o);a++){let o=s*i+a;c[o]===c[o]&&Math.hypot(u(o)-e,d(o)-t)<n&&r.push(o)}return r};for(let e of t)for(let t of m(e.x,e.z,p.R_BUMPER+p.RB+.04))c[t]=NaN;let h=new Map,g=new Set,v=(e,t,n)=>{h.has(e)||h.set(e,[]),h.get(e).push([t,n])},y=(e,t)=>{let n=f(e,t),r=1/0;for(let i of m(e,t,1.3)){let a=Math.hypot(u(i)-e,d(i)-t);a<r&&(r=a,n=i)}return n};for(let t of e.trampolines){let e=y(t.destino.x,t.destino.z);for(let n of m(t.x,t.z,p.R_TRAMPOLIN-.1))v(e,n,6),g.add(n)}for(let t of e.portales){let n=e.portales[t.par],r=y(n.x+n.dx*1,n.z+n.dz*1);for(let e of m(t.x,t.z,p.R_PORTAL-.1))v(r,e,6),g.add(e)}for(let[t,n]of e.enlaces){let e=y(n.x,n.z);for(let n of m(t.x,t.z,1.3))v(e,n,3)}let S=[],C=(e,t)=>{if(t>=l[e])return;l[e]=t;let n=S.length;for(S.push([t,e]);n;){let e=n-1>>1;if(S[e][0]<=t)break;S[n]=S[e],n=e}S[n]=[t,e]},w=()=>{let e=S[0],t=S.pop();if(S.length){let e=0;for(;;){let n=2*e+1;if(n>=S.length||(n+1<S.length&&S[n+1][0]<S[n][0]&&n++,S[n][0]>=t[0]))break;S[e]=S[n],e=n}S[e]=t}return e};for(let t of e.hoyos){let e=f(t.x,t.z);c[e]!==c[e]&&(c[e]=t.y),C(e,0)}for(;S.length;){let[e,t]=w();if(e>l[t])continue;for(let[n,r]of h.get(t)||[])C(n,e+r);let n=t%i,r=t/i|0;for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++){if(!s&&!o||n+s<0||n+s>=i||r+o<0||r+o>=a)continue;let l=(r+o)*i+n+s;if(c[l]!==c[l]||g.has(l))continue;let u=c[t]-c[l];u>.35||u<-3.3||Math.abs(u)<=.35&&s&&o&&(c[r*i+n+s]!==c[r*i+n+s]||c[(r+o)*i+n]!==c[(r+o)*i+n])||C(l,e+T*Math.hypot(s,o)*(1+Math.max(0,u)*1.5))}}return{x0:n,z0:r,nx:i,nz:a,paso:T,d:l}}function O(e,t,n){let r=Math.round((t-e.x0)/e.paso),i=Math.round((n-e.z0)/e.paso),a=1/0;for(let t=0;t<=2&&a===1/0;t++)for(let n=-t;n<=t;n++)for(let o=-t;o<=t;o++){if(Math.max(Math.abs(o),Math.abs(n))!==t)continue;let s=r+o,c=i+n;s<0||c<0||s>=e.nx||c>=e.nz||(a=Math.min(a,e.d[c*e.nx+s]+t*e.paso))}return a}var k={G:p.G,VMAX:20,MU:1.9,K:.27,PATINA:8.5,GIRO0:.55,REBOTE:.74,PIQUE:.44,TANG:.985,VCAP:8.6,PLANO:.012,HIELO:{mu:.56,k:.72,patina:.34},DT:1/240,T_FRENO:9,T_MAX:16,MAX_PORTALES:6,R_NEGRO:3.2,R_TORNADO:2.3,R_REPELE:4.4,REPELE:78},A=(e=0)=>({t:e,puestos:[],tornados:[],rafagas:[],moco:!1,hielo:!1,repelen:[]}),j=e=>({...e,puestos:e.puestos.map(e=>({...e})),tornados:[...e.tornados],rafagas:[...e.rafagas],repelen:e.repelen.map(e=>({de:e.de,p:{...e.p}}))}),M=(e,t=-1)=>({p:{x:e.x,y:e.y+p.RB,z:e.z},v:{x:0,y:0,z:0},w:{x:0,y:0,z:0},r:p.RB,t:0,enPiso:!0,portal:-1,saltosPortal:0,empujes:0,pad:-1,inc:0,botes:0,toca:!1,refX:0,refZ:0,refT:0,espera:0,mods:{},de:t}),N=e=>({...e,p:{...e.p},v:{...e.v},w:{...e.w},mods:{...e.mods}});function ee(e,t){e.t=0,e.saltosPortal=0,e.empujes=0,e.pad=-1,e.botes=0,e.toca=!1,e.mods=t,e.refX=e.p.x,e.refZ=e.p.z,e.refT=0,e.espera=0}function te(e,t,n,r,i){let a=Math.hypot(t,n)||1,o=k.VMAX*r*(i.zany?1.1+Math.random()*.45:1);ee(e,i),t/=a,n/=a,i.chip?(e.v.x=t*o*.6,e.v.z=n*o*.6,e.v.y=o*.7+1,e.enPiso=!1,e.w.x=-n*o*.5/e.r,e.w.z=t*o*.5/e.r,e.w.y=0):(e.v.x=t*o,e.v.y=0,e.v.z=n*o,e.w.x=e.v.z/e.r*k.GIRO0,e.w.y=0,e.w.z=-e.v.x/e.r*k.GIRO0)}function ne(e,t,n,r){ee(e,{}),e.v.x=t,e.v.y=n,e.v.z=r,e.w.x=r/e.r,e.w.y=0,e.w.z=-t/e.r,n>0&&(e.enPiso=!1)}var re=0,ie=0,ae=0;function oe(e,t,n,r,i){let a=e[t],o=e[t+1],s=e[t+2],c=e[t+3]-a,l=e[t+4]-o,u=e[t+5]-s,d=e[t+6]-a,f=e[t+7]-o,p=e[t+8]-s,m=n-a,h=r-o,g=i-s,_=c*m+l*h+u*g,v=d*m+f*h+p*g;if(_<=0&&v<=0){re=a,ie=o,ae=s;return}let y=m-c,b=h-l,x=g-u,S=c*y+l*b+u*x,C=d*y+f*b+p*x;if(S>=0&&C<=S){re=a+c,ie=o+l,ae=s+u;return}let w=_*C-S*v;if(w<=0&&_>=0&&S<=0){let e=_/(_-S);re=a+c*e,ie=o+l*e,ae=s+u*e;return}let T=m-d,E=h-f,D=g-p,O=c*T+l*E+u*D,k=d*T+f*E+p*D;if(k>=0&&O<=k){re=a+d,ie=o+f,ae=s+p;return}let A=O*v-_*k;if(A<=0&&v>=0&&k<=0){let e=v/(v-k);re=a+d*e,ie=o+f*e,ae=s+p*e;return}let j=S*k-O*C;if(j<=0&&C-S>=0&&O-k>=0){let e=(C-S)/(C-S+O-k);re=a+c+(d-c)*e,ie=o+l+(f-l)*e,ae=s+u+(p-u)*e;return}let M=1/(j+A+w),N=A*M,ee=w*M;re=a+c*N+d*ee,ie=o+l*N+f*ee,ae=s+u*N+p*ee}var se=(e,t)=>{let n=t-e.t0;return{x:e.p.x+Math.sin(n*.8)*1.1,y:e.p.y,z:e.p.z+Math.sin(n*1.27)*1.1}};function ce(e,t,n,r,i){let{v:a,w:o,r:s}=e,c=a.x*t+a.y*n+a.z*r,l=a.x-c*t-s*(o.y*r-o.z*n),u=a.y-c*n-s*(o.z*t-o.x*r),d=a.z-c*r-s*(o.x*n-o.y*t),f=Math.hypot(l,u,d);if(f<1e-7)return;let p=Math.min(i,f*2/7)/f,m=2.5*p/s;a.x-=l*p,a.y-=u*p,a.z-=d*p,o.x+=(n*d-r*u)*m,o.y+=(r*l-t*d)*m,o.z+=(t*u-n*l)*m}var P=(e,t=1)=>{e.w.x=e.v.z/e.r*t,e.w.y*=.5,e.w.z=-e.v.x/e.r*t},le=()=>{},ue=0,de=0;function fe(e,t,n){let r=t.p;ue=de=0;let i=t.r<.15?1.7:t.r>.3?.6:1,a=e=>{let t=r.x-e.x,n=r.z-e.z,a=t*e.dx+n*e.dz;if(a>0&&a<e.largo&&Math.abs(t*e.dz-n*e.dx)<e.ancho/2&&r.y>e.y-.5&&r.y<e.y+3.5){let t=e.fuerza*i*(1-.45*a/e.largo);ue+=e.dx*t,de+=e.dz*t}};for(let t of e.ventiladores)a(t);if(n.rafagas.length){let e=Math.hypot(t.v.x,t.v.z),r=Math.min(1,e/5);if(r>.1){for(let a of n.rafagas)if(n.t<a.fin){let n=a.fuerza*i*r,o=t.v.x/e,s=t.v.z/e,c=a.dx*o+a.dz*s,l=t.enPiso?Math.min(n*c,.6*(k.MU+k.K*e)):n*c;ue+=a.dx*n+o*(l-n*c),de+=a.dz*n+s*(l-n*c)}}}for(let e of n.puestos)if(e.tipo===`negro`){let t=e.p.x-r.x,n=e.p.z-r.z,i=Math.hypot(t,n);if(i<k.R_NEGRO&&i>.01&&Math.abs(r.y-e.p.y)<1.5){let e=19*(1-i/k.R_NEGRO)+3;ue+=t/i*e,de+=n/i*e}}for(let e of n.repelen)if(e.de!==t.de){let t=r.x-e.p.x,n=r.z-e.p.z,i=Math.hypot(t,n);if(i<k.R_REPELE&&i>.01&&Math.abs(r.y-e.p.y)<1.8){let e=k.REPELE*(1-i/k.R_REPELE)**.8;ue+=t/i*e,de+=n/i*e}}if(t.mods.magnet)for(let n of e.hoyos){let e=n.x-r.x,i=n.z-r.z,a=Math.hypot(e,i);if(a<4&&a>.01&&Math.abs(r.y-n.y)<1.2){let n=t.v,r=30*(1-a/6),o=(n.x*i-n.z*e)/a,s=Math.min(1,k.DT*7);n.x-=i/a*o*s,n.z+=e/a*o*s,ue+=e/a*r,de+=i/a*r}}if(t.t>k.T_FRENO){let e=Math.max(0,1-(t.t-k.T_FRENO)*.5);ue*=e,de*=e}}function pe(e,t,n,r=le){if(t.mods.ghost)return function(e,t,n){let r=t.p,i=t.v;t.t+=k.DT,t.mods.magnet&&(fe(e,t,{...n,puestos:[],tornados:[],rafagas:[],repelen:[]}),i.x+=ue*k.DT,i.z+=de*k.DT);let a=Math.hypot(i.x,i.z),o=Math.max(0,a-(k.MU+k.K*a)*k.DT);a>0&&(i.x*=o/a,i.z*=o/a),P(t),r.x+=i.x*k.DT,r.z+=i.z*k.DT;let s=y(e,r.x,r.z);if(s===s){let e=s+t.r-r.y,n=9*k.DT;r.y+=Math.max(-n,Math.min(n,e))}if(i.y=0,t.enPiso=s===s,e.hoyos.some(e=>Math.hypot(e.x-r.x,e.z-r.z)<p.RH&&Math.abs(r.y-e.y-t.r)<.2)&&(a<k.VCAP||t.mods.magnet)&&(t.mods={...t.mods,ghost:!1}),o<.11||t.t>k.T_MAX){if(s===s&&Math.abs(r.y-s-t.r)<.3){if(ve(e,t),!_e(e,r))return me(t);t.mods={...t.mods,ghost:!1}}s!==s&&(t.mods={...t.mods,ghost:!1})}return`rueda`}(e,t,n);let i=t.p,a=t.v,o=t.r,s=t.mods;t.t+=k.DT,t.espera>0&&(t.espera-=k.DT),fe(e,t,n);let c=ue,l=de;if(a.x+=c*k.DT,a.z+=l*k.DT,a.y-=k.G*k.DT,t.espera<=0)for(let e of n.tornados){if(e.de===t.de||n.t>e.fin)continue;let o=se(e,n.t),s=i.x-o.x,c=i.z-o.z,l=Math.hypot(s,c);if(!(l>k.R_TORNADO||i.y-o.y>4||i.y<o.y-.6)){if(l<.85){let e=n.t*7+t.de;a.x=Math.cos(e)*7.5,a.z=Math.sin(e)*7.5,a.y=7,t.enPiso=!1,t.espera=1.1,r({tipo:`tornado`,p:{...i}})}else{let e=(1-l/k.R_TORNADO)*k.DT;a.x+=(-c/l*34-s/l*24)*e,a.z+=(s/l*34-c/l*24)*e}}}if(t.enPiso){ce(t,0,1,0,k.PATINA*(n.hielo?k.HIELO.patina:1)*k.DT);let c=k.MU*(s.sticky?1.5:s.zany?.65:1)*(n.hielo?k.HIELO.mu:1),l=k.K*(n.hielo?k.HIELO.k:1);t.r<.15&&(c*=1.35,l*=1.5),t.t>k.T_FRENO&&(c+=(t.t-k.T_FRENO)*4),t.inc>k.PLANO&&(c=Math.min(c,.3*k.G*t.inc));let u=Math.hypot(a.x,a.z),d=Math.max(0,u-(c+l*u)*k.DT);if(u>0){let e=d/u;a.x*=e,a.z*=e,t.w.x*=e,t.w.z*=e}t.w.y*=1-k.DT*3;let f=-1;if(t.t<k.T_FRENO)for(let n=0;n<e.impulsos.length;n++){let s=e.impulsos[n],c=i.x-s.x,l=i.z-s.z,u=c*s.dx+l*s.dz,d=c*s.dz-l*s.dx;if(Math.abs(u)>s.largo/2||Math.abs(d)>s.ancho/2||Math.abs(i.y-s.y-o)>.6)continue;f=n;let p=a.x*s.dx+a.z*s.dz;if(p<15.5){let e=Math.min(15.5-p,105*k.DT);a.x+=s.dx*e,a.z+=s.dz*e,P(t)}t.pad!==n&&r({tipo:`impulso`,p:{x:s.x,y:s.y,z:s.z},i:n});break}t.pad=f}let u=Math.hypot(a.x,a.y,a.z),d=Math.max(1,Math.ceil(u*k.DT/(o*.45))),f=k.DT/d,h=!1,g=1,_=!1;for(let o=0;o<d;o++){i.x+=a.x*f,i.y+=a.y*f,i.z+=a.z*f;let c=t.r,l=-1;for(let t=0;t<e.hoyos.length;t++){let n=e.hoyos[t],o=i.x-n.x,u=i.z-n.z,d=Math.hypot(o,u),m=i.y-n.y;if(d>=p.RH||m>1||m<-p.PROF)continue;l=t;let h=Math.hypot(a.x,a.z),g=s.magnet?30:k.VCAP;if(m<-c*.5)return`hoyo`;if(m<c+.06&&h<g){let e=s.magnet?1:1-(h/g)**4;a.y-=62*e*f;let t=1-9*e*f;a.x=a.x*t-o*42*e*f,a.z=a.z*t-u*42*e*f,s.magnet&&h>5&&(a.x*=.97,a.z*=.97)}let _=p.RH-d,v=Math.hypot(_,m);if(v<c&&d>1e-6){let e=-o/d*_/v,t=-u/d*_/v,n=m/v,s=a.x*e+a.y*n+a.z*t,l=c-v;i.x+=e*l,i.y+=n*l,i.z+=t*l,s<0&&(a.x-=1.25*s*e,a.y-=1.25*s*n,a.z-=1.25*s*t,a.y>2.4&&(a.y=2.4),s<-2&&r({tipo:`labio`,p:{...i}}))}}let u=Math.floor(i.x-e.cx),d=Math.floor(i.z-e.cz);if(u>=0&&d>=0&&u<e.nx&&d<e.nz){let o=e.celdas[d*e.nx+u];for(let u=0;u<4;u++){let u=c*c,d=0,f=0,v=0,b=-1;for(let t=0;t<o.length;t++){let n=o[t],r=e.mat[n];oe(e.tri,n*9,i.x,i.y,i.z);let a=i.x-re,s=i.y-ie,c=i.z-ae,h=a*a+s*s+c*c;h>=u||r===m.PISO&&l>=0&&Math.hypot(re-e.hoyos[l].x,ae-e.hoyos[l].z)<p.RH||(u=h,d=re,f=ie,v=ae,b=r)}if(b<0||u<1e-12)break;let x=Math.sqrt(u),S=(i.x-d)/x,C=(i.y-f)/x,w=(i.z-v)/x,T=c-x;i.x+=S*T,i.y+=C*T,i.z+=w*T;let E=a.x*S+a.y*C+a.z*w;if(b===m.PISO&&C>.4){if(h=!0,g=Math.min(g,C),E<0){let e=Math.hypot(a.x,a.y,a.z);if(-E>1.6&&-E/e>.3){if(t.pad===-2&&(t.pad=-1,a.x*=.8,a.z*=.8,t.w.x*=.8,t.w.z*=.8),s.sticky)a.x=a.y=a.z=0,r({tipo:`pegote`,p:{x:d,y:f,z:v},pared:!1});else{let e=s.zany?.82:k.PIQUE;ce(t,S,C,w,.32*(1+e)*-E);let n=a.x*S+a.y*C+a.z*w;a.x-=n*S+E*e*S,a.y-=n*C+E*e*C,a.z-=n*w+E*e*w,r({tipo:`pique`,p:{x:d,y:f,z:v},fuerza:-E})}}else if(a.x-=E*S,a.y-=E*C,a.z-=E*w,E<-.3&&e>2.5){let t=Math.hypot(a.x,a.y,a.z);if(t>0){let n=Math.min(1.08,e/t);a.x*=n,a.y*=n,a.z*=n}}}}else if(_=!0,E<0){if(s.sticky)a.x=a.y=a.z=0,r({tipo:`pegote`,p:{x:d,y:f,z:v},pared:!1});else if(n.moco&&C<.5)a.x=(a.x-E*S)*.12-E*.05*S,a.y>0&&(a.y=0),a.z=(a.z-E*w)*.12-E*.05*w,E<-.5&&r({tipo:`pegote`,p:{x:d,y:f,z:v},pared:!0}),P(t);else{let e=k.REBOTE;if(s.zany&&(e=t.t<6?.9+Math.random()*.35:.5),a.x=(a.x-E*S)*k.TANG-E*e*S,a.y=(a.y-E*C)*k.TANG-E*e*C,a.z=(a.z-E*w)*k.TANG-E*e*w,s.zany&&E<-1){let e=(Math.random()-.5)*.9,t=Math.cos(e),n=Math.sin(e),r=a.x;a.x=r*t-a.z*n,a.z=r*n+a.z*t}let n=Math.hypot(a.x,a.z);n>24&&(a.x*=24/n,a.z*=24/n),C<.5&&P(t,.92),E<-.5&&r({tipo:`rebote`,p:{x:d,y:f,z:v},fuerza:-E})}if(C>.5){let t=y(e,i.x+.5,i.z);a.x+=(t===t?1:-1)*1.2}}}}let v=(e,n,o,l)=>{let u=i.x-e,d=i.z-o,f=Math.hypot(u,d),m=p.R_BUMPER+c;if(f>=m||f<1e-6||i.y-n>p.ALTO_BUMPER+c||i.y<n-.2)return;_=!0;let h=u/f,g=d/f;i.x=e+h*m,i.z=o+g*m;let v=a.x*h+a.z*g;if(v>=0)return;if(s.sticky){a.x=a.y=a.z=0,r({tipo:`pegote`,p:{...i},pared:!1});return}let y=Math.max(-v*.95,9*.84**t.empujes);a.x+=(y-v)*h,a.z+=(y-v)*g,P(t),t.empujes++,r(l({x:e+h*p.R_BUMPER,y:i.y,z:o+g*p.R_BUMPER}))};for(let t=0;t<e.bumpers.length;t++){let n=e.bumpers[t];v(n.x,n.y,n.z,e=>({tipo:`bumper`,p:e,i:t}))}for(let e=n.puestos.length-1;e>=0;e--){let t=n.puestos[e];t&&v(t.p.x,t.p.y,t.p.z,e=>({tipo:`puesto`,p:e,id:t.id}))}let b=n.t+(o+1)*f;for(let n of e.aspas){let e=i.x-n.x,o=i.z-n.z,l=Math.hypot(e,o);if(l>n.largo+1||Math.abs(i.y-n.y-p.ALTO_ASPA)>.55)continue;_=!0;let u=p.R_EJE+c;if(l<u&&l>1e-6){let s=e/l,c=o/l,d=a.x*s+a.z*c;i.x=n.x+s*u,i.z=n.z+c*u,d<0&&(a.x-=1.7*d*s,a.z-=1.7*d*c,P(t),r({tipo:`rebote`,p:{...i},fuerza:-d}))}u=p.R_ASPA+c;for(let c=0;c<n.n;c++){let l=n.fase+n.w*b+c*Math.PI*2/n.n,d=Math.cos(l),f=-Math.sin(l),p=Math.max(0,Math.min(n.largo,e*d+o*f)),m=i.x-n.x-d*p,h=i.z-n.z-f*p,g=Math.hypot(m,h);if(g>=u||g<1e-6)continue;let _=m/g,v=h/g;i.x+=_*(u-g),i.z+=v*(u-g);let y=-Math.sin(l)*n.w*p,x=-Math.cos(l)*n.w*p,S=(a.x-y)*_+(a.z-x)*v;if(S<0){let e=s.sticky?1:1.6;a.x-=e*S*_,a.z-=e*S*v,P(t),S<-.8&&r({tipo:`aspa`,p:{...i},fuerza:-S})}}}for(let n of e.moviles){if(i.y-n.y>n.h+c||i.y<n.y-.3)continue;let e=S(n,b),o=i.x-e.x,l=i.z-e.z;if(Math.hypot(o,l)>Math.hypot(n.w,n.d)/2+c)continue;let u=Math.cos(n.ang),d=Math.sin(n.ang),f=o*u-l*d,p=-o*d-l*u,m=Math.max(-n.w/2,Math.min(n.w/2,f)),h=Math.max(-n.d/2,Math.min(n.d/2,p)),g=f-m,_=p-h,v=Math.hypot(g,_),y=c-v;if(v>=c)continue;if(v<1e-6){let e=n.w/2-Math.abs(f),t=n.d/2-Math.abs(p);g=e<t?Math.sign(f)||1:0,_=e<t?0:Math.sign(p)||1,v=1,y=c+Math.min(e,t)}g/=v,_/=v;let x=g*u-_*d,C=-g*d-_*u;i.x+=x*y,i.z+=C*y;let w=(a.x-e.vx)*x+(a.z-e.vz)*C;if(w<0){let e=s.sticky?1:1.66;a.x-=e*w*x,a.z-=e*w*C,P(t),w<-.8&&r({tipo:`aspa`,p:{...i},fuerza:-w})}}if(h&&t.espera<=0)for(let n=0;n<e.trampolines.length;n++){let o=e.trampolines[n];if(!(Math.abs(i.x-o.x)>p.R_TRAMPOLIN||Math.abs(i.z-o.z)>p.R_TRAMPOLIN||Math.abs(i.y-o.y-c)>.3)){if(t.botes>=4)break;a.x*=1.06,a.z*=1.06,a.y=o.vy*.74**t.botes,t.botes++,P(t,.6),h=!1,t.espera=.12,t.pad=-2,r({tipo:`trampolin`,p:{x:o.x,y:o.y,z:o.z},i:n});break}}if(t.portal>=0){let n=e.portales[t.portal];Math.hypot(i.x-n.x,i.z-n.z)>p.R_PORTAL+.25&&(t.portal=-1)}if(t.saltosPortal<k.MAX_PORTALES)for(let n=0;n<e.portales.length;n++){let o=e.portales[n];if(n===t.portal||Math.hypot(i.x-o.x,i.z-o.z)>p.R_PORTAL-.08||Math.abs(i.y-o.y)>1.2)continue;let s=e.portales[o.par],l=Math.max(2.8,Math.hypot(a.x,a.z));i.x=s.x,i.y=s.y+c,i.z=s.z,a.x=s.dx*l,a.y=0,a.z=s.dz*l,P(t),t.portal=o.par,t.saltosPortal++,t.refX=i.x,t.refZ=i.z,r({tipo:`portal`,de:n,a:o.par});break}}if(t.enPiso=h,t.inc=h?Math.sqrt(Math.max(0,1-g*g)):0,_&&(t.toca=!0),i.y<e.caja.y0-6)return`caida`;let v=Math.hypot(a.x,a.y,a.z),b=k.MU*(n.hielo?k.HIELO.mu:1),x=t.inc<k.PLANO;if(h&&v<.11&&x&&c*c+l*l<b*b||s.sticky&&v<.3&&t.t>.1&&x)return me(t);if(t.refT+=k.DT,t.refT>.8){let e=Math.hypot(i.x-t.refX,i.z-t.refZ);if(h&&(x?e<.2:e<.06&&t.toca))return me(t);t.refT=0,t.refX=i.x,t.refZ=i.z,t.toca=!1}return t.t>k.T_MAX&&(x||t.t>k.T_MAX*2)?h?me(t):`caida`:`rueda`}function me(e){return e.v.x=e.v.y=e.v.z=e.w.x=e.w.y=e.w.z=0,`quieta`}function he(e,t){let n=t.p,r=t.v,i=t.r,a=Math.max(.02,p.RH-i);r.y-=k.G*k.DT,n.x+=r.x*k.DT,n.y+=r.y*k.DT,n.z+=r.z*k.DT;let o=n.x-e.x,s=n.z-e.z,c=Math.hypot(o,s);if(c>a){let i=o/c,l=s/c,u=r.x*i+r.z*l;n.x=e.x+i*a,n.z=e.z+l*a,u>0&&(r.x-=1.55*u*i,r.z-=1.55*u*l,P(t,.8))}let l=e.y-p.PROF+i;if(n.y<l){n.y=l,r.y<0&&(r.y=r.y<-1.2?-r.y*.36:0);let e=1-3.5*k.DT;r.x*=e,r.z*=e,P(t)}}function ge(e,t,n,r,i,a,o){let s=N(t),c={...o},l=[{...s.p}],u=!1;te(s,n,r,i,{...a,zany:!1});for(let t=1;t<900&&!u;t++){let n=pe(e,s,c,e=>{e.tipo!==`impulso`&&(u=!0)});c.t+=k.DT,(n!==`rueda`||s.enPiso)&&(u=!0),(u||t%6==0)&&l.push({...s.p})}return l}function _e(e,t){let n=y(e,t.x,t.z,t.y+.1);if(n!==n)return!1;let r=0;for(let[i,a]of[[.05,0],[-.05,0],[0,.05],[0,-.05]]){let o=y(e,t.x+i,t.z+a,t.y+.1);o===o&&Math.abs(o-n)<.06&&(r=Math.max(r,Math.abs(o-n)/.05))}return r>k.PLANO*1.5}function ve(e,t){let n=y(e,t.p.x,t.p.z,t.p.y+.05);if(n===n&&t.p.y-n<t.r+.1&&O(e.nav,t.p.x,t.p.z)<1/0&&!e.cajas.some(e=>{let[n,r]=x(e,t.p.x,t.p.z);return Math.abs(n)<e.w/2+p.RB-.03&&Math.abs(r)<e.d/2+p.RB-.03&&t.p.y<e.y+e.h}))return!1;let r=function(e,t,n){let r=e.nav,i=1/0,a=e.salida.x,o=e.salida.z;for(let s=0;s<r.d.length;s++){if(r.d[s]===1/0)continue;let c=r.x0+s%r.nx*r.paso,l=r.z0+(s/r.nx|0)*r.paso,u=Math.hypot(c-t,l-n);u<i&&!e.trampolines.some(e=>Math.hypot(e.x-c,e.z-l)<p.R_TRAMPOLIN+.1)&&!e.portales.some(e=>Math.hypot(e.x-c,e.z-l)<p.R_PORTAL+.1)&&(i=u,a=c,o=l)}return{x:a,y:y(e,a,o),z:o}}(e,t.p.x,t.p.z);return t.p.x=r.x,t.p.z=r.z,t.p.y=r.y+t.r,t.portal=-1,!0}function ye(e,t,n,r,i,a,o,s=le){let c=N(t),l={...o};te(c,n,r,i,{...a});let u,d=0;do u=pe(e,c,l,s),l.t+=k.DT,d++;while(u===`rueda`&&d<8e3);return u===`quieta`&&(c.mods={},ve(e,c)),{b:c,fin:u}}var be={ang:.045,fuerza:.08},xe=(e=Math.random)=>Math.sqrt(-2*Math.log(1-e()))*Math.cos(6.28318*e());function Se(e,t,n=!1){let r=k.MU*(n?k.HIELO.mu:1),i=k.K*(n?k.HIELO.k:1),a=t,o=0;for(;o<e&&a<k.VMAX;)a+=(r+i*a)/60,o+=a/60;return Math.min(1,a/k.VMAX/(5/7+2/7*k.GIRO0))}function Ce(e,t,n,r,i=be){let a=r.puestos.length?D(e,r.puestos.map(e=>e.p)):e.nav,o=!(O(a,t.p.x,t.p.z)<1/0)||r.puestos.some(t=>e.hoyos.some(e=>Math.hypot(e.x-t.p.x,e.z-t.p.z)<1)),s=o?e.nav:a,c=0,l=o?e=>{e.tipo===`puesto`&&c++}:void 0,u=Math.min(300,O(s,t.p.x,t.p.z)),d=(i,a)=>{c=0;let o=ye(e,t,Math.cos(i),-Math.sin(i),Math.min(1,a),n,r,l);return o.fin===`hoyo`?-14:o.fin===`caida`?u+9:Math.min(300,O(s,o.b.p.x,o.b.p.z))+ +(o.b.t>8)-6*Math.min(2,c)},f=[],p=t.p,m=(e,t,n,i)=>{let a=Math.atan2(-(t-p.z),e-p.x),o=Math.hypot(e-p.x,t-p.z);for(let e of n)for(let t of i)f.push([a+t,Se(o,e,r.hielo)])};for(let t of e.hoyos)m(t.x,t.z,[1.6,4.4,7],[0,-.04,.04]),t.y>p.y&&m(t.x,t.z,[9,12],[0]);for(let t of e.trampolines)if(Math.hypot(t.x-p.x,t.z-p.z)<20){let e=t.vy/k.G+Math.sqrt(Math.max(.01,2*(t.vy*t.vy/2/k.G-(t.destino.y-t.y))/k.G)),n=Math.hypot(t.destino.x-t.x,t.destino.z-t.z),i=Math.atan2(-(t.z-p.z),t.x-p.x),a=Math.atan2(-(t.destino.z-p.z),t.destino.x-p.x),o=Math.hypot(t.x-p.x,t.z-p.z);for(let t of Math.abs(i-a)*o<.75?[a,i,(i+a)/2]:[i,i+.5/o,i-.5/o])for(let i of[.78,.95,1.15,1.4])f.push([t,Se(o,n*i/e,r.hielo)])}for(let t of e.impulsos)Math.hypot(t.x-p.x,t.z-p.z)<12&&m(t.x,t.z,[3,9],[0]);for(let[t]of e.enlaces)Math.hypot(t.x-p.x,t.z-p.z)<20&&m(t.x,t.z,[8,11,14],[0,.03,-.03]);e.portales.forEach((e,n)=>{n!==t.portal&&Math.hypot(e.x-p.x,e.z-p.z)<18&&m(e.x,e.z,[1,5,10,14],[0,.04])});let h=Math.random()*.17;for(let e=0;e<30;e++)for(let t of[.2,.4,.65,.97])f.push([h+e*Math.PI/15,t]);let g=f.map(([e,t])=>[d(e,t),e,t]).sort((e,t)=>e[0]-t[0]).slice(0,7),_=g[0],v=1/0;for(let e of g){let t=e[0];for(let[n,r]of[[1,.5],[-1,-.5],[.5,-1],[-.5,1]])t+=d(e[1]+n*i.ang,e[2]*(1+r*i.fuerza));t<v&&(v=t,_=e)}return{ang:_[1],fuerza:_[2]}}var F=e=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${e}</svg>`,we=(e,t,n=0,r=1,i=``)=>`<path ${i?`class="${i}" `:``}transform="translate(${e} ${t}) rotate(${n}) scale(${r})" d="M-.5.700a.7.7 0 0 1 1 0L4.100 5.600c.6.8-.2 1.700-1.100 1.300L0 5.700l-3 1.200c-.9.4-1.700-.5-1.100-1.300z"/>`,Te=`<path d="M12 4.600c5.200 0 8.900 3.300 10.700 6.500.3.600.3 1.200 0 1.800-1.800 3.200-5.500 6.500-10.700 6.500S3.100 16.100 1.300 12.900a1.800 1.800 0 0 1 0-1.800C3.100 7.900 6.800 4.600 12 4.600z"/><circle class="c" cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="3.200"/><circle class="c" cx="13.300" cy="10.700" r="1.150"/>`,Ee={camara:F(`<circle cx="6.300" cy="5.700" r="3.900"/><circle cx="13.700" cy="5.700" r="3.900"/><circle class="c" cx="6.300" cy="5.700" r="1.300"/><circle class="c" cx="13.700" cy="5.700" r="1.300"/><rect x="1.600" y="9.800" width="15.800" height="11.800" rx="2"/><path d="M18.600 14l3-2.200a.9.9 0 0 1 1.400.7v6.600a.9.9 0 0 1-1.400.7l-3-2.200z"/>`),ojo:F(Te),ojoNo:F(`<g class="s">${Te}</g><path class="d" style="stroke-width:6.200" d="M4 3.500l16 17"/><path class="l" d="M4 3.500l16 17"/>`),ajustes:F(`<path stroke="currentColor" stroke-width="1.200" stroke-linejoin="round" d="M9.670 4.450L9.890 1.610L14.110 1.610L14.330 4.450L15.690 5.010L17.860 3.160L20.840 6.140L18.990 8.310L19.550 9.670L22.390 9.890L22.390 14.110L19.550 14.330L18.990 15.690L20.840 17.860L17.860 20.840L15.690 18.990L14.330 19.550L14.110 22.390L9.890 22.390L9.670 19.550L8.310 18.990L6.140 20.840L3.160 17.860L5.010 15.690L4.450 14.330L1.610 14.110L1.610 9.890L4.450 9.670L5.010 8.310L3.160 6.140L6.140 3.160L8.310 5.010z"/><circle class="c" cx="12" cy="12" r="3.700"/>`),centro:F(`<circle class="l" cx="12" cy="12" r="6.800"/><circle cx="12" cy="12" r="2.900"/><path class="l" d="M12 1.900v3.300M12 18.800v3.300M1.900 12h3.300M18.800 12h3.300"/>`),copa:F(`<path class="l" style="stroke-width:2.300" d="M6.500 5H3.200c0 4 1.600 6.300 4.600 6.800M17.500 5h3.300c0 4-1.600 6.300-4.600 6.800"/><path d="M6 2.200h12a.9.9 0 0 1 .9 1c-.3 6.300-1.900 10.100-5.300 11.200v2.700h1.900a1.500 1.500 0 0 1 1.500 1.400l.2 2.300a1 1 0 0 1-1 1.100H7.800a1 1 0 0 1-1-1.100l.2-2.300a1.500 1.500 0 0 1 1.500-1.400h1.900v-2.700C7 13.300 5.400 9.500 5.100 3.200a.9.9 0 0 1 .9-1z"/><path class="c" d="M12 4.700l1.100 2.200 2.400.4-1.700 1.700.4 2.400-2.200-1.100-2.200 1.100.4-2.400L8.500 7.300l2.400-.4z"/>`),sube:F(`<path d="M10.700 6.400a1.700 1.700 0 0 1 2.600 0l7.400 9c.9 1.100.1 2.800-1.300 2.800H4.600c-1.400 0-2.200-1.700-1.300-2.800z"/>`),x:F(`<path class="l" style="stroke-width:3.800" d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>`),mas:F(`<path class="l" style="stroke-width:3.800" d="M12 4.500v15M4.500 12h15"/>`),solo:F(`<circle cx="12" cy="7.200" r="4.700"/><path d="M12 13.500c5.400 0 9 3 9.300 7a1.400 1.400 0 0 1-1.400 1.500H4.100a1.400 1.400 0 0 1-1.400-1.500c.3-4 3.900-7 9.300-7z"/>`),bots:F(`<path class="l" d="M12 7V4.500"/><circle cx="12" cy="3" r="2"/><rect x=".8" y="11.500" width="3.600" height="6.500" rx="1.500"/><rect x="19.600" y="11.500" width="3.600" height="6.500" rx="1.500"/><rect x="3.600" y="7" width="16.800" height="14.800" rx="3.600"/><circle class="c" cx="8.700" cy="12.800" r="1.900"/><circle class="c" cx="15.300" cy="12.800" r="1.900"/><rect class="c" x="8" y="16.700" width="8" height="2.100" rx="1"/>`),turnos:F(`<path class="l" style="stroke-width:3.200" d="M4.200 11.200A8 8 0 0 1 17 5.800M19.800 12.800A8 8 0 0 1 7 18.200"/><path d="M20.900 2.300v7a.8.8 0 0 1-.9.800l-6.600-.5c-.8-.1-1.100-1-.6-1.500l6.700-6.400a.8.8 0 0 1 1.400.6zM3.100 21.700v-7a.8.8 0 0 1 .9-.8l6.600.5c.8.1 1.100 1 .6 1.500l-6.700 6.400a.8.8 0 0 1-1.400-.6z"/>`),red:F(`<circle cx="12" cy="12" r="10.600"/><path class="d" d="M1.500 12h21M12 1.500c5.800 5.300 5.800 15.700 0 21M12 1.500c-5.800 5.300-5.800 15.700 0 21"/>`),tirar:F(`<path d="M17.700 9.800L10 17.500l-2.700-2.700 7.700-7.700z"/><circle cx="16.700" cy="7.800" r="3.400"/><circle class="l" cx="6.200" cy="18" r="3.700"/>${we(22.7,1.8,45,.66)}`),zoom:F(`<path class="l" style="stroke-width:4" d="M16.300 16.300l4.900 4.900"/><circle class="l" cx="10" cy="10" r="7.200"/><path class="l" style="stroke-width:2.300" d="M10 7v6M7 10h6"/>`)},I={ghost:F(`<path d="M12 1.800a8.600 8.600 0 0 0-8.600 8.600v10.400c0 1 1.100 1.500 1.900.9l1.500-1.200a1 1 0 0 1 1.200 0l1.800 1.400a1 1 0 0 0 1.200 0l.4-.3a1 1 0 0 1 1.200 0l.4.3a1 1 0 0 0 1.200 0l1.800-1.400a1 1 0 0 1 1.200 0l1.500 1.200c.8.6 1.900.1 1.900-.9V10.400A8.600 8.600 0 0 0 12 1.800z"/><ellipse class="c" cx="8.800" cy="10" rx="1.700" ry="2.300"/><ellipse class="c" cx="15.200" cy="10" rx="1.700" ry="2.300"/><ellipse class="c" cx="12" cy="15.200" rx="1.500" ry="1.900"/>`),magnet:F(`<path d="M3 8.800h6.200v3.700a2.800 2.800 0 0 0 5.600 0V8.800H21v3.700a9 9 0 0 1-18 0z"/><path class="s" d="M4 2h4.200a1 1 0 0 1 1 1v3.900H3V3a1 1 0 0 1 1-1zM15.800 2H20a1 1 0 0 1 1 1v3.900h-6.200V3a1 1 0 0 1 1-1z"/>`),rewind:F(`<path class="l" style="stroke-width:3.200" d="M6 6.700a8.200 8.200 0 1 1-2 6.900"/><path d="M2 1.900v7.300a.9.9 0 0 0 1 .9l7-.9c.8-.1 1.100-1.100.5-1.600L3.500 1.300A.9.9 0 0 0 2 1.900z"/><circle cx="12.200" cy="12.300" r="3.300"/>`),teleport:F(`<circle class="l s" style="stroke-dasharray:3.100 2.600;stroke-width:2.500" cx="6.500" cy="17.500" r="4.300"/><circle class="s" cx="10.800" cy="13.200" r="1.200"/><circle cx="16.200" cy="7.800" r="5.600"/><path d="M4.500 1.800l.9 2.300 2.300.9-2.300.9-.9 2.300-.9-2.300L1.300 5l2.300-.9zM20 16l.8 2.200 2.200.8-2.200.8L20 22l-.8-2.200L17 19l2.200-.8z"/>`),steady:F(`<path class="l" style="stroke-width:3" d="M12 1.900v5.300M12 16.800v5.300M1.900 12h5.300M16.800 12h5.300"/><circle class="l s" cx="12" cy="12" r="7.600"/><circle cx="12" cy="12" r="2.500"/>`),unlova:F(`<path d="M12 21.800a1.500 1.500 0 0 1-.9-.3C5 17 1.500 13.300 1.500 8.700A6 6 0 0 1 7.400 2.600c1.900 0 3.500.9 4.600 2.300a5.800 5.800 0 0 1 4.600-2.300 6 6 0 0 1 5.900 6.100c0 4.600-3.500 8.300-9.600 12.800a1.500 1.500 0 0 1-.9.300z"/><path class="d" style="stroke-width:2.300" d="M12.600 4.400L9.800 9.300l4.700 2.500-3.200 6"/>`),chip:F(`<path class="l s" style="stroke-dasharray:.1 4.300;stroke-width:3.100" d="M3.400 17.200C4.500 9.500 8.300 4.500 13.500 4.800"/><circle cx="18" cy="8" r="4.500"/><rect x="1.500" y="19.300" width="21" height="3" rx="1.500"/><path class="s" d="M18 14.200v1.400" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>`),steal:F(`<path d="M2.300 7.100C5.600 5 8.700 5.200 11.200 6.600a1.600 1.600 0 0 0 1.600 0c2.500-1.400 5.600-1.600 8.900.5a1.700 1.700 0 0 1 .8 1.500c-.1 5.700-2.900 9.600-6.200 9.600-2.400 0-3-1.700-4.300-1.700s-1.900 1.700-4.300 1.700c-3.300 0-6.100-3.900-6.200-9.600a1.700 1.700 0 0 1 .8-1.500z"/><path class="c" d="M4.700 10.600c2-.9 4.300-.4 5.600 1.400-1.500 2-4.600 1.900-5.600-1.400zM19.300 10.600c-2-.9-4.300-.4-5.600 1.400 1.500 2 4.600 1.900 5.600-1.400z"/>`),gas:F(`<path d="M6.900 16.200a5.300 5.300 0 0 1-.8-10.500 6.400 6.400 0 0 1 11.900.9 4.900 4.900 0 0 1-.7 9.600z"/><circle class="c" cx="9.300" cy="10.300" r="1.300"/><circle class="c" cx="14.700" cy="10.300" r="1.300"/><g class="s"><circle cx="6.400" cy="19.900" r="1.900"/><circle cx="12.200" cy="20.300" r="2.300"/><circle cx="17.900" cy="19.500" r="1.600"/></g>`),zany:F(`<circle cx="12" cy="12" r="10"/><circle class="c" cx="8.200" cy="9.200" r="3.300"/><circle cx="9" cy="8.600" r="1.300"/><circle class="c" cx="16.200" cy="9.600" r="2.300"/><circle cx="15.700" cy="10.200" r=".9"/><path class="d" style="stroke-width:2.100" d="M6.300 16.600l2.300-1.700 2.300 2.400 2.300-2.400 2.300 2.400 2.200-2"/>`),guess:F(`<path class="l" style="stroke-width:4.200" d="M7.700 7.300a4.400 4.400 0 1 1 6.500 4.100c-1.600.9-2.200 1.800-2.200 3.600"/><circle cx="12" cy="20.300" r="2.500"/>`),sticky:F(`<path class="s" fill-rule="evenodd" d="M5.800 11.500h12.400c-.5 4 .3 6.500 2.800 7.900a1.600 1.600 0 0 1-.8 3H3.800a1.600 1.600 0 0 1-.8-3c2.500-1.400 3.300-3.900 2.800-7.900zM9.300 15.600c-1 0-1.500 1-1.500 2.100s.6 1.800 1.500 1.800 1.400-.7 1.400-1.800-.4-2.100-1.400-2.100zM14.700 15.600c-1 0-1.400 1-1.400 2.100s.5 1.800 1.400 1.800 1.500-.7 1.500-1.800-.5-2.100-1.500-2.100z"/><circle cx="12" cy="7.900" r="6.700"/><path class="d" style="stroke-width:1.900" d="M8.300 7.600a4 4 0 0 1 2.700-3.300"/>`),super:F(`<circle cx="12" cy="12" r="10.700"/><path class="d" style="stroke-width:2.900" d="M5.900 8l5 8M10.900 8l-5 8M14.200 8v8h4"/>`),fun:F(`<circle cx="12" cy="12" r="3.200"/><path class="l" d="M3 3l3.300 3.300M21 3l-3.300 3.300M3 21l3.300-3.300M21 21l-3.300-3.300"/><path d="M9.300 3.700v4.700a.9.9 0 0 1-.9.900H3.700c-.8 0-1.200-1-.6-1.500L7.800 3.100c.5-.6 1.500-.2 1.500.6zM14.700 3.700v4.700c0 .5.4.9.9.9h4.700c.8 0 1.200-1 .6-1.500l-4.700-4.700c-.5-.6-1.500-.2-1.500.6zM9.300 20.300v-4.700a.9.9 0 0 0-.9-.9H3.700c-.8 0-1.200 1-.6 1.500l4.700 4.700c.5.6 1.500.2 1.500-.6zM14.700 20.300v-4.700c0-.5.4-.9.900-.9h4.700c.8 0 1.200 1 .6 1.500l-4.700 4.700c-.5.6-1.500.2-1.500-.6z"/>`),twisted:F(`<path class="l" style="stroke-width:3" d="M20.400 13.500A8.600 8.600 0 1 1 17.600 5.400"/><path d="M21.700 1.600v7a.9.9 0 0 1-1 .9l-6.700-.8c-.8-.1-1.100-1.100-.5-1.600l6.700-6.100c.6-.6 1.500-.2 1.500.6z"/>${we(10,8.5,-28,1.08)}`),toomany:F(`${[-40,40,0].map(e=>`<g transform="rotate(${e} 12 20)"${e?` class="s"`:``}><path class="l" d="M12 15.500V${e?10:7.5}"/>${we(12,e?4.8:1.4,0,1)}</g>`).join(``)}<circle cx="12" cy="20" r="3"/>`),reversi:F(`<path d="M13.900 1.900l7.300 5.300c.7.5.7 1.500 0 2l-7.300 5.300a.9.9 0 0 1-1.400-.7v-2.900H3.300A1.300 1.300 0 0 1 2 9.600V6.800a1.300 1.300 0 0 1 1.300-1.300h9.200V2.600c0-.7.8-1.200 1.400-.7z" transform="translate(1.500 -1.200) scale(.86)"/><path class="s" d="M10.100 1.900L2.800 7.200a1.200 1.200 0 0 0 0 2l7.300 5.300a.9.9 0 0 0 1.400-.7v-2.900h9.200A1.300 1.300 0 0 0 22 9.600V6.800a1.300 1.300 0 0 0-1.300-1.300h-9.200V2.600a.9.9 0 0 0-1.400-.7z" transform="translate(1.900 10.600) scale(.86)"/>`),bumper:F(`<path class="s" d="M4.500 14.800h15v3c0 2.200-3.400 3.900-7.500 3.900s-7.500-1.700-7.500-3.900z"/><path d="M1.700 9.900h20.600v3c0 2.900-4.600 5.200-10.300 5.200S1.700 15.800 1.700 12.900z"/><ellipse cx="12" cy="9.700" rx="10.300" ry="5.400"/><ellipse class="d" style="stroke-width:1.700" cx="12" cy="9.500" rx="6.600" ry="3"/><path class="l s" style="stroke-width:2" d="M12 1.200v1.200M5.500 2.200l.7 1M18.500 2.200l-.7 1"/>`),negro:F(`<path class="l s" style="stroke-width:3" d="M20.900 9C19.500 4.700 15.300 2.100 10.500 3M3.100 15c1.400 4.300 5.600 6.900 10.400 6"/><path class="l" style="stroke-width:3" d="M3.500 11.700c.1-4.300 4-7.300 8-6.800M20.500 12.300c-.1 4.300-4 7.300-8 6.800"/><circle cx="12" cy="12" r="4.300"/>`),tornado:F(`<rect x="1.800" y="2" width="20.400" height="3.500" rx="1.750"/><rect class="s" x="5" y="6.700" width="16" height="3.300" rx="1.650"/><rect x="5.200" y="11.200" width="12" height="3.200" rx="1.600"/><rect class="s" x="8.300" y="15.600" width="8" height="2.900" rx="1.450"/><rect x="9.300" y="19.700" width="4.600" height="2.700" rx="1.350"/>`),wind:F(`<path class="l" style="stroke-width:3.100" d="M2.200 8.600h11.300a3.100 3.100 0 1 0-3-3.900M2.200 13.300h16.200a3.300 3.300 0 1 1-3.100 4.300"/><path class="l s" style="stroke-width:3.100" d="M2.200 18h7.500"/>`),walls:F(`<path d="M2.700 2h18.600c.7 0 1.200.5 1.200 1.200v5.300a1.800 1.800 0 0 1-3.600 0v7a2.200 2.200 0 0 1-4.400 0v-4.200a1.400 1.400 0 0 0-2.800 0v8.200a2.300 2.300 0 0 1-4.600 0v-8.700a1.300 1.300 0 0 0-2.600 0v1.400a1.500 1.500 0 0 1-3 0v-9C1.500 2.500 2 2 2.700 2z"/><path class="c" d="M4.300 4.300h9.200v1.500H4.300z" style="opacity:.55"/><circle class="s" cx="16.700" cy="20.900" r="1.500"/>`),ice:F(`<path class="l" style="stroke-width:2.700" d="M12 1.900v20.200M3.300 6.900l17.400 10.200M20.700 6.900L3.300 17.100"/><path class="l s" style="stroke-width:2.300" d="M8.700 3.200L12 5.800l3.300-2.600M8.700 20.800l3.300-2.600 3.300 2.600M2.500 10.600l3.900-1.500-.6-4.200M21.500 13.400l-3.900 1.500.6 4.200M21.500 10.600l-3.900-1.500.6-4.200M2.500 13.400l3.900 1.500-.6 4.200"/><circle cx="12" cy="12" r="3"/>`)},et={personal:{nombre:`Personales`,color:`#2fb457`,desc:`Te ayudan solo a vos.`},dirigido:{nombre:`Dirigido`,color:`#e5405e`,desc:`Apunta a un rival.`},grupal:{nombre:`Grupales`,color:`#e89a07`,desc:`Complican a todos los rivales.`},entorno:{nombre:`De entorno`,color:`#4b62ee`,desc:`Cambian la cancha para todos. Con los grupales y el dirigido, también se usan después de embocar.`}},L=(e,t,n,r,i,a=!1)=>({nombre:e,clase:t,pide:n,desc:r,icono:i,solo:a}),R={ghost:L(`Ghost Ball`,`personal`,``,`Tu próximo tiro atraviesa paredes y obstáculos y flota sobre los huecos. Si frena en el vacío, cae.`,I.ghost,!0),magnet:L(`Hole Magnet`,`personal`,``,`En tu próximo tiro, el hoyo atrae la pelota si pasa cerca.`,I.magnet,!0),rewind:L(`Rewind`,`personal`,``,`Volvés a donde estabas antes del último tiro y se descuenta ese golpe.`,I.rewind,!0),teleport:L(`Teleport`,`personal`,`punto`,`Elegís un punto dentro del círculo y tu pelota aparece ahí. No cuenta como golpe.`,I.teleport,!0),steady:L(`Steady Aim`,`personal`,``,`Tu próxima flecha se queda quieta, sin balanceo.`,I.steady,!0),unlova:L(`Unlovaball`,`personal`,``,`Por 20 segundos tu pelota larga corazones y espanta con mucha fuerza a las rivales que se acercan.`,I.unlova),chip:L(`Chip Shot`,`personal`,``,`Tu próximo tiro sale por el aire, en globo. La mira se curva y te muestra dónde cae.`,I.chip,!0),steal:L(`Steal Power Up`,`dirigido`,`rival`,`Elegís un rival, esté donde esté, y le sacás un poder al azar.`,I.steal),gas:L(`Gas Giant`,`grupal`,``,`Por 25 segundos, un gas empuja cada tanto las pelotas rivales que están quietas.`,I.gas),zany:L(`Zanyball`,`grupal`,``,`El próximo tiro de los rivales sale más rápido y rebota como loco.`,I.zany),guess:L(`Guess Work`,`grupal`,``,`Les borra a los rivales la flecha y el tirador en su próximo tiro.`,I.guess),sticky:L(`Sticky Ball`,`grupal`,``,`En su próximo tiro, las pelotas rivales se pegan a lo primero que tocan.`,I.sticky),super:L(`Super Size`,`grupal`,``,`Agranda las pelotas rivales en su próximo tiro. Les cuesta entrar en el hoyo.`,I.super),fun:L(`Fun Size`,`grupal`,``,`Achica las pelotas rivales en su próximo tiro. Frenan antes y el viento las lleva.`,I.fun),twisted:L(`Twisted Aim`,`grupal`,``,`La flecha de los rivales gira sin parar en su próximo tiro.`,I.twisted),toomany:L(`One Too Many`,`grupal`,``,`Los rivales ven tres miras que se balancean cada una por su lado, y la pelota sale por una al azar.`,I.toomany),reversi:L(`Reversiball`,`grupal`,``,`La flecha de los rivales apunta para el otro lado en su próximo tiro.`,I.reversi),bumper:L(`Bumper Spawn`,`entorno`,`punto`,`Ponés un bumper donde quieras. Tiene tres vidas a la vista: pierde una con cada choque.`,I.bumper,!0),negro:L(`Black Hole Bumper`,`entorno`,`punto`,`Un bumper que atrae a las pelotas cercanas. Tiene tres vidas a la vista.`,I.negro),tornado:L(`Tornado`,`entorno`,`punto`,`Un tornado que por 30 segundos revolea a los rivales que se acercan.`,I.tornado),wind:L(`Wind`,`entorno`,`viento`,`Por 30 segundos sopla en toda la cancha, para donde elijas. Desvía las pelotas en movimiento; a las quietas no las toca.`,I.wind,!0),walls:L(`Sticky Walls`,`entorno`,``,`Las paredes quedan pegajosas para todos hasta que termina el hoyo.`,I.walls,!0),ice:L(`Ice Rink`,`entorno`,``,`El piso se congela hasta que termina el hoyo: las pelotas patinan y tardan más en frenar.`,I.ice,!0)},tt=Object.keys(R),nt=e=>et[R[e].clase].color,rt=2.6,it=.42,at=(e,t)=>(.11+.05*t)*Math.sin(e*2.6),ot=e=>[-1,0,1].map((t,n)=>t*it+(.22+n*.035)*Math.sin(e*[1.9,2.7,2.25][n]+n*2.4)),st=(e,t,n)=>{let r=y(e,t,n);return r===r?r:e.hoyos.find(e=>Math.hypot(e.x-t,e.z-n)<=p.RH+.05)?.y??NaN},ct=e=>60+e*20,lt=(e,t)=>{if(e===1)return`¡Golfazo!`;let n=e-t;return n<=-3?`¡Albatros!`:n===-2?`¡Eagle!`:n===-1?`¡Birdie!`:n===0?`Par`:n===1?`Bogey`:n===2?`Doble bogey`:n===3?`Triple bogey`:`${n} sobre el par`},ut=class{cfg;avisar;pedirPlan;m;jug;iC=0;iH=0;nHoyo=0;pares=[];en=A();estado=`intro`;bloques=[];turno=null;anfitrion=!1;orden=[];pausa=0;gen=0;nPuesto=0;constructor(e,t,n){this.cfg=e,this.avisar=t,this.pedirPlan=n,this.jug=e.jugadores.map((e,t)=>({...e,i:t,bola:M({x:0,y:0,z:0},t),previa:{p:{x:0,y:0,z:0},portal:-1},hist:[],fase:`apunta`,golpes:0,tarjeta:[],reloj:0,poderes:[],prox:{},tiro:{},repele:0,gas:0,tGas:0,empujado:!1,corrida:0,salio:!1,embocada:!1,tCae:0,tCopa:0,mano:1.1+Math.random()*.9,bot:{plan:null,pide:!1,t:0,pausa:0}}))}get cancha(){return f[this.cfg.canchas[this.iC].i]}get datos(){return this.cancha.hoyos[this.iH]}get ultimoHoyo(){return this.iH===5}get ultimaCancha(){return this.iC===this.cfg.canchas.length-1}rivales(e){return this.jug.filter(t=>t!==e&&t.fase!==`listo`)}propio(e){return e.tipo!==`remoto`}iniciarHoyo(e=this.iC,t=this.iH){this.iC=e,this.iH=t,this.gen++;let n=this.cfg.canchas[e],r=f[n.i].hoyos[t];this.m=w(n.espejo?C(r):r),this.en=A(),this.nPuesto=0,this.bloques=this.m.bloques.map(e=>({p:e,vuelve:0}));for(let e of this.jug)Object.assign(e,{bola:M(this.m.salida,e.i),previa:{p:{...this.m.salida,y:this.m.salida.y+p.RB},portal:-1},hist:[],fase:`apunta`,golpes:0,reloj:ct(this.m.par),prox:{},tiro:{},repele:0,gas:0,empujado:!1,salio:!1,embocada:!1,tCopa:0,bot:{plan:null,pide:!1,t:0,pausa:.6+Math.random()*2.2}});let i=this.jug.length,a=this.nHoyo%i;this.orden=[...this.jug.slice(a),...this.jug.slice(0,a)],this.turno=null,this.pausa=0,this.estado=`intro`,this.avisar({a:`hoyo`})}empezar(){this.estado===`intro`&&(this.estado=`juego`,this.avisar({a:`juego`}),this.cfg.turnos&&this.pasarTurno())}siguienteHoyo(){this.nHoyo++,this.ultimoHoyo?(this.iC++,this.iH=0):this.iH++,this.iniciarHoyo()}puede(e){return this.estado===`juego`&&e.fase===`apunta`&&(!this.cfg.turnos||this.turno===e)&&this.pausa<=0}pasarTurno(){let e=this.turno?this.orden.indexOf(this.turno):-1;for(let t=1;t<=this.orden.length;t++){let n=this.orden[(e+t)%this.orden.length];if(n.fase!==`listo`){this.turno=n,this.pausa=0,n.bot.pausa=.8,this.avisar({a:`turno`,j:n});return}}}mods(e){let t=e.prox;return{ghost:t.ghost,magnet:t.magnet,chip:t.chip&&!t.ghost,sticky:t.sticky,zany:t.zany}}disparar(e,t,n){if(!this.puede(e))return;let r=this.mods(e);e.previa={p:{...e.bola.p,y:e.bola.p.y-e.bola.r+p.RB},portal:e.bola.portal},e.hist.push(e.previa),e.tiro=e.prox,e.prox={},e.golpes++,e.corrida=0,e.salio=!0,e.empujado=!1,e.fase=`rueda`,this.olvidar(e),te(e.bola,Math.cos(t),-Math.sin(t),Math.max(.03,Math.min(1,n)),r),this.avisar({a:`golpe`,j:e,fuerza:n})}olvidar(e){e.bot.plan=null,e.bot.pide=!1}medir(e){let t=e.fase===`rueda`&&!e.empujado?e.tiro:e.prox,n=t.super?p.RXL:t.fun?p.RXS:p.RB;if(n===e.bola.r)return;let r=n>e.bola.r;(function(e,t){e.p.y+=t-e.r,e.r=t})(e.bola,n),r&&this.propio(e)&&function(e,t){let n=t.p;for(let r=0;r<12;r++){let r=Math.floor(n.x-e.cx),i=Math.floor(n.z-e.cz);if(r<0||i<0||r>=e.nx||i>=e.nz)return;let a=t.r*t.r-1e-6,o=0,s=0,c=0,l=!1;for(let t of e.celdas[i*e.nx+r]){oe(e.tri,t*9,n.x,n.y,n.z);let r=(n.x-re)**2+(n.y-ie)**2+(n.z-ae)**2;r<a&&r>1e-10&&(a=r,o=re,s=ie,c=ae,l=!0)}if(!l)return;let u=Math.sqrt(a),d=(t.r-u)/u;n.x+=(n.x-o)*d,n.y+=(n.y-s)*d,n.z+=(n.z-c)*d}}(this.m,e.bola)}paso(){let e=k.DT,t=this.en;t.t+=e;for(let t of this.jug)t.embocada&&t.tCopa<2.6&&(t.tCopa+=e,he(this.m.hoyos[0],t.bola));if(this.estado===`juego`){for(let t of this.bloques)t.vuelve>0&&(t.vuelve-=e);t.tornados.length&&t.t>t.tornados[0].fin&&t.tornados.shift(),t.rafagas.length&&t.t>t.rafagas[0].fin&&t.rafagas.shift(),t.repelen.length=0;for(let n of this.jug)n.gas>0&&(n.gas-=e),n.repele>0&&(n.repele-=e,n.fase!==`listo`&&t.repelen.push({de:n.i,p:n.bola.p}));this.pausa>0&&(this.pausa-=e,this.pausa<=0&&this.cfg.turnos&&this.pasarTurno());for(let t of this.jug)if(t.fase===`listo`)t.tipo===`bot`&&t.poderes.length&&(t.bot.pausa-=e)<=0&&(t.bot.pausa=3+Math.random()*6,Math.random()<.5&&this.poderBot(t));else if(!this.propio(t))t.reloj-=e,this.anfitrion&&t.reloj<-8&&this.limite(t);else{if(t.fase===`rueda`)this.rodar(t);else if(t.fase===`cae`)t.tCae-=e,t.tCae<=0&&this.volver(t);else if(!this.desalojar(t)&&t.salio&&this.quieta(t,e),this.puede(t)){if(t.reloj-=e,t.reloj<=0){this.limite(t);continue}t.tipo===`bot`&&this.pensar(t,e)}t.fase!==`apunta`&&!this.cfg.turnos&&(t.reloj=Math.max(0,t.reloj-e))}this.jug.every(e=>e.fase===`listo`)&&this.terminar()}}terminar(){if(this.estado===`juego`){this.estado=`finHoyo`,this.turno=null;for(let e of this.jug)e.tarjeta.push(e.golpes);this.pares.push(this.m.par),this.avisar({a:`finHoyo`})}}quieta(e,t){let n=e.bola,r=n.p,i=this.en.t,a=(t,i,a,o)=>{e.previa={p:{...r,y:r.y-n.r+p.RB},portal:n.portal},e.fase=`rueda`,e.empujado=!0,this.olvidar(e),ne(n,i,a,o),n.espera=t===`tornado`?.7:0,this.avisar({a:`empuje`,j:e,por:t})};for(let t of this.en.tornados)if(t.de!==e.i){let e=se(t,i),n=r.x-e.x,o=r.z-e.z,s=Math.hypot(n,o)||1;if(s<1.6&&Math.abs(r.y-e.y)<1)return a(`tornado`,n/s*6-o/s*4,5,o/s*6+n/s*4)}for(let t of this.en.repelen)if(t.de!==e.i){let e=r.x-t.p.x,n=r.z-t.p.z,i=Math.hypot(e,n)||1;if(i<k.R_REPELE*.8&&Math.abs(r.y-t.p.y)<1.2){let t=5+8*(1-i/k.R_REPELE);return a(`repele`,e/i*t,0,n/i*t)}}if(e.gas>0&&(e.tGas-=t)<=0){e.tGas=1.8+Math.random()*3;let t=Math.random()*6.283,n=1.8+Math.random()*2.2;a(`gas`,Math.cos(t)*n,0,Math.sin(t)*n)}}desalojar(e){let t=this.m,n=e.bola,r=n.p,i=r.y-n.r,a=this.en.puestos.find(e=>Math.hypot(r.x-e.p.x,r.z-e.p.z)<p.R_BUMPER+n.r-.03&&Math.abs(i-e.p.y)<p.ALTO_BUMPER);if(!a)return!1;let o=p.R_BUMPER+n.r+.02,s=Math.hypot(r.x-a.p.x,r.z-a.p.z)>.05?Math.atan2(r.z-a.p.z,r.x-a.p.x):e.i*2.4;for(let c=0;c<24;c++){let l=s+(c%2?1:-1)*Math.ceil(c/2)*Math.PI/12,u=Math.cos(l),d=Math.sin(l),f=a.p.x+u*o,m=a.p.z+d*o,h=y(t,f,m,i+.4);if(Math.abs(h-i)<.4&&!this.ocupado(f,m,h,n.r))return r.x=f,r.y=h+n.r,r.z=m,n.portal=-1,e.previa={p:{x:f,y:h+p.RB,z:m},portal:-1},e.corrida=0,e.salio=!0,e.fase=`rueda`,e.empujado=!0,this.olvidar(e),ne(n,u*3.2,0,d*3.2),n.espera=0,this.avisar({a:`empuje`,j:e,por:`bumper`}),!0}for(let t=a.golpes;t<3;t++)this.fisica(e,{tipo:`puesto`,p:{...a.p},id:a.id});return!0}rodar(e){let t=pe(this.m,e.bola,this.en,t=>this.fisica(e,t)),n=e.bola.p;for(let t=0;t<this.bloques.length;t++){let r=this.bloques[t];if(r.vuelve>0||Math.hypot(r.p.x-n.x,r.p.z-n.z)>.42+e.bola.r||Math.abs(n.y-r.p.y-.5)>.9)continue;r.vuelve=12;let i=null;if(e.poderes.length<3){let t=this.jug.length>1?tt:tt.filter(e=>R[e].solo);i=t[Math.random()*t.length|0],e.poderes.push(i)}this.avisar({a:`bloque`,j:e,i:t,poder:i})}if(t===`rueda`)return;if(t===`quieta`&&ve(this.m,e.bola)&&(e.bola.w={x:0,y:0,z:0},e.corrida++<2&&_e(this.m,n))){ne(e.bola,0,0,0);return}let r=e.empujado;if(e.empujado=!1,t===`hoyo`)e.golpes=Math.max(1,e.golpes),e.fase=`listo`,e.embocada=!0,this.avisar({a:`embocada`,j:e}),r&&this.turno!==e||this.trasTiro(1.3);else if(t===`caida`)e.fase=`cae`,e.tCae=1,r||e.golpes++,this.avisar({a:`caida`,j:e,p:{...n},pena:!r}),e.empujado=r;else{e.bola.mods={},e.fase=`apunta`,this.medir(e),e.bot.pausa=.7+Math.random()*2;let t=O(this.m.nav,e.previa.p.x,e.previa.p.z),i=O(this.m.nav,n.x,n.z);this.avisar({a:`quieta`,j:e,bueno:!r&&(i<3.2&&t>6||t-i>14),empujado:r}),r||this.trasTiro(.7)}}fisica(e,t){this.avisar({a:`fisica`,j:e,e:t}),t.tipo===`puesto`&&this.golpePuesto(e,t.id)}golpePuesto(e,t){let n=this.en.puestos.findIndex(e=>e.id===t),r=this.en.puestos[n];r&&++r.golpes>=3&&(this.en.puestos.splice(n,1),this.avisar({a:`rompe`,j:e,p:r.p,id:t}))}trasTiro(e){this.cfg.turnos&&this.jug.some(e=>e.fase!==`listo`)&&(this.pausa=e)}volver(e){let t=e.empujado;e.empujado=!1,e.bola=M({x:e.previa.p.x,y:e.previa.p.y-p.RB,z:e.previa.p.z},e.i),e.bola.portal=e.previa.portal,e.fase=`apunta`,this.medir(e),e.bot.pausa=.8,this.avisar({a:`vuelve`,j:e}),t||this.trasTiro(.5)}limite(e){e.golpes=((e,t)=>Math.max(e+2,t+3))(e.golpes,this.m.par),e.fase=`listo`,e.salio=!1,this.avisar({a:`limite`,j:e}),this.trasTiro(1.2)}esperando(e){return this.estado===`juego`&&e.fase===`listo`}motivoNo(e,t){let n=R[t],r=this.esperando(e);return r&&n.clase===`personal`?`Ya terminaste este hoyo: guardalo para el próximo.`:!r&&!this.puede(e)?this.cfg.turnos?`Se usa en tu turno, antes de tirar, o cuando ya embocaste.`:`Se usa con la pelota quieta, o cuando ya embocaste.`:t===`rewind`?e.hist.length?``:`Todavía no hiciste ningún tiro en este hoyo.`:t===`steal`?this.jug.some(t=>t!==e&&t.poderes.length)?``:`Ningún rival tiene poderes ahora.`:t===`walls`?this.en.moco?`Las paredes ya están pegajosas.`:``:t===`ice`?this.en.hielo?`El piso ya está congelado.`:``:t===`unlova`?e.repele>0?`Ya está activo.`:this.jug.length>1?``:`No hay rivales.`:n.clase===`personal`&&!n.pide?e.prox[t]?`Ya está activo.`:``:n.clase===`grupal`?this.rivales(e).length?``:`No quedan rivales jugando este hoyo.`:``}usar(e,t,n={}){let r=e.poderes[t];if(!r||this.motivoNo(e,r))return!1;let i=R[r];if(i.pide===`punto`&&(!n.p||this.motivoNoLugar(e,r,n.p.x,n.p.z))||i.pide===`viento`&&n.dir===void 0||i.pide===`rival`&&!n.otro?.poderes.length)return!1;e.poderes.splice(t,1);let a,o={...e.bola.p};if(r===`steal`){let t=n.otro.poderes;a=t.splice(Math.random()*t.length|0,1)[0],e.poderes.push(a)}let s=n.id??e.i*1e3+ ++this.nPuesto;if(this.aplicar(e,r,{...n,id:s}),r===`rewind`){let t=e.hist.pop();e.bola=M({x:t.p.x,y:t.p.y-p.RB,z:t.p.z},e.i),e.bola.portal=t.portal,e.golpes=Math.max(0,e.golpes-1),e.salio=e.golpes>0,this.medir(e)}if(r===`teleport`){let t=y(this.m,n.p.x,n.p.z),r=e.bola.r;e.bola=M({x:n.p.x,y:t,z:n.p.z},e.i),e.bola.r=r,e.bola.p.y=t+r,e.salio=!0}return this.olvidar(e),this.avisar({a:`poder`,j:e,id:r,otro:n.otro,robado:a,p:n.p,dir:n.dir,de:o,pid:s}),r===`teleport`&&_e(this.m,e.bola.p)&&(e.previa={p:{...e.bola.p,y:e.bola.p.y-e.bola.r+p.RB},portal:-1},e.corrida=0,e.fase=`rueda`,e.empujado=!0,ne(e.bola,0,0,0),this.avisar({a:`empuje`,j:e,por:`rampa`})),!0}aplicar(e,t,n={}){let r=this.en,i=r.t,a=n.p&&{x:n.p.x,y:st(this.m,n.p.x,n.p.z),z:n.p.z};switch(a&&a.y!==a.y&&(a.y=n.p.y),t){case`rewind`:case`teleport`:case`steal`:return;case`ghost`:case`magnet`:case`steady`:case`chip`:e.prox[t]=!0;return;case`unlova`:e.repele=20;return;case`bumper`:case`negro`:r.puestos.push({id:n.id,tipo:t,p:a,golpes:0,de:e.i});break;case`tornado`:r.tornados.push({p:a,t0:i,fin:i+30,de:e.i});break;case`wind`:r.rafagas.push({dx:Math.cos(n.dir),dz:-Math.sin(n.dir),fuerza:6,fin:i+30,de:e.i});break;case`walls`:r.moco=!0;break;case`ice`:r.hielo=!0;break;case`gas`:for(let t of this.rivales(e))t.gas=25,t.tGas=.8+Math.random()*1.5;return;default:for(let n of this.rivales(e))n.prox[t]=!0,t===`super`&&(n.prox.fun=!1),t===`fun`&&(n.prox.super=!1),n.fase===`apunta`&&this.medir(n),this.olvidar(n);return}for(let e of this.jug)e.fase===`apunta`&&this.olvidar(e)}pared(e,t,n,r){return this.m.cajas.some(n=>{let[i,a]=x(n,e,t);return Math.hypot(Math.max(0,Math.abs(i)-n.w/2),Math.max(0,Math.abs(a)-n.d/2))<r})||this.m.paredes.some(i=>i.ix.some((a,o)=>{let s=(o+1)%i.ix.length;return(s||i.cerrada)&&Math.abs(i.y[o]-n)<1&&b(e,t,i.ix[o],i.iz[o],i.ix[s],i.iz[s])<r}))}ocupado(e,t,n,r){let i=(n,r)=>Math.hypot(n.x-e,n.z-t)<r,a=this.m;return a.bumpers.some(e=>i(e,p.R_BUMPER+r))||this.en.puestos.some(e=>i(e.p,p.R_BUMPER+r))||a.aspas.some(e=>i(e,p.R_EJE+r))||this.pared(e,t,n,r)}motivoNoLugar(e,t,n,r){let i=this.m,a=st(i,n,r),o=(e,t)=>Math.hypot(e.x-n,e.z-r)<t;return a===a?t===`tornado`?``:t===`teleport`?Math.hypot(e.bola.p.x-n,e.bola.p.z-r)>8?`Está fuera de tu alcance`:i.hoyos.some(e=>o(e,p.RH+.06))?`Adentro del hoyo no: al lado, sí`:this.ocupado(n,r,a,e.bola.r+.04)||i.trampolines.some(e=>o(e,p.R_TRAMPOLIN+.1))||i.portales.some(e=>o(e,p.R_PORTAL+.1))||!(O(i.nav,n,r)<1/0)?`Ese lugar está ocupado`:``:this.ocupado(n,r,a,p.R_BUMPER-.01)?`Ahí no entra`:``:`Tiene que ir sobre la cancha`}lugar(e,t,n){let{x:r,z:i}=n,a=e.bola.p,o=Math.hypot(r-a.x,i-a.z);if(t===`teleport`&&o>7.98){let e=7.98/o;r=a.x+(r-a.x)*e,i=a.z+(i-a.z)*e}let s=this.motivoNoLugar(e,t,r,i);if(!s)return{p:{x:r,y:st(this.m,r,i),z:i},mal:s};for(let n=.1;n<3;n+=.1)for(let a=0,o=Math.max(12,Math.ceil(n*26));a<o;a++){let s=a/o*2*Math.PI,c=r+Math.cos(s)*n,l=i+Math.sin(s)*n;if(!this.motivoNoLugar(e,t,c,l))return{p:{x:c,y:st(this.m,c,l),z:l},mal:``}}return{p:n,mal:s}}estorba(e,t,n){let r=this.m,i=(e,r)=>Math.hypot(e.x-t,e.z-n)<r,a=e===`tornado`,o=p.R_BUMPER;if(i(r.salida,a?3:1.4)||r.hoyos.some(e=>i(e,a?2.4:1.4)))return!0;if(a)return!1;if(this.jug.some(e=>e.fase!==`listo`&&e.salio&&i(e.bola.p,o+.4))||r.portales.some(e=>i(e,o+1))||r.trampolines.some(e=>i(e,o+1))||r.aspas.some(e=>i(e,e.largo+o+.2))||r.moviles.some(e=>i(e,o+Math.hypot(e.mx,e.mz)+Math.max(e.w,e.d)/2)))return!0;let s=D(r,[...this.en.puestos.map(e=>e.p),{x:t,z:n}]);return!(O(s,r.salida.x,r.salida.z)<1/0)||this.jug.some(e=>e.fase===`apunta`&&!(O(s,e.bola.p.x,e.bola.p.z)<1/0))}pensar(e,t){let n=e.bot;if(n.pausa-=t,n.pausa>0)return;if(!n.pide){if(e.poderes.length&&Math.random()<.55&&this.poderBot(e)){n.pausa=1;return}n.pide=!0,n.t=this.en.t+1;let t=this.gen,r=e.golpes,i={...e.bola.p},a=N(e.bola),o=j(this.en);o.t=n.t,this.pedirPlan({cancha:this.cfg.canchas[this.iC].i,hoyo:this.iH,espejo:this.cfg.canchas[this.iC].espejo,bola:a,mods:this.mods(e),entorno:o,error:{ang:be.ang*e.mano,fuerza:be.fuerza*e.mano}}).then(a=>{t===this.gen&&e.golpes===r&&n.pide&&Math.hypot(i.x-e.bola.p.x,i.z-e.bola.p.z)<.05&&(n.plan=a)});return}if(!n.plan){this.en.t>n.t+6&&(n.pide=!1);return}let r=this.m.ciclo;if(this.en.t>n.t+t){if(!r)n.t=this.en.t;else for(;n.t<this.en.t;)n.t+=r}if(this.en.t<n.t-t/2)return;let i=n.plan,a=e.prox,o=e.mano*(a.steady?.35:1)*(a.twisted?4:1)*(a.guess?2.4:1)*(a.reversi?1.5:1),s=i.ang+xe()*be.ang*o+(a.toomany?ot(this.en.t)[Math.random()*3|0]:0);this.disparar(e,s,i.fuerza*(1+Math.max(-.3,Math.min(.3,xe()*be.fuerza*e.mano*(a.guess?2.4:1)))))}poderBot(e){let t=this.m,n=t.nav,r=e.bola.p,i=O(n,r.x,r.z),a=this.rivales(e),o=()=>{let e=t.caja;return{x:e.x0+Math.random()*(e.x1-e.x0),y:0,z:e.z0+Math.random()*(e.z1-e.z0)}},s=e=>e[Math.random()*e.length|0];for(let c of e.poderes.map((e,t)=>t).sort(()=>Math.random()-.5)){let l=e.poderes[c];if(!this.motivoNo(e,l)){switch(l){case`magnet`:if(i>16)continue;break;case`ghost`:case`chip`:if(i<9)continue;break;case`rewind`:{let t=e.hist[e.hist.length-1].p;if(O(n,t.x,t.z)-i>4)continue;break}case`unlova`:if(!a.some(e=>Math.hypot(e.bola.p.x-r.x,e.bola.p.z-r.z)<7)&&Math.random()<.8)continue;break;case`steal`:return this.usar(e,c,{otro:s(this.jug.filter(t=>t!==e&&t.poderes.length))});case`teleport`:{let a=null,o=i-5;for(let i=0;i<60;i++){let i=Math.random()*6.283,s=8*Math.sqrt(Math.random()),c={x:r.x+Math.cos(i)*s,y:0,z:r.z+Math.sin(i)*s};if(y(t,c.x,c.z)!==y(t,c.x,c.z))continue;let u=O(n,c.x,c.z);u<o&&!this.motivoNoLugar(e,l,c.x,c.z)&&(o=u,a=c)}if(!a)continue;return this.usar(e,c,{p:a})}case`wind`:return this.usar(e,c,{dir:Math.random()*6.283});case`bumper`:case`negro`:case`tornado`:{let t=a.length?s(a).bola.p:r;for(let n=0;n<14;n++){let r=n<9?{x:t.x+(Math.random()-.5)*9,y:0,z:t.z+(Math.random()-.5)*9}:o();if(!(this.motivoNoLugar(e,l,r.x,r.z)||this.estorba(l,r.x,r.z)))return this.usar(e,c,{p:r})}continue}}return this.usar(e,c)}}return!1}empacar(e){let t=e.otro;return{...e,j:e.j.i,...t?{otro:t.i}:{},s:{g:e.j.golpes,p:{...e.j.bola.p},po:[...e.j.poderes],ti:{...e.j.tiro}}}}recibir(e){let t=this.jug[e.j];if(!t||this.estado===`finHoyo`||this.propio(t)&&e.a!==`limite`||t.fase===`listo`&&e.a!==`poder`)return;(!this.propio(t)&&t.fase!==`listo`||e.a===`poder`)&&(t.fase!==`listo`&&(t.golpes=e.s.g),t.poderes=e.s.po,t.bola.p={...e.s.p});let n=e.otro===void 0?void 0:this.jug[e.otro];switch(e.a){case`golpe`:t.fase=`rueda`,t.salio=!0,t.empujado=!1,t.tiro=e.s.ti,t.prox={};break;case`empuje`:t.fase=`rueda`,t.empujado=t.salio=!0;break;case`quieta`:case`vuelve`:t.fase=`apunta`,t.empujado=!1,t.bola.v={x:0,y:0,z:0},this.medir(t);break;case`embocada`:t.fase=`listo`,t.embocada=!0;break;case`caida`:t.fase=`cae`;break;case`limite`:t.golpes=e.s.g,t.fase=`listo`,t.salio=!1;break;case`bloque`:{let t=this.bloques[e.i];t&&(t.vuelve=12);break}case`fisica`:{let n=e.e;n.tipo===`puesto`&&this.golpePuesto(t,n.id);break}case`rompe`:return;case`poder`:if(e.robado&&n){let t=n.poderes.indexOf(e.robado);t>=0&&n.poderes.splice(t,1)}this.aplicar(t,e.id,{p:e.p,dir:e.dir,id:e.pid}),e.id===`teleport`&&(t.salio=!0),e.id===`rewind`&&(t.salio=t.golpes>0)}this.avisar({...e,j:t,otro:n})}retirar(e){e.fase!==`listo`&&this.limite(e)}foto(){return{iC:this.iC,iH:this.iH,nHoyo:this.nHoyo,pares:this.pares,en:j(this.en),j:this.jug.map(e=>({g:e.golpes,p:e.bola.p,po:e.poderes,f:e.fase,e:e.embocada,s:e.salio,t:e.tarjeta,r:e.reloj,x:e.prox,re:e.repele}))}}desdeFoto(e){this.nHoyo=e.nHoyo,this.pares=[...e.pares],this.iniciarHoyo(e.iC,e.iH),this.en=j(e.en),e.j.forEach((e,t)=>{let n=this.jug[t];Object.assign(n,{golpes:e.g,poderes:e.po,fase:e.f,embocada:e.e,salio:e.s,tarjeta:[...e.t],reloj:e.r,prox:{...e.x},repele:e.re}),n.bola.p={...e.p},this.medir(n)})}posiciones(){let e=this.jug.map(e=>({j:e,total:e.tarjeta.reduce((e,t)=>e+t,0),puesto:1})).sort((e,t)=>e.total-t.total||e.j.i-t.j.i);for(let t of e)t.puesto=1+e.filter(e=>e.total<t.total).length;return e}},dt=1e3,ft=1001,pt=1002,mt=1003,ht=1004,gt=1005,_t=1006,vt=1007,yt=1008,bt=1009,xt=1010,St=1011,Ct=1012,wt=1013,Tt=1014,Et=1015,en=1016,tn=1017,nn=1018,rn=1020,an=35902,on=35899,sn=1021,cn=1022,ln=1023,un=1026,dn=1027,fn=1028,pn=1029,mn=1030,hn=1031,gn=1033,_n=33776,vn=33777,yn=33778,bn=33779,xn=35840,Sn=35841,Cn=35842,wn=35843,Tn=36196,En=37492,er=37496,tr=37488,nr=37489,rr=37490,ir=37491,ar=37808,or=37809,sr=37810,cr=37811,lr=37812,ur=37813,dr=37814,fr=37815,pr=37816,mr=37817,hr=37818,gr=37819,_r=37820,vr=37821,yr=36492,br=36494,xr=36495,Sr=36283,Cr=36284,wr=36285,Tr=36286,Er=2300,ei=2301,ti=2302,ni=2303,ri=2400,ii=2401,ai=2402,oi=3200,si=`srgb`,ci=`srgb-linear`,li=`linear`,ui=`srgb`,di=7680,fi=35044,pi=35048,mi=2e3;function hi(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var gi={};function _i(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function vi(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function z(...e){e=vi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function B(...e){e=vi(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function yi(...e){let t=e.join(` `);t in gi||(gi[t]=!0,z(...e))}var bi={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},xi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Si=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),Ci=Math.PI/180,wi=180/Math.PI;function Ti(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Si[e&255]+Si[e>>8&255]+Si[e>>16&255]+Si[e>>24&255]+`-`+Si[t&255]+Si[t>>8&255]+`-`+Si[t>>16&15|64]+Si[t>>24&255]+`-`+Si[n&63|128]+Si[n>>8&255]+`-`+Si[n>>16&255]+Si[n>>24&255]+Si[r&255]+Si[r>>8&255]+Si[r>>16&255]+Si[r>>24&255]).toLowerCase()}function Ei(e,t,n){return Math.max(t,Math.min(n,e))}function ea(e,t,n){return(1-n)*e+n*t}function ta(e){return 2**Math.floor(Math.log2(e))}function na(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function ra(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=na(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function ia(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=na(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var V=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ei(this.x,e.x,t.x),this.y=Ei(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ei(this.x,e,t),this.y=Ei(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ei(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ei(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},aa=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:z(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ei(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},H=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(sa.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(sa.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ei(this.x,e.x,t.x),this.y=Ei(this.y,e.y,t.y),this.z=Ei(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ei(this.x,e,t),this.y=Ei(this.y,e,t),this.z=Ei(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ei(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return oa.copy(this).projectOnVector(e),this.sub(oa)}reflect(e){return this.sub(oa.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Ei(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},oa=new H,sa=new aa,U=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return yi(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ca.makeScale(e,t)),this}rotate(e){return yi(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ca.makeRotation(-e)),this}translate(e,t){return yi(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ca.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ca=new U,la=new U().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ua=new U().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),da=function(){let e={enabled:!0,workingColorSpace:ci,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=fa(e.r),e.g=fa(e.g),e.b=fa(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=pa(e.r),e.g=pa(e.g),e.b=pa(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?li:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[ci]:{primaries:t,whitePoint:r,transfer:li,toXYZ:la,fromXYZ:ua,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:si},outputColorSpaceConfig:{drawingBufferColorSpace:si}},[si]:{primaries:t,whitePoint:r,transfer:ui,toXYZ:la,fromXYZ:ua,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:si}}}),e}();function fa(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function pa(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var ma,ha=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{ma===void 0&&(ma=hi(`canvas`)),ma.width=e.width,ma.height=e.height;let t=ma.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=ma}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=hi(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=fa(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(fa(t[e]/255)*255):t[e]=fa(t[e]);return{data:t,width:e.width,height:e.height}}return z(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ga=0,_a=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ga++}),this.uuid=Ti(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(va(r[t].image)):e.push(va(r[t]))}else e=va(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function va(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ha.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(z(`Texture: Unable to serialize Texture.`),{})}var ya=0,ba=new H,xa=class e extends xi{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=ft,i=ft,a=_t,o=yt,s=ln,c=bt,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ya++}),this.uuid=Ti(),this.name=``,this.source=new _a(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new V(0,0),this.repeat=new V(1,1),this.center=new V(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new U,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ba).x}get height(){return this.source.getSize(ba).y}get depth(){return this.source.getSize(ba).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){z(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case dt:e.x-=Math.floor(e.x);break;case ft:e.x=e.x<0?0:1;break;case pt:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case dt:e.y-=Math.floor(e.y);break;case ft:e.y=e.y<0?0:1;break;case pt:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};xa.DEFAULT_IMAGE=null,xa.DEFAULT_MAPPING=300,xa.DEFAULT_ANISOTROPY=1;var Sa=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=Ei(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ei(this.x,e.x,t.x),this.y=Ei(this.y,e.y,t.y),this.z=Ei(this.z,e.z,t.z),this.w=Ei(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ei(this.x,e,t),this.y=Ei(this.y,e,t),this.z=Ei(this.z,e,t),this.w=Ei(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Ei(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ca=class extends xi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:_t,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Sa(0,0,e,t),this.scissorTest=!1,this.viewport=new Sa(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new xa({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:_t,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new _a(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},wa=class extends Ca{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ta=class extends xa{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=mt,this.minFilter=mt,this.wrapR=ft,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Ea=class extends xa{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=mt,this.minFilter=mt,this.wrapR=ft,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},eo=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/to.setFromMatrixColumn(e,0).length(),i=1/to.setFromMatrixColumn(e,1).length(),a=1/to.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ro,e,io)}lookAt(e,t,n){let r=this.elements;return so.subVectors(e,t),so.lengthSq()===0&&(so.z=1),so.normalize(),ao.crossVectors(n,so),ao.lengthSq()===0&&(Math.abs(n.z)===1?so.x+=1e-4:so.z+=1e-4,so.normalize(),ao.crossVectors(n,so)),ao.normalize(),oo.crossVectors(so,ao),r[0]=ao.x,r[4]=oo.x,r[8]=so.x,r[1]=ao.y,r[5]=oo.y,r[9]=so.y,r[2]=ao.z,r[6]=oo.z,r[10]=so.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],ee=r[7],te=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*ee,i[8]=a*C+o*D+s*j+c*te,i[12]=a*w+o*O+s*M+c*ne,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*ee,i[9]=l*C+u*D+d*j+f*te,i[13]=l*w+u*O+d*M+f*ne,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*ee,i[10]=p*C+m*D+h*j+g*te,i[14]=p*w+m*O+h*M+g*ne,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*ee,i[11]=_*C+v*D+y*j+b*te,i[15]=_*w+v*O+y*M+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=to.set(r[0],r[1],r[2]).length(),o=to.set(r[4],r[5],r[6]).length(),s=to.set(r[8],r[9],r[10]).length();i<0&&(a=-a),no.copy(this);let c=1/a,l=1/o,u=1/s;return no.elements[0]*=c,no.elements[1]*=c,no.elements[2]*=c,no.elements[4]*=l,no.elements[5]*=l,no.elements[6]*=l,no.elements[8]*=u,no.elements[9]*=u,no.elements[10]*=u,t.setFromRotationMatrix(no),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=mi,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=mi,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},to=new H,no=new eo,ro=new H(0,0,0),io=new H(1,1,1),ao=new H,oo=new H,so=new H,co=new eo,lo=new aa,uo=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(Ei(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-Ei(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(Ei(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-Ei(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(Ei(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-Ei(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:z(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return co.makeRotationFromQuaternion(e),this.setFromRotationMatrix(co,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return lo.setFromEuler(this),this.setFromQuaternion(lo,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};uo.DEFAULT_ORDER=`XYZ`;var fo=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},po=0,mo=new H,ho=new aa,go=new eo,_o=new H,vo=new H,yo=new H,bo=new aa,xo=new H(1,0,0),So=new H(0,1,0),Co=new H(0,0,1),wo={type:`added`},To={type:`removed`},Eo={type:`childadded`,child:null},es={type:`childremoved`,child:null},ts=!0,ns=!0,rs=class e extends xi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:po++}),this.uuid=Ti(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new H,n=new uo,r=new aa,i=new H(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new eo},normalMatrix:{value:new U}}),this.matrix=new eo,this.matrixWorld=new eo,this.matrixAutoUpdate=ts,this.matrixWorldAutoUpdate=ns,this.matrixWorldNeedsUpdate=!1,this.layers=new fo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ho.setFromAxisAngle(e,t),this.quaternion.multiply(ho),this}rotateOnWorldAxis(e,t){return ho.setFromAxisAngle(e,t),this.quaternion.premultiply(ho),this}rotateX(e){return this.rotateOnAxis(xo,e)}rotateY(e){return this.rotateOnAxis(So,e)}rotateZ(e){return this.rotateOnAxis(Co,e)}translateOnAxis(e,t){return mo.copy(e).applyQuaternion(this.quaternion),this.position.add(mo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xo,e)}translateY(e){return this.translateOnAxis(So,e)}translateZ(e){return this.translateOnAxis(Co,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(go.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_o.copy(e):_o.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?go.lookAt(vo,_o,this.up):go.lookAt(_o,vo,this.up),this.quaternion.setFromRotationMatrix(go),r&&(go.extractRotation(r.matrixWorld),ho.setFromRotationMatrix(go),this.quaternion.premultiply(ho.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?B(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wo),Eo.child=e,this.dispatchEvent(Eo),Eo.child=null):B(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(To),es.child=e,this.dispatchEvent(es),es.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),go.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),go.multiply(e.parent.matrixWorld)),e.applyMatrix4(go),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wo),Eo.child=e,this.dispatchEvent(Eo),Eo.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,e,yo),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vo,bo,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return yi(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ts}static set DEFAULT_MATRIX_AUTO_UPDATE(e){yi(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ts=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return yi(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ns}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){yi(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ns=e}};rs.DEFAULT_UP=new H(0,1,0);var is=class extends rs{constructor(){super(),this.isGroup=!0,this.type=`Group`}},as={type:`move`},os=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new is,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new is,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new H,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new H),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new is,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new H,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new H,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(as)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new is;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},ss={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},cs={h:0,s:0,l:0},ls={h:0,s:0,l:0};function us(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var W=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=si){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,da.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=da.workingColorSpace){return this.r=e,this.g=t,this.b=n,da.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=da.workingColorSpace){if(e=function(e,t){return(e%t+t)%t}(e,1),t=Ei(t,0,1),n=Ei(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=us(i,r,e+1/3),this.g=us(i,r,e),this.b=us(i,r,e-1/3)}return da.colorSpaceToWorking(this,r),this}setStyle(e,t=si){function n(t){t!==void 0&&parseFloat(t)<1&&z(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:z(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);z(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=si){let n=ss[e.toLowerCase()];return n===void 0?z(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fa(e.r),this.g=fa(e.g),this.b=fa(e.b),this}copyLinearToSRGB(e){return this.r=pa(e.r),this.g=pa(e.g),this.b=pa(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=si){return da.workingToColorSpace(ds.copy(this),e),Math.round(Ei(ds.r*255,0,255))*65536+Math.round(Ei(ds.g*255,0,255))*256+Math.round(Ei(ds.b*255,0,255))}getHexString(e=si){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=da.workingColorSpace){da.workingToColorSpace(ds.copy(this),t);let n=ds.r,r=ds.g,i=ds.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=da.workingColorSpace){return da.workingToColorSpace(ds.copy(this),t),e.r=ds.r,e.g=ds.g,e.b=ds.b,e}getStyle(e=si){da.workingToColorSpace(ds.copy(this),e);let t=ds.r,n=ds.g,r=ds.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(cs),this.setHSL(cs.h+e,cs.s+t,cs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(cs),e.getHSL(ls),cs.s===0&&(cs.h=ls.h),ls.s===0&&(ls.h=cs.h);let n=ea(cs.h,ls.h,t),r=ea(cs.s,ls.s,t),i=ea(cs.l,ls.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ds=new W;W.NAMES=ss;var fs=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new W(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ps=class extends rs{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new uo,this.environmentIntensity=1,this.environmentRotation=new uo,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ms=new H,hs=new H,gs=new H,_s=new H,vs=new H,ys=new H,bs=new H,xs=new H,Ss=new H,Cs=new H,ws=new Sa,Ts=new Sa,Es=new Sa,ec=class e{constructor(e=new H,t=new H,n=new H){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),ms.subVectors(e,t),r.cross(ms);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){ms.subVectors(r,t),hs.subVectors(n,t),gs.subVectors(e,t);let a=ms.dot(ms),o=ms.dot(hs),s=ms.dot(gs),c=hs.dot(hs),l=hs.dot(gs),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,_s)!==null&&_s.x>=0&&_s.y>=0&&_s.x+_s.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,_s)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,_s.x),s.addScaledVector(a,_s.y),s.addScaledVector(o,_s.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ws.setScalar(0),Ts.setScalar(0),Es.setScalar(0),ws.fromBufferAttribute(e,t),Ts.fromBufferAttribute(e,n),Es.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ws,i.x),a.addScaledVector(Ts,i.y),a.addScaledVector(Es,i.z),a}static isFrontFacing(e,t,n,r){return ms.subVectors(n,t),hs.subVectors(e,t),ms.cross(hs).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ms.subVectors(this.c,this.b),hs.subVectors(this.a,this.b),ms.cross(hs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;vs.subVectors(r,n),ys.subVectors(i,n),xs.subVectors(e,n);let s=vs.dot(xs),c=ys.dot(xs);if(s<=0&&c<=0)return t.copy(n);Ss.subVectors(e,r);let l=vs.dot(Ss),u=ys.dot(Ss);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(vs,a);Cs.subVectors(e,i);let f=vs.dot(Cs),p=ys.dot(Cs);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(ys,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return bs.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(bs,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(vs,a).addScaledVector(ys,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},tc=class{constructor(e=new H(1/0,1/0,1/0),t=new H(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(rc.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(rc.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=rc.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,rc):rc.fromBufferAttribute(r,t),rc.applyMatrix4(e.matrixWorld),this.expandByPoint(rc);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ic.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ic.copy(e.boundingBox)),ic.applyMatrix4(e.matrixWorld),this.union(ic)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,rc),rc.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(dc),fc.subVectors(this.max,dc),ac.subVectors(e.a,dc),oc.subVectors(e.b,dc),sc.subVectors(e.c,dc),!gc(hc,ac,oc,sc,fc)))return!1;cc.subVectors(oc,ac),lc.subVectors(sc,oc),uc.subVectors(ac,sc);let t=[0,-cc.z,cc.y,0,-lc.z,lc.y,0,-uc.z,uc.y,cc.z,0,-cc.x,lc.z,0,-lc.x,uc.z,0,-uc.x,-cc.y,cc.x,0,-lc.y,lc.x,0,-uc.y,uc.x,0];return gc(t,ac,oc,sc,fc)?(pc.crossVectors(cc,lc),t=[pc.x,pc.y,pc.z],gc(t,ac,oc,sc,fc)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,rc).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(rc).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(nc[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),nc[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),nc[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),nc[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),nc[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),nc[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),nc[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),nc[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(nc)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},nc=[new H,new H,new H,new H,new H,new H,new H,new H],rc=new H,ic=new tc,ac=new H,oc=new H,sc=new H,cc=new H,lc=new H,uc=new H,dc=new H,fc=new H,pc=new H,mc=new H,hc=[1,0,0,0,1,0,0,0,1];function gc(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){mc.fromArray(e,a);let o=i.x*Math.abs(mc.x)+i.y*Math.abs(mc.y)+i.z*Math.abs(mc.z),s=t.dot(mc),c=n.dot(mc),l=r.dot(mc);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var _c=new H,vc=new V,yc=0,bc=class extends xi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:yc++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=fi,this.updateRanges=[],this.gpuType=Et,this.version=0,this._normalizationScale=e===void 0?void 0:na(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)vc.fromBufferAttribute(this,t),vc.applyMatrix3(e),this.setXY(t,vc.x,vc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)_c.fromBufferAttribute(this,t),_c.applyMatrix3(e),this.setXYZ(t,_c.x,_c.y,_c.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)_c.fromBufferAttribute(this,t),_c.applyMatrix4(e),this.setXYZ(t,_c.x,_c.y,_c.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_c.fromBufferAttribute(this,t),_c.applyNormalMatrix(e),this.setXYZ(t,_c.x,_c.y,_c.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_c.fromBufferAttribute(this,t),_c.transformDirection(e),this.setXYZ(t,_c.x,_c.y,_c.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ra(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ia(e,this.array):Math.round(e*t)}},xc=class extends bc{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Sc=class extends bc{constructor(e,t,n){super(new Uint32Array(e),t,n)}},G=class extends bc{constructor(e,t,n){super(new Float32Array(e),t,n)}},Cc=new tc,wc=new H,Tc=new H,Ec=class{constructor(e=new H,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Cc.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wc.subVectors(e,this.center);let t=wc.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(wc,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Tc.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wc.copy(e.center).add(Tc)),this.expandByPoint(wc.copy(e.center).sub(Tc)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},el=0,tl=new eo,nl=new rs,rl=new H,il=new tc,al=new tc,ol=new H,sl=new H,cl=new H,ll=class e extends xi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:el++}),this.uuid=Ti(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?Sc:xc)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new U().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return tl.makeRotationFromQuaternion(e),this.applyMatrix4(tl),this}rotateX(e){return tl.makeRotationX(e),this.applyMatrix4(tl),this}rotateY(e){return tl.makeRotationY(e),this.applyMatrix4(tl),this}rotateZ(e){return tl.makeRotationZ(e),this.applyMatrix4(tl),this}translate(e,t,n){return tl.makeTranslation(e,t,n),this.applyMatrix4(tl),this}scale(e,t,n){return tl.makeScale(e,t,n),this.applyMatrix4(tl),this}lookAt(e){return nl.lookAt(e),nl.updateMatrix(),this.applyMatrix4(nl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rl).negate(),this.translate(rl.x,rl.y,rl.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new G(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&z(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new tc);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new H(-1/0,-1/0,-1/0),new H(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];il.setFromBufferAttribute(n),this.morphTargetsRelative?(sl.addVectors(this.boundingBox.min,il.min),cl.addVectors(this.boundingBox.max,il.max),this.boundingBox.expandByPoint(sl),this.boundingBox.expandByPoint(cl)):(this.boundingBox.expandByPoint(il.min),this.boundingBox.expandByPoint(il.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&B(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ec);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new H,1/0);else if(e){let n=this.boundingSphere.center;if(il.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];al.setFromBufferAttribute(n),this.morphTargetsRelative?(sl.addVectors(il.min,al.min),cl.addVectors(il.max,al.max),il.expandByPoint(sl),il.expandByPoint(cl)):(il.expandByPoint(al.min),il.expandByPoint(al.max))}il.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)ol.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(ol));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)ol.fromBufferAttribute(a,t),o&&(rl.fromBufferAttribute(e,t),ol.add(rl)),r=Math.max(r,n.distanceToSquared(ol))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&B(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){B(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new bc(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new H,s[e]=new H;let l=new H,u=new H,d=new H,f=new V,p=new V,m=new V,h=new H,g=new H;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new H,b=new H,x=new H,S=new H;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new bc(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new H,i=new H,a=new H,o=new H,s=new H,c=new H,l=new H,u=new H;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ol.fromBufferAttribute(e,t),ol.normalize(),e.setXYZ(t,ol.x,ol.y,ol.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new bc(a,r,i)}if(this.index===null)return z(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},ul=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=fi,this.updateRanges=[],this.version=0,this.uuid=Ti()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=dl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=dl(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function dl(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=Ti()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var fl=new H,pl=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:na(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)fl.fromBufferAttribute(this,t),fl.applyMatrix4(e),this.setXYZ(t,fl.x,fl.y,fl.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)fl.fromBufferAttribute(this,t),fl.applyNormalMatrix(e),this.setXYZ(t,fl.x,fl.y,fl.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)fl.fromBufferAttribute(this,t),fl.transformDirection(e),this.setXYZ(t,fl.x,fl.y,fl.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){_i(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new bc(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){_i(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?ra(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?ia(e,this.data.array):Math.round(e*t)}},ml=new H,hl=new H,gl=new U,_l=class{constructor(e=new H(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=ml.subVectors(n,t).cross(hl.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(ml),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||gl.getNormalMatrix(e),r=this.coplanarPoint(ml).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},vl=0,yl=class extends xi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:vl++}),this.uuid=Ti(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new W(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=di,this.stencilZFail=di,this.stencilZPass=di,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){z(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new W().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new _l().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new V().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new V().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},bl=class extends yl{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new W(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},xl,Sl=new H,Cl=new H,wl=new H,Tl=new V,El=new V,eu=new eo,tu=new H,nu=new H,ru=new H,iu=new V,au=new V,ou=new V,su=class extends rs{constructor(e=new bl){if(super(),this.isSprite=!0,this.type=`Sprite`,xl===void 0){xl=new ll;let e=new ul(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);xl.setIndex([0,1,2,0,2,3]),xl.setAttribute(`position`,new pl(e,3,0,!1)),xl.setAttribute(`uv`,new pl(e,2,3,!1))}this.geometry=xl,this.material=e,this.center=new V(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&B(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),Cl.setFromMatrixScale(this.matrixWorld),eu.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),wl.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Cl.multiplyScalar(-wl.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;cu(tu.set(-.5,-.5,0),wl,a,Cl,r,i),cu(nu.set(.5,-.5,0),wl,a,Cl,r,i),cu(ru.set(.5,.5,0),wl,a,Cl,r,i),iu.set(0,0),au.set(1,0),ou.set(1,1);let o=e.ray.intersectTriangle(tu,nu,ru,!1,Sl);if(o===null&&(cu(nu.set(-.5,.5,0),wl,a,Cl,r,i),au.set(0,1),(o=e.ray.intersectTriangle(tu,ru,nu,!1,Sl))===null))return;let s=e.ray.origin.distanceTo(Sl);s<e.near||s>e.far||t.push({distance:s,point:Sl.clone(),uv:ec.getInterpolation(Sl,tu,nu,ru,iu,au,ou,new V),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function cu(e,t,n,r,i,a){Tl.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?El.copy(Tl):(El.x=a*Tl.x-i*Tl.y,El.y=i*Tl.x+a*Tl.y),e.copy(t),e.x+=El.x,e.y+=El.y,e.applyMatrix4(eu)}var lu=new H,uu=new H,du=new H,fu=new H,pu=class{constructor(e=new H,t=new H(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,lu)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=lu.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(lu.copy(this.origin).addScaledVector(this.direction,t),lu.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){uu.copy(e).add(t).multiplyScalar(.5),du.copy(t).sub(e).normalize(),fu.copy(this.origin).sub(uu);let i=e.distanceTo(t)*.5,a=-this.direction.dot(du),o=fu.dot(this.direction),s=-fu.dot(du),c=fu.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(uu).addScaledVector(du,d),f}intersectSphere(e,t){if(e.radius<0)return null;lu.subVectors(e.center,this.origin);let n=lu.dot(this.direction),r=lu.dot(lu)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,lu)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let ee=S/w,te=C/w,ne=1/w,re=T-ee*D,ie=E-te*D,ae=O-ee*A,oe=k-te*A,se=j-ee*N,ce=M-te*N,P=se*oe-ce*ae,le=re*ce-ie*se,ue=ae*ie-oe*re;if(r){if(P<0||le<0||ue<0)return null}else if((P<0||le<0||ue<0)&&(P>0||le>0||ue>0))return null;let de=P+le+ue;if(de===0)return null;let fe=ne*(P*D+le*A+ue*N);return(de>0?fe<0:fe>0)?null:this.at(fe/de,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},mu=class extends yl{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new W(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new uo,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},hu=new eo,gu=new pu,_u=new Ec,vu=new H,yu=new H,bu=new H,xu=new H,Su=new H,Cu=new H,wu=new H,Tu=new V,Eu=new V,ed=new V,td=new Sa,nd=new Sa,rd=new H,id=new H,K=class extends rs{constructor(e=new ll,t=new mu){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){nd.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(td.fromBufferAttribute(a[e],t),o?nd.addScaledVector(td,r):nd.addScaledVector(td.sub(n),r))}n.add(nd)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_u.copy(n.boundingSphere),_u.applyMatrix4(i),gu.copy(e.ray).recast(e.near),_u.containsPoint(gu.origin)===!1&&(gu.intersectSphere(_u,vu)===null||gu.origin.distanceToSquared(vu)>(e.far-e.near)**2)||(hu.copy(i).invert(),gu.copy(e.ray).applyMatrix4(hu),(n.boundingBox===null||gu.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,gu)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ad(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ad(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ad(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ad(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ad(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,yu),e.getVertexAttribute(`position`,c,bu),e.getVertexAttribute(`position`,l,xu);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;id.copy(s),id.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(id);return c<n.near||c>n.far?null:{distance:c,point:id.clone(),object:e}}(e,t,n,r,yu,bu,xu,rd);if(u){let t=new H;ec.getBarycoord(rd,yu,bu,xu,t),i&&(e.getVertexAttribute(`uv`,s,Tu),e.getVertexAttribute(`uv`,c,Eu),e.getVertexAttribute(`uv`,l,ed),u.uv=new V().addScaledVector(Tu,t.x).addScaledVector(Eu,t.y).addScaledVector(ed,t.z)),a&&(e.getVertexAttribute(`uv1`,s,Tu),e.getVertexAttribute(`uv1`,c,Eu),e.getVertexAttribute(`uv1`,l,ed),u.uv1=new V().addScaledVector(Tu,t.x).addScaledVector(Eu,t.y).addScaledVector(ed,t.z)),o&&(e.getVertexAttribute(`normal`,s,Su),e.getVertexAttribute(`normal`,c,Cu),e.getVertexAttribute(`normal`,l,wu),u.normal=new H().addScaledVector(Su,t.x).addScaledVector(Cu,t.y).addScaledVector(wu,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new H,materialIndex:0};ec.getNormal(yu,bu,xu,n.normal),u.face=n,u.barycoord=t}return u}var od=class extends xa{constructor(e=null,t=1,n=1,r,i,a,o,s,c=mt,l=mt,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},sd=class extends bc{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},cd=new eo,ld=new eo,ud=[],dd=new tc,fd=new eo,pd=new K,md=new Ec,hd=class extends K{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new sd(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,fd)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new tc),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,cd),dd.copy(e.boundingBox).applyMatrix4(cd),this.boundingBox.union(dd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ec),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,cd),md.copy(e.boundingSphere).applyMatrix4(cd),this.boundingSphere.union(md)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(pd.geometry=this.geometry,pd.material=this.material,pd.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),md.copy(this.boundingSphere),md.applyMatrix4(n),e.ray.intersectsSphere(md)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,cd),ld.multiplyMatrices(n,cd),pd.matrixWorld=ld,pd.raycast(e,ud);for(let e=0,n=ud.length;e<n;e++){let n=ud[e];n.instanceId=i,n.object=this,t.push(n)}ud.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new sd(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new od(new Float32Array(r*this.count),r,this.count,fn,Et));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},gd=new Ec,_d=new V(.5,.5),vd=new H,yd=class{constructor(e=new _l,t=new _l,n=new _l,r=new _l,i=new _l,a=new _l){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=mi,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),gd.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),gd.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(gd)}intersectsSprite(e){return gd.center.set(0,0,0),gd.radius=.7071067811865476+_d.distanceTo(e.center),gd.applyMatrix4(e.matrixWorld),this.intersectsSphere(gd)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(vd.x=r.normal.x>0?e.max.x:e.min.x,vd.y=r.normal.y>0?e.max.y:e.min.y,vd.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(vd)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},bd=new eo,xd=class e{constructor(){this.coordinateSystem=mi,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];bd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new yd),n[e].setFromProjectionMatrix(bd,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new yd),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},Sd=class extends xa{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Cd=class extends xa{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},wd=class extends xa{constructor(e,t,n=Tt,r,i,a,o=mt,s=mt,c,l=un,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _a(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Td=class extends wd{constructor(e,t=Tt,n=301,r,i,a=mt,o=mt,s,c=un){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ed=class extends xa{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ef=class e extends ll{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new H;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},tf=class e extends ll{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new H,l=new V;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`normal`,new G(o,3)),this.setAttribute(`uv`,new G(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},nf=class e extends ll{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new H,_=new H,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function _(n){let i=p,a=new V,m=new H,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},rf=class e extends nf{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},af=class e extends ll{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new H,r=new H,i=new H;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new H;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new H;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new H,t=new H,n=new H,r=new H,o=new V,s=new V,c=new V;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new G(i,3)),this.setAttribute(`normal`,new G(i.slice(),3)),this.setAttribute(`uv`,new G(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},of=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){z(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new V:new H);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new H,r=[],i=[],a=[],o=new H,s=new eo;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new H)}i[0]=new H,a[0]=new H;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Ei(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Ei(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},sf=class extends of{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new V){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},cf=class extends sf{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function lf(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var uf=new H,df=new H,ff=new lf,pf=new lf,mf=new lf,hf=class extends of{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new H){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(df.subVectors(n[0],n[1]).add(n[0]),s=df);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(uf.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=uf),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),ff.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),pf.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),mf.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(ff.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),pf.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),mf.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(ff.calc(o),pf.calc(o),mf.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new H().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function gf(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function _f(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function vf(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var yf=class extends of{constructor(e=new V,t=new V,n=new V,r=new V){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(vf(e,n.x,r.x,i.x,a.x),vf(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},bf=class extends of{constructor(e=new H,t=new H,n=new H,r=new H){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new H){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(vf(e,n.x,r.x,i.x,a.x),vf(e,n.y,r.y,i.y,a.y),vf(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},xf=class extends of{constructor(e=new V,t=new V){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new V){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new V){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sf=class extends of{constructor(e=new H,t=new H){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new H){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new H){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Cf=class extends of{constructor(e=new V,t=new V,n=new V){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new V){let n=this.v0,r=this.v1,i=this.v2;return t.set(_f(e,n.x,r.x,i.x),_f(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},wf=class extends of{constructor(e=new H,t=new H,n=new H){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new H){let n=this.v0,r=this.v1,i=this.v2;return t.set(_f(e,n.x,r.x,i.x),_f(e,n.y,r.y,i.y),_f(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Tf=class extends of{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new V){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(gf(a,o.x,s.x,c.x,l.x),gf(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new V().fromArray(n))}return this}},Ef=Object.freeze({__proto__:null,ArcCurve:cf,CatmullRomCurve3:hf,CubicBezierCurve:yf,CubicBezierCurve3:bf,EllipseCurve:sf,LineCurve:xf,LineCurve3:Sf,QuadraticBezierCurve:Cf,QuadraticBezierCurve3:wf,SplineCurve:Tf}),ep=class extends of{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new Ef[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new Ef[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},tp=class extends ep{constructor(e){super(),this.type=`Path`,this.currentPoint=new V,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new xf(this.currentPoint.clone(),new V(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new Cf(this.currentPoint.clone(),new V(e,t),new V(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new yf(this.currentPoint.clone(),new V(e,t),new V(n,r),new V(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new Tf([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new sf(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},np=class extends tp{constructor(e){super(e),this.uuid=Ti(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new tp().fromJSON(n))}return this}};function rp(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ip(e,0,i,n,!0),o=[],s,c,l;if(!a||a.next===a.prev)return o;if(r&&(a=function(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=ip(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&(o.steiner=!0),i.push(hp(o))}i.sort(dp);for(let e=0;e<i.length;e++)n=fp(i[e],n);return n}(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return op(a,o,n,s,c,l,0),o}function ip(e,t,n,r,i){let a;if(i===function(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=Ep(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=Ep(i/r|0,e[i],e[i+1],a);return a&&bp(a,a.next)&&(em(a),a=a.next),a}function ap(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(bp(n,n.next)||yp(n.prev,n,n.next)===0)){if(em(n),(n=t=n.prev)===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function op(e,t,n,r,i,a,o){if(!e)return;!o&&a&&function(e,t,n,r){let i=e;do i.z===0&&(i.z=mp(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,function(e){let t,n=1;do{let r=e,i;e=null;let a=null;for(t=0;r;){t++;let o=r,s=0;for(let e=0;e<n&&(s++,o=o.nextZ);e++);let c=n;for(;s>0||c>0&&o;)s!==0&&(c===0||!o||r.z<=o.z)?(i=r,r=r.nextZ,s--):(i=o,o=o.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;r=o}a.nextZ=null,n*=2}while(t>1);return e}(i)}(e,r,i,a);let s=e;for(;e.prev!==e.next;){let c=e.prev,l=e.next;if(a?cp(e,r,i,a):sp(e))t.push(c.i,e.i,l.i),em(e),e=l.next,s=l.next;else if((e=l)===s){o?o===1?(e=lp(ap(e),t),op(e,t,n,r,i,a,2)):o===2&&up(e,t,n,r,i,a):op(ap(e),t,n,r,i,a,1);break}}}function sp(e){let t=e.prev,n=e.next;if(yp(t,e,n)>=0)return!1;let r=t.x,i=e.x,a=n.x,o=t.y,s=e.y,c=n.y,l=Math.min(r,i,a),u=Math.min(o,s,c),d=Math.max(r,i,a),f=Math.max(o,s,c),p=n.next;for(;p!==t;){if(p.x>=l&&p.x<=d&&p.y>=u&&p.y<=f&&_p(r,o,i,s,a,c,p.x,p.y)&&yp(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function cp(e,t,n,r){let i=e.prev,a=e.next;if(yp(i,e,a)>=0)return!1;let o=i.x,s=e.x,c=a.x,l=i.y,u=e.y,d=a.y,f=Math.min(o,s,c),p=Math.min(l,u,d),m=Math.max(o,s,c),h=Math.max(l,u,d),g=mp(f,p,t,n,r),_=mp(m,h,t,n,r),v=e.prevZ,y=e.nextZ;for(;v&&v.z>=g&&y&&y.z<=_;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&_p(o,l,s,u,c,d,v.x,v.y)&&yp(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&_p(o,l,s,u,c,d,y.x,y.y)&&yp(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=g;){if(v.x>=f&&v.x<=m&&v.y>=p&&v.y<=h&&v!==i&&v!==a&&_p(o,l,s,u,c,d,v.x,v.y)&&yp(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=_;){if(y.x>=f&&y.x<=m&&y.y>=p&&y.y<=h&&y!==i&&y!==a&&_p(o,l,s,u,c,d,y.x,y.y)&&yp(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function lp(e,t){let n=e;do{let r=n.prev,i=n.next.next;!bp(r,i)&&xp(r,n,n.next,i)&&wp(r,i)&&wp(i,r)&&(t.push(r.i,n.i,i.i),em(n),em(n.next),n=e=i),n=n.next}while(n!==e);return ap(n)}function up(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&vp(o,e)){let s=Tp(o,e);o=ap(o,o.next),s=ap(s,s.next),op(o,t,n,r,i,a,0),op(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function dp(e,t){let n=e.x-t.x;return n===0&&(n=e.y-t.y)===0&&(n=(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)),n}function fp(e,t){let n=function(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(bp(e,n))return n;do{if(bp(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}n=n.next}while(n!==t);if(!o)return null;let s=o,c=o.x,l=o.y,u=1/0;n=o;do{if(r>=n.x&&n.x>=c&&r!==n.x&&gp(i<l?r:a,i,c,l,i<l?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);wp(n,e)&&(t<u||t===u&&(n.x>o.x||n.x===o.x&&pp(o,n)))&&(o=n,u=t)}n=n.next}while(n!==s);return o}(e,t);if(!n)return t;let r=Tp(n,e);return ap(r,r.next),ap(n,n.next)}function pp(e,t){return yp(e.prev,e,t.prev)<0&&yp(t.next,e,e.next)<0}function mp(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&0xff00ff,e=(e|e<<4)&0xf0f0f0f,e=(e|e<<2)&858993459,e=(e|e<<1)&0x55555555,t=(t|t<<8)&0xff00ff,t=(t|t<<4)&0xf0f0f0f,t=(t|t<<2)&858993459,t=(t|t<<1)&0x55555555,e|t<<1}function hp(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function gp(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function _p(e,t,n,r,i,a,o,s){return(e!==o||t!==s)&&gp(e,t,n,r,i,a,o,s)}function vp(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!function(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&xp(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}(e,t)&&(wp(e,t)&&wp(t,e)&&function(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}(e,t)&&(yp(e.prev,e,t.prev)||yp(e,t.prev,t))||bp(e,t)&&yp(e.prev,e,e.next)>0&&yp(t.prev,t,t.next)>0)}function yp(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function bp(e,t){return e.x===t.x&&e.y===t.y}function xp(e,t,n,r){let i=Cp(yp(e,t,n)),a=Cp(yp(e,t,r)),o=Cp(yp(n,r,e)),s=Cp(yp(n,r,t));return!!(i!==a&&o!==s||i===0&&Sp(e,n,t)||a===0&&Sp(e,r,t)||o===0&&Sp(n,e,r)||s===0&&Sp(n,t,r))}function Sp(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Cp(e){return e>0?1:e<0?-1:0}function wp(e,t){return yp(e.prev,e,e.next)<0?yp(e,t,e.next)>=0&&yp(e,e.prev,t)>=0:yp(e,t,e.prev)<0||yp(e,e.next,t)<0}function Tp(e,t){let n=tm(e.i,e.x,e.y),r=tm(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Ep(e,t,n,r){let i=tm(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function em(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function tm(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var nm=class{static triangulate(e,t,n=2){return rp(e,t,n)}},rm=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];im(e),am(n,e);let a=e.length;t.forEach(im);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,am(n,t[e]);let o=nm.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function im(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function am(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var om=class e extends ll{constructor(e=new np([new V(.5,.5),new V(-.5,.5),new V(-.5,-.5),new V(.5,-.5)]),t={}){super(),this.type=`ExtrudeGeometry`,this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],i=[];for(let t=0,n=e.length;t<n;t++)a(e[t]);this.setAttribute(`position`,new G(r,3)),this.setAttribute(`uv`,new G(i,2)),this.computeVertexNormals();function a(e){let a=[],o=t.curveSegments===void 0?12:t.curveSegments,s=t.steps===void 0?1:t.steps,c=t.depth===void 0?1:t.depth,l=t.bevelEnabled===void 0||t.bevelEnabled,u=t.bevelThickness===void 0?.2:t.bevelThickness,d=t.bevelSize===void 0?u-.1:t.bevelSize,f=t.bevelOffset===void 0?0:t.bevelOffset,p=t.bevelSegments===void 0?3:t.bevelSegments,m=t.extrudePath,h=t.UVGenerator===void 0?sm:t.UVGenerator,g,_=!1,v,y,b,x;if(m){g=m.getSpacedPoints(s),_=!0,l=!1;let e=m.isCatmullRomCurve3?m.closed:!1;v=m.computeFrenetFrames(s,e),y=new H,b=new H,x=new H}l||(f=d=u=p=0);let S=e.extractPoints(o),C=S.shape,w=S.holes;rm.isClockWise(C)||(C=C.reverse());for(let e=0,t=w.length;e<t;e++){let t=w[e];rm.isClockWise(t)&&(w[e]=t.reverse())}function T(e){let t=e[0];for(let n=1;n<=e.length;n++){let r=n%e.length,i=e[r],a=i.x-t.x,o=i.y-t.y,s=a*a+o*o,c=Math.max(Math.abs(i.x),Math.abs(i.y),Math.abs(t.x),Math.abs(t.y));s<=10000000000000001e-36*c*c?(e.splice(r,1),n--):t=i}}T(C),w.forEach(T);let E=w.length,D=C;for(let e=0;e<E;e++){let t=w[e];C=C.concat(t)}function O(e,t,n){return t||B(`ExtrudeGeometry: vec does not exist`),e.clone().addScaledVector(t,n)}let k=C.length;function A(e,t,n){let r,i,a,o=e.x-t.x,s=e.y-t.y,c=n.x-e.x,l=n.y-e.y,u=o*o+s*s,d=o*l-s*c;if(Math.abs(d)>2**-52){let d=Math.sqrt(u),f=Math.sqrt(c*c+l*l),p=t.x-s/d,m=t.y+o/d,h=n.x-l/f,g=n.y+c/f,_=((h-p)*l-(g-m)*c)/(o*l-s*c);r=p+o*_-e.x,i=m+s*_-e.y;let v=r*r+i*i;if(v<=2)return new V(r,i);a=Math.sqrt(v/2)}else{let e=!1;o>2**-52?c>2**-52&&(e=!0):o<-(2**-52)?c<-(2**-52)&&(e=!0):Math.sign(s)===Math.sign(l)&&(e=!0),e?(r=-s,i=o,a=Math.sqrt(u)):(r=o,i=s,a=Math.sqrt(u/2))}return new V(r/a,i/a)}let j=[];for(let e=0,t=D.length,n=t-1,r=e+1;e<t;e++,n++,r++)n===t&&(n=0),r===t&&(r=0),j[e]=A(D[e],D[n],D[r]);let M=[],N,ee=j.concat();for(let e=0,t=E;e<t;e++){let t=w[e];N=[];for(let e=0,n=t.length,r=n-1,i=e+1;e<n;e++,r++,i++)r===n&&(r=0),i===n&&(i=0),N[e]=A(t[e],t[r],t[i]);M.push(N),ee=ee.concat(N)}let te;if(p===0)te=rm.triangulateShape(D,w);else{let e=[],t=[];for(let n=0;n<p;n++){let r=n/p,i=u*Math.cos(r*Math.PI/2),a=d*Math.sin(r*Math.PI/2)+f;for(let t=0,n=D.length;t<n;t++){let n=O(D[t],j[t],a);ae(n.x,n.y,-i),r===0&&e.push(n)}for(let e=0,n=E;e<n;e++){let n=w[e];N=M[e];let o=[];for(let e=0,t=n.length;e<t;e++){let t=O(n[e],N[e],a);ae(t.x,t.y,-i),r===0&&o.push(t)}r===0&&t.push(o)}}te=rm.triangulateShape(e,t)}let ne=te.length,re=d+f;for(let e=0;e<k;e++){let t=l?O(C[e],ee[e],re):C[e];_?(b.copy(v.normals[0]).multiplyScalar(t.x),y.copy(v.binormals[0]).multiplyScalar(t.y),x.copy(g[0]).add(b).add(y),ae(x.x,x.y,x.z)):ae(t.x,t.y,0)}for(let e=1;e<=s;e++)for(let t=0;t<k;t++){let n=l?O(C[t],ee[t],re):C[t];_?(b.copy(v.normals[e]).multiplyScalar(n.x),y.copy(v.binormals[e]).multiplyScalar(n.y),x.copy(g[e]).add(b).add(y),ae(x.x,x.y,x.z)):ae(n.x,n.y,c/s*e)}for(let e=p-1;e>=0;e--){let t=e/p,n=u*Math.cos(t*Math.PI/2),r=d*Math.sin(t*Math.PI/2)+f;for(let e=0,t=D.length;e<t;e++){let t=O(D[e],j[e],r);ae(t.x,t.y,c+n)}for(let e=0,t=w.length;e<t;e++){let t=w[e];N=M[e];for(let e=0,i=t.length;e<i;e++){let i=O(t[e],N[e],r);_?ae(i.x,i.y+g[s-1].y,g[s-1].x+n):ae(i.x,i.y,c+n)}}}(function(){let e=r.length/3;if(l){let e=0,t=k*e;for(let e=0;e<ne;e++){let n=te[e];oe(n[2]+t,n[1]+t,n[0]+t)}e=s+p*2,t=k*e;for(let e=0;e<ne;e++){let n=te[e];oe(n[0]+t,n[1]+t,n[2]+t)}}else{for(let e=0;e<ne;e++){let t=te[e];oe(t[2],t[1],t[0])}for(let e=0;e<ne;e++){let t=te[e];oe(t[0]+k*s,t[1]+k*s,t[2]+k*s)}}n.addGroup(e,r.length/3-e,0)})(),function(){let e=r.length/3,t=0;ie(D,t),t+=D.length;for(let e=0,n=w.length;e<n;e++){let n=w[e];ie(n,t),t+=n.length}n.addGroup(e,r.length/3-e,1)}();function ie(e,t){let n=e.length;for(;--n>=0;){let r=n,i=n-1;i<0&&(i=e.length-1);for(let e=0,n=s+p*2;e<n;e++){let n=k*e,a=k*(e+1);se(t+r+n,t+i+n,t+i+a,t+r+a)}}}function ae(e,t,n){a.push(e),a.push(t),a.push(n)}function oe(e,t,i){ce(e),ce(t),ce(i);let a=r.length/3,o=h.generateTopUV(n,r,a-3,a-2,a-1);P(o[0]),P(o[1]),P(o[2])}function se(e,t,i,a){ce(e),ce(t),ce(a),ce(t),ce(i),ce(a);let o=r.length/3,s=h.generateSideWallUV(n,r,o-6,o-3,o-2,o-1);P(s[0]),P(s[1]),P(s[3]),P(s[1]),P(s[2]),P(s[3])}function ce(e){r.push(a[e*3+0]),r.push(a[e*3+1]),r.push(a[e*3+2])}function P(e){i.push(e.x),i.push(e.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t,n){if(n.shapes=[],Array.isArray(e))for(let t=0,r=e.length;t<r;t++){let r=e[t];n.shapes.push(r.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},t),t.extrudePath!==void 0&&(n.options.extrudePath=t.extrudePath.toJSON()),n}(this.parameters.shapes,this.parameters.options,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Ef[i.type]().fromJSON(i)),new e(r,t.options)}},sm={generateTopUV:function(e,t,n,r,i){let a=t[n*3],o=t[n*3+1],s=t[r*3],c=t[r*3+1],l=t[i*3],u=t[i*3+1];return[new V(a,o),new V(s,c),new V(l,u)]},generateSideWallUV:function(e,t,n,r,i,a){let o=t[n*3],s=t[n*3+1],c=t[n*3+2],l=t[r*3],u=t[r*3+1],d=t[r*3+2],f=t[i*3],p=t[i*3+1],m=t[i*3+2],h=t[a*3],g=t[a*3+1],_=t[a*3+2];return Math.abs(s-u)<Math.abs(o-l)?[new V(o,1-c),new V(l,1-d),new V(f,1-m),new V(h,1-_)]:[new V(s,1-c),new V(u,1-d),new V(p,1-m),new V(g,1-_)]}},cm=class e extends af{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},lm=class e extends ll{constructor(e=[new V(0,-.5),new V(.5,0),new V(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=Ei(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new H,d=new V,f=new H,p=new H,m=new H,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new G(a,3)),this.setAttribute(`uv`,new G(o,2)),this.setAttribute(`normal`,new G(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},um=class e extends ll{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},dm=class e extends ll{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new H,p=new V;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new G(s,3)),this.setAttribute(`normal`,new G(c,3)),this.setAttribute(`uv`,new G(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},fm=class e extends ll{constructor(e=new np([new V(0,.5),new V(-.5,-.5),new V(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new G(r,3)),this.setAttribute(`normal`,new G(i,3)),this.setAttribute(`uv`,new G(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;rm.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];rm.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=rm.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return function(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}(this.parameters.shapes,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}},pm=class e extends ll{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new H,d=new H,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new G(p,3)),this.setAttribute(`normal`,new G(m,3)),this.setAttribute(`uv`,new G(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},mm=class e extends ll{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new H,f=new H,p=new H;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new G(c,3)),this.setAttribute(`normal`,new G(l,3)),this.setAttribute(`uv`,new G(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},hm=class e extends ll{constructor(e=new wf(new H(-1,-1,0),new H(-1,1,0),new H(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new H,s=new H,c=new V,l=new H,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new G(u,3)),this.setAttribute(`normal`,new G(d,3)),this.setAttribute(`uv`,new G(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this.tangents=e.tangents,this.normals=e.normals,this.binormals=e.binormals,this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new Ef[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function gm(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(vm(i))i.isRenderTargetTexture?(z(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(vm(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function _m(e){let t={};for(let n=0;n<e.length;n++){let r=gm(e[n]);for(let e in r)t[e]=r[e]}return t}function vm(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function ym(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:da.workingColorSpace}var bm={clone:gm,merge:_m},xm=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Cm=class extends yl{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=xm,this.fragmentShader=Sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=gm(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new W().setHex(r.value);break;case`v2`:this.uniforms[n].value=new V().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Sa().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new eo().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},wm=class extends Cm{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Tm=class extends yl{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new W(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new W(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new V(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new uo,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Em=class extends Tm{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new V(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new W(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new W(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new W(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return Ei(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return yi(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){yi(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},eh=class extends yl{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=oi,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},th=class extends yl{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function nh(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function rh(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var ih=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ah=class extends ih{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ri,endingEnd:ri}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ii:i=e,o=2*t-n;break;case ai:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ii:a=e,s=2*n-t;break;case ai:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},oh=class extends ih{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},sh=class extends ih{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},ch=class extends ih{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=dh(n,t,g,y,r);i[p]=lh(x,o,_,b,m)}return i}};function lh(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function uh(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function dh(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=lh(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=uh(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var fh=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=nh(t,this.TimeBufferType),this.values=nh(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:nh(e.times,Array),values:nh(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),rh(e.settings)&&(n.settings={inTangents:nh(e.settings.inTangents,Array),outTangents:nh(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new sh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new oh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ah(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new ch(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Er:t=this.InterpolantFactoryMethodDiscrete;break;case ei:t=this.InterpolantFactoryMethodLinear;break;case ti:t=this.InterpolantFactoryMethodSmooth;break;case ni:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return z(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Er;case this.InterpolantFactoryMethodLinear:return ei;case this.InterpolantFactoryMethodSmooth:return ti;case this.InterpolantFactoryMethodBezier:return ni}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;rh(this.settings)&&(ph(this.settings.inTangents,e),ph(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;rh(this.settings)&&(mh(this.settings.inTangents,e),mh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(B(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(B(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){B(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){B(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){B(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ti,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,rh(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function ph(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function mh(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}fh.prototype.ValueTypeName=``,fh.prototype.TimeBufferType=Float32Array,fh.prototype.ValueBufferType=Float32Array,fh.prototype.DefaultInterpolation=ei;var hh=class extends fh{constructor(e,t,n){super(e,t,n)}};hh.prototype.ValueTypeName=`bool`,hh.prototype.ValueBufferType=Array,hh.prototype.DefaultInterpolation=Er,hh.prototype.InterpolantFactoryMethodLinear=void 0,hh.prototype.InterpolantFactoryMethodSmooth=void 0;var gh=class extends fh{constructor(e,t,n,r){super(e,t,n,r)}};gh.prototype.ValueTypeName=`color`;var _h=class extends fh{constructor(e,t,n,r){super(e,t,n,r)}};_h.prototype.ValueTypeName=`number`;var vh=class extends ih{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)aa.slerpFlat(i,0,a,c-o,a,c,s);return i}},yh=class extends fh{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new vh(this.times,this.values,this.getValueSize(),e)}};yh.prototype.ValueTypeName=`quaternion`,yh.prototype.InterpolantFactoryMethodSmooth=void 0;var bh=class extends fh{constructor(e,t,n){super(e,t,n)}};bh.prototype.ValueTypeName=`string`,bh.prototype.ValueBufferType=Array,bh.prototype.DefaultInterpolation=Er,bh.prototype.InterpolantFactoryMethodLinear=void 0,bh.prototype.InterpolantFactoryMethodSmooth=void 0;var xh=class extends fh{constructor(e,t,n,r){super(e,t,n,r)}};xh.prototype.ValueTypeName=`vector`;var Sh=class extends rs{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new W(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Ch=class extends Sh{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(rs.DEFAULT_UP),this.updateMatrix(),this.groundColor=new W(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},wh=new eo,Th=new H,Eh=new H,eg=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new V(512,512),this.mapType=bt,this.map=null,this.mapPass=null,this.matrix=new eo,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yd,this._frameExtents=new V(1,1),this._viewportCount=1,this._viewports=[new Sa(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Th.setFromMatrixPosition(e.matrixWorld),t.position.copy(Th),Eh.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Eh),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){wh.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(wh,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(wh)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},tg=new H,ng=new aa,rg=new H,ig=class extends rs{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new eo,this.projectionMatrix=new eo,this.projectionMatrixInverse=new eo,this.coordinateSystem=mi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(tg,ng,rg),rg.x===1&&rg.y===1&&rg.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(tg,ng,rg.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(tg,ng,rg),rg.x===1&&rg.y===1&&rg.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(tg,ng,rg.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},ag=new H,og=new V,sg=new V,cg=class extends ig{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=wi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ci*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return wi*2*Math.atan(Math.tan(Ci*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ag.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ag.x,ag.y).multiplyScalar(-e/ag.z),ag.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ag.x,ag.y).multiplyScalar(-e/ag.z)}getViewSize(e,t){return this.getViewBounds(e,og,sg),t.subVectors(sg,og)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ci*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},lg=class extends ig{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},ug=class extends eg{constructor(){super(new lg(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},dg=class extends Sh{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(rs.DEFAULT_UP),this.updateMatrix(),this.target=new rs,this.shadow=new ug}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},fg=class extends ll{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},pg=-90,mg=1,hg=class extends rs{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new cg(pg,mg,e,t);r.layers=this.layers,this.add(r);let i=new cg(pg,mg,e,t);i.layers=this.layers,this.add(i);let a=new cg(pg,mg,e,t);a.layers=this.layers,this.add(a);let o=new cg(pg,mg,e,t);o.layers=this.layers,this.add(o);let s=new cg(pg,mg,e,t);s.layers=this.layers,this.add(s);let c=new cg(pg,mg,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},gg=class extends cg{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},_g=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=vg.bind(this),e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?performance.now():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function vg(){this._document.hidden===!1&&this.reset()}var yg=RegExp(`[\\[\\]\\.:\\/]`,`g`),bg=`[^\\[\\]\\.:\\/]`,xg=`((?:WC+[\\/:])*)`.replace(`WC`,bg),Sg=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,bg),Cg=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,bg),wg=RegExp(`^`+xg+`([^\\[\\]:\\/]+)?`+Sg+Cg+`$`),Tg=[`material`,`materials`,`bones`,`map`],Eg=[`__proto__`,`constructor`,`prototype`],e_=class{constructor(e,t,n){let r=n||t_.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},t_=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(yg,``)}static parseTrackName(e){let t=wg.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Tg.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(Eg.includes(r)||Eg.includes(n.objectIndex)||Eg.includes(i)||Eg.includes(a)){B(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){B(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){B(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){B(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){B(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){B(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){B(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){B(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};t_.Composite=e_,t_.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},t_.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},t_.prototype.GetterByBindingType=[t_.prototype._getValue_direct,t_.prototype._getValue_array,t_.prototype._getValue_arrayElement,t_.prototype._getValue_toArray],t_.prototype.SetterByBindingTypeAndVersioning=[[t_.prototype._setValue_direct,t_.prototype._setValue_direct_setNeedsUpdate,t_.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[t_.prototype._setValue_array,t_.prototype._setValue_array_setNeedsUpdate,t_.prototype._setValue_array_setMatrixWorldNeedsUpdate],[t_.prototype._setValue_arrayElement,t_.prototype._setValue_arrayElement_setNeedsUpdate,t_.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[t_.prototype._setValue_fromArray,t_.prototype._setValue_fromArray_setNeedsUpdate,t_.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var n_=new eo,r_=class{constructor(e,t,n=0,r=1/0){this.ray=new pu(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new fo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):B(`Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return n_.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(n_),this}intersectObject(e,t=!0,n=[]){return a_(e,this,n,t),n.sort(i_),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)a_(e[r],this,n,t);return n.sort(i_),n}};function i_(e,t){return e.distance-t.distance}function a_(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)a_(r[e],t,n,!0)}}function o_(e,t,n,r){let i=function(e){switch(e){case bt:case xt:return{byteLength:1,components:1};case Ct:case St:case en:return{byteLength:2,components:1};case tn:case nn:return{byteLength:2,components:4};case Tt:case wt:case Et:return{byteLength:4,components:1};case an:case on:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case sn:return e*t;case fn:case pn:return e*t/i.components*i.byteLength;case mn:case hn:return e*t*2/i.components*i.byteLength;case cn:return e*t*3/i.components*i.byteLength;case ln:case gn:return e*t*4/i.components*i.byteLength;case _n:case vn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case yn:case bn:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Sn:case wn:return Math.max(e,16)*Math.max(t,8)/4;case xn:case Cn:return Math.max(e,8)*Math.max(t,8)/2;case Tn:case En:case tr:case nr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case er:case rr:case ir:case ar:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case or:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case sr:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case cr:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case lr:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case ur:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case dr:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case fr:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case pr:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case mr:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case hr:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case gr:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case _r:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case vr:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case yr:case br:case xr:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Sr:case Cr:return Math.ceil(e/4)*Math.ceil(t/4)*8;case wr:case Tr:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}(class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}}),typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?z(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function s_(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function c_(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var l_={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},u_=class extends wa{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Sd(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new ef(5,5,5),i=new Cm({name:`CubemapFromEquirect`,uniforms:gm(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new K(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=_t),new hg(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},d_=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new hg(1,10,null),this._boxMesh=new K(new ef(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=h_(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=m_(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=h_(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=m_(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function f_(e,t,n){return new u_(e,{minFilter:yt,generateMipmaps:t,type:en,colorSpace:ci,depthBuffer:n})}function p_(e,t,n){return new Cm({name:e,uniforms:t,vertexShader:l_.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function m_(e){return p_(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function h_(e){return p_(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var g_=256,__=256,v_=512,y_=class{constructor(e){this._cubeMapGenerator=new d_(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(ta(6/i),16),g_),o=Math.min(2*a,__),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=f_(a,!1,!1),n.texture.minFilter=_t);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=p_(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(ta(n),__),v_);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=f_(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},q={common:{diffuse:{value:new W(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new U}},envmap:{envMap:{value:null},envMapRotation:{value:new U},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new U}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new U}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new U},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new U},normalScale:{value:new V(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new U},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new U}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new U}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new U}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new W(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new W(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0},uvTransform:{value:new U}},sprite:{diffuse:{value:new W(0xffffff)},opacity:{value:1},center:{value:new V(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new U},alphaMap:{value:null},alphaMapTransform:{value:new U},alphaTest:{value:0}}},b_={basic:{uniforms:_m([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.fog]),vertexShader:l_.meshbasic_vert,fragmentShader:l_.meshbasic_frag},lambert:{uniforms:_m([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new W(0)},envMapIntensity:{value:1}}]),vertexShader:l_.meshlambert_vert,fragmentShader:l_.meshlambert_frag},phong:{uniforms:_m([q.common,q.specularmap,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.fog,q.lights,{emissive:{value:new W(0)},specular:{value:new W(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:l_.meshphong_vert,fragmentShader:l_.meshphong_frag},standard:{uniforms:_m([q.common,q.envmap,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.roughnessmap,q.metalnessmap,q.fog,q.lights,{emissive:{value:new W(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:l_.meshphysical_vert,fragmentShader:l_.meshphysical_frag},toon:{uniforms:_m([q.common,q.aomap,q.lightmap,q.emissivemap,q.bumpmap,q.normalmap,q.displacementmap,q.gradientmap,q.fog,q.lights,{emissive:{value:new W(0)}}]),vertexShader:l_.meshtoon_vert,fragmentShader:l_.meshtoon_frag},matcap:{uniforms:_m([q.common,q.bumpmap,q.normalmap,q.displacementmap,q.fog,{matcap:{value:null}}]),vertexShader:l_.meshmatcap_vert,fragmentShader:l_.meshmatcap_frag},points:{uniforms:_m([q.points,q.fog]),vertexShader:l_.points_vert,fragmentShader:l_.points_frag},dashed:{uniforms:_m([q.common,q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:l_.linedashed_vert,fragmentShader:l_.linedashed_frag},depth:{uniforms:_m([q.common,q.displacementmap]),vertexShader:l_.depth_vert,fragmentShader:l_.depth_frag},normal:{uniforms:_m([q.common,q.bumpmap,q.normalmap,q.displacementmap,{opacity:{value:1}}]),vertexShader:l_.meshnormal_vert,fragmentShader:l_.meshnormal_frag},sprite:{uniforms:_m([q.sprite,q.fog]),vertexShader:l_.sprite_vert,fragmentShader:l_.sprite_frag},background:{uniforms:{uvTransform:{value:new U},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:l_.background_vert,fragmentShader:l_.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new U}},vertexShader:l_.backgroundCube_vert,fragmentShader:l_.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:l_.cube_vert,fragmentShader:l_.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:l_.equirect_vert,fragmentShader:l_.equirect_frag},distance:{uniforms:_m([q.common,q.displacementmap,{referencePosition:{value:new H},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:l_.distance_vert,fragmentShader:l_.distance_frag},shadow:{uniforms:_m([q.lights,q.fog,{color:{value:new W(0)},opacity:{value:1}}]),vertexShader:l_.shadow_vert,fragmentShader:l_.shadow_frag}};b_.physical={uniforms:_m([b_.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new U},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new U},clearcoatNormalScale:{value:new V(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new U},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new U},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new U},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new U},sheen:{value:0},sheenColor:{value:new W(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new U},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new U},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new U},transmissionSamplerSize:{value:new V},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new U},attenuationDistance:{value:0},attenuationColor:{value:new W(0)},specularColor:{value:new W(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new U},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new U},anisotropyVector:{value:new V},anisotropyMap:{value:null},anisotropyMapTransform:{value:new U}}]),vertexShader:l_.meshphysical_vert,fragmentShader:l_.meshphysical_frag};var x_={r:0,b:0,g:0},S_=new eo,C_=new U;C_.set(-1,0,0,0,1,0,0,0,1);function w_(e,t,n,r,i,a){let o=new W(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new y_(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(x_,ym(e)),n.buffers.color.setClear(x_.r,x_.g,x_.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new K(new ef(1,1,1),new Cm({name:`BackgroundCubeMaterial`,uniforms:gm(b_.backgroundCube.uniforms),vertexShader:b_.backgroundCube.vertexShader,fragmentShader:b_.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(S_.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(C_),l.material.toneMapped=da.getTransfer(i.colorSpace)!==ui,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new K(new um(2,2),new Cm({name:`BackgroundMaterial`,uniforms:gm(b_.background.uniforms),vertexShader:b_.background.vertexShader,fragmentShader:b_.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=da.getTransfer(i.colorSpace)!==ui,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function T_(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function E_(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function e1(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(z(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function t1(e){let t=this,n=null,r=0,i=!1,a=!1,o=new _l,s=new U,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var n1=256,r1=3,i1=20,a1=256,o1=16,s1=3,c1=new H,l1=new W,u1=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new d_(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=c1}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(l1));let h=new hg(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(n1,ta(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?n1:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=f_(e,!1,!1),n=Math.log2(e)-r1;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=f_(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=p_(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${a1}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=p_(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:o1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/o1);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-s1)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(a1*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=p_(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${i1}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function d1(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new u1(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new u1(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new u_(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function f1(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&yi(`WebGLRenderer: `+e+` extension not supported.`),t}}}function p1(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?Sc:xc)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function m1(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function h1(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:B(`WebGLInfo: Unknown draw mode:`,r)}}}}function g1(e,t,n){let r=new WeakMap,i=new Sa;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new Ta(h,p,m,u);g.type=Et,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new V(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function _1(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var v1={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function y1(e,t,n,r,i,a){let o=new wa(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ll;u.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new G([0,2,0,0,2,0],2));let d=new wm({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new K(u,d),p=new lg(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new wa(t,n,{type:en,depthBuffer:!1,stencilBuffer:!1}),c=new wa(t,n,{type:en,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new wd(t,n),a===!0&&(l.format=dn,l.type=rn)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},da.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=v1[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var b1=new xa,x1=new wd(1,1),S1=new Td(1),C1=new Ta,w1=new Ea,T1=new Sd,E1=[],e0=[],t0=new Float32Array(16),n0=new Float32Array(9),r0=new Float32Array(4);function i0(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=E1[i];if(a===void 0&&(a=new Float32Array(i),E1[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function a0(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function o0(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function s0(e,t){let n=e0[t];n===void 0&&(n=new Int32Array(t),e0[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function c0(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function l0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(a0(n,t))return;e.uniform2fv(this.addr,t),o0(n,t)}}function u0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(a0(n,t))return;e.uniform3fv(this.addr,t),o0(n,t)}}function d0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(a0(n,t))return;e.uniform4fv(this.addr,t),o0(n,t)}}function f0(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(a0(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),o0(n,t)}else{if(a0(n,r))return;r0.set(r),e.uniformMatrix2fv(this.addr,!1,r0),o0(n,r)}}function p0(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(a0(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),o0(n,t)}else{if(a0(n,r))return;n0.set(r),e.uniformMatrix3fv(this.addr,!1,n0),o0(n,r)}}function m0(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(a0(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),o0(n,t)}else{if(a0(n,r))return;t0.set(r),e.uniformMatrix4fv(this.addr,!1,t0),o0(n,r)}}function h0(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function g0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(a0(n,t))return;e.uniform2iv(this.addr,t),o0(n,t)}}function _0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(a0(n,t))return;e.uniform3iv(this.addr,t),o0(n,t)}}function v0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(a0(n,t))return;e.uniform4iv(this.addr,t),o0(n,t)}}function y0(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function b0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(a0(n,t))return;e.uniform2uiv(this.addr,t),o0(n,t)}}function x0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(a0(n,t))return;e.uniform3uiv(this.addr,t),o0(n,t)}}function S0(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(a0(n,t))return;e.uniform4uiv(this.addr,t),o0(n,t)}}function C0(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function w0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?C0(x1):b1,n.setTexture2D(t||a,i)}function T0(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||w1,i)}function E0(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?C0(S1):T1,n.setTextureCube(t||a,i)}function ev(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||C1,i)}function tv(e,t){e.uniform1fv(this.addr,t)}function nv(e,t){let n=i0(t,this.size,2);e.uniform2fv(this.addr,n)}function rv(e,t){let n=i0(t,this.size,3);e.uniform3fv(this.addr,n)}function iv(e,t){let n=i0(t,this.size,4);e.uniform4fv(this.addr,n)}function av(e,t){let n=i0(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ov(e,t){let n=i0(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function sv(e,t){let n=i0(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cv(e,t){e.uniform1iv(this.addr,t)}function lv(e,t){e.uniform2iv(this.addr,t)}function uv(e,t){e.uniform3iv(this.addr,t)}function dv(e,t){e.uniform4iv(this.addr,t)}function fv(e,t){e.uniform1uiv(this.addr,t)}function pv(e,t){e.uniform2uiv(this.addr,t)}function mv(e,t){e.uniform3uiv(this.addr,t)}function hv(e,t){e.uniform4uiv(this.addr,t)}function gv(e,t,n){let r=this.cache,i=t.length,a=s0(n,i),o;a0(r,a)||(e.uniform1iv(this.addr,a),o0(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?C0(x1):b1;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function _v(e,t,n){let r=this.cache,i=t.length,a=s0(n,i);a0(r,a)||(e.uniform1iv(this.addr,a),o0(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||w1,a[e])}function vv(e,t,n){let r=this.cache,i=t.length,a=s0(n,i),o;a0(r,a)||(e.uniform1iv(this.addr,a),o0(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?C0(S1):T1;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function yv(e,t,n){let r=this.cache,i=t.length,a=s0(n,i);a0(r,a)||(e.uniform1iv(this.addr,a),o0(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||C1,a[e])}var bv=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return c0;case 35664:return l0;case 35665:return u0;case 35666:return d0;case 35674:return f0;case 35675:return p0;case 35676:return m0;case 5124:case 35670:return h0;case 35667:case 35671:return g0;case 35668:case 35672:return _0;case 35669:case 35673:return v0;case 5125:return y0;case 36294:return b0;case 36295:return x0;case 36296:return S0;case 35678:case 36198:case 36298:case 36306:case 35682:return w0;case 35679:case 36299:case 36307:return T0;case 35680:case 36300:case 36308:case 36293:return E0;case 36289:case 36303:case 36311:case 36292:return ev}}(t.type)}},xv=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return tv;case 35664:return nv;case 35665:return rv;case 35666:return iv;case 35674:return av;case 35675:return ov;case 35676:return sv;case 5124:case 35670:return cv;case 35667:case 35671:return lv;case 35668:case 35672:return uv;case 35669:case 35673:return dv;case 5125:return fv;case 36294:return pv;case 36295:return mv;case 36296:return hv;case 35678:case 36198:case 36298:case 36306:case 35682:return gv;case 35679:case 36299:case 36307:return _v;case 35680:case 36300:case 36308:case 36293:return vv;case 36289:case 36303:case 36311:case 36292:return yv}}(t.type)}},Sv=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Cv=/(\w+)(\])?(\[|\.)?/g;function wv(e,t){e.seq.push(t),e.map[t.id]=t}function Tv(e,t,n){let r=e.name,i=r.length;for(Cv.lastIndex=0;;){let a=Cv.exec(r),o=Cv.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){wv(n,l===void 0?new bv(s,e,t):new xv(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Sv(s),wv(n,e)),n=e}}}var Ev=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Tv(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ey(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ty=37297,ny=0,ry=new U;function iy(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var ay={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},oy=new H;function sy(e){return e!==``}function cy(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ly(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var uy=/^[ \t]*#include +<([\w\d./]+)>/gm;function dy(e){return e.replace(uy,fy)}function fy(e,t){let n=l_[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return dy(n)}var py=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function my(e){return e.replace(py,hy)}function hy(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function gy(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var _y={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},vy={302:`ENVMAP_MODE_REFRACTION`},yy={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function by(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return _y[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:vy[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:yy[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(sy).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(sy).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(sy).join(`
`)).length>0&&(g+=`
`)):(h=[gy(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(sy).join(`
`),g=[gy(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:l_.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=ay[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,l_.colorspace_pars_fragment,function(e,t){let n=function(e){da._getMatrix(ry,da.workingColorSpace,e);let t=`mat3( ${ry.elements.map(e=>e.toFixed(4))} )`;switch(da.getTransfer(e)){case li:return[t,`LinearTransferOETF`];case ui:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(da.getLuminanceCoefficients(oy),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${oy.x.toFixed(4)}, ${oy.y.toFixed(4)}, ${oy.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(sy).join(`
`)),o=dy(o),o=cy(o,n),o=ly(o,n),s=dy(s),s=cy(s,n),s=ly(s,n),o=my(o),s=my(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=ey(i,i.VERTEX_SHADER,v),x=ey(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=iy(i,b,`vertex`),n=iy(i,x,`fragment`);B(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Ev(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ty)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ny++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var xy=0,Sy=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Cy(e),t.set(e,n)),n}},Cy=class{constructor(e){this.id=xy++,this.code=e,this.usedTimes=0}};function wy(e,t,n,r,i,a){let o=new fo,s=new Sy,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=b_[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),M=e.state.buffers.depth.getReversed(),N=m.isInstancedMesh===!0,ee=m.isBatchedMesh===!0,te=!!i.map,ne=!!i.matcap,re=!!x,ie=re&&x.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,P=!!i.displacementMap,le=!!i.emissiveMap,ue=!!i.metalnessMap,de=!!i.roughnessMap,fe=i.anisotropy>0,pe=i.clearcoat>0,me=i.diffuseRoughness>0,he=i.dispersion>0,ge=i.retroreflectivity>0,_e=i.iridescence>0,ve=i.sheen>0,ye=i.transmission>0,be=fe&&!!i.anisotropyMap,xe=pe&&!!i.clearcoatMap,Se=pe&&!!i.clearcoatNormalMap,Ce=pe&&!!i.clearcoatRoughnessMap,F=me&&!!i.diffuseRoughnessMap,we=_e&&!!i.iridescenceMap,Te=_e&&!!i.iridescenceThicknessMap,Ee=ve&&!!i.sheenColorMap,I=ve&&!!i.sheenRoughnessMap,et=!!i.specularMap,L=!!i.specularColorMap,R=!!i.specularIntensityMap,tt=ye&&!!i.transmissionMap,nt=ye&&!!i.thicknessMap,rt=!!i.gradientMap,it=!!i.alphaMap,at=i.alphaTest>0,ot=!!i.alphaHash,st=!!i.extensions,ct=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt=ie?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ut={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:ee,batchingColor:ee&&m._colorsTexture!==null,instancing:N,instancingColor:N&&m.instanceColor!==null,instancingMorph:N&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:da.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:te,matcap:ne,envMap:re,envMapMode:re&&x.mapping,envMapPMREM:ie,envMapMaxLod:ie?lt.length-1:null,envMapSize:ie?lt[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:P,emissiveMap:le,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:ue,roughnessMap:de,anisotropy:fe,anisotropyMap:be,clearcoat:pe,clearcoatMap:xe,clearcoatNormalMap:Se,clearcoatRoughnessMap:Ce,diffuseRoughness:me,diffuseRoughnessMap:F,dispersion:he,retroreflection:ge,iridescence:_e,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:ve,sheenColorMap:Ee,sheenRoughnessMap:I,specularMap:et,specularColorMap:L,specularIntensityMap:R,transmission:ye,transmissionMap:tt,thicknessMap:nt,gradientMap:rt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:it,alphaTest:at,alphaHash:ot,combine:i.combine,mapUv:te&&p(i.map.channel),aoMapUv:ae&&p(i.aoMap.channel),lightMapUv:oe&&p(i.lightMap.channel),bumpMapUv:se&&p(i.bumpMap.channel),normalMapUv:ce&&p(i.normalMap.channel),displacementMapUv:P&&p(i.displacementMap.channel),emissiveMapUv:le&&p(i.emissiveMap.channel),metalnessMapUv:ue&&p(i.metalnessMap.channel),roughnessMapUv:de&&p(i.roughnessMap.channel),anisotropyMapUv:be&&p(i.anisotropyMap.channel),clearcoatMapUv:xe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Se&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ce&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:F&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:we&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:I&&p(i.sheenRoughnessMap.channel),specularMapUv:et&&p(i.specularMap.channel),specularColorMapUv:L&&p(i.specularColorMap.channel),specularIntensityMapUv:R&&p(i.specularIntensityMap.channel),transmissionMapUv:tt&&p(i.transmissionMap.channel),thicknessMapUv:nt&&p(i.thicknessMap.channel),alphaMapUv:it&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(ce||fe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(te||it),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:M,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:te&&i.map.isVideoTexture===!0&&da.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:le&&i.emissiveMap.isVideoTexture===!0&&da.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||ee)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=b_[t];n=bm.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new by(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function Ty(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function Ey(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function e2(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function t2(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||Ey),r.length>1&&r.sort(t||e2),i.length>1&&i.sort(t||e2)}}}function n2(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new t2,e.set(t,[i])):n>=r.length?(i=new t2,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function r2(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new H,color:new W};break;case`SpotLight`:n={position:new H,direction:new H,color:new W,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new H,color:new W,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new H,skyColor:new W,groundColor:new W};break;case`RectAreaLight`:n={color:new W,position:new H,halfWidth:new H,halfHeight:new H}}return e[t.id]=n,n}}}var i2=0;function a2(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function o2(e){let t=new r2,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new V,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new H,a=new eo,o=new eo;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(a2);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=q.LTC_FLOAT_1,r.rectAreaLTC2=q.LTC_FLOAT_2):(r.rectAreaLTC1=q.LTC_HALF_1,r.rectAreaLTC2=q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=i2++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function s2(e){let t=new o2(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function c2(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new s2(e),t.set(n,[a])):r>=i.length?(a=new s2(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var l2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,u2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,d2=[new H(1,0,0),new H(-1,0,0),new H(0,1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1)],f2=[new H(0,-1,0),new H(0,-1,0),new H(0,0,1),new H(0,0,-1),new H(0,-1,0),new H(0,-1,0)],p2=new eo,m2=new H,h2=new H;function g2(e,t,n){let r=new yd,i=new V,a=new V,o=new Sa,s=new eh,c=new th,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new Cm({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new V},radius:{value:4}},vertexShader:l2,fragmentShader:u2}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new ll;m.setAttribute(`position`,new bc(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new K(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){z(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new wa(i.x,i.y,{format:mn,type:en,minFilter:_t,magFilter:_t,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new wd(i.x,i.y,Et),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=un,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=mt,d.map.depthTexture.magFilter=mt}else l.isPointLight?(d.map=new u_(i.x),d.map.depthTexture=new Td(i.x,Tt)):(d.map=new wa(i.x,i.y),d.map.depthTexture=new wd(i.x,i.y,Tt)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=un,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=_t,d.map.depthTexture.magFilter=_t):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=mt,d.map.depthTexture.magFilter=mt);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),m2.setFromMatrixPosition(l.matrixWorld),e.position.copy(m2),h2.copy(e.position),h2.add(d2[t]),e.up.copy(f2[t]),e.lookAt(h2),e.updateMatrixWorld(),n.makeTranslation(-m2.x,-m2.y,-m2.z),p2.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(p2,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new wa(i.x,i.y,{format:mn,type:en}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function _2(e,t){let n=new function(){let t=!1,n=new Sa,r=null,i=new Sa(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=bi[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new W(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,M=e.getParameter(e.VERSION);M.indexOf(`WebGL`)===-1?M.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(M)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(M)[1]),A=j>=1);let N=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new Sa().fromArray(te),ie=new Sa().fromArray(ne);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),se(e.DEPTH_TEST),r.setFunc(3),de(!1),fe(1),se(e.CULL_FACE),ue(0);function se(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function ce(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let P={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};P[103]=e.MIN,P[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function ue(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(ce(e.BLEND),p=!1);else if(p===!1&&(se(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:B(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:B(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:B(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:B(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(P[n],P[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function de(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function fe(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function pe(t,n,i){t?(se(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):ce(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:se,disable:ce,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:ue,setMaterial:function(t,a){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let o=t.side===1;a&&(o=!o),de(o),t.blending===1&&t.transparent===!1?ue(0):ue(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:de,setCullFace:fe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:pe,setScissorTest:function(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),N!==t&&(e.activeTexture(t),N=t)},bindTexture:function(t,n,r){r===void 0&&(r=N===null?e.TEXTURE0+k-1:N);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(N!==r&&(e.activeTexture(r),N=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[N];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){ie.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ie.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},N=null,ee={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new W(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),ie.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function v2(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new V,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):hi(`canvas`)}function v(e,t,n){let r=1,i=he(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?li:da.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(t){t.removeEventListener(`dispose`,O),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let M=0;function N(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{se(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ee(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=ae(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=da.getPrimaries(da.workingColorSpace),r=o.colorSpace===``?null:da.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=me(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(ie(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===dn,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=he(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let te={[dt]:e.REPEAT,[ft]:e.CLAMP_TO_EDGE,[pt]:e.MIRRORED_REPEAT},ne={[mt]:e.NEAREST,[ht]:e.NEAREST_MIPMAP_NEAREST,[gt]:e.NEAREST_MIPMAP_LINEAR,[_t]:e.LINEAR,[vt]:e.LINEAR_MIPMAP_NEAREST,[yt]:e.LINEAR_MIPMAP_LINEAR},re={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ie(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&yi(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=mt,s=s!==1003&&s!==1006&&a.mipmaps.length>0?ht:mt),e.texParameteri(n,e.TEXTURE_WRAP_S,te[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,te[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,te[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ne[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ne[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,re[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ae(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function oe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function se(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=ae(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=da.getPrimaries(da.workingColorSpace),r=o.colorSpace===``?null:da.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=me(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ie(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===dn,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=oe(n.start,r.width,4),c=oe(t.start,r.width,4);n.start<=i+1&&a===c&&oe(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=o_(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=o_(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=he(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=he(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function ce(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,fe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function P(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);pe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,fe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,fe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function le(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ee(i.depthTexture,0):N(i.depthTexture,0);let u=c.__webglTexture,d=fe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)pe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ue(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)le(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?le(i.__webglFramebuffer[0],t,0):le(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),P(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),P(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let de=[];function fe(e){return Math.min(i.maxSamples,e.samples)}function pe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function me(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(da.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):B(`WebGLTextures: Unsupported texture color space:`,n)),t}function he(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=M;return e>=i.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),M+=1,e},this.resetTextureUnits=function(){M=0},this.getTextureUnits=function(){return M},this.setTextureUnits=function(e){M=e},this.setTexture2D=N,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?se(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ee,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&ce(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ue(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&pe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=fe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),P(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ie(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ce(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ie(c,a),ce(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ie(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ce(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ce(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ue(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(pe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(de.length=0,de.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&de.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,de))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ue,this.setupFrameBufferTexture=ce,this.useMultisampledRTT=pe,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function y2(e,t){return{convert:function(n,r=``){let i,a=da.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var b2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,x2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,S2=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ed(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Cm({vertexShader:b2,fragmentShader:x2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new K(new um(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},C2=class extends xi{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new S2,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new V,C=null,w=null,T=new cg;T.viewport=new Sa;let E=new cg;E.viewport=new Sa;let D=[T,E],O=new gg,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function M(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,M),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,ne.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function ee(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new os,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new os,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new os,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,M),r.addEventListener(`inputsourceschange`,N),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?dn:un,a=_.stencil?rn:Tt);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new wa(d.textureWidth,d.textureHeight,{format:ln,type:bt,depthTexture:new wd(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new wa(f.framebufferWidth,f.framebufferHeight,{format:ln,type:bt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),ne.setContext(r),ne.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;ee(O,i);for(let e=0;e<a.length;e++)ee(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=wi*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let te=null,ne=new s_;ne.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new cg,o.layers.enable(n),o.viewport=new Sa,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new Ed,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}te&&te(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){te=e},this.dispose=function(){}}},w2=new eo,T2=new U;T2.set(-1,0,0,0,1,0,0,0,1);function E2(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(w2.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(T2),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ym(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function e4(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var t4=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),n4=null,r4=class{constructor(e={}){let{canvas:t=function(){let e=hi(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=bt}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([gn,hn,pn]),g=new Set([bt,Tt,Ct,rn,tn,nn]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=si;let j=0,M=0,N=null,ee=-1,te=null,ne=new Sa,re=new Sa,ie=null,ae=new W(0),oe=0,se=t.width,ce=t.height,P=1,le=null,ue=null,de=new Sa(0,0,se,ce),fe=new Sa(0,0,se,ce),pe=!1,me=new yd,he=new xd,ge=!1,_e=!1,ve=new eo,ye=new H,be=new Sa,xe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Se=!1;function Ce(){return N===null?P:1}let F=n;function we(e,n){return t.getContext(e,n)}let Te,Ee,I,et,L,R,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,pt,mt,ht,gt,vt,xt;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,Et,!1),t.addEventListener(`webglcontextrestored`,an,!1),t.addEventListener(`webglcontextcreationerror`,on,!1),F===null){let t=`webgl2`;if((F=we(t,e))===null)throw we(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}St()}catch(e){throw t.removeEventListener(`webglcontextlost`,Et,!1),t.removeEventListener(`webglcontextrestored`,an,!1),t.removeEventListener(`webglcontextcreationerror`,on,!1),B(`WebGLRenderer: `+e.message),e}function St(){Te=new f1(F),Te.init(),gt=new y2(F,Te),Ee=new e1(F,Te,e,gt),I=new _2(F,Te),Ee.reversedDepthBuffer&&d&&I.buffers.depth.setReversed(!0),O=F.createFramebuffer(),k=F.createFramebuffer(),A=F.createFramebuffer(),et=new h1(F),L=new Ty,R=new v2(F,Te,I,L,Ee,gt,et),tt=new d1(T),nt=new c_(F),vt=new T_(F,nt),rt=new p1(F,nt,et,vt),it=new _1(F,rt,nt,vt,et),pt=new g1(F,Ee,R),lt=new t1(L),at=new wy(T,tt,Te,Ee,vt,lt),ot=new E2(T,L),st=new n2,ct=new c2(Te),dt=new w_(T,tt,I,it,p,s),ut=new g2(T,it,Ee),xt=new e4(F,et,Ee,I),mt=new E_(F,Te,et),ht=new m1(F,Te,et),et.programs=at.programs,T.capabilities=Ee,T.extensions=Te,T.properties=L,T.renderLists=st,T.shadowMap=ut,T.state=I,T.info=et}m!==1009&&(w=new y1(m,t.width,t.height,o,r,i));let wt=new C2(T,F);function Et(e){e.preventDefault(),_i(`WebGLRenderer: Context Lost.`),E=!0}function an(){_i(`WebGLRenderer: Context Restored.`),E=!1;let e=et.autoReset,t=ut.enabled,n=ut.autoUpdate,r=ut.needsUpdate,i=ut.type;St(),et.autoReset=e,ut.enabled=t,ut.autoUpdate=n,ut.needsUpdate=r,ut.type=i}function on(e){B(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function sn(e){let t=e.target;t.removeEventListener(`dispose`,sn),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){at.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&at.releaseShaderCache(e)})(e),L.remove(e)}(t)}function cn(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),ge===!0&&lt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Cn(e,t,r),e.side=0,e.needsUpdate=!0,Cn(e,t,r),e.side=2):Cn(e,t,r)}this.xr=wt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let e=Te.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Te.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return P},this.setPixelRatio=function(e){e!==void 0&&e!==P&&(P=e,this.setSize(se,ce,!1))},this.getSize=function(e){return e.set(se,ce)},this.setSize=function(e,n,r=!0){wt.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(se=e,ce=n,t.width=Math.floor(e*P),t.height=Math.floor(n*P),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(se*P,ce*P).floor()},this.setDrawingBufferSize=function(e,n,r){se=e,ce=n,P=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)B(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(ne)},this.getViewport=function(e){return e.copy(de)},this.setViewport=function(e,t,n,r){e.isVector4?de.set(e.x,e.y,e.z,e.w):de.set(e,t,n,r),I.viewport(ne.copy(de).multiplyScalar(Ce()).round())},this.getScissor=function(e){return e.copy(fe)},this.setScissor=function(e,t,n,r){e.isVector4?fe.set(e.x,e.y,e.z,e.w):fe.set(e,t,n,r),I.scissor(re.copy(fe).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return pe},this.setScissorTest=function(e){I.setScissorTest(pe=e)},this.setOpaqueSort=function(e){le=e},this.setTransparentSort=function(e){ue=e},this.getClearColor=function(e){return e.copy(dt.getClearColor())},this.setClearColor=function(){dt.setClearColor(...arguments)},this.getClearAlpha=function(){return dt.getClearAlpha()},this.setClearAlpha=function(){dt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(N!==null){let t=N.texture.format;e=h.has(t)}if(e){let e=N.texture.type,t=g.has(e),n=dt.getClearColor(),r=dt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,F.clearBufferuiv(F.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,F.clearBufferiv(F.COLOR,0,v))}else r|=F.COLOR_BUFFER_BIT}t&&(r|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&F.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Et,!1),t.removeEventListener(`webglcontextrestored`,an,!1),t.removeEventListener(`webglcontextcreationerror`,on,!1),w!==null&&w.dispose(),dt.dispose(),st.dispose(),ct.dispose(),R.dispose(),L.dispose(),tt.dispose(),it.dispose(),rt.dispose(),vt.dispose(),xt.dispose(),at.dispose(),wt.dispose(),wt.removeEventListener(`sessionstart`,un),wt.removeEventListener(`sessionend`,dn),fn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=xe);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=xe),R.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=N===null?T.outputColorSpace:N.isXRRenderTarget===!0?N.texture.colorSpace:da.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=tt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(N===null||N.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),b=x.state.lights;if(ge===!0&&(_e===!0||e!==te)){let t=e===te&&r.id===ee;lt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==lt.numPlanes||v.numIntersection!==lt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Sn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Cn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):Cn(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(I.useProgram(w.program)&&(k=O=E=!0),r.id!==ee&&(ee=r.id,O=!0),E||te!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(F,`projectionMatrix`,e.projectionMatrix),A.setValue(F,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(F,ye.setFromMatrixPosition(e.matrixWorld)),Ee.logarithmicDepthBuffer&&A.setValue(F,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(F,`isOrthographic`,e.isOrthographicCamera===!0),te!==e&&(te=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(F,`sunShadowMap`,b.state.sunShadowMap,R),b.state.directionalShadowMap.length>0&&A.setValue(F,`directionalShadowMap`,b.state.directionalShadowMap,R),b.state.spotShadowMap.length>0&&A.setValue(F,`spotShadowMap`,b.state.spotShadowMap,R),b.state.pointShadowMap.length>0&&A.setValue(F,`pointShadowMap`,b.state.pointShadowMap,R)),i.isSkinnedMesh){A.setOptional(F,i,`bindMatrix`),A.setOptional(F,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(F,`boneTexture`,e.boneTexture,R))}i.isBatchedMesh&&(A.setOptional(F,i,`batchingTexture`),A.setValue(F,`batchingTexture`,i._matricesTexture,R),A.setOptional(F,i,`batchingIdTexture`),A.setValue(F,`batchingIdTexture`,i._indirectTexture,R),A.setOptional(F,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(F,`batchingColorTexture`,i._colorsTexture,R));let M=n.morphAttributes;if((M.position!==void 0||M.normal!==void 0||M.color!==void 0)&&pt.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(F,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(n4===null&&(n4=new od(t4,16,16,mn,en),n4.name=`DFG_LUT`,n4.minFilter=_t,n4.magFilter=_t,n4.wrapS=ft,n4.wrapT=ft,n4.generateMipmaps=!1,n4.needsUpdate=!0),n4)),O){if(A.setValue(F,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,k),a&&r.fog===!0&&ot.refreshFogUniforms(j,a),ot.refreshMaterialUniforms(j,r,P,ce,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}Ev.upload(F,wn(v),j,R)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Ev.upload(F,wn(v),j,R),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(F,`center`,i.center),A.setValue(F,`modelViewMatrix`,i.modelViewMatrix),A.setValue(F,`normalMatrix`,i.normalMatrix),A.setValue(F,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];xt.update(n,w),xt.bind(n,w)}}return w}(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=rt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;vt.setup(i,r,s,n,c);let h,g=mt;if(c!==null&&(h=nt.get(c),(g=ht).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*Ce()),g.setMode(F.LINES)):g.setMode(F.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*Ce()),i.isLineSegments?g.setMode(F.LINES):i.isLineLoop?g.setMode(F.LINE_LOOP):g.setMode(F.LINE_STRIP)}else i.isPoints?g.setMode(F.POINTS):i.isSprite&&g.setMode(F.TRIANGLES);if(i.isBatchedMesh){if(Te.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?nt.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(F,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=ct.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),_e=this.localClippingEnabled,(ge=lt.init(this.clippingPlanes,_e))===!0&&lt.setGlobalState(this.clippingPlanes,t),D!==null&&ut.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];cn(o,n,t,e),r.add(o)}else cn(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Te.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let ln=null;function un(){fn.stop()}function dn(){fn.start()}let fn=new s_;function _n(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?he:me;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&be.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ve);let i=it.update(e),a=e.material;a.visible&&b.push(e,i,a,n,be.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?he:me;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=it.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),be.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),be.copy(e.boundingSphere.center)),be.applyMatrix4(e.matrixWorld).applyMatrix4(ve)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,be.z,s,t)}}else a.visible&&b.push(e,i,a,n,be.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_n(i[e],t,n,r)}function vn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),ge===!0&&lt.setGlobalState(T.clippingPlanes,n),r&&I.viewport(ne.copy(r)),i.length>0&&bn(i,t,n),a.length>0&&bn(a,t,n),o.length>0&&bn(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function yn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=Te.has(`EXT_color_buffer_half_float`)||Te.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new wa(1,1,{generateMipmaps:!0,type:e?en:bt,minFilter:yt,samples:Math.max(4,Ee.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:da.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||ne;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(ae),(oe=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),Se&&dt.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),ge===!0&&lt.setGlobalState(T.clippingPlanes,r),bn(e,n,r),R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a),Te.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,xn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(ae,oe),d!==void 0&&(r.viewport=d),T.toneMapping=u}function bn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&xn(o,t,n,s,l,c)}}function xn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function Sn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Cn(e,t,n){t.isScene!==!0&&(t=xe);let r=L.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=at.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=at.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=tt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,sn),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Tn(e,s),d}else s.uniforms=at.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=at.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=lt.uniform),Tn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Sn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function wn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Ev.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Tn(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function En(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ee.textureFormatReadable(e.format),t.__typeReadable=Ee.textureTypeReadable(e.type)),t}fn.setAnimationLoop(function(e){ln&&ln(e)}),typeof self<`u`&&fn.setContext(self),this.setAnimationLoop=function(e){ln=e,wt.setAnimationLoop(e),e===null?fn.stop():fn.start()},wt.addEventListener(`sessionstart`,un),wt.addEventListener(`sessionend`,dn),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){B(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=wt.enabled===!0&&wt.isPresenting===!0,r=w!==null&&(N===null||n)&&w.begin(T,N);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),wt.enabled===!0&&wt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(wt.cameraAutoUpdate===!0&&wt.updateCamera(t),t=wt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,N),x=ct.get(e,C.length),x.init(t),x.state.textureUnits=R.getTextureUnits(),C.push(x),ve.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?he.setFromArrayCamera(t):me.setFromProjectionMatrix(ve,mi,t.reversedDepth),_e=this.localClippingEnabled,ge=lt.init(this.clippingPlanes,_e),b=st.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,wt.enabled===!0&&wt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&_n(e,t,-1/0,T.sortObjects)}_n(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(le,ue),(Se=wt.enabled===!1||wt.isPresenting===!1||wt.hasDepthSensing()===!1)&&dt.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),ge===!0&&lt.beginShadows();let i=x.state.shadowsArray;if(ut.render(i,e,t),ge===!0&&lt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)yn(n,r,e,i[t]);Se&&dt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];vn(b,e,n,n.viewport)}}else r.length>0&&yn(n,r,e,t),Se&&dt.render(e),vn(b,e,t)}N!==null&&M===0&&(R.updateMultisampleRenderTarget(N),R.updateRenderTargetMipmap(N)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),vt.resetDefaultState(),ee=-1,te=null,C.pop(),C.length>0?(x=C[C.length-1],R.setTextureUnits(x.state.textureUnits),ge===!0&&lt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return N},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){N=e,j=t,M=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(F.FRAMEBUFFER,o.__webglFramebuffer),ne.copy(e.viewport),re.copy(e.scissor),ie=e.scissorTest,I.viewport(ne),I.scissor(re),I.setScissorTest(ie),ee=-1;return}if(o.__webglFramebuffer===void 0)R.setupRenderTarget(e);else if(o.__hasExternalTextures)R.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);R.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&R.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,ne.copy(e.viewport),re.copy(e.scissor),ie=e.scissorTest}else ne.copy(de).multiplyScalar(P).round(),re.copy(fe).multiplyScalar(P).round(),ie=pe;if(n!==0&&(r=O),I.bindFramebuffer(F.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(ne),I.scissor(re),I.setScissorTest(ie),i){let r=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=L.get(e.textures[r]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=L.get(e.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,t.__webglTexture,n)}ee=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let u=En(o);if(u.__formatReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&F.readPixels(t,n,r,i,gt.convert(c),gt.convert(l),a)}finally{I.bindFramebuffer(F.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=I.getBoundFramebuffer(F.READ_FRAMEBUFFER);I.bindFramebuffer(F.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+s);let f=En(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.bufferData(F.PIXEL_PACK_BUFFER,a.byteLength,F.STREAM_READ),F.readPixels(t,n,r,i,gt.convert(u),gt.convert(d),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),I.bindFramebuffer(F.READ_FRAMEBUFFER,o);let m=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(F,m,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,p),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,a),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(p),F.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;R.setTexture2D(e,0),I.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=gt.convert(t.format),_=gt.convert(t.type),v;t.isData3DTexture?(R.setTexture3D(t,0),v=F.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(R.setTexture2DArray(t,0),v=F.TEXTURE_2D_ARRAY):(R.setTexture2D(t,0),v=F.TEXTURE_2D),I.activeTexture(F.TEXTURE0),I.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(F.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(F.UNPACK_ROW_LENGTH),b=I.getParameter(F.UNPACK_IMAGE_HEIGHT),x=I.getParameter(F.UNPACK_SKIP_PIXELS),S=I.getParameter(F.UNPACK_SKIP_ROWS),C=I.getParameter(F.UNPACK_SKIP_IMAGES);I.pixelStorei(F.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(F.UNPACK_SKIP_PIXELS,l),I.pixelStorei(F.UNPACK_SKIP_ROWS,u),I.pixelStorei(F.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(F.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.DEPTH_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(F.READ_FRAMEBUFFER,k),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,n.__webglTexture,i),T?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,r.__webglTexture,a),i===0?T?F.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):F.copyTexSubImage2D(v,a,f,p,l,u,o,s):F.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,F.COLOR_BUFFER_BIT,F.NEAREST);I.bindFramebuffer(F.READ_FRAMEBUFFER,null),I.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?F.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):F.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):F.texSubImage2D(F.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(F.UNPACK_ROW_LENGTH,y),I.pixelStorei(F.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(F.UNPACK_SKIP_PIXELS,x),I.pixelStorei(F.UNPACK_SKIP_ROWS,S),I.pixelStorei(F.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&F.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&R.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?R.setTextureCube(e,0):e.isData3DTexture?R.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?R.setTexture2DArray(e,0):R.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){j=0,M=0,N=null,I.reset(),vt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return mi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=da._getDrawingBufferColorSpace(e),t.unpackColorSpace=da._getUnpackColorSpace()}},i4={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},a4=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},o4=new lg(-1,1,1,-1,0,1),s4=new class extends ll{constructor(){super(),this.setAttribute(`position`,new G([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new G([0,2,0,0,2,0],2))}},c4=class{constructor(e){this._mesh=new K(s4,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,o4)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},l4=class extends a4{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Cm?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=bm.clone(e.uniforms),this.material=new Cm({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new c4(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},u4=class extends a4{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},d4=class extends a4{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},f4=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new V);this._width=n.width,this._height=n.height,t=new wa(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:en}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new l4(i4),this.copyPass.material.blending=0,this.timer=new _g}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}u4!==void 0&&(r instanceof u4?n=!0:r instanceof d4&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new V);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},p4=class extends a4{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new W}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},m4={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new W(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},h4=class e extends a4{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new V(256,256):new V(e.x,e.y),this.clearColor=new W(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new wa(i,a,{type:en,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new wa(i,a,{type:en,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new wa(i,a,{type:en,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=m4;this.highPassUniforms=bm.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Cm({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1),new H(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=bm.clone(i4.uniforms),this.blendMaterial=new Cm({uniforms:this.copyUniforms,vertexShader:i4.vertexShader,fragmentShader:i4.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new W,this._oldClearAlpha=1,this._basic=new mu,this._fsQuad=new c4(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new V(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?t.setRenderTarget(null):t.setRenderTarget(r),this._fsQuad.render(t),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new Cm({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new V(.5,.5)},direction:{value:new V(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new Cm({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};h4.BlurDirectionX=new V(1,0),h4.BlurDirectionY=new V(0,1);var g4={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},_4=class extends a4{constructor(){super(),this.isOutputPass=!0,this.uniforms=bm.clone(g4.uniforms),this.material=new wm({name:g4.name,uniforms:this.uniforms,vertexShader:g4.vertexShader,fragmentShader:g4.fragmentShader}),this._fsQuad=new c4(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},da.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},v4=e=>()=>(e=(e*16807+11)%0x7fffffff)/0x7fffffff,y4=Math.PI*2,b4=(e,t,n)=>Math.max(t,Math.min(n,e)),x4=(e,t,n)=>e+(t-e)*n,S4=(e,t,n)=>e+(((t-e+Math.PI)%y4+y4)%y4-Math.PI)*n;function C4(e,t=!1){let n=[],r=[],i=[],a=new eo,o=new aa,s=new uo,c=new H,l=new W,u=new U;for(let d of e){let e=d.g.index?d.g.toNonIndexed():d.g,f=e.attributes.position,p=e.attributes.normal,m=d.s??1;a.compose(new H(...d.p??[0,0,0]),o.setFromEuler(s.set(...d.r??[0,0,0])),typeof m==`number`?new H(m,m,m):new H(...m)),l.set(d.c),u.getNormalMatrix(a);for(let e=0;e<f.count;e++)c.fromBufferAttribute(f,e).applyMatrix4(a),n.push(c.x,c.y,c.z),r.push(l.r,l.g,l.b),t&&(c.fromBufferAttribute(p,e).applyMatrix3(u).normalize(),i.push(c.x,c.y,c.z));d.g.dispose()}let d=function(e,t){let n=new ll;return n.setAttribute(`position`,new G(e,3)),n.setAttribute(`color`,new G(t,3)),n.computeVertexNormals(),n}(n,r);return t&&d.setAttribute(`normal`,new G(i,3)),d}var w4=(e,t,n)=>new ef(e,t,n),T4=(e,t,n,r=10)=>new nf(e,t,n,r),E4=(e,t=1)=>new cm(e,t),e3=(e,t,n=8)=>new rf(e,t,n),t3=(e={})=>new Tm({vertexColors:!0,roughness:.55,...e}),n3=(e,t)=>new W(e).multiplyScalar(t);function r3(e,t){let n=new W(e),r=[[.59719,.35458,.04823],[.076,.90834,.01566],[.0284,.13383,.83777]],i=[[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]],a=(e,t)=>e.map(e=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2]),o=e=>a(i,a(r,e.map(e=>e*t/.6)).map(e=>(e*(e+.0245786)-90537e-9)/(e*(.983729*e+.432951)+.238081))),s=[n.r,n.g,n.b].map(e=>Math.max(.002,Math.min(.84,e))),c=[...s];for(let e=0;e<60;e++){let e=o(c);c=c.map((t,n)=>Math.max(1e-4,Math.min(1.1,t*(s[n]/Math.max(1e-4,e[n]))**.7)))}return new W().setRGB(c[0],c[1],c[2],ci)}function i3(e){e.traverse(e=>{e.geometry?.dispose();let t=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of t)e.map?.dispose(),e.dispose();e.isInstancedMesh&&e.dispose()}),e.removeFromParent()}var a3=(e,t,n,r=.05)=>[-1,1].flatMap(i=>[{g:E4(r),c:`#1c1626`,p:[i*n,e,t],s:[1,1.25,.6]},{g:E4(r*.38,0),c:`#ffffff`,p:[i*n+r*.3,e+r*.55,t+r*.5]}]),o3={maceta:()=>C4([{g:T4(.36,.25,.5,12),c:`#ffffff`,p:[0,.25,0]},{g:T4(.42,.42,.14,12),c:`#f1e6da`,p:[0,.55,0]},{g:T4(.36,.36,.02,12),c:`#6b4630`,p:[0,.625,0]},...a3(.35,.315,.12),{g:new mm(.07,.018,4,8,Math.PI),c:`#1c1626`,p:[0,.26,.3],r:[0,0,Math.PI]},...[-1,1].map(e=>({g:E4(.045,0),c:`#ff9c9c`,p:[e*.2,.27,.265],s:[1,.7,.4]}))]),brazo:()=>C4([{g:T4(.05,.05,.26,6),c:`#ffffff`,p:[0,-.13,0]},{g:E4(.085,0),c:`#ffffff`,p:[0,-.29,0]}]),pierna:()=>C4([{g:T4(.06,.06,.16,6),c:`#ffffff`,p:[0,-.08,0]},{g:w4(.14,.07,.21),c:`#ffffff`,p:[0,-.17,.035]}]),flor:()=>C4([{g:T4(.03,.04,.34,5),c:`#2f9e55`,p:[0,.17,0]},...Array.from({length:6},(e,t)=>({g:E4(.12,0),c:`#ff7fb5`,p:[Math.cos(t*y4/6)*.16,.4,Math.sin(t*y4/6)*.16],s:[1,.5,1]})),{g:E4(.11),c:`#ffd23f`,p:[0,.42,0]},{g:E4(.1,0),c:`#38b468`,p:[.13,.08,0],s:[1.5,.4,.8]},{g:E4(.1,0),c:`#38b468`,p:[-.13,.12,0],s:[1.5,.4,.8]}]),cactus:()=>C4([{g:T4(.15,.17,.36,8),c:`#2faa66`,p:[0,.18,0]},{g:E4(.15),c:`#2faa66`,p:[0,.36,0]},{g:T4(.055,.055,.16,6),c:`#3cc079`,p:[.2,.2,0],r:[0,0,1.2]},{g:T4(.055,.06,.18,6),c:`#3cc079`,p:[.27,.3,0]},{g:E4(.075,0),c:`#ff6f9f`,p:[0,.52,0]}]),helecho:()=>C4([...Array.from({length:7},(e,t)=>({g:e3(.09,.52,4),c:t%2?`#7bd13f`:`#4cb944`,p:[Math.cos(t*y4/7)*.15,.22,Math.sin(t*y4/7)*.15],r:[Math.sin(t*y4/7)*.62,0,-Math.cos(t*y4/7)*.62]})),{g:e3(.1,.56,4),c:`#7bd13f`,p:[0,.28,0]}]),carpincho:()=>C4([{g:E4(.4),c:`#ffffff`,p:[0,0,-.05],s:[.82,.8,1.3]},{g:E4(.3),c:`#efe0cf`,p:[0,-.08,-.02],s:[.85,.75,1.35]}]),cabeza:()=>C4([{g:E4(.25),c:`#ffffff`,p:[0,.04,.08],s:[.9,.95,1.1]},{g:w4(.31,.24,.3),c:`#ffffff`,p:[0,-.01,.32]},{g:w4(.25,.1,.04),c:`#5a3d33`,p:[0,.06,.475]},...a3(.14,.27,.17,.042),...[-1,1].map(e=>({g:E4(.075,0),c:`#c79a78`,p:[e*.16,.26,-.02]})),{g:E4(.13),c:`#ff9420`,p:[0,.4,.06]},{g:E4(.06,0),c:`#35a853`,p:[.04,.53,.06],s:[1.4,.4,.8]}]),pata:()=>C4([{g:T4(.085,.075,.26,6),c:`#d9bda4`,p:[0,-.12,0]}])},s3=class{g=new is;pilas=[];mallas=new Map;base=new eo;loc=new eo;cab=new eo;q=new aa;e=new uo;a=new H;b=new H;w=new H;constructor(e,t){let n=v4(t*311+7),r=[`#ff6a3d`,`#3aa0ff`,`#ffc21f`,`#b86bff`,`#ff6fa8`,`#23c9b4`],i=[`#b8794a`,`#cc9060`,`#9c6240`];e.forEach((e,t)=>{let r=3+(n()*3|0),i=[];for(let e=0;e<r;e++){let a=(t+e)%3==1?`carpincho`:`maceta`;i.push({esp:a,pelo:a===`maceta`&&e===r-1?[`flor`,`cactus`,`helecho`][t%3]:null,nivel:e,f:n()*10,animo:`quieto`,t:0,dura:0})}this.pilas.push({...e,yaw:0,esc:1.25+n()*.5,f:n()*10,l:i})});let a={},o=(e,t)=>a[e]=(a[e]||0)+t,s=this.pilas.flatMap(e=>e.l);for(let e of s)e.esp===`maceta`?(o(`maceta`,1),o(`brazo`,2),o(`pierna`,2),e.pelo&&o(e.pelo,1)):(o(`carpincho`,1),o(`cabeza`,1),o(`pata`,4));let c=t3({roughness:.6});for(let[e,t]of Object.entries(a)){let n=new hd(o3[e](),c,t);n.frustumCulled=!1,n.castShadow=!0,this.g.add(n),this.mallas.set(e,n)}let l={},u=new W,d=(e,t)=>{this.mallas.get(e).setColorAt(l[e]=(l[e]??-1)+1,u.set(t))};s.forEach((e,n)=>{if(e.esp===`maceta`){let i=r[(n*5+t)%r.length];d(`maceta`,i),d(`brazo`,i),d(`brazo`,i),d(`pierna`,`#4a3340`),d(`pierna`,`#4a3340`),e.pelo&&d(e.pelo,`#ffffff`)}else{let e=i[(n+t)%3];d(`carpincho`,e),d(`cabeza`,e);for(let t=0;t<4;t++)d(`pata`,e)}})}reaccionar(e,t,n=1,r){for(let i of this.pilas)if((!r||Math.hypot(i.x-r.x,i.z-r.z)<22)&&Math.random()<n)for(let n of i.l)n.animo===`festejo`&&e!==`festejo`&&n.t<n.dura||(n.animo=e,n.t=-n.nivel*.13,n.dura=t)}ola(){let e=this.pilas.map(e=>e.x),t=Math.min(...e),n=Math.max(1,Math.max(...e)-t);for(let e of this.pilas)for(let r of e.l)r.animo=`festejo`,r.t=-(e.x-t)/n*2.6-r.nivel*.08,r.dura=1.3}get lugares(){return this.pilas.map(e=>({x:e.x,y:e.y+1.6*e.esc,z:e.z}))}poner(e,t,n,r,i,a,o=0,s=0,c=0,l=1){this.loc.compose(this.a.set(r,i,a),this.q.setFromEuler(this.e.set(o,s,c)),this.b.set(l,l,l)).premultiply(n),this.mallas.get(e).setMatrixAt(t[e]=(t[e]??-1)+1,this.loc)}actualizar(e,t,n){let r={},i=Math.sin,a=Math.abs;for(let o of this.pilas){o.yaw=S4(o.yaw,Math.atan2(n.x-o.x,n.z-o.z),Math.min(1,e*1.8));let s=this.w.set(o.x,o.y,o.z),c=0;for(let n of o.l){n.t+=e,n.animo!==`quieto`&&n.t>n.dura&&(n.animo=`quieto`,n.t=0);let l=n.t<0?`quieto`:n.animo,u=t+n.f,d=n.t,f=b4(d*4,0,1)*b4((n.dura-d)*4,0,1);c+=i(t*1.1+o.f+n.nivel*.55)*.035;let p=0,m=o.yaw+i(u*.5)*.12,h=0,g=c,_=.35+i(u*1.7)*.1,v=_,y=0,b=i(u*1.6)*.09,x=i(u*.9)*.08,S=1+i(u*2.2)*.02;if(l===`festejo`){let e=d*8;p=a(i(e))*.5*f,m+=i(e*.5)*.5,_=2.75+i(e*2)*.35,v=2.75-i(e*2)*.35,y=i(e)*.7,b=i(e*2)*.3,x=-.3+i(e)*.2,S=1+i(e*2)*.08}else if(l===`emocion`){let e=d*7.5;p=a(i(e))*.28*f,_=v=.35+2.2*f,y=i(e)*.35,b=i(e*2)*.2,x=-.25*f}else l===`lamento`&&(h=.14*f,_=v=.1,x=.5*f,g+=i(d*5)*.05*f,m+=i(d*4.5)*.28*f,b=.45*f,S=1-.1*f);let C=o.esc,w=this.a.set(-i(g)*Math.cos(m),Math.cos(g),i(g)*i(m));s.addScaledVector(w,p*C);let T=s.x,E=s.y,D=s.z,O;if(n.esp===`maceta`){let e=this.base.compose(this.a.set(T,E+.2*C,D),this.q.setFromEuler(this.e.set(h,m,g,`YXZ`)),this.b.set(C/S,C*S,C/S));this.e.order=`XYZ`,O=.2+.64*S,this.poner(`maceta`,r,e,0,0,0),this.poner(`brazo`,r,e,.37,.4,0,0,0,_),this.poner(`brazo`,r,e,-.37,.4,0,0,0,-v),this.poner(`pierna`,r,e,.12,.01,0,y),this.poner(`pierna`,r,e,-.12,.01,0,-y),n.pelo&&this.poner(n.pelo,r,e,0,.62,0,l===`lamento`?b:0,0,l===`lamento`?0:b)}else{let e=this.base.compose(this.a.set(T,E+.5*C,D),this.q.setFromEuler(this.e.set(h*.3,m,g,`YXZ`)),this.b.set(C,C,C));this.e.order=`XYZ`,O=.82,this.poner(`carpincho`,r,e,0,0,0,0,0,0,S),this.poner(`cabeza`,r,this.cab.copy(e),0,.1,.5,x,i(u*.7)*.16,0);for(let[t,n,i]of[[.2,.28,1],[-.2,.28,-1],[.2,-.32,-1],[-.2,-.32,1]])this.poner(`pata`,r,e,t,-.2,n,y*i)}s.set(T-i(g)*Math.cos(m)*O*C,E+Math.cos(g)*O*C,D+i(g)*i(m)*O*C)}}for(let e of this.mallas.values())e.instanceMatrix.needsUpdate=!0}soltar(){i3(this.g)}},c3=(e,t)=>{let n=[];for(let r=0;r<5;r++){let i=[.7,.98,1.08,.98,.7][r];n.push({g:new mm(i*.82,.2,8,20),c:r%2?t:e,p:[(r-2)*.27,0,0],r:[0,Math.PI/2,0]})}return n.push({g:T4(.8,.8,1.3,16),c:e,p:[0,0,0],r:[0,0,Math.PI/2]}),C4(n,!0)},l3=(e,t)=>{let n=[];for(let r=0;r<5;r++){let i=-.7+r*.35;n.push({g:w4(.3,.05,1.5),c:r%2?t:e,p:[Math.sin(i)*.85,0,Math.cos(i)*.85],r:[0,i,0]})}return C4(n)},u3=class{c;rx;rz;g=new is;cuerpo;alas;cabeza;lengua;d=0;prisa=1;N=15;o=new rs;p=new H;q=new H;m=new eo;ej=[new H,new H,new H];constructor(e,t,n,[r,i,a]){this.c=e,this.rx=t,this.rz=n;let o=t3({roughness:.4});this.cuerpo=new hd(c3(`#ffffff`,`#d8d8e4`),o,this.N),this.alas=new hd(l3(a,`#ffffff`),o,this.N),this.cuerpo.frustumCulled=this.alas.frustumCulled=!1,this.cols=[r,i];let s=new W;for(let e=0;e<this.N;e++)this.cuerpo.setColorAt(e,s.set(e%2?i:r));let c=new K(C4([{g:new pm(1.25,24,18),c:r,s:[1.1,.95,1]},{g:new mm(1.18,.13,8,28),c:i,p:[-.5,0,0],r:[0,Math.PI/2,0]},...[-1,1].flatMap(e=>[{g:new pm(.36,16,12),c:`#ffffff`,p:[.42,.62,e*.52]},{g:new pm(.17,12,10),c:`#17131f`,p:[.7,.68,e*.56]},{g:new pm(.06,8,6),c:`#ffffff`,p:[.84,.76,e*.52]}]).map(e=>({...e,p:[e.p[0]+.5,e.p[1],e.p[2]]})),{g:new mm(.42,.08,8,16,Math.PI),c:`#17131f`,p:[1.18,-.28,0],r:[0,Math.PI/2,Math.PI]},...[0,1,2,3].map(e=>({g:T4(.6-e*.15,.6-(e-1)*.15-(e?0:.02),.36,14),c:e%2?`#ffffff`:a,p:[-.1-e*.07,1.25+e*.35,0],r:[0,0,.2]})),{g:new pm(.2,12,10),c:`#ffffff`,p:[-.4,2.62,0]}],!0),o);this.lengua=new K(C4([0,1,2,3,4,5].map(e=>({g:T4(.17,.17,.17,10),c:e%2?`#ffffff`:a,p:[e/6+.08,0,0],r:[0,0,Math.PI/2]})),!0),o),this.lengua.position.set(1.3,-.42,0),this.cabeza=new is,this.cabeza.add(c,this.lengua),this.g.add(this.cuerpo,this.alas,this.cabeza)}cols;camino(e,t){let n=e/Math.max(this.rx,this.rz),r=Math.sin(n*5)*3.6;return t.set(this.c.x+Math.cos(n)*(this.rx+r),this.c.y+10+Math.cos(n*5)*3.6+Math.sin(n*2)*3,this.c.z+Math.sin(n)*(this.rz+r))}marco(e,t=0){let[n,r,i]=this.ej;if(this.camino(e,this.p),n.copy(this.camino(e+.3,this.q)).sub(this.p).normalize(),i.set(-n.z,0,n.x).normalize(),r.crossVectors(i,n).normalize(),i.crossVectors(n,r),t){let e=Math.cos(t),n=Math.sin(t),a=r.clone();r.multiplyScalar(e).addScaledVector(i,n),i.multiplyScalar(e).addScaledVector(a,-n)}return this.m.makeBasis(n,r,i).setPosition(this.p)}apurar(e=4){this.prisa=e}loca=0;kc=new W;get puntos(){return[0,4,8,12].map(e=>{let t=this.camino(this.d-(e?2.1+e*1.62:0),new H);return{x:t.x,y:t.y+this.g.position.y,z:t.z}})}actualizar(e,t){if(this.loca>0){this.loca-=e,this.prisa=Math.max(this.prisa,3.2);for(let e=0;e<this.N;e++)this.cuerpo.setColorAt(e,this.loca>0?this.kc.setHSL((e/this.N+t*.7)%1,.95,.55):this.kc.set(this.cols[e%2]));this.cuerpo.instanceColor.needsUpdate=!0}this.prisa+=(1-this.prisa)*Math.min(1,e*.8),this.d+=e*6.5*this.prisa;for(let e=0;e<this.N;e++){let n=1-e/this.N*.62,r=this.d-2.1-e*1.62;this.marco(r,Math.sin(t*2-e*.5)*.22),this.o.matrix.copy(this.m).scale(this.q.set(n,n,n)),this.cuerpo.setMatrixAt(e,this.o.matrix);let i=e%2?1:-1,a=Math.sin(t*5-e*.7)*.55;this.m.multiply(this.o.matrix.makeRotationX(i>0?-a:Math.PI+a)),this.o.matrix.copy(this.m).scale(this.q.set(n*.8,n*.8,n*.8)),this.alas.setMatrixAt(e,this.o.matrix)}this.cuerpo.instanceMatrix.needsUpdate=this.alas.instanceMatrix.needsUpdate=!0,this.marco(this.d,Math.sin(t*2)*.15),this.m.decompose(this.cabeza.position,this.cabeza.quaternion,this.cabeza.scale);let n=Math.max(0,Math.sin(t*1.4))**3;this.lengua.scale.set(.35+n*2.8,1,1)}soltar(){i3(this.g)}},d3=e=>e*e*(3-2*e);function f3(e,t){let n=e.nav,r=(e,t)=>e<0||t<0||e>=n.nx||t>=n.nz?1/0:n.d[t*n.nx+e],[i,a]=((e,t)=>[Math.round((e-n.x0)/n.paso),Math.round((t-n.z0)/n.paso)])(t.x,t.z),o=0;if(r(i,a)===1/0)for(let e=1;e<5&&r(i,a)===1/0;e++)for(let t=-e;t<=e;t++)for(let n=-e;n<=e;n++)r(i+t,a+n)<r(i,a)&&(i+=t,a+=n);let s=i,c=a,l=r(i,a);for(;o<7&&l>.1;){let e=i,t=a,s=l;for(let n=-1;n<=1;n++)for(let o=-1;o<=1;o++){let c=r(i+n,a+o);c<s&&(s=c,e=i+n,t=a+o)}if(e===i&&t===a)break;o+=Math.hypot(e-i,t-a)*n.paso,i=e,a=t,l=s}if(Math.hypot(i-s,a-c)*n.paso<.6){for(let n of e.trampolines)if(Math.hypot(n.x-t.x,n.z-t.z)<3)return Math.atan2(-(n.destino.z-t.z),n.destino.x-t.x);let n=e.hoyos[0];return Math.atan2(-(n.z-t.z),n.x-t.x)}return Math.atan2(-(a-c),i-s)}var p3=class{c=new cg(52,1,.1,500);modo=1;yaw=Math.PI/2;pitch=.5;dist=8.5;yaw2=Math.PI/2;pitch2=1.02;zoom2=1;mix=1;ob=new H;centro=new H;m;yawMeta=null;yaw2Base=Math.PI/2;intro=0;dur=1;vuelo=!1;sacude=0;de=new H;yawDe=0;pitchDe=.5;distDe=8;margen={arriba:.1,abajo:.1};nuevoHoyo(e,t,n,r){this.vuelo=!!r&&n,r&&(this.de.copy(this.ob).add(new H(r.x,r.y,r.z)),this.yawDe=this.yaw,this.pitchDe=this.pitch,this.distDe=this.dist),this.m=e;let i=e.caja;this.centro.set((i.x0+i.x1)/2,(i.y0+i.y1)/2,(i.z0+i.z1)/2),this.modo=1,this.yaw=f3(e,t),this.yawMeta=null,this.pitch=.46,this.dist=this.distBase(),this.zoom2=1,this.pitch2=1.02,this.sacude=0,this.elegirYaw2(),this.ob.set(t.x,t.y,t.z),this.dur=this.vuelo?3:2.8,this.intro=n?this.dur:0,this.mix=n&&!this.vuelo?1:0}mudar(e,t){this.m=e;let n=e.caja;this.centro.set((n.x0+n.x1)/2,(n.y0+n.y1)/2,(n.z0+n.z1)/2),this.ob.x+=t.x,this.ob.y+=t.y,this.ob.z+=t.z,this.intro=0,this.modo=1,this.mix=0,this.elegirYaw2()}distBase(){return this.c.aspect<.8?10:7.6}get enIntro(){return this.intro>0}saltarIntro(){this.vuelo=!1,this.intro=Math.min(this.intro,.4)}elegirYaw2(){let e=Math.PI/2,t=this.ajuste(e,this.pitch2)*.78;for(let n of[0,Math.PI]){let r=this.ajuste(n,this.pitch2);r<t&&(t=r,e=n)}e===Math.PI&&(e=0),this.yaw2=this.yaw2Base=e}ajuste(e,t){let n=this.m.caja,r=Math.tan(this.c.fov*Math.PI/360)*(1-this.margen.arriba-this.margen.abajo),i=Math.tan(this.c.fov*Math.PI/360)*this.c.aspect*.92,a=new H(Math.cos(e)*Math.cos(t),-Math.sin(t),-Math.sin(e)*Math.cos(t)),o=new H(Math.sin(e),0,Math.cos(e)),s=new H().crossVectors(o,a),c=new H,l=6;for(let e of[n.x0-.8,n.x1+.8])for(let t of[n.y0,n.y1+1.4])for(let u of[n.z0-.8,n.z1+.8]){c.set(e,t,u).sub(this.centro);let n=c.dot(a);l=Math.max(l,Math.abs(c.dot(o))/i-n,Math.abs(c.dot(s))/r-n)}return l}w=1;h=1;corrida=0;correr(e){this.corrida=e,this.tamano(this.w,this.h)}tamano(e,t){this.w=e,this.h=t,this.c.aspect=e/t,this.corrida?this.c.setViewOffset(e,t,-this.corrida*e,0,e,t):this.c.clearViewOffset(),this.c.updateProjectionMatrix(),this.m&&this.elegirYaw2()}cambiar(e=this.modo===1?2:1){this.modo=e,e===2&&(this.yaw2=this.yaw2Base,this.zoom2=1,this.pitch2=1.02)}get yawActual(){return this.modo===1?this.yaw:this.yaw2}girar(e,t){this.yawMeta=null,this.modo===1?(this.yaw-=e*.0062,this.pitch=b4(this.pitch+t*.0046,.08,1.45)):(this.yaw2-=e*.0055,this.pitch2=b4(this.pitch2+t*.004,.4,1.5))}acercar(e){this.modo===1?this.dist=b4(this.dist*e,2.8,26):this.zoom2=b4(this.zoom2*e,.35,1.8)}encarar(e){this.yawMeta=f3(this.m,e)}quieta(){this.yawMeta=null}get pitchActual(){return this.modo===1?this.pitch:this.pitch2}picado=!1;pic=0;golpe(e){this.sacude=Math.max(this.sacude,e)}actualizar(e,t,n){this.intro>0&&(this.intro=Math.max(0,this.intro-e)),this.yawMeta!==null&&(this.yaw=S4(this.yaw,this.yawMeta,Math.min(1,e*3.2)),Math.abs(S4(0,this.yawMeta-this.yaw,1))<.01&&(this.yawMeta=null));let r=Math.min(1,e*(n?9:6));if(this.ob.x+=(t.x-this.ob.x)*r,this.ob.y+=(t.y-this.ob.y)*r,this.ob.z+=(t.z-this.ob.z)*r,this.intro>0)this.mix=this.vuelo?0:d3(b4((this.intro-.1)/1.6,0,1));else{let t=+(this.modo===2);this.mix=b4(this.mix+Math.sign(t-this.mix)*e*2.2,0,1),Math.abs(this.mix-t)<e*2.2&&(this.mix=t)}let i=this.intro>0?this.mix:d3(this.mix),a=this.ajuste(this.yaw2,this.pitch2)*this.zoom2,o=S4(this.yaw,this.yaw2,i),s=x4(this.pitch,this.pitch2,i),c=x4(this.dist,a,i),l=x4(this.ob.x,this.centro.x,i),u=x4(this.ob.y+.45,this.centro.y,i),d=x4(this.ob.z,this.centro.z,i);if(this.pic+=(+!!this.picado-this.pic)*Math.min(1,e*4.5),this.pic>.001){let e=this.pic*(1-i);s=x4(s,1.3,e),c=x4(c,Math.min(c,this.c.aspect<.8?7:5.4),e),u-=.45*e}if(this.vuelo&&this.intro>0){let e=d3(b4(1-this.intro/this.dur,0,1)),t=Math.sin(e*Math.PI);l=x4(this.de.x,l,e),u=x4(this.de.y+.45,u,e)+t*1.5,d=x4(this.de.z,d,e),o=S4(this.yawDe,o,e),s=x4(this.pitchDe,s,e)+t*.3,c=x4(this.distDe,c,e)+t*12}let f=Math.cos(s),p=this.c.position.set(l-Math.cos(o)*f*c,u+Math.sin(s)*c,d+Math.sin(o)*f*c);if(this.sacude>.01){let t=this.sacude*.12;p.x+=(Math.random()-.5)*t,p.y+=(Math.random()-.5)*t,this.sacude*=Math.exp(-e*9)}this.c.up.set(0,1,0),this.c.lookAt(l,u,d),this.c.updateMatrixWorld()}},m3=new H;function h3(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;m3.copy(t),m3[r]=0,m3.normalize();let l=.5*o/(o+s),u=1-m3.angleTo(e)/c;return Math.sign(m3[n])===1?u*l:s/(o+s)+l+l*(1-u)}var g3=class e extends ef{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new H,c=new H,l=new H(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new H,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=h3(m,c,`z`,`y`,i,n),f[a+1]=1-h3(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-h3(m,c,`z`,`y`,i,n),f[a+1]=1-h3(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-h3(m,c,`x`,`z`,i,e),f[a+1]=h3(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-h3(m,c,`x`,`z`,i,e),f[a+1]=1-h3(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-h3(m,c,`x`,`y`,i,e),f[a+1]=1-h3(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=h3(m,c,`x`,`y`,i,e),f[a+1]=1-h3(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},_3={uT:{value:0},uHoyo:{value:0},uMoco:{value:0},uHielo:{value:0}},v3=l_;v3.fog_pars_vertex=`#ifdef USE_FOG
  varying float vFogDepth; varying float vFogY;
#endif`,v3.fog_vertex=`#ifdef USE_FOG
  vFogDepth = - mvPosition.z; vFogY = dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) + cameraPosition.y;
#endif`,v3.fog_pars_fragment=`#ifdef USE_FOG
  uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float vFogDepth; varying float vFogY;
#endif`,v3.fog_fragment=`#ifdef USE_FOG
  float fogAlto = 1. - smoothstep( -21., -.8, vFogY ); fogAlto = 1. - ( 1. - fogAlto ) * ( 1. - fogAlto * .35 );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max( fogAlto, smoothstep( fogNear, fogFar, vFogDepth ) * .92 ) );
#endif`;var y3=`
  float h1( vec3 p ){ p = fract( p * vec3( .1031, .11369, .13787 ) ); p += dot( p, p.yzx + 19.19 ); return fract( ( p.x + p.y ) * p.z ); }
  float h2( vec2 p ){ return h1( vec3( p, 7.3 ) ); }
  float ruido( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;function b3(e,t){let n=new Tm({vertexColors:!0,...t});return n.onBeforeCompile=t=>{Object.assign(t.uniforms,_3),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 aux; varying vec4 vAux; varying vec3 vPos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vPos = position; vAux = aux;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
      uniform float uT, uHoyo, uMoco, uHielo; varying vec4 vAux; varying vec3 vPos; float kEf = 0.; ${y3}`).replace(`#include <color_fragment>`,`#include <color_fragment>
`+(e===`pared`?`
        vec3 q = vPos * 1.02 + .013; float a1 = h1( floor( q ) ), a2 = h1( floor( q * .5 ) + 31. );
        diffuseColor.rgb *= 1. + ( a1 - .5 ) * .1 + step( .84, a2 ) * .1 - step( a2, .1 ) * .08;
        if ( uMoco > .001 && vAux.w > .5 && vAux.w < 2.5 && abs( vAux.x - uHoyo ) < .5 ) {
          float u = vAux.y, n = ruido( vec2( u * 1.7, 3. ) ), g = ruido( vec2( u * 5.2, 9. ) );
          float baja = ( .1 + .42 * n * n + .12 * g + .05 * sin( uT * 1.1 + u * 1.9 ) ) * uMoco * 1.25;
          kEf = vAux.w > 1.5 ? smoothstep( .1, .5, uMoco ) : smoothstep( -.025, .02, vAux.z - ( .5 - baja ) );
          float bur = smoothstep( .72, .9, ruido( vec2( u * 3.1, vAux.z * 4. + uT * .35 ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .35 + .4 * n + .4 * bur ), kEf );
        }`:`
        if ( distance( vPos.xz, vAux.yz ) < ${p.RH.toFixed(3)} && abs( vPos.y - vAux.w ) < .6 ) discard;
        vec2 q = vPos.xz * 4. + .007; float a1 = h2( floor( q ) ), a2 = h2( floor( q * .25 ) + 13. ); vec2 f = abs( fract( q ) - .5 ), f4 = abs( fract( q * .25 ) - .5 );
        float w = fwidth( q.x ) + fwidth( q.y ), cerca = 1. - smoothstep( .15, .6, w );
        diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .09 - smoothstep( .44, .5, max( f.x, f.y ) ) * .07 ) * cerca + ( a2 - .5 ) * .05 - smoothstep( .485, .5, max( f4.x, f4.y ) ) * .05;
        if ( uHielo > .001 && abs( vColor.a - uHoyo ) < .5 ) {
          vec2 p = vPos.xz * .9, ip = floor( p ), fp = fract( p ); float d1 = 9., d2 = 9.; for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) { vec2 o = vec2( i, j ), r = o + vec2( h2( ip + o ), h2( ip + o + 57. ) ) - fp; float d = dot( r, r ); if ( d < d1 ) { d2 = d1; d1 = d; } else d2 = min( d2, d ); }
          float grieta = 1. - smoothstep( .0, .05, sqrt( d2 ) - sqrt( d1 ) ), frente = smoothstep( 0., .2, uHielo * 1.3 - ruido( vPos.xz * .5 ) ); kEf = frente;
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .07, .3, .52 ), vec3( .24, .52, .7 ), ruido( vPos.xz * 1.4 ) * .6 + grieta * .6 ), kEf * .88 );
        }`)).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix( roughnessFactor, `+(e===`pared`?`.24`:`.4`)+`, kEf );`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
`+(e===`pared`?`totalEmissiveRadiance += diffuseColor.rgb * kEf * .12;`:`if ( kEf > 0. ) { vec2 g = floor( vPos.xz * 9. ); totalEmissiveRadiance += vec3( .7, .95, 1. ) * step( .985, h2( g ) ) * pow( .5 + .5 * sin( uT * 2.4 + h2( g + 3. ) * 40. ), 12. ) * .45 * kEf; }`)),e===`piso`&&(t.vertexShader=t.vertexShader.replace(`varying vec3 vPos;`,`varying vec3 vPos; attribute float ih; varying float vIh;`).replace(`vPos = position;`,`vPos = position; vIh = ih;`),t.fragmentShader=t.fragmentShader.replace(`varying vec3 vPos;`,`varying vec3 vPos; varying float vIh;`).replace(`vColor.a - uHoyo`,`vIh - uHoyo`))},n.customProgramCacheKey=()=>`cancha-`+e,n}var x3=null;function S3(){if(x3)return x3;let e=new Uint8Array(524288),t=[],n=Array.from({length:24},()=>[]);for(let e=0;e<330;e++){let r=1-2*(e+.5)/330,i=Math.sqrt(1-r*r),a=e*2.399963;t.push([Math.cos(a)*i,r,Math.sin(a)*i]);let o=Math.min(23,Math.acos(r)/Math.PI*24|0);for(let t of[o-1,o,o+1])n[t]?.push(e)}for(let r=0;r<256;r++){let i=(1-(r+.5)/256)*Math.PI,a=Math.sin(i),o=Math.cos(i),s=n[Math.min(23,i/Math.PI*24|0)];for(let n=0;n<512;n++){let i=(n+.5)/512*Math.PI*2,c=-Math.cos(i)*a,l=Math.sin(i)*a,u=9,d=-1;for(let e of s){let n=t[e],r=(n[0]-c)**2+(n[1]-o)**2+(n[2]-l)**2;r<u&&(u=r,d=e)}let f=Math.sqrt(u)/.098,p=0,m=0;if(f<1&&d>=0){let e=t[d],n=Math.sin(Math.min(1,f)*Math.PI)*.62,r=e[0]-c,s=e[1]-o,h=e[2]-l,g=Math.sqrt(u)||1,_=Math.sin(i),v=Math.cos(i),y=Math.cos(i)*o,b=-Math.sin(i)*o;p=(r*_+h*v)/g*n,m=(r*y+s*a+h*b)/g*n}let h=(r*512+n)*4,g=1/Math.hypot(p,m,1);e[h]=(p*g*.5+.5)*255,e[h+1]=(m*g*.5+.5)*255,e[h+2]=(g*.5+.5)*255,e[h+3]=255}}return x3=new od(e,512,256),x3.wrapS=dt,x3.magFilter=_t,x3.minFilter=yt,x3.generateMipmaps=!0,x3.anisotropy=4,x3.needsUpdate=!0,x3}function C3(){let e=new np;return e.moveTo(0,-.5),e.bezierCurveTo(-.32,-.2,-.56,0,-.56,.24),e.bezierCurveTo(-.56,.5,-.18,.58,0,.26),e.bezierCurveTo(.18,.58,.56,.5,.56,.24),e.bezierCurveTo(.56,0,.32,-.2,0,-.5),new om(e,{depth:.18,bevelEnabled:!0,bevelSize:.05,bevelThickness:.06,bevelSegments:2,curveSegments:7}).translate(0,0,-.09)}var w3=class{N;forma;m;yaw=0;l;i=0;o=new rs;c=new W;constructor(e=760,t){this.N=e,this.forma=t,this.l=Array(e).fill(null),this.m=new hd(t??new ef(1,1,1),new mu,e),this.m.frustumCulled=!1,this.o.scale.setScalar(0),this.o.updateMatrix();for(let t=0;t<e;t++)this.m.setMatrixAt(t,this.o.matrix),this.m.setColorAt(t,this.c.set(`#ffffff`))}limpiar(){this.o.scale.setScalar(0),this.o.updateMatrix();for(let e=0;e<this.N;e++)this.l[e]=null,this.m.setMatrixAt(e,this.o.matrix);this.m.instanceMatrix.needsUpdate=!0}emitir(e,t){let n=this.N,{vel:r=3,sube:i=3,vida:a=.7,g:o=12,tam:s=.1,radio:c=0,luz:l=1}=t;for(let u=0;u<e;u++){let e=Math.random()*y4,u=r*(.35+Math.random()*.65),d=c*Math.sqrt(Math.random()),f=this.i=(this.i+1)%n;this.l[f]={x:t.p.x+Math.cos(e)*d,y:t.p.y,z:t.p.z+Math.sin(e)*d,vx:Math.cos(e)*u+(t.dir?.x??0),vy:i*(.5+Math.random()*.7)+(t.dir?.y??0),vz:Math.sin(e)*u+(t.dir?.z??0),t:0,vida:a*(.7+Math.random()*.6),g:o,tam:s*(.6+Math.random()*.8),rx:Math.random()*6,ry:Math.random()*6,w:4+Math.random()*9,piso:t.piso??-1e9,papel:!!t.papel},this.m.setColorAt(f,this.c.set(t.col[Math.random()*t.col.length|0]).multiplyScalar(l*(.8+Math.random()*.3)))}this.m.instanceColor.needsUpdate=!0}actualizar(e){let t=!1;for(let n=0;n<this.N;n++){let r=this.l[n];if(!r)continue;if(t=!0,r.t+=e,r.t>=r.vida){this.l[n]=null,this.o.scale.setScalar(0),this.o.updateMatrix(),this.m.setMatrixAt(n,this.o.matrix);continue}if(r.vy-=r.g*e,r.papel&&(r.vx*=1-e*1.6,r.vz*=1-e*1.6,r.vy=Math.max(r.vy,-2.2),r.vx+=Math.sin(r.t*5+r.rx)*e*2),r.x+=r.vx*e,r.y+=r.vy*e,r.z+=r.vz*e,r.y<r.piso&&(r.y=r.piso,r.vy*=-.3,r.vx*=.6,r.vz*=.6),this.o.position.set(r.x,r.y,r.z),this.forma){let e=r.t*2.4+r.rx;this.o.position.x+=Math.sin(e)*.09;let t=r.tam*Math.min(1,r.t*7)*Math.min(1,(1-r.t/r.vida)*2.2)*(1+Math.sin(r.t*9+r.ry)*.1);this.o.rotation.set(0,this.yaw+Math.sin(e)*.45,Math.sin(e*1.3)*.28,`YXZ`),this.o.scale.setScalar(Math.max(1e-4,t)),this.o.updateMatrix(),this.m.setMatrixAt(n,this.o.matrix);continue}this.o.rotation.set(r.rx+r.t*r.w,r.ry+r.t*r.w*.7,0);let i=r.tam*Math.min(1,(1-r.t/r.vida)*2.5);this.o.scale.set(i,i*(r.papel?.12:1),i*(r.papel?.6:1)),this.o.updateMatrix(),this.m.setMatrixAt(n,this.o.matrix)}t&&(this.m.instanceMatrix.needsUpdate=!0)}},T3=class{m;n=1100;i=0;nace;col;pos;inc;celda=new Map;ult=new Map;c=new W;uV={value:1};PASO=.19;constructor(){let e=new fg,t=new um(.168,.168).rotateX(-Math.PI/2);e.index=t.index,e.setAttribute(`position`,t.attributes.position),e.instanceCount=this.n;let n=e=>new sd(new Float32Array(this.n*e),e).setUsage(pi);this.nace=n(2),this.col=n(3),this.pos=n(3),this.inc=n(2);for(let e=0;e<this.n;e++)this.nace.setXY(e,-99,1);e.setAttribute(`nace`,this.nace),e.setAttribute(`col`,this.col),e.setAttribute(`en`,this.pos),e.setAttribute(`inc`,this.inc),this.m=new K(e,new Cm({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-5,polygonOffsetUnits:-5,uniforms:{uT:_3.uT,uV:this.uV},vertexShader:`attribute vec2 nace, inc; attribute vec3 col, en; uniform float uT; varying vec3 vC; varying float vA; void main(){ float e = (uT - nace.x) / nace.y; vA = e < 0. ? 0. : smoothstep(0., .04, e) * (1. - smoothstep(.35, 1., e)); vC = col * (1. + 1.6 * (1. - smoothstep(0., .22, e))); vec3 p = position * (.72 + .28 * vA); p.y += p.x * inc.x + p.z * inc.y; gl_Position = vA <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * modelViewMatrix * vec4(p + en, 1.); }`,fragmentShader:`uniform float uV; varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC * uV, vA * .92); }`})),this.m.frustumCulled=!1,this.m.renderOrder=2}limpiar(){for(let e=0;e<this.n;e++)this.nace.setX(e,-99);this.nace.needsUpdate=!0,this.celda.clear(),this.ult.clear()}fuerza(e){this.uV.value=e}baldosa(e,t,n,r,i,a,o=0){let s=this.PASO,c=Math.round(e/s),l=Math.round(t/s),u=c+`,`+l,d=_3.uT.value;if(d-(this.celda.get(u)??-9)<.3)return;let f=c*s,p=l*s,m=n(f,p);if(m!==m)return;let h=n(f+.06,p),g=n(f,p+.06);this.celda.size>5e3&&this.celda.clear(),this.celda.set(u,d);let _=this.i=(this.i+1)%this.n;this.c.set(r).multiplyScalar(i),this.nace.setXY(_,d+o,a),this.col.setXYZ(_,this.c.r,this.c.g,this.c.b),this.pos.setXYZ(_,f,m+.014,p),this.inc.setXY(_,h===h?(h-m)/.06:0,g===g?(g-m)/.06:0),this.nace.needsUpdate=this.col.needsUpdate=this.pos.needsUpdate=this.inc.needsUpdate=!0}pisar(e,t,n,r,i,a){let o=this.ult.get(e),s=i(t.x,t.z),c=s===s&&t.y-n-s<.12;if(!c||r<.5){c?this.ult.set(e,{...t}):this.ult.delete(e);return}if(this.ult.set(e,{...t}),!o)return;let l=Math.hypot(t.x-o.x,t.z-o.z);if(!(l>2.5))for(let e=0;e<=l;e+=this.PASO*.7){let s=o.x+(t.x-o.x)*e/(l||1),c=o.z+(t.z-o.z)*e/(l||1),u=b4(r/9,.12,1);this.baldosa(s,c,i,a,1.25,1.5+Math.random());for(let e=0;e<2;e++)Math.random()<.2+u*.55&&this.baldosa(s+(Math.random()-.5)*(n*1.4+u*.75),c+(Math.random()-.5)*(n*1.4+u*.75),i,a,.45+Math.random()*.9,.7+Math.random()*1.3)}}olvidar(e){this.ult.delete(e)}salpicar(e,t,n,r,i=.5){let a=this.PASO,o=Math.ceil(t/a);for(let s=-o;s<=o;s++)for(let c=-o;c<=o;c++){let o=Math.hypot(s,c)*a;o<t&&Math.random()<i*(1.1-o/t)&&this.baldosa(e.x+s*a,e.z+c*a,n,r,.7+Math.random()*1.1,.6+Math.random()*.9,o*.09)}}},E3=class{m;at;g;L=9;constructor(e,t=!1){t&&(this.L=6);let n=this.g=new fg,r=[],i=[],a=[];for(let e=0;e<13;e++){let t=e*4;for(let[t,n]of[[0,-1],[1,-1],[1,1],[0,1]])r.push(t,n,0),i.push(e);a.push(t,t+1,t+2,t,t+2,t+3)}n.setAttribute(`position`,new G(r,3)),n.setAttribute(`k`,new G(i,1)),n.setIndex(a);let o=()=>new sd(new Float32Array(e*this.L*4),4);this.at={org:o(),dir:o(),az:o()};for(let[e,t]of Object.entries(this.at))n.setAttribute(e,t);n.instanceCount=0,this.m=new K(n,new Cm({transparent:!0,depthWrite:!1,side:2,uniforms:{uT:_3.uT},vertexShader:`attribute float k; attribute vec4 org, dir, az; uniform float uT; varying float vA; void main(){ float L = org.w, T = fract(az.x + uT * az.y / (L + 3.)), s = T * (L + 3.) - k * .215; float y = dir.w + sin(s * 1.35 + az.x * 40.) * .15, l = dir.z + sin(s * .85 + az.x * 17.) * .2; float raya = step(.3, fract(sin(k * 12.9898 + az.x * 78.233) * 43758.5)); vA = step(0., s) * smoothstep(0., .8, L - s) * smoothstep(0., .7, s) * raya; vec3 a = vec3(dir.x, 0., dir.y), b = vec3(-dir.y, 0., dir.x); vec3 p = org.xyz + a * (s + position.x * .185) + b * l + vec3(0., y, 0.) + (b * .6 + vec3(0., .75, 0.)) * position.y * .026; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,fragmentShader:`varying float vA; void main(){ if (vA < .02) discard; gl_FragColor = vec4(vec3(${t?`1.`:`1.2`}), vA * ${t?`.55`:`.9`}); }`})),this.m.frustumCulled=!1,this.m.renderOrder=3}poner(e){let t=0;for(let n of e)for(let e=0;e<this.L;e++,t++){let r=e=>{let n=Math.sin((t+1)*e)*43758.5;return n-Math.floor(n)};this.at.org.setXYZW(t,n.x,n.y,n.z,n.largo),this.at.dir.setXYZW(t,n.dx,n.dz,((e+r(3.1))/this.L-.5)*n.ancho*.92,.22+r(7.7)*.85),this.at.az.setXYZW(t,r(12.9),3.4+n.fuerza*.55+r(5.3)*1.6,0,0)}this.g.instanceCount=t;for(let e of Object.values(this.at))e.needsUpdate=!0;this.m.visible=t>0}},e6=e=>Math.floor(e*10+1e-6),t6=class e{g=new is;anillo;punta;sombra;blanco;puntos;tiros;pop=new Float32Array(10);hechas=0;tp=0;o=new rs;c=new W;k=new W;ex=new H;ey=new H;ez=new H;mt=new eo;NS=26;MAX=96;constructor(){this.anillo=new hd(new g3(.17,.04,.1,2,.015),new mu,this.NS*2);let e=new np;e.moveTo(-.1,.23),e.lineTo(.14,0),e.lineTo(-.1,-.23),e.lineTo(-.055,0);let t=new om(e,{depth:.05,bevelEnabled:!0,bevelSize:.018,bevelThickness:.015,bevelSegments:2}).rotateX(-Math.PI/2);this.punta=new hd(t,new mu,this.MAX),this.sombra=new hd(t.clone().scale(1.5,.3,1.3),new mu({color:`#0b1430`,transparent:!0,opacity:.42,depthWrite:!1}),this.MAX),this.blanco=new hd(new g3(.2,.05,.09,2,.015),new mu,42),this.puntos=new hd(new pm(.1,14,10),new mu,120);let n=new np;n.absarc(0,0,.37,0,y4,!1);let r=new tp;r.absarc(0,0,.215,0,y4,!0),n.holes.push(r);let i=new om(n,{depth:.07,bevelEnabled:!0,bevelSize:.02,bevelThickness:.02,bevelSegments:2,curveSegments:40}).rotateX(-Math.PI/2).translate(0,-.035,0),a=new np;a.moveTo(0,.21),a.quadraticCurveTo(.32,.115,1,.125),a.lineTo(1,-.125),a.quadraticCurveTo(.32,-.115,0,-.21);let o=new om(a,{depth:.07,bevelEnabled:!1,curveSegments:14}).rotateX(-Math.PI/2).translate(0,-.035,0);this.tiros=[0,1,2].map(()=>{let e=new Tm({roughness:.34,metalness:.05});e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
gl_Position.z = gl_Position.z * .04 - gl_Position.w * .96;`)};let t=new is,n=new K(i,e),r=new K(o,e);return n.castShadow=r.castShadow=!0,t.add(n,r),this.g.add(t),{g:t,aro:n,banda:r,mat:e,sube:0,sale:0}}),this.g.add(this.anillo,this.sombra,this.punta,this.blanco,this.puntos);for(let e of[this.anillo,this.sombra,this.punta,this.blanco,this.puntos])e.frustumCulled=!1;this.sombra.renderOrder=3,this.g.visible=!1}static color(e,t){return t.setHSL(.122-.122*e**.9,1,.5)}n=0;np=0;punto(e,t,n,r){if(this.np>=120)return;let i=this.o;i.position.set(e.x,e.y,e.z),i.rotation.set(0,0,0),i.scale.setScalar(t),i.updateMatrix(),this.puntos.setMatrixAt(this.np,i.matrix),this.puntos.setColorAt(this.np++,this.k.setScalar(n)),r===r&&r<e.y-.3&&this.n<this.MAX&&(this.punta.setMatrixAt(this.n,this.mt.makeScale(1e-4,1e-4,1e-4)),this.punta.setColorAt(this.n,this.k),i.position.y=r+.02,i.scale.set(t*.55,1,t*.55),i.updateMatrix(),this.sombra.setMatrixAt(this.n++,i.matrix))}flecha(e,t,n,r,i,a,o){if(this.n>=this.MAX)return;let s=this.ex.set(t,n,r).normalize(),c=this.ez,l=this.ey;c.set(-s.z,0,s.x).normalize(),l.crossVectors(c,s),this.mt.makeBasis(s,l,c).setPosition(e.x,e.y,e.z).scale(this.o.scale.set(i,i,i)),this.punta.setMatrixAt(this.n,this.mt),this.punta.setColorAt(this.n,this.k.setScalar(a));let u=Math.hypot(t,r)||1;this.o.position.set(e.x,o??e.y-.03,e.z),this.o.rotation.set(0,Math.atan2(-r/u,t/u),0),this.o.scale.setScalar(o===null?1e-4:i),this.o.updateMatrix(),this.sombra.setMatrixAt(this.n++,this.o.matrix)}poner(t,n,r,i,a,o,s,c=1){this.g.visible=!0;let l=e.color(r,this.c),u=t.y-n,d=(e,t)=>{let n=o(e,t);return n===n&&Math.abs(n-u)<1.6?n:u},f=(e,t)=>{let n=o(e,t);return n===n?Math.abs(n-u)<1.6?n:u:u+.5},p=i?r*10:0,m=i?e6(r):0,h=Math.max(0,Math.min(.1,s-this.tp));this.tp=s;for(let e=0;e<10;e++)this.pop[e]=e<m&&e>=this.hechas?1:this.pop[e]*Math.exp(-h*9);this.hechas=m;let g=Math.round(m/10*this.NS),_=0;for(let e=0;e<2;e++)for(let r=0;r<this.NS;r++,_++){let a=(r+e*.5)/this.NS*y4+s*.22,o=n+.74+e*.13,c=t.x+Math.cos(a)*o,u=t.z-Math.sin(a)*o,f=i&&r<g,p=e===0||Math.sin(r*2.4+s*2.2)>.15;this.o.position.set(c,d(c,u)+.03+(f?.015:0),u),this.o.rotation.set(0,a+Math.PI/2,0),this.o.scale.setScalar(p?1-e*.28:1e-4),this.o.updateMatrix(),this.anillo.setMatrixAt(_,this.o.matrix),this.anillo.setColorAt(_,f?this.k.copy(l).multiplyScalar(1.1):this.k.setScalar(e?.7:.98))}this.anillo.instanceMatrix.needsUpdate=this.anillo.instanceColor.needsUpdate=!0,this.n=this.np=0;let v=0;if(p>.15)for(let{dir:e,arco:r}of a)if(r&&r.length>2){let e=0,t=r.reduce((e,t,n)=>n?e+Math.hypot(t.x-r[n-1].x,t.y-r[n-1].y,t.z-r[n-1].z):0,0),a=Math.max(.55,t/24),u=s*1.5%1,d=n+.3+u*a,f=0;for(let n=1;n<r.length;n++){let i=r[n-1],s=r[n],l=s.x-i.x,p=s.y-i.y,m=s.z-i.z,h=Math.hypot(l,p,m);for(;d<=e+h&&h>0;){let n=(d-e)/h,r={x:i.x+l*n,y:i.y+p*n,z:i.z+m*n},s=o(r.x,r.z);this.punto(r,(.72+.3*Math.min(1,d/t)+t*.012)*c*Math.min(1,f?1:u*1.4)*Math.min(1,(t-d)/a+.3),.97,s),f++,d+=a}e+=h}let p=r[r.length-1],m=o(p.x,p.z);if(m===m&&this.punto({x:p.x,y:m+.09,z:p.z},1.5*c,1,NaN),m===m&&p.y-m<1)for(let e=0;e<14;e++){let n=e/14*y4-s*.9,r=(.52+Math.sin(s*5)*.05)*Math.min(1.7,1+t*.03);this.o.position.set(p.x+Math.cos(n)*r,m+.04,p.z-Math.sin(n)*r),this.o.rotation.set(0,n+Math.PI/2,0),this.o.scale.setScalar(1),this.o.updateMatrix(),this.blanco.setMatrixAt(v,this.o.matrix),this.blanco.setColorAt(v++,i?this.k.copy(l).multiplyScalar(1.1):this.k.setScalar(1))}}else{let r=Math.cos(e),i=-Math.sin(e),a=m===10;for(let e=0;e<10&&e<p;e++){let o=Math.min(1,p-e),s=e<m,l=n+.3+e*.53*c,u=t.x+r*l,d=t.z+i*l,h=f(u,d),g=f(u+r*.2,d+i*.2);this.flecha({x:u,y:h+.1+this.pop[e]*.12,z:d},r,Math.max(-1,Math.min(1,(g-h)/.2)),i,(s?1+this.pop[e]*.55+(a?.12:0):.3+o*.45)*c*.96,s?1+(a?.25:this.pop[e]*.3):.52+o*.16,h+.018)}}for(let e of[this.punta,this.sombra])e.count=this.n,e.instanceMatrix.needsUpdate=!0;this.punta.instanceColor&&(this.punta.instanceColor.needsUpdate=!0),this.puntos.count=this.np,this.np&&(this.puntos.instanceMatrix.needsUpdate=!0,this.puntos.instanceColor.needsUpdate=!0),this.blanco.count=v,v&&(this.blanco.instanceMatrix.needsUpdate=!0,this.blanco.instanceColor.needsUpdate=!0),this.tiros.forEach((e,s)=>{let c=a[s];if(e.g.visible=!!c,!c)return;e.mat.color.copy(l),e.mat.emissive.copy(l),e.mat.emissiveIntensity=.16+r*.32;let f=e.sale;e.sale+=(+!!i-f)*(1-Math.exp(-h*16)),i||(e.sale=0),e.g.visible=e.sale>.02;let p=n+(.52+r*2.05)*e.sale,m=c.jala,g=Math.cos(m),_=-Math.sin(m),v=t.x-g*p,y=t.z-_*p,b=[0,.4,-.4].every(e=>{let t=o(v-g*e,y-_*e);return t===t&&Math.abs(t-u)<1.6});e.sube+=((b?0:.46)-e.sube)*.16;let x=Math.max(d(v,y),u-.1)+.13+e.sube,S=t.y-n*.25,C=Math.hypot(p,x-S),w=Math.atan2(S-x,p);e.g.position.set(v,x,y),e.g.rotation.set(0,m,w,`YZX`);let T=(.45+.55*e.sale)*(1+r*.1);e.banda.position.set(.3*T,0,0),e.banda.scale.set(Math.max(.05,C-.3*T-n*.8),1,1-r*.25),e.aro.scale.setScalar(T)})}ocultar(){this.g.visible=!1}},n6=class{g=new is;cubos;o=new rs;u;f=Math.random()*9;constructor(e=`#7cc4f2`,t=1){this.u={value:t};let n=(t,n)=>new Cm({transparent:!0,depthWrite:!1,side:2,uniforms:{uT:_3.uT,c:{value:new W(e)},o:this.u},vertexShader:`uniform float uT; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float h = uv.y; p.x += sin(uT * 2.3 + h * 3.4) * h * .42; p.z += cos(uT * 1.9 + h * 3.) * h * .42; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,fragmentShader:`uniform float uT, o; uniform vec3 c; varying vec2 vUv; ${y3} void main(){ float a = vUv.x * 6.28318, b = sin(a * ${n}. + vUv.y * 17. - uT * ${t}.); float n = ruido(vec2(vUv.x * 9. - uT * 2.4, vUv.y * 7. - uT * 1.5)); float k = smoothstep(.1, .75, b * .6 + n * .75); gl_FragColor = vec4(mix(c * .55, vec3(1.02), k), (.26 + k * .6) * smoothstep(0., .06, vUv.y) * (1. - smoothstep(.8, 1., vUv.y)) * o); }`}),r=(e,t)=>{let n=[];for(let r=0;r<=18;r++){let i=r/18;n.push(new V((.16+i**1.7*1.25)*e,i*t))}return new lm(n,36)};this.g.add(new K(r(1,3.4),n(11,2)),new K(r(.62,3),n(15,3))),this.cubos=new hd(new ef(.13,.13,.13),new mu({color:n3(e,1.25)}),22),this.cubos.frustumCulled=!1,this.g.add(this.cubos)}actualizar(e){for(let t=0;t<22;t++){let n=(t/22+e*.23)%1,r=.35+n**1.5*1.35,i=e*(6.5-n*2.5)+t*2.4+this.f;this.o.position.set(Math.cos(i)*r,n*3.1,Math.sin(i)*r),this.o.rotation.set(i,i*1.3,0),this.o.scale.setScalar(1.2-n*.5),this.o.updateMatrix(),this.cubos.setMatrixAt(t,this.o.matrix)}this.cubos.instanceMatrix.needsUpdate=!0}};function r6(e){let t=new is,n=(e,t)=>new K(new tf(e,48).rotateX(-Math.PI/2),new Cm({transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{uT:_3.uT},vertexShader:`varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float uT; varying vec2 v; ${y3} void main(){ float r = length(v), a = atan(v.y, v.x); ${t} }`})),r=n(1.05,`float n = ruido(vec2(a * 2.5 + 8. + uT * 3.5, r * 9.)); float k = smoothstep(.42, .55, r) * (1. - smoothstep(.62, 1., r)); gl_FragColor = vec4(mix(vec3(1.25, .12, .85), vec3(1.7, .75, .15), n) * (.6 + n * .8), k * (.55 + n * .45));`);r.position.y=.27,r.rotation.set(.2,0,.1);let i=n(e,`float s = sin(a * 3. + log(r + .05) * 9. + uT * 4.); gl_FragColor = vec4(vec3(.32, .08, .6), (.12 + .3 * smoothstep(.2, 1., s)) * (1. - smoothstep(.7, 1., r)) * smoothstep(.05, .2, r));`);i.position.y=.02;let a=new K(C4([{g:T4(.55,.6,.1,36),c:`#5a2fd0`,p:[0,.05,0]},{g:new mm(.5,.05,10,36),c:`#a98be8`,p:[0,.11,0],r:[Math.PI/2,0,0]}],!0),t3({roughness:.3})),o=new K(new pm(.42,28,20),new mu({color:`#050208`}));return o.position.y=.12,o.scale.y=.62,a.castShadow=o.castShadow=!0,t.add(i,a,o,r),t}var i6=class e{alto;g=new is;arcos;num;queda=-1;salto=0;static COL=[`#ff3b3b`,`#ffb000`,`#25d366`];static tex=[];static numero(t){return e.tex[t]??=(()=>{let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`);r.beginPath(),r.arc(64,64,58,0,y4),r.fillStyle=`#1b1430`,r.fill(),r.beginPath(),r.arc(64,64,49,0,y4),r.fillStyle=e.COL[t-1],r.fill(),r.fillStyle=`#ffffff`,r.strokeStyle=`#1b1430`,r.lineWidth=12,r.lineJoin=`round`,r.font=`900 76px Bungee, Rubik, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.strokeText(String(t),64,70),r.fillText(String(t),64,70);let i=new Cd(n);return i.colorSpace=si,i})()}constructor(e,t){this.alto=e,this.arcos=[0,1,2].map(n=>{let r=new np,i=n*y4/3+.16,a=(n+1)*y4/3-.16;r.absarc(0,0,t,i,a,!1),r.absarc(0,0,t-.11,a,i,!0);let o=new K(new om(r,{depth:.035,bevelEnabled:!1,curveSegments:14}).rotateX(-Math.PI/2),new mu);return o.position.y=e,o}),this.num=new su(new bl({transparent:!0,depthWrite:!1})),this.g.add(...this.arcos,this.num)}poner(t,n,r){t!==this.queda&&(this.queda>0&&(this.salto=1),this.queda=t,this.num.visible=t>0,t>0&&(this.num.material.map=e.numero(t),this.num.material.needsUpdate=!0),this.arcos.forEach((n,r)=>n.material.color.set(r<t?e.COL[t-1]:`#2a2438`).multiplyScalar(r<t?1.25:1))),this.salto=Math.max(0,this.salto-r*2.4);let i=.42*(1+this.salto*.9);this.num.scale.set(i,i,1),this.num.position.y=this.alto+.42+Math.sin(n*2.6)*.04+this.salto*.25}},a6={plaza:{piso:`#16c4de`,pared:`#a02fe8`,obst:`#ff5a4a`,bandera:`#ff4b45`,mec:[`#ff3d3d`,`#ffc21f`],cielo:[`#e6e8ef`,`#d2d5de`],mono:[`#ff6a55`,`#d4d7e1`,`#8f27d6`],bicho:[`#17c3a0`,`#ffd23f`,`#ff5fa2`],sol:`#fff6ea`,fuerzaSol:2.42,ambiente:.71,reflejo:.31,ui:{barra:`#6a1fb0`,barra2:`#4b1482`,acento:`#3fe0f5`,borde:`#3fe0f5`}},rebote:{piso:`#d9512c`,pared:`#ffb81c`,obst:`#1fa7a0`,bandera:`#1fa7a0`,mec:[`#2f49d8`,`#e4e7f0`],cielo:[`#f7ebc6`,`#f0d48c`],mono:[`#1fb3a6`,`#e2d6bb`,`#ff8a2a`],bicho:[`#3d5bf0`,`#ff5470`,`#ffffff`],sol:`#fff1cf`,fuerzaSol:2.34,ambiente:.68,reflejo:.28,ui:{barra:`#b8401f`,barra2:`#8a2c14`,acento:`#ffd34d`,borde:`#ffd34d`}},salto:{piso:`#0fc3cc`,pared:`#ff9fd0`,obst:`#6b4be0`,bandera:`#2f7cf0`,mec:[`#5b3fe0`,`#e4e7f0`],cielo:[`#e3e9ee`,`#ccd7df`],mono:[`#38cdb8`,`#d7dce4`,`#ff8cc6`],bicho:[`#ff8a3d`,`#ffe066`,`#7a5cff`],sol:`#fff8f0`,fuerzaSol:2.34,ambiente:.74,reflejo:.31,ui:{barra:`#b8387f`,barra2:`#862459`,acento:`#5ff0ee`,borde:`#5ff0ee`}},ventolera:{piso:`#2fa84f`,pared:`#1a8df0`,obst:`#ff8a1f`,bandera:`#ffe23a`,mec:[`#ff4b3a`,`#ffe23a`],cielo:[`#05030c`,`#2b1052`],mono:[`#b4dc92`,`#cfd1da`,`#6a35d0`],bicho:[`#ff6f91`,`#ffe23a`,`#5fe0ff`],sol:`#f4f2ff`,fuerzaSol:2.26,ambiente:.65,reflejo:.25,ui:{barra:`#0b5fae`,barra2:`#083f78`,acento:`#8dff5a`,borde:`#8dff5a`}},neon:{piso:`#17151f`,pared:`#5a3cc4`,obst:`#ff5530`,bandera:`#ffdf5a`,mec:[`#ff4a35`,`#e4e7f0`],cielo:[`#14e0b0`,`#02b48c`],mono:[`#ff5a40`,`#d2d4de`,`#4a2fb0`],bicho:[`#ff7a3d`,`#ffffff`,`#7a4dff`],sol:`#f1ecff`,fuerzaSol:2.34,ambiente:.68,reflejo:.34,oscuro:!0,ui:{barra:`#33207f`,barra2:`#231459`,acento:`#ff7a5c`,borde:`#ff7a5c`}},puertas:{piso:`#f2c78a`,pared:`#0f9c94`,obst:`#ff6a3d`,bandera:`#ff5a3c`,mec:[`#ff5a3c`,`#e8e4da`],cielo:[`#d9c8ff`,`#a98cf0`],mono:[`#ff7a45`,`#e2d5ba`,`#0d847d`],bicho:[`#ffcf3f`,`#ff5a7a`,`#2f49d8`],sol:`#fff4e4`,fuerzaSol:2.26,ambiente:.68,reflejo:.31,ui:{barra:`#0c6f6a`,barra2:`#084d4a`,acento:`#ffc766`,borde:`#ffc766`}}},o6=[`#ff3fa0`,`#ffb300`,`#35e06a`,`#38a6ff`],s6=[[`Rojo`,`#ff2e2a`],[`Azul`,`#2468ff`],[`Amarillo`,`#ffcc0a`],[`Verde`,`#14c23f`],[`Violeta`,`#a02fff`],[`Naranja`,`#ff7a0a`],[`Rosa`,`#ff62c4`],[`Blanco`,`#e6e8ef`]],c6=[`#ff3a30`,`#2f8cff`,`#ffd21f`,`#2bff5e`,`#b14dff`,`#ff8a1f`,`#ff6fd0`,`#e8f4ff`],l6=[`#f0b323`,`#aeb8cc`,`#c9753a`],u6=[1.95,1.3,.85],d6=()=>{let e=[{g:T4(.62,.56,.3,24),c:`#f0b323`,p:[0,0,0]},{g:T4(.65,.65,.08,24),c:`#d08c12`,p:[0,-.13,0]}];for(let t=0;t<6;t++){let n=t*y4/6,r=[Math.sin(n)*.5,.32,Math.cos(n)*.5];e.push({g:e3(.17,.4,10),c:`#f0b323`,p:r},{g:new pm(.085,12,8),c:[`#ff3d5e`,`#2f8cff`,`#22c96a`][t%3],p:[r[0],.54,r[2]]})}return C4(e,!0)},f6=class{tema;alCaer;g=new is;t=0;m=[];pub;serp;lluvia=0;rafaga=3.4;constructor(e,t,n,r){this.tema=t,this.alCaer=r;let i=v4(n*71+3),a=(e,t,n,r,i,a,o)=>{let s=new K(new g3(n,40,r,2,.1),new Tm({color:a,roughness:.55})),c=new K(new g3(n-.5,.12,r-.5,2,.05),new Tm({color:o,roughness:.5}));s.position.set(e,i-20.02,t),c.position.set(e,i,t),s.receiveShadow=c.receiveShadow=s.castShadow=!0,this.g.add(s,c)};a(0,0,14,8.4,0,t.pared,t.piso);let o=[];for(let[e,n,r,s]of[[-9.6,-3.4,-.6,3],[9.6,-3.6,.2,3],[-6.2,-8,1.4,3.4],[6.4,-8.4,.8,3.4],[0,-10,2.2,3.6]]){let c=t.mono[i()*3|0];a(e,n,s,s,r,c,c),o.push({x:e,y:r+.06,z:n})}let s=[];for(let e=0;e<13;e++){let e=.5+i()*.9;s.push({g:new g3(e,e,e,2,.05),c:new W(t.pared).lerp(new W(`#ffffff`),i()*.22),p:[-6.4+i()*12.8,-1.2-i()*6,4.2+(i()-.5)*.3]})}let c=new K(C4(s,!0),t3());c.castShadow=c.receiveShadow=!0,this.g.add(c),this.pub=new s3(o,n),this.pub.reaccionar(`festejo`,1e6),this.serp=new u3({x:0,y:-4.5,z:-17},15,6,t.bicho),this.g.add(this.pub.g,this.serp.g);let l=new pm(1,48,32),u=[0,-2.55,2.55];e.forEach((t,n)=>{let r=n<3,a=r?[.72,.64,.6][n]:.38,o=r?u6[t.puesto-1]:0,s=u[n],c=0;if(r||(s=(n-3-(e.length-4)/2)*1.32,c=3.05),r){let e=l6[t.puesto-1],n=function(e,t,n){let r=document.createElement(`canvas`),i=Math.round(256*n),a=Math.min(170,i*.94);r.width=256,r.height=i;let o=r.getContext(`2d`);o.fillStyle=t,o.fillRect(0,0,256,i),o.fillStyle=`rgba(0,0,0,.16)`;for(let[e,t]of[[0,0],[2,0],[5,1],[6,3],[0,5],[7,7],[2,7],[4,6],[7,5]])o.fillRect(e*32,t*32,32,32);o.font=`900 ${a}px Bungee, Rubik, sans-serif`,o.textAlign=`center`,o.textBaseline=`middle`,o.lineJoin=`round`,o.lineWidth=a*.15,o.strokeStyle=`#1b1430`,o.strokeText(String(e),128,i/2+a*.06),o.fillStyle=`#ffffff`,o.fillText(String(e),128,i/2+a*.06);let s=new Cd(r);return s.colorSpace=si,s.anisotropy=4,s}(t.puesto,e,o/2.4),r=new Tm({color:e,roughness:.38,metalness:.12}),i=new K(new ef(2.4,o,2.3),[r,r,r,r,new Tm({map:n,roughness:.4}),r]),a=new K(new g3(2.56,.14,2.46,2,.05),new Tm({color:new W(e).lerp(new W(`#ffffff`),.22),roughness:.4}));i.position.set(s,o/2+.06,0),a.position.set(s,o+.1,0);for(let e of[i,a])e.castShadow=e.receiveShadow=!0,this.g.add(e)}let d=new W(s6[t.color][1]),f=new is,p=new K(l,new Em({color:d,roughness:.32,clearcoat:.6,clearcoatRoughness:.2,normalMap:S3(),emissive:d,emissiveIntensity:.08})),m=new K((e=>C4([...[-1,1].flatMap(e=>[{g:new pm(.24,18,14),c:`#f4f5fa`,p:[e*.34,.22,.84],s:[1,1.15,.55]},{g:new pm(.12,14,10),c:`#17131f`,p:[e*.32,.24,.97],s:[1,1.2,.5]}]),e?{g:new pm(.26,20,10,0,y4,Math.PI/2,Math.PI/2),c:`#5b1022`,p:[0,-.14,.87],s:[1.15,1,.5]}:{g:new mm(.17,.045,8,18,Math.PI),c:`#17131f`,p:[0,-.3,.93]}],!0))(r),t3({roughness:.3}));if(p.castShadow=!0,f.add(p,m),t.puesto===1){let e=new K(d6(),t3({roughness:.28,metalness:.2}));e.position.y=1.05,e.rotation.z=-.12,e.castShadow=!0,f.add(e)}f.scale.setScalar(a),f.position.set(s,30,c),this.g.add(f),this.m.push({i:t.i,g:f,r:a,x:s,z:c,piso:(r?o+.17:.06)+a,entra:r?[2.5,1.5,.6][n]*(e.length>1?1:.3):.2+n*.12,cayo:!1,f:i()*9,alto:a*(t.puesto===1?2.05:1.25),puesto:t.puesto,abajo:!r})})}cabezas(){return this.m.filter(e=>e.cayo).map(e=>({i:e.i,abajo:e.abajo,p:e.abajo?{x:e.x,y:0,z:e.z+.45}:{x:e.x,y:e.piso+e.alto+.12,z:e.z}}))}actualizar(e,t,n){this.t+=e;for(let e of this.m){let t=this.t-e.entra;if(t<0){e.g.visible=!1;continue}e.g.visible=!0;let n=0,r=0,i=1;if(t<.55)n=7*(1-(t/.55)**2);else{e.cayo||(e.cayo=!0,this.alCaer(e.puesto,{x:e.x,y:e.piso-e.r,z:e.z}));let a=t-.55,o=!e.abajo,s=a/(o?.62+e.puesto*.05:1.1),c=s%1,l=(o?.95-Math.min(3,e.puesto)*.14:.22)*b4(a*.9+.35,0,1);n=4*c*(1-c)*l,i=1+(c<.12?-(.12-c)*1.6:c>.9?-(c-.9)*1.1:.06),o&&Math.floor(s)%4==3&&(r=c*c*(3-2*c)*y4)}e.g.position.set(e.x,e.piso+n-(1-i)*e.r,e.z),e.g.rotation.set(0,r+Math.sin(this.t*1.7+e.f)*.28,Math.sin(this.t*3.1+e.f)*.1),e.g.scale.set(e.r*(2-i),e.r*i,e.r*(2-i))}(this.lluvia-=e)<=0&&(this.lluvia=.09,n({x:(Math.random()-.5)*13,y:7.4+Math.random(),z:-2.5+Math.random()*5.5},2,!0)),(this.rafaga-=e)<=0&&(this.rafaga=2.2+Math.random()*1.6,n({x:Math.random()<.5?-4.6:4.6,y:.3,z:.8},46,!1)),this.pub.actualizar(e,t,{x:0,y:1.5,z:0}),this.serp.actualizar(e,t)}camara(e,t,n,r){let i=Math.tan(e.fov*Math.PI/360),a=1-(1-b4(this.t/3.2,0,1))**3,o=Math.max(2.95/(i*(1-r.y)),4.75/(t/n*i*(1-r.x)))+1.4+(1-a)*9,s=Math.sin(this.t*.22)*.24+(1-a)*.9,c=.2+(1-a)*.35;e.aspect=t/n,e.setViewOffset(t,n,t*r.x/2,n*r.y/2,t,n),e.position.set(Math.sin(s)*Math.cos(c)*o,1.75+Math.sin(c)*o,Math.cos(s)*Math.cos(c)*o),e.up.set(0,1,0),e.lookAt(0,1.55,0),e.updateMatrixWorld()}soltar(){this.pub.soltar(),this.serp.soltar(),this.g.traverse(e=>{let t=e.material;if(Array.isArray(t))for(let e of t)e.map?.dispose()}),i3(this.g),this.tema}},p6={O:[737,`679,189 678,159 673,131 666,106 654,82 638,60 618,41 599,28 577,17 552,8 524,0 503,-5 480,-8 455,-11 428,-13 399,-15 369,-15 339,-15 310,-13 283,-11 259,-9 236,-5 214,0 186,8 160,17 139,28 120,41 100,60 84,82 72,106 64,132 60,159 58,189 58,530 60,560 64,588 72,614 84,638 100,659 120,678 139,691 161,702 186,712 214,720 235,725 258,728 283,731 310,733 339,735 369,735 399,735 428,733 455,731 479,728 502,725 524,720 552,712 578,702 599,691 618,678 638,659 654,637 666,614 673,588 678,560 679,530|285,225 287,212 292,201 300,192 314,184 337,180 369,178 401,180 424,184 438,192 446,201 451,212 453,225 453,494 451,507 447,518 438,527 424,534 401,539 369,540 337,539 314,534 300,527 292,518 287,507 285,494`],G:[708,`619,0 304,0 274,1 245,3 219,7 194,12 172,20 152,28 134,38 118,50 102,65 89,83 78,103 69,125 63,149 59,175 58,204 58,516 59,545 63,571 69,595 78,617 89,637 102,655 118,670 134,682 152,692 172,700 194,708 219,713 245,717 274,719 304,720 554,720 574,716 586,704 590,684 590,563 586,543 574,531 554,527 346,527 319,524 300,514 289,499 285,477 285,238 288,217 296,201 311,192 331,189 428,189 428,345 432,365 444,377 464,381 619,381 639,377 651,365 655,345 655,36 651,16 639,4`],L:[695,`614,0 105,0 85,4 73,16 69,36 69,684 73,704 85,716 105,720 260,720 280,716 292,704 296,684 296,189 433,189 433,351 437,371 449,383 469,387 614,387 634,383 646,371 650,351 650,36 646,16 634,4`],F:[618,`260,0 105,0 85,4 73,16 69,36 69,684 73,704 85,716 105,720 551,720 571,716 583,704 587,684 587,565 583,545 571,533 551,529 296,529 296,425 470,425 490,421 502,409 506,389 506,269 502,249 490,237 470,233 296,233 296,36 292,16 280,4`],A:[730,`273,36 269,16 257,4 237,0 90,0 70,4 58,16 54,36 54,300 55,321 58,344 64,369 69,389 76,411 84,435 93,460 180,687 191,705 208,716 231,720 500,720 523,716 540,705 550,687 637,460 646,435 654,411 661,389 666,369 672,344 675,321 676,300 676,36 672,16 660,4 640,0 489,0 467,4 454,16 450,36 450,176 273,176|330,510 283,358 440,358 393,510 388,519 381,525 374,527 349,527 342,525 335,519`],Z:[660,`578,0 82,0 62,4 50,16 46,36 46,170 49,193 57,214 71,232 314,527 100,527 80,531 68,543 64,563 64,684 68,704 80,716 100,720 560,720 580,716 592,704 596,684 596,535 593,512 585,491 571,472 339,191 578,191 598,187 610,175 614,155 614,36 610,16 598,4`]},m6=`GOLFAZO`,h6=-.02,g6=1.25,_6=.88,v6=.034,y6=.05,b6=.172,x6=.082,S6=.08600000000000001,C6=[[430,625],[369,640],[182,420],[182,330],[365,610],[330,622],[369,360]],w6=[`#ff3d5e`,`#ffd21f`,`#22e06a`,`#2f8cff`,`#b14dff`,`#ffffff`];function T6(e,t){let n=e.length,r=e.map((t,r)=>{let i=e[(r+1)%n],a=Math.hypot(i[0]-t[0],i[1]-t[1])||1;return[(i[1]-t[1])/a,-(i[0]-t[0])/a]});return e.map((e,i)=>{let a=r[(i+n-1)%n],o=r[i],s=a[0]+o[0],c=a[1]+o[1],l=Math.min(2.4,2/Math.max(.3,s*s+c*c));return[e[0]+s*l*t,e[1]+c*l*t]})}var E6=class{x;k;c;v=0;m=0;constructor(e=0,t=130,n=9){this.x=e,this.k=t,this.c=n,this.m=e}paso(e){this.v+=((this.m-this.x)*this.k-this.v*this.c)*e,this.x+=this.v*e}},eb=class{s=new ps;cam=new cg(30,1,1,60);visible=!1;ancho;raiz=new is;letras=[];uC=[];part=new w3(220);pel=[];bandera=new is;pano;palo=new E6(0,260,5);lienzo=document.createElement(`canvas`);tx;txt=`1`;colB=`#ff3f5a`;sol=new dg(`#fff6ea`,2.05);zs=[];mz=[];t=0;ojo={x:new E6(0,40,9),y:new E6(0,40,9)};prox=3.2;gesto=5;sale=0;ray=new r_;tareas=[];futbol=0;copa;paloM;dormido=!1;golazo=!1;oro=!1;quieto=!1;zonas=[];zona(e,t,n,r,i,a,o){let s=new K(new ef(n,r,i),new mu({visible:!1}));s.position.set(a,o,0),s.userData.i=t,e.add(s),this.zonas.push(s)}constructor(){let e=0,t=[...m6].map(e=>p6[e][0]/1e3),n=t.reduce((e,t)=>e+t+h6,.02);this.ancho=n,[...m6].forEach((r,i)=>{let a={cL:{value:new W},cB:{value:new W},cP:{value:new W(i<4?`#eceaf6`:`#ffae0a`)},uOro:{value:0}};this.uC.push(a);let o=p6[r][1].split(`|`).map(e=>e.split(` `).map(e=>e.split(`,`).map(e=>e/1e3)));i===6&&(o=[o[0],Array.from({length:44},(e,t)=>[.369+Math.cos(t/44*y4)*b6,.36+Math.sin(t/44*y4)*b6/g6])]);let s=new K(function(e,t,n){let r=[],i=[],a=[],o=(e,n)=>new H(e[0]-t/2,n,-(e[1]-.36)*g6),s=new H,c=new H,l=(e,t,n,o,l,u,d)=>{let f=s.subVectors(t,e).cross(c.subVectors(n,e)).dot(o)<0;for(let[s,c]of f?[[e,o],[n,u],[t,l]]:[[e,o],[t,l],[n,u]])r.push(s.x,s.y,s.z),i.push(c.x,c.y,c.z),a.push(d)},u=new H(0,1,0),d=[];e.forEach((e,t)=>{if(n&&t){d.push(e);return}let r=e.length,i=T6(e,.011),a=T6(e,.023000000000000003),s=T6(e,v6);d.push(s.filter((e,t)=>{let n=s[(t+r-1)%r];return Math.hypot(e[0]-n[0],e[1]-n[1])>.007}));let c=e.map((t,n)=>{let i=e[(n+1)%r],a=Math.hypot(i[0]-t[0],i[1]-t[1])||1;return new H(-(i[1]-t[1])/a,0,-(i[0]-t[0])/a*1)});for(let t=0;t<r;t++){let n=(t+1)%r,d=c[t],f=c[(t+r-1)%r],p=c[n],m=f.dot(d)>.8?f.clone().add(d).normalize():d,h=p.dot(d)>.8?p.clone().add(d).normalize():d,g=(e,r,i,a,s,c,u)=>{let d=o(e[t],r),f=o(e[n],r),p=o(i[n],a),m=o(i[t],a);l(d,f,p,s,c,c,u),l(d,p,m,s,c,s,u)},_=(e,t)=>e.clone().multiplyScalar(t).add(u).normalize();g(e,-.62,e,.03900000000000001,m,h,0),g(e,.03900000000000001,i,y6,_(m,1),_(h,1),1),g(i,y6,a,y6,u,u,1),g(a,y6,s,.03900000000000001,_(m,-1),_(h,-1),1),g(s,.03900000000000001,s,0,m.clone().negate(),h.clone().negate(),1)}});let f=d.map(e=>e.map(e=>new V(e[0],e[1]))),p=f.flat();for(let e of rm.triangulateShape(f[0],f.slice(1))){let[t,n,r]=e.map(e=>o([p[e].x,p[e].y],0));l(t,n,r,u,u,u,2)}let m=new ll;return m.setAttribute(`position`,new G(r,3)),m.setAttribute(`normal`,new G(i,3)),m.setAttribute(`parte`,new G(a,1)),m}(o,t[i],i===6),function(e){let t=new Tm({roughness:.46,transparent:!0});return t.onBeforeCompile=t=>{Object.assign(t.uniforms,e,{uT:_3.uT,uMoco:_3.uMoco,uHielo:_3.uHielo}),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
attribute float parte; varying float vK; varying vec3 vPos;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vK = parte; vPos = position;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
      uniform vec3 cL, cB, cP; uniform float uT, uMoco, uHielo, uOro; varying float vK; varying vec3 vPos; ${y3}`).replace(`#include <color_fragment>`,`
        diffuseColor.rgb = vK > 1.5 ? cP : vK > .5 ? cB : cL;
        if ( vK > 1.5 ) {
          vec2 q = vPos.xz * 15. + .3; float a1 = h2( floor( q ) ); vec2 f = abs( fract( q ) - .5 ); float cerca = 1. - smoothstep( .25, .8, fwidth( q.x ) + fwidth( q.y ) );
          diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .11 - smoothstep( .4, .5, max( f.x, f.y ) ) * .1 ) * cerca;
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1., .62, .08 ) * ( 1.05 + .5 * pow( .5 + .5 * sin( ( vPos.x - vPos.z ) * 5. - uT * 2.2 ), 14. ) ), uOro );
          float hi = smoothstep( 0., .25, uHielo * 1.3 - ruido( vPos.xz * 3. ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .3, .62, .86 ), vec3( .72, .9, 1. ), ruido( vPos.xz * 9. ) ), hi * .85 );
        } else if ( vK < .5 ) {
          vec3 q = vPos * 7. + .013; diffuseColor.rgb *= 1. + ( h1( floor( q ) ) - .5 ) * .12 + step( .86, h1( floor( q * .5 ) + 31. ) ) * .1;
        }
        if ( vK < 1.5 && uMoco > .001 ) { float a = vPos.x * 11. + vPos.z * 7., n = ruido( vec2( a, 3. ) ), baja = ( .03 + .3 * n * n ) * uMoco; diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .3 + .6 * n ), smoothstep( -.012, .008, vPos.y - ( ${y6.toFixed(3)} - baja ) ) ); }
        diffuseColor.a = vK < .5 ? smoothstep( ${(-.62).toFixed(3)}, ${(-.186).toFixed(3)}, vPos.y ) : 1.;`)},t.customProgramCacheKey=()=>`letra`,t}(a)),c=new is;s.castShadow=s.receiveShadow=!0,s.userData.i=i,c.add(s),this.raiz.add(c);let l=e+t[i]/2-n/2;e+=t[i]+h6,this.zona(this.raiz,i,t[i]+h6,.24,.8*g6,l,-.06),this.letras.push({g:c,malla:s,x0:l,x:new E6(l,60,9),y:new E6(-3.4),rx:new E6(0),rz:new E6(0),ry:new E6(0,34,6),espera:0,alza:0})});let r=this.letras[6].g,i=new nf(b6,b6,.4,44,1,!0).translate(0,-.2,0);this.copa=new Tm({side:1,roughness:.9,vertexColors:!0});let a=[];for(let e=0;e<i.attributes.position.count;e++){let t=i.attributes.position.getY(e)>-.01?.8:.07;a.push(t,t,t)}i.setAttribute(`color`,new G(a,3));let o=new K(new dm(.16799999999999998,.19599999999999998,56).rotateX(-Math.PI/2).translate(0,.004,0),new Tm({color:`#ffffff`,roughness:.5}));o.receiveShadow=!0;let s=new K(new tf(b6,40).rotateX(-Math.PI/2).translate(0,-.4,0),new mu({color:`#0d0718`})),c=new K(i,this.copa);c.receiveShadow=!0,r.add(c,s,o),this.paloM=new Tm({color:`#ffffff`,roughness:.4,emissive:`#ffffff`,emissiveIntensity:.3});let l=new K(new g3(.055,1.62,.055,2,.016).translate(0,.41000000000000003,0),this.paloM);l.castShadow=!0;let u=[],d=[],f=[];for(let e=0;e<=4;e++)for(let t=0;t<=14;t++){let n=e/4;if(u.push(t/14*(1-.2*(1-Math.abs(n*2-1)))*.7,n*.56,0),d.push(t/14,n),t<14&&e<4){let n=e*15+t;f.push(n,n+1,n+14+2,n,n+14+2,n+14+1)}}let p=new ll;p.setAttribute(`position`,new G(u,3)),p.setAttribute(`uv`,new G(d,2)),p.setIndex(f),p.computeVertexNormals(),p.userData.p0=Float32Array.from(u),this.lienzo.width=280,this.lienzo.height=224,this.tx=new Cd(this.lienzo),this.tx.colorSpace=si,this.tx.anisotropy=4,this.pano=new K(p,new Tm({map:this.tx,side:2,roughness:.6,emissive:`#ffffff`,emissiveMap:this.tx,emissiveIntensity:.5})),this.pano.position.set(.022,.64,0),this.pano.castShadow=!0,this.pano.userData.i=7,l.userData.i=7,this.bandera.add(l,this.pano),r.add(this.bandera),this.zona(this.bandera,7,.86,.74,.3,.34,.92);for(let e=0;e<4;e++){let e=new K(new pm(x6,28,20),new Em({roughness:.3,clearcoat:.7,normalMap:S3()}));e.castShadow=!0,e.visible=!1,this.raiz.add(e),this.pel.push({m:e,l:[],t:0})}let m=document.createElement(`canvas`);m.width=m.height=96;let h=m.getContext(`2d`);h.font=`900 84px Bungee, Rubik, sans-serif`,h.textAlign=`center`,h.textBaseline=`middle`,h.lineWidth=12,h.strokeStyle=`#1b1430`,h.lineJoin=`round`,h.strokeText(`Z`,48,52),h.fillStyle=`#fff`,h.fillText(`Z`,48,52);let g=new Cd(m);g.colorSpace=si;for(let e=0;e<3;e++){let e=new bl({map:g,transparent:!0,depthWrite:!1}),t=new su(e);t.visible=!1,this.raiz.add(t),this.zs.push(t),this.mz.push(e)}let _=this.sol.shadow.camera;_.left=-3,_.right=3,_.top=2,_.bottom=-2,_.near=1,_.far=16,this.sol.castShadow=!0,this.sol.shadow.mapSize.set(2048,1024),this.sol.shadow.bias=-6e-4,this.sol.shadow.normalBias=.012,this.sol.shadow.radius=3,this.raiz.add(this.part.m),this.s.add(this.raiz,this.sol,this.sol.target,new Ch(`#ffffff`,`#7a6fa0`,.5)),this.s.environmentIntensity=.22,this.pintar()}pintar(){let e=this.lienzo.getContext(`2d`),t=this.txt;e.fillStyle=`#ffffff`,e.fillRect(0,0,280,224),e.fillStyle=this.colB,e.fillRect(0,17,258,190),e.beginPath(),e.arc(112,112,70,0,y4),e.fillStyle=`#ffffff`,e.fill(),e.fillStyle=`#1b1430`,e.font=`900 ${t.length>1?78:108}px Bungee, Rubik, sans-serif`,e.textAlign=`center`,e.textBaseline=`middle`,e.fillText(t,112,119),this.tx.needsUpdate=!0}numero(e){this.txt=e,this.pintar(),this.palo.v+=5}tema(e,t){let n=new W(e.pared).lerp(new W(e.ui.barra),.6),r=n.clone().lerp(new W(`#ffffff`),.16);for(let e of this.uC)e.cL.value.copy(n),e.cB.value.copy(r);this.copa.color.copy(n),this.colB=e.bandera,this.s.environment=t,this.pintar()}ubicar(e,t,n,r,i){this.cam.fov=2*Math.atan(i/n/2/15)*180/Math.PI,this.cam.aspect=r/i,this.cam.position.set(0,0,15),this.cam.updateProjectionMatrix(),this.raiz.position.set((e-r/2)/n,(i/2-t)/n,0),this.sol.target.position.copy(this.raiz.position),this.sol.position.copy(this.raiz.position).add(this.dirSol)}dirSol=new H(-2.2,5.4,6.2);entrar(){this.visible=!0,this.sale=0,this.prox=3.4,this.letras.forEach((e,t)=>{e.y.x=-3.4,e.y.v=0,e.y.m=-3.4,e.rz.x=(Math.random()-.5)*.9,e.rx.x=(Math.random()-.5)*.8,e.espera=.12+t*.085}),this.bandera.scale.setScalar(.001),this.luego(1.15,()=>{this.bandera.userData.crece=1,this.palo.v+=9}),this.bandera.userData.crece=0}salir(){if(this.visible&&!this.sale){this.sale=.001,this.tareas=[];for(let e of this.letras)e.y.m=-4.5,e.espera=0;for(let e of this.pel)e.m.visible=!1,e.l=[]}}luego(e,t){this.tareas.push({t:e,f:t})}apuntar(e,t,n,r){this.ojo.x.m=b4((e/n-.22)*.5,-.3,.34),this.ojo.y.m=b4((t/r-.25)*.3,-.14,.2);let i=this.cual(e,t,n,r);return this.letras.forEach((e,t)=>{e.alza=t===i||i===7&&t===6?.09:0}),i}cual(e,t,n,r){if(!this.visible||this.sale)return-1;this.ray.setFromCamera(new V(e/n*2-1,1-t/r*2),this.cam);let i=this.ray.intersectObjects([...this.letras.map(e=>e.malla),...this.bandera.children],!1)[0]??this.ray.intersectObjects(this.zonas,!1)[0];return i?i.object.userData.i:-1}golpear(e,t=1){let n=this.letras[e];n&&(n.y.v-=2.6*t,n.rz.v+=(Math.random()-.5)*5*t,n.rx.v+=(Math.random()-.3)*4*t)}saltar(e,t=1){let n=this.letras[e];n.y.v+=3.4*t,n.rz.v+=(Math.random()-.5)*3*t}girar(e){let t=this.letras[e];t.ry.m+=y4,t.y.v+=3}sacudirBandera(){this.palo.v+=12}ola(e=1){this.letras.forEach((t,n)=>this.luego(n*.07,()=>this.saltar(n,e)))}confeti(e=60){let t=this.letras[6];this.part.emitir(e,{p:{x:t.x.x,y:.2,z:0},col:w6,vel:1.1,sube:3.4,vida:1.8,g:3.4,tam:.075,papel:!0,luz:1.1})}fiesta(){this.ola(1.5),this.letras.forEach((e,t)=>this.luego(t*.1,()=>this.part.emitir(22,{p:{x:e.x.x,y:.15,z:0},col:w6,vel:1,sube:3.6,vida:1.9,g:3.4,tam:.075,papel:!0,luz:1.15})))}sinF(e){if(this.golazo||!this.visible)return!1;this.golazo=!0;let t=this.letras[3],n=p6.F[0]/1e3+h6;for(let e=0;e<7;e++)this.luego(e*.09,()=>{t.rz.v+=e%2?9:-9});return this.prox=14,this.luego(.7,()=>{t.y.m=-4.4}),this.luego(1.15,()=>{this.letras.forEach((e,t)=>{t!==3&&(e.x.m=e.x0+(t<3?n/2:-n/2))})}),this.luego(2,()=>{this.futbol=9,this.jugar(`escala`),this.alGol=e}),this.luego(8.6,()=>{this.letras.forEach(e=>{e.x.m=e.x0,e.x.v+=e.x0<t.x0?-1.4:1.4}),t.y.m=0,t.y.v=5}),this.luego(9.6,()=>{this.ola(.7),this.golazo=!1}),!0}alGol=null;pie(e,t=0,n=0){let r=this.letras[e],i=p6[m6[e]][0]/1e3;return new H(r.x.m+C6[e][0]/1e3-i/2+t,S6,-(C6[e][1]/1e3-.36)*g6+n)}jugar(e){let t=this.pel.find(e=>!e.m.visible);if(!t)return;let n=[`escala`,`escala`,`largo`,`derecha`,`borde`,`erra`,`lluvia`],r=e??n[Math.random()*n.length|0];if(r===`lluvia`){for(let e=0;e<3;e++)this.luego(e*.38,()=>this.jugar(`largo`));return}let i=this.pie(6),a={a:i,b:i.clone().setY(-.55),alto:0,dur:.3},o=()=>{this.sacudirBandera(),this.confeti(this.futbol>0?150:34),this.luego(.12,()=>this.ola(.55)),this.alGol?.(),this.alGol=null},s=[],c=(e,t,n,r,i)=>s.push({a:e,b:t,alto:n,dur:r,al:i});if(r===`escala`||r===`erra`){let e=new H(-this.ancho/2-.9,1.7,.2),t=[0,1,2,3,4,5].filter(e=>!(this.golazo&&e===3));for(let n of t){let t=this.pie(n);c(e,t,e.y>1?.1:.42,e.y>1?.5:.4,()=>this.pique(n,t)),e=t}if(r===`escala`)c(e,i,.55,.46,void 0);else{let t=i.clone().add(new H(.02,.5,0));c(e,t,.35,.34,()=>{this.palo.v+=16}),c(t,new H(this.ancho/2+.75,-2.6,.5),.25,.8,()=>{this.letras.forEach((e,t)=>{e.rx.v+=3.4+t*.2,--e.y.v})})}}else if(r===`largo`){let e=3+(Math.random()*3|0),t=this.golazo&&e===3?4:e,n=this.pie(t);c(new H(-this.ancho/2-1,1+Math.random(),.8),n,1,.8,()=>this.pique(t,n)),c(n,i,.7,.55)}else if(r===`derecha`)c(new H(this.ancho/2+1.4,2.2,.3),i,.3,.7);else{let e=this.pie(5);c(new H(-1,2.2,1.2),e,.3,.6,()=>this.pique(5,e)),c(e,i.clone().add(new H(-.172-.055,0,0)),.25,.4),s.push({a:i,b:i,alto:0,dur:1.5,aro:.22699999999999998})}r!==`erra`&&(a.al=o,s.push(a)),t.l=s,t.t=0,t.m.visible=!0;let l=t.m.material,u=this.futbol>0;l.color.set(u?`#ffffff`:s6[Math.random()*s6.length|0][1]),this.vestir(l,u),t.m.scale.setScalar(u?1.35:1)}pique(e,t){this.golpear(e,.75),this.part.emitir(7,{p:t,col:[`#ffffff`,e<4?`#d9d6ee`:`#ffe08a`],vel:.7,sube:.9,vida:.4,g:3,tam:.035})}vestir(e,t){e.userData.fut!==t&&(e.userData.fut=t,e.normalScale.setScalar(+!t),e.onBeforeCompile=t?e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vD;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vD = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vD;`).replace(`#include <color_fragment>`,`vec3 d = abs( normalize( vD ) ); float k = max( max( dot( d, vec3( 0., .5257, .8507 ) ), dot( d, vec3( .5257, .8507, 0. ) ) ), dot( d, vec3( .8507, 0., .5257 ) ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .02 ), smoothstep( .925, .935, k ) );`)}:()=>{},e.customProgramCacheKey=()=>t?`futbol`:`golf`,e.needsUpdate=!0)}v=new H;eje=new H;qt=new aa;actualizar(e,t){if(!this.visible)return;e=Math.min(e,.05),this.t+=e;let n=this.t,r=+!this.quieto;if(this.sol.castShadow=t,this.sale&&(this.sale+=e)>.55){this.visible=!1;return}for(let t of[...this.tareas])(t.t-=e)<=0&&(this.tareas.splice(this.tareas.indexOf(t),1),t.f());this.futbol>0&&(this.futbol-=e),this.ojo.x.paso(e),this.ojo.y.paso(e),this.raiz.rotation.set(_6+this.ojo.y.x+Math.sin(n*.7)*.035*r,0,0),this.raiz.rotateY(.05+this.ojo.x.x*.35+Math.sin(n*.53)*.03*r),this.raiz.rotateZ(-this.ojo.x.x*.3+Math.sin(n*.41+1)*.02*r);let i=this.dormido?.45:1;this.letras.forEach((t,a)=>{t.espera>0&&(t.espera-=e)<=0&&(t.y.m=0);for(let n=0;n<3;n++)for(let n of[t.x,t.y,t.rx,t.rz,t.ry])n.paso(e/3);let o=Math.sin(n*1.5*i+a*.75)*(this.dormido?.035:.022)*r,s=this.dormido?a%2?.13:-.13:0;t.rz.m=s,t.g.position.set(t.x.x,t.y.x+o+(t.alzaV=(t.alzaV??0)+(t.alza-(t.alzaV??0))*Math.min(1,e*12)),0),t.g.rotation.set(t.rx.x+Math.cos(n*1.5*i+a*.75)*.022*r,t.ry.x,t.rz.x+Math.sin(n*.9+a*1.7)*.014*r),this.uC[a].uOro.value+=(+!!this.oro-this.uC[a].uOro.value)*Math.min(1,e*2)}),this.palo.paso(e);let a=this.bandera.userData.crece??1,o=this.bandera.scale.x+(a-this.bandera.scale.x)*Math.min(1,e*9);this.bandera.scale.setScalar(Math.max(.001,o)),this.bandera.rotation.set(0,0,b4(this.palo.x,-.5,.5)*.5+Math.sin(n*1.3)*.012*r);let s=this.pano.geometry.attributes.position,c=this.pano.geometry.userData.p0,l=(.055+Math.min(.06,Math.abs(this.palo.v)*.006))*(r||.5),u=this.dormido?2.4:6.2;for(let e=0;e<s.count;e++){let t=c[e*3],r=c[e*3+1],i=Math.min(1,t/.45),a=t*8.5-n*u+r*1.4;s.setXYZ(e,t*.985,r+Math.sin(a*.8)*.018*i,Math.sin(a)*l*i)}s.needsUpdate=!0,this.pano.geometry.computeVertexNormals();for(let t of this.pel)if(t.m.visible){let n=t.l[0];if(!n){t.m.visible=!1;continue}t.t+=e/n.dur;let r=Math.min(1,t.t),i=this.v.copy(t.m.position);if(n.aro){let e=Math.PI+r*y4*1.6,i=n.aro*(1-Math.max(0,r-.75)*1.6);t.m.position.set(n.a.x+Math.cos(e)*i,S6+Math.min(0,(.92-r)*.4),n.a.z+Math.sin(e)*i)}else t.m.position.lerpVectors(n.a,n.b,n.alto||n.a.y>n.b.y+.3&&n.a.x!==n.b.x?r:r*r),t.m.position.y+=4*n.alto*r*(1-r);let a=t.m.position.x-i.x,o=t.m.position.z-i.z,s=Math.hypot(a,o);s>1e-4&&s<1&&(this.eje.set(o/s,0,-a/s),t.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje,s/x6*.6))),t.t>=1&&(t.t=0,t.l.shift(),n.al?.(),t.l.length||(t.m.visible=!1))}if(this.zs.forEach((e,t)=>{if(e.visible=this.dormido,!this.dormido)return;let r=(n*.33+t/3)%1,i=this.letras[5];e.position.set(i.x.x+.12+r*.5+Math.sin(r*7)*.06,.3+r*1.5,-.3),e.scale.setScalar(.12+r*.24),this.mz[t].opacity=Math.sin(r*Math.PI)}),this.part.actualizar(e),!(this.sale||this.dormido||this.quieto)&&((this.prox-=e)<=0&&(this.prox=6+Math.random()*6,this.jugar()),!this.golazo&&(this.gesto-=e)<=0)){this.gesto=3+Math.random()*5;let e=Math.random()*7|0,t=Math.random();t<.3?this.saltar(e,.8):t<.45?this.ola(.6):t<.6&&e<6?this.girar(e):t<.8?this.letras[e].rz.v+=7:this.letras.forEach((e,t)=>{e.rx.v+=Math.sin(t*1.3)*3})}}},tb=[`#ff3d5e`,`#ffd21f`,`#22e06a`,`#2f8cff`,`#b14dff`,`#ffffff`],nb=e=>e[Math.random()*e.length|0],rb=(e,t)=>e+Math.random()*(t-e),ib=[`¡HOYO EN UNO O NADA!`,`SE BUSCA PELOTA ROJA`,`VENDO PALO CASI SIN USO`,`MAMÁ, SALÍ EN EL MENÚ`,`NO MIRES PARA ABAJO`,`AFLOJALE A LA FUERZA`,`HOY: VIENTO GRATIS`,`EL BUMPER NO PERDONA`,`¿QUIÉN PUSO ESE TORNADO?`,`ACÁ ABAJO HAY SECRETOS`],ab=class{e;g=new is;part=new w3(620);l=[];alTocar=()=>{};puesto=!1;o=new rs;c=new W;v=new H;constructor(e){this.e=e}lado(e,t,n=0){let r=this.e.campo,i=this.e.cam.yaw,a=r.radio;return innerWidth<innerHeight&&(e=(e-.4)*.62),new H(r.centro.x+(Math.sin(i)*e+Math.cos(i)*t)*a,n,r.centro.z+(Math.cos(i)*e-Math.sin(i)*t)*a)}get K(){return this.e.campo.radio/17}malla(e,t,n,r=!0){let i=new hd(e,t,n);return i.frustumCulled=!1,i.castShadow=r,this.g.add(i),i}poner(e,t,n,r,i,a=1,o=0,s=0,c=0){let l=this.o;l.position.set(n,r,i),l.rotation.set(o,s,c),typeof a==`number`?l.scale.setScalar(Math.max(1e-4,a)):l.scale.set(...a),l.updateMatrix(),e.setMatrixAt(t,l.matrix),e.instanceMatrix.needsUpdate=!0}activo(e){return this.l.some(t=>t.id===e)}lanzar(e){if(this.activo(e)||!this.e.campo)return!1;this.puesto||(this.puesto=!0,this.g.add(this.part.m),this.e.s.add(this.g));let t=this[e]();return this.l.push({...t,id:e,t:0}),!0}cortar(){for(let e of this.l)e.fin?.();this.l=[],this.part.limpiar(),this.e.campo&&this.e.campo.alza.fill(0)}actualizar(e){if(this.puesto){this.g.position.copy(this.e.campo.raiz.position);for(let t of[...this.l])t.t+=e,t.t>=t.dura?(t.fin?.(),this.l.splice(this.l.indexOf(t),1)):t.paso(e,t.t);this.part.actualizar(e)}}tocar(e,t,n){let r=this.g.position,i=null,a=1;for(let o of this.l)for(let s of o.toca?.()??[]){let o=this.e.aPantalla({x:s.p.x+r.x,y:s.p.y+r.y,z:s.p.z+r.z});if(o.z>1)continue;let c=this.e.aPantalla({x:s.p.x+r.x,y:s.p.y+r.y+s.r,z:s.p.z+r.z}),l=Math.hypot(o.x-e,o.y-t)/Math.max(n,Math.abs(c.y-o.y)*1.15);l<a&&(a=l,i=s)}return i?.f(),!!i}globos(){let e=this.K,t=this.malla(C4([{g:new pm(.62,18,14),c:`#ffffff`,p:[0,.1,0],s:[1,1.18,1]},{g:e3(.13,.16,8),c:`#e9e4f2`,p:[0,-.68,0]},{g:T4(.012,.012,1.5,4),c:`#ffffff`,p:[0,-1.45,0]}],!0),t3({roughness:.22}),26),n=Array.from({length:26},(t,n)=>({p:this.lado(rb(-.55,1.15),rb(-.95,.9),rb(-15,-7)),v:rb(2.1,3.7),f:Math.random()*9,s:rb(.75,1.25)*e,oro:n===0}));return n.forEach((e,n)=>t.setColorAt(n,this.c.set(e.oro?`#ffb600`:nb(s6)[1]))),{dura:13,paso:(e,r)=>n.forEach((n,i)=>{n.s&&(n.p.y+=n.v*e),this.poner(t,i,n.p.x+Math.sin(r*.9+n.f)*.7,n.p.y,n.p.z+Math.cos(r*.7+n.f)*.7,n.s,Math.sin(r+n.f)*.1,0,Math.cos(r*.9+n.f)*.12)}),toca:()=>n.filter(e=>e.s).map(t=>({p:t.p,r:t.s*.8,f:()=>{this.part.emitir(t.oro?60:18,{p:t.p,col:t.oro?[`#ffd21f`,`#fff2b0`]:tb,vel:5*e,sube:4*e,vida:.8,g:8*e,tam:.2*e,papel:t.oro,luz:1.3}),t.s=0,this.alTocar(`globo`,t.p)}})),fin:()=>i3(t)}}pelotas(){let e=.24*this.K,t=this.malla(new pm(e,18,14),new Em({roughness:.3,clearcoat:.6,normalMap:S3()}),90),n=this.e.campo.lugares,r=Array.from({length:90},(e,t)=>{let r=n[t%n.length],i=r.m.caja,a=0,o=0,s=NaN;for(let e=0;e<12&&s!==s;e++)a=rb(i.x0,i.x1),o=rb(i.z0,i.z1),s=y(r.m,a,o);return{k:r,p:new H(a+r.o.x,16+t*.32,o+r.o.z),v:new H(rb(-1.6,1.6),-3,rb(-1.6,1.6)),r:Math.random()*6}});return r.forEach((e,n)=>t.setColorAt(n,this.c.set(nb(s6)[1]))),{dura:9,paso:(n,i)=>r.forEach((r,a)=>{r.v.y-=15*n,r.p.addScaledVector(r.v,n);let o=y(r.k.m,r.p.x-r.k.o.x,r.p.z-r.k.o.z)+r.k.o.y+e;r.v.y<0&&r.p.y<o&&r.p.y>o-1.4&&(r.p.y=o,r.v.y<-5&&this.part.emitir(2,{p:r.p,col:[`#ffffff`],vel:1.5,sube:1.5,vida:.35,tam:.1}),r.v.y*=-.62),r.r+=n*5,this.poner(t,a,r.p.x,r.p.y,r.p.z,Math.min(1,(9-i)*1.5),r.r,r.r*.6,0)}),fin:()=>i3(t)}}ovni(){let e=this.e.campo,t=[0,1,2,3,4,5].filter(t=>t!==e.act).map(t=>{let n=e.lugares[t].m.hoyos[0],r=e.lugares[t].o,i=new H(n.x+r.x,n.y+r.y,n.z+r.z),a=e.raiz.position,o=this.e.aPantalla({x:i.x+a.x,y:i.y+4+a.y,z:i.z+a.z});return{q:t,p:i,d:Math.hypot(o.x-innerWidth*(innerWidth<innerHeight?.5:.66),o.y-innerHeight*.42)}}).sort((e,t)=>e.d-t.d)[Math.random()*2|0],n=t.p,r=new is,i=[];r.add(new K(C4([{g:new lm([[0,-.35],[1.1,-.3],[2.1,0],[1.2,.32],[.9,.42],[0,.45]].map(([e,t])=>new V(e,t)),36),c:`#d9dcec`},{g:new mm(2.06,.1,8,40),c:`#8f6bff`,r:[Math.PI/2,0,0]},{g:E4(.36,2),c:`#7dff6a`,p:[0,.72,0],s:[1,1.15,1]},{g:E4(.09,1),c:`#1c1626`,p:[.13,.78,.31],s:[1,1.5,.6]},{g:E4(.09,1),c:`#1c1626`,p:[-.13,.78,.31],s:[1,1.5,.6]}],!0),t3({roughness:.28,metalness:.15})),new K(new pm(.92,24,14,0,y4,0,Math.PI/2).translate(0,.4,0),new Em({color:`#bfeaff`,transparent:!0,opacity:.3,roughness:.05,clearcoat:1,depthWrite:!1})));for(let e=0;e<10;e++){let t=e/10*y4,n=new K(E4(.13,1),new mu);n.position.set(Math.cos(t)*1.72,-.13,Math.sin(t)*1.72),r.add(n),i.push(n)}let a=this.K;r.scale.setScalar(1.15*a);let o=new K(new nf(.7,2,1,28,1,!0).translate(0,-.5,0),new Cm({transparent:!0,depthWrite:!1,side:2,uniforms:{k:{value:0},t:{value:0}},vertexShader:`varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float k, t; varying vec2 v; void main(){ gl_FragColor = vec4(vec3(.55, 1., .62) * 1.3, k * (.16 + .2 * v.y + .12 * step(.6, fract(v.y * 6. + t * 1.6)))); }`})),s=o.material.uniforms;this.g.add(r,o);let c=this.lado(1.9,.6,24),l=n.clone().setY(n.y+4.6+2.2*a),u=this.lado(-1.5,1.6,34),d=new H,f=0,p=!1,m=()=>{p||(p=!0,e.alza[t.q]=0)};return{dura:14,paso:(h,g)=>{f&&(f+=h);let _=f?8.6+f*1.4:g;_<3?d.lerpVectors(c,l,(e=>e*e*(3-2*e))(_/3)):_<8.6?d.copy(l):(d.lerpVectors(l,u,Math.min(1,((_-8.6)/3)**2.2)),m()),r.position.set(d.x+Math.sin(g*1.7)*.4,d.y+Math.sin(g*2.3)*.3,d.z),r.rotation.set(Math.sin(g*1.9)*.1,g*1.2,Math.cos(g*1.6)*.1+(f?Math.sin(f*18)*.3:0)),i.forEach((e,t)=>e.material.color.set((t+(g*7|0))%3?`#4a3a86`:`#ffe04a`).multiplyScalar((t+(g*7|0))%3?1:2));let v=+(_>3.1&&_<8.4);s.k.value+=(v-s.k.value)*Math.min(1,h*6),s.t.value=g,o.position.copy(r.position).y-=.5,o.scale.set(.8*a,Math.max(.1,r.position.y-n.y-.4),.8*a),o.visible=s.k.value>.02,_>3.6&&!p&&(e.alza[t.q]=Math.min(4.2,(_-3.6)*1.1)),v&&Math.random()<h*14&&this.part.emitir(1,{p:{x:n.x+rb(-1,1),y:n.y+.3,z:n.z+rb(-1,1)},col:[`#9dff8a`,`#ffffff`],vel:.1,sube:3.6,vida:1.3,g:0,tam:.12,luz:1.8})},toca:()=>f?[]:[{p:r.position,r:2.4*a,f:()=>{f=.001,this.part.emitir(50,{p:r.position,col:tb,vel:5*a,sube:4*a,vida:1.4,g:7*a,tam:.2*a,papel:!0,luz:1.2}),this.alTocar(`ovni`,r.position)}}],fin:()=>{m(),i3(r),i3(o)}}}avioneta(){let e=nb(s6.slice(0,7))[1],t=new W(e).multiplyScalar(.6),n=new is;n.add(new K(C4([{g:new g3(2.5,.72,.72,3,.26),c:e},{g:T4(.38,.38,.2,18),c:`#ffffff`,p:[1.24,0,0],r:[0,0,Math.PI/2]},{g:new g3(.72,.09,3.9,2,.04),c:`#ffffff`,p:[.36,.52,0]},{g:new g3(.72,.09,3.6,2,.04),c:t,p:[.36,-.3,0]},...[-1.3,1.3].map(e=>({g:T4(.035,.035,.84,6),c:`#ffffff`,p:[.36,.1,e]})),{g:new g3(.42,.07,1.3,2,.03),c:`#ffffff`,p:[-1.12,.16,0]},{g:new g3(.4,.66,.08,2,.03),c:t,p:[-1.14,.46,0]},{g:E4(.27,2),c:`#cc9060`,p:[-.28,.52,0],s:[1.15,1,.9]},{g:E4(.09,1),c:`#1c1626`,p:[-.03,.6,.12]},{g:E4(.09,1),c:`#1c1626`,p:[-.03,.6,-.12]},{g:E4(.13,1),c:`#ff9420`,p:[-.3,.84,0]}],!0),t3({roughness:.35})));let r=new K(C4([{g:new g3(.06,1.5,.17,2,.02),c:`#2a2440`},{g:E4(.12,1),c:`#ffd23f`}],!0),t3());r.position.x=1.42,n.add(r);let i=this.K;n.scale.setScalar(1.2*i);let a=document.createElement(`canvas`),o=a.getContext(`2d`),s=`900 76px Bungee, Rubik, sans-serif`,c=()=>{let t=nb(ib);o.font=s;let n=Math.ceil(o.measureText(t).width)+90;return a.width=n,a.height=128,o.fillStyle=`#ffffff`,o.fillRect(0,0,n,128),o.fillStyle=e,o.fillRect(0,0,n,10),o.fillRect(0,118,n,10),o.fillStyle=`#1b1430`,o.font=s,o.textBaseline=`middle`,o.fillText(t,45,69),n/128},l,u=1,d=1.75*i,f=new um(1,1,40,1),p=Float32Array.from(f.attributes.position.array),m=new Tm({side:2,roughness:.7,emissive:`#ffffff`,emissiveIntensity:.35}),h=new K(f,m),g=()=>{u=c()*d,l?.dispose(),l=new Cd(a),l.colorSpace=si,l.anisotropy=8,m.map=m.emissiveMap=l,m.needsUpdate=!0};g(),this.g.add(n,h);let _=rb(5.5,8)+i*1.5,v=this.lado(-1.7,.05,_),y=this.lado(3,.05,_+1),b=y.clone().sub(v).normalize(),x=Math.atan2(-b.z,b.x),S=0;return{dura:21,paso:(e,t)=>{let a=t/21,o=this.v.lerpVectors(v,y,a);S>0&&(S=Math.max(0,S-e*.62));let s=1-S,c=S?s*y4:0;n.position.copy(o).addScaledVector(b,Math.sin(c)*2.6*i),n.position.y+=Math.sin(t*1.3)*.35+(1-Math.cos(c))*2.6*i,n.rotation.set(Math.sin(t*1.1)*.1,x,c+Math.cos(t*1.3)*.06,`YXZ`),r.rotation.x=t*34;let l=f.attributes.position;for(let e=0;e<l.count;e++){let n=p[e*3];l.setXYZ(e,n*u,p[e*3+1]*d+Math.sin(n*7+t*4)*.1*i,Math.sin(n*9+t*5)*.2*i)}l.needsUpdate=!0,f.computeVertexNormals(),h.position.copy(o).addScaledVector(b,-u/2-2.2*i),h.position.y+=Math.sin(t*1.3-.6)*.35,h.rotation.y=x,Math.random()<e*12&&this.part.emitir(1,{p:n.position,col:[`#ffffff`,`#e6e9f5`],vel:.3,sube:.2,vida:1.1,g:0,tam:.2*i})},toca:()=>[{p:n.position,r:1.8*i,f:()=>{S||(S=1,g(),this.alTocar(`avioneta`,n.position))}},{p:h.position,r:1.2*i,f:()=>{S||(S=1,g(),this.alTocar(`avioneta`,n.position))}}],fin:()=>{l.dispose(),m.map=null,i3(n),i3(h)}}}ballena(){let e=this.K,t=`#3f7be0`,n=new is;n.add(new K(C4([{g:new pm(2,28,20),c:t,s:[1.7,.98,1.08]},{g:new pm(1.86,24,16),c:`#eaf2ff`,p:[.35,-.34,0],s:[1.58,.84,1]},{g:new pm(.9,18,12),c:t,p:[-3.3,.55,0],s:[1.5,.5,.6],r:[0,0,-.3]},...[1,-1].flatMap(e=>[{g:new pm(.7,16,10),c:t,p:[-4.5,1.05,e*.72],s:[.75,.2,1.3],r:[e*.3,e*.45,-.3]},{g:new pm(.8,16,10),c:t,p:[.5,-.7,e*2],s:[.7,.18,1.25],r:[e*.5,e*-.35,0]},{g:new pm(.26,14,10),c:`#ffffff`,p:[2.2,.3,e*1.42]},{g:new pm(.15,12,8),c:`#17131f`,p:[2.33,.32,e*1.56]},{g:new pm(.22,10,8),c:`#ff9db8`,p:[2.35,-.32,e*1.32],s:[1,.6,.5]}]),...[0,1,2,3].map(e=>({g:T4(.6-e*.15,.6-(e-1)*.15-(e?0:.02),.36,14),c:e%2?`#ffffff`:`#ff4b6e`,p:[1.2,2.02+e*.35,0]})),{g:E4(.2,2),c:`#ffd23f`,p:[1.2,3.42,0]}],!0),t3({roughness:.4}))),this.g.add(n);let r=nb([1,-1]),i=rb(.1,.5),a=this.lado(.45-.5*r,i+.1,-16*e/1.6),o=this.lado(.45+.5*r,i-.1,-18*e/1.6),s=17*e,c=5.4+e*.3,l=new H,u=new H,d=(e,t)=>(t.lerpVectors(a,o,e),t.y+=4*s*e*(1-e),t),f=!1;return{dura:c,paso:(t,r)=>{let i=r/c;d(i,l),d(Math.min(1,i+.01),u).sub(l),n.position.copy(l),n.rotation.set(0,Math.atan2(-u.z,u.x),Math.atan2(u.y,Math.hypot(u.x,u.z))+(f?r*7:0),`YXZ`),n.scale.setScalar(1.15*e+Math.sin(r*7)*.03),i>.22&&i<.8&&Math.random()<t*46&&this.part.emitir(1,{p:{x:l.x,y:l.y+3*e,z:l.z},col:[`#bfe8ff`,`#ffffff`,`#7cc6ff`],vel:1.4*e,sube:5*e,vida:1.1,g:7*e,tam:.24*e,luz:1.1}),Math.random()<t*20&&this.part.emitir(1,{p:l,col:[`#bfe8ff`,`#ffffff`],vel:2,sube:1,vida:1,g:9,tam:.2})},toca:()=>[{p:n.position,r:2.6*e,f:()=>{f||(f=!0,this.part.emitir(60,{p:n.position,col:tb,vel:6,sube:6,vida:1.6,g:6,tam:.22,papel:!0,luz:1.2}),this.alTocar(`ballena`,n.position))}}],fin:()=>i3(n)}}fuegos(){let e=0,t=this.K,n=[];return{dura:9,paso:(r,i)=>{(e-=r)<=0&&i<7.4&&(e=rb(.18,.7),n.push({p:this.lado(rb(-.1,1.2),rb(0,.8),-8),vy:rb(19,25),alto:rb(4,8)*t,c:nb([`#ff3d5e`,`#ffd21f`,`#22e06a`,`#39a8ff`,`#c24dff`,`#ff8a1f`])}));for(let e of[...n])if(e.p.y+=e.vy*r,this.part.emitir(1,{p:e.p,col:[`#fff2b0`,e.c],vel:.3,sube:-.5,vida:.5,g:1,tam:.13*t,luz:2}),e.p.y>e.alto){n.splice(n.indexOf(e),1);for(let n=0;n<52;n++){let n=Math.random()*y4,r=rb(-1,1),i=Math.sqrt(1-r*r)*6*t;this.part.emitir(1,{p:e.p,col:[e.c,e.c,`#fff2c0`],vel:0,sube:0,vida:1.45,g:3.4*t,tam:.27*t,luz:1.9,dir:{x:Math.cos(n)*i,y:r*6*t,z:Math.sin(n)*i}})}}}}}luna(){let e=this.e.campo.radio*.42,t=new K(new pm(1,64,44),new Tm({color:`#fbfaff`,roughness:.55,normalMap:S3(),normalScale:new V(1.6,1.6),emissive:`#cfd6ff`,emissiveIntensity:.22,fog:!1}));this.g.add(t);let n=this.lado(-.15,1.75),r=this.lado(1.5,1.6),i=new H,a=0,o=0;return{dura:20,paso:(s,c)=>{let l=c/20;i.lerpVectors(n,r,l),i.y=-e*1.9+Math.sin(l*Math.PI)*e*1.85,a>0&&(a=Math.max(0,a-s),i.y+=Math.abs(Math.sin(a*5))*e*.5*a/1.9,o+=s*5),o+=s*.16,t.position.copy(i),t.rotation.set(o*.6,o,.3),t.scale.setScalar(e),a>0&&(t.scale.y*=1-(1-Math.abs(Math.sin(a*5)))**3*.25)},toca:()=>[{p:t.position,r:e,f:()=>{a||(a=1.885,this.alTocar(`luna`,t.position))}}],fin:()=>i3(t)}}fugaces(){let e=this.K,t=new nf(0,.17*e,1,10,1,!0).translate(0,.5,0),n=new Cm({transparent:!0,depthWrite:!1,blending:2,fog:!1,vertexShader:`varying float k; void main(){ k = 1. - uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying float k; void main(){ gl_FragColor = vec4(vec3(1.6, 1.5, 1.15) * k * k, 1.); }`}),r=new mu({color:n3(`#fff3c4`,2.2),fog:!1}),i=E4(.2*e,2),a=new H(0,1,0),o=0,s=Array.from({length:9},()=>{let e=new is,a=new K(t,n);return e.add(a,new K(i,r)),e.visible=!1,this.g.add(e),{g:e,c:a,d:new H,t:9}});return{dura:10,paso:(t,n)=>{if((o-=t)<=0&&n<8.6){let t=s.find(e=>!e.g.visible);o=rb(.2,.75),t&&(t.g.position.copy(this.lado(rb(.2,1.7),rb(.7,1.3),rb(3.5,9)*e)),t.d.copy(this.lado(rb(-1,-.3),rb(-.2,.3),-6*e)).sub(t.g.position).normalize(),t.g.quaternion.setFromUnitVectors(a,this.v.copy(t.d).negate()),t.g.visible=!0,t.t=0)}for(let n of s)if(n.g.visible){n.t+=t,n.g.position.addScaledVector(n.d,20*e*t);let r=Math.min(1,n.t*4)*Math.min(1,(1.25-n.t)*3);n.c.scale.set(Math.max(.01,r),Math.max(.01,8*e*r),Math.max(.01,r)),n.g.children[1].scale.setScalar(Math.max(.01,r)),n.t>=1.25&&(n.g.visible=!1)}},fin:()=>s.forEach(e=>i3(e.g))}}nieve(){let e=this.malla(E4(.075*this.K,0),new mu({color:`#ffffff`}),420,!1),t=this.e.campo.centro,n=this.e.campo.radio*1.35,r=Array.from({length:420},()=>({x:t.x+rb(-n,n),y:rb(0,34),z:t.z+rb(-n,n),v:rb(1.7,3.4),f:Math.random()*9,s:rb(.6,1.5)})),i=this.e.climaActual,a=i===`nublado`?`dia`:i;i!==`noche`&&this.e.clima(`nublado`);let o=!1;return{dura:15,paso:(t,n)=>{let i=Math.min(1,n*.8,(15-n)*.6);n>13&&!o&&(o=!0,this.e.clima(a)),r.forEach((t,r)=>{let a=((t.y-n*t.v)%34+34)%34-9;this.poner(e,r,t.x+Math.sin(n*.8+t.f)*1.3,a,t.z+Math.cos(n*.6+t.f)*1.3,t.s*i*Math.min(1,(a+9)*.3))})},fin:()=>{o||this.e.clima(a),i3(e)}}}lluvia(){let e=this.malla(w4(.026*this.K,1.1*this.K,.026*this.K),new mu({color:`#dcebff`,transparent:!0,opacity:.55,depthWrite:!1}),360,!1),t=this.e.campo,n=t.centro,r=t.radio*1.25,i=Array.from({length:360},()=>({x:n.x+rb(-r,r),y:rb(0,36),z:n.z+rb(-r,r),v:rb(26,36)})),a=this.e.climaActual;this.e.clima(`nublado`);let o=new K(new dm(.8,1,90,1,0,Math.PI),new Cm({transparent:!0,depthWrite:!1,side:2,fog:!1,uniforms:{k:{value:0}},vertexShader:`varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float k; varying vec2 p; vec3 hsv(float h){ return clamp(abs(fract(h + vec3(0., .667, .333)) * 6. - 3.) - 1., 0., 1.); } void main(){ float r = (length(p) - .8) / .2, a = atan(p.y, p.x) / 3.14159; float v = step(1. - a, k * 1.05); gl_FragColor = vec4(mix(vec3(1.), hsv((1. - floor(r * 7.) / 7.) * .8), .88), .8 * v * smoothstep(0., .06, r) * smoothstep(1., .94, r) * min(1., k * 4.)); }`}));o.renderOrder=2,this.g.add(o);let s=o.material.uniforms,c=!1;return{dura:19,paso:(n,r)=>{let l=r<9?Math.min(1,r):Math.max(0,1-(r-9)*.8);if(r>8.6&&!c&&(c=!0,this.e.clima(a===`nublado`?`dia`:a)),e.visible=l>0,l>0&&i.forEach((t,n)=>{let i=((t.y-r*t.v)%36+36)%36-10;this.poner(e,n,t.x,i,t.z,[1,l,1])}),r<9&&Math.random()<n*26){let e=nb(t.lugares),n=e.m.caja,r=rb(n.x0,n.x1),i=rb(n.z0,n.z1),a=y(e.m,r,i);a===a&&this.part.emitir(3,{p:{x:r+e.o.x,y:a+e.o.y+.05,z:i+e.o.z},col:[`#dcebff`,`#ffffff`],vel:.9,sube:1.5,vida:.3,g:9,tam:.07})}s.k.value=r<9.4?0:r<16.5?Math.min(1,(r-9.4)*.5):Math.max(0,1-(r-16.5)*.45),o.position.copy(this.lado(.42,.95,-15*this.K)),o.scale.setScalar(t.radio*.95),o.rotation.y=this.e.cam.yaw-Math.PI/2},fin:()=>{c||this.e.clima(a===`nublado`?`dia`:a),i3(e),i3(o)}}}ola(){let e=0;return{dura:6.5,paso:(t,n)=>{n>e*3.2&&(e++,this.e.pub.ola(),this.e.logo?.ola())}}}serpentina(){return this.e.serp.loca=9,{dura:9,paso:e=>{let t=this.e.serp.puntos[3];Math.random()<e*40&&this.part.emitir(1,{p:t,col:tb,vel:.6,sube:.6,vida:1.6,g:1.4,tam:.16*this.K,papel:!0,luz:1.2})}}}luciernagas(){let e=this.malla(E4(.055*this.K,1),new mu({color:n3(`#d8ff6a`,1.7)}),90,!1),t=this.e.campo.centro,n=this.e.campo.radio,r=Array.from({length:90},()=>({x:t.x+rb(-n,n),y:rb(.4,5.5),z:t.z+rb(-n*.8,n*.8),f:Math.random()*40,v:rb(.25,.7)}));return{dura:20,paso:(t,n)=>{let i=Math.min(1,n*.7,(20-n)*.7);r.forEach((t,r)=>this.poner(e,r,t.x+Math.sin(n*t.v+t.f)*3,t.y+Math.sin(n*t.v*1.7+t.f)*1,t.z+Math.cos(n*t.v*.8+t.f)*3,i*(.5+.5*Math.sin(n*2.2+t.f))**2*1.6))},fin:()=>i3(e)}}confeti(){let e=this.e.campo.lugares.map(({m:e,o:t})=>({x:e.salida.x+t.x,y:e.salida.y+t.y+.2,z:e.salida.z+t.z})),t=0;return{dura:5,paso:(n,r)=>{r>t*.32&&t<12&&(this.part.emitir(34,{p:e[t%6],col:tb,vel:3.6,sube:9*this.K,vida:2.8,g:5*this.K,tam:.18*this.K,papel:!0,luz:1.15}),t++)}}}carpinchos(){let e=this.K,t=(e,t,n)=>[e,t,n],n=this.malla(C4([{g:E4(.4,2),c:`#b8794a`,s:[.82,.8,1.3]},{g:E4(.25,2),c:`#b8794a`,p:[0,.16,.6],s:[.9,.95,1.1]},{g:new g3(.31,.24,.32,2,.05),c:`#c58855`,p:[0,.1,.83]},{g:w4(.24,.1,.04),c:`#5a3d33`,p:[0,.17,.99]},...[-1,1].flatMap(e=>[{g:E4(.045,1),c:`#1c1626`,p:t(e*.15,.27,.78)},{g:E4(.075,1),c:`#8a5a34`,p:t(e*.16,.4,.5)},{g:T4(.08,.07,.24,6),c:`#8a5a34`,p:t(e*.2,-.36,.25)},{g:T4(.08,.07,.24,6),c:`#8a5a34`,p:t(e*.2,-.36,-.3)}]),{g:E4(.13,2),c:`#ff9420`,p:[0,.5,.56]},{g:T4(.02,.02,1.7,5),c:`#ffffff`,p:[0,1.1,0]},...[0,1,2,3,4,5,6,7].map(e=>({g:new pm(1.15,4,7,e*y4/8,y4/8,0,Math.PI*.42),c:e%2?`#ffffff`:`#ff4b6e`,p:t(0,1.05,0)}))],!0),t3({roughness:.55,side:2}),18),r=Array.from({length:18},(e,t)=>({p:this.lado(rb(-.35,1.05),rb(-.7,.8),17+t*1.5),f:Math.random()*9,v:rb(2.4,3.3)}));return{dura:17,paso:(t,i)=>r.forEach((r,a)=>{r.p.y-=r.v*t;let o=Math.sin(i*1.7+r.f);this.poner(n,a,r.p.x+o*1.1,r.p.y,r.p.z,.95*e,0,r.f+i*.35,o*-.24)}),fin:()=>i3(n)}}},ob=class{p=[];c=[];a=[];k=new W;tri(e,t,n,r,i){this.k.set(r),this.p.push(...e,...t,...n);for(let e=0;e<3;e++)this.c.push(this.k.r,this.k.g,this.k.b),this.a.push(...i[e]??i[0])}cuad(e,t,n,r,i,a=[[-1,0,0,0]]){let o=e=>a[e]??a[0];this.tri(e,t,n,i,[o(0),o(1),o(2)]),this.tri(e,n,r,i,[o(0),o(2),o(3)])}inv(e,t,n,r,i,a=[[-1,0,0,0]]){this.cuad(r,n,t,e,i,a.length>1?[...a].reverse():a)}prisma(e,t,n,r,i,a){let o=0;e.forEach((t,n)=>{let r=e[(n+1)%e.length];o+=t[0]*r[1]-r[0]*t[1]});let s=o>0?[...e].reverse():e,c=s.reduce((e,t)=>e+t[0],0)/s.length,l=s.reduce((e,t)=>e+t[1],0)/s.length,u=s.length,d=s.map(([e,t])=>{let n=Math.hypot(e-c,t-l),i=Math.max(.3,1-r*1.4/n);return[c+(e-c)*i,l+(t-l)*i]});for(let e=0;e<u;e++){let o=s[e],c=s[(e+1)%u],l=d[e],f=d[(e+1)%u];this.cuad([o[0],t,o[1]],[c[0],t,c[1]],[c[0],n-r,c[1]],[o[0],n-r,o[1]],i),this.cuad([o[0],n-r,o[1]],[c[0],n-r,c[1]],[f[0],n,f[1]],[l[0],n,l[1]],a),e>0&&e<u-1&&this.tri([d[0][0],n,d[0][1]],[d[e][0],n,d[e][1]],[d[e+1][0],n,d[e+1][1]],a,[[-1,0,0,0]])}}cubo(e,t,n,r,i,a,o,s,c=.05,l=0){let u=Math.cos(l),d=Math.sin(l),f=(n,r)=>[e+n*u+r*d,t-n*d+r*u];this.prisma([f(-n/2,-r/2),f(n/2,-r/2),f(n/2,r/2),f(-n/2,r/2)],i,a,c,o,s)}geo(){let e=new ll;return e.setAttribute(`position`,new G(this.p,3)),e.setAttribute(`color`,new G(this.c,3)),e.setAttribute(`aux`,new G(this.a,4)),e.computeVertexNormals(),e}},sb=class{l;im;pulso;o=new rs;constructor(e,t,n,r,i=!0){this.l=n,this.im=new hd(e,t,Math.max(1,n.length)),this.im.count=n.length,this.im.frustumCulled=!1,this.im.castShadow=i,this.im.receiveShadow=!0,this.pulso=n.map(()=>0),r.add(this.im)}poner(e,t){this.o.position.set(0,0,0),this.o.rotation.set(0,0,0),this.o.scale.set(1,1,1),t(this.o),this.o.updateMatrix(),this.im.setMatrixAt(e,this.o.matrix),this.im.instanceMatrix.needsUpdate=!0}golpe(e,t){let n=this.l.findIndex(n=>n.k===e&&n.i===t);n>=0&&(this.pulso[n]=1)}},cb=(e,t)=>new W(e).lerp(new W(`#ffffff`),t),lb=(e,t)=>new W(e).multiplyScalar(1-t),ub=e=>Math.atan2(-e.dz,e.dx),db=e=>new Cm({transparent:!0,depthWrite:!1,side:2,uniforms:{uT:_3.uT},vertexShader:`varying vec2 vUv; varying vec3 vC; void main(){ vUv = uv; vC = vec3(1.);
#ifdef USE_INSTANCING_COLOR
vC = instanceColor;
#endif
gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float uT; varying vec2 vUv; varying vec3 vC; ${y3} void main(){ ${e} }`}),fb=class{lugares;t;raiz=new is;act=0;centro;radio;pilares=[];caja={x0:1e9,x1:-1e9,z0:1e9,z1:-1e9};bumpers;tramps;brazos;ejes;moviles;helices;aros;bloq;crece;banderas=[];viento;rk=new W;constructor(e,t,n){this.lugares=e,this.t=t;let r=new ob,i=new ob,a=[],o=new ob,s=v4(n*97+5),c=cb(t.pared,.3),l=cb(t.pared,.06),u=t.pared,d=cb(t.obst,.25);for(let{m:t,o:n}of e)for(let e of t.polis)for(let t of e)this.caja.x0=Math.min(this.caja.x0,t.x+n.x),this.caja.x1=Math.max(this.caja.x1,t.x+n.x),this.caja.z0=Math.min(this.caja.z0,t.z+n.z),this.caja.z1=Math.max(this.caja.z1,t.z+n.z);let f=this.caja;this.centro={x:(f.x0+f.x1)/2,y:0,z:(f.z0+f.z1)/2},this.radio=Math.hypot(f.x1-f.x0,f.z1-f.z0)/2,e.forEach(({m:e,o:n},f)=>{let m=(e,t,r)=>[e+n.x,t+n.y,r+n.z],h=p.ALTO_PARED,g=e.hoyos[0];for(let r=0;r<e.piso.length;r+=9){let o=e.piso;i.tri(m(o[r],o[r+1],o[r+2]),m(o[r+3],o[r+4],o[r+5]),m(o[r+6],o[r+7],o[r+8]),t.piso,[[f,g.x+n.x,g.z+n.z,g.y+n.y]]),a.push(f,f,f)}for(let t of e.paredes){let e=t.ix.length,n=0,i=(e,n,r)=>{let i=n*.06/p.ANCHO_PARED;return m(t.ix[e]+(t.ox[e]-t.ix[e])*i,t.y[e]+r,t.iz[e]+(t.oz[e]-t.iz[e])*i)},a=p.ANCHO_PARED/.06;for(let o=0;o<(t.cerrada?e:e-1);o++){let s=(o+1)%e,d=Math.hypot(t.ix[s]-t.ix[o],t.iz[s]-t.iz[o]),p=(e,t)=>[[f,n,e,t],[f,n+d,e,t]],[m,g]=p(-.06,1),[_,v]=p(h-.06,1),[y,b]=p(h,2);r.inv(i(o,0,-.06),i(s,0,-.06),i(s,0,h-.06),i(o,0,h-.06),l,[m,g,v,_]),r.inv(i(o,0,h-.06),i(s,0,h-.06),i(s,1,h),i(o,1,h),c,[_,v,b,y]),r.inv(i(o,1,h),i(s,1,h),i(s,a-1,h),i(o,a-1,h),c,[y,b,b,y]),r.inv(i(o,a-1,h),i(s,a-1,h),i(s,a,h-.06),i(o,a,h-.06),c,[y,b,b,y]),r.inv(i(o,a,h-.06),i(s,a,h-.06),i(s,a,-42),i(o,a,-42),u),n+=d}if(!t.cerrada)for(let[t,n]of[[0,1],[e-1,0]]){let e=[i(t,0,-42),i(t,0,h-.06),i(t,1,h),i(t,a-1,h),i(t,a,h-.06),i(t,a,-42)];for(let t=1;t<5;t++)n?r.tri(e[0],e[t+1],e[t],u,[[-1,0,0,0]]):r.tri(e[0],e[t],e[t+1],u,[[-1,0,0,0]])}}for(let n of e.costados)if(!n.pared){let e=m(n.a.x,n.a.y,n.a.z),i=m(n.b.x,n.b.y,n.b.z);r.inv(e,i,[i[0],i[1]-n.h,i[2]],[e[0],e[1]-n.h,e[2]],u);let a=Math.hypot(i[0]-e[0],i[2]-e[2])||1,s=(i[2]-e[2])/a*.13,c=-(i[0]-e[0])/a*.13;n.h>5&&o.cuad([e[0],e[1]+.014,e[2]],[e[0]+s,e[1]+.014,e[2]+c],[i[0]+s,i[1]+.014,i[2]+c],[i[0],i[1]+.014,i[2]],t.mec[0])}for(let i of e.cajas)r.prisma(i.esq.map(e=>[e[0]+n.x,e[1]+n.z]),i.y-.1+n.y,i.y+i.h+n.y,.06,i.muro?l:t.obst,i.muro?c:d);let _=e.salida;o.cuad(m(_.x-.42,_.y+.012,_.z+.42),m(_.x+.42,_.y+.012,_.z+.42),m(_.x+.42,_.y+.012,_.z-.42),m(_.x-.42,_.y+.012,_.z-.42),cb(t.piso,.55));let v=e.paredes.flatMap(e=>e.ix.map((t,n)=>({p:e,i:n,j:(n+1)%e.ix.length}))).filter(e=>e.p.cerrada||e.j),y=Math.min(26,8+v.length);for(let i=0,a=0;i<90&&a<y;i++){let{p:i,i:o,j:c}=v[s()*v.length|0],l=Math.hypot(i.ox[c]-i.ox[o],i.oz[c]-i.oz[o]);if(l<1.4)continue;let u=.45+s()*.95,d=.5+(s()-.5)*Math.max(0,1-u/l),f=-(i.oz[c]-i.oz[o])/l,p=(i.ox[c]-i.ox[o])/l,m=i.ox[o]+(i.ox[c]-i.ox[o])*d+f*(u/2-.12),h=i.oz[o]+(i.oz[c]-i.oz[o])*d+p*(u/2-.12),g=Math.min(i.y[o],i.y[c])-.5-s()**1.4*9;if(e.polis.some(e=>e.some((t,n)=>{let r=e[(n+1)%e.length];return b(m+f*u*.4,h+p*u*.4,t.x,t.z,r.x,r.z)<u*.45})))continue;a++;let _=s()<.5?cb(t.pared,.1+s()*.18):lb(t.pared,s()*.16);r.cubo(m+n.x,h+n.z,u,u,g-u+n.y,g+n.y,_,cb(t.pared,.22),.05,Math.atan2(-p,f))}});let m=(t,n,r)=>e.every(({m:e,o:i})=>e.polis.every(e=>!e.some((a,o)=>{let s=e[(o+1)%e.length];return b(t-i.x,n-i.z,a.x,a.z,s.x,s.z)<r})&&!pb(e,t-i.x,n-i.z))&&e.ventiladores.every(e=>Math.hypot(e.x+i.x-t,e.z+i.z-n)>r+1))&&this.ocup.every(e=>Math.hypot(e.x-t,e.z-n)>r+e.r),h=e.map(({m:e,o:t})=>{let n=f3(e,e.salida);return{x:e.salida.x+t.x,z:e.salida.z+t.z,dx:Math.cos(n),dz:-Math.sin(n)}}),g=(e,t)=>h.some(n=>{let r=(n.x-e)*n.dx+(n.z-t)*n.dz,i=Math.abs((e-n.x)*n.dz-(t-n.z)*n.dx);return r>-3&&r<13&&i<4.6});e.forEach(({m:e,o:n},i)=>{let a=0;for(let o=0;o<160&&a<(i%2?1:2);o++){let c=s()*y4,l=o%2?e.salida:e.hoyos[0],u=6+s()*8,d=l.x+n.x+Math.cos(c)*u,f=l.z+n.z+Math.sin(c)*u;if(!m(d,f,2.7)||g(d,f))continue;a++,this.ocup.push({x:d,z:f,r:1.5});let p=n.y+l.y-.4+s()*1.4,h=t.mono[(i+a)%3];r.cubo(d,f,2.2,2.2,p-42,p,h,cb(h,.25),.09,0),this.pilares.push({x:d,y:p,z:f})}});for(let e=0,n=0;e<700&&n<15;e++){let e=n>6,i=e?this.centro.x+(s()-.5)*this.radio*4.4:f.x0-14+s()*(f.x1-f.x0+28),a=e?this.centro.z+(s()-.5)*this.radio*4.4:f.z0-14+s()*(f.z1-f.z0+28),o=3+s()*(e?12:5),c=3+s()*(e?12:5),l=Math.hypot(o,c)/2;if(!m(i,a,l+2.6))continue;n++,this.ocup.push({x:i,z:a,r:l+1});let u=e?-3+s()*7:-2.5+s()*3,d=t.mono[n%3];r.cubo(i,a,o,c,u-44,u,d,cb(d,.22),.12,0);for(let e=0;e<4;e++){let e=.8+s()*1.4,t=s()*4|0,n=(s()-.5)*((t%2?o:c)-e);r.cubo(i+(t===0?o/2:t===2?-o/2:n),a+(t===1?c/2:t===3?-c/2:n),e,e,u-2-s()*7-e,u-1.5-s()*3,d,cb(d,.2))}}let _=new K(r.geo(),b3(`pared`,{roughness:.5,metalness:.02}));_.castShadow=_.receiveShadow=!0;let v=i.geo();v.setAttribute(`ih`,new G(a,1));let y=new K(v,b3(`piso`,{roughness:t.oscuro?.3:.42,metalness:t.oscuro?.15:0}));y.receiveShadow=!0;let x=new K(o.geo(),new Tm({vertexColors:!0,roughness:.5,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:2}));x.receiveShadow=!0,this.raiz.add(_,y,x);let S=t=>e.flatMap(({m:e,o:n},r)=>t(e).map((e,t)=>({k:r,i:t,d:e,o:n}))),C=t3({roughness:.32}),[w,T]=t.mec,E=`#241b38`;this.bumpers=new sb(mb(w,T),C,S(e=>e.bumpers),this.raiz),this.tramps=new sb(hb(w,T),C,S(e=>e.trampolines),this.raiz);let D=T4(p.R_ASPA,p.R_ASPA,1,14);D.rotateZ(Math.PI/2).translate(.5,0,0),this.brazos=new sb(D,gb(w,T,5),S(e=>e.aspas.flatMap(e=>Array.from({length:e.n},(t,n)=>({a:e,j:n})))),this.raiz),this.ejes=new sb(C4([{g:T4(p.R_EJE,p.R_EJE+.05,.52,20),c:E,p:[0,.26,0]},{g:T4(p.R_EJE*.8,p.R_EJE,.1,20),c:w,p:[0,.57,0]},{g:new pm(.12,14,10),c:`#ffffff`,p:[0,.64,0]}],!0),C,S(e=>e.aspas),this.raiz),this.moviles=new sb(new g3(1,1,1,2,.06),gb(w,T,3),S(e=>e.moviles),this.raiz);let O=[];for(let e=0;e<5;e++){let t=e*y4/5;O.push({g:new pm(.4,12,8),c:e%2?`#ffd76a`:`#ffb52e`,p:[0,Math.sin(t)*.58,Math.cos(t)*.58],r:[-t,0,.38],s:[.09,.62,1.22]})}O.push({g:new pm(.2,14,10),c:`#ffffff`,s:[.9,1,1]}),this.helices=new sb(C4(O,!0),t3({roughness:.3,emissive:`#7a4a00`,emissiveIntensity:.25}),S(e=>e.ventiladores),this.raiz);let k=new sb(C4([{g:new mm(1.12,.06,8,36),c:`#ffffff`,r:[0,Math.PI/2,0]},{g:new mm(.62,.025,6,30),c:`#ffffff`,p:[-.16,0,0],r:[0,Math.PI/2,0]},{g:w4(.05,2.2,.05),c:`#ffffff`,p:[-.18,0,0]},{g:w4(.05,.05,2.2),c:`#ffffff`,p:[-.18,0,0]},{g:T4(.13,.16,.5,12),c:E,p:[-.04,-1.3,0]},{g:new g3(1.1,40,1.1,2,.08),c:t.pared,p:[-.04,-21.5,0]}],!0),C,S(e=>e.ventiladores),this.raiz);k.l.forEach(({d:e,o:t},n)=>k.poner(n,n=>{n.position.set(e.x+t.x,e.y+t.y+1.15,e.z+t.z),n.rotation.y=ub(e)})),this.viento=new E3(Math.max(1,k.l.length)),this.viento.poner(k.l.map(({d:e,o:t})=>({...e,x:e.x+t.x,y:e.y+t.y,z:e.z+t.z}))),this.raiz.add(this.viento.m);let A=new sb(new um(1,1).rotateX(-Math.PI/2),new Cm({uniforms:{uT:_3.uT,a:{value:new W(w)},b:{value:n3(T===`#ffffff`?`#ffe04a`:T,1.9)}},polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float uT; uniform vec3 a, b; varying vec2 vUv; void main(){ vec2 p = vUv - .5; float bor = max(abs(p.x), abs(p.y)); float s = fract((p.x + abs(p.y) * .55) * 2.6 - uT * 2.2); float q = smoothstep(.36, .4, s) * (1. - smoothstep(.74, .78, s)) * step(abs(p.y), .38) * step(abs(p.x), .43); vec3 c = mix(a * .55, b, q); c = mix(c, vec3(1.), smoothstep(.465, .47, bor)); gl_FragColor = vec4(c, 1.); }`}),S(e=>e.impulsos),this.raiz,!1);A.im.receiveShadow=!1,A.l.forEach(({d:e,o:t},n)=>A.poner(n,n=>{n.position.set(e.x+t.x,e.y+t.y+.02,e.z+t.z),n.rotation.y=ub(e),n.scale.set(e.largo,1,e.ancho)}));let j=S(e=>e.portales),M=new sb(new tf(.62,40).rotateX(-Math.PI/2),db(`vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float s = .5 + .5 * sin(a * 3. + r * 9. - uT * 5.); float n = ruido(vec2(a * 2. + uT, r * 5. - uT * 2.)); gl_FragColor = vec4(mix(vC * .25, vC * 2.6 + .25, pow(s, 2.) * .8 + n * .3) * (1. - r * .3) + vec3(1.6) * smoothstep(.32, .0, r), 1.);`),j,this.raiz,!1),N=new sb(new nf(.66,.62,1.5,32,1,!0).translate(0,.75,0),db(`float y = vUv.y; float s = .55 + .45 * sin(vUv.x * 50.27 + y * 5. - uT * 4.); gl_FragColor = vec4(vC * 1.9, pow(1. - y, 1.7) * (.2 + s * .4));`),j,this.raiz,!1);this.aros=new sb(C4([{g:new mm(.72,.1,10,40),c:`#ffffff`,r:[Math.PI/2,0,0],p:[0,.05,0]},...[0,1,2,3,4,5].map(e=>({g:new g3(.17,.17,.26,2,.04),c:`#ffffff`,p:[Math.cos(e*y4/6)*.74,.08,Math.sin(e*y4/6)*.74],r:[0,-e*y4/6,0]}))],!0),t3({roughness:.25}),j,this.raiz),j.forEach(({d:e,o:t},n)=>{let r=this.rk.set(o6[e.color%4]);for(let i of[M,N,this.aros])i.im.setColorAt(n,r),i.poner(n,n=>n.position.set(e.x+t.x,e.y+t.y+(i===M?.03:0),e.z+t.z))});let ee=new g3(.62,.62,.62,3,.08);this.bloq=new sb(ee,new Tm({map:function(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`);t.fillStyle=`#ffffff`,t.fillRect(0,0,128,128),t.fillStyle=`#d3d5e2`;for(let[e,n,r,i]of[[0,0,128,12],[0,116,128,12],[0,0,12,128],[116,0,12,128]])t.fillRect(e,n,r,i);t.fillStyle=`#2a2440`,t.font=`900 92px Bungee, Rubik, sans-serif`,t.textAlign=`center`,t.textBaseline=`middle`,t.fillText(`?`,64,69);let n=new Cd(e);return n.colorSpace=si,n.anisotropy=4,n}(),roughness:.3,emissive:`#ffffff`,emissiveIntensity:.05}),S(e=>e.bloques),this.raiz),this.crece=this.bloq.l.map(()=>1);let te=S(e=>e.hoyos),ne=new sb(C4([{g:new nf(p.RH,p.RH,p.PROF,36,1,!0),c:`#ffffff`,p:[0,-p.PROF/2,0]},{g:new tf(p.RH,36),c:`#ffffff`,p:[0,-p.PROF,0],r:[-Math.PI/2,0,0]}],!0),function(e,t){let n=new Tm({side:2,roughness:.85});return n.onBeforeCompile=n=>{n.uniforms.ca={value:e},n.uniforms.cb={value:t},n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
varying float vH;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vH = -position.y;`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 ca, cb; varying float vH;`).replace(`#include <color_fragment>`,`#include <color_fragment>
float h = clamp( vH / ${p.PROF.toFixed(3)}, 0., 1. ); diffuseColor.rgb = mix( ca, cb, smoothstep( 0., .35, h ) ) * mix( .85, .3, h ) * ( 1. - .18 * step( .5, fract( vH * 3.4 ) ) );`)},n.customProgramCacheKey=()=>`copa`,n}(lb(t.piso,.1),lb(t.pared,.3)),te,this.raiz,!1),re=new sb(new dm(p.RH-.012,p.RH+.05,56).rotateX(-Math.PI/2),new Tm({color:`#e6e8ef`,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),te,this.raiz,!1);te.forEach(({d:e,o:t},n)=>{for(let r of[ne,re])r.poner(n,n=>n.position.set(e.x+t.x,e.y+t.y+(r===re?.012:0),e.z+t.z))});let ie=function(e){let t=document.createElement(`canvas`);t.width=1536,t.height=192;let n=t.getContext(`2d`);for(let t=0;t<6;t++){let r=t*256;n.fillStyle=`#ffffff`,n.fillRect(r,0,256,192),n.fillStyle=e.bandera,n.fillRect(r+13,13,240,166),n.beginPath(),n.arc(r+100,96,62,0,y4),n.fillStyle=`#ffffff`,n.fill(),n.fillStyle=`#1b1430`,n.font=`900 96px Bungee, Rubik, sans-serif`,n.textAlign=`center`,n.textBaseline=`middle`,n.fillText(String(t+1),r+100,102)}let r=new Cd(t);return r.colorSpace=si,r.anisotropy=4,r}(t),ae=new np;ae.moveTo(0,0),ae.lineTo(1.28,0),ae.lineTo(1.02,.48),ae.lineTo(1.28,.96),ae.lineTo(0,.96);let oe=new Tm({map:ie,roughness:.5,emissive:`#ffffff`,emissiveMap:ie,emissiveIntensity:.12}),se=C4([{g:new g3(.13,3.2,.13,2,.04),c:`#ffffff`,p:[0,1.6,0]},{g:new pm(.13,14,10),c:t.bandera,p:[0,3.26,0]}],!0);e.forEach(({m:e,o:t},n)=>{let r=new is,i=new om(ae,{depth:.07,bevelEnabled:!1}),a=i.attributes.uv,o=i.attributes.position;for(let e=0;e<a.count;e++)a.setXY(e,(n+Math.min(.995,Math.max(.005,o.getX(e)/1.34)))/6,Math.min(.995,Math.max(.005,o.getY(e)/.96)));let s=new K(i,oe);s.position.set(.05,2.16,-.035);let c=s.clone(),l=i.clone();for(let e=0;e<o.count;e++)o.getZ(e)<.035&&l.attributes.uv.setX(e,(n+Math.min(.995,Math.max(.005,.78-o.getX(e)/1.34)))/6);c.geometry=l,i.dispose();let u=new K(se,C);u.castShadow=c.castShadow=!0,r.add(u,c);let d=e.hoyos[0];r.position.set(d.x+t.x,d.y+t.y,d.z+t.z),this.raiz.add(r),this.banderas.push(r)})}alza=[0,0,0,0,0,0];ocup=[];poner(e){this.act=e;let t=this.lugares[e].o;this.raiz.position.set(-t.x,-t.y,-t.z),_3.uHoyo.value=e}off(e){return this.lugares[e].o}golpeBumper(e){this.bumpers.golpe(this.act,e)}golpeTrampolin(e){this.tramps.golpe(this.act,e)}pulsoPortal(e){this.aros.golpe(this.act,e)}actualizar(e,t,n,r,i,a){let o=(t,n=3)=>{for(let r=0;r<t.pulso.length;r++)t.pulso[r]>0&&(t.pulso[r]=Math.max(0,t.pulso[r]-e*n))},s=e=>e===this.act?n:t;o(this.bumpers),o(this.tramps,2.2),o(this.aros,2),this.bumpers.l.forEach(({d:e,o:t},n)=>{let r=this.bumpers.pulso[n],i=Math.sin(r*14)*r*.16;this.bumpers.poner(n,n=>{n.position.set(e.x+t.x,e.y+t.y,e.z+t.z),n.scale.set(1+r*.22+i,1-i,1+r*.22+i)}),this.bumpers.im.setColorAt(n,this.rk.setScalar(1+r*3))}),this.bumpers.im.instanceColor&&(this.bumpers.im.instanceColor.needsUpdate=!0),this.tramps.l.forEach(({d:e,o:t},n)=>{let r=this.tramps.pulso[n];this.tramps.poner(n,n=>{n.position.set(e.x+t.x,e.y+t.y,e.z+t.z),n.scale.set(1+r*.1,1+Math.max(0,Math.sin(r*10))*r*5,1+r*.1)})}),this.aros.l.forEach(({d:e,o:n},r)=>{let i=this.aros.pulso[r];this.aros.poner(r,r=>{r.position.set(e.x+n.x,e.y+n.y,e.z+n.z),r.rotation.y=t*.7*(e.color%2?1:-1),r.scale.setScalar(1+i*.25)})}),this.brazos.l.forEach(({k:e,d:{a:t,j:n},o:r},i)=>this.brazos.poner(i,i=>{i.position.set(t.x+r.x,t.y+r.y+p.ALTO_ASPA,t.z+r.z),i.rotation.y=t.fase+t.w*s(e)+n*y4/t.n,i.scale.set(t.largo+p.R_ASPA*.5,1,1)})),this.ejes.l.forEach(({k:e,d:t,o:n},r)=>this.ejes.poner(r,r=>{r.position.set(t.x+n.x,t.y+n.y,t.z+n.z),r.rotation.y=t.w*s(e)})),this.moviles.l.forEach(({k:e,d:t,o:n},r)=>{let i=S(t,s(e));this.moviles.poner(r,e=>{e.position.set(i.x+n.x,t.y+n.y+t.h/2+.01,i.z+n.z),e.rotation.y=t.ang,e.scale.set(t.w,t.h,t.d)})}),this.helices.l.forEach(({d:e,o:n},r)=>this.helices.poner(r,r=>{r.position.set(e.x+n.x,e.y+n.y+1.15,e.z+n.z),r.rotation.set(t*-(5+e.fuerza),ub(e),0,`YXZ`)})),this.bloq.l.forEach(({k:n,i,d:a,o},s)=>{let c=n===this.act&&r[i]?.vuelve>0;this.crece[s]+=(+!c-this.crece[s])*Math.min(1,e*(c?18:5));let l=this.crece[s];this.bloq.poner(s,e=>{e.position.set(a.x+o.x,a.y+o.y+.56+Math.sin(t*2+s*1.3)*.07,a.z+o.z),e.rotation.set(Math.sin(t*.9+s)*.12,t*1.15+s,0),e.scale.setScalar(Math.max(.001,l))})}),this.banderas.forEach((n,r)=>{let{m:o,o:s}=this.lugares[r],c=o.hoyos[0].y+s.y+(r===this.act?Math.max(0,1-i/2.6)*2.4:0)+this.alza[r];n.position.y+=(c-n.position.y)*Math.min(1,e*6);let l=o.hoyos[0],u=Math.atan2(a.x-l.x-s.x-this.raiz.position.x,a.z-l.z-s.z-this.raiz.position.z);n.rotation.y=u+Math.sin(t*1.7+r)*.16})}soltar(){i3(this.raiz)}},pb=(e,t,n)=>{let r=!1;for(let i=0,a=e.length-1;i<e.length;a=i++)e[i].z>n!=e[a].z>n&&t<(e[a].x-e[i].x)*(n-e[i].z)/(e[a].z-e[i].z)+e[i].x&&(r=!r);return r},mb=(e,t)=>{let n=p.R_BUMPER,r=p.ALTO_BUMPER,i=e=>new lm(e.map(([e,t])=>new V(e,t)),40);return C4([{g:i([[n*1.06,0],[n*1.06,.045],[n*1.02,.065],[n*.86,.07]]),c:t},{g:T4(n*.8,n*.84,.08,36),c:t,p:[0,.1,0]},{g:i([[n*.78,r*.36],[n*.94,r*.38],[n,r*.5],[n,r*.68],[n*.95,r*.84],[n*.86,r*.92]]),c:new W(e).multiplyScalar(.78)},{g:i([[n*.87,r*.91],[n*.8,r*.97],[n*.72,r*.97]]),c:t},{g:i([[n*.73,r*.96],[n*.6,r],[.001,r]]),c:e}],!0)},hb=(e,t)=>{let n=[];for(let e=0;e<=60;e++){let t=e/60,r=t*y4*2.6+.4;n.push(new H(Math.cos(r)*.46,0,-.2+t*.36+Math.sin(r)*.23))}return C4([{g:new g3(1.6,.07,1.6,2,.03),c:t,p:[0,.035,0]},{g:new g3(1.52,.07,1.52,2,.03),c:new W(e).multiplyScalar(.7),p:[0,.07,0]},{g:new g3(1.44,.05,1.44,2,.02),c:t,p:[0,.1,0]},{g:new g3(1.32,.05,1.32,2,.02),c:e,p:[0,.112,0]},{g:new hm(new hf(n),90,.026,6),c:t,p:[0,.14,0]}],!0)};function gb(e,t,n){let r=new Tm({roughness:.32});return r.onBeforeCompile=r=>{r.uniforms.ca={value:new W(e)},r.uniforms.cb={value:new W(t)},r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vL;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vL = position;`),r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>
uniform vec3 ca, cb; varying vec3 vL;`).replace(`#include <color_fragment>`,`#include <color_fragment>
diffuseColor.rgb = mix( ca, cb, step( .5, fract( ${n===5?`vL.x * 2.5`:`( vL.x + vL.y * .35 + .5 ) * 1.5`} + .25 ) ) );`)},r.customProgramCacheKey=()=>`rayado`+n,r}var _b=1.12,vb=class{r;s=new ps;cam=new p3;part=new w3;corazones=new w3(150,C3());podio=null;tapa={x:0,y:0};mira=new t6;estela=new T3;campo;pub;serp;tema=a6.plaza;m;reloj=0;calidad=`auto`;comp;bloom;pmrem;ent=null;cielo;uC={a:{value:new W},b:{value:new W},e:{value:0},t:_3.uT};sol=new dg(`#fff`,3);hemi=new Ch(`#fff`,`#888`,1);clave=``;bolas=new Map;esfera=new pm(1,48,32);puestos=new Map;torn=new Map;rafagas=new E3(90,!0);nRaf=``;prev=new is;pBola;pBumper;pNegro;pTorn;pAire=new E3(90,!0);pFlecha;pRango;pBase;mPrev;logo=null;pLogo=null;fen=new ab(this);lento=0;cuadros=0;escala=1;maxPR=2;nivel=0;constructor(e){this.r=new r4({canvas:e,antialias:!1,powerPreference:`high-performance`}),this.r.toneMapping=4,this.r.toneMappingExposure=_b,this.r.shadowMap.enabled=!0,this.r.shadowMap.type=1,this.r.info.autoReset=!1,this.pmrem=new u1(this.r),this.comp=new f4(this.r,new wa(4,4,{type:en,samples:4})),this.comp.addPass(new p4(this.s,this.cam.c)),this.bloom=new h4(new V(4,4),.2,.42,1.4),this.comp.addPass(this.bloom);let t=new _4;t.material.fragmentShader=t.material.fragmentShader.replace(`// color space`,`gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, 1.17 ) );
// color space`),this.comp.addPass(t),this.cielo=new K(new pm(320,32,20),new Cm({side:1,depthWrite:!1,fog:!1,uniforms:this.uC,vertexShader:`varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }`,fragmentShader:`varying vec3 d; uniform vec3 a, b; uniform float e, t; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); } void main(){ vec3 v = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .5, v.y)); if (e > .05 && v.y > .03) { vec3 q = v * 110.; vec3 f = fract(q) - .5; c += step(.991, h(floor(q))) * step(max(abs(f.x), max(abs(f.y), abs(f.z))), .2) * (.5 + .5 * sin(t * 1.6 + h(floor(q) + 3.) * 60.)) * vec3(1.1, 1., 1.4) * smoothstep(.03, .3, v.y) * e; } gl_FragColor = vec4(c, 1.); }`})),this.cielo.frustumCulled=!1,this.cielo.renderOrder=-10,this.sol.castShadow=!0,this.sol.shadow.mapSize.set(4096,4096),this.sol.shadow.bias=-4e-4,this.sol.shadow.normalBias=.04,this.sol.shadow.radius=2.6,this.mPrev=new Tm({color:`#ffffff`,transparent:!0,opacity:.55,emissive:`#35ff8a`,emissiveIntensity:.8,depthWrite:!1}),this.pBola=new K(this.esfera,this.mPrev);let n=mb(`#ffffff`,`#ffffff`);n.deleteAttribute(`color`),this.pBumper=new K(n,this.mPrev),this.pNegro=r6(k.R_NEGRO),this.pTorn=new n6(`#1fbf6a`,.85);let r=new np;r.moveTo(-.5,.11),r.lineTo(.12,.11),r.lineTo(.12,.27),r.lineTo(.5,0),r.lineTo(.12,-.27),r.lineTo(.12,-.11),r.lineTo(-.5,-.11),this.pFlecha=new K(new fm(r).rotateX(-Math.PI/2),new mu({color:`#ffffff`,transparent:!0,opacity:.8,depthWrite:!1,depthTest:!1,side:2})),this.pRango=new K(new tf(1,96).rotateX(-Math.PI/2),new Cm({transparent:!0,depthWrite:!1,depthTest:!1,uniforms:{uT:_3.uT},vertexShader:`varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float uT; varying vec2 v; void main(){ float r = length(v), a = atan(v.y, v.x); float b = smoothstep(.965, .975, r) * step(.35, fract(a * 9.55 + uT * .4)); gl_FragColor = vec4(mix(vec3(0., .5, .24), vec3(0., .85, .42), b), b + .1 * step(r, .97) + .2 * smoothstep(.75, .97, r)); }`})),this.pBase=new K(new dm(.62,.72,40).rotateX(-Math.PI/2),new mu({color:`#ffffff`,transparent:!0,opacity:.9,depthTest:!1,depthWrite:!1})),this.prev.add(this.pBola,this.pBumper,this.pNegro,this.pTorn.g,this.pAire.m,this.pFlecha,this.pRango,this.pBase),this.prev.visible=!1,this.prev.renderOrder=8,this.s.add(this.cielo,this.sol,this.sol.target,this.hemi,this.part.m,this.corazones.m,this.bordes,this.mira.g,this.estela.m,this.rafagas.m,this.prev),this.s.fog=new fs(`#fff`,60,200),this.rafagas.m.visible=!1,this.bordes.frustumCulled=!1,this.bordes.count=0,this.tamano()}tamano(){let e=innerWidth,t=innerHeight,n=this.pixel?150/Math.min(e,t):Math.min(devicePixelRatio,this.maxPR)*this.escala;this.r.setPixelRatio(n),this.r.setSize(e,t,!1),this.comp.setPixelRatio(n),this.comp.setSize(e,t),this.cam.tamano(e,t)}ponerCalidad(e){this.calidad=e,this.nivel=0,this.lento=this.cuadros=0,e===`baja`?(this.escala=.7,this.bloom.enabled=!1,this.sombra(1024)):(this.escala=1,this.bloom.enabled=!0,this.sombra(4096)),this.tamano()}sombra(e){let t=this.sol.shadow;this.sol.castShadow=e>0,e&&t.mapSize.x!==e&&(t.mapSize.set(e,e),t.map?.dispose(),t.map=null)}cargar(e,t,n,r,i){this.cerrarPodio();let a;if(this.m=e[t],this.mira.ocultar(),this.previa(null),this.limpiar(),r===this.clave){let e=this.campo.off(this.campo.act),n=this.campo.off(t);a={x:e.x-n.x,y:e.y-n.y,z:e.z-n.z}}else{this.clave=r,this.campo?.soltar(),this.pub?.soltar(),this.serp?.soltar();let t=this.tema=a6[n],a=this.campo=new fb(function(e){let t=e.map(e=>{let{x0:t,x1:n,z0:r,z1:i}=e.caja;for(let a of e.ventiladores)t=Math.min(t,a.x-1),n=Math.max(n,a.x+1),r=Math.min(r,a.z-1),i=Math.max(i,a.z+1);return{x0:t,x1:n,z0:r,z1:i}}),n=[0,-1.6,.8,-.6,1.4,-2],r=[0,1,2].map(e=>({a:e,b:5-e})),i=r.map(({a:e,b:n})=>Math.max(t[e].x1-t[e].x0,t[n].x1-t[n].x0)),a=[],o=0;return r.forEach(({a:r,b:s},c)=>{let l=o+i[c]/2,u=[0,3,-2][c];for(let[i,o]of[[r,u],[s,u-(t[r].z1-t[r].z0)-5.5]]){let r=t[i];a[i]={m:e[i],o:{x:l-(r.x0+r.x1)/2,y:n[i]-e[i].salida.y,z:o-r.z1}}}o+=i[c]+5.5}),a}(e),t,i);this.pub=new s3(a.pilares,i),this.serp=new u3({x:a.centro.x,y:1,z:a.centro.z},(a.caja.x1-a.caja.x0)/2+7,(a.caja.z1-a.caja.z0)/2+7,t.bicho),a.raiz.add(this.pub.g,this.serp.g),this.s.add(a.raiz);let o=r3(t.cielo[1],_b),s=r3(t.cielo[0],_b);this.uC.a.value.copy(s),this.uC.b.value.copy(o);let c=this.s.fog;c.near=a.radio*1.1+20,c.far=a.radio*3.6+90,this.hemi.color.set(t.cielo[0]).lerp(new W(`#ffffff`),n===`ventolera`||n===`neon`?.75:.4),this.hemi.groundColor.set(t.cielo[1]).lerp(new W(t.pared),.35),this.hemi.intensity=t.ambiente,this.sol.color.set(t.sol),this.estela.fuerza(t.oscuro?1.2:1.05);let l=new ps,u=new K(new pm(50,24,16),this.cielo.material.clone()),d=u.material.uniforms;d.e.value=0,d.a.value.copy(s).lerp(new W(1,1,1),t.cielo[0]<`#4`?.16:0),l.add(u);for(let[e,t,n,r,i,a]of[[14,24,10,16,16,9],[-20,16,-8,8,14,3],[0,10,-26,22,5,2.4]]){let o=new K(new um(r,i),new mu({color:new W(a,a,a),side:2}));o.position.set(e,t,n),o.lookAt(0,0,0),l.add(o)}let f=this.ent;this.ent=this.pmrem.fromScene(l,.03),this.s.environment=this.ent.texture,this.base={a:s,b:o,sol:new W(t.sol),hc:this.hemi.color.clone(),f:t.fuerzaSol,h:t.ambiente,r:t.reflejo,e:+(n===`ventolera`)},this.clima(`dia`,!0),f?.dispose(),this.logo?.tema(t,this.ent.texture),l.traverse(e=>{e.geometry?.dispose(),e.material?.dispose()})}this.campo.poner(t);let o=this.campo.raiz.position;return this.alumbrar(o.x+this.campo.centro.x,o.y,o.z+this.campo.centro.z,this.campo.radio+6),a}base;aire;meta;climaActual=`dia`;clima(e,t=!1){let n=this.base;if(!n)return;this.climaActual=e;let r=(e,t,r,i,a,o,s)=>({a:r3(e,_b),b:r3(t,_b),sol:new W(r),hc:new W(e).lerp(new W(`#ffffff`),.55),f:n.f*i,h:n.h*a,r:n.r*o,e:s});this.meta=e===`noche`?n.e?r(`#7ccfff`,`#ffd0b4`,`#fff0d8`,1.02,1.05,1,0):r(`#0a0826`,`#1d1857`,`#b9c8ff`,.5,.85,.55,1):e===`tarde`?r(`#ffc27a`,`#f07f8f`,`#ffb070`,.98,.9,.9,0):e===`nublado`?r(`#76839c`,`#8c99b2`,`#cfdcf5`,.55,1.05,.8,0):n,(t||!this.aire)&&(this.aire={...this.meta,a:this.meta.a.clone(),b:this.meta.b.clone(),sol:this.meta.sol.clone(),hc:this.meta.hc.clone()}),this.airear(+!!t)}get siempreNoche(){return this.base?.e===1}airear(e){let t=this.aire,n=this.meta;if(t){t.a.lerp(n.a,e),t.b.lerp(n.b,e),t.sol.lerp(n.sol,e),t.hc.lerp(n.hc,e);for(let r of[`f`,`h`,`r`,`e`])t[r]+=(n[r]-t[r])*e;this.uC.a.value.copy(t.a),this.uC.b.value.copy(t.b),this.uC.e.value=t.e,this.s.fog.color.copy(t.b),this.sol.color.copy(t.sol),this.sol.intensity=t.f,this.hemi.color.copy(t.hc),this.hemi.intensity=t.h,this.s.environmentIntensity=t.r}}retro(e){this.pixel=e,this.r.domElement.style.imageRendering=e?`pixelated`:``,this.tamano()}pixel=!1;serio(){this.fen.cortar(),this.logo?.salir(),this.climaActual!==`dia`&&this.clima(`dia`,!0),this.pixel&&this.retro(!1)}conLogo(){if(this.logo)return this.logo;let e=this.logo=new eb,t=this.pLogo=new p4(e.s,e.cam);return t.clear=!1,t.clearDepth=!0,t.enabled=!1,this.comp.insertPass(t,1),e.tema(this.tema,this.ent?.texture??null),e}alumbrar(e,t,n,r){let i=this.sol.shadow.camera;i.left=i.bottom=-r,i.right=i.top=r,i.near=5,i.far=r*2+60,i.updateProjectionMatrix(),this.sol.target.position.set(e,t,n),this.sol.position.copy(this.sol.target.position).add(new H(-.42,.92,.34).normalize().multiplyScalar(r+30)),this.sol.target.updateMatrixWorld()}abrirPodio(e,t){this.cerrarPodio(),this.mira.ocultar(),this.previa(null),this.limpiar(),this.campo.raiz.visible=!1,this.podio=new f6(e,this.tema,this.campo.centro.x|0,t),this.s.add(this.podio.g),this.alumbrar(0,0,0,12)}cerrarPodio(){this.podio&&(this.podio.soltar(),this.podio=null,this.campo.raiz.visible=!0,this.cam.tamano(innerWidth,innerHeight))}limpiar(){for(let e of this.bolas.values())this.quitar(e);this.bolas.clear();for(let e of this.puestos.values())i3(e);this.puestos.clear();for(let e of this.torn.values())i3(e.g);this.torn.clear(),this.nRaf=``,this.rafagas.poner([]),this.corazones.limpiar(),this.estela.limpiar(),_3.uMoco.value=_3.uHielo.value=0}quitar(e){e.g.removeFromParent();for(let t of e.g.children)t.material.dispose()}crear(e){let t=new is,n=new W(s6[e.color][1]),r=new Em({color:n,roughness:.3,clearcoat:.75,clearcoatRoughness:.16,normalMap:S3(),normalScale:new V(1,1),emissive:n,emissiveIntensity:.1,envMapIntensity:1.5}),i=new K(this.esfera,r);i.castShadow=!0,i.receiveShadow=!0;let a=new K(this.esfera,new Em({color:`#ffb21a`,transparent:!0,opacity:.62,roughness:.06,clearcoat:1,emissive:`#ff8a00`,emissiveIntensity:.25,depthWrite:!1})),o=new K(new mm(1.5,.1,8,40),new mu({color:n3(`#35ff8a`,2)})),s=new K(this.esfera,new Em({color:`#bfeaff`,transparent:!0,opacity:.25,roughness:.05,clearcoat:1,depthWrite:!1})),c=new K(this.ondas,new Cm({transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{uT:_3.uT},vertexShader:`varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`uniform float uT; varying vec2 v; void main(){ float r = length(v); float o = smoothstep(.55, 1., fract(r * 2. - uT * 1.1)); gl_FragColor = vec4(mix(vec3(1., .22, .55), vec3(1., .55, .75), o), (.16 + .42 * o) * (1. - smoothstep(.5, 1., r))); }`}));return a.visible=o.visible=s.visible=c.visible=!1,t.add(i,a,o,s,c),this.s.add(t),{g:t,m:i,mat:r,miel:a,iman:o,burbuja:s,escudo:c,esc:1,r:e.r,soplo:0}}ondas=new tf(1,64).rotateX(-Math.PI/2);eje=new H;qt=new aa;altura=(e,t)=>y(this.m,e,t);pintable=(e,t)=>this.m.hoyos.some(n=>Math.hypot(n.x-e,n.z-t)<p.RH+.1)?NaN:y(this.m,e,t);bordes=new hd(C3().rotateX(-Math.PI/2),new mu,272);oB=new rs;borde(e){let t=0,n=this.oB;for(let r of e)if(r.visible&&r.repele)for(let e=0;e<34;e++){let i=e/34*Math.PI*2+this.reloj*.5,a=k.R_REPELE*(.97+Math.sin(this.reloj*4)*.03),o=r.p.x+Math.cos(i)*a,s=r.p.z-Math.sin(i)*a,c=this.altura(o,s);c===c&&(n.position.set(o,c+.06,s),n.rotation.set(0,i-Math.PI/2,0),n.scale.setScalar(e%2?.3:.42),n.updateMatrix(),this.bordes.setMatrixAt(t,n.matrix),this.bordes.setColorAt(t++,this.cB.set(e%2?`#ff7fb4`:`#ff2f5e`)))}this.bordes.count=t,t&&(this.bordes.instanceMatrix.needsUpdate=!0,this.bordes.instanceColor.needsUpdate=!0)}cB=new W;ponerBolas(e,t){for(let n of e){let e=this.bolas.get(n.i);if(e||this.bolas.set(n.i,e=this.crear(n)),e.g.visible=n.visible,!n.visible){this.estela.olvidar(n.i);continue}e.g.position.set(n.p.x,n.p.y,n.p.z);let r=Math.hypot(n.v.x,n.v.z),i=n.propia&&Math.hypot(n.w.x,n.w.y,n.w.z)>.01?n.w:{x:n.v.z/n.r,y:0,z:-n.v.x/n.r},a=Math.hypot(i.x,i.y,i.z);n.rueda&&a>.05&&(this.eje.set(i.x/a,i.y/a,i.z/a),e.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje,a*t)));let o=e.r+=(n.r-e.r)*Math.min(1,t*9);e.esc+=((n.cae?.25:1)-e.esc)*Math.min(1,t*3),!n.cae&&e.esc<.9&&(e.esc=1);let s=n.ef.zany&&!n.rueda?1+Math.sin(this.reloj*26+n.i)*.05:1,c=o*e.esc;e.m.scale.set(c*s,c*(2-s),c*s);let l=!!n.ef.ghost;if(e.mat.transparent!==l&&(e.mat.transparent=l,e.mat.depthWrite=!l,e.mat.needsUpdate=!0),e.mat.opacity=l?.38+Math.sin(this.reloj*5)*.08:1,e.mat.emissiveIntensity=l?.9:n.ef.zany?.35+.25*Math.sin(this.reloj*20):.1,e.m.castShadow=!l,e.miel.visible=!!n.ef.sticky,n.ef.sticky){let t=Math.sin(this.reloj*5)*.05;e.miel.scale.set(c*(1.22+t),c*(1.16-t),c*(1.22+t))}if(e.iman.visible=!!n.ef.magnet,n.ef.magnet&&(e.iman.scale.setScalar(c*(1+Math.sin(this.reloj*6)*.1)),e.iman.rotation.set(Math.PI/2+Math.sin(this.reloj*2)*.3,this.reloj*3,0)),e.burbuja.visible=n.burbuja,e.burbuja.scale.setScalar(c*1.55),e.escudo.visible=n.repele,n.repele&&(e.escudo.scale.setScalar(1.7),e.escudo.position.y=.05-n.r,(e.soplo-=t)<=0)){e.soplo=.055;let t=Math.random()*6.283,r=n.r+.15+Math.random()*.75;this.corazones.emitir(1,{p:{x:n.p.x+Math.cos(t)*r,y:n.p.y-n.r+.1+Math.random()*.3,z:n.p.z+Math.sin(t)*r},col:[`#ff2f6d`,`#ff5fa2`,`#ff1f3d`,`#ff8fc0`],vel:.15,sube:1.15,vida:1.5,g:-.25,tam:.27,dir:{x:Math.cos(t)*.75,y:0,z:Math.sin(t)*.75}})}n.gas&&!n.repele&&(e.soplo-=t)<=0&&(e.soplo=.07,this.part.emitir(1,{p:{x:n.p.x,y:n.p.y-.05,z:n.p.z},col:[`#9bdc3a`,`#6fb52a`,`#c9f06a`],vel:.5,sube:.7,vida:1.1,g:-.4,tam:.13,radio:.2})),n.rueda&&!n.cae&&(l||this.estela.pisar(n.i,n.p,o,r,this.pintable,c6[n.color]),r>11&&Math.random()<t*60&&this.part.emitir(2,{p:{x:n.p.x-n.v.x/r*o,y:n.p.y,z:n.p.z-n.v.z/r*o},col:[c6[n.color],`#ffffff`],vel:.7,sube:.6,vida:.35,g:0,tam:.08,luz:2}),n.ef.chip&&n.p.y>this.m.caja.y0+.6&&Math.random()<t*40&&this.part.emitir(1,{p:n.p,col:[`#ffffff`],vel:.2,sube:.1,vida:.5,g:0,tam:.1,luz:1.4}))}this.borde(e)}entorno(e,t){let n=(e,n,r)=>{e.value+=Math.max(-t*r*2,Math.min(t*r,+!!n-e.value))};n(_3.uMoco,e.moco,.9),n(_3.uHielo,e.hielo,.8);for(let n of e.puestos){let e=this.puestos.get(n.id);if(!e){if(n.tipo===`negro`)e=r6(k.R_NEGRO);else{e=new is;let t=new K(mb(this.tema.mec[0],`#ffffff`),new Tm({vertexColors:!0,roughness:.3}));t.castShadow=!0,e.add(t)}let t=n.tipo===`negro`?new i6(.13,.78):new i6(p.ALTO_BUMPER+.004,p.R_BUMPER*.6);e.userData.luz=n.tipo===`negro`?e.children[3]:null,e.add(t.g),e.userData.vidas=t,e.position.set(n.p.x,n.p.y,n.p.z),e.scale.setScalar(.01),this.puestos.set(n.id,e),this.s.add(e)}let r=e.userData.pulso=Math.max(0,(e.userData.pulso??0)-t*3),i=Math.min(1,e.scale.y+t*5);e.scale.set(i*(1+r*.22),i,i*(1+r*.22)),e.userData.vidas.poner(3-n.golpes,this.reloj,t)}for(let[t,n]of this.puestos)e.puestos.some(e=>e.id===t)||(i3(n),this.puestos.delete(t));for(let n of e.tornados){let r=this.torn.get(n.t0);r||(r=new n6,r.g.scale.setScalar(.01),this.s.add(r.g),this.torn.set(n.t0,r));let i=se(n,e.t),a=this.altura(i.x,i.z),o=Math.min(1,r.g.scale.x+t*2,Math.max(.01,(n.fin-e.t)*1.5));r.g.position.set(i.x,a===a?a:n.p.y,i.z),r.g.scale.setScalar(o),r.actualizar(this.reloj),Math.random()<t*9&&a===a&&this.estela.salpicar({x:i.x,y:a,z:i.z},.8,this.altura,`#cfeeff`,.25)}for(let[t,n]of this.torn)e.tornados.some(e=>e.t0===t)||(i3(n.g),this.torn.delete(t));let r=e.rafagas.map(e=>e.fin.toFixed(1)).join();r!==this.nRaf&&(this.nRaf=r,this.rafagas.poner(e.rafagas.slice(-2).flatMap(t=>this.vendaval(t.dx,t.dz,e.rafagas.length>1?44:90))))}vendaval(e,t,n){let r=this.m.caja,i=[],a=(r.x0+r.x1)/2,o=(r.z0+r.z1)/2,s=r.x1-r.x0,c=r.z1-r.z0,l=(Math.abs(e)*s+Math.abs(t)*c)/2,u=(Math.abs(t)*s+Math.abs(e)*c)/2,d=Math.ceil(2*l/7.5),f=Math.ceil(2*u/3.6);for(let n=0;n<d;n++)for(let r=0;r<f;r++){let s=-l+(n+.5)*2*l/d,c=-u+(r+.5)*2*u/f,p=-1/0;for(let n of[-.35,0,.35])for(let r of[-.3,0,.3]){let i=this.altura(a+e*(s+n*7.5)-t*(c+r*3.6),o+t*(s+n*7.5)+e*(c+r*3.6));i===i&&i>p&&(p=i)}p>-1/0&&i.push({x:a+e*(s-3.75)-t*c,y:p+.15,z:o+t*(s-3.75)+e*c,dx:e,dz:t,largo:9.5,ancho:3.6,fuerza:7})}let p=Math.max(1,i.length/n);return i.filter((e,t)=>Math.floor(t/p)!==Math.floor((t-1)/p))}golpePuesto(e){let t=this.puestos.get(e);t&&(t.userData.pulso=1)}previa(e,t,n={}){if(this.prev.visible=!!e,!e)return;let r=n.ok!==!1,i=!!t;if(this.mPrev.emissive.set(r?`#00b850`:`#ff1030`),this.mPrev.color.set(r?`#5fe89a`:`#ff8088`),this.pBola.visible=i&&e===`teleport`,this.pBumper.visible=i&&e===`bumper`,this.pNegro.visible=i&&e===`negro`,this.pTorn.g.visible=i&&e===`tornado`,this.pAire.m.visible=this.pFlecha.visible=i&&e===`wind`,this.pBase.visible=i,this.pRango.visible=!!n.centro,n.centro&&(this.pRango.position.set(n.centro.x,n.centro.y+.03,n.centro.z),this.pRango.scale.setScalar(n.rango??1)),t){for(let e of[this.pBumper,this.pNegro,this.pTorn.g,this.pFlecha,this.pBase])e.position.set(t.x,t.y+.02,t.z);if(this.pBola.position.set(t.x,t.y+(n.r??.2),t.z),this.pBola.scale.setScalar(n.r??.2),this.pBase.material.color.set(r?`#00c95e`:`#ff1f3a`).multiplyScalar(1.1),this.pTorn.actualizar(this.reloj),this.pFlecha.material.color.set(`#e4ecff`),e===`wind`){let e=n.dir??0,t=Math.round(e*14);this.pBase.visible=!1,this.pFlecha.rotation.y=e,this.pFlecha.scale.setScalar(n.rango??9),t!==this.kAire&&(this.kAire=t,this.pAire.poner(this.vendaval(Math.cos(e),-Math.sin(e),90)))}else this.kAire=NaN}}kAire=NaN;confeti(e,t=90){let n=[`#ff3d5e`,`#ffd21f`,`#22e06a`,`#2f8cff`,`#b14dff`,`#ffffff`];this.part.emitir(t,{p:{x:e.x,y:e.y+.3,z:e.z},col:n,vel:this.cam.picado?4.6:3.6,sube:this.cam.picado?5:8.5,vida:2.3,g:6,tam:.2,luz:1.15,papel:!0}),this.part.emitir(t/4|0,{p:{x:e.x,y:e.y+.2,z:e.z},col:n,vel:2.4,sube:6,vida:.9,g:9,tam:.1,luz:2.4}),this.serp.apurar()}aPantalla(e){let t=this.eje.set(e.x,e.y,e.z).project(this.cam.c);return{x:(t.x+1)/2*innerWidth,y:(1-t.y)/2*innerHeight,z:t.z}}ray=new r_;ta=new H;tb=new H;tc=new H;alPiso(e,t,n){this.ray.setFromCamera(new V(e/innerWidth*2-1,1-t/innerHeight*2),this.cam.c);let r=this.ray.ray,i=this.m.piso,a=new H,o=null,s=1/0;for(let e=0;e<i.length;e+=9)if(r.intersectTriangle(this.ta.set(i[e],i[e+1],i[e+2]),this.tb.set(i[e+3],i[e+4],i[e+5]),this.tc.set(i[e+6],i[e+7],i[e+8]),!0,a)){let e=a.distanceToSquared(r.origin);e<s&&(s=e,o={x:a.x,y:a.y,z:a.z})}for(let e of this.m.hoyos){let t=(e.y-r.origin.y)/Math.min(-.02,r.direction.y),n=r.origin.x+r.direction.x*t,i=r.origin.z+r.direction.z*t;if(t>0&&t*t<s&&Math.hypot(n-e.x,i-e.z)<p.RH+.05)return{x:n,y:e.y,z:i}}if(o)return o;let c=Math.min(80,Math.max(1,(n-r.origin.y)/Math.min(-.02,r.direction.y)));return{x:r.origin.x+r.direction.x*c,y:n,z:r.origin.z+r.direction.z*c}}dibujar(e,t,n,r,i,a){if(this.reloj+=e,_3.uT.value=this.reloj,this.logo&&(this.logo.actualizar(e,this.sol.castShadow),this.pLogo.enabled=this.logo.visible),this.podio){this.podio.actualizar(e,this.reloj,(e,t,n)=>this.part.emitir(t,{p:e,col:[`#ff3d5e`,`#ffd21f`,`#22e06a`,`#2f8cff`,`#b14dff`,`#f2f3f8`],vel:n?.6:2.6,sube:n?-.3:10,vida:n?4:2.6,g:n?2:7,tam:n?.19:.2,papel:!0,piso:.1})),this.podio.camara(this.cam.c,innerWidth,innerHeight,this.tapa),this.part.actualizar(e),this.cielo.position.copy(this.cam.c.position),this.r.info.reset(),this.comp.render(e);return}(this.meta!==this.base||this.aire.f!==this.base.f)&&this.airear(Math.min(1,e*1.1)),this.fen.actualizar(e);let o=this.campo.off(this.campo.act);this.cam.actualizar(e,t,n),this.campo.actualizar(e,this.reloj,r,i,a,this.cam.c.position),this.pub.actualizar(e,this.reloj,{x:t.x+o.x,y:t.y+o.y,z:t.z+o.z}),this.serp.actualizar(e,this.reloj),this.serp.g.position.y+=((this.cam.modo===2&&!this.cam.enIntro?-16:0)-this.serp.g.position.y)*Math.min(1,e*2.5),this.part.actualizar(e),this.corazones.yaw=Math.atan2(this.cam.c.position.x-t.x,this.cam.c.position.z-t.z),this.corazones.actualizar(e),this.cielo.position.copy(this.cam.c.position);for(let e of this.puestos.values())e.userData.luz&&(e.userData.luz.rotation.y=this.reloj*1.2);this.r.info.reset(),this.comp.render(e)}publico(e,t,n=1,r){let i=this.campo.off(this.campo.act);this.pub.reaccionar(e,t,n,r&&{x:r.x+i.x,y:0,z:r.z+i.z})}medir(e){if(this.calidad!==`auto`||document.hidden||e>400||(this.lento+=e,++this.cuadros<50))return;let t=this.lento/this.cuadros;this.lento=this.cuadros=0,t<21||this.nivel>=6||(this.nivel++,this.nivel===1?this.escala=.85:this.nivel===2?this.sombra(2048):this.nivel===3?this.escala=.7:this.nivel===4?this.bloom.enabled=!1:this.nivel===5?(this.sombra(1024),this.escala=.58):(this.sombra(0),this.escala=.5),this.tamano())}},yb=null,bb,xb,Sb,Cb,wb,Tb,Eb={vInt:.8,vMun:.8,vMus:.4},e8=new Set([`boton`,`voto`,`turno`,`tictac`,`fin`]);function t8(){if(yb){yb.state===`suspended`&&yb.resume();return}let e=window.AudioContext||window.webkitAudioContext;if(!e)return;yb=new e,bb=yb.createGain();let t=yb.createDynamicsCompressor();t.threshold.value=-14,bb.connect(t).connect(yb.destination),(xb=yb.createGain()).connect(bb),(Sb=yb.createGain()).connect(bb),(Cb=yb.createGain()).connect(bb),wb=xb,Tb=yb.createBuffer(1,yb.sampleRate,yb.sampleRate);let n=Tb.getChannelData(0);for(let e=0;e<n.length;e++)n[e]=Math.random()*2-1;n8(Eb)}function n8(e){for(let t of[`vInt`,`vMun`,`vMus`])e[t]!==void 0&&(Eb[t]=e[t]);if(!yb)return;let t=yb.currentTime;Sb.gain.setTargetAtTime(Eb.vInt*Eb.vInt*1.2,t,.02),xb.gain.setTargetAtTime(Eb.vMun*Eb.vMun*1.2,t,.02),Cb.gain.setTargetAtTime(Eb.vMus*Eb.vMus*1.6,t,.1)}var r8=()=>yb?{estado:yb.state,ui:Sb.gain.value,mundo:xb.gain.value,musica:Cb.gain.value}:null;function i8(e,t,n,r,i=`sine`,a=0,o=wb,s=.004){let c=yb.currentTime+a,l=yb.createOscillator(),u=yb.createGain();l.type=i,l.frequency.setValueAtTime(e,c),t!==e&&l.frequency.exponentialRampToValueAtTime(Math.max(20,t),c+n),u.gain.setValueAtTime(1e-4,c),u.gain.linearRampToValueAtTime(r,c+s),u.gain.exponentialRampToValueAtTime(1e-4,c+n),l.connect(u).connect(o),l.start(c),l.stop(c+n+.03)}function a8(e,t,n,r,i=1,a=0,o=`bandpass`){let s=yb.currentTime+a,c=yb.createBufferSource(),l=yb.createBiquadFilter(),u=yb.createGain();c.buffer=Tb,l.type=o,l.Q.value=i,l.frequency.setValueAtTime(e,s),l.frequency.exponentialRampToValueAtTime(Math.max(30,t),s+n),u.gain.setValueAtTime(r,s),u.gain.exponentialRampToValueAtTime(1e-4,s+n),c.connect(l).connect(u).connect(wb),c.start(s,Math.random()*.5,n+.05)}var o8={};function s8(e,t=1){if(!yb||t<.03)return;wb=e8.has(e)?Sb:xb;let n=yb.currentTime;if(!(n-(o8[e]??-1)<.035))switch(o8[e]=n,e){case`golpe`:i8(520+t*260,170,.09,.5*(.4+t*.6),`triangle`),a8(2600,700,.05,.4*t+.1,.8);break;case`rebote`:i8(300+t*90,190,.08,.3*t,`triangle`),a8(1300,500,.04,.2*t);break;case`pique`:i8(150,80,.12,.4*t,`sine`);break;case`bumper`:i8(720,1250,.1,.26*t,`square`),i8(1440,900,.22,.2*t,`sine`,.02);break;case`trampolin`:i8(170,760,.34,.4*t,`triangle`),i8(180,800,.34,.13*t,`sawtooth`,.03);break;case`aspa`:i8(210,120,.12,.4*t,`square`),a8(700,250,.1,.35*t);break;case`portal`:i8(280,1400,.28,.22*t,`sine`),i8(420,2100,.28,.14*t,`sine`,.05),a8(600,4200,.32,.2*t,3);break;case`pegote`:i8(190,70,.18,.35*t,`sine`),a8(500,180,.16,.35*t,4);break;case`impulso`:i8(180,900,.3,.22*t,`sawtooth`),a8(500,3400,.35,.3*t,1.5);break;case`tornado`:a8(260,1500,.8,.5*t,3),a8(700,240,.9,.35*t,2,.15),i8(160,420,.7,.16*t,`triangle`);break;case`viento`:a8(400,1700,.5,.4*t,2),a8(1500,500,.7,.3*t,2,.3);break;case`hielo`:[1760,2217,2637,3520].forEach((e,n)=>i8(e,e,.5,.13*t,`sine`,n*.07)),a8(5200,2600,.6,.16*t,2);break;case`gas`:i8(110,74,.3,.3*t,`sawtooth`),a8(320,130,.32,.4*t,3);break;case`empuje`:i8(240,520,.14,.28*t,`square`),a8(900,300,.12,.25*t);break;case`rompe`:a8(3200,500,.3,.5*t,.8),[880,660,440].forEach((e,n)=>i8(e,e*.7,.12,.2*t,`square`,n*.05));break;case`quita`:[880,698,523].forEach((e,n)=>i8(e,e*1.1,.12,.24*t,`square`,n*.07));break;case`labio`:i8(900,700,.06,.2*t,`triangle`);break;case`bloque`:[659,880,1319].forEach((e,n)=>i8(e,e,.16,.24*t,`square`,n*.06));break;case`poder`:[440,660,990].forEach((e,n)=>i8(e,e*1.05,.2,.26*t,`triangle`,n*.05)),a8(900,3800,.25,.16*t,2);break;case`malo`:[392,330,262].forEach((e,n)=>i8(e,e*.94,.18,.24*t,`sawtooth`,n*.09));break;case`caida`:i8(900,110,.75,.3*t,`sine`),a8(1600,200,.7,.13*t,2);break;case`hoyo`:a8(400,160,.12,.5*t),[523,659,784,1047].forEach((e,n)=>i8(e,e,.28,.3*t,`triangle`,.07+n*.085));break;case`uno`:[523,659,784,1047,1319,1568].forEach((e,t)=>{i8(e,e,.42,.28,`triangle`,t*.09),i8(e*2,e*2,.3,.09,`square`,t*.09)});for(let e=0;e<7;e++)a8(3e3,6e3,.08,.16,1,.6+e*.09);break;case`tension`:i8(330*2**(t*1.25),330*2**(t*1.25)*1.03,.045,.1+t*.07,`triangle`),a8(3200,1800,.02,.05+t*.05,.9);break;case`boton`:i8(620,760,.06,.2,`triangle`);break;case`voto`:i8(700,1050,.12,.24,`triangle`);break;case`turno`:i8(587,587,.14,.24,`triangle`),i8(880,880,.22,.24,`triangle`,.11);break;case`tictac`:i8(1100,1e3,.05,.2,`square`);break;case`fin`:[392,523,659,784,659,784,1047].forEach((e,t)=>{i8(e,e,.34,.28,`triangle`,t*.13),i8(e/2,e/2,.34,.15,`sine`,t*.13)})}}function c8(e){if(!yb)return;wb=xb;let t=[392,440,523.25,587.33,659.25,783.99,1046.5][e%7];i8(t,t,.42,.3,`triangle`),i8(t*2,t*2,.16,.1,`sine`)}var l8=0,u8=0,d8=0,f8=[],p8=[0,2,4,7,9,12,14,16],m8=[[0,7],[9,4],[5,9],[7,2]];function h8(e){d8=e,u8=0,f8=[]}function g8(){if(!yb||yb.state!==`running`||Eb.vMus<=0)return;let e=yb.currentTime,t=60/(92+d8*6)/2;for(l8<e-1&&(l8=e+.1);l8<e+.15;){let n=220*2**([0,3,5,-2,2,-4][d8%6]/12),r=m8[(u8>>3)%4],i=u8%32,a=e=>n*2**(e/12);(!f8.length||i===0&&Math.random()<.35)&&(f8=Array.from({length:16},(e,t)=>Math.random()<(t%2?.42:.72)?p8[Math.random()*p8.length|0]:-1));let o=f8[u8%16];o>=0&&(i8(a(o+12),a(o+12),.3,.34,`sine`,l8-e,Cb),i8(a(o+24),a(o+24),.08,.13,`sine`,l8-e,Cb)),u8%4==0&&i8(a(r[0]-12),a(r[0]-12),.5,.5,`triangle`,l8-e,Cb,.01),u8%8==6&&i8(a(r[1]-12),a(r[1]-12),.25,.3,`triangle`,l8-e,Cb,.01),l8+=t*(u8%2?.92:1.08),u8++}}var _8=e=>document.querySelector(e),v8=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`);function J(e){let t=document.createElement(`template`);return t.innerHTML=e.trim(),t.content.firstElementChild}function y8(e,t=e){let n=[[9,14],[10,13],[8,15],[9,14]][t%4],r=[`M8 16q4 4 8 0z`,`M9 16.500h6`,`M9 15.500q3 5 6 0z`,`M9 17q3-3 6 0`][(t*3+1)%4],i=[`<path d="M5 8l3-6 4 4 4-4 3 6z"/>`,`<path d="M3 9a9 8 0 0 1 18 0z"/><path d="M12 9h12v2H12z"/>`,`<circle cx="5" cy="5" r="3.500"/><circle cx="19" cy="5" r="3.500"/>`,`<path d="M12 0l4 7H8z"/>`][t%4];return`<svg class="cara" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" fill="${s6[e][1]}"/><g fill="#1d1538" opacity=".78">${i}</g><g fill="#fff"><circle cx="${n[0]}" cy="11.500" r="2.700"/><circle cx="${n[1]+1}" cy="11.500" r="2.700"/></g><g fill="#1d1538"><circle cx="${n[0]+.5}" cy="11.800" r="1.200"/><circle cx="${n[1]+.5}" cy="11.800" r="1.200"/></g><path d="${r}" fill="#1d1538" stroke="#1d1538" stroke-width="1.200" stroke-linejoin="round"/></svg>`}function b8(e){let t=a6[f[e].id].ui,n=document.documentElement.style;for(let[e,r]of Object.entries(t))n.setProperty(`--`+e,r);_8(`meta[name=theme-color]`).setAttribute(`content`,t.barra)}document.addEventListener(`click`,e=>{e.target.closest(`button`)&&(t8(),s8(`boton`))},!0);function x8(e,t=!1){let n=_8(`#pantalla`);n.replaceChildren(...e?[e]:[]),n.classList.toggle(`velo`,t),n.scrollTop=0,e&&(e.tabIndex=-1,e.focus({preventScroll:!0}))}var S8=null,C8=null;function w8(e,t){E8()||(C8=document.activeElement),e.setAttribute(`role`,`dialog`),e.setAttribute(`aria-modal`,`true`),_8(`#modal`).replaceChildren(e),S8=t||null,e.tabIndex=-1,e.focus({preventScroll:!0})}function T8(){if(!E8())return;_8(`#modal`).replaceChildren();let e=S8;S8=null,C8?.focus?.({preventScroll:!0}),e?.()}var E8=()=>!!_8(`#modal`).firstChild;_8(`#modal`).addEventListener(`pointerdown`,e=>{e.target===_8(`#modal`)&&T8()});function ex(e,t,n){let r=J(`<section class="vent" style="--an:${t}px" aria-label="${e}"><header><h2>${e}</h2>${n?`<button class="cierra" aria-label="Cerrar">${Ee.x}</button>`:``}</header><div class="cuerpo"></div></section>`);return n&&(r.querySelector(`.cierra`).onclick=n),{n:r,cuerpo:r.querySelector(`.cuerpo`)}}function tx(e){let t=_8(`#avisos`),n=J(`<div></div>`);n.textContent=e,t.replaceChildren(n),setTimeout(()=>n.remove(),3200)}function nx(e,t=``,n=`#fff`){let r=J(`<div></div>`);if(r.textContent=e,r.style.setProperty(`--k`,n),t){let e=document.createElement(`small`);e.textContent=t,r.append(e)}_8(`#anuncio`).replaceChildren(r),setTimeout(()=>r.remove(),3400)}function rx(e,t,n){let r=_8(`#insignias`),i=J(`<div class="insi${n?` contra`:``}" style="--c:${nt(e)}"><span class="loza">${R[e].icono}</span>${y8(t.color,t.i)}<b>${R[e].nombre}</b></div>`);for(r.append(i);r.children.length>3;)r.firstChild.remove();setTimeout(()=>i.remove(),2600)}var ix=e=>`/golfazo/canchas/${e}.jpg`;function ax(e,t){let n=f[e],r=J(`<button class="cancha" aria-pressed="false"><img src="${ix(n.id)}" alt="" width="520" height="360"><span>${n.nombre}<small>${n.lema}</small></span></button>`);return r.onclick=t,r}var ox=[`Mora`,`Tincho`,`Luli`,`Beto`,`Cata`,`Nacho`,`Pili`,`Rama`,`Sofi`,`Dante`,`Juana`,`Fede`],sx=e=>s6.findIndex((t,n)=>!e.some(e=>e.color===n)),cx=e=>{let t=ox.filter(t=>!e.some(e=>e.nombre===t));return t[Math.random()*t.length|0]||`Bot`};function lx(e){let t=J(`<div style="display:grid;gap:12px"><div class="seg"><button data-m="casual">Casual</button><button data-m="torneo">Torneo</button></div><p class="nota"></p><div></div></div>`),n=t.lastElementChild,r=()=>{if(t.querySelectorAll(`[data-m]`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.m===e.modo))),t.querySelector(`.nota`).textContent=e.modo===`casual`?`Una cancha de 6 hoyos. Al terminar se vota la próxima y el puntaje arranca de cero.`:`Varias canchas al azar, 6 hoyos cada una. El puntaje se suma y los poderes se conservan de una a otra.`,e.modo===`casual`){let t=J(`<div class="canchas"></div>`);f.forEach((n,i)=>{let a=ax(i,()=>{e.cancha=i,b8(i),r()});a.setAttribute(`aria-pressed`,String(i===e.cancha)),t.append(a)}),n.replaceChildren(t)}else{let t=J(`<div class="seg"></div>`);for(let n of[3,6,9]){let i=J(`<button aria-pressed="${n===e.cuantas}">${n} canchas</button>`);i.onclick=()=>{e.cuantas=n,r()},t.append(i)}n.replaceChildren(t,J(`<p class="nota" style="margin-top:10px">${e.cuantas*6} hoyos en total.${e.cuantas===9?` Las últimas tres canchas vienen en espejo.`:``}</p>`))}};return t.querySelectorAll(`[data-m]`).forEach(t=>t.onclick=()=>{e.modo=t.dataset.m,r()}),r(),t}function ux(e,t){let n=e.iC*6,r=e.posiciones(),i=e.cancha.hoyos,a=t?e.iH:-1,o=e.cfg.canchas.length>1,s=e=>e.reduce((e,t)=>e+t,0);return J(`<div class="tabla-c"><table class="tabla"><thead><tr><th>${f[e.cfg.canchas[e.iC].i].nombre}</th>${i.map((e,t)=>`<th class="${t===a?`act`:``}">${t+1}</th>`).join(``)}${o?`<th>Cancha</th>`:``}<th>Total</th></tr></thead><tbody>
  <tr><td>Par</td>${i.map((e,t)=>`<td class="${t===a?`act`:``}">${e.par}</td>`).join(``)}${o?`<td>${i.reduce((e,t)=>e+t.par,0)}</td>`:``}<td>${s(e.pares)}</td></tr>
  ${r.map(({j:e,total:t})=>`<tr><td><span class="n">${y8(e.color,e.i)}${v8(e.nombre)}</span></td>${i.map((t,r)=>((e,t,n)=>`<td class="${e===void 0?``:e<t?`bien`:e>t?`mal`:``}${n===a?` act`:``}">${e??`·`}</td>`)(e.tarjeta[n+r]??(r===a&&e.golpes?e.golpes:void 0),t.par,r)).join(``)}${o?`<td>${s(e.tarjeta.slice(n,n+6))}</td>`:``}<td>${t}</td></tr>`).join(``)}</tbody></table></div>`)}var dx=new Map;function fx(e){if(!e.length&&!dx.size)return;let t=new Set;for(let n of e){t.add(n.j.i);let e=dx.get(n.j.i);e||(e=J(`<div class="rot cartel${n.abajo?` abajo`:``}">${y8(n.j.color,n.j.i)}<b>${v8(n.j.nombre)}</b>${n.abajo?``:`<small>${n.total} ${n.total===1?`golpe`:`golpes`}</small>`}</div>`),dx.set(n.j.i,e),_8(`#rotulos`).append(e)),e.style.transform=`translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px) translate(-50%,${n.abajo?0:-100}%)`}for(let[e,n]of dx)t.has(e)||(n.remove(),dx.delete(e))}var px=`<svg class="cruz" viewBox="0 0 64 64" aria-hidden="true"><path class="fo" d="M10 3h44v7h7v44h-7v7H10v-7H3V10h7z"/><path class="so" d="M3 46h58v8h-7v7H10v-7H3z"/><path class="br" d="M10 3h44v7h7v5H3v-5h7z"/><path class="bo" d="M10 3h44v7h7v44h-7v7H10v-7H3V10h7z"/></svg>`,mx=[`super`,`fun`,`ghost`,`magnet`,`steady`,`chip`,`zany`,`guess`,`sticky`,`twisted`,`toomany`,`reversi`],hx=class{ac;alBlanco;n=_8(`#hud`);q=new Map;cache=new Map;rot=new Map;toque={k:``,t:0};globo=0;log=[];abierta=!1;limpia=!1;constructor(e,t){this.ac=e,this.alBlanco=t,this.n.innerHTML=`<div class="barra" role="status"><span>HOLE <b data-q="hoyo"></b></span><span>PAR <b data-q="par"></b></span><span>STROKE <b data-q="golpes"></b></span><span>TIMER <b data-q="reloj" role="timer"></b></span></div>
    <div class="esq iz"><button class="cu" data-h="camara" aria-label="Cambiar de cámara" title="Cambiar cámara (C)">${Ee.camara}<sub data-q="cam">1</sub></button><button class="cu" data-h="ojo" data-q="ojo" aria-label="Ocultar o mostrar la interfaz" title="Vista limpia (H)">${Ee.ojo}</button></div>
    <div class="esq de"><button class="cu" data-h="centrar" aria-label="Centrar la cámara detrás de la pelota" title="Centrar cámara (F)">${Ee.centro}</button><button class="cu" data-h="ajustes" aria-label="Ajustes y ayuda" title="Ajustes y ayuda (Esc)">${Ee.ajustes}</button></div>
    <div class="males" data-q="males"></div>
    <div class="ficha"><div class="feed" data-q="feed" aria-live="polite" hidden></div><div class="mini" data-q="mini" hidden></div>
    <div class="tit"><button data-a="abre" aria-expanded="false" aria-label="Desplegar la tarjeta">SCORECARD</button><button class="mc" data-h="tabla" aria-label="Ver la tabla completa" title="Tabla completa (T)">${Ee.copa}</button><button class="mc flecha" data-a="abre" tabindex="-1" aria-hidden="true">${Ee.sube}</button></div>
    <div class="ver" data-q="ver"><span id="et-ver">Show Players</span><div role="group" aria-labelledby="et-ver"><button data-v="0">OFF</button><button data-v="1">ON</button></div></div></div>
    <div class="pista" data-q="pista" hidden></div><div class="ranuras" data-q="ranuras">${[0,1,2].map(e=>`<button class="ran" data-k="${e}">${px}<span></span></button>`).join(``)}</div><div class="reserva" data-q="reserva" hidden></div><div class="globo" data-q="globo" role="tooltip" hidden></div>`,this.n.querySelectorAll(`[data-q]`).forEach(e=>this.q.set(e.dataset.q,e)),this.n.querySelectorAll(`[data-h]`).forEach(t=>t.onclick=()=>e[t.dataset.h]()),this.n.querySelectorAll(`[data-a=abre]`).forEach(e=>e.onclick=()=>{this.abierta=!this.abierta,this.n.classList.toggle(`abierta`,this.abierta),this.q.get(`mini`).hidden=!this.abierta,e.setAttribute(`aria-expanded`,String(this.abierta))});let n=this.q.get(`ver`),r=e=>n.querySelectorAll(`button`).forEach(t=>t.setAttribute(`aria-pressed`,String(t.dataset.v===`1`===e)));r(!0),n.querySelectorAll(`button`).forEach(t=>t.onclick=()=>{let n=t.dataset.v===`1`;r(n),e.jugadores(n)}),this.q.get(`ranuras`).addEventListener(`click`,t=>{let n=t.target.closest(`.ran`);if(!n?.classList.contains(`hay`))return;let r=+n.dataset.k;this.doble(t,String(r))?e.usar(r):this.abrirGlobo(this.mano[r],`Doble clic o tecla ${r+1} para usarlo`)}),this.q.get(`reserva`).addEventListener(`click`,t=>{let n=t.target.closest(`[data-j]`);n&&(this.doble(t,n.dataset.j+`-`+n.dataset.k)?e.usar(+n.dataset.k,+n.dataset.j):this.abrirGlobo(n.dataset.id,`Doble clic para usarlo`))}),this.q.get(`ranuras`).addEventListener(`pointerover`,e=>{let t=e.target.closest(`.ran.hay`);t&&e.pointerType===`mouse`&&this.abrirGlobo(this.mano[+t.dataset.k],`Doble clic o tecla ${+t.dataset.k+1} para usarlo`)}),this.q.get(`ranuras`).addEventListener(`pointerout`,e=>{e.pointerType===`mouse`&&this.cerrarGlobo()}),_8(`#rotulos`).addEventListener(`click`,e=>{let t=e.target.closest(`.rot.blanco`);t&&this.alBlanco(+t.dataset.i)})}mano=[];doble(e,t){let n=e.timeStamp,r=this.toque.k===t&&n-this.toque.t<(e.pointerType===`touch`?700:500);return this.toque=r?{k:``,t:0}:{k:t,t:n},r&&this.cerrarGlobo(),r}abrirGlobo(e,t){let n=this.q.get(`globo`);if(!e)return;let r=R[e];n.style.setProperty(`--c`,nt(e)),n.innerHTML=`<b>${r.nombre}</b><p>${r.desc}</p><small>${t}</small>`,n.hidden=!1,clearTimeout(this.globo),this.globo=window.setTimeout(()=>this.cerrarGlobo(),4200)}cerrarGlobo(){this.q.get(`globo`).hidden=!0}ver(e){this.n.hidden=!e,e||(this.rotulos([]),this.cerrarGlobo(),this.log=[],this.html(`feed`,``),this.q.get(`feed`).hidden=!0,_8(`#insignias`).replaceChildren())}alternarLimpia(){this.limpia=!this.limpia,this.n.classList.toggle(`limpia`,this.limpia),this.q.get(`ojo`).innerHTML=this.limpia?Ee.ojoNo:Ee.ojo}html(e,t){return this.cache.get(e)!==t&&(this.cache.set(e,t),this.q.get(e).innerHTML=t,!0)}linea(e,t,n,r,i){let a=e=>e?`<b style="--c:${s6[e.color][1]}">${v8(e.nombre)}</b>`:``;this.log.push(`<p><i>[Hoyo ${e}]</i> ${v8(t).replace(`{a}`,a(n)).replace(`{b}`,a(r)).replace(`{p}`,i?`<b class="po" style="--c:${nt(i)}">${R[i].nombre}</b>`:``)}</p>`),this.log.length>5&&this.log.shift(),this.html(`feed`,this.log.join(``)),this.q.get(`feed`).hidden=!1}actualizar(e,t,n){let r=e.turno||t,i=r?Math.max(0,Math.ceil(r.reloj)):0;this.html(`hoyo`,String(e.iH+1)),this.html(`par`,String(e.m.par)),this.html(`golpes`,r?String(r.golpes):`–`),this.html(`reloj`,r?`<span class="${i<=10&&r.fase!==`listo`?`apuro`:``}">${i/60|0}:${String(i%60).padStart(2,`0`)}</span>`:`–`),this.html(`cam`,String(n));let a=e.iC*6;this.html(`mini`,`<div class="r cab"><span></span>${[1,2,3,4,5,6].map(t=>`<em class="${t===e.iH+1?`act`:``}">${t}</em>`).join(``)}<strong>Σ</strong></div>`+[...e.jug].sort((e,t)=>gx(e)-gx(t)||e.i-t.i).map(t=>`<div class="r${t===r?` yo`:``}"><span>${y8(t.color,t.i)}<u>${v8(t.nombre)}</u></span>${[0,1,2,3,4,5].map(n=>{let r=t.tarjeta[a+n]??(n===e.iH&&t.golpes?t.golpes:void 0);return`<em class="${n===e.iH?`act`:``}">${r??`·`}</em>`}).join(``)}<strong>${gx(t)}</strong></div>`).join(``));let o=r&&r.tipo===`humano`?mx.filter(e=>(r.fase===`rueda`&&!r.empujado?r.tiro:r.prox)[e]):[],s=(e,t=``)=>`<span style="--c:${nt(e)}">${R[e].icono}${R[e].nombre}${t}</span>`;this.html(`males`,o.map(e=>s(e)).join(``)+(r&&r.repele>0?s(`unlova`,` ${Math.ceil(r.repele)} s`):``)+(r&&r.gas>0?s(`gas`,` ${Math.ceil(r.gas)} s`):``)+(e.en.moco?s(`walls`):``)+(e.en.hielo?s(`ice`):``)+e.en.rafagas.map(t=>s(`wind`,` ${Math.max(0,Math.ceil(t.fin-e.en.t))} s`)).join(``));let c=e.cfg.turnos?e.jug.filter(t=>t.tipo===`humano`&&e.esperando(t)).map(t=>({j:t,l:t.poderes.map((e,t)=>({id:e,k:t})).filter(n=>!e.motivoNo(t,n.id))})).filter(e=>e.l.length):[];this.q.get(`reserva`).hidden=!c.length,this.html(`reserva`,c.map(({j:e,l:t})=>`<div>${y8(e.color,e.i)}${t.map(({id:t,k:n})=>`<button data-j="${e.i}" data-k="${n}" data-id="${t}" style="--c:${nt(t)}" aria-label="${v8(e.nombre)}: ${R[t].nombre}. Doble clic para usarlo">${R[t].icono}</button>`).join(``)}</div>`).join(``));let l=r&&r.tipo===`humano`?r:null,u=this.q.get(`ranuras`);if(u.hidden=!l,this.mano=l?.poderes??[],l){let t=l.poderes.join()+`|`+l.poderes.map(t=>+!e.motivoNo(l,t)).join(``);this.cache.get(`ran`)!==t&&(this.cache.set(`ran`,t),u.querySelectorAll(`.ran`).forEach((t,n)=>{let r=l.poderes[n];t.classList.toggle(`hay`,!!r),t.setAttribute(`aria-label`,r?`${R[r].nombre}. Doble clic para usarlo`:`Casillero ${n+1} vacío`),t.classList.toggle(`no`,!!r&&!!e.motivoNo(l,r));let i=t.querySelector(`span`);t.dataset.id!==(r??``)&&(t.dataset.id=r??``,i.innerHTML=r?R[r].icono:``,t.style.setProperty(`--c`,r?nt(r):``),r&&(t.classList.remove(`entra`),t.offsetWidth,t.classList.add(`entra`)))}))}}pista(e,t=[]){let n=this.q.get(`pista`),r={seguir:`Ver otro`,cancelar:`Cancelar<kbd>Esc</kbd>`,apurar:`Adelantar`};n.hidden=!e,this.html(`pista`,e?`<span>${e}</span>${t.map(e=>`<button>${r[e]}</button>`).join(``)}`:``)&&n.querySelectorAll(`button`).forEach((e,n)=>e.onclick=()=>this.ac[t[n]]())}rotulos(e){let t=new Set;for(let n of e){t.add(n.i);let e=this.rot.get(n.i);e||(e=J(`<div class="rot" data-i="${n.i}"><span class="fxs"></span>${y8(n.j.color,n.j.i)}<b>${v8(n.j.nombre)}</b></div>`),this.rot.set(n.i,e),_8(`#rotulos`).append(e));let r=n.fx.join();e.dataset.fx!==r&&(e.dataset.fx=r,e.firstElementChild.innerHTML=n.fx.map(e=>`<i style="--c:${nt(e)}">${e===`super`?`XL`:e===`fun`?`XS`:R[e].icono}</i>`).join(``)),e.classList.toggle(`blanco`,n.blanco),e.style.transform=`translate(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px) translate(-50%,-100%)`}for(let[e,n]of this.rot)t.has(e)||(n.remove(),this.rot.delete(e))}},gx=e=>e.tarjeta.reduce((e,t)=>e+t,0);function _x(){return J(`<div class="como"><div class="tres"><div>${Ee.tirar}<b>Tirar</b><p>Con el botón izquierdo o un dedo, arrastrá hacia atrás desde cualquier parte de la pantalla y soltá. Cada punta blanca es un poco más de fuerza: con una la pelota apenas se mueve y con 10 sale al máximo. Si soltás antes de la primera, no tirás. Clic derecho o Esc cancelan.</p></div><div>${Ee.camara}<b>Cámara</b><p>Arrastrá con el botón derecho, o con dos dedos. La tecla C alterna entre seguir la pelota y ver todo el hoyo.</p></div><div>${Ee.zoom}<b>Zoom</b><p>Con la rueda del mouse, o pellizcando la pantalla. F vuelve a centrar la cámara detrás de la pelota.</p></div></div>
  <ul class="pasos"><li>La mira se mueve de lado a lado: el tirador dorado marca el centro y las puntas blancas van y vienen. La pelota sale para donde estén las puntas cuando soltás.</li><li>Gana quien suma menos golpes en los 6 hoyos. No hay límite de tiros. Si caés al vacío, sumás 1 y volvés a donde estabas.</li><li>Si se te acaba el reloj sin embocar, anotás los golpes que llevabas más 2, con un mínimo de 3 sobre el par.</li><li>En las rampas la pelota siempre se va para abajo, y los saltadores la levantan hacia donde venía rodando.</li><li>Los cubos <b>?</b> dan un poder al azar. Podés llevar 3; con las manos llenas, el nuevo se pierde.</li></ul>
  <h3>Teclado</h3><p class="teclas"><kbd>←</kbd><kbd>→</kbd> apuntar <kbd>Espacio</kbd> mantené para cargar, soltá para tirar <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> usar un poder <kbd>Q</kbd><kbd>E</kbd> girar la cámara <kbd>C</kbd> cambiarla <kbd>F</kbd> centrarla <kbd>H</kbd> ocultar interfaz <kbd>T</kbd> tabla <kbd>Esc</kbd> cancelar o abrir ajustes</p></div>`)}function vx(){return J(`<div class="como"><p>Se usan con la pelota quieta: <b>doble clic</b> sobre el casillero, o las teclas <b>1</b>, <b>2</b> y <b>3</b>. Después de embocar también podés activar los grupales, el dirigido y los de entorno, mientras el resto sigue jugando. Si el poder pide un lugar o un rival, lo elegís en la cancha; con <b>Esc</b> o clic derecho cancelás sin gastarlo.</p>${Object.keys(et).map(e=>`<h3 style="--c:${et[e].color}"><i></i>${et[e].nombre}<small>${et[e].desc}</small></h3><div class="manual">${tt.filter(t=>R[t].clase===e).map(e=>`<div style="--c:${nt(e)}"><i>${R[e].icono}</i><p><b>${R[e].nombre}.</b> ${R[e].desc}</p></div>`).join(``)}</div>`).join(``)}</div>`)}var yx=`modulepreload`,bx={},xx={},Sx=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},Cx=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e){return`/golfazo/`+e}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return Sx(bx,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?xx[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:yx,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete xx[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(xx[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},wx=`golfazo-`,Tx=`ABCDEFGHJKMNPQRSTUVWXYZ23456789`,Ex=e=>String(e??``).replace(/\s+/g,` `).trim().slice(0,12)||`Jugador`,e5=class e{anfitrion;gente=[];codigo=``;yo=``;con=new Map;peer;cerrada=!1;alMensaje=()=>{};alCambio=()=>{};alSalir=()=>{};alCerrar=()=>{};visto=new Map;latido=0;fueras=new Map;constructor(e){this.anfitrion=e,this.latido=window.setInterval(()=>{this.enviar({k:`late`});let e=performance.now();for(let t of[...this.con.keys()])e-(this.visto.get(t)??e)>12e3&&this.fueras.get(t)?.()},2e3),addEventListener(`pagehide`,this.despedida)}despedida=()=>{this.enviar({k:`chau`}),this.salir()};static async abrir(e){let{Peer:t}=await Cx(async()=>{let{Peer:e}=await import(`./j-bundler-CXrpJKHY.js`);return{Peer:e}},[]),n=new URLSearchParams(location.search).get(`broker`),[r,i]=(n||``).split(`:`),a=n?{host:r,port:+i,path:`/`,secure:!1}:{},o=e?new t(e,a):new t(a);return new Promise((e,t)=>{let n=setTimeout(()=>{o.destroy(),t(Error(`No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.`))},12e3);o.once(`open`,()=>{clearTimeout(n),e(o)}),o.once(`error`,e=>{clearTimeout(n),o.destroy(),t(e)})})}static async crear(t,n){for(let r=0;;r++){let i=Array.from({length:5},()=>Tx[Math.random()*31|0]).join(``);try{let r=new e(!0);return r.peer=await e.abrir(wx+i),r.codigo=i,r.yo=r.peer.id,r.gente=[{id:r.yo,nombre:Ex(t),color:n,espera:!1}],r.peer.on(`connection`,e=>r.entra(e)),r.peer.on(`disconnected`,()=>{r.cerrada||r.peer.reconnect()}),r}catch(e){if(e.type!==`unavailable-id`||r>3)throw e}}}static async unirse(t,n,r){let i=new e(!1);i.peer=await e.abrir(),i.codigo=t.toUpperCase().replace(/[^A-Z0-9]/g,``),i.yo=i.peer.id;let a=i.peer.connect(wx+i.codigo,{reliable:!0,metadata:{nombre:Ex(n),color:r}});await new Promise((e,t)=>{let n=setTimeout(()=>t(Error(`La sala no respondió.`)),14e3);a.once(`open`,()=>{clearTimeout(n),e()}),i.peer.once(`error`,e=>{clearTimeout(n),t(e.type===`peer-unavailable`?Error(`No existe una sala con ese código.`):e)})}).catch(e=>{throw i.salir(),e});let o=()=>{i.cerrada||(i.salir(),i.alCerrar(`Se cerró la sala.`))};return i.con.set(a.peer,a),i.visto.set(a.peer,performance.now()),i.fueras.set(a.peer,o),a.on(`data`,e=>i.llega(e,a.peer)),a.on(`close`,o),i}entra(e){let t=()=>{this.con.delete(e.peer)&&(this.fueras.delete(e.peer),this.visto.delete(e.peer),this.gente=this.gente.filter(t=>t.id!==e.peer),e.close(),this.alSalir(e.peer),this.alCambio())};e.on(`open`,()=>{if(this.con.size>=24){e.close();return}this.con.set(e.peer,e),this.visto.set(e.peer,performance.now()),this.fueras.set(e.peer,t);let n=e.metadata||{},r=new Set(this.gente.map(e=>e.color)),i=Number(n.color)|0;(i<0||i>7||r.has(i))&&(i=[0,1,2,3,4,5,6,7].find(e=>!r.has(e))??0);let a=Ex(n.nombre);this.gente.some(e=>e.nombre===a)&&(a=a.slice(0,10)+` `+(this.gente.length+1)),this.gente.push({id:e.peer,nombre:a,color:i,espera:this.gente.length>=8}),this.alCambio()}),e.on(`data`,t=>this.llega(t,e.peer)),e.on(`close`,t),e.on(`error`,t)}llega(e,t){e&&typeof e==`object`&&typeof e.k==`string`&&(this.visto.set(t,performance.now()),e.k===`chau`?this.fueras.get(t)?.():e.k!==`late`&&this.alMensaje(e,t))}enviar(e,t=``){for(let[n,r]of this.con)n!==t&&r.open&&r.send(e)}a(e,t){let n=this.con.get(e);n?.open&&n.send(t)}salir(){this.cerrada=!0,clearInterval(this.latido),removeEventListener(`pagehide`,this.despedida);for(let e of this.con.values())e.close();this.con.clear(),this.peer?.destroy()}},t5={piano:[`Afinación perfecta`,`El nombre se toca como un piano: letra por letra, de izquierda a derecha.`],golazo:[`¡Golazo!`,`Hay una letra que, si la molestás mucho, se va.`],hoyo19:[`Hoyo 19`,`Los golfistas siempre terminan en el mismo hoyo. Tocá la bandera hasta llegar.`],siesta:[`La siesta`,`Las letras también se cansan si nadie las toca por un rato.`],globos:[`Diez pinchazos`,`Los globos no están solo para decorar.`],ovni:[`Encuentro cercano`,`No estamos solos. Y les gustan las banderas.`],piloto:[`Rulo de práctica`,`El piloto de la avioneta acepta pedidos.`],serpentina:[`Cosquillas`,`La Serpentina tiene cosquillas. Insistile.`],carpinchos:[`Lluvia de carpinchos`,`El público también quiere jugar. Hay que animarlo bastante.`],luna:[`Luna de hoyuelos`,`A veces sale una luna muy golpeable.`],ochobits:[`Ocho bits`,`Arriba, arriba, abajo, abajo… ¿te suena? Con el dedo también vale.`],trasnoche:[`Trasnoche`,`Vení a visitar el menú cuando todos duermen.`]},n5=Object.keys(t5),r5=[`Minigolf entre torres gigantes, con 23 poderes para arruinarles el tiro a tus amigos.`,`36 hoyos. 23 poderes. Cero piedad.`,`Si la pelota se cayó, fue el viento. Siempre es el viento.`,`El que emboca en uno grita el nombre del juego. Son las reglas.`,`Ningún carpincho fue molestado durante este hoyo.`,`Técnicamente, un agujero negro también es un hoyo.`,`Apuntá con calma. Los demás ya te tiraron un tornado.`,`"Par 3", dijeron. "Va a ser fácil", dijeron.`,`En este menú hay secretos. Nosotros no dijimos nada.`,`La gravedad funciona perfecto. Lo comprobamos muchas veces.`,`Hoy la pelota está de tu lado. El bumper, no.`,`Si te roban un poder, sonreí: ya les va a tocar.`,`Golpe suave, corazón fuerte.`],i5=[`globos`,`pelotas`,`ovni`,`avioneta`,`ballena`,`fuegos`,`luna`,`fugaces`,`nieve`,`lluvia`,`ola`,`serpentina`,`confeti`,`noche`,`tarde`,`tornado`,`viento`,`gigantes`,`chiquitas`,`moco`,`gas`],a5=new Set([`nieve`,`lluvia`,`noche`,`tarde`,`luna`,`fuegos`,`fugaces`]),o5=new Set([`fuegos`,`fugaces`,`luna`]),s5=new Set([`tornado`,`viento`,`gigantes`,`chiquitas`,`moco`,`gas`]),c5=`uuddlrlr`,l5=e=>e[Math.random()*e.length|0],u5=(e,t)=>e+Math.random()*(t-e),d5=class{m;toma={tipo:`orbita`,vel:.06,pitch:.6,dist:1.32,t:20,j:0};f={x:0,y:0,z:0};inercia=0;prox=3;clima=0;quieta=0;primero=!0;poder=!1;frase=0;tFrase=9;orden=[];teclas=``;letras=``;golpes=[];efes=[];bandera=1;globos=0;cosquillas=[];aplausos=0;retro=0;calmo=matchMedia(`(prefers-reduced-motion: reduce)`).matches;constructor(e){this.m=e,e.pref.secretos=e.pref.secretos.filter(e=>e in t5),e.pref.bolsa=e.pref.bolsa.filter(e=>i5.includes(e)),e.esc.fen.alTocar=e=>{s8(e===`globo`?`rebote`:e===`luna`?`trampolin`:`poder`),e===`globo`?++this.globos===10&&this.hallar(`globos`):e===`ovni`?this.hallar(`ovni`):e===`avioneta`?this.hallar(`piloto`):e===`luna`&&this.hallar(`luna`)};let t=document.title;document.addEventListener(`visibilitychange`,()=>{document.title=document.hidden?`¡Volvé, te toca! · Golfazo`:t})}nueva(){let e=new Date().getHours(),t=Math.random(),n=this.m.esc;if(this.f=this.m.centro(),this.encuadre(!0),n.cam.yaw=Math.random()*6.283,this.prox=this.calmo?1e9:u5(1.6,3.2),this.primero=!0,this.clima=0,this.calmo)return;let r=e>=20||e<6?.4:.16;t<r?this.oscurecer(!0,u5(24,40)):t<r+.16&&(n.clima(`tarde`,!0),this.clima=u5(24,40))}acercar(e){this.toma={...this.toma,tipo:`sigue`,vel:this.toma.vel<0?-.1:.1,pitch:.56,dist:.5,t:9,j:e}}oscurecer(e,t){this.m.esc.clima(`noche`,e),this.clima=t,this.m.esc.fen.lanzar(Math.random()<.6?`luciernagas`:`fugaces`)}deNoche(e){let t=this.m.esc;t.siempreNoche||((t.climaActual===`dia`||t.climaActual===`tarde`)&&t.clima(`noche`),this.clima=Math.max(this.clima,e))}mudar(e){this.f.x+=e.x,this.f.y+=e.y,this.f.z+=e.z}base(){return this.m.esc.campo.radio*(innerWidth<innerHeight?1.45:1)}encuadre(e=!1){let t=this.calmo?`orbita`:l5([`orbita`,`orbita`,`baja`,`alta`,`lejos`,`sigue`]),n=Math.random()<.5?-1:1,r=this.calmo?.35:1,i={orbita:[.06,.6,1.32],baja:[.05,.33,1.12],alta:[.09,1.02,1.45],lejos:[.035,.48,1.75],sigue:[.1,.52,.52]}[t];this.toma={tipo:t,vel:i[0]*n*r,pitch:i[1],dist:i[2],t:t===`sigue`?u5(8,12):u5(13,20),j:Math.random()*this.m.partida().jug.length|0};let a=this.m.esc.cam;e&&(a.pitch=i[1],a.dist=this.base()*i[2]*1.5)}camara(e,t){let n=this.m.esc.cam,r=this.toma;(r.t-=e)<=0&&this.encuadre();let i=Math.min(1,e*.9);n.yaw+=e*(r.vel+this.inercia),this.inercia*=Math.exp(-e*1.6),n.pitch+=(r.pitch-n.pitch)*i,n.dist+=(this.base()*r.dist-n.dist)*i;let a=r.tipo===`sigue`?t(r.j):null,o=a??this.m.centro(),s=Math.min(1,e*1.7);return r.tipo===`sigue`&&!a&&(r.j=Math.random()*this.m.partida().jug.length|0),this.f.x+=(o.x-this.f.x)*s,this.f.y+=(o.y-this.f.y)*s,this.f.z+=(o.z-this.f.z)*s,this.f}arrastrar(e,t,n){let r=this.m.esc.cam;r.yaw-=e*.005,r.pitch=Math.max(.15,Math.min(1.3,r.pitch+t*.004)),this.toma.pitch=r.pitch,this.inercia=Math.max(-2.5,Math.min(2.5,-e*.005/Math.max(.008,n)*.5)),this.despertar()}puede(e){let t=this.m.esc;return a5.has(e)?!t.fen.l.some(e=>a5.has(e.id))&&(this.clima<=0||o5.has(e)&&t.climaActual===`noche`):!t.fen.activo(e)}siguiente(e){let t=this.m.pref;for(let n=0;n<2;n++){for(let n=t.bolsa.length-1;n>=0;n--){let r=t.bolsa[n];if(this.puede(r)&&(!e||!s5.has(r)&&r!==`ola`))return t.bolsa.splice(n,1),this.m.guardar(),r}if(t.bolsa.length>8)return null;let n=new Date,r=(n.getMonth()+1)*100+n.getDate(),i=[...i5];(r>=1224||r<=101)&&i.push(`fuegos`),t.bolsa=[...i.sort(()=>Math.random()-.5),...t.bolsa]}return null}suceder(e){let{esc:t}=this.m,n=this.m.partida(),r=l5(n.jug),i=n.jug.find(e=>e.fase!==`listo`)??r,a=i.bola.p;switch(s5.has(e)&&this.acercar(i.i),e){case`noche`:this.oscurecer(!1,u5(20,32));break;case`fuegos`:case`fugaces`:this.deNoche(13),t.fen.lanzar(e);break;case`tarde`:t.clima(`tarde`),this.clima=u5(18,28);break;case`tornado`:for(let e=0;e<2;e++)n.aplicar(r,`tornado`,{p:{x:a.x+u5(-5,5),y:a.y,z:a.z+u5(-5,5)}});break;case`viento`:n.aplicar(r,`wind`,{dir:Math.random()*6.283});break;case`gigantes`:for(let e of n.jug)e.prox.super=!0;n.aplicar(r,`super`);break;case`chiquitas`:n.aplicar(r,`fun`);break;case`moco`:n.aplicar(r,`walls`);break;case`gas`:n.aplicar(r,`gas`);break;case`nieve`:n.aplicar(r,`ice`),t.fen.lanzar(e);break;case`luna`:t.climaActual===`dia`&&Math.random()<.6&&(t.clima(`noche`),this.clima=20),t.fen.lanzar(e);break;default:t.fen.lanzar(e)}}paso(e){let{esc:t}=this.m,n=t.logo;if(this.clima>0&&(this.clima-=e)<=0&&t.clima(`dia`),this.retro>0&&(this.retro-=e)<=0&&t.retro(!1),(this.prox-=e)<=0){let e=t.fen.l.length<2?this.siguiente(this.primero||this.poder):null;this.prox=e?u5(5,9):2,e&&(this.primero=!1,this.poder=s5.has(e),this.suceder(e))}this.m.portada()&&n&&(n.quieto=this.calmo,n.oro=this.m.pref.secretos.length===n5.length,(this.quieta+=e)>40&&!n.dormido&&!n.golazo&&(n.dormido=!0),(this.tFrase-=e)<=0&&this.otraFrase())}otraFrase(){this.tFrase=9;let e=document.querySelector(`.frase span`);e&&(e.classList.add(`sale`),setTimeout(()=>{this.frase=(this.frase+1)%this.orden.length,e.textContent=r5[this.orden[this.frase]],e.classList.remove(`sale`)},260))}abrir(e){let t=this.m.pref;t.visitas++,this.m.guardar(),this.orden=r5.map((e,t)=>t).sort(()=>Math.random()-.5),t.visitas<=2&&(this.orden=[0,...this.orden.filter(e=>e)]),this.frase=0,this.tFrase=9,this.quieta=0,this.bandera=1,this.m.esc.logo?.numero(`1`),e.querySelector(`.frase span`).textContent=r5[this.orden[0]];let n=e.querySelector(`.logo`),r=()=>[innerWidth,innerHeight];n.addEventListener(`pointerdown`,e=>{t8();let t=this.m.esc.logo?.cual(e.clientX,e.clientY,...r())??-1;this.despertar(),t>=0&&this.letra(t)}),e.addEventListener(`pointermove`,e=>{let t=this.m.esc.logo?.apuntar(e.clientX,e.clientY,...r())??-1;n.style.cursor=t<0?`default`:`pointer`}),this.chapa(),new Date().getHours()<5&&setTimeout(()=>{this.m.portada()&&this.hallar(`trasnoche`)},6e3)}mirar(e,t){this.m.esc.logo?.apuntar(e,t,innerWidth,innerHeight)}chapa(){let e=document.querySelector(`.portada [data-v=secretos]`),t=this.m.pref.secretos.length;e&&(e.hidden=!t,e.textContent=`Secretos ${t}/${n5.length}`)}despertar(){this.quieta=0;let e=this.m.esc.logo;e?.dormido&&(e.dormido=!1,e.ola(1.2),this.hallar(`siesta`))}letra(e,t=!1){let n=this.m.esc.logo,r=performance.now();e===7?(this.bandera=this.bandera>=19?1:this.bandera+1,n.numero(String(this.bandera)),c8(this.bandera%7),this.bandera===19&&(this.deNoche(12),this.m.esc.fen.lanzar(`fuegos`),n.confeti(120),this.hallar(`hoyo19`))):(n.golpear(e,1.3),c8(e),e===6&&!t&&n.jugar(),this.golpes=[...this.golpes,e].slice(-7),this.golpes.join(``)===`0123456`&&(this.golpes=[],this.festejar(),this.hallar(`piano`)),e===3&&!t&&(this.efes=[...this.efes,r].filter(e=>r-e<4500),this.efes.length>=4&&(this.efes=[],this.golazo())))}festejar(){let e=this.m.esc;e.logo?.fiesta(),this.deNoche(12),e.fen.lanzar(`fuegos`),e.pub.ola(),s8(`uno`)}golazo(){let e=this.m.esc;e.logo?.sinF(()=>{s8(`uno`),e.pub.ola(),e.fen.lanzar(`confeti`),this.hallar(`golazo`)})&&s8(`caida`)}tocar(e,t,n){this.despertar();let r=this.m.esc,i=r.campo.raiz.position,a=performance.now(),o=(a,o)=>{let s=r.aPantalla({x:a.x+i.x,y:a.y+i.y,z:a.z+i.z}),c=r.aPantalla({x:a.x+i.x,y:a.y+i.y+o,z:a.z+i.z});return s.z<1&&Math.hypot(s.x-e,s.y-t)<Math.max(n,Math.abs(c.y-s.y))};if(r.fen.tocar(e,t,n))return;if(r.serp.puntos.some(e=>o(e,1.8))){s8(`empuje`),r.serp.apurar(3),this.cosquillas=[...this.cosquillas,a].filter(e=>a-e<12e3),this.cosquillas.length>=3&&(this.cosquillas=[],r.fen.lanzar(`serpentina`),this.hallar(`serpentina`));return}let s=r.pub.lugares.find(e=>o(e,2.6));if(s){s8(`turno`,.7),r.pub.reaccionar(`festejo`,2.4,1,s),++this.aplausos>=6&&(this.aplausos=0,r.fen.lanzar(`carpinchos`),this.hallar(`carpinchos`));return}let c=r.alPiso(e,t,0),l=r.altura(c.x,c.z);l===l&&(r.part.emitir(16,{p:{x:c.x,y:l+.1,z:c.z},col:[`#ffffff`,`#ffd21f`,`#3fe0f5`],vel:2.2,sube:4,vida:.7,tam:.14,luz:1.5}),r.estela.salpicar({x:c.x,y:l,z:c.z},1.3,r.pintable,`#ffffff`,.6),s8(`pique`,.8))}tecla(e){this.despertar();let t={ArrowUp:`u`,ArrowDown:`d`,ArrowLeft:`l`,ArrowRight:`r`}[e];if(t){this.codigo(t);return}if(e.length!==1||!this.m.esc.logo?.visible)return;let n=e.toLowerCase();if(this.letras=(this.letras+n).slice(-7),this.letras.endsWith(`golazo`)){this.letras=``,this.golazo();return}let r=n===`o`?this.letras.at(-2)===`g`?1:6:`g_lfaz`.indexOf(n);r>=0&&n!==`_`&&this.letra(r,!0)}codigo(e){this.teclas=(this.teclas+e).slice(-8),this.teclas===c5&&(this.teclas=``,this.retro=30,this.m.esc.retro(!0),this.m.esc.logo?.fiesta(),s8(`fin`),this.hallar(`ochobits`))}hallar(e){let t=this.m.pref;if(t.secretos.includes(e))return;t.secretos.push(e),this.m.guardar();let n=t.secretos.length;s8(`bloque`),nx(t5[e][0],n===n5.length?`¡Los encontraste todos! El nombre ahora es de oro`:`Secreto ${n} de ${n5.length}`,`#ffc83d`),this.chapa(),n===n5.length&&this.festejar()}lista(){let e=this.m.pref,{n:t,cuerpo:n}=ex(`Secretos`,620,T8);n.append(J(`<p class="lema">Encontraste ${e.secretos.length} de ${n5.length}. ${e.secretos.length===n5.length?`El nombre de la portada es de oro.`:`Para los que faltan, va una pista.`}</p>`),J(`<ol class="secretos">${n5.map(t=>{let n=e.secretos.includes(t);return`<li class="${n?`si`:``}"><b>${n?t5[t][0]:`???`}</b><span>${t5[t][1]}</span></li>`}).join(``)}</ol>`)),w8(t)}get abierta(){return!!_8(`#pantalla`).querySelector(`.portada`)&&!E8()}},f5=new URLSearchParams(location.search),p5={nombre:``,color:0,vInt:.8,vMun:.8,vMus:.4,calidad:`auto`,visto:!1,secretos:[],bolsa:[],visitas:0};try{let e=JSON.parse(localStorage.getItem(`golfazo`)||localStorage.getItem(`golpe-maestro-3d`)||`{}`);for(let t of Object.keys(p5))typeof e[t]==typeof p5[t]&&Array.isArray(e[t])===Array.isArray(p5[t])&&(p5[t]=e[t])}catch{}var m5=()=>{try{localStorage.setItem(`golfazo`,JSON.stringify(p5))}catch{}},h5=_8(`#lienzo`),Y;try{Y=new vb(h5)}catch(e){let{n:t,cuerpo:n}=ex(`No se pudo iniciar el 3D`,520);throw n.append(J(`<p>Este navegador no tiene WebGL disponible. Probá con una versión actual de Chrome, Firefox, Edge o Safari, con la aceleración por hardware activada.</p>`)),x8(t,!0),e}Y.ponerCalidad(f5.get(`calidad`)||p5.calidad),n8(p5);var g5=null,_5=0,v5=new Map;try{g5=new Worker(new URL(`/golfazo/assets/bot.worker-CIf-6iab.js`,``+import.meta.url),{type:`module`}),g5.onmessage=e=>{v5.get(e.data.n)?.(e.data.plan),v5.delete(e.data.n)},g5.onerror=()=>{g5=null}}catch{g5=null}var y5=e=>new Promise(t=>{if(g5){let n=++_5;v5.set(n,t),g5.postMessage({...e,n})}else setTimeout(()=>t(Ce(S5({i:e.cancha,espejo:e.espejo})[e.hoyo],e.bola,e.mods,e.entorno,e.error)))}),b5=``,x5=[],S5=e=>{let t=`${e.i}/${e.espejo}`;return t!==b5&&(x5=f[e.i].hoyos.map(t=>w(e.espejo?C(t):t)),b5=t),x5},X,Z=!0,C5=0,w5=!1,T5=null,E5=null,e7=0,t7=0,Q=null,n7=0,r7=null,i7=0,a7=null,o7=!0,s7=!1,c7=new Map,l7=new Map,u7=new Map,d7=null,f7=null,$=null,p7=e=>s6[e.color][1],m7=()=>Z?null:X.cfg.turnos?X.turno?.tipo===`humano`?X.turno:null:X.jug.find(e=>e.tipo===`humano`)??null,h7=()=>!Z&&!X.jug.some(e=>e.tipo===`humano`),g7=(e,t)=>{r7=t,i7=e},_7=new hx({camara:()=>Y.cam.cambiar(),centrar:v7,ojo:()=>_7.alternarLimpia(),tabla:y9,ajustes:()=>b9(),usar:r9,cancelar:()=>i9(),apurar:()=>{s7=!0},jugadores:e=>{o7=e},seguir:()=>{let e=X.jug.filter(e=>e.fase!==`listo`);e.length&&(T5=e[(e.indexOf(T5)+1)%e.length])}},e=>a9(X.jug[e]));function v7(){let e=m7();Y.cam.cambiar(1),e&&Y.cam.encarar(e.bola.p)}var y7=new d5({esc:Y,partida:()=>X,pref:p5,guardar:m5,centro:e9,portada:()=>y7.abierta});function b7(e,t){Z=!!e.demo,r7=null,d7=f7=null,i9(),X=new ut(e,n9,y5),X.anfitrion=!!Q?.anfitrion,Z||(a7=e,x8(null),T8(),_7.ver(!0)),Z||Y.serio(),t?X.desdeFoto(t):X.iniciarHoyo(0,Z?w7:0)}var x7=e=>{let t=[...e];for(let e=t.length-1;e>0;e--){let n=Math.random()*(e+1)|0;[t[e],t[n]]=[t[n],t[e]]}return t};function S7(e,t,n){if(e===`casual`)return[{i:t,espejo:!1}];let r=f.map((e,t)=>t),i=x7(r).slice(0,Math.min(6,n)).map(e=>({i:e,espejo:!1}));return n>6?[...i,...x7(r.filter(e=>e!==i[5].i)).slice(0,n-6).map(e=>({i:e,espejo:!0}))]:i}function C7(){let e=f5.has(`prueba`)&&f5.has(`cancha`)?+f5.get(`cancha`):Math.random()*f.length|0,t=x7(s6.map((e,t)=>t)).slice(0,3+Math.random()*4|0);w7=Math.random()*6|0,b7({demo:!0,modo:`casual`,canchas:[{i:e,espejo:Math.random()<.3}],turnos:!1,jugadores:t.map(e=>({nombre:``,color:e,tipo:`bot`}))});for(let e of X.jug)e.poderes=x7(tt).slice(0,2)}var w7=0,T7={x:0,y:0,z:0},E7=(e,t)=>{if(Z)return 0;if(t&&t===m7())return 1;let n=T7;return Math.max(.12,1-Math.hypot(e.x-n.x,e.z-n.z)/22)*.8};function e9(){let e=Y.campo,t=e.off(e.act);return{x:e.centro.x-t.x,y:-t.y-1,z:e.centro.z-t.z}}var t9=[`bumper`,`puesto`,`trampolin`,`portal`,`impulso`,`tornado`,`pegote`];function n9(e){Q&&!Z&&`j`in e&&X&&(X.propio(e.j)||Q.anfitrion&&e.a===`limite`)&&(e.a!==`fisica`||t9.includes(e.e.tipo))&&Q.enviar({k:`av`,r:X.empacar(e)});let t=X?.m,n=`j`in e&&e.j.tipo===`humano`,r=X?X.iH+1:1,i=`j`in e?c6[e.j.color]:`#ffffff`,a=Y.part,o=e=>{let t=Y.altura(e.x,e.z);return t===t?t:e.y};switch(e.a){case`hoyo`:{let e=X.cfg.canchas[X.iC];b8(e.i);let n=Y.cargar(S5(e),X.iH,f[e.i].id,`${e.i}/${e.espejo}`,e.i+1);Y.cam.correr(Z&&innerWidth>820?.2:0),h8(e.i),c7.clear(),l7.clear(),u7.clear(),T5=E5=null,s7=w5=!1,e7=0,i9(),C5=0,Z?(X.empezar(),n?(Y.cam.mudar(t,n),y7.mudar(n)):(Y.cam.nuevoHoyo(t,e9(),!1),y7.nueva())):(Y.cam.nuevoHoyo(t,t.salida,!0,n),nx(X.datos.nombre,`Hoyo ${r} de 6 · Par ${t.par}`));break}case`juego`:!Z&&!X.cfg.turnos&&s8(`turno`,.7);break;case`turno`:w5=!1,Y.cam.modo=1,Y.cam.encarar(e.j.bola.p),E5=null,Z||(nx(`Turno de ${e.j.nombre}`,``,p7(e.j)),s8(`turno`));break;case`golpe`:{let t=e.j.bola,r={...t.p,y:t.p.y-t.r*.7};s8(`golpe`,e.fuerza*E7(t.p,e.j)+(n?.1:0)),a.emitir(6+e.fuerza*12|0,{p:r,col:[`#ffffff`,i],vel:1.4+e.fuerza*1.6,sube:1.8,vida:.45,tam:.09,luz:1.4}),Y.estela.salpicar(r,.5+e.fuerza*.5,Y.pintable,i,.8),e.j.tiro.chip&&s8(`trampolin`,.5*E7(t.p,e.j)),n&&(p5.visto=!0,m5(),w5=!1);break}case`fisica`:{let r=e.e;if(r.tipo===`portal`){let n=t.portales[r.de],i=t.portales[r.a];Y.campo.pulsoPortal(r.de),Y.campo.pulsoPortal(r.a);for(let e of[n,i])a.emitir(20,{p:{x:e.x,y:e.y+.5,z:e.z},col:[`#ffffff`,o6[e.color%4]],vel:2.6,sube:3,vida:.55,g:0,tam:.1,luz:2.2});s8(`portal`,E7(i,e.j)),c7.delete(e.j.i),l7.delete(e.j.i),Y.estela.olvidar(e.j.i);break}let s=E7(r.p,e.j);switch(r.tipo){case`rebote`:s8(`rebote`,Math.min(1,r.fuerza/9)*s),r.fuerza>1.5&&(a.emitir(3+Math.min(9,r.fuerza)|0,{p:r.p,col:[`#ffffff`,i],vel:1.4+r.fuerza*.16,sube:1.6,vida:.35,tam:.08,luz:1.8}),Y.estela.salpicar({...r.p,y:o(r.p)},.4+r.fuerza*.04,Y.pintable,i,.7));break;case`bumper`:case`puesto`:r.tipo===`bumper`?Y.campo.golpeBumper(r.i):Y.golpePuesto(r.id),s8(`bumper`,s),n&&Y.cam.golpe(.5),a.emitir(14,{p:r.p,col:[...Y.tema.mec,`#ffffff`,i],vel:4,sube:2.6,vida:.45,tam:.11,luz:2}),Y.estela.salpicar({...r.p,y:o(r.p)},1.1,Y.pintable,i,.6);break;case`trampolin`:Y.campo.golpeTrampolin(r.i),s8(`trampolin`,s),a.emitir(22,{p:r.p,col:[`#ffffff`,...Y.tema.mec],vel:3,sube:5,vida:.6,tam:.12,luz:1.6}),Y.estela.salpicar(r.p,1.4,Y.pintable,`#ffffff`,.6),n&&Y.publico(`emocion`,1.6,.5,r.p);break;case`impulso`:s8(`impulso`,s),a.emitir(18,{p:{...r.p,y:r.p.y+.1},col:[`#ffe04a`,`#ffffff`,i],vel:2.6,sube:2.4,vida:.45,tam:.09,luz:2.6});break;case`tornado`:s8(`tornado`,s),a.emitir(16,{p:r.p,col:[`#ffffff`,`#9fd8ff`],vel:4,sube:5,vida:.7,tam:.12,luz:1.5});break;case`aspa`:s8(`aspa`,Math.min(1,r.fuerza/8)*s),n&&Y.cam.golpe(.35),a.emitir(7,{p:r.p,col:[`#ffffff`,...Y.tema.mec],vel:2.6,sube:2,vida:.35,tam:.09,luz:1.5});break;case`pique`:s8(`pique`,Math.min(1,r.fuerza/9)*s),r.fuerza>2.5&&(a.emitir(9,{p:r.p,col:[`#ffffff`,Y.tema.piso],vel:2.4,sube:1.5,vida:.4,tam:.09}),Y.estela.salpicar(r.p,.8,Y.pintable,i,.6));break;case`pegote`:s8(`pegote`,s),a.emitir(11,{p:r.p,col:r.pared?[`#6fe01a`,`#c6ff5c`]:[`#ffb21a`,`#ffe08a`],vel:1.6,sube:2.2,vida:.55,tam:.13});break;default:s8(`labio`,s),n&&Y.publico(`emocion`,1.2,.5,r.p)}break}case`empuje`:if(e.por===`rampa`)break;s8(e.por===`gas`?`gas`:e.por===`tornado`?`tornado`:e.por===`bumper`?`bumper`:`empuje`,E7(e.j.bola.p,e.j)),a.emitir(12,{p:e.j.bola.p,col:e.por===`gas`?[`#9bdc3a`,`#c9f06a`,`#5f9e22`]:e.por===`tornado`?[`#ffffff`,`#9fd8ff`]:[`#ff5fb0`,`#ffd0ea`],vel:1.8,sube:1.4,vida:.8,g:0,tam:.17}),n&&!Z&&(Y.cam.golpe(.4),tx({gas:`El gas te movió la pelota`,tornado:`¡Te agarró el tornado!`,repele:`Unlovaball te empujó`,bumper:`Un bumper te corrió la pelota`}[e.por]));break;case`rompe`:s8(`rompe`,E7(e.p)),a.emitir(26,{p:{...e.p,y:e.p.y+.4},col:[`#ffffff`,`#ffe23a`,Y.tema.mec[0]],vel:4,sube:4,vida:.7,tam:.15,luz:1.4});break;case`quieta`:n&&!w5&&!X.cfg.turnos&&!e.empujado&&Y.cam.encarar(e.j.bola.p),e.bueno?Y.publico(`emocion`,1.8,1,e.j.bola.p):n&&e.j.golpes>t.par&&Y.publico(`lamento`,1.7,.6,e.j.bola.p);break;case`embocada`:{let a=e.j.golpes,o=t.hoyos[0];if(Y.confeti(o,a===1?150:a<=t.par?70:36),Y.estela.salpicar(o,2.2,Y.pintable,i,.8),Y.publico(`festejo`,a<=t.par?4.5:2.6,1,o),Z)break;s8(a===1?`uno`:`hoyo`,Math.max(.35,E7(o,e.j))),_7.linea(r,`{a} embocó en ${a}`,e.j),n&&(nx(lt(a,t.par),`${X.cfg.turnos?e.j.nombre+` · `:``}${a===1?`Hoyo en uno`:a+` golpes`}, par ${t.par}`,a<=t.par?`#ffc83d`:`#fff`),E5={p:o,t:1.9},Y.cam.golpe(.4));break}case`caida`:s8(`caida`,E7(e.p,e.j)),Y.publico(`lamento`,2,n?1:.4,e.p),n&&!Z&&tx(e.pena?`Caíste al vacío: +1 golpe`:`Te tiraron al vacío: volvés sin sumar golpes`);break;case`vuelve`:a.emitir(20,{p:e.j.bola.p,col:[`#ffffff`,i],vel:1.8,sube:2.8,vida:.55,tam:.1,luz:2}),c7.delete(e.j.i),l7.delete(e.j.i),Y.estela.olvidar(e.j.i);break;case`limite`:if(Z)break;n&&(nx(`Se acabó el tiempo`,X.cfg.turnos?`${e.j.nombre} anota ${e.j.golpes}`:`Anotás ${e.j.golpes}`),s8(`malo`)),_7.linea(r,`{a} se quedó sin tiempo (${e.j.golpes})`,e.j),Y.publico(`lamento`,2);break;case`bloque`:{let r=t.bloques[e.i];if(!r||(a.emitir(24,{p:{x:r.x,y:r.y+.55,z:r.z},col:[`#ffffff`,`#ffe27a`,e.poder?nt(e.poder):`#b9bfd0`],vel:3,sube:3.6,vida:.65,tam:.15,luz:1.4}),Z))break;s8(`bloque`,E7(r,e.j)),n&&tx(e.poder?`Conseguiste ${R[e.poder].nombre}`:`Ya tenés 3 poderes: este se perdió`);break}case`poder`:{let t=R[e.id],s=m7(),c=e.j.bola.p,l=nt(e.id);if(a.emitir(26,{p:{...e.p??c,y:(e.p?o(e.p):c.y)+.2},col:[l,`#ffffff`],vel:2.8,sube:3.6,vida:.7,tam:.12,g:5,luz:2}),Y.estela.salpicar({...c,y:o(c)},1.4,Y.pintable,l,.7),(e.id===`teleport`||e.id===`rewind`)&&(e.de&&a.emitir(22,{p:e.de,col:[`#ffffff`,i],vel:2,sube:3,vida:.6,tam:.1,g:0,luz:2}),c7.delete(e.j.i),l7.delete(e.j.i),Y.estela.olvidar(e.j.i),n&&(Y.cam.encarar(c),w5=!1)),Z)break;let u={ice:`hielo`,walls:`pegote`,tornado:`tornado`,wind:`viento`,gas:`gas`,teleport:`portal`,steal:`quita`}[e.id];s8(`poder`,n?1:.6),u&&s8(u,.9);let d=!n&&!!s&&s.fase!==`listo`&&(t.clase===`grupal`||e.otro===s);d&&(s8(`malo`,.8),Y.cam.golpe(.5)),rx(e.id,e.j,d),e.id===`steal`?_7.linea(r,`{a} le sacó un poder a {b} con {p}`,e.j,e.otro,e.id):_7.linea(r,`{a} activó {p}`,e.j,void 0,e.id),e.id===`steal`&&e.robado&&(n||e.otro===s)&&tx(n?`Le sacaste ${R[e.robado].nombre} a ${e.otro?.nombre}`:`${e.j.nombre} te sacó ${R[e.robado].nombre}`);break}case`finHoyo`:d7=f7=null,i9(),Z?g7(2.5,()=>{X.ultimoHoyo?C7():X.siguienteHoyo()}):X.ultimoHoyo&&X.ultimaCancha?g7(2.6,C9):g7(1.9,x9)}}function r9(e,t){let n=t===void 0?m7():X.jug[t];if(!n||n.tipo!==`humano`)return;let r=n.poderes[e];if(!r)return;if($){let e=$.id===r&&$.j===n;if(i9(),e)return}let i=X.motivoNo(n,r);if(i){tx(i);return}if(d7=f7=null,!R[r].pide){X.usar(n,e);return}let a=Y.cam,o=X.m.caja;if($={id:r,j:n,p:r===`wind`?{x:(o.x0+o.x1)/2,y:o.y1,z:(o.z0+o.z1)/2}:null,mal:``,dir:a.yaw,xy:null,cam:{modo:a.modo,pitch:a.pitch,dist:a.dist}},_7.cerrarGlobo(),r===`teleport`?(a.modo=1,a.pitch=Math.max(a.pitch,.95),a.dist=Math.max(a.dist,15)):a.cambiar(2),r===`steal`){let{n:e,cuerpo:t}=ex(`¿A quién?`,270);e.classList.add(`rob`),t.classList.add(`elige`);for(let e of X.jug)if(e!==n&&e.poderes.length){let n=J(`<button class="b s">${y8(e.color,e.i)}${v8(e.nombre)}<span class="nota">${e.poderes.length}</span></button>`);n.onclick=()=>a9(e),t.append(n)}$.panel=e,e.style.cssText+=`;position:fixed;z-index:14;left:calc(16px + var(--sl));top:calc(84px + var(--st))`,document.body.append(e)}}function i9(){if(!$)return;let{cam:e,panel:t}=$;$=null,t?.remove(),Y.previa(null),Y.cam.modo=e.modo,Y.cam.pitch=e.pitch,Y.cam.dist=e.dist}function a9(e){$&&$.id===`steal`&&e&&(e.poderes.length?o9({otro:e}):tx(`${e.nombre} ya no tiene poderes`))}function o9(e){if(!$)return;let{id:t,j:n}=$;i9(),X.usar(n,n.poderes.indexOf(t),e)||tx(`Ya no se puede usar`)}function s9(){if(!$||$.id===`steal`)return;let{id:e,j:t}=$,n=t.bola.p;if($.xy){let[r,i]=$.xy,a=Y.alPiso(r,i,n.y-t.bola.r);if($.xy=null,e!==`wind`){let n=X.lugar(t,e,a);$.p=n.p,$.mal=n.mal}else Math.hypot(a.x-$.p.x,a.z-$.p.z)>.4&&($.dir=Math.atan2(-(a.z-$.p.z),a.x-$.p.x))}Y.previa(e,$.p,{ok:!$.mal,dir:$.dir,r:t.bola.r,...e===`teleport`?{centro:{x:n.x,y:n.y-t.bola.r,z:n.z},rango:8}:e===`wind`?{rango:Math.max(6,Math.min(16,Math.min(X.m.caja.x1-X.m.caja.x0,X.m.caja.z1-X.m.caja.z0)*.8))}:{}})}var c9=0;function l9(e,t,n){let r=e.prox,i=Y.reloj,a=r.reversi?Math.PI:0,o=(r.toomany?r.steady?[-it,0,it]:ot(i):[r.steady?0:at(i,n)]).map(e=>({dir:t+e+a+(r.twisted?e7:0),jala:t+(r.toomany?e:0)}));return{dirs:o.map(e=>e.dir),miras:o}}function u9(e,t){let n=m7();if(!n||!X.puede(n))return;let{dirs:r}=l9(n,e,t);X.disparar(n,r[Math.random()*r.length|0],t)}var d9=new Map,f9=0,p9=0,m9=(e,t,n)=>{let r=Math.max(0,Math.min(1,(e-t)/(n-t)));return r*r*(3-2*r)},h9=null;h5.addEventListener(`pointerdown`,e=>{if(t8(),Z&&!Y.podio){h5.setPointerCapture(e.pointerId),h9={id:e.pointerId,x:e.clientX,y:e.clientY,ux:e.clientX,uy:e.clientY,t:e.timeStamp,ut:e.timeStamp,lejos:!1};return}if(Y.podio)return;if(Y.cam.enIntro){Y.cam.saltarIntro();return}if(e.button===2&&($||d7||f7)){i9(),d7=f7=null;return}if(h5.setPointerCapture(e.pointerId),d9.set(e.pointerId,{x:e.clientX,y:e.clientY,b:e.button}),f9=0,_7.cerrarGlobo(),d7){d7=null;return}let t=m7();$?e.button===0&&($.xy=[e.clientX,e.clientY],s9()):d9.size===1&&e.button===0&&t&&X.puede(t)&&function(e){let t=Y.cam,n=Math.min(innerWidth,innerHeight)*(e.pointerType===`mouse`?.36:.42),r=innerHeight-e.clientY-14;t.quieta(),f7=null,d7={id:e.pointerId,x0:e.clientX,y0:e.clientY,ang:t.yawActual,f:0,yaw:t.yawActual,sen:Math.max(.42,Math.sin(t.pitchActual)),giro:0,alcance:e.pointerType===`mouse`?n:Math.min(n,Math.max(110,r))}}(e)}),h5.addEventListener(`pointermove`,e=>{if(Z){y7.mirar(e.clientX,e.clientY),h9?.id===e.pointerId&&(Math.hypot(e.clientX-h9.x,e.clientY-h9.y)>9&&(h9.lejos=!0),h9.lejos&&y7.arrastrar(e.clientX-h9.ux,e.clientY-h9.uy,(e.timeStamp-h9.ut)/1e3),h9.ux=e.clientX,h9.uy=e.clientY,h9.ut=e.timeStamp);return}let t=d9.get(e.pointerId);if(!t){$&&e.pointerType===`mouse`&&($.xy=[e.clientX,e.clientY]);return}let n=e.clientX-t.x,r=e.clientY-t.y;if(t.x=e.clientX,t.y=e.clientY,f9+=Math.hypot(n,r),d7?.id===e.pointerId)e.pointerType===`mouse`&&e.buttons&2?d7=null:function(e,t,n){let r=t-e.x0,i=n-e.y0,a=Math.hypot(r,i);if(e.f=Math.min(1,Math.max(0,(a-12)/e.alcance)),a>7){let t=Math.atan2(r,i/e.sen);e.giro+=((t-e.giro+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI}e.ang=e.yaw+e.giro*m9(a,7,36)}(d7,e.clientX,e.clientY);else if(d9.size===2){let[e,t]=[...d9.values()],i=Math.hypot(e.x-t.x,e.y-t.y);p9&&Y.cam.acercar(p9/i),p9=i,Y.cam.girar(n/2,r/2),w5=!0}else $&&t.b===0&&$.id!==`steal`&&(e.pointerType!==`mouse`||$.id===`wind`)?$.xy=[e.clientX,e.clientY]:d9.size===1&&(!$||f9>10)&&(Y.cam.girar(n,r),w5=!0)});var g9=(e,t)=>{let n=d9.get(e.pointerId);if(n){if(d9.delete(e.pointerId),p9=0,d7?.id===e.pointerId){let e=d7;d7=null,t&&e6(e.f)&&u9(e.ang,e.f)}else $&&t&&n.b===0&&$.id!==`steal`&&(f9>=12&&e.pointerType===`mouse`&&$.id!==`wind`||($.xy=[e.clientX,e.clientY],s9(),$.id===`wind`?o9({dir:$.dir}):!$.p||$.mal?$.mal&&tx($.mal):o9({p:$.p})))}};h5.addEventListener(`pointerup`,e=>{if(h9?.id===e.pointerId){let t=h9,n=e.clientX-t.x,r=e.clientY-t.y;if(h9=null,!Z)return;t.lejos?e.timeStamp-t.t<800&&Math.hypot(n,r)>36&&y7.codigo(Math.abs(n)>Math.abs(r)?n>0?`r`:`l`:r>0?`d`:`u`):y7.tocar(e.clientX,e.clientY,e.pointerType===`mouse`?26:40)}else g9(e,!0)}),h5.addEventListener(`pointercancel`,e=>{h9=null,g9(e,!1)}),addEventListener(`contextmenu`,e=>{e.target.tagName!==`INPUT`&&e.preventDefault()}),h5.addEventListener(`wheel`,e=>{e.preventDefault(),Z||Y.cam.acercar(Math.exp(e.deltaY*.0011))},{passive:!1}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){E8()?T8():$?i9():d7||f7?d7=f7=null:!Z&&!Y.podio&&b9();return}if(Z&&y7.abierta&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&y7.tecla(e.key),Z||Y.podio||E8()||_8(`#pantalla`).firstChild||e.target.tagName===`INPUT`)return;let t=m7(),n=e.key.toLowerCase();if(!(e.ctrlKey||e.metaKey||e.altKey)){if(n===`c`)Y.cam.cambiar();else if(n===`f`)v7();else if(n===`q`||n===`e`)Y.cam.girar(n===`q`?-16:16,0),w5=!0;else if(n===`h`)_7.alternarLimpia();else if(n===`t`)y9();else if(/^[123]$/.test(n))e.repeat||r9(n-1);else if(t&&!$&&X.puede(t)&&[`arrowleft`,`arrowright`,` `].includes(n)){if(n===` `&&document.activeElement?.tagName===`BUTTON`&&!f7)return;e.preventDefault(),f7??={ang:Y.cam.yawActual,f:.1,sube:1,carga:!1,t:0},n===` `?f7.carga||(f7.carga=!0,f7.f=0,f7.sube=1):f7.ang+=(n===`arrowleft`?1:-1)*(e.shiftKey?.012:.045)}}}),window.addEventListener(`keyup`,e=>{if(e.key===` `&&f7?.carga){e.preventDefault();let t=f7;f7=null,e6(t.f)&&u9(t.ang,t.f)}}),addEventListener(`resize`,()=>Y.tamano()),addEventListener(`blur`,()=>{d7=null,d9.clear()});function _9(){Q?.salir(),Q=null,_7.ver(!1),Z&&X||C7(),_8(`#avisos`).replaceChildren(),_8(`#anuncio`).replaceChildren();let e=(e,t,n,r,i)=>`<button class="b${i?``:` p`}" data-v="${e}" style="--i:${i}">${t}<span>${n}<small>${r}</small></span></button>`,t=J(`<section class="portada"><h1 class="logo">Golfazo</h1><p class="frase"><span></span></p>
  <div class="menu">${e(`bots`,Ee.bots,`Contra bots`,`Todos tiran a la vez`,0)}${e(`turnos`,Ee.turnos,`Pasar el turno`,`De 2 a 8 en este equipo`,1)}${e(`red`,Ee.red,`En línea`,`Sala con código para compartir`,2)}${e(`solo`,Ee.solo,`Solitario`,`Vos contra el par`,3)}</div>
  <div class="pie"><button class="b" data-v="ayuda">Cómo se juega</button><button class="b" data-v="ajustes">Ajustes</button><button class="b oro" data-v="secretos" hidden></button></div></section>`),n={solo:()=>v9(`solo`),bots:()=>v9(`bots`),turnos:()=>v9(`turnos`),red:rS,ayuda:()=>b9(`ayuda`),ajustes:()=>b9(),secretos:()=>y7.lista()};t.querySelectorAll(`[data-v]`).forEach(e=>e.onclick=n[e.dataset.v]),x8(t),y7.abrir(t)}function v9(e){let t=[{nombre:p5.nombre||(e===`turnos`?`Jugador 1`:`Vos`),color:p5.color,tipo:`humano`}];if(e===`bots`)for(let e=0;e<3;e++)t.push({nombre:cx(t),color:sx(t),tipo:`bot`});e===`turnos`&&t.push({nombre:`Jugador 2`,color:sx(t),tipo:`humano`});let n={jugadores:t,modo:`casual`,cancha:X.cfg.canchas[0].i,cuantas:3};(function(e,t,n,r,i){let a=J(`<section class="vent" style="--an:780px"><header><h2></h2></header><div class="cuerpo"><div class="jugs"></div><div class="fila"><button class="b s" data-a="humano">${Ee.mas}Persona</button><button class="b s" data-a="bot">${Ee.mas}Bot</button><span class="nota"></span></div><div data-s></div><div class="fila entre pegada"><button class="b s" data-v>Volver</button><button class="b p g" data-j>Jugar</button></div></div></section>`),o=a.querySelector(`.jugs`);a.querySelector(`h2`).textContent=e,n.soloUno&&(a.querySelector(`[data-a]`).parentElement.hidden=!0);let s=()=>{o.replaceChildren(...t.jugadores.map((e,r)=>{let i=J(`<div class="jug"><button class="cbol" aria-label="Cambiar color (${s6[e.color][0]})" title="Cambiar color">${y8(e.color,r)}</button><input maxlength="12" aria-label="Nombre" autocomplete="off" spellcheck="false"><button class="tip">${e.tipo===`bot`?`Bot`:`Persona`}</button><button class="x" aria-label="Quitar">${Ee.x}</button></div>`),a=i.querySelector(`input`),[o,c,l]=i.querySelectorAll(`button`);return a.value=e.nombre,a.oninput=()=>{e.nombre=a.value},a.onblur=()=>{a.value.trim()||(a.value=e.nombre=e.tipo===`bot`?cx(t.jugadores):`Jugador ${r+1}`)},o.onclick=()=>{for(let n=1;n<=s6.length;n++){let r=(e.color+n)%s6.length;if(!t.jugadores.some(t=>t!==e&&t.color===r)){e.color=r;break}}s()},c.onclick=()=>{e.tipo=e.tipo===`bot`?`humano`:`bot`,s()},l.onclick=()=>{t.jugadores.splice(r,1),s()},n.soloUno&&(c.hidden=l.hidden=!0),l.style.visibility=t.jugadores.length>1?``:`hidden`,i}));let e=t.jugadores.filter(e=>e.tipo===`humano`).length,r=!e||t.jugadores.length<n.min;a.querySelector(`[data-j]`).disabled=r,a.querySelectorAll(`[data-a]`).forEach(e=>e.disabled=t.jugadores.length>=8),a.querySelector(`.fila .nota`).textContent=e?t.jugadores.length<n.min?`Faltan jugadores: mínimo ${n.min}.`:e>1?`Con dos o más personas se juega por turnos, pasando el equipo.`:t.jugadores.length>1?`Todos tiran a la vez, cada uno a su ritmo.`:``:`Hace falta al menos una persona.`};a.querySelectorAll(`[data-a]`).forEach(e=>e.onclick=()=>{let n=e.dataset.a===`bot`;t.jugadores.push({nombre:n?cx(t.jugadores):`Jugador ${t.jugadores.length+1}`,color:sx(t.jugadores),tipo:n?`bot`:`humano`}),s()}),a.querySelector(`[data-s]`).append(lx(t)),a.querySelector(`[data-j]`).onclick=r,a.querySelector(`[data-v]`).onclick=i,s(),x8(a,!0)})({solo:`Solitario`,bots:`Contra bots`,turnos:`Pasar el turno`}[e],n,{min:e===`solo`?1:2,soloUno:e===`solo`},()=>{let e=n.jugadores.find(e=>e.tipo===`humano`);p5.nombre=[`Vos`,`Jugador 1`].includes(e.nombre)?``:e.nombre,p5.color=e.color,m5(),b7({modo:n.modo,canchas:S7(n.modo,n.cancha,n.cuantas),jugadores:n.jugadores.map(e=>({...e})),turnos:n.jugadores.filter(e=>e.tipo===`humano`).length>1})},_9)}function y9(){if(Z)return;let{n:e,cuerpo:t}=ex(`Puntajes`,820,T8);t.append(ux(X,X.estado!==`finHoyo`)),w8(e)}function b9(e=`audio`){let t=J(`<section class="vent ajus" style="--an:800px" aria-label="Ajustes"><header><div class="pest" role="tablist">${[[`audio`,`Audio`],[`video`,`Video`],[`ayuda`,`Cómo jugar`],[`poderes`,`Poderes`]].map(([e,t])=>`<button role="tab" data-t="${e}">${t}</button>`).join(``)}</div><button class="cierra" aria-label="Cerrar">${Ee.x}</button></header><div class="cuerpo" role="tabpanel"></div></section>`),n=t.querySelector(`.cuerpo`);t.querySelector(`.cierra`).onclick=T8;let r=()=>{let e=J(`<div class="ops"></div>`);for(let[t,n,r]of[[`vInt`,`Interfaz`,`voto`],[`vMun`,`Mundo`,`hoyo`],[`vMus`,`Música`,``]]){let i=J(`<label class="op vol">${n}<output></output><input type="range" min="0" max="100" step="5" value="${Math.round(p5[t]*100)}"></label>`),a=i.querySelector(`input`),o=()=>{i.querySelector(`output`).textContent=`${a.value} %`,a.style.setProperty(`--v`,`${a.value}%`)};o(),a.oninput=()=>{p5[t]=a.value/100,o(),n8(p5),m5()},a.onchange=()=>{r&&s8(r)},e.append(i)}return e},i=()=>{let e=J(`<div class="ops"><div class="op"><span>Gráficos</span><div class="seg">${[[`auto`,`Automático`],[`alta`,`Altos`],[`baja`,`Bajos`]].map(([e,t])=>`<button data-x="${e}">${t}</button>`).join(``)}</div></div><p class="nota">En automático, si el juego se traba baja de a poco la resolución, las sombras y el resplandor.</p></div>`),t=()=>e.querySelectorAll(`[data-x]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e.dataset.x===p5.calidad)));if(t(),e.querySelectorAll(`[data-x]`).forEach(e=>e.onclick=()=>{p5.calidad=e.dataset.x,Y.ponerCalidad(p5.calidad),m5(),t()}),document.documentElement.requestFullscreen){let t=J(`<div><button class="b s">Pantalla completa</button></div>`);t.firstElementChild.addEventListener(`click`,()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>tx(`Este navegador no permite pantalla completa.`))}),e.append(t)}return e},a=e=>{if(t.querySelectorAll(`[data-t]`).forEach(t=>t.setAttribute(`aria-selected`,String(t.dataset.t===e))),n.replaceChildren({audio:r,video:i,ayuda:_x,poderes:vx}[e]()),!Z&&(e===`audio`||e===`video`)){let e=J(`<div class="fila fin"><button class="b s err">Abandonar partida</button></div>`),t=e.querySelector(`button`);t.onclick=()=>{t.dataset.ok?(T8(),_9()):(t.dataset.ok=`1`,t.textContent=`Tocá de nuevo para abandonar`)},n.append(e)}_8(`#modal`).scrollTop=0};t.querySelectorAll(`[data-t]`).forEach(e=>e.onclick=()=>a(e.dataset.t)),w8(t),a(e)}function x9(){let e=X.ultimoHoyo,t=!Q||Q.anfitrion,n=X.cfg.canchas[X.iC+1],r=X.jug.filter(e=>e.tipo===`humano`),i=r.length===1?r[0].embocada?lt(r[0].golpes,X.m.par):`Esta se escapó`:X.jug.length>1?(()=>{let e=Math.min(...X.jug.map(e=>e.golpes)),t=X.jug.filter(t=>t.golpes===e);return t.length===1?`${t[0].nombre} ganó el hoyo`:`Empate en ${e}`})():``,{n:a,cuerpo:o}=ex(``,820);a.querySelector(`h2`).textContent=i||`Puntajes`,o.append(J(`<p class="lema">${X.datos.nombre} · Hoyo ${X.iH+1} de 6</p>`),ux(X,!1),J(`<div class="fila entre"><span class="nota pie"></span><button class="b p g"></button></div>`));let s=a.querySelector(`.b.p`);s.textContent=e?`Próxima cancha`:`Siguiente hoyo`;let c=a.querySelector(`.pie`);e&&n&&(c.textContent=`Sigue ${f[n.i].nombre}${n.espejo?` en espejo`:``}. Conservás tus poderes.`);let l=()=>{r7=null,x8(null),X.siguienteHoyo(),Q?.anfitrion&&Q.enviar({k:`hoyo`,f:X.foto()})};t?(s.onclick=l,Q&&(c.textContent=`Sigue solo en 12 segundos.`,g7(12,l))):(s.hidden=!0,c.textContent=`El anfitrión pasa al siguiente hoyo.`),x8(a,!0)}var S9=null;function C9(){if(Z||Y.podio)return;r7=null,d7=f7=null,i9(),T8(),_7.ver(!1),Q?.anfitrion&&Q.enviar({k:`fin`});let e=X.posiciones();s8(`fin`),Y.cam.picado=!1,E5=null,Y.abrirPodio(e.map(e=>({i:e.j.i,color:e.j.color,puesto:e.puesto})),(e,t)=>{e>3||(s8(e===1?`uno`:`pique`,e===1?1:.8),Y.part.emitir(e===1?150:40,{p:{...t,y:t.y+.4},col:[`#ff3d5e`,`#ffd21f`,`#22e06a`,`#2f8cff`,`#b14dff`,`#f2f3f8`],vel:3.4,sube:e===1?9:5.5,vida:2.4,g:6,tam:.2,papel:!0}))}),w9()}function w9(){let e=X.posiciones(),t=X.cfg.modo===`casual`,n=X.jug.length===1,r=!Q||Q.anfitrion,i=e.filter(e=>e.puesto===1),a=X.pares.reduce((e,t)=>e+t,0),o=X.jug.filter(e=>e.tipo===`humano`),s=J(`<section class="vent final" aria-label="Resultado final"><header><h2></h2></header><div class="cuerpo"><p class="lema"></p><div class="salidas"></div></div></section>`),c=s.querySelector(`.salidas`),l=(e,t,n=`s`)=>{let r=J(`<button class="b ${n}"></button>`);r.textContent=e,r.onclick=t,c.append(r)};s.querySelector(`h2`).textContent=n?`${e[0].total} golpes`:i.length>1?`Empate: ${i.map(e=>e.j.nombre).join(` y `)}`:i[0].j.tipo===`humano`&&o.length===1?`¡Ganaste!`:`¡Ganó ${i[0].j.nombre}!`,s.querySelector(`.lema`).textContent=`${t?f[X.cfg.canchas[0].i].nombre:`Torneo de ${X.cfg.canchas.length} canchas`} · Par ${a}`,s.querySelector(`.salidas`).before(function(e){let t=e.cfg.canchas.length>1,n=e.pares.reduce((e,t)=>e+t,0),r=n=>t?e.cfg.canchas.map((e,t)=>n.slice(t*6,t*6+6).reduce((e,t)=>e+t,0)):n,i=r(e.pares);return J(`<div class="tabla-c"><table class="tabla fin${e.jug.length>6?` muchos`:``}"><thead><tr><th></th><th>${t?`Cancha`:`Hoyo`}</th>${i.map((e,t)=>`<th>${t+1}</th>`).join(``)}<th>Total</th><th>Par</th></tr></thead><tbody>${e.posiciones().map(({j:e,total:t,puesto:a})=>`<tr class="q${a}"><td>${a}.º</td><td><span class="n">${y8(e.color,e.i)}${v8(e.nombre)}</span></td>${r(e.tarjeta).map((e,t)=>`<td class="${e<i[t]?`bien`:e>i[t]?`mal`:``}">${e}</td>`).join(``)}<td class="tot">${t}</td><td>${(e=>e===0?`E`:e>0?`+${e}`:`−${-e}`)(t-n)}</td></tr>`).join(``)}</tbody></table></div>`)}(X)),r?(l(`Votar siguiente campo`,()=>E9(),`p`),l(`Jugar de nuevo`,T9),Q&&l(`Volver a la sala`,()=>{Q.enviar({k:`sala`}),cS()})):c.append(J(`<p class="nota">El anfitrión elige cómo sigue: votar, repetir o volver a la sala.</p>`)),l(`Volver al menú`,_9),x8(s)}function T9(){let e=X.cfg;Q?lS({modo:e.modo,cancha:e.canchas[0].i,cuantas:e.canchas.length}):b7({...a7,canchas:e.modo===`torneo`?S7(`torneo`,0,e.canchas.length):e.canchas})}function E9(e){let t=X.jug.length===1,n=X.cfg.canchas[X.cfg.canchas.length-1].i,r=X.cfg.modo===`torneo`;e??=[...x7(f.map((e,t)=>t).filter(e=>e!==n)).slice(0,3),n],Q?.anfitrion&&Q.enviar({k:`votar`,ops:e});let i=Q?[]:X.jug.filter(e=>e.tipo===`humano`),a=0,o=!1,s=J(`<section class="voto"><h2>¡Votá!</h2><p class="dice"></p><div class="franja"><div class="canchas"></div></div><div class="fila"><button class="b s" data-t>Volver al podio</button><button class="b s" data-i>Volver al menú</button></div></section>`),c=s.querySelector(`.dice`),l=s.querySelector(`.canchas`),u=new Map,d=e.map((t,r)=>{let s=ax(t,()=>{if(!o){if(Q)Q.anfitrion||Q.enviar({k:`voto`,o:r}),u.set(Q.yo,r),Q.anfitrion?m():p();else if(a<i.length){if(u.set(String(i[a].i),r),++a===i.length)for(let t of X.jug)t.tipo===`bot`&&u.set(String(t.i),Math.random()*e.length|0);m()}s8(`voto`)}});return s.append(J(`<span class="votos"></span>`)),t===n&&(s.querySelector(`span`).firstChild.textContent+=` otra vez`),l.append(s),s}),p=()=>{d.forEach((e,t)=>{e.querySelector(`.votos`).innerHTML=[...u].filter(([,e])=>e===t).map(([e])=>{let t=Q?Q.gente.findIndex(t=>t.id===e):+e,n=Q?Q.gente[t]?.color:X.jug[t]?.color;return n===void 0?``:y8(n,Math.max(0,t))}).join(``)}),o||(c.textContent=Q?`Elegí la próxima cancha: gana la más votada`:i.length>1&&a<i.length?`Vota ${i[a].nombre}: ¿cuál sigue?`:(t?`¿Cuál jugás ahora?`:`Elegí la próxima cancha: gana la más votada`)+(r?` (modo casual)`:``))},m=()=>{p(),o||(Q&&Q.enviar({k:`votos`,v:[...u]}),(Q?Q.gente.every(e=>u.has(e.id)):a>=i.length)&&h())},h=()=>{if(o)return;let t=e.map((e,t)=>[...u.values()].filter(e=>e===t).length),n=Math.max(...t),r=x7(t.map((e,t)=>e===n?t:-1).filter(e=>e>=0))[0];Q&&Q.enviar({k:`gana`,o:r}),g(r,()=>{Q?lS({modo:`casual`,cancha:e[r],cuantas:3}):b7({...a7,modo:`casual`,canchas:[{i:e[r],espejo:!1}]})})},g=(n,r)=>{o=!0,d.forEach((e,t)=>e.classList.add(t===n?`gana`:`pierde`)),c.textContent=`Sigue ${f[e[n]].nombre}`,s8(`bloque`),g7(t?.6:1.8,r)};S9={ops:e,votos:u,pintar:p},S9.ganadora=g,Q?.anfitrion&&(eS=(e,t)=>{u.set(e,t),m()},g7(26,h)),s.querySelector(`[data-i]`).onclick=_9;let _=s.querySelector(`[data-t]`);_.hidden=!!Q,_.onclick=()=>{S9=r7=null,w9()},p(),x8(s,!0)}var eS=()=>{},tS={modo:`casual`,cancha:0,cuantas:3,bots:0},nS=!1;function rS(){let e=(f5.get(`sala`)||``).toUpperCase(),t=J(`<section class="vent" style="--an:520px"><header><h2>En línea</h2></header><div class="cuerpo"><p class="nota">Se conectan los navegadores directamente entre sí. Quien crea la sala tiene que dejar el juego abierto.</p><label class="op">Tu nombre<input class="codin" style="letter-spacing:0;text-transform:none;font-size:1.1rem;height:48px" maxlength="12" autocomplete="off"></label><button class="b p g" data-c>Crear una sala</button><div class="fila"><input class="codin cre" style="width:auto;min-width:0" maxlength="5" placeholder="CÓDIGO" aria-label="Código de la sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="b g" data-u>Unirse</button></div><p class="err" role="alert"></p><div><button class="b s" data-v>Volver</button></div></div></section>`),[n,r]=t.querySelectorAll(`input`),i=t.querySelector(`.err`),a=t.querySelectorAll(`button`);n.value=p5.nombre,r.value=e;let o=async e=>{p5.nombre=n.value.trim(),m5(),i.textContent=``,a.forEach(e=>e.disabled=!0);try{if(Q=await e(),iS(Q),Q.anfitrion)cS();else{let e=ex(`Conectado`,460);e.cuerpo.append(J(`<p>Esperando los datos de la sala…</p>`)),x8(e.n,!0)}}catch(e){let t=e.type;i.textContent=t===`network`||t===`server-error`?`No se pudo contactar al servidor de salas. Revisá tu conexión y probá de nuevo.`:e.message||`No se pudo conectar.`,a.forEach(e=>e.disabled=!1)}};t.querySelector(`[data-c]`).onclick=()=>o(()=>e5.crear(n.value||`Anfitrión`,p5.color));let s=()=>{r.value.trim().length<5?i.textContent=`El código tiene 5 letras o números.`:o(()=>e5.unirse(r.value,n.value||`Invitado`,p5.color))};t.querySelector(`[data-u]`).onclick=s,r.onkeydown=e=>{e.key===`Enter`&&s()},t.querySelector(`[data-v]`).onclick=_9,x8(t,!0),e&&(n.value?t.querySelector(`[data-u]`):n).focus()}function iS(e){e.alCerrar=e=>{Q=null,_9(),w8(oS(e))},e.alCambio=()=>{e.enviar({k:`gente`,g:e.gente,s:{...tS},j:nS}),e.anfitrion&&!nS&&cS();for(let t of e.gente)nS&&t.id!==e.yo&&!X.jug.some(e=>e.red===t.id)&&(aS.has(t.id)||(aS.add(t.id),e.a(t.id,{...sS(),f:X.foto()}),tx(`${t.nombre} entró a mirar`)))},e.alSalir=e=>{let t=X.jug.find(t=>t.red===e);t&&nS&&(_7.linea(X.iH+1,`{a} se desconectó`,t),X.retirar(t))},e.alMensaje=(e,t)=>{try{uS(e,t)}catch(e){console.warn(`Mensaje de red descartado`,e)}}}var aS=new Set,oS=e=>{let{n:t,cuerpo:n}=ex(`Fin de la conexión`,420);return n.append(J(`<p></p>`),J(`<button class="b p">Entendido</button>`)),t.querySelector(`p`).textContent=e,t.querySelector(`.b`).onclick=T8,t},sS=()=>({k:`partida`,m:X.cfg.modo,c:X.cfg.canchas,j:X.jug.map(e=>({nombre:e.nombre,color:e.color,bot:e.tipo===`bot`,red:e.red||``}))});function cS(){let e=Q;nS=!1,aS.clear(),Z||(_7.ver(!1),C7());let t=`${location.origin}${location.pathname}?sala=${e.codigo}${f5.has(`broker`)?`&broker=`+f5.get(`broker`):``}`,n=J(`<section class="vent" style="--an:780px"><header><h2>Sala</h2></header><div class="cuerpo"><div class="fila entre"><div><p class="nota">Código de la sala</p><div class="codigo">${e.codigo}</div></div><button class="b" data-l>Copiar enlace</button></div><div class="fila" data-g></div><div data-c></div><div class="fila entre"><button class="b s" data-v>Salir de la sala</button></div></div></section>`),r=n.querySelector(`[data-g]`),i=n.querySelector(`[data-l]`);if(r.innerHTML=e.gente.map((t,n)=>`<span class="fila" style="gap:8px;font-weight:700">${y8(t.color,n)}${v8(t.nombre)}${t.id===e.yo?` (vos)`:``}</span>`).join(``)+(e.gente.length>8?`<span class="nota">Juegan los primeros 8; el resto mira y entra en la próxima ronda.</span>`:``),i.onclick=async()=>{try{await navigator.clipboard.writeText(t),i.textContent=`Enlace copiado`}catch{let e=J(`<input class="codin" style="font-size:.9rem;letter-spacing:0;text-transform:none" readonly>`);e.value=t,i.replaceWith(e),e.select()}},n.querySelector(`[data-v]`).onclick=_9,e.anfitrion){let t=8-Math.min(8,e.gente.length);tS.bots=Math.min(tS.bots,t);let r=J(`<div class="fila"><b>Bots</b><button class="b s i" aria-label="Menos bots">−</button><span class="num" style="font-size:1.4rem;font-weight:900;min-width:1em;text-align:center"></span><button class="b s i" aria-label="Más bots">+</button></div>`),[i,a]=r.querySelectorAll(`button`),o=r.querySelector(`.num`),s=()=>{o.textContent=String(tS.bots),i.disabled=tS.bots<1,a.disabled=tS.bots>=t};i.onclick=()=>{tS.bots--,s()},a.onclick=()=>{tS.bots++,s()},s(),n.querySelector(`[data-c]`).append(r,lx(tS));let c=J(`<button class="b p g">Empezar</button>`);c.onclick=()=>lS(tS),n.querySelector(`.cuerpo`).lastElementChild.append(c)}else n.querySelector(`[data-c]`).append(J(`<p class="lema">Esperando a que el anfitrión empiece la partida.</p>`));x8(n,!0)}function lS(e){let t=Q,n=t.gente.slice(0,8).map(e=>({nombre:e.nombre,color:e.color,tipo:e.id===t.yo?`humano`:`remoto`,red:e.id}));for(let e=0;e<tS.bots&&n.length<8;e++)n.push({nombre:cx(n),color:sx(n),tipo:`bot`});nS=!0,aS.clear();for(let e of t.gente)aS.add(e.id);b7({modo:e.modo,canchas:S7(e.modo,e.cancha,e.cuantas),jugadores:n,turnos:!1}),t.enviar(sS())}function uS(e,t){let n=Q;if(n.anfitrion){if(e.k===`av`&&nS){let r=e.r;if(X.jug[r.j]?.red!==t)return;n.enviar(e,t),X.recibir(r)}else if(e.k===`pos`&&nS){let r=e.l.filter(e=>X.jug[e[0]]?.red===t);n.enviar({k:`pos`,l:r},t),dS(r)}else e.k===`voto`&&eS(t,Number(e.o)|0)}else switch(e.k){case`gente`:n.gente=e.g,Object.assign(tS,e.s),!e.j&&!nS&&cS();break;case`partida`:nS=!0,b7({modo:e.m,canchas:e.c,turnos:!1,jugadores:e.j.map(e=>({nombre:e.nombre,color:e.color,tipo:e.red===n.yo?`humano`:`remoto`,red:e.red}))},e.f),e.f&&(X.empezar(),Y.cam.saltarIntro()),h7()&&tx(`Estás mirando: entrás en la próxima ronda`);break;case`av`:nS&&X.recibir(e.r);break;case`pos`:dS(e.l);break;case`hoyo`:{let t=e.f;r7=null,x8(null),X.pares=[...t.pares],X.nHoyo=t.nHoyo,t.j.forEach((e,t)=>{X.jug[t].tarjeta=[...e.t],X.jug[t].poderes=[...e.po]}),X.iniciarHoyo(t.iC,t.iH);break}case`fin`:C9();break;case`votar`:C9(),E9(e.ops);break;case`votos`:if(S9){S9.votos.clear();for(let[t,n]of e.v)S9.votos.set(t,n);S9.pintar()}break;case`gana`:S9?.ganadora(Number(e.o),()=>{});break;case`sala`:cS()}}function dS(e){for(let[t,n,r,i,a,o,s]of e){let e=X.jug[t];if(!e||X.propio(e))continue;let c={p:{x:n,y:r,z:i},v:{x:a,y:o,z:s},t:performance.now()};u7.set(t,c),e.bola.p={...c.p},e.bola.v={...c.v}}}var fS=e=>Math.round(e*1e3)/1e3;function pS(e){if(i7>0&&r7&&(i7-=e)<=0){let e=r7;r7=null,e()}if(E8()&&!Q&&!Z)return;!Z&&X.estado===`intro`&&!Y.cam.enIntro&&X.empezar();let t=X.jug.filter(e=>e.tipo===`humano`||e.tipo===`remoto`),n=!Z&&!Q&&t.length&&t.every(e=>e.fase===`listo`)&&!E5&&!$&&(s7||!mS().length)?3.5:1;C5+=e*n;let r=m7();r?.prox.twisted&&X.puede(r)?e7+=e*3.2:e7=0,f7?.carga&&(f7.f+=f7.sube*e*.85,f7.f>=1?(f7.f=1,f7.sube=-1):f7.f<=0&&(f7.f=0,f7.sube=1));let i=0;for(;C5>=k.DT&&i<260;){if(C5<k.DT*2)for(let e of X.jug)c7.set(e.i,{...e.bola.p});let e=X.estado;if(X.paso(),C5-=k.DT,i++,X.estado!==e){C5=0;break}}if(r&&!Z&&r.fase===`apunta`&&X.puede(r)){let e=Math.ceil(r.reloj);e<=10&&e>0&&e!==t7&&(t7=e,s8(`tictac`,.8))}$&&($.j!==r&&!X.esperando($.j)||!X.puede($.j)&&!X.esperando($.j)||!$.j.poderes.includes($.id))&&i9(),function(e){if(!Q||Z||!nS||(n7+=e)<.06)return;n7=0;let t=X.jug.filter(e=>X.propio(e)&&(e.fase===`rueda`||e.fase===`cae`)).map(e=>[e.i,fS(e.bola.p.x),fS(e.bola.p.y),fS(e.bola.p.z),fS(e.bola.v.x),fS(e.bola.v.y),fS(e.bola.v.z)]);t.length&&Q.enviar({k:`pos`,l:t})}(e)}var mS=()=>X.jug.filter(e=>e.tipo===`humano`&&X.esperando(e)&&e.poderes.some(t=>!X.motivoNo(e,t))),hS=[`super`,`fun`,`ghost`,`magnet`,`steady`,`chip`,`zany`,`guess`,`sticky`,`twisted`,`toomany`,`reversi`],gS=performance.now();function _S(e){requestAnimationFrame(_S);let t=e-gS;gS=e;let n=Math.min(.1,Math.max(0,t/1e3));Y.medir(t),pS(n),function(e){if(Y.podio){let t=document.querySelector(`.final`)?.getBoundingClientRect(),n=t&&t.width<innerWidth*.8;Y.tapa=t?n?{x:(innerWidth-t.left)/innerWidth,y:0}:{x:0,y:(innerHeight-t.top)/innerHeight}:{x:0,y:0},Y.dibujar(e,{x:0,y:0,z:0},!1,0,[],9);let r=X.posiciones();_7.rotulos([]),fx(t?Y.podio.cabezas().map(e=>({...r.find(t=>t.j.i===e.i),abajo:e.abajo,...Y.aPantalla(e.p)})):[]),g8();return}fx([]),Y.cam.picado=!!E5&&!Z;let t=X.m,n=m7(),r=X.turno||n,i=new Map(X.jug.map(t=>[t.i,function(e,t){let n=e.bola.p;if(!X.propio(e)){let r=u7.get(e.i),i=n;if(r&&e.fase===`rueda`){let e=Math.min(.14,(performance.now()-r.t)/1e3);i={x:r.p.x+r.v.x*e,y:r.p.y+r.v.y*e,z:r.p.z+r.v.z*e}}let a=l7.get(e.i);if(!a||Math.hypot(a.x-i.x,a.z-i.z)>4)return l7.set(e.i,{...i}),i;let o=Math.min(1,t*16);return a.x+=(i.x-a.x)*o,a.y+=(i.y-a.y)*o,a.z+=(i.z-a.z)*o,a}let r=c7.get(e.i),i=C5/k.DT;return!r||Math.hypot(r.x-n.x,r.z-n.z)>1||i>=1||i<0?n:{x:r.x+(n.x-r.x)*i,y:r.y+(n.y-r.y)*i,z:r.z+(n.z-r.z)*i}}(t,e)])),a=!!n&&X.puede(n)&&!Y.cam.enIntro;E5&&(E5.t-=e,E5.t<=0&&!X.cfg.turnos&&(E5=null,X.estado===`juego`&&(T5=X.jug.find(e=>e.fase!==`listo`)??null))),T5?.fase===`listo`&&(T5=X.jug.find(e=>e.fase!==`listo`)??T5),h7()&&!T5&&(T5=X.jug.find(e=>e.fase!==`listo`)??null);let o=t.hoyos[0],s=r&&r.fase!==`listo`||X.cfg.turnos?r:T5,c=Z?y7.camara(e,e=>{let t=X.jug[e];return t&&t.fase!==`listo`&&t.fase!==`cae`?i.get(t.i):null}):E5?E5.p:s?{...i.get(s.i)}:o;s&&!E5&&!Z&&(c.y=Math.max(c.y,s.previa.p.y-2.2)),X.estado===`finHoyo`&&!Z&&(c=o),T7=c,Z&&y7.paso(e);let l=e=>e.fase===`rueda`&&!e.empujado?e.tiro:e.prox,u=e=>e.embocada&&e.tCopa<2.6,d=e=>(e.fase!==`listo`||u(e))&&(e.salio||e===r||Z)&&(o7||Z||e===r||e===s);Y.ponerBolas(X.jug.map(e=>({i:e.i,color:e.color,p:i.get(e.i),v:e.bola.v,w:e.bola.w,r:e.bola.r*(e.embocada?Math.max(.01,Math.min(1,(rt-e.tCopa)*3)):1),propia:X.propio(e),visible:d(e),rueda:e.fase===`rueda`||e.fase===`cae`||u(e),cae:e.fase===`cae`,ef:l(e),repele:e.repele>0&&e.fase!==`listo`,gas:e.gas>0,burbuja:e.fase===`apunta`&&e.salio&&t.aspas.some(t=>Math.hypot(t.x-e.bola.p.x,t.z-e.bola.p.z)<t.largo+.4)})),e),Y.entorno(X.en,e),s9();let f=a&&!$?d7??f7:null,p=f?.f??0;if(h5.className=$?`pone`:d7||d9.size?`arrastra`:a?`apunta`:``,n&&a&&!$&&!n.prox.guess&&Y.cam.modo===1||n&&f&&!n.prox.guess){let{miras:e}=l9(n,f?f.ang:Y.cam.yawActual,p),r=X.mods(n);if(r.chip&&p>0)for(let i of e)i.arco=ge(t,n.bola,Math.cos(i.dir),-Math.sin(i.dir),Math.max(.03,p),r,X.en);Y.mira.poner(i.get(n.i),n.bola.r,p,!!f,e,Y.altura,Y.reloj,Y.cam.modo===2?1.7:1)}else Y.mira.ocultar();let m=f&&!n?.prox.guess?e6(p):0;m!==c9&&(m&&(s8(`tension`,m/10),m>c9&&navigator.vibrate?.(5)),c9=m);let h=Math.min(9,...X.jug.filter(e=>e.fase!==`listo`&&e.salio||u(e)).map(e=>Math.hypot(o.x-e.bola.p.x,o.z-e.bola.p.z))),g=s?Math.hypot(s.bola.v.x,s.bola.v.z):0,_=document.querySelector(`.logo`);if(_){let e=_.getBoundingClientRect(),t=parseFloat(getComputedStyle(_).fontSize),n=Y.conLogo();n.visible||n.entrar(),n.ubicar(e.left+e.width/2,e.bottom-t*.52,t,innerWidth,innerHeight)}else Y.logo?.salir();if(Y.dibujar(e,c,g>6,X.en.t+(X.estado===`juego`?C5:0),X.bloques,h),Z)_7.rotulos([]);else{_7.actualizar(X,n,Y.cam.modo);let e=matchMedia(`(hover:none)`).matches;$?_7.pista($.id===`steal`?`Tocá la pelota de un rival o elegilo en la lista`:$.p&&$.mal?$.mal:$.id===`wind`?e?`Arrastrá para elegir hacia dónde sopla y soltá`:`Elegí hacia dónde sopla en toda la cancha`:`Elegí dónde va ${R[$.id].nombre}`,[`cancelar`]):f||X.estado!==`juego`?_7.pista(``):a&&n.prox.guess?_7.pista(`Guess Work: tirás a ciegas`):a&&!p5.visto?_7.pista(e?`Arrastrá hacia atrás desde cualquier parte y soltá. Con dos dedos girás la cámara`:`Arrastrá hacia atrás desde cualquier parte y soltá. Con el botón derecho girás la cámara`):!E5&&!X.cfg.turnos&&mS().length?_7.pista(`${n?.embocada?`Ya embocaste`:`Terminaste el hoyo`}: podés seguir usando tus poderes`,Q?[`seguir`]:[`seguir`,`apurar`]):!X.cfg.turnos&&(!r||r.fase===`listo`)&&!E5&&T5&&T5.fase!==`listo`?_7.pista(`Mirando a ${v8(T5.nombre)}`,[`seguir`]):_7.pista(``);let t=$?.id===`steal`?$.j:null;_7.rotulos(X.estado===`finHoyo`?[]:X.jug.filter(e=>d(e)&&(e!==r||e.prox.super||e.prox.fun||e.tiro.super&&e.fase===`rueda`)).map(e=>{let n=i.get(e.i),r=l(e);return{i:e.i,j:e,fx:hS.filter(e=>r[e]),blanco:!!t&&e!==t&&e.poderes.length>0,...Y.aPantalla({...n,y:n.y+e.bola.r+.22})}}).filter(e=>e.z<1))}g8()}(n)}var vS=0;setInterval(()=>{let e=performance.now();document.hidden&&Q&&!Z&&pS(Math.min(1.5,(e-vS)/1e3)),vS=e},250),f5.has(`prueba`)&&Object.assign(window,{gm:{get p(){return X},get esc(){return Y},get red(){return Q},get coloca(){return $},yo:m7,tirar:u9,punteria:l9,planear:Ce,suelo:y,F:k,nivelSalida:r8,comenzar:b7,hud:_7,usarPoder:r9,apunte:()=>d7,get demo(){return Z},avanzar:pS,menu:y7}}),Promise.race([document.fonts.load(`40px Bungee`,`?1`),new Promise(e=>setTimeout(e,2500))]).catch(()=>{}).then(()=>{_9(),f5.has(`sala`)&&rS(),gS=performance.now(),requestAnimationFrame(_S)});