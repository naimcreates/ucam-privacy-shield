(() => {
  'use strict';
  const READY='ucam-ps-ready', REVEAL='ucam-ps-reveal', LOCK='ucam-ps-lock', MASK='ucam-ps-mask';
  const compact=s=>(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const text=e=>compact(e.textContent);
  const cg='transcriptcgpa', credit='completedcredit', result='resultsummary';
  const unrelated=['currentbalance','foronlinepayment','importantannouncement','advisorinformation','attendancesummary','classroutine','profileinformation'];
  const chart='svg, canvas, [data-highcharts-chart], .highcharts-container, .highcharts-root, .chart-container, [id*="chart" i], [class*="chart" i]';
  const panel='.panel, .card, .box, .widget, .portlet, fieldset, section, [class*="panel-default"]';
  let timer, initialized=false, last={cgpa:false,credit:false,graph:false,fallback:true};
  function chain(e){const a=[];while(e&&e!==document.body&&e!==document.documentElement){a.push(e);e=e.parentElement;}return a;}
  function safe(e,except=[]){const t=text(e);return ![...unrelated,...except].some(x=>t.includes(x));}
  function labels(key){
    const candidates=Array.from(document.body.querySelectorAll('body *')).filter(e=>!e.closest('script,style,template,svg,canvas,noscript')&&text(e).replace(/s$/,'')===key);
    return candidates.filter(e=>!candidates.some(other=>other!==e&&e.contains(other)));
  }
  function findCard(){
    const matches=Array.from(document.body.querySelectorAll('div,section,article,table,td,fieldset,li')).filter(e=>{const t=text(e);return t.includes(cg)&&t.includes(credit)&&(/\d/.test(t)||e.querySelector('input,output'))&&safe(e,[result]);});
    // Always mask the whole shared academic card; no numerical parsing or coordinates.
    return matches.filter(e=>!matches.some(other=>other!==e&&e.contains(other)));
  }
  function findGraphs(){
    const targets=new Set();
    // Locate the heading even if UCAM splits it into nested elements.
    for(const heading of labels(result)){
      const a=chain(heading).filter(e=>safe(e,[cg,credit]));
      const target=a.find(e=>e.querySelector(chart)) || a.find(e=>e.matches(panel)&&!e.matches('.panel-heading,.card-header,.widget-header')&&e.children.length>1);
      if(target) targets.add(target);
      else for(const e of a){const next=e.nextElementSibling;if(next&&safe(next,[cg,credit])&&(next.matches(chart)||next.querySelector(chart))){targets.add(e);targets.add(next);break;}}
    }
    return [...targets];
  }
  function scan(){
    if(!document.body||!document.documentElement)return;
    const root=document.documentElement;
    const cards=findCard(), graphs=findGraphs(), wanted=new Set([...cards,...graphs]);
    // Apply the new masks before removing old ones.
    for(const e of wanted) e.classList.add(MASK);
    for(const e of document.querySelectorAll('.'+MASK)) if(!wanted.has(e))e.classList.remove(MASK);
    const complete=cards.length>0&&graphs.length>0;
    last={cgpa:cards.length>0,credit:cards.length>0,graph:graphs.length>0,fallback:!complete};
    root.classList.toggle(LOCK,!complete);
    root.classList.add(READY);
  }
  function hide(){clearTimeout(timer);document.documentElement?.classList.remove(REVEAL);scan();}
  function reveal(){scan();document.documentElement?.classList.add(REVEAL);clearTimeout(timer);timer=setTimeout(hide,30000);}
  function status(){scan();return {...last,revealed:!!document.documentElement?.classList.contains(REVEAL)};}
  function start(){
    if(initialized)return;initialized=true;
    // Observe the Document, not documentElement: it may not exist at document_start.
    new MutationObserver(scan).observe(document,{subtree:true,childList:true,characterData:true});
    document.addEventListener('DOMContentLoaded',scan,{once:true});
    window.addEventListener('load',scan,{once:true});
    window.addEventListener('pageshow',hide);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
    chrome.runtime.onMessage.addListener((message,_sender,reply)=>{
      if(message?.type==='ucam-hide')hide();else if(message?.type==='ucam-reveal')reveal();else if(message?.type!=='ucam-status')return;
      reply(status());
    });
    scan();
  }
  start();
})();
