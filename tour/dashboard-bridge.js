// ---------- website tour: added by tour/snapshot.mjs, not part of the dashboard ----------
{const st=document.createElement('style');st.textContent='.gbar,.proto{display:none!important}.gp{min-height:100dvh}.gw{width:100%}[data-a=fgagain]{white-space:normal;height:auto}*{scrollbar-width:thin}';document.head.appendChild(st)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.defaultPrevented){e.preventDefault();go(decodeURIComponent(a.getAttribute('href').slice(1)))}});
window.__tour={
 get S(){return S},U,A,get GU(){return GU},get FG(){return FG},go,render,save,bk,guest,prop,day,fill,fd,modal,closeModal,toast,logB,gRender,
 get route(){return lastRoute},
 clearToasts(){$('#toasts').innerHTML=''},
 reset(tour){
  closeModal();$('#toasts').innerHTML='';
  S=seed();crmInit();GU={};FG={};
  Object.assign(U,{bq:'',bs:'all',bp:'all',bw:'d3',page:1,open:{},created:null,sent:null,gf:AF0(),gsel:[],gso:false,runTpl:null,fbt:'resp',fbf:'all',fbp:'all',fbw:'td',fbsel:[],bfrom:null});
  S.G.forEach(g=>{if(g.id==='g5')g.tags=['Repeat']});
  if(tour==='crm'){
   S.B.forEach(b=>{if(b.id==='hb2041')b.amt=9600});
   S.CMP=[{id:'c1',name:'A quiet weekend at Palm Retreat',created:Date.now()-14*24*H,ch:['whatsapp'],subj:'',body:'Hi {{first_name}}, the hills around Palm Retreat are quiet again, and a few weekends this month are still open. Would you like us to hold one for you?\n\n{{host_name}}, {{brand}}',runs:[]},
    {id:'c2',name:'Festive wishes from us',created:Date.now()-60*24*H,ch:['whatsapp','email'],subj:'Festive wishes from Palm Stays',body:'Hi {{first_name}}, warm wishes to you and your family from all of us at {{brand}}. Thank you for staying with us this year.\n\n{{host_name}}',runs:[{id:'r1',st:'sent',at:Date.now()-50*24*H,n:11,ch:['whatsapp'],audTxt:'All guests',res:{whatsapp:{n:11,read:9}}}]}];
  }
  save();go(tour==='crm'?'overview':'bookings');
 },
};
