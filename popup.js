'use strict';
const $ = id => document.getElementById(id);
let active, state;
async function request(type) { return chrome.tabs.sendMessage(active.id,{type}); }
function render(s) {
  state=s;
  $('status').textContent=s.revealed?'Temporarily visible':s.cgpa&&s.credit&&s.graph?'Privacy protection active':'Safety lock: dashboard hidden';
  $('cgpa').textContent=s.revealed?'Visible / unverified':!s.cgpa?'Safety locked':'Hidden';
  $('credit').textContent=s.revealed?'Visible / unverified':!s.credit?'Safety locked':'Hidden';
  $('graph').textContent=s.revealed?'Visible / unverified':!s.graph?'Safety locked':'Hidden';
  $('toggle').textContent=s.revealed?'Hide now':'Reveal for 30 seconds';
  $('toggle').disabled=false;
  $('note').textContent=s.fallback?'Unknown layout: entire dashboard hidden for safety. Reveal only in private, and report the layout if this persists.':'Hidden by default on every reload. Switching away from the tab hides results again.';
}
function unavailable(){ $('status').textContent='Open or reload the UCAM Student Home page.'; $('toggle').disabled=true; }
async function start(){ try { [active]=await chrome.tabs.query({active:true,currentWindow:true}); render(await request('ucam-status')); } catch { unavailable(); } }
$('toggle').addEventListener('click',async()=>{try{render(await request(state.revealed?'ucam-hide':'ucam-reveal'));}catch{unavailable();}});
start(); setInterval(async()=>{if(active)try{render(await request('ucam-status'));}catch{unavailable();}},1000);
