/* The page's own behaviour: menu, live 3D demos, ROI calculator, comparison, FAQ.
   Forms are in forms.js, Sophia is in sophia.js. window.THREE comes from public/assets/three.min.js. */
(function(){
"use strict";
var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function esc(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var L="/assets/logos/";
var TOOLS=[
["WhatsApp Business",""],["WhatsApp","whatsapp.svg"],["Tally",""],["Microsoft Excel","microsoft-excel.svg"],
["Google Sheets","google-sheets.svg"],["Instagram","instagram.svg"],["UPI","upi.svg"],["GST","gst.svg"],["Gmail","gmail.svg"],
["PhonePe","phonepe.svg"],["Paytm","paytm.svg"],["Razorpay","razorpay.svg"],["Shopify","shopify.svg"],
["WooCommerce","woocommerce.svg"],["Amazon","amazon.svg"],["Flipkart",""],["Shiprocket",""],
["Delhivery","delhivery.svg"],["Busy","busy.svg","wide"],["Marg","marg.svg"],["Vyapar","vyapar.svg"],["Odoo","odoo.svg"],
["Zoho","zoho.svg"],["ERPNext","erpnext.svg"],["SAP","sap.svg"],["NetSuite",""],["Dynamics 365","dynamics-365.svg"],
["Google Maps","google-maps.svg"],["Meta","meta.svg"],["Facebook","facebook.svg"],["YouTube","youtube.svg"]];
/* Tools without a logo file show their first letter. To use a logo, put the file in public/assets/logos and write its name in TOOLS. */
function logo(t){return t[1]?'<img class="'+(t[2]||"")+'" src="'+L+t[1]+'" alt="">':'<b class="logo-letter" aria-hidden="true">'+t[0].charAt(0)+'</b>'}
function chip(t){return '<span class="chip logo-chip"><span class="logo-dot">'+logo(t)+'</span><span class="chip-text">'+t[0]+'</span></span>'}
function fillMarquee(id,list){var h=list.map(chip).join("");document.getElementById(id).innerHTML=h+h}
var MARQUEE_TOOLS=TOOLS.filter(function(t){return ["WhatsApp","WhatsApp Business"].indexOf(t[0])===-1});fillMarquee("mrow1",MARQUEE_TOOLS.slice(0,14));fillMarquee("mrow2",MARQUEE_TOOLS.slice(14));
document.getElementById("footStrip").innerHTML=MARQUEE_TOOLS.slice(0,12).map(chip).join("");
/* nav */
var burger=document.getElementById("burger"),navlinks=document.getElementById("navlinks"),navEl=document.querySelector("nav");
function closeDrops(){document.querySelectorAll(".drop.open").forEach(function(d){d.classList.remove("open");d.querySelector("button").setAttribute("aria-expanded","false")})}
function closeNav(){closeDrops();navlinks.classList.remove("show");burger.setAttribute("aria-expanded","false");burger.textContent="☰"}
burger.addEventListener("click",function(e){e.stopPropagation();var open=navlinks.classList.toggle("show");
 burger.setAttribute("aria-expanded",open);burger.textContent=open?"✕":"☰";if(!open)closeDrops()});
document.querySelectorAll(".drop>button").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();
 var drop=b.parentElement,was=drop.classList.contains("open");closeDrops();
 if(!was){drop.classList.add("open");b.setAttribute("aria-expanded","true")}})});
document.addEventListener("click",function(e){if(!navEl.contains(e.target))closeNav()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var had=document.querySelector(".drop.open")||navlinks.classList.contains("show");closeNav();if(had)burger.focus()}});
function scrollToEl(el){if(el)el.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"})}
var IND_NAMES=["Garment / Factory","Warehouse","Distributor","School"],curInd=0;
function openIndustry(i){curInd=i;document.querySelectorAll(".acc-item").forEach(function(x,j){
 x.classList.toggle("open",j===i);x.querySelector(".acc-btn").setAttribute("aria-expanded",j===i)});
 var ch=document.getElementById("indChapter");
 if(ch)ch.textContent="Chapter "+(i+1)+" of 4 · "+IND_NAMES[i]}
navlinks.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(e){
 var ind=a.getAttribute("data-ind"),svc=a.getAttribute("data-svc");
 closeNav();
 if(ind!==null){e.preventDefault();openIndustry(+ind);
  setTimeout(function(){scrollToEl(document.getElementById("industries"))},60)}
 else if(svc!==null){e.preventDefault();
  setTimeout(function(){var card=document.getElementById("svc"+svc);scrollToEl(document.getElementById("services"));
   if(card){card.classList.remove("flash");void card.offsetWidth;card.classList.add("flash")}},60)}
})});
/* hero workflow */
/* hero dashboard engine lives in the rework block below */
/* counters */
var counted=false;
function runCounters(){if(counted)return;counted=true;
 document.querySelectorAll("[data-count]").forEach(function(el){var target=+el.dataset.count,suf=el.dataset.suffix||"";
  if(reduced){el.textContent=target.toLocaleString("en-IN")+suf;return}
  var t0=null;function fr(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/1500);el.textContent=Math.round(target*(0.72+0.28*(1-Math.pow(1-p,3)))).toLocaleString("en-IN")+suf;if(p<1)requestAnimationFrame(fr)}requestAnimationFrame(fr)})}
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){runCounters();io.disconnect()}})},{threshold:.25});
 var sc=document.querySelector(".scenes");if(sc)io.observe(sc)}else runCounters();
/* industries */
var IND=[
{name:"Garment / Factory",money:"Every delayed style is margin walking out of the gate. When plan, fabric and line output agree live, shipments stop slipping, and buyers stop penalising you.",
 flow:["Order on WhatsApp","Approved","Fabric reserved","Cutting & bundles","Line output","Inspection","Dispatch + GST docs"],
 tools:[1,7,6,4],mods:"Style & order plan · Cutting and bundles · Line-wise output · Inspection and defects · Fabric and trims · Shipment status"},
{name:"Warehouse",money:"Stock you cannot see is money you cannot sell. Live quantities end both stock-outs and the dead stock quietly eating your working capital.",
 flow:["Goods receipt","Bin location","Barcode scan","Pick & pack","Reorder alert","Dispatch"],
 tools:[17,16,6,7],mods:"Goods receipt · Bin and rack locations · Barcode and QR scans · Picking and packing · Reorder alerts · Stock audit"},
{name:"Distributor",money:"Outstanding hides in registers until month-end. One ledger view of orders, schemes and collections turns follow-up into a daily habit, not a quarterly panic.",
 flow:["Retailer order","Scheme applied","Route planned","Delivered","UPI collected","Ledger updated"],
 tools:[1,6,10,7],mods:"Sales orders · Purchase and suppliers · Multi-location stock · Route and dispatch · Invoices and payments · Customer ledger"},
{name:"School",money:"Fee leakage and office chaos cost more than software ever will. Admissions, attendance, fees and transport in one system gives parents answers before they call.",
 flow:["Admission","Attendance","Fee due","Reminder sent","UPI paid","Receipt issued"],
 tools:[1,6,4,8],mods:"Admissions · Attendance · Fees and receipts · Timetable · Transport · Parent communication"}];
document.getElementById("indAcc").innerHTML=IND.map(function(d,i){
 return '<div class="acc-item'+(i===0?" open":"")+'"><button class="acc-btn" aria-expanded="'+(i===0)+'"><h3>'+d.name+'</h3><span class="plus">+</span></button>'+
 '<div class="acc-body"><div class="acc-inner"><p style="max-width:720px">'+d.money+'</p><div class="flow">'+d.flow.map(function(f){return '<span class="fstep">'+f+'</span>'}).join('<span class="arr">→</span>')+'</div>'+
 '<p style="font-size:14px"><b style="color:var(--aub)">Modules:</b> '+d.mods+'</p>'+
 '<div class="toolcluster"><small>Connects with</small>'+d.tools.map(function(t){return chip(TOOLS[t])}).join("")+'</div></div></div></div>'}).join("");
document.querySelectorAll(".acc-btn").forEach(function(b){b.addEventListener("click",function(){
 var item=b.parentElement,was=item.classList.contains("open");
 document.querySelectorAll(".acc-item").forEach(function(x){x.classList.remove("open");x.querySelector(".acc-btn").setAttribute("aria-expanded","false")});
 if(!was){item.classList.add("open");b.setAttribute("aria-expanded","true")}} )});
/* bento modules */
var MODS=[
["Production","Capacity, line planning, WIP and plan-vs-actual, delivery risk visible while there is still time to fix it.","Line 3 is 6% behind plan → suggested fix: move 900 pieces to Line 5 (example)."],
["Inventory","Material planning, stock movement and purchase triggers. Reorder before the godown surprises you.","Fabric for style 4418 hits reorder level Thursday (example)."],
["Quality","Inspection checklists, defects and CAPA with full traceability from bundle to buyer.","Defect rate on Line 2 down this week; top cause: stitching (example)."],
["Approvals","Digital approval chains with escalation rules and a complete audit trail.","3 approvals waiting · oldest 2 hours · auto-escalates at 4 (example)."],
["Reports","Role-based dashboards and scheduled MIS. Owners see money; supervisors see the floor.","Morning report sent 8:00 AM: output, dispatch, collections (example)."]];
var modTabs=document.getElementById("modTabs"),modView=document.getElementById("modView"),bars=document.getElementById("bars");
function showMod(i){modTabs.querySelectorAll(".tab").forEach(function(t,j){t.classList.toggle("on",i===j)});
 modView.innerHTML="<h3>"+MODS[i][0]+"</h3><p style='font-size:14.5px;margin:8px 0'>"+MODS[i][1]+"</p><p style='font-size:14px;margin:0'><b style='color:#92400E'>Sophia:</b> "+MODS[i][2]+"</p>";
 var hs=[38,55,47,70,62,88,76,95];bars.innerHTML=hs.map(function(h){return '<div class="bar" style="height:'+(reduced?h:12)+'%"></div>'}).join("");
 if(!reduced)requestAnimationFrame(function(){bars.querySelectorAll(".bar").forEach(function(b,j){b.style.height=hs[j]+"%"})})}
modTabs.innerHTML=MODS.map(function(m,i){return '<button class="tab" data-i="'+i+'">'+m[0]+"</button>"}).join("");
modTabs.querySelectorAll(".tab").forEach(function(t){t.addEventListener("click",function(){showMod(+t.dataset.i)})});showMod(0);
document.querySelectorAll(".spot").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect();
 c.style.setProperty("--mx",((e.clientX-r.left)/r.width*100)+"%");c.style.setProperty("--my",((e.clientY-r.top)/r.height*100)+"%")})});
/* services */
var SVC=[["⬢","Custom ERP","Web and mobile ERP shaped around your exact workflow, orders, production, stock, quality, dispatch, fees, not a template you must bend around.","Built for your floor"],
["✦","AI Automation","AI reads orders, bills and questions, drafts the entry, and chases the follow-up. Your team approves what matters.","Typing & chasing, handled"],
["◉","Sophia Assistant","The on-site and in-system assistant who scopes enquiries, answers from live data, and reminds the right person in time.","Answers in seconds"],
["⇄","Integrations","Works alongside your accounting, chat, sheets, payment and shipping tools, connect, don’t rip and replace.","Keep what works"],
["◎","Free Blueprint / Readiness Audit","A written map of your workflow, leak points and build sequence. Free, and yours to keep whoever builds it.","Start here"],
["◆","First Module","One fixed-scope module for the workflow that hurts most. Live, adopted, measured, then we layer on.","Predictable cost"],
["⬣","Enterprise Custom Layers","Custom screens and flows alongside SAP, Dynamics or NetSuite where generic interfaces slow your operation down.","Alongside your core"],
["⚖","Honest Scope","If generic software fits you, we say so. If one module is enough, we sell one module. That is the whole sales strategy.","No overselling"]];
document.getElementById("svcGrid").innerHTML=SVC.map(function(s){
 return '<article class="svc glass" id="svc'+arguments[1]+'"><div class="ic">'+s[0]+'</div><h3>'+s[1]+'</h3><p>'+s[2]+'</p><p class="out">'+s[3]+'</p></article>'}).join("");
/* before/after */
var ba=document.getElementById("ba"),baRange=document.getElementById("baRange"),baAuto=!reduced,baDir=1,baVal=50;
function setBa(v){baVal=v;ba.style.setProperty("--split",v+"%");baRange.value=v}
baRange.addEventListener("input",function(){baAuto=false;setBa(+baRange.value)});
var baSeen=false;if("IntersectionObserver" in window)new IntersectionObserver(function(es){baSeen=es[es.length-1].isIntersecting}).observe(document.getElementById("ba"));
if(!reduced)setInterval(function(){if(!baAuto||!baSeen||document.hidden)return;baVal+=baDir*0.32;if(baVal>84||baVal<16)baDir*=-1;setBa(baVal)},30);
setBa(50);
/* tool pickers */
var PICK=[1,3,2,4,0,5,6,11,12];
function pickerHTML(){return PICK.map(function(t){var tool=TOOLS[t];
 return '<label class="pick"><input type="checkbox" value="'+tool[0]+'"><span><span class="logo-dot">'+logo(tool)+'</span><span class="chip-text">'+tool[0]+'</span></span></label>'}).join("")+
 '<label class="pick"><input type="checkbox" value="Other"><span><span class="logo-dot" aria-hidden="true">+</span><span class="chip-text">Other</span></span></label>'}
document.getElementById("roiTools").innerHTML=pickerHTML();
document.getElementById("demoTools").innerHTML=pickerHTML();
/* ROI */
var IND_LABEL={garment:"garment / factory",warehouse:"warehouse",distributor:"distributor",school:"school"};
function inr(n){return "₹"+Math.round(n).toLocaleString("en-IN")}
function roi(){var people=+document.getElementById("roiPeople").value,hours=+document.getElementById("roiHours").value,
 cost=+document.getElementById("roiCost").value||0,ind=document.getElementById("roiInd").value;
 document.getElementById("roiPeopleVal").textContent=people;document.getElementById("roiHoursVal").textContent=hours;
 var weekly=people*hours,monthlyHrs=weekly*4.33,hourly=cost/(26*8),monthlyCost=monthlyHrs*hourly;
 document.getElementById("roiBig").textContent=inr(monthlyCost*0.4)+" / month";
 document.getElementById("roiSub").textContent="Typical scenario value of chase-time removed for a "+IND_LABEL[ind]+" team of "+people+", about "+Math.round(monthlyHrs*0.4)+" hours a month back.";
 document.getElementById("band25").textContent=inr(monthlyCost*0.25);
 document.getElementById("band40").textContent=inr(monthlyCost*0.4);
 document.getElementById("band55").textContent=inr(monthlyCost*0.55);
 var picked=[].slice.call(document.querySelectorAll("#roiTools input:checked")).map(function(i){return i.value});
 document.getElementById("roiAssump").textContent="Assumptions: "+people+" people × "+hours+" hrs/week chasing = "+weekly+" hrs/week ("+Math.round(monthlyHrs)+" hrs/month), valued at "+inr(hourly)+"/hour from your "+inr(cost)+"/month input (26 days × 8 hrs). Scenarios remove 25% / 40% / 55% of that chase-time only, error, delay and stock costs are not counted."+(picked.length?" Tools you selected: "+picked.join(", ")+".":" Select your current tools to personalise this.")}
["roiInd","roiPeople","roiHours","roiCost"].forEach(function(id){document.getElementById(id).addEventListener("input",roi)});
document.getElementById("roiTools").addEventListener("change",roi);roi();
/* compare */
var CMP=[
{label:"vs Tally + Excel + WhatsApp",them:'<span class="chip logo-chip"><span class="logo-dot"><b class="logo-letter" aria-hidden="true">T</b></span><span class="chip-text">Tally</span></span><span aria-hidden="true">+</span><span class="chip logo-chip"><span class="logo-dot"><img src="'+L+'microsoft-excel.svg" alt=""></span><span class="chip-text">Excel</span></span><span aria-hidden="true">+</span><span class="chip logo-chip"><span class="logo-dot"><img src="'+L+'whatsapp.svg" alt=""></span><span class="chip-text">WhatsApp</span></span>',
 rows:[["Where truth lives","Three places, none complete","One live system, every screen agrees"],
 ["Order to dispatch","Threads, sheets, phone calls","One flow with owners and deadlines"],
 ["Stock accuracy","Counted by walking the godown","Updated by every scan"],
 ["Approvals","Wait for a person to notice","Chains with automatic escalation"],
 ["When it is enough","Tiny teams, few orders, honestly fine","When chasing costs more than software"]]},
{label:"vs Odoo / Zoho",them:'<span class="chip logo-chip"><span class="logo-dot"><img src="'+L+'odoo.svg" alt=""></span><span class="chip-text">Odoo</span></span><span aria-hidden="true">/</span><span class="chip logo-chip"><span class="logo-dot"><img src="'+L+'zoho.svg" alt=""></span><span class="chip-text">Zoho</span></span>',
 rows:[["Fit to your workflow","You adapt to the template","Built around your floor’s exact flow"],
 ["Garment / school specifics","Generic modules, workarounds","Style-to-shipment, fees-to-transport native"],
 ["WhatsApp-first operations","Add-ons and integrations","Order intake designed WhatsApp-first"],
 ["Cost shape","Per-user licences forever","Build cost, then your system"],
 ["When it is enough","Standard processes, standard needs","When your process is your advantage"]]},
{label:"vs NetSuite / SAP",them:'<span class="chip logo-chip"><span class="logo-dot"><b class="logo-letter" aria-hidden="true">N</b></span><span class="chip-text">NetSuite</span></span><span aria-hidden="true">/</span><span class="chip logo-chip"><span class="logo-dot"><img src="'+L+'sap.svg" alt=""></span><span class="chip-text">SAP</span></span>',
 rows:[["Scale","Built for global enterprise","Built for your operation’s real size"],
 ["Implementation","Months to years, consultants","First module in weeks, floor-trained"],
 ["Floor usability","Powerful, heavy screens","Simple screens your team opens daily"],
 ["Custom layers","Possible, expensive","Our core craft, alongside your core"],
 ["When it is enough","Multi-country, complex compliance","When enterprise weight slows you down"]]}];
var cmpTabs=document.getElementById("cmpTabs"),cmpTable=document.getElementById("cmpTable");
function showCmp(i){cmpTabs.querySelectorAll(".tab").forEach(function(t,j){t.classList.toggle("on",i===j)});
 var c=CMP[i];
 cmpTable.innerHTML='<div class="crow head"><div>What matters</div><div class="them-head">'+c.them+'</div><div class="ours">✦ Custom ERP with us</div></div>'+
 c.rows.map(function(r){return '<div class="crow"><div class="feat">'+r[0]+'</div><div class="them" data-label="Alternative">'+r[1]+'</div><div class="ours" data-label="Custom ERP with us">'+r[2]+'</div></div>'}).join("")}
cmpTabs.innerHTML=CMP.map(function(c,i){return '<button class="tab" data-i="'+i+'">'+c.label+"</button>"}).join("");
cmpTabs.querySelectorAll(".tab").forEach(function(t){t.addEventListener("click",function(){showCmp(+t.dataset.i)})});showCmp(0);
/* FAQ */
var FAQ=[["We already use Tally. Do we have to replace it?","Usually not. Tally stays for accounting while the ERP runs operations, orders, stock, production, dispatch, and the two work alongside each other. Ripping out what works is rarely the right first move."],
["How long until the first module is live?","The first fixed-scope module is designed to go live in weeks, not quarters, because it covers one painful workflow end to end. Your free blueprint gives the exact sequence and effort before you commit to anything."],
["Our team is not tech-savvy. Will they use it?","Screens are designed for the floor: big taps, local language where it helps, WhatsApp-first intake. Training happens on your floor with your real orders, and adoption is measured before we build more."],
["What does it cost?","We don’t publish invented prices for custom work. The blueprint is free; the first module is fixed-scope with cost agreed in writing upfront; larger systems are scoped per operation. You always know the number before work starts."],
["Is Sophia a real person?","No, Sophia is our brand mascot and AI assistant. She drafts entries, answers from your data and chases follow-ups, while your team approves anything that matters."],
["Can it work for a school as well as a factory?","Yes, the foundation (people, approvals, payments, communication) is shared, and modules are shaped per industry: fees and transport for schools, bundles and lines for garment units."],
["What if generic software is enough for us?","Then we’ll tell you on the demo call, and the blueprint will show why. Selling a custom system to a team a template fits would waste your money and our reputation."],
["How do partnerships work?","Paid partnerships are evaluated on audience fit and format. Send the evaluation form and our plan is a reply within 48 hours, with a media kit available on request."]];
document.getElementById("faqList").innerHTML=FAQ.map(function(f){
 return '<div class="faq-item glass"><button aria-expanded="false">'+f[0]+'<span style="margin-left:auto">＋</span></button><div class="a"><div>'+f[1]+"</div></div></div>"}).join("");
document.querySelectorAll(".faq-item button").forEach(function(b){b.addEventListener("click",function(){
 var item=b.parentElement,was=item.classList.contains("open");
 document.querySelectorAll(".faq-item").forEach(function(x){x.classList.remove("open");x.querySelector("button").setAttribute("aria-expanded","false")});
 if(!was){item.classList.add("open");b.setAttribute("aria-expanded","true")}} )});
/* ===== live systems showcase ===== */
(function(){
var stages=[
 {name:"Order received",cam:0,feed:"<b>WhatsApp order read.</b> 500 navy polo tees drafted into the ERP, stock checked.",sophia:"New order drafted from WhatsApp and stock-checked. One tap from you and planning starts."},
 {name:"Planned",cam:0,feed:"<b>Plan locked.</b> Fabric reserved, Line 2 booked, dispatch date promised.",sophia:"Plan is locked. Fabric is reserved and Line 2 is booked against this order."},
 {name:"Cutting",cam:1,feed:"<b>Cutting scanned.</b> Bundles created with sizes M and L, wastage within limit.",sophia:"Cutting is done and bundles are tagged. Nothing is waiting on a register entry."},
 {name:"Sewing · Line 2",cam:2,feed:"<b>Line 2 output updated</b> from bundle scans. Plan versus actual, live.",sophia:"Line 2 is on plan. I have reminded the trims supplier and drafted the dispatch papers."},
 {name:"Quality check",cam:3,feed:"<b>Inspection running.</b> Defects logged by cause, rework routed back to the line.",sophia:"Quality pass is holding. Two bundles went back for rework with the cause noted."},
 {name:"Packing & dispatch",cam:4,feed:"<b>Dispatch ready.</b> GST e-invoice and e-way bill drafted, customer told the date.",sophia:"Dispatch papers are drafted for your approval. The customer already knows the date."}];
var orders=["Order #4471 · Navy polo tees · 500 pcs","Order #4472 · Maroon kurtis · 800 pcs","Order #4473 · School uniforms · 1,200 pcs","Order #4474 · Teal salwar sets · 650 pcs"];
var cams=[
 {name:"Camera · Overview",x:50,y:50,s:1},
 {name:"Camera · Fabric and cutting",x:13,y:58,s:1.9},
 {name:"Camera · Sewing Line 2",x:42,y:62,s:1.9},
 {name:"Camera · Quality and warehouse racks",x:74,y:32,s:1.8},
 {name:"Camera · Dispatch aisle",x:87,y:74,s:1.8}];
var stageI=3,orderI=0,pieces=1240,cartons=482,plan=96,qual=98,clockMin=11*60+42;
var camI=0,zoom=1,panX=null,panY=null,paused=reduced,visible=false,timer=null,userCamUntil=0;
var camName=document.getElementById("camName");
var stagesEl=document.getElementById("liveStages"),feedEl=document.getElementById("liveFeed");
stagesEl.innerHTML=stages.map(function(st,i){return '<button type="button" class="lstg" data-i="'+i+'">'+st.name+"</button>"}).join("");
function applyCam(){var c=cams[camI];
 if(window.__factorySetCam)window.__factorySetCam(camI,zoom);
 camName.textContent=c.name+(zoom!==1?" · "+Math.round(zoom*100)+"% zoom":"")}
function applyCamName(){var c=cams[camI];camName.textContent=c.name+(zoom!==1?" · "+Math.round(zoom*100)+"% zoom":"")}
function goCam(i,user){camI=(i+cams.length)%cams.length;panX=panY=null;applyCam();
 if(user)userCamUntil=Date.now()+14000}
document.getElementById("camPrev").addEventListener("click",function(){goCam(camI-1,true)});
document.getElementById("camNext").addEventListener("click",function(){goCam(camI+1,true)});
document.getElementById("camIn").addEventListener("click",function(){zoom=Math.min(2.2,zoom*1.25);userCamUntil=Date.now()+14000;if(window.__factoryZoom)window.__factoryZoom(zoom);applyCamName()});
document.getElementById("camOut").addEventListener("click",function(){zoom=Math.max(0.6,zoom/1.25);userCamUntil=Date.now()+14000;if(window.__factoryZoom)window.__factoryZoom(zoom);applyCamName()});
document.getElementById("camReset").addEventListener("click",function(){zoom=1;goCam(0,true)});
/* drag to pan */
var camBox=document.getElementById("camBox"),drag=null;
camBox.addEventListener("pointerdown",function(e){if(e.target.closest(".cam-btns"))return;
 drag={x:e.clientX,y:e.clientY};
 camBox.setPointerCapture(e.pointerId)});
camBox.addEventListener("pointermove",function(e){if(!drag)return;
 var dx=(e.clientX-drag.x)/Math.max(1,camBox.clientWidth);
 var dy=(e.clientY-drag.y)/Math.max(1,camBox.clientHeight);
 userCamUntil=Date.now()+14000;
 if(window.__factoryPan)window.__factoryPan(dx*1.6,dy*1.1)});
["pointerup","pointercancel"].forEach(function(ev){camBox.addEventListener(ev,function(){drag=null})});
function fmtClock(m){var h=Math.floor(m/60)%24,mm=m%60,ap=h>=12?"PM":"AM";h=h%12||12;
 return h+":"+(mm<10?"0":"")+mm+" "+ap}
function setKpi(id,val){var el=document.getElementById(id);if(el.textContent!==val){el.textContent=val;
 el.classList.remove("tick");void el.offsetWidth;el.classList.add("tick")}}
var feedColors=["#22C55E","#7C3AED","#B45309","#22C55E","#E8C47A","#5B21B6"];
function pushFeed(html,i){var li=document.createElement("li");
 li.innerHTML='<span class="fdot" style="background:'+feedColors[i%feedColors.length]+'"></span><span>'+html+"</span>";
 feedEl.insertBefore(li,feedEl.firstChild);
 while(feedEl.children.length>3)feedEl.removeChild(feedEl.lastChild)}
function renderStage(moveCam){
 stagesEl.querySelectorAll(".lstg").forEach(function(b,i){
  b.classList.toggle("on",i===stageI);b.classList.toggle("done",i<stageI)});
 document.getElementById("liveStageName").textContent=stages[stageI].name;
 document.getElementById("liveFill").style.width=Math.round((stageI+1)/stages.length*100)+"%";
 document.getElementById("liveOrder").textContent=orders[orderI];
 document.getElementById("liveSophia").textContent=stages[stageI].sophia;
 var alertEl=document.getElementById("liveAlert");
 if(stageI===3){alertEl.className="live-alert show";
  alertEl.innerHTML="<b>Bottleneck spotted:</b> Line 3 is behind plan and style 4418 risks its dispatch date. Watch the system solve it."}
 else if(stageI===4){alertEl.className="live-alert show resolved";
  alertEl.innerHTML="<b>Solved live:</b> ERP rebalanced 900 pieces to Line 5, quality is checking the moved bundles, dispatch date is safe again."}
 else{alertEl.className="live-alert"}
 if(moveCam&&Date.now()>userCamUntil&&!reduced)goCam(stages[stageI].cam,false)}
stagesEl.querySelectorAll(".lstg").forEach(function(b){b.addEventListener("click",function(){
 stageI=+b.dataset.i;pushFeed(stages[stageI].feed,stageI);renderStage(true)})});
var tickN=0;
function tick(){tickN++;
 if(window.__livePinMode&&window.__livePinMode()){
  pieces+=7+(tickN*5)%12;clockMin+=4;
  setKpi("kPieces",pieces.toLocaleString("en-IN"));
  document.getElementById("liveClock").textContent=fmtClock(clockMin);
  document.querySelectorAll("[data-live-inc]").forEach(function(el){
   var v=+el.dataset.liveVal+(+el.dataset.liveInc);el.dataset.liveVal=v;
   el.textContent=v.toLocaleString("en-IN")+(el.dataset.liveSuffix||"")});
  document.querySelectorAll("[data-live-bar]").forEach(function(el){
   var v=+el.dataset.liveBar;v=v>=92?46:v+9;el.dataset.liveBar=v;el.style.width=v+"%"});
  return}
 stageI++;
 if(stageI>=stages.length){stageI=0;orderI=(orderI+1)%orders.length;cartons+=12;
  pushFeed("<b>Order dispatched.</b> Next order pulled into planning automatically.",5)}
 pieces+=7+(tickN*5)%12;
 plan=Math.max(91,Math.min(99,plan+((tickN%3)-1)));
 qual=Math.max(96,Math.min(99,qual+((tickN%4===0)?-1:(tickN%2))));
 clockMin+=4;
 setKpi("kPieces",pieces.toLocaleString("en-IN"));
 setKpi("kPlan",plan+"%");setKpi("kQuality",qual+"%");
 setKpi("kCartons",cartons.toLocaleString("en-IN"));
 document.getElementById("liveClock").textContent=fmtClock(clockMin);
 pushFeed(stages[stageI].feed,stageI);
 renderStage(true);
 /* simultaneous panels */
 document.querySelectorAll("[data-live-inc]").forEach(function(el){
  var v=+el.dataset.liveVal+(+el.dataset.liveInc);el.dataset.liveVal=v;
  el.textContent=v.toLocaleString("en-IN")+(el.dataset.liveSuffix||"")});
 document.querySelectorAll("[data-live-bar]").forEach(function(el){
  var v=+el.dataset.liveBar;v=v>=92?46:v+9;el.dataset.liveBar=v;el.style.width=v+"%"});
 document.querySelectorAll("[data-live-status]").forEach(function(el){
  var opts=el.dataset.liveStatus.split("|");
  el.textContent=opts[tickN%opts.length]});
}
document.querySelectorAll("[data-live-bar]").forEach(function(el){el.style.width=el.dataset.liveBar+"%"});
var tickerItems=["<b>Line 2</b> 96% of plan","<b>Warehouse</b> 482 cartons out","<b>Distributor</b> 316 orders today","<b>Quality</b> 98% pass","<b>Dispatch</b> e-way bills drafted","<b>Collections</b> UPI matched automatically","Example data, real workflow"];
var th=tickerItems.map(function(t){return "<span>"+t+"</span>"}).join("");
document.getElementById("tickerRow").innerHTML=th+th;
pushFeed(stages[2].feed,2);pushFeed(stages[3].feed,3);
renderStage(false);applyCam();
var pauseBtn=document.getElementById("livePause");
function syncTimer(){if(timer){clearInterval(timer);timer=null}
 if(visible&&!paused&&!reduced)timer=setInterval(tick,2600)}
if(reduced){pauseBtn.textContent="Live demo paused for reduced motion";pauseBtn.disabled=true}
pauseBtn.addEventListener("click",function(){paused=!paused;
 pauseBtn.textContent=paused?"Play live demo":"Pause live demo";syncTimer();
 if(window.__factoryPause)window.__factoryPause(paused)});
if("IntersectionObserver" in window){
 new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;syncTimer()})},{threshold:.12})
  .observe(document.getElementById("liveConsole"));
}else{visible=true;syncTimer()}
/* scroll flyover: pinned console, camera interpolates shot to shot */
var pinMQ=window.matchMedia("(min-width: 981px)");
var pinMode=false;
function setPin(){pinMode=pinMQ.matches&&!reduced;
 document.body.classList.toggle("no-pin",!pinMode)}
setPin();if(pinMQ.addEventListener)pinMQ.addEventListener("change",setPin);
window.__livePinMode=function(){return pinMode};
var scrollWrap=document.getElementById("liveScroll"),camBoxEl=document.getElementById("camBox");
function onScrollFly(){
 if(!pinMode)return;
 var r=scrollWrap.getBoundingClientRect();
 var total=scrollWrap.offsetHeight-window.innerHeight;
 if(total<=0)return;
 var prog=Math.max(0,Math.min(1,-r.top/total));
 if(r.bottom<0||r.top>window.innerHeight)return;
 var pos=prog*(stages.length-1),i=Math.min(stages.length-2,Math.floor(pos)),f=pos-i;
 var a=cams[stages[i].cam],b=cams[stages[i+1].cam];
 if(Date.now()>userCamUntil){
  var camPos=prog*(cams.length-1);
  if(window.__factoryScroll)window.__factoryScroll(camPos);
  camName.textContent=cams[Math.round(camPos)].name;
 }
 var target=Math.round(pos);
 if(target!==stageI){stageI=target;pushFeed(stages[stageI].feed,stageI);renderStage(false)}
}
window.addEventListener("scroll",onScrollFly,{passive:true});
onScrollFly();
})();
/* industry chapter arrows */
(function(){
 var prev=document.getElementById("indPrev"),next=document.getElementById("indNext");
 if(!prev||!next)return;
 function go(d){var i=(curInd+d+4)%4;openIndustry(i);
  document.getElementById("indAcc").scrollIntoView({behavior:reduced?"auto":"smooth",block:"nearest"})}
 prev.addEventListener("click",function(){go(-1)});
 next.addEventListener("click",function(){go(1)});
})();
/* subtle mouse parallax, desktop pointers only */
if(!reduced&&window.matchMedia("(pointer: fine)").matches){
 var heroGrid=document.querySelector(".hero-grid");
 if(heroGrid){heroGrid.addEventListener("pointermove",function(e){
  var r=heroGrid.getBoundingClientRect();
  var dx=(e.clientX-r.left)/r.width-0.5,dy=(e.clientY-r.top)/r.height-0.5;
  var panel=heroGrid.querySelector(".panel-wrap");
  if(panel)panel.style.transform="translate("+(dx*10)+"px,"+(dy*8)+"px)";
 });
 heroGrid.addEventListener("pointerleave",function(){
  var panel=heroGrid.querySelector(".panel-wrap");
  if(panel)panel.style.transform=""});}
}
/* decorative CSS animations rest while their section is off screen */
(function(){
 if(!("IntersectionObserver" in window))return;
 var rest=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle("resting",!e.isIntersecting)})},{rootMargin:"80px 0px"});
 document.querySelectorAll("header.hero,main section").forEach(function(el){rest.observe(el)});
})();
/* ===== scroll reveal ===== */
if(!reduced&&"IntersectionObserver" in window){
 var revealEls=document.querySelectorAll(".sec-head,.svc,.work-card,.pstep,.scene,.live-console,.acc,.bento .card,.ba,.formcard,.result,.faq-item,.chatbox,.layers");
 var rio=new IntersectionObserver(function(es){es.forEach(function(e){
  if(e.isIntersecting){e.target.classList.add("in");rio.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -40px 0px"});
 revealEls.forEach(function(el,i){el.classList.add("reveal");
  el.style.transitionDelay=((i%4)*70)+"ms";rio.observe(el)});
 function revealNear(){revealEls.forEach(function(el){
  if(el.getBoundingClientRect().top<window.innerHeight*0.95){el.classList.add("in");rio.unobserve(el)}})}
 window.addEventListener("scroll",revealNear,{passive:true});
 window.addEventListener("resize",revealNear);
 window.addEventListener("hashchange",function(){setTimeout(revealNear,80)});
 revealNear();
 /* safety: never leave content hidden if observer or capture misses it */
 setTimeout(function(){revealEls.forEach(function(el){el.classList.add("in")})},1600);
}

/* ===== ERP functions live tour ===== */
(function(){
var F=[
{name:"Inventory",cam:"Camera · Warehouse aisle",pin:"Live stock",x:50,y:42,
 desc:"Every scan updates stock instantly. The godown, the office and the sales team finally read the same number, and reorder alerts fire before you run out.",
 kpis:[[12840,"units in stock",14],["96%","stock accuracy"],["7","reorder alerts"],["3","godowns synced"]],
 feed:["<b>Bundle scan received.</b> Navy fabric stock updated across all godowns.","<b>Reorder alert:</b> trims for style 4418 hit reorder level, purchase drafted.","<b>Stock audit:</b> aisle 4 counted, variance within limit."],
 status:"Syncing stock"},
{name:"Production",cam:"Camera · Sewing Line 2",pin:"Line 2 output",x:42,y:62,
 desc:"Plan versus actual while the shift runs. A slipping line flags itself early, and the system suggests where to move pieces before the dispatch date is at risk.",
 kpis:[[1269,"pieces sewn today",11],["96%","plan achieved"],["6","lines running"],["2","styles at risk"]],
 feed:["<b>Line 2 output updated</b> from bundle scans, plan versus actual live.","<b>Bottleneck solved:</b> 900 pieces rebalanced to Line 5 automatically.","<b>Cutting done:</b> bundles tagged for sizes M and L."],
 status:"Balancing lines"},
{name:"Orders",cam:"Camera · Order desk",pin:"Order intake",x:50,y:45,
 desc:"Orders arriving on chat, calls and email get read, drafted, stock-checked and sent for one-tap approval. Nothing waits buried in a thread.",
 kpis:[[316,"orders today",3],["12","awaiting approval"],["98%","drafted by AI"],["4 min","average approval"]],
 feed:["<b>New order read</b> from a customer message, draft ready for approval.","<b>Stock checked:</b> all sizes available, dispatch date promised.","<b>Approval done</b> in one tap, production plan updated."],
 status:"Drafting orders"},
{name:"Purchase",cam:"Camera · Goods receipt",pin:"Goods receipt",x:68,y:55,
 desc:"Purchase orders follow stock levels and production plans. Goods receipt, quality check and supplier bills match themselves, so payments stop leaking.",
 kpis:[[48,"open purchase orders",1],["9","deliveries due today"],["100%","bills matched"],["2","suppliers reminded"]],
 feed:["<b>Goods received:</b> fabric lot checked and binned, stock live.","<b>Supplier reminded</b> about Thursday trims delivery.","<b>Bill matched</b> against order and receipt, ready to pay."],
 status:"Matching bills"},
{name:"Sales",cam:"Camera · Sales desk",pin:"Retailer orders",x:38,y:50,
 desc:"Retailer orders, schemes and price lists in one flow. Sales sees live stock and outstanding before promising, so commitments stay honest.",
 kpis:[[316,"orders today",3],["42","routes planned"],["18","schemes applied"],["7","payments pending"]],
 feed:["<b>Scheme applied</b> automatically on a retailer order.","<b>Route planned:</b> 42 deliveries sequenced by area.","<b>Outstanding flagged</b> before a new order was confirmed."],
 status:"Planning routes"},
{name:"Accounts & GST",cam:"Camera · Accounts desk",pin:"GST invoicing",x:62,y:48,
 desc:"GST e-invoices and e-way bills drafted from dispatch data, payments matched to invoices, and month-end stops being a three-day matching marathon.",
 kpis:[[482,"invoices this month",2],["100%","e-invoices drafted"],["96%","payments matched"],["0","manual entries"]],
 feed:["<b>E-invoice drafted</b> from dispatch data, ready for approval.","<b>UPI payment matched</b> to invoice automatically.","<b>E-way bill generated</b> for the loaded vehicle."],
 status:"Drafting GST docs"},
{name:"HR & Attendance",cam:"Camera · Shift start",pin:"Attendance live",x:30,y:55,
 desc:"Attendance, shifts and piece-rate output connect to payroll. Supervisors see who is on which line, and wages stop depending on end-of-month registers.",
 kpis:[[214,"present today",1],["6","lines staffed"],["3","on leave"],["100%","payroll inputs ready"]],
 feed:["<b>Shift attendance closed:</b> Line 4 fully staffed.","<b>Piece-rate output</b> linked to today's bundle scans.","<b>Leave approved,</b> replacement suggested from Line 1."],
 status:"Closing attendance"},
{name:"Dispatch",cam:"Camera · Dispatch bay",pin:"Loading now",x:80,y:65,
 desc:"Pick, pack, label and load with scans at every step. Customers get told the date before they ask, and the vehicle leaves with papers already drafted.",
 kpis:[[482,"cartons dispatched",4],["18","vehicles loaded"],["99%","pick accuracy"],["5","loading now"]],
 feed:["<b>Vehicle loaded:</b> 64 cartons scanned and sealed.","<b>Customer notified</b> with dispatch date and papers.","<b>Pick list completed</b> with zero variance."],
 status:"Loading vehicles"},
{name:"Reports & Approvals",cam:"Camera · Owner view",pin:"Morning report",x:50,y:40,
 desc:"Owners see money, supervisors see the floor. Approvals move in chains with escalation, and the morning report lands before the first chai would have.",
 kpis:[[3,"approvals waiting",0],["8:00 AM","morning report"],["12","live dashboards"],["0","stuck beyond 4 hrs"]],
 feed:["<b>Morning report sent:</b> output, dispatch and collections.","<b>Approval escalated</b> after 4 hours, owner notified.","<b>Owner view updated:</b> cash position live."],
 status:"Sending reports"}];
var i=0,tickN=0,visible=false,timer=null,zoomFlip=false;
var chips=document.getElementById("fnChips");
var FN_ICONS=["▦","✂","✉","⇪","₹","GST","◉","➤","◎"];
var FN_GRADS=["linear-gradient(150deg,#3B123F,#5B21B6 58%,#0F766E)","linear-gradient(150deg,#3B123F,#7F1D3A 58%,#B45309)","linear-gradient(150deg,#3B123F,#5B21B6 58%,#2563EB)","linear-gradient(150deg,#3B123F,#0F766E 58%,#5B21B6)","linear-gradient(150deg,#3B123F,#B45309 58%,#7C3AED)","linear-gradient(150deg,#2A0B2E,#5B21B6 58%,#B45309)","linear-gradient(150deg,#3B123F,#7C3AED 58%,#DB2777)","linear-gradient(150deg,#3B123F,#0F766E 58%,#B45309)","linear-gradient(150deg,#2A0B2E,#7C3AED 58%,#E8C47A)"];
var fnBarsEl=document.getElementById("fnBars");
if(fnBarsEl){var bh="";for(var bi=0;bi<12;bi++)bh+="<i></i>";fnBarsEl.innerHTML=bh}
chips.innerHTML=F.map(function(f,j){return '<button type="button" class="fn-chip" data-i="'+j+'">'+f.name+"</button>"}).join("");
var fnBoard=document.getElementById("fnBoard"),fnZoomed=true,fnPaused=false;
if(fnBoard)fnBoard.innerHTML=F.map(function(f,j){
 var arrow=j===F.length-1?"✓":(j%3===2?"↓":"→");
 var bars="";for(var b=0;b<5;b++)bars+='<i style="height:'+(34+((j*19+b*23)%58))+'%;animation-delay:-'+(b*0.45)+'s"></i>';
 return '<div class="fn-panel" data-panel="'+j+'"><div class="fn-panel-head"><span class="fn-panel-ic">'+FN_ICONS[j]+'</span><b>'+f.name+'</b><span class="fn-panel-dot"></span></div>'+
 '<div class="fn-panel-kpi"><b data-panel-kpi="'+j+'">'+(typeof f.kpis[0][0]==="number"?f.kpis[0][0].toLocaleString("en-IN"):f.kpis[0][0])+'</b><span>'+f.kpis[0][1]+'</span></div>'+
 '<div class="fn-panel-bars">'+bars+'</div><div class="fn-panel-status">'+f.status+'</div><span class="fn-panel-arrow" aria-hidden="true">'+arrow+'</span></div>'}).join("");
function fnCamera(){
 if(!fnBoard)return;
 var col=i%3,row=Math.floor(i/3),scale=fnZoomed?1.82:1;
 var drift=fnZoomed?(zoomFlip?1.1:-1.1):0;
 var tx=fnZoomed?(-scale*(col-1)/3*100+drift):0;
 var ty=fnZoomed?(-scale*(row-1)/3*100-drift*0.6):0;
 fnBoard.style.transform="translate("+tx+"%, "+ty+"%) scale("+scale+")";
 fnBoard.querySelectorAll(".fn-panel").forEach(function(pn,j){pn.classList.toggle("on",j===i)});
}
function render(){
 var f=F[i];
 document.getElementById("fnCount").textContent="Function "+(i+1)+" of "+F.length;
 document.getElementById("fnName").textContent=f.name;
 document.getElementById("fnDesc").textContent=f.desc;
 document.getElementById("fnCamName").textContent=f.cam;
 document.getElementById("fnStatus").textContent=f.status;
 var tile=document.getElementById("fnTileName");if(tile)tile.textContent=f.name;
 var icon=document.getElementById("fnIcon");if(icon)icon.textContent=FN_ICONS[i];
 var visual=document.getElementById("fnVisual");if(visual)visual.style.background=FN_GRADS[i];
 var c1=document.getElementById("fnChip1");if(c1)c1.textContent=f.pin;
 var c3=document.getElementById("fnChip3");if(c3)c3.textContent=f.kpis[0][1];
 fnCamera();
 if(fnBarsEl)[].forEach.call(fnBarsEl.children,function(b,j){b.style.height=(24+((i*17+j*23)%68))+"%"});
 chips.querySelectorAll(".fn-chip").forEach(function(c,j){c.classList.toggle("on",j===i)});
 document.getElementById("fnKpis").innerHTML=f.kpis.map(function(k,j){
  return '<div class="kpi"><b data-fn-kpi="'+j+'">'+(typeof k[0]==="number"?k[0].toLocaleString("en-IN"):k[0])+'</b><span>'+k[1]+"</span></div>"}).join("");
 document.getElementById("fnFeed").innerHTML=f.feed.map(function(t,j){
  return '<li><span class="fdot" style="background:'+["#22C55E","#7C3AED","#B45309"][j%3]+'"></span><span>'+t+"</span></li>"}).join("");
 document.getElementById("fnFill").style.width=Math.round((i+1)/F.length*100)+"%";
 /* function visual tile updated above */
}
function go(d){i=(i+d+F.length)%F.length;zoomFlip=!zoomFlip;render()}
document.getElementById("fnPrev").addEventListener("click",function(){go(-1)});
document.getElementById("fnNext").addEventListener("click",function(){go(1)});
var fnCamPrev=document.getElementById("fnCamPrev"),fnCamNext=document.getElementById("fnCamNext"),fnCamZoom=document.getElementById("fnCamZoom");
if(fnCamPrev)fnCamPrev.addEventListener("click",function(){go(-1)});
if(fnCamNext)fnCamNext.addEventListener("click",function(){go(1)});
if(fnCamZoom)fnCamZoom.addEventListener("click",function(){fnZoomed=!fnZoomed;fnCamera()});
var fnConsoleEl=document.getElementById("fnConsole");
if(fnConsoleEl){fnConsoleEl.addEventListener("mouseenter",function(){fnPaused=true});
 fnConsoleEl.addEventListener("mouseleave",function(){fnPaused=false});
 fnConsoleEl.addEventListener("focusin",function(){fnPaused=true});
 fnConsoleEl.addEventListener("focusout",function(){fnPaused=false})}
chips.querySelectorAll(".fn-chip").forEach(function(c){
 c.addEventListener("click",function(){i=+c.dataset.i;zoomFlip=!zoomFlip;render()})});
function tick(){tickN++;var f=F[i];
 f.kpis.forEach(function(k,j){if(typeof k[0]==="number"&&k[2]){k[0]+=k[2];
  var el=document.querySelector('[data-fn-kpi="'+j+'"]');
  if(el){el.textContent=k[0].toLocaleString("en-IN");
   el.classList.remove("tick");void el.offsetWidth;el.classList.add("tick")}}});
 zoomFlip=!zoomFlip;
 var pk=document.querySelector('[data-panel-kpi="'+i+'"]');
 if(pk&&typeof f.kpis[0][0]==="number")pk.textContent=f.kpis[0][0].toLocaleString("en-IN");
 if(tickN%2===0&&!fnPaused){go(1);return}
 fnCamera();
 if(fnBarsEl)[].forEach.call(fnBarsEl.children,function(b,j){b.style.height=(24+((tickN*13+j*29)%68))+"%"});
 if(tickN%3===0){var feed=document.getElementById("fnFeed");
  if(feed&&feed.lastChild)feed.insertBefore(feed.lastChild,feed.firstChild)}}
function sync(){if(timer){clearInterval(timer);timer=null}
 if(visible&&!reduced)timer=setInterval(tick,2400)}
render();
if("IntersectionObserver" in window){
 new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;sync()})},{threshold:.15})
  .observe(document.getElementById("fnConsole"));
}else{visible=true;sync()}
})();

/* ===== tools collaborating + india sites ===== */
(function(){
var flowMsgs=[
 "<b>Chat order drafted</b> into ERP, stock checked, approval requested.",
 "<b>Sheet updated:</b> style 4418 planned, fabric reserved.",
 "<b>UPI payment matched</b> to invoice, ledger updated in Tally view.",
 "<b>GST e-invoice drafted</b> from dispatch, ready for approval.",
 "<b>Dashboard refreshed:</b> orders, stock and cash agree."];
var routes=[["Ahmedabad → Mumbai",35],["Mumbai → Bengaluru",55],["Delhi → Ahmedabad",48],
 ["Hyderabad → Chennai",62],["Bengaluru → Hyderabad",40],["Chennai → Delhi",28]];
var n=0,visible=false,timer=null;
var orders=316,stock=12840,dispatch=482;
function push(id,html){var el=document.getElementById(id);if(!el)return;
 var li=document.createElement("li");
 li.innerHTML='<span class="fdot" style="background:#22C55E"></span><span>'+html+"</span>";
 el.insertBefore(li,el.firstChild);
 while(el.children.length>3)el.removeChild(el.lastChild)}
push("flowFeed",flowMsgs[0]);push("flowFeed",flowMsgs[1]);
push("sitesFeed","<b>Order moving:</b> Ahmedabad factory to Mumbai warehouse, cartons scanned.");
push("sitesFeed","<b>Stock synced:</b> all six sites reading the same numbers.");
function tick(){n++;orders+=2;stock+=17;dispatch+=3;
 var o=document.getElementById("flowOrders"),st=document.getElementById("flowStock"),d=document.getElementById("flowDispatch");
 if(o)o.textContent=orders.toLocaleString("en-IN");
 if(st)st.textContent=stock.toLocaleString("en-IN");
 if(d)d.textContent=dispatch.toLocaleString("en-IN");
 push("flowFeed",flowMsgs[n%flowMsgs.length]);
 var r=routes[n%routes.length];
 var routeEl=document.getElementById("sitesRoute"),fill=document.getElementById("sitesFill");
 if(routeEl)routeEl.textContent=r[0];
 if(fill)fill.style.width=r[1]+"%";
 var hud=document.getElementById("sitesHud");
 if(hud)hud.textContent=(842+n*3).toLocaleString("en-IN");
 if(n%2===0)push("sitesFeed","<b>Order moving:</b> "+r[0]+", live status shared with every site.")}
function sync(){if(timer){clearInterval(timer);timer=null}
 if(visible&&!reduced)timer=setInterval(tick,3000)}
if("IntersectionObserver" in window){
 new IntersectionObserver(function(es){es.forEach(function(e){visible=e.isIntersecting;sync()})},{threshold:.12})
  .observe(document.getElementById("flowWrap"));
}else{visible=true;sync()}
})();

})();

var reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* ===== working dashboards: counters, charts, rows, approvals, alerts, clicking cursor ===== */
(function(){
"use strict";
function $(id){return document.getElementById(id)}
function localPos(container,el){
 var x=0,y=0,n=el;
 while(n&&n!==container){x+=n.offsetLeft||0;y+=n.offsetTop||0;n=n.offsetParent}
 return{x:x+el.offsetWidth/2,y:y+el.offsetHeight/2};
}
function makeCursor(container,cursor,steps,isPaused){
 if(reduced||!container||!cursor)return;
 var i=0,timer=null,visible=false;
 function move(){
  if(!visible||isPaused()){timer=setTimeout(move,700);return}
  var step=steps[i%steps.length];i++;
  var el=typeof step.target==="function"?step.target():step.target;
  if(!el){timer=setTimeout(move,500);return}
  var p=localPos(container,el);
  cursor.style.transform="translate("+(p.x-4)+"px,"+(p.y-3)+"px)";
  timer=setTimeout(function(){
   if(!visible||isPaused()){timer=setTimeout(move,700);return}
   cursor.classList.remove("clicking");void cursor.offsetWidth;cursor.classList.add("clicking");
   el.classList.remove("target-hit");void el.offsetWidth;el.classList.add("target-hit");
   if(step.action)step.action();
   timer=setTimeout(move,step.wait||1500);
  },1020);
 }
 cursor.style.transform="translate(60px,120px)";
 if("IntersectionObserver" in window){
  new IntersectionObserver(function(es){es.forEach(function(e){
   var was=visible;visible=e.isIntersecting;
   if(visible&&!was){clearTimeout(timer);timer=setTimeout(move,500)}
  })},{threshold:.18}).observe(container);
 }else{visible=true;timer=setTimeout(move,800)}
}
/* hero dashboard */
var heroPaused=reduced,heroVisible=false;
var hdOrders=316,hdPieces=1240,hdCash=8.4;
var rowData=[
 ["#4471","Navy polo tees · 500 pcs","In production"],
 ["#4472","Maroon kurtis · 800 pcs","Cutting"],
 ["#4473","School uniforms · 1,200 pcs","Planned"],
 ["#4474","Teal salwar sets · 650 pcs","Order read"],
 ["#4475","Indigo denim shirts · 420 pcs","Stock checked"]];
var rowI=0;
function renderRows(){
 var rows=$("hdRows");if(!rows)return;
 var html="";
 for(var k=0;k<3;k++){var r=rowData[(rowI+k)%rowData.length];
  html+='<div class="dash-row'+(k===0?" new":"")+'" data-row="'+k+'"><b>'+r[0]+"</b><span>"+r[1]+'</span><span class="st'+(k===2?" ok":"")+'">'+r[2]+"</span></div>"}
 rows.innerHTML=html;
}
renderRows();
var chartModes={
 day:"M0,96 C60,88 90,60 140,66 C190,72 220,44 280,50 C340,56 370,30 430,34 C470,37 500,18 520,12",
 week:"M0,104 C70,96 110,78 170,84 C230,90 260,58 330,62 C390,65 420,40 470,30 C495,25 510,22 520,20"};
var chartMode="day";
function drawChart(mode){
 chartMode=mode;
 var line=$("hdLine"),area=$("hdArea");if(!line)return;
 var d=chartModes[mode];
 line.setAttribute("d",d);
 area.setAttribute("d",d+" L520,120 L0,120 Z");
 var len=line.getTotalLength();
 line.style.transition="none";
 line.style.strokeDasharray=len;line.style.strokeDashoffset=reduced?0:len;
 void line.getBoundingClientRect();
 line.style.transition="stroke-dashoffset 1.6s cubic-bezier(.3,.7,.2,1)";
 line.style.strokeDashoffset=0;
 $("hdTabDay").classList.toggle("on",mode==="day");
 $("hdTabWeek").classList.toggle("on",mode==="week");
}
drawChart("day");
var dotT=0;
function dotLoop(){
 requestAnimationFrame(dotLoop);
 if(reduced||heroPaused||!heroVisible)return;
 var line=$("hdLine"),dot=$("hdDot");if(!line||!dot)return;
 dotT=(dotT+0.0035)%1;
 try{var p=line.getPointAtLength(line.getTotalLength()*dotT);
  dot.setAttribute("cx",p.x);dot.setAttribute("cy",p.y)}catch(e){}
}
if(!reduced)requestAnimationFrame(dotLoop);
function setNum(id,val){var el=$(id);if(!el)return;
 if(el.textContent!==val){el.textContent=val;el.classList.remove("tick");void el.offsetWidth;el.classList.add("tick")}}
var hdTick=0;
setInterval(function(){
 if(reduced||heroPaused||!heroVisible)return;
 hdTick++;
 hdPieces+=9;if(hdTick%3===0)hdOrders+=2;if(hdTick%4===0)hdCash=Math.round((hdCash+0.1)*10)/10;
 setNum("hdOrders",hdOrders.toLocaleString("en-IN"));
 setNum("hdPieces",hdPieces.toLocaleString("en-IN"));
 setNum("hdCash","₹"+hdCash.toFixed(1)+"L");
 if(hdTick%5===0){rowI=(rowI+1)%rowData.length;renderRows()}
},2300);
if("IntersectionObserver" in window&&$("heroDash")){
 new IntersectionObserver(function(es){es.forEach(function(e){heroVisible=e.isIntersecting})},{threshold:.15}).observe($("heroDash"));
}else heroVisible=true;
var approveState=0;
function approveAction(){
 var btn=$("hdApprove"),alertBox=$("hdAlert");
 approveState=(approveState+1)%3;
 if(approveState===1){
  btn.textContent="Approved ✓ Released";btn.classList.add("done");
  $("hdApproveText").textContent="Papers approved. Customer told the dispatch date.";
  $("hdSophia").textContent="Approved and released. E-way bill drafted, vehicle loading at Bay 2.";
 }else if(approveState===2){
  alertBox.classList.add("cleared");
  $("hdAlertTitle").textContent="Bottleneck cleared ✓";
  $("hdAlertText").textContent="900 pieces moved to Line 5. Dispatch date is safe again.";
 }else{
  btn.textContent="Approve dispatch";btn.classList.remove("done");
  $("hdApproveText").textContent="Dispatch papers for Order #4471, GST e-invoice drafted.";
  alertBox.classList.remove("cleared");
  $("hdAlertTitle").textContent="Bottleneck spotted";
  $("hdAlertText").textContent="Line 3 is behind plan. Rebalancing pieces to Line 5.";
  drawChart(chartMode==="day"?"week":"day");
 }
}
if($("hdApprove"))$("hdApprove").addEventListener("click",approveAction);
if($("hdTabDay"))$("hdTabDay").addEventListener("click",function(){drawChart("day")});
if($("hdTabWeek"))$("hdTabWeek").addEventListener("click",function(){drawChart("week")});
if(reduced){approveAction();approveAction()}
var heroPauseBtn=$("heroPause");
if(heroPauseBtn){
 if(reduced){heroPauseBtn.textContent="Paused for reduced motion";heroPauseBtn.disabled=true}
 heroPauseBtn.addEventListener("click",function(){
  heroPaused=!heroPaused;heroPauseBtn.textContent=heroPaused?"Play":"Pause"});
}
makeCursor($("heroDash"),$("heroCursor"),[
 {target:function(){return $("hdApprove")},action:approveAction,wait:1900},
 {target:function(){return $("hdAlert")},action:function(){if(approveState!==2)approveAction()},wait:1900},
 {target:function(){return chartMode==="day"?$("hdTabWeek"):$("hdTabDay")},
  action:function(){drawChart(chartMode==="day"?"week":"day")},wait:1700},
 {target:function(){return document.querySelector("#hdRows .dash-row")},
  action:function(){var r=document.querySelector("#hdRows .dash-row");
   if(r){r.classList.add("hl");var st=r.querySelector(".st");
    if(st){st.textContent="Checked ✓";st.classList.add("ok")}
    setTimeout(function(){r.classList.remove("hl")},1600)}},wait:1800}
],function(){return heroPaused});
/* live factory sparkline */
var sparkData=[42,55,50,63,58,72,66,80,74,88,82,94];
function drawSpark(){
 var line=$("sparkLine");if(!line)return;
 var pts=sparkData.map(function(v,i){
  return (i*(300/(sparkData.length-1))).toFixed(1)+","+(54-v*0.52).toFixed(1)}).join(" ");
 line.setAttribute("points",pts);
 var dot=$("sparkDot");
 if(dot){var last=pts.split(" ").pop().split(",");
  dot.setAttribute("cx",last[0]);dot.setAttribute("cy",last[1])}
}
drawSpark();
setInterval(function(){
 if(reduced)return;
 sparkData.shift();
 sparkData.push(Math.max(38,Math.min(98,sparkData[sparkData.length-1]+Math.round(Math.random()*16-6))));
 drawSpark();
},2600);
/* ERP functions working panel + cursor */
var fnHoldUntil=0;
var fnConsole=$("fnConsole");
if(fnConsole)fnConsole.addEventListener("pointerdown",function(){fnHoldUntil=Date.now()+22000});
var fnApproved=false,fnCleared=false;
function fnApprove(){
 var btn=$("fnApprove");if(!btn)return;
 fnApproved=!fnApproved;
 btn.textContent=fnApproved?"Approved ✓":"Approve update";
 btn.classList.toggle("done",fnApproved);
 var name=$("fnName")?$("fnName").textContent:"Function";
 $("fnApproveText").textContent=fnApproved?
  name+" update approved and shared with every site.":
  name+" update is ready for one-tap approval.";
}
function fnClear(){
 var box=$("fnAlert");if(!box)return;
 fnCleared=!fnCleared;
 box.classList.toggle("cleared",fnCleared);
 $("fnAlertTitle").textContent=fnCleared?"Alert cleared ✓":"Needs attention";
 $("fnAlertText").textContent=fnCleared?
  "Owner notified, task assigned, deadline set automatically.":
  "One item is waiting longer than usual in this function.";
}
if($("fnApprove"))$("fnApprove").addEventListener("click",fnApprove);
function fnBars(){
 var wrap=$("fnMiniBars");if(!wrap)return;
 if(!wrap.children.length){
  var h="";for(var i=0;i<14;i++)h+="<i></i>";wrap.innerHTML=h;
 }
 [].forEach.call(wrap.children,function(b,i){
  b.style.height=(26+Math.round(62*Math.abs(Math.sin(Date.now()/1400+i*0.85))))+"%"});
}
fnBars();setInterval(function(){if(!reduced)fnBars()},1500);
var fnCursorEl=document.createElement("div");
fnCursorEl.className="click-cursor";fnCursorEl.setAttribute("aria-hidden","true");
fnCursorEl.innerHTML='<span class="ripple"></span><svg viewBox="0 0 24 24"><path d="M5 3 L19 12 L12.5 13.5 L15.5 20 L12.8 21.2 L9.8 14.6 L5.5 18.5 Z" fill="#3B123F" stroke="#FFF7ED" stroke-width="1.6" stroke-linejoin="round"/></svg>';
if(fnConsole)fnConsole.appendChild(fnCursorEl);
makeCursor(fnConsole,fnCursorEl,[
 {target:function(){return $("fnApprove")},action:fnApprove,wait:2000},
 {target:function(){return $("fnAlert")},action:fnClear,wait:2000},
 {target:function(){return $("fnNext")},
  action:function(){var n=$("fnNext");if(n)n.click();
   fnApproved=false;fnCleared=false;
   var btn=$("fnApprove");if(btn){btn.textContent="Approve update";btn.classList.remove("done")}
   var box=$("fnAlert");if(box)box.classList.remove("cleared");
   var t=$("fnAlertTitle");if(t)t.textContent="Needs attention";
   var x=$("fnAlertText");if(x)x.textContent="One item is waiting longer than usual in this function.";
   var at=$("fnApproveText");var nm=$("fnName")?$("fnName").textContent:"Function";
   if(at)at.textContent=nm+" update is ready for one-tap approval.";
  },wait:2600}
],function(){return Date.now()<fnHoldUntil});
})();



/* ===== real moving 3D: eight scenes, one shared engine ===== */
(function(){
"use strict";
var container=document.getElementById("factory3d");
if(!container||typeof THREE==="undefined"){
 if(container)container.innerHTML='<div class="factory-fallback">Live 3D factory needs WebGL. The dashboard beside it shows the same workflow running.</div>';
 return;
}
var isMobile=window.matchMedia("(max-width: 760px)").matches;
var AUB=0x3B123F,VIO=0x5B21B6,PUR=0x7C3AED,LAV=0xC4B5FD,CHAMP=0xE8C47A,BRONZE=0xB45309,
 PEARL=0xFFF7ED,CREAM=0xFDF2FF,GREEN=0x22C55E,TEAL=0x0F766E,NAVY=0x1E3A5F,MAROON=0x7F1D3A;
var FABRICS=[NAVY,MAROON,TEAL,0xB45309,PUR,0xDB2777,0x2563EB,0x059669];
var SKIN=[0x8D5524,0xA9713F,0xC68642,0xE0AC69];
/* shared procedural weave bump so cloth, cardboard and matte surfaces catch light */
var weaveTex=(function(){
 var cv=document.createElement("canvas");cv.width=cv.height=128;
 var g=cv.getContext("2d");g.fillStyle="#808080";g.fillRect(0,0,128,128);
 for(var i=0;i<128;i+=4){
  g.fillStyle=i%8?"#8c8c8c":"#747474";g.fillRect(i,0,2,128);
  g.fillStyle=i%8?"#747474":"#8c8c8c";g.fillRect(0,i,128,2);
 }
 var tex=new THREE.CanvasTexture(cv);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,3);tex.anisotropy=8;
 return tex;
})();
/* material and geometry caches: hundreds of meshes share a few dozen GPU resources */
var matCache={},geoCache={};
function mat(c,rough,metal){
 var r=rough==null?0.58:rough,m=metal||0,key=c+"|"+r+"|"+m;
 if(!matCache[key]){
  var opts={color:c,roughness:r,metalness:m,envMapIntensity:m>0.25?1.0:0.62};
  if(m===0&&r>=0.72){opts.bumpMap=weaveTex;opts.bumpScale=0.22}
  matCache[key]=new THREE.MeshStandardMaterial(opts);
 }
 return matCache[key];
}
function emis(c,i){return new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||0.85,roughness:0.4})}
function boxGeo(w,h,d){
 var key="b"+w+","+h+","+d;
 if(!geoCache[key]){
  if(THREE.RoundedBoxGeometry&&Math.min(w,h,d)>0.09)
   geoCache[key]=new THREE.RoundedBoxGeometry(w,h,d,1,Math.min(0.05,Math.min(w,h,d)*0.22));
  else geoCache[key]=new THREE.BoxGeometry(w,h,d);
 }
 return geoCache[key];
}
function box(parent,w,h,d,c,x,y,z,rough){
 var m=new THREE.Mesh(boxGeo(w,h,d),typeof c==="object"?c:mat(c,rough));
 m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;
 parent.add(m);return m;
}
function cyl(parent,r1,r2,h,c,x,y,z,seg){
 var s=seg||22,key="c"+r1+","+r2+","+h+","+s;
 if(!geoCache[key])geoCache[key]=new THREE.CylinderGeometry(r1,r2,h,s);
 var m=new THREE.Mesh(geoCache[key],typeof c==="object"?c:mat(c,0.55));
 m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sph(parent,r,c,x,y,z){
 var key="s"+r;
 if(!geoCache[key])geoCache[key]=new THREE.SphereGeometry(r,26,20);
 var m=new THREE.Mesh(geoCache[key],typeof c==="object"?c:mat(c,0.55));
 m.position.set(x||0,y||0,z||0);m.castShadow=true;parent.add(m);return m;
}
/* soft contact shadow disc: grounds people and vehicles where shadow maps are off */
var blobTex=(function(){
 var cv=document.createElement("canvas");cv.width=cv.height=128;
 var g=cv.getContext("2d");
 var grad=g.createRadialGradient(64,64,4,64,64,62);
 grad.addColorStop(0,"rgba(42,11,46,0.5)");grad.addColorStop(0.65,"rgba(42,11,46,0.28)");
 grad.addColorStop(1,"rgba(42,11,46,0)");
 g.fillStyle=grad;g.fillRect(0,0,128,128);
 return new THREE.CanvasTexture(cv);
})();
var blobGeo=new THREE.CircleGeometry(0.5,24);
var blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
function contactShadow(parent,sx,sz,y){
 var m=new THREE.Mesh(blobGeo,blobMat);
 m.rotation.x=-Math.PI/2;m.scale.set(sx,sz,1);m.position.y=y==null?0.02:y;
 m.renderOrder=1;parent.add(m);return m;
}
function labelSprite(text,bg,fg,scale){
 var cv=document.createElement("canvas");cv.width=512;cv.height=112;
 var g=cv.getContext("2d");
 g.fillStyle=bg||"rgba(59,18,63,0.88)";
 var r=52;g.beginPath();
 g.moveTo(8+r,8);g.lineTo(504-r,8);g.arc(504-r,56,r-8,-Math.PI/2,Math.PI/2);
 g.lineTo(8+r,104);g.arc(8+r,56,r-8,Math.PI/2,Math.PI*1.5);g.closePath();g.fill();
 g.strokeStyle="rgba(232,196,122,0.9)";g.lineWidth=4;g.stroke();
 g.fillStyle=fg||"#FFF7ED";g.font="800 44px Manrope, sans-serif";
 g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,58);
 var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
 sp.scale.set(3.4*(scale||1),0.74*(scale||1),1);
 return sp;
}
function chartTexture(){
 var cv=document.createElement("canvas");cv.width=512;cv.height=320;
 var tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
 function draw(phase){
  var g=cv.getContext("2d");
  g.fillStyle="#2A0B2E";g.fillRect(0,0,512,320);
  g.strokeStyle="rgba(196,181,253,0.28)";g.lineWidth=1;
  for(var i=1;i<6;i++){g.beginPath();g.moveTo(0,i*52);g.lineTo(512,i*52);g.stroke()}
  for(var b=0;b<9;b++){
   var h=60+120*Math.abs(Math.sin(phase*0.9+b*0.8));
   var grad=g.createLinearGradient(0,300-h,0,300);
   grad.addColorStop(0,"#E8C47A");grad.addColorStop(1,"#7C3AED");
   g.fillStyle=grad;g.fillRect(34+b*52,300-h,34,h);
  }
  g.strokeStyle="#22C55E";g.lineWidth=6;g.lineJoin="round";g.beginPath();
  for(var p=0;p<=10;p++){
   var x=24+p*47,y=250-150*(p/10)-26*Math.sin(phase+p*0.9);
   if(p===0)g.moveTo(x,y);else g.lineTo(x,y);
  }
  g.stroke();
  g.fillStyle="#E8C47A";g.beginPath();
  g.arc(24+10*47,250-150-26*Math.sin(phase+9),11,0,7);g.fill();
  tex.needsUpdate=true;
 }
 draw(0);
 return{tex:tex,draw:draw};
}
function makeWorker(shirt,pants,skin,carry,pose){
 var g=new THREE.Group();
 var variant=Math.abs((shirt^skin^pants)%3);
 var blob=contactShadow(g,0.95,0.95,0.02);
 var legL=new THREE.Group(),legR=new THREE.Group(),shins=[];
 legL.position.set(-0.13,0.92,0);legR.position.set(0.13,0.92,0);
 [legL,legR].forEach(function(leg){
  cyl(leg,0.09,0.072,0.5,pants,0,-0.25,0,14);
  sph(leg,0.075,pants,0,-0.5,0);
  var shin=new THREE.Group();shin.position.y=-0.5;leg.add(shin);shins.push(shin);
  cyl(shin,0.066,0.052,0.4,pants,0,-0.2,0,14);
  var shoe=box(shin,0.135,0.085,0.27,0x2A1030,0,-0.435,0.055,0.45);
  box(shin,0.14,0.03,0.28,CHAMP,0,-0.472,0.055,0.5);
  g.add(leg);
 });
 var torso=new THREE.Group();torso.position.y=0.92;g.add(torso);
 var hips=sph(torso,0.19,pants,0,0.03,0);hips.scale.set(1.05,0.62,0.8);
 var chest=cyl(torso,0.205,0.165,0.6,shirt,0,0.34,0,18);chest.scale.z=0.78;
 var shoulders=sph(torso,0.21,shirt,0,0.58,0);shoulders.scale.set(1.28,0.62,0.8);
 var belt=cyl(torso,0.178,0.172,0.07,mat(0x2A1030,0.45,0.15),0,0.09,0,18);belt.scale.z=0.78;
 var stripe=cyl(torso,0.212,0.2,0.07,mat(CHAMP,0.32,0.3),0,0.42,0,18);stripe.scale.z=0.78;
 if(variant!==1){
  var apron=box(torso,0.3,0.46,0.035,variant===0?0xFFF7ED:AUB,0,0.3,0.155,0.85);
  apron.rotation.x=0.05;
  box(torso,0.2,0.13,0.02,CHAMP,0,0.16,0.178,0.7);
 }
 var collar=cyl(torso,0.125,0.16,0.09,shirt,0,0.64,0,14);collar.scale.z=0.8;
 var headG=new THREE.Group();headG.position.y=0.66;torso.add(headG);
 cyl(headG,0.068,0.078,0.15,skin,0,0.02,0,12);
 var head=sph(headG,0.168,skin,0,0.19,0);head.scale.set(0.94,1.06,0.98);
 sph(headG,0.032,skin,-0.155,0.18,0);sph(headG,0.032,skin,0.155,0.18,0);
 sph(headG,0.026,skin,0,0.155,0.16);
 sph(headG,0.02,0x1F1026,-0.058,0.215,0.148);
 sph(headG,0.02,0x1F1026,0.058,0.215,0.148);
 if(variant===0){
  var hair=sph(headG,0.174,0x1F1026,0,0.245,-0.028);hair.scale.set(0.97,0.8,1);
  sph(headG,0.085,0x1F1026,0,0.33,-0.15);
 }else if(variant===1){
  var cap=sph(headG,0.18,AUB,0,0.27,-0.012);cap.scale.set(0.98,0.66,1);
  var brim=box(headG,0.25,0.032,0.18,AUB,0,0.255,0.2,0.5);brim.rotation.x=0.12;
  sph(headG,0.04,CHAMP,0,0.375,-0.012);
 }else{
  var hair2=sph(headG,0.176,0x241126,0,0.24,-0.032);hair2.scale.set(0.97,0.84,1);
  var band=cyl(headG,0.172,0.172,0.055,mat(CHAMP,0.4,0.2),0,0.285,-0.01,18);
  band.scale.z=0.98;
 }
 var armL=new THREE.Group(),armR=new THREE.Group(),fores=[];
 armL.position.set(-0.27,0.56,0);armR.position.set(0.27,0.56,0);
 [armL,armR].forEach(function(arm,ai){
  sph(arm,0.085,shirt,0,0,0);
  cyl(arm,0.068,0.056,0.32,shirt,0,-0.16,0,14);
  var fore=new THREE.Group();fore.position.y=-0.32;arm.add(fore);fores.push(fore);
  sph(fore,0.055,skin,0,0,0);
  cyl(fore,0.05,0.043,0.3,skin,0,-0.15,0,14);
  var hand=sph(fore,0.062,skin,0,-0.33,0.01);hand.scale.set(0.85,1.1,0.95);
  arm.rotation.z=ai===0?0.09:-0.09;
  torso.add(arm);
 });
 if(carry==="bundle"){
  var bundle=box(torso,0.52,0.3,0.36,FABRICS[Math.floor(Math.random()*FABRICS.length)],0,0.28,0.34);
  box(torso,0.54,0.06,0.38,CHAMP,0,0.28,0.34);
  armL.rotation.x=-1.05;armR.rotation.x=-1.05;
  fores[0].rotation.x=-0.3;fores[1].rotation.x=-0.3;
 }else if(carry==="box"){
  box(torso,0.46,0.38,0.4,0xC89B6A,0,0.3,0.36);
  box(torso,0.47,0.07,0.41,0xA97C50,0,0.47,0.36);
  armL.rotation.x=-1.0;armR.rotation.x=-1.0;
  fores[0].rotation.x=-0.35;fores[1].rotation.x=-0.35;
 }else if(carry==="tablet"){
  var tab=box(torso,0.34,0.44,0.04,AUB,0.1,0.3,0.34);
  tab.rotation.x=-0.35;
  var scr=box(torso,0.29,0.38,0.015,emis(0xA78BFA,0.7),0.1,0.305,0.365);
  scr.rotation.x=-0.35;
  armR.rotation.x=-0.95;armL.rotation.x=-0.55;
  fores[1].rotation.x=-0.45;fores[0].rotation.x=-0.7;
 }
 if(pose==="sit"){
  legL.rotation.x=-1.42;legR.rotation.x=-1.42;
  shins[0].rotation.x=1.34;shins[1].rotation.x=1.34;
  fores[0].rotation.x=-0.38;fores[1].rotation.x=-0.38;
  blob.visible=false;
 }
 g.userData={legL:legL,legR:legR,armL:armL,armR:armR,torso:torso,carry:carry,
  shinL:shins[0],shinR:shins[1],foreL:fores[0],foreR:fores[1],head:headG,blob:blob};
 return g;
}
function walkPose(w,t,speed,phase){
 var u=w.userData,s=Math.sin(t*speed+phase),c=Math.cos(t*speed+phase);
 u.legL.rotation.x=s*0.62;u.legR.rotation.x=-s*0.62;
 u.shinL.rotation.x=0.12+Math.max(0,-c)*0.75;
 u.shinR.rotation.x=0.12+Math.max(0,c)*0.75;
 if(!u.carry){
  u.armL.rotation.x=-s*0.5;u.armR.rotation.x=s*0.5;
  u.foreL.rotation.x=-0.28-Math.max(0,s)*0.4;
  u.foreR.rotation.x=-0.28-Math.max(0,-s)*0.4;
 }
 u.torso.position.y=0.92+Math.abs(c)*0.045;
 u.torso.rotation.z=s*0.035;
 u.torso.rotation.y=s*0.06;
 u.head.rotation.x=0.04+Math.sin(t*speed*2+phase)*0.03;
 u.head.rotation.y=-s*0.05;
}
function pathWalker(scene,worker,points,speed,phase,offset){
 scene.add(worker);
 var curve=new THREE.CatmullRomCurve3(points.map(function(p){
  return new THREE.Vector3(p[0],0,p[1])}),true,"catmullrom",0.12);
 return{update:function(t){
  var u=((t*speed+ (offset||0))%1+1)%1;
  var pos=curve.getPointAt(u),tan=curve.getTangentAt(u);
  worker.position.set(pos.x,0,pos.z);
  worker.rotation.y=Math.atan2(tan.x,tan.z);
  walkPose(worker,t,7.2,phase||0);
 }};
}
/* detailed sewing machine: enamel body, metal plate, spool, thread, handwheel */
function makeSewingMachine(parent,color){
 var g=new THREE.Group();parent.add(g);
 var enamel=mat(0xE9E4F5,0.32,0.18),steel=mat(0xB9C2CE,0.26,0.78),darkSteel=mat(0x4B5563,0.32,0.7);
 box(g,0.78,0.15,0.44,enamel,-0.16,0.075,0);
 box(g,0.5,0.03,0.3,steel,-0.05,0.16,0);
 box(g,0.17,0.52,0.4,enamel,-0.48,0.38,0);
 var arm=box(g,0.92,0.25,0.42,enamel,-0.06,0.64,0);
 box(g,0.94,0.055,0.44,mat(CHAMP,0.34,0.45),-0.06,0.79,0);
 box(g,0.2,0.42,0.38,enamel,0.34,0.45,0);
 box(g,0.16,0.1,0.2,steel,0.34,0.2,0);
 var needle=cyl(g,0.016,0.01,0.34,darkSteel,0.34,0.32,0,8);
 box(g,0.12,0.025,0.16,steel,0.34,0.17,0);
 var wheel=new THREE.Mesh(new THREE.TorusGeometry(0.17,0.035,10,28),darkSteel);
 wheel.position.set(-0.62,0.62,0);wheel.rotation.y=Math.PI/2;
 wheel.castShadow=true;g.add(wheel);
 cyl(g,0.035,0.035,0.1,steel,-0.58,0.62,0,10).rotation.z=Math.PI/2;
 cyl(g,0.018,0.018,0.34,darkSteel,-0.42,0.95,0,8);
 var spool=cyl(g,0.085,0.085,0.22,color,-0.42,1.0,0,16);
 cyl(g,0.105,0.105,0.025,0xFFF7ED,-0.42,1.12,0,16);
 cyl(g,0.105,0.105,0.025,0xFFF7ED,-0.42,0.88,0,16);
 var thread=cyl(g,0.008,0.008,0.95,emis(color,0.55),-0.04,0.92,0.05,6);
 thread.rotation.z=1.18;thread.castShadow=false;
 var lampArm=cyl(g,0.025,0.025,0.72,darkSteel,-0.68,0.72,-0.3,8);
 lampArm.rotation.z=0.55;
 var lamp=sph(g,0.095,emis(0xFFE3A3,1.6),-0.48,1.02,-0.3);lamp.castShadow=false;
 sph(g,0.045,emis(GREEN,1.3),0.18,0.68,0.22).castShadow=false;
 return{group:g,needle:needle,spool:spool,wheel:wheel,needleBaseY:0.32};
}
function makeCarton(parent,s,x,y,z,color){
 var g=new THREE.Group();g.position.set(x||0,y||0,z||0);parent.add(g);
 box(g,s,s*0.72,s*0.82,color||0xC89B6A,0,s*0.36,0,0.85);
 box(g,s*1.01,s*0.09,s*0.2,0xA97C50,0,s*0.7,0,0.85);
 box(g,s*0.18,s*0.725,s*0.83,0xE8D9BE,0,s*0.36,0,0.6);
 box(g,s*1.005,s*0.05,s*0.825,0xA97C50,0,s*0.05,0,0.85);
 var lab=box(g,s*0.42,s*0.3,0.015,0xFFF7ED,0,s*0.38,s*0.42,0.6);
 lab.castShadow=false;
 box(g,s*0.3,s*0.045,0.017,VIO,0,s*0.45,s*0.42,0.6).castShadow=false;
 box(g,s*0.24,s*0.04,0.017,0x9CA3AF,-s*0.03,s*0.34,s*0.42,0.6).castShadow=false;
 return g;
}
var beltTex=(function(){
 var cv=document.createElement("canvas");cv.width=128;cv.height=64;
 var g=cv.getContext("2d");g.fillStyle="#2A1030";g.fillRect(0,0,128,64);
 g.strokeStyle="rgba(232,196,122,0.75)";g.lineWidth=7;g.lineCap="round";
 g.beginPath();g.moveTo(18,8);g.lineTo(52,32);g.lineTo(18,56);g.stroke();
 g.strokeStyle="rgba(196,181,253,0.4)";
 g.beginPath();g.moveTo(74,8);g.lineTo(108,32);g.lineTo(74,56);g.stroke();
 var tex=new THREE.CanvasTexture(cv);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;
 tex.anisotropy=8;return tex;
})();
function makeConveyor(parent,len,x,z,rotY){
 var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY||0;parent.add(g);
 var frameMetal=mat(0x8E99A8,0.34,0.68);
 box(g,len,0.12,1.05,0x2A1030,0,0.92,0,0.5);
 box(g,len,0.16,0.07,frameMetal,0,0.95,0.56);
 box(g,len,0.16,0.07,frameMetal,0,0.95,-0.56);
 var beltMat=new THREE.MeshStandardMaterial({map:beltTex.clone(),roughness:0.82,
  bumpMap:weaveTex,bumpScale:0.15});
 beltMat.map.repeat.set(Math.max(3,Math.round(len/1.1)),1);
 beltMat.map.needsUpdate=true;
 var belt=new THREE.Mesh(boxGeo(len-0.1,0.045,0.92),beltMat);
 belt.position.set(0,1.0,0);belt.receiveShadow=true;g.add(belt);
 box(g,len,0.06,0.07,CHAMP,0,1.14,0.55,0.4);
 box(g,len,0.06,0.07,CHAMP,0,1.14,-0.55,0.4);
 for(var px=-len/2+0.4;px<len/2;px+=1.6){
  box(g,0.05,0.2,0.05,frameMetal,px,1.05,0.55);
  box(g,0.05,0.2,0.05,frameMetal,px,1.05,-0.55);
 }
 var rollers=[];
 var n=Math.floor(len/0.55);
 for(var i=0;i<n;i++){
  var r=cyl(g,0.075,0.075,0.95,mat(0xB9C2CE,0.24,0.8),-len/2+0.35+i*0.55,0.99,0,16);
  r.rotation.x=Math.PI/2;rollers.push(r);
 }
 [-len/2+0.12,len/2-0.12].forEach(function(ex){
  var drum=cyl(g,0.17,0.17,0.98,mat(0x6B7280,0.3,0.75),ex,0.92,0,20);
  drum.rotation.x=Math.PI/2;rollers.push(drum);
 });
 var motor=cyl(g,0.24,0.24,0.55,mat(VIO,0.42,0.35),len/2-0.35,0.55,0.72,18);
 motor.rotation.x=Math.PI/2;
 box(g,0.5,0.34,0.3,AUB,len/2-0.35,0.55,0.42,0.5);
 sph(g,0.055,emis(GREEN,1.5),len/2-0.35,0.78,0.58).castShadow=false;
 for(var lx=-len/2+0.5;lx<len/2;lx+=len/3){
  box(g,0.1,0.9,0.1,VIO,lx,0.45,0.45);box(g,0.1,0.9,0.1,VIO,lx,0.45,-0.45);
  box(g,0.08,0.08,0.95,VIO,lx,0.18,0);
  box(g,0.22,0.05,0.22,AUB,lx,0.03,0.45);box(g,0.22,0.05,0.22,AUB,lx,0.03,-0.45);
 }
 contactShadow(g,len*0.96,1.7,0.015);
 var cartons=[];
 var count=isMobile?4:6;
 for(var c=0;c<count;c++){
  var ct=makeCarton(g,0.78,0,1.02,0);
  ct.userData.off=c/count;cartons.push(ct);
 }
 return{group:g,update:function(t){
  beltMat.map.offset.x=-(t*0.42)%1;
  rollers.forEach(function(r){r.rotation.y=t*7});
  cartons.forEach(function(ct){
   var u=((t*0.055+ct.userData.off)%1+1)%1;
   ct.position.x=-len/2+0.6+u*(len-1.2);
   ct.position.y=1.02+Math.sin(t*9+ct.userData.off*20)*0.008;
  });
 }};
}
function makeForklift(parent,bodyColor){
 var g=new THREE.Group();parent.add(g);
 contactShadow(g,1.9,3.1,0.015);
 var paint=mat(bodyColor||CHAMP,0.38,0.22);
 box(g,1.15,0.62,2.0,paint,0,0.62,-0.15);
 var counter=cyl(g,0.58,0.58,0.66,paint,0,0.62,-1.08,24);counter.scale.z=0.62;
 box(g,1.16,0.16,1.5,mat(AUB,0.45,0.2),0,0.78,-0.3);
 box(g,0.06,0.2,1.3,CHAMP,-0.59,0.62,-0.2,0.4);
 box(g,0.06,0.2,1.3,CHAMP,0.59,0.62,-0.2,0.4);
 box(g,0.72,0.14,0.66,0x2A1030,0,1.0,-0.62,0.7);
 box(g,0.72,0.72,0.13,0x2A1030,0,1.38,-0.94,0.7);
 var column=cyl(g,0.035,0.035,0.62,mat(0x374151,0.35,0.6),0,1.22,0.08,10);
 column.rotation.x=0.5;
 var wheel=new THREE.Mesh(new THREE.TorusGeometry(0.21,0.032,10,26),mat(0x2A1030,0.5,0.2));
 wheel.position.set(0,1.42,0.22);wheel.rotation.x=1.05;wheel.castShadow=true;g.add(wheel);
 cyl(g,0.045,0.055,0.85,mat(0x4B5563,0.35,0.65),-0.46,1.45,-1.02,10);
 [[-0.5,0.55],[0.5,0.55],[-0.5,-0.95],[0.5,-0.95]].forEach(function(p){
  box(g,0.09,1.35,0.09,AUB,p[0],1.55,p[1]);
 });
 box(g,1.12,0.09,1.75,AUB,0,2.26,-0.2);
 for(var gb=-0.6;gb<=0.61;gb+=0.3)box(g,1.04,0.05,0.09,0x2A1030,0,2.32,gb-0.2,0.5);
 var wheels=[];
 [[-0.58,0.62,0.34],[0.58,0.62,0.34],[-0.58,-0.92,0.27],[0.58,-0.92,0.27]].forEach(function(p){
  var w=cyl(g,p[2],p[2],0.2,0x1F1026,p[0],p[2],p[1],20);
  w.rotation.z=Math.PI/2;wheels.push(w);
  var hub=cyl(g,p[2]*0.45,p[2]*0.45,0.22,CHAMP,p[0],p[2],p[1],14);
  hub.rotation.z=Math.PI/2;wheels.push(hub);
 });
 var mast=new THREE.Group();mast.position.set(0,0,1.02);g.add(mast);
 var mastMetal=mat(0x374151,0.3,0.72);
 box(mast,0.11,2.5,0.11,mastMetal,-0.42,1.25,0);
 box(mast,0.11,2.5,0.11,mastMetal,0.42,1.25,0);
 box(mast,0.07,2.3,0.07,mat(0x6B7280,0.28,0.78),-0.3,1.25,0.04);
 box(mast,0.07,2.3,0.07,mat(0x6B7280,0.28,0.78),0.3,1.25,0.04);
 box(mast,0.95,0.12,0.11,mastMetal,0,2.42,0);
 box(mast,0.95,0.1,0.11,mastMetal,0,0.14,0);
 box(mast,0.035,2.25,0.035,0x1F1026,-0.12,1.28,0.07,0.4);
 box(mast,0.035,2.25,0.035,0x1F1026,0.12,1.28,0.07,0.4);
 var ram=cyl(mast,0.07,0.07,1.5,mat(0xB9C2CE,0.2,0.85),0,0.95,-0.05,14);
 var carriage=new THREE.Group();mast.add(carriage);
 box(carriage,0.9,0.55,0.07,VIO,0,0.35,0.05);
 for(var bb=-0.3;bb<=0.31;bb+=0.3)box(carriage,0.09,0.5,0.03,CHAMP,bb,0.35,0.1,0.4);
 [-0.3,0.3].forEach(function(fx){
  box(carriage,0.14,0.055,1.15,mat(0x6B7280,0.28,0.78),fx,0.06,0.62);
  var tip=box(carriage,0.14,0.035,0.3,mat(0x6B7280,0.28,0.78),fx,0.045,1.32);
  tip.rotation.x=0.1;
  box(carriage,0.14,0.42,0.06,mat(0x6B7280,0.28,0.78),fx,0.26,0.08);
 });
 var pallet=new THREE.Group();pallet.position.set(0,0.1,0.66);carriage.add(pallet);
 for(var i=0;i<4;i++)box(pallet,1.0,0.07,0.16,0xA97C50,0,0.04,-0.36+i*0.24,0.85);
 makeCarton(pallet,0.92,0,0.08,0);
 makeCarton(pallet,0.7,0.05,0.74,0,0xB98A5E);
 var driver=makeWorker(VIO,NAVY,SKIN[1],null,"sit");
 driver.scale.setScalar(0.92);driver.position.set(0,0.62,-0.55);g.add(driver);
 driver.userData.armL.rotation.x=-0.85;driver.userData.armR.rotation.x=-0.85;
 driver.userData.foreL.rotation.x=-0.25;driver.userData.foreR.rotation.x=-0.25;
 box(g,1.16,0.14,2.02,mat(0x1F1026,0.5,0.2),0,0.38,-0.15);
 sph(g,0.09,emis(0xFFE3A3,1.7),-0.38,0.92,0.86);sph(g,0.09,emis(0xFFE3A3,1.7),0.38,0.92,0.86);
 sph(g,0.07,emis(0xDC2626,1.4),-0.34,0.78,-1.42);sph(g,0.07,emis(0xDC2626,1.4),0.34,0.78,-1.42);
 var beacon=sph(g,0.11,emis(0xF59E0B,1.4),0,2.42,-0.85);
 return{group:g,update:function(t){
  wheels.forEach(function(w){w.rotation.x=t*4.2});
  carriage.position.y=0.25+ (Math.sin(t*0.85)*0.5+0.5)*0.95;
  beacon.material.emissiveIntensity=0.7+Math.abs(Math.sin(t*5))*1.8;
  driver.userData.torso.rotation.y=Math.sin(t*0.7)*0.16;
 }};
}
function driveLoop(obj,points,speed,offset){
 var curve=new THREE.CatmullRomCurve3(points.map(function(p){
  return new THREE.Vector3(p[0],0,p[1])}),true,"catmullrom",0.1);
 return function(t){
  var u=((t*speed+(offset||0))%1+1)%1;
  var pos=curve.getPointAt(u),tan=curve.getTangentAt(u);
  obj.position.set(pos.x,0,pos.z);
  obj.rotation.y=Math.atan2(tan.x,tan.z);
 };
}
function makeTree(parent,x,z,s){
 var g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s||1);parent.add(g);
 cyl(g,0.09,0.13,0.9,0x7C4A2D,0,0.45,0,10);
 sph(g,0.62,0x2F7D4F,0,1.35,0);
 sph(g,0.45,0x3E9B63,0.4,1.1,0.15);
 sph(g,0.4,0x256B43,-0.42,1.15,-0.1);
 return g;
}
function groundPlane(scene,w,d,color){
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color||0xF3E8FF,0.95));
 m.rotation.x=-Math.PI/2;m.receiveShadow=true;scene.add(m);return m;
}
var allScenes=[],envTex=null,softwareGL=false;
function detectSoftwareGL(renderer){
 try{
  var gl=renderer.getContext();
  var ext=gl.getExtension("WEBGL_debug_renderer_info");
  var name=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
  if(/swiftshader|llvmpipe|software/i.test(name))softwareGL=true;
 }catch(e){}
 return softwareGL;
}
function applyEnvironment(renderer){
 if(softwareGL)return;
 try{
  if(!envTex&&THREE.PMREMGenerator&&THREE.RoomEnvironment){
   var pmrem=new THREE.PMREMGenerator(renderer);
   envTex=pmrem.fromScene(new THREE.RoomEnvironment(),0.04).texture;
   pmrem.dispose();
  }
  if(envTex){
   var seen=new Set();
   allScenes.forEach(function(s){
    s.environment=envTex;s.environmentIntensity=0.42;
    s.traverse(function(o){
     if(o.material&&!seen.has(o.material)){seen.add(o.material);o.material.needsUpdate=true}
    });
   });
  }
 }catch(e){/* lights alone still carry the scenes */}
}
function baseScene(bg,fogColor,shadowSize){
 var scene=new THREE.Scene();
 scene.background=new THREE.Color(bg||0xFDF2FF);
 scene.fog=new THREE.Fog(fogColor||0xF3E8FF,42,95);
 scene.add(new THREE.HemisphereLight(0xFFF7ED,0xC4B5FD,0.82));
 var sun=new THREE.DirectionalLight(0xFFE9C4,2.7);
 sun.position.set(14,20,10);sun.castShadow=!isMobile;
 var sm=shadowSize||1024,bound=shadowSize?24:17;
 sun.shadow.mapSize.set(sm,sm);
 sun.shadow.camera.left=-bound;sun.shadow.camera.right=bound;
 sun.shadow.camera.top=bound;sun.shadow.camera.bottom=-bound;
 sun.shadow.camera.near=4;sun.shadow.camera.far=60;
 sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.025;sun.shadow.radius=4;
 scene.add(sun);
 var fill=new THREE.DirectionalLight(0xC4B5FD,0.5);
 fill.position.set(-16,10,-8);scene.add(fill);
 var rim=new THREE.DirectionalLight(0xE8C47A,0.85);
 rim.position.set(-6,9,-18);scene.add(rim);
 allScenes.push(scene);
 if(envTex){scene.environment=envTex;scene.environmentIntensity=0.42}
 return scene;
}
/* ---- keeping the 3D light ----
   A scene is made of hundreds of small meshes, and every mesh is a separate draw call. batchScene plays the animation
   once without drawing, notes which parts really move, and joins all the others that share a material. It looks the same. */
function materialKey(m){
 if(!m.isMeshStandardMaterial||m.map||m.transparent||m.normalMap||m.alphaMap)return m.uuid;
 return [m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity,m.roughness,m.metalness,m.envMapIntensity,m.side,m.flatShading,m.bumpMap?m.bumpMap.uuid:""].join("|");
}
function batchScene(scene,update){
 scene.updateMatrixWorld(true);
 var first=new Map(),moving=new Set(),alive=new Set();
 /* one number that changes when the look of a material changes */
 function look(m){return m&&!Array.isArray(m)?m.id+(m.emissiveIntensity||0)*7.13+m.opacity*3.7+(m.color?m.color.r*1.3+m.color.g*2.1+m.color.b*3.3:0):0}
 scene.traverse(function(o){
  o.updateMatrix();
  first.set(o,{m:o.matrix.clone(),v:o.visible,k:look(o.material),g:o.geometry&&o.geometry.attributes.position?o.geometry.attributes.position.version:0});
 });
 for(var i=0;i<130;i++){
  update(i*0.41);
  first.forEach(function(f,o){
   if(!moving.has(o)){o.updateMatrix();if(o.visible!==f.v||!o.matrix.equals(f.m))moving.add(o)}
   if(!alive.has(o)&&(look(o.material)!==f.k||o.isMesh&&o.geometry.attributes.position.version!==f.g))alive.add(o);
  });
 }
 update(0);scene.updateMatrixWorld(true);
 /* a material that changes over time must stay on its own mesh */
 var changing=new Set();alive.forEach(function(o){if(o.material)changing.add(o.material)});
 var groups=new Map();
 first.forEach(function(f,o){
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.children.length)return;
  if(moving.has(o)||alive.has(o)||changing.has(o.material)||o.userData.live||o.material.transparent||!o.visible)return;
  var a=o.parent;
  while(a&&a!==scene&&!moving.has(a)&&!a.userData.live){if(!a.visible)return;a=a.parent}
  if(!a)return;
  var key=a.uuid+"/"+materialKey(o.material)+"/"+o.castShadow+o.receiveShadow+o.renderOrder;
  if(!groups.has(key))groups.set(key,{parent:a,list:[]});
  groups.get(key).list.push(o);
 });
 var rel=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3();
 groups.forEach(function(gr){
  var inv=new THREE.Matrix4().copy(gr.parent.matrixWorld).invert();
  if(!isFinite(inv.elements[0]))return;
  var list=gr.list.filter(function(o){return o.matrixWorld.determinant()>0});
  if(list.length<2)return;
  var nv=0,ni=0;
  list.forEach(function(o){var g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  var pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni),vo=0,io=0;
  list.forEach(function(o){
   var g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,j;
   rel.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(rel);
   for(j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(rel);v.toArray(pos,(vo+j)*3);
    if(N){v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();v.toArray(nor,(vo+j)*3)}
    if(U){uv[(vo+j)*2]=U.getX(j);uv[(vo+j)*2+1]=U.getY(j)}
   }
   var n=g.index?g.index.count:P.count;
   for(j=0;j<n;j++)idx[io+j]=(g.index?g.index.getX(j):j)+vo;
   vo+=P.count;io+=n;
  });
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("normal",new THREE.BufferAttribute(nor,3));
  geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  var o0=list[0],joined=new THREE.Mesh(geo,o0.material);
  joined.castShadow=o0.castShadow;joined.receiveShadow=o0.receiveShadow;joined.renderOrder=o0.renderOrder;
  list.forEach(function(o){o.parent.remove(o)});
  gr.parent.add(joined);
 });
 scene.traverse(function(o){
  if(o.isDirectionalLight&&o.castShadow){o.shadow.autoUpdate=false;o.shadow.needsUpdate=true;scene.userData.sun=o}
 });
}
/* moving shadows are redrawn on every third frame only */
function refreshShadow(scene,force){
 var u=scene.userData;if(!u.sun)return;
 u.tick=(u.tick||0)+1;if(force||u.tick%3===1)u.sun.shadow.needsUpdate=true;
}
/* decides when the next 3D frame is due. On a slow computer it draws less often, so scrolling and forms stay responsive. */
function makePacer(base){
 var gap=base,last=0,prev=0,ema=16;
 return{
  due:function(now){
   var d=now-prev;prev=now;if(d>0&&d<400)ema=ema*0.9+d*0.1;
   return now-last>=gap-5;
  },
  drawn:function(now,cost){
   last=now;
   var want=Math.max(base,cost*4,ema>32?gap*1.12:gap*0.96);
   gap=Math.min(400,want);
  }
 };
}
function softParticles(scene,count,w,h,d){
 var cv=document.createElement("canvas");cv.width=cv.height=64;
 var g=cv.getContext("2d");
 var grad=g.createRadialGradient(32,32,2,32,32,30);
 grad.addColorStop(0,"rgba(255,240,200,0.95)");
 grad.addColorStop(1,"rgba(255,240,200,0)");
 g.fillStyle=grad;g.fillRect(0,0,64,64);
 var tex=new THREE.CanvasTexture(cv);
 var pos=new Float32Array(count*3);
 for(var i=0;i<count;i++){
  pos[i*3]=(Math.random()-0.5)*w;pos[i*3+1]=Math.random()*h+0.4;pos[i*3+2]=(Math.random()-0.5)*d;
 }
 var geo=new THREE.BufferGeometry();
 geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
 var pts=new THREE.Points(geo,new THREE.PointsMaterial({
  size:0.32,map:tex,transparent:true,opacity:0.55,depthWrite:false}));
 scene.add(pts);
 return{update:function(t){
  pts.rotation.y=t*0.016;
  pts.position.y=Math.sin(t*0.35)*0.22;
 }};
}



/* ===== scene 1: garment factory, real moving 3D ===== */
var factoryUpdaters=[];
var factoryScene=baseScene(0xFDF2FF,0xF3E8FF,2048);
(function buildFactory(){
 var scene=factoryScene;
 /* floor with tiles and zone strips */
 var floorCv=document.createElement("canvas");floorCv.width=floorCv.height=512;
 var fg=floorCv.getContext("2d");
 fg.fillStyle="#F7EDFF";fg.fillRect(0,0,512,512);
 fg.strokeStyle="rgba(91,33,182,0.16)";fg.lineWidth=2;
 for(var i=0;i<=8;i++){fg.beginPath();fg.moveTo(i*64,0);fg.lineTo(i*64,512);fg.stroke();
  fg.beginPath();fg.moveTo(0,i*64);fg.lineTo(512,i*64);fg.stroke()}
 var floorTex=new THREE.CanvasTexture(floorCv);
 floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat.set(5,3);
 floorTex.colorSpace=THREE.SRGBColorSpace;floorTex.anisotropy=8;
 var floor=new THREE.Mesh(new THREE.PlaneGeometry(38,22),
  new THREE.MeshStandardMaterial({map:floorTex,roughness:0.9}));
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 [[-12.5,0x7C3AED],[-3.5,0xB45309],[4.8,0x0F766E],[10.5,0x5B21B6],[15.5,0xB45309]].forEach(function(z){
  var strip=new THREE.Mesh(new THREE.PlaneGeometry(0.28,19),emis(z[1],0.35));
  strip.rotation.x=-Math.PI/2;strip.position.set(z[0],0.015,0);scene.add(strip);
 });
 /* back wall with glowing windows */
 var wall=box(scene,38,8.5,0.4,0xFFF3E2,0,4.25,-10.6,0.95);wall.castShadow=false;
 for(var wx=-16;wx<=16;wx+=4){
  var win=box(scene,3.1,3.4,0.12,emis(0xDDEBFF,0.55),wx,5.6,-10.35,0.3);win.castShadow=false;
  box(scene,3.24,0.12,0.14,AUB,wx,7.36,-10.33);box(scene,3.24,0.12,0.14,AUB,wx,3.84,-10.33);
  box(scene,0.1,3.4,0.14,AUB,wx,5.6,-10.33);
 }
 for(var px=-17;px<=17;px+=8.5)box(scene,0.55,8.5,0.55,VIO,px,4.25,-10.1);
 box(scene,38,0.5,0.6,AUB,0,8.55,-10.3);
 /* hanging lights and ceiling fans */
 var fans=[];
 [-11,-2,7,14].forEach(function(x,i){
  cyl(scene,0.035,0.035,1.5,0x374151,x,7.7,-2,8);
  var shade=cyl(scene,0.16,0.52,0.5,AUB,x,6.85,-2,20);
  var bulb=sph(scene,0.17,emis(0xFFE3A3,1.6),x,6.62,-2);bulb.castShadow=false;
  var fan=new THREE.Group();fan.position.set(x+2.6,7.35,2.6);scene.add(fan);
  cyl(fan,0.05,0.05,0.9,0x374151,0,0.5,0,8);
  sph(fan,0.2,VIO,0,0,0);
  for(var b=0;b<3;b++){
   var blade=box(fan,1.7,0.04,0.34,0xDDD6FE,0.95,0,0);
   var holder=new THREE.Group();holder.rotation.y=b*Math.PI*2/3;
   fan.add(holder);holder.add(blade);blade.position.set(0.95,0,0);
  }
  fans.push(fan);
 });
 factoryUpdaters.push(function(t){
  fans.forEach(function(f,i){f.rotation.y=t*(2.6+i*0.35)});
 });
 /* cutting zone */
 var cut=new THREE.Group();cut.position.set(-13.2,0,-2.4);scene.add(cut);
 box(cut,6.4,0.18,2.7,0xFFF7ED,0,1.0,0,0.5);
 [[-3,-1.15],[3,-1.15],[-3,1.15],[3,1.15]].forEach(function(p){box(cut,0.14,1.0,0.14,VIO,p[0],0.5,p[1])});
 FABRICS.slice(0,5).forEach(function(c,i){
  box(cut,4.9-i*0.22,0.09,2.05,c,-0.25,1.14+i*0.095,0,0.85);
 });
 var roll=cyl(cut,0.42,0.42,2.3,NAVY,2.95,1.45,0,24);roll.rotation.x=Math.PI/2;
 var rollCore=cyl(cut,0.13,0.13,2.5,CHAMP,2.95,1.45,0,14);rollCore.rotation.x=Math.PI/2;
 var gantry=new THREE.Group();cut.add(gantry);
 box(gantry,0.16,1.15,0.16,AUB,0,1.62,1.32);box(gantry,0.16,1.15,0.16,AUB,0,1.62,-1.32);
 box(gantry,0.2,0.2,2.85,CHAMP,0,2.22,0,0.4);
 var cutter=box(gantry,0.42,0.5,0.42,VIO,0,1.78,0);
 var bladeGlow=box(gantry,0.06,0.5,0.06,emis(0x22C55E,1.5),0,1.35,0);
 var cutWorker=makeWorker(TEAL,NAVY,SKIN[0],null);
 cutWorker.position.set(-13.2,0,0.15);scene.add(cutWorker);
 factoryUpdaters.push(function(t){
  gantry.position.x=Math.sin(t*0.55)*2.35;
  cutter.position.z=Math.sin(t*1.7)*0.85;
  bladeGlow.position.z=cutter.position.z;
  roll.rotation.y=t*1.4;
  cutWorker.position.x=-13.2+Math.sin(t*0.55)*2.35;
  cutWorker.rotation.y=Math.cos(t*0.55)>0?Math.PI/2:-Math.PI/2;
  walkPose(cutWorker,t,5.2,0);
 });
 /* sewing lines: operators, needles, spools, fabric */
 var needles=[],spools=[],operatorArms=[],fabricsMove=[];
 function sewingStation(x,z,rotY,color,shirt){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY;scene.add(g);
  box(g,1.9,0.12,0.95,0xFFF7ED,0,0.92,0,0.5);
  [[-0.85,-0.38],[0.85,-0.38],[-0.85,0.38],[0.85,0.38]].forEach(function(p){
   box(g,0.09,0.92,0.09,VIO,p[0],0.46,p[1])});
  var machine=makeSewingMachine(g,color);
  machine.group.position.set(-0.05,0.98,0);
  needles.push(machine);
  spools.push(machine.spool);
  var fabric=box(g,0.95,0.045,0.62,color,0.28,1.0,0.05,0.9);
  fabricsMove.push(fabric);
  /* seated operator */
  var op=makeWorker(shirt,NAVY,SKIN[Math.floor(Math.random()*SKIN.length)],null,"sit");
  op.position.set(0,0.18,0.95);op.rotation.y=Math.PI;op.scale.setScalar(0.96);g.add(op);
  op.userData.armL.rotation.x=-0.95;op.userData.armR.rotation.x=-0.95;
  operatorArms.push(op);
  box(g,0.62,0.09,0.58,VIO,0,0.62,1.02);
  box(g,0.62,0.72,0.09,VIO,0,1.05,1.3);
  cyl(g,0.06,0.06,0.62,0x374151,0,0.31,1.02,10);
  return g;
 }
 var cols=isMobile?3:5;
 for(var s=0;s<cols;s++){
  sewingStation(-8.6+s*2.75,-4.6,0,FABRICS[s%FABRICS.length],[PUR,TEAL,MAROON,BRONZE,NAVY][s%5]);
  sewingStation(-8.6+s*2.75,-0.7,0,FABRICS[(s+3)%FABRICS.length],[BRONZE,PUR,NAVY,TEAL,MAROON][s%5]);
 }
 factoryUpdaters.push(function(t){
  needles.forEach(function(m,i){
   m.needle.position.y=m.needleBaseY+Math.sin(t*17+i*1.7)*0.07;
   m.wheel.rotation.x=t*9+i;
  });
  spools.forEach(function(sp,i){sp.rotation.y=t*(5+i*0.4)});
  fabricsMove.forEach(function(f,i){f.position.x=0.28+Math.sin(t*2.2+i)*0.07});
  operatorArms.forEach(function(op,i){
   op.userData.armL.rotation.x=-0.95+Math.sin(t*3.4+i*1.3)*0.13;
   op.userData.armR.rotation.x=-0.95+Math.cos(t*3.4+i*1.3)*0.13;
   op.userData.torso.rotation.x=0.1+Math.sin(t*1.7+i)*0.035;
  });
 });
 /* garment rail with sliding shirts */
 var rail=new THREE.Group();rail.position.set(-4.5,0,4.9);scene.add(rail);
 box(rail,0.1,2.5,0.1,0x374151,-3.6,1.25,0,0.35);
 box(rail,0.1,2.5,0.1,0x374151,3.6,1.25,0,0.35);
 var bar=cyl(rail,0.045,0.045,7.4,CHAMP,0,2.48,0,12);bar.rotation.z=Math.PI/2;
 var shirtShape=new THREE.Shape();
 shirtShape.moveTo(-0.16,0);shirtShape.lineTo(-0.52,-0.28);shirtShape.lineTo(-0.36,-0.52);
 shirtShape.lineTo(-0.3,-0.44);shirtShape.lineTo(-0.3,-1.25);shirtShape.lineTo(0.3,-1.25);
 shirtShape.lineTo(0.3,-0.44);shirtShape.lineTo(0.36,-0.52);shirtShape.lineTo(0.52,-0.28);
 shirtShape.lineTo(0.16,0);shirtShape.quadraticCurveTo(0,-0.14,-0.16,0);
 var shirtGeo=new THREE.ExtrudeGeometry(shirtShape,{depth:0.09,bevelEnabled:true,bevelThickness:0.02,bevelSize:0.02,bevelSegments:1});
 var shirts=[];
 for(var sh=0;sh<(isMobile?6:10);sh++){
  var shirt=new THREE.Mesh(shirtGeo,mat(FABRICS[sh%FABRICS.length],0.85));
  shirt.castShadow=true;
  var holder=new THREE.Group();holder.position.set(-3.3+sh*0.72,2.44,0);
  shirt.position.z=-0.045;holder.add(shirt);rail.add(holder);
  shirts.push(holder);
 }
 factoryUpdaters.push(function(t){
  shirts.forEach(function(h,i){
   h.position.x=-3.3+((i*0.72+t*0.34)%7.2);
   h.rotation.z=Math.sin(t*2.1+i*1.4)*0.055;
  });
 });
 /* quality station */
 var qc=new THREE.Group();qc.position.set(6.4,0,-4.4);scene.add(qc);
 box(qc,3.4,0.16,1.7,0xFFF7ED,0,1.0,0,0.5);
 [[-1.55,-0.7],[1.55,-0.7],[-1.55,0.7],[1.55,0.7]].forEach(function(p){box(qc,0.12,1.0,0.12,TEAL,p[0],0.5,p[1])});
 var qcGarment=box(qc,1.5,0.07,1.05,MAROON,-0.5,1.12,0,0.9);
 box(qc,1.1,0.3,0.8,TEAL,1.05,1.24,-0.25,0.9);
 box(qc,1.0,0.26,0.72,NAVY,1.05,1.52,-0.25,0.9);
 var qcChart=chartTexture();
 var monitor=box(qc,1.5,0.95,0.08,AUB,0.7,2.15,-0.72,0.4);
 var screen=new THREE.Mesh(new THREE.PlaneGeometry(1.36,0.82),
  new THREE.MeshBasicMaterial({map:qcChart.tex}));
 screen.position.set(0.7,2.15,-0.67);qc.add(screen);
 cyl(qc,0.05,0.05,0.85,0x374151,0.7,1.45,-0.72,10);
 var qcLamp=cyl(qc,0.035,0.035,1.25,0x374151,-1.35,1.7,-0.55,8);qcLamp.rotation.z=-0.55;
 sph(qc,0.14,emis(0xFFE3A3,1.7),-1.02,2.28,-0.55);
 var qcWorker=makeWorker(0x0F766E,NAVY,SKIN[2],null);
 qcWorker.position.set(6.0,0,-2.75);qcWorker.rotation.y=Math.PI;scene.add(qcWorker);
 var checkRing=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.045,12,36),emis(GREEN,1.1));
 checkRing.position.set(5.9,2.65,-4.4);scene.add(checkRing);
 factoryUpdaters.push(function(t){
  qcGarment.rotation.y=Math.sin(t*0.9)*0.16;
  qcGarment.position.y=1.12+Math.max(0,Math.sin(t*1.8))*0.07;
  qcWorker.userData.armL.rotation.x=-0.85+Math.sin(t*2.6)*0.28;
  qcWorker.userData.armR.rotation.x=-0.85+Math.cos(t*2.6)*0.28;
  qcWorker.userData.torso.rotation.x=0.14+Math.sin(t*1.3)*0.04;
  checkRing.rotation.y=t*1.6;
  checkRing.scale.setScalar(1+Math.sin(t*3)*0.1);
  if(Math.floor(t*2)!==Math.floor((t-0.016)*2))qcChart.draw(t);
 });
 /* packing conveyor and robot arm */
 var conveyor=makeConveyor(scene,8.6,11.4,1.6,0);
 factoryUpdaters.push(conveyor.update);
 var robot=new THREE.Group();robot.position.set(9.2,0,4.15);scene.add(robot);
 contactShadow(robot,1.9,1.9,0.015);
 cyl(robot,0.58,0.72,0.42,mat(AUB,0.4,0.3),0,0.21,0,28);
 cyl(robot,0.66,0.66,0.09,mat(CHAMP,0.32,0.55),0,0.46,0,28);
 for(var bolt=0;bolt<6;bolt++)
  sph(robot,0.045,mat(0x374151,0.3,0.7),
   Math.cos(bolt*Math.PI/3)*0.6,0.44,Math.sin(bolt*Math.PI/3)*0.6);
 cyl(robot,0.36,0.44,0.8,mat(VIO,0.38,0.3),0,0.88,0,24);
 var robotBeacon=sph(robot,0.09,emis(GREEN,1.5),0.4,1.12,0.25);
 var shoulder=new THREE.Group();shoulder.position.y=1.28;robot.add(shoulder);
 sph(shoulder,0.34,mat(CHAMP,0.26,0.68),0,0,0);
 var shRing=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.05,10,30),mat(AUB,0.4,0.35));
 shRing.rotation.x=Math.PI/2;shRing.castShadow=true;shoulder.add(shRing);
 var upper=cyl(shoulder,0.15,0.2,1.66,mat(PUR,0.4,0.28),0,0.82,0,20);
 box(shoulder,0.1,1.3,0.3,mat(CHAMP,0.36,0.45),0.17,0.82,0);
 var cablePts=[new THREE.Vector3(-0.2,0.05,-0.12),new THREE.Vector3(-0.34,0.8,-0.2),
  new THREE.Vector3(-0.18,1.55,-0.1)];
 shoulder.add(new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts),20,0.035,8),
  mat(0x2A1030,0.55,0.1)));
 var elbow=new THREE.Group();elbow.position.y=1.62;shoulder.add(elbow);
 sph(elbow,0.28,mat(CHAMP,0.26,0.68),0,0,0);
 var elRing=new THREE.Mesh(new THREE.TorusGeometry(0.28,0.045,10,28),mat(AUB,0.4,0.35));
 elRing.rotation.x=Math.PI/2;elRing.castShadow=true;elbow.add(elRing);
 cyl(elbow,0.12,0.16,1.42,mat(VIO,0.4,0.28),0,0.68,0,20);
 box(elbow,0.08,1.05,0.24,mat(CHAMP,0.36,0.45),0.14,0.68,0);
 var wrist=new THREE.Group();wrist.position.y=1.42;elbow.add(wrist);
 sph(wrist,0.2,mat(AUB,0.38,0.35),0,0,0);
 cyl(wrist,0.13,0.16,0.24,mat(0x374151,0.3,0.7),0,0.16,0,18);
 box(wrist,0.54,0.13,0.5,mat(CHAMP,0.34,0.5),0,0.3,0);
 var gripL=box(wrist,0.07,0.58,0.28,mat(0x374151,0.3,0.7),-0.3,0.6,0);
 var gripR=box(wrist,0.07,0.58,0.28,mat(0x374151,0.3,0.7),0.3,0.6,0);
 box(gripL,0.2,0.06,0.28,mat(0x374151,0.3,0.7),0.1,0.3,0);
 box(gripR,0.2,0.06,0.28,mat(0x374151,0.3,0.7),-0.1,0.3,0);
 var heldCarton=makeCarton(wrist,0.62,-0.0,0.34,0);
 heldCarton.rotation.x=Math.PI;
 var palletStack=new THREE.Group();palletStack.position.set(12.6,0,4.6);scene.add(palletStack);
 for(var pi=0;pi<4;pi++)box(palletStack,1.5,0.08,0.22,0xA97C50,0,0.05,-0.55+pi*0.37,0.85);
 makeCarton(palletStack,1.05,-0.2,0.1,0);
 makeCarton(palletStack,1.05,0.75,0.1,0.25,0xB98A5E);
 var stackTop=makeCarton(palletStack,0.9,0.15,0.86,0.05);
 factoryUpdaters.push(function(t){
  var cyc=(t*0.22)%1;
  var swing=Math.sin(cyc*Math.PI*2);
  shoulder.rotation.y=swing*0.85;
  shoulder.rotation.z=0.55+Math.sin(cyc*Math.PI*4)*0.22;
  elbow.rotation.z=-1.15+Math.cos(cyc*Math.PI*4)*0.3;
  wrist.rotation.z=0.6+Math.sin(cyc*Math.PI*2+1)*0.2;
  var grip=0.24+Math.abs(Math.sin(cyc*Math.PI*2))*0.13;
  gripL.position.x=-grip;gripR.position.x=grip;
  heldCarton.visible=cyc>0.18&&cyc<0.72;
  stackTop.visible=cyc>=0.72||cyc<0.18;
  stackTop.position.y=0.86+Math.max(0,Math.sin((cyc-0.72)*Math.PI*3.5))*0.05;
  robotBeacon.material.emissiveIntensity=0.8+Math.abs(Math.sin(t*4))*1.6;
 });
 /* warehouse racks and dispatch dock */
 var rack=new THREE.Group();rack.position.set(14.8,0,-6.8);scene.add(rack);
 for(var lvl=0;lvl<3;lvl++){
  box(rack,5.6,0.14,1.5,BRONZE,0,0.55+lvl*1.25,0,0.5);
  for(var rc=0;rc<4;rc++){
   if((lvl+rc)%5!==4)makeCarton(rack,0.95,-2.05+rc*1.38,0.62+lvl*1.25,0,
    [0xC89B6A,0xB98A5E,0xD9B98A][(lvl+rc)%3]);
  }
 }
 [[-2.75,-0.68],[2.75,-0.68],[-2.75,0.68],[2.75,0.68]].forEach(function(p){
  box(rack,0.14,3.9,0.14,VIO,p[0],1.95,p[1])});
 var dock=new THREE.Group();dock.position.set(16.6,0,5.2);dock.rotation.y=-Math.PI/2;scene.add(dock);
 box(dock,5.2,4.4,0.35,AUB,0,2.2,-1.4);
 for(var sl=0;sl<6;sl++)box(dock,4.3,0.14,0.1,0xDDD6FE,0,0.75+sl*0.52,-1.18);
 var truck=box(dock,3.6,2.9,1.2,0xFFF7ED,0,1.85,-0.45,0.5);
 box(dock,3.7,0.24,1.3,CHAMP,0,3.42,-0.45,0.4);
 box(dock,0.12,2.5,0.06,VIO,0,1.8,0.18);
 makeCarton(dock,0.95,-1.9,0,0.7);makeCarton(dock,0.95,-0.85,0,0.85,0xB98A5E);
 makeCarton(dock,0.8,-1.35,0.72,0.75);
 /* forklift driving the aisle */
 var forklift=makeForklift(scene,CHAMP);
 var forkDrive=driveLoop(forklift.group,
  [[13.8,-3.4],[15.8,0.5],[14.6,4.4],[10.5,6.4],[5.5,6.2],[7.8,2.8],[11.5,-1.2]],0.021,0.12);
 factoryUpdaters.push(function(t){forkDrive(t);forklift.update(t)});
 /* walking workers with bundles, boxes, tablet */
 var walkers=[
  pathWalker(scene,makeWorker(PUR,NAVY,SKIN[1],"bundle"),
   [[-15,2.8],[-9,3.4],[-2,3.1],[3,3.6],[5.2,1.2],[0,0.9],[-8,1.1],[-14,1.4]],0.03,0,0.05),
  pathWalker(scene,makeWorker(BRONZE,0x374151,SKIN[3],"box"),
   [[5.8,-1.4],[8.6,-0.8],[11,-1.6],[13.5,-2.6],[11.5,-4.2],[7.5,-3.6]],0.036,2.1,0.4),
  pathWalker(scene,makeWorker(NAVY,0x1F2937,SKIN[0],"tablet"),
   [[-11,6.8],[-4,7.3],[3,7.0],[8.5,7.4],[4,8.6],[-5,8.7],[-11,8.2]],0.026,4.0,0.65),
  pathWalker(scene,makeWorker(MAROON,NAVY,SKIN[2],null),
   [[-15.5,-6.5],[-10,-7.2],[-3,-6.8],[2,-7.4],[4.5,-5.8],[-2,-5.2],[-10,-5.4]],0.032,1.2,0.8)
 ];
 if(!isMobile)walkers.push(pathWalker(scene,makeWorker(TEAL,0x374151,SKIN[1],"bundle"),
  [[1.5,5.6],[5.5,5.2],[7.2,3.4],[3.8,2.6],[0.8,3.8]],0.04,3.3,0.25));
 walkers.forEach(function(w){factoryUpdaters.push(w.update)});
 /* zone labels */
 [["Cutting",-13.2,4.3,-2.4],["Sewing · Line 2",-3.4,4.5,-2.6],
  ["Quality",6.4,4.1,-4.4],["Packing",11.4,3.6,1.6],["Dispatch",15.2,4.9,4.6]
 ].forEach(function(l){
  var sp=labelSprite(l[0]);sp.position.set(l[1],l[2],l[3]);scene.add(sp);
 });
 /* active zone highlight ring */
 var ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,0.07,12,64),emis(CHAMP,1.2));
 ring.rotation.x=Math.PI/2;ring.position.set(-3.4,0.08,-2.6);scene.add(ring);
 window.__factoryRing=ring;ring.userData.live=true;
 var particles=softParticles(scene,isMobile?90:220,36,6.5,19);
 factoryUpdaters.push(particles.update);
 factoryUpdaters.push(function(t){
  ring.scale.setScalar(1+Math.sin(t*2.6)*0.07);
  ring.material.emissiveIntensity=0.85+Math.sin(t*2.6)*0.45;
 });
})();



/* factory renderer and camera: presets, scroll flyover, drag orbit, zoom */
var factoryRenderer=null,factoryCamera=null,factoryVisible=false,factoryPaused=reduced;
var camPresets=[
 {pos:[0,15.5,21.5],tgt:[0.5,0.8,-1.6],ring:[-3.4,-2.6]},
 {pos:[-13.4,6.4,7.6],tgt:[-13.2,1.1,-2.2],ring:[-13.2,-2.4]},
 {pos:[-3.2,6.8,7.8],tgt:[-3.6,1.0,-2.8],ring:[-3.4,-2.6]},
 {pos:[6.6,6.2,4.6],tgt:[6.4,1.2,-4.2],ring:[6.4,-4.4]},
 {pos:[13.8,7.4,12.6],tgt:[13.2,1.0,2.4],ring:[13.6,3.2]}
];
var camDesired={pos:new THREE.Vector3(0,15.5,21.5),tgt:new THREE.Vector3(0.5,0.8,-1.6)};
var camCurrent={pos:camDesired.pos.clone(),tgt:camDesired.tgt.clone()};
var camZoom=1,camYaw=0,camPitch=0,camIndex=0,scrollPos=null;
function setDesiredFromPreset(i){
 var p=camPresets[i];
 camDesired.pos.set(p.pos[0],p.pos[1],p.pos[2]);
 camDesired.tgt.set(p.tgt[0],p.tgt[1],p.tgt[2]);
 if(window.__factoryRing)window.__factoryRing.position.set(p.ring[0],0.08,p.ring[1]);
}
window.__factorySetCam=function(i,zoom){
 camIndex=i;scrollPos=null;camZoom=zoom||1;camYaw=0;camPitch=0;
 setDesiredFromPreset(i);
 if(reduced)renderFactoryOnce(2.4);
};
window.__factoryZoom=function(zoom){
 camZoom=zoom;if(reduced)renderFactoryOnce(2.4);
};
window.__factoryPan=function(dx,dy){
 camYaw=Math.max(-0.65,Math.min(0.65,dx));
 camPitch=Math.max(-0.3,Math.min(0.38,dy));
 if(reduced)renderFactoryOnce(2.4);
};
window.__factoryScroll=function(pos){
 scrollPos=pos;
 var i=Math.max(0,Math.min(camPresets.length-2,Math.floor(pos)));
 var f=Math.max(0,Math.min(1,pos-i));
 var a=camPresets[i],b=camPresets[i+1];
 camDesired.pos.set(
  a.pos[0]+(b.pos[0]-a.pos[0])*f,
  a.pos[1]+(b.pos[1]-a.pos[1])*f,
  a.pos[2]+(b.pos[2]-a.pos[2])*f);
 camDesired.tgt.set(
  a.tgt[0]+(b.tgt[0]-a.tgt[0])*f,
  a.tgt[1]+(b.tgt[1]-a.tgt[1])*f,
  a.tgt[2]+(b.tgt[2]-a.tgt[2])*f);
 if(window.__factoryRing)window.__factoryRing.position.set(
  a.ring[0]+(b.ring[0]-a.ring[0])*f,0.08,
  a.ring[1]+(b.ring[1]-a.ring[1])*f);
};
window.__factoryPause=function(p){factoryPaused=p||reduced};
function applyCamera(){
 if(!factoryCamera)return;
 camCurrent.pos.lerp(camDesired.pos,0.088);
 camCurrent.tgt.lerp(camDesired.tgt,0.107);
 var offset=camCurrent.pos.clone().sub(camCurrent.tgt);
 offset.multiplyScalar(1/Math.max(0.55,camZoom));
 var sph=new THREE.Spherical().setFromVector3(offset);
 sph.theta+=camYaw;
 sph.phi=Math.max(0.32,Math.min(1.42,sph.phi-camPitch));
 offset.setFromSpherical(sph);
 factoryCamera.position.copy(camCurrent.tgt).add(offset);
 factoryCamera.lookAt(camCurrent.tgt);
}
function renderFactoryOnce(t){
 if(!factoryRenderer)return;
 factoryUpdaters.forEach(function(u){u(t)});
 camCurrent.pos.copy(camDesired.pos);camCurrent.tgt.copy(camDesired.tgt);
 applyCamera();refreshShadow(factoryScene,true);
 factoryRenderer.render(factoryScene,factoryCamera);
}
try{
 batchScene(factoryScene,function(t){factoryUpdaters.forEach(function(u){u(t)})});
 factoryRenderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
 factoryRenderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
 factoryRenderer.shadowMap.enabled=!isMobile;
 factoryRenderer.shadowMap.type=THREE.PCFSoftShadowMap;
 factoryRenderer.outputColorSpace=THREE.SRGBColorSpace;
 factoryRenderer.toneMapping=THREE.ACESFilmicToneMapping;
 factoryRenderer.toneMappingExposure=1.08;
 if(detectSoftwareGL(factoryRenderer))factoryRenderer.shadowMap.enabled=false;
 container.appendChild(factoryRenderer.domElement);
 /* environment reflections compile after first paint so load stays fast */
 setTimeout(function(){applyEnvironment(factoryRenderer);renderFactoryOnce(2.4)},900);
 factoryCamera=new THREE.PerspectiveCamera(46,1.6,0.1,120);
 function sizeFactory(){
  var w=container.clientWidth||800,h=container.clientHeight||440;
  factoryRenderer.setSize(w,h,false);
  factoryCamera.aspect=w/h;factoryCamera.updateProjectionMatrix();
  if(reduced)renderFactoryOnce(2.4);
 }
 sizeFactory();
 window.addEventListener("resize",sizeFactory);
 if("ResizeObserver" in window)new ResizeObserver(sizeFactory).observe(container);
 if("IntersectionObserver" in window){
  new IntersectionObserver(function(es){es.forEach(function(e){
   factoryVisible=e.isIntersecting})},{threshold:0.02,rootMargin:"0px"}).observe(container);
 }else factoryVisible=true;
 setDesiredFromPreset(0);
 renderFactoryOnce(2.4);
 if(reduced){renderFactoryOnce(2.4)}
 else{
  var clockStart=performance.now();
  var pace=makePacer(33);
  (function loop(){
   requestAnimationFrame(loop);
   if(!factoryVisible||factoryPaused||document.hidden)return;
   var nowMs=performance.now();
   if(!pace.due(nowMs))return;
   var t=(nowMs-clockStart)/1000;
   factoryUpdaters.forEach(function(u){u(t)});
   applyCamera();refreshShadow(factoryScene);
   factoryRenderer.render(factoryScene,factoryCamera);
   pace.drawn(nowMs,performance.now()-nowMs);
  })();
 }
}catch(err){
 container.innerHTML='<div class="factory-fallback">Live 3D factory needs WebGL. The dashboard beside it shows the same workflow running.</div>';
}



/* ===== scenes 2 to 5 and connected sites: mini live 3D cards ===== */
function miniCam(x,y,z,tx,ty,tz){
 var cam=new THREE.PerspectiveCamera(44,1.7,0.1,90);
 cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);
 cam.userData.base=new THREE.Vector3(x,y,z);
 cam.userData.tgt=new THREE.Vector3(tx,ty,tz);
 return cam;
}
function swayCam(cam,t,amt){
 cam.position.x=cam.userData.base.x+Math.sin(t*0.24)*amt;
 cam.position.y=cam.userData.base.y+Math.sin(t*0.31+1)*amt*0.35;
 cam.lookAt(cam.userData.tgt);
}
function rackUnit(scene,x,z,rotY){
 var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY||0;scene.add(g);
 for(var lvl=0;lvl<3;lvl++){
  box(g,4.6,0.13,1.35,BRONZE,0,0.5+lvl*1.18,0,0.5);
  for(var c=0;c<3;c++){
   if((lvl+c)%4!==3)makeCarton(g,0.92,-1.5+c*1.5,0.57+lvl*1.18,0,
    [0xC89B6A,0xB98A5E,0xD9B98A][(lvl+c)%3]);
  }
 }
 [[-2.25,-0.6],[2.25,-0.6],[-2.25,0.6],[2.25,0.6]].forEach(function(p){
  box(g,0.13,3.7,0.13,VIO,p[0],1.85,p[1])});
 return g;
}
function makeVehicle(parent,color,len,isBus){
 var g=new THREE.Group();parent.add(g);
 var L=len||4.6;
 contactShadow(g,2.3,L*1.04,0.015);
 var paint=typeof color==="object"?color:mat(color,0.36,0.22);
 box(g,1.7,1.55,L,paint,0,1.25,0);
 box(g,1.74,0.34,L*0.98,mat(CHAMP,0.38,0.3),0,2.12,0);
 box(g,1.72,0.22,L*0.99,mat(AUB,0.45,0.2),0,0.55,0);
 var shield=box(g,1.5,0.66,0.08,mat(0x9FD8F5,0.12,0.4),0,1.62,L/2+0.02);
 shield.rotation.x=-0.08;
 box(g,1.1,0.34,0.07,mat(0x2A1030,0.45,0.3),0,0.92,L/2+0.03);
 box(g,0.3,0.09,0.06,0xFFF7ED,0,0.68,L/2+0.04,0.5);
 box(g,0.06,0.34,0.2,0x2A1030,0.95,1.78,L/2-0.25,0.45);
 box(g,0.06,0.34,0.2,0x2A1030,-0.95,1.78,L/2-0.25,0.45);
 for(var i=0;i<4;i++){
  box(g,0.06,0.55,0.72,mat(0x9FD8F5,0.12,0.4),0.86,1.62,-L/2+0.8+i*(L/4));
  box(g,0.06,0.55,0.72,mat(0x9FD8F5,0.12,0.4),-0.86,1.62,-L/2+0.8+i*(L/4));
 }
 if(isBus)box(g,1.74,0.3,L*0.9,VIO,0,0.78,0,0.45);
 var wheels=[];
 [[-0.82,L/2-0.85],[0.82,L/2-0.85],[-0.82,-L/2+0.85],[0.82,-L/2+0.85]].forEach(function(p){
  var w=cyl(g,0.42,0.42,0.24,0x1F1026,p[0],0.42,p[1],22);
  w.rotation.z=Math.PI/2;wheels.push(w);
  var hub=cyl(g,0.19,0.19,0.26,mat(CHAMP,0.3,0.6),p[0],0.42,p[1],16);
  hub.rotation.z=Math.PI/2;wheels.push(hub);
 });
 sph(g,0.11,emis(0xFFE3A3,1.5),-0.55,0.95,L/2+0.05);
 sph(g,0.11,emis(0xFFE3A3,1.5),0.55,0.95,L/2+0.05);
 return{group:g,update:function(t){
  wheels.forEach(function(w){w.rotation.x=t*5});
  g.position.y=Math.abs(Math.sin(t*7))*0.025;
 }};
}
function building(scene,x,z,w,h,d,wall,roof,rotY){
 var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotY||0;scene.add(g);
 box(g,w,h,d,wall,0,h/2,0,0.85);
 var roofMesh=box(g,w+0.5,0.32,d+0.5,roof,0,h+0.16,0,0.6);
 roofMesh.rotation.z=0.0;
 box(g,w*0.24,h*0.52,0.12,AUB,0,h*0.26,d/2+0.04);
 for(var i=-1;i<=1;i++){
  if(i!==0)box(g,w*0.2,h*0.3,0.1,emis(0xFFE9C4,0.65),i*w*0.32,h*0.62,d/2+0.04,0.3);
 }
 return g;
}
var miniBuilders={
warehouse:function(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,34,24,0xEFE3FF);
 var ups=[];
 rackUnit(scene,-4.6,-3.6,0.12);rackUnit(scene,1.2,-4.4,-0.06);rackUnit(scene,6.8,-3.4,0.2);
 var conv=makeConveyor(scene,8.5,0.5,2.6,0);ups.push(conv.update);
 var fork=makeForklift(scene,VIO);
 var drive=driveLoop(fork.group,[[-6.5,0.8],[-2,1.2],[3,0.6],[6.8,1.4],[5.5,5.2],[-1,5.8],[-6,4.6]],0.03,0.2);
 ups.push(function(t){drive(t);fork.update(t)});
 var scanner=makeWorker(TEAL,NAVY,SKIN[1],"tablet");
 var walk=pathWalker(scene,scanner,[[-5,4.4],[0,4.9],[5,4.3],[2,6.4],[-3.5,6.2]],0.038,1,0.3);
 ups.push(walk.update);
 var beam=box(scene,0.05,0.05,2.4,emis(GREEN,1.6),0,1.5,0);beam.castShadow=false;
 ups.push(function(t){
  beam.position.set(scanner.position.x+Math.sin(scanner.rotation.y)*1.3,1.45,
   scanner.position.z+Math.cos(scanner.rotation.y)*1.3);
  beam.rotation.y=scanner.rotation.y;
  beam.material.emissiveIntensity=0.8+Math.abs(Math.sin(t*6))*1.6;
 });
 var truck=makeVehicle(scene,0xFFF7ED,5.2,false);
 truck.group.position.set(8.6,0,4.8);truck.group.rotation.y=Math.PI/2+0.25;
 ups.push(truck.update);
 var sp=labelSprite("Warehouse · live",null,null,0.85);sp.position.set(0,5.6,-3.6);scene.add(sp);
 var cam=miniCam(0,9.5,15.5,0,0.8,-0.5);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.9)}};
},
distributor:function(){
 var scene=baseScene(0xFFF7ED);groundPlane(scene,34,24,0xF7EDFF);
 var ups=[];
 var shop=building(scene,-4.8,-3.4,7.5,4.4,4.6,0xFFF3E2,VIO,0.14);
 box(shop,7.9,0.16,1.7,MAROON,0,3.05,3.0,0.6).rotation.x=0.28;
 var sign=labelSprite("Distributor",null,null,0.8);sign.position.set(-4.8,5.6,-2.2);scene.add(sign);
 for(var c=0;c<5;c++)makeCarton(scene,0.95,-7.6+c*1.25,0,0.4,[0xC89B6A,0xB98A5E][c%2]);
 makeCarton(scene,0.85,-6.4,0.72,0.35);makeCarton(scene,0.85,-4.9,0.72,0.45,0xB98A5E);
 var van=makeVehicle(scene,CHAMP,4.4,false);
 var drive=driveLoop(van.group,[[5.5,4.8],[0.5,5.6],[-4.5,4.6],[-6.8,1.8],[-1,1.2],[4.8,1.6],[7.2,3.2]],0.028,0.1);
 ups.push(function(t){drive(t);van.update(t)});
 var loader=makeWorker(BRONZE,NAVY,SKIN[0],"box");
 var walk=pathWalker(scene,loader,[[-2.2,1.8],[1.5,2.4],[4.2,3.4],[1,4.4],[-2.6,3.8]],0.04,0.5,0.55);
 ups.push(walk.update);
 var clerk=makeWorker(PUR,0x374151,SKIN[3],"tablet");
 var walk2=pathWalker(scene,clerk,[[-7.5,-0.6],[-4,-0.2],[-1.2,-0.7],[-4.2,-1.5]],0.034,2.4,0.15);
 ups.push(walk2.update);
 makeTree(scene,7.6,-3.4,1.25);makeTree(scene,-9.2,2.8,1.0);makeTree(scene,8.8,0.8,0.9);
 var routePts=[new THREE.Vector3(-4.8,4.9,-2.4),new THREE.Vector3(0,6.4,1.5),
  new THREE.Vector3(5.5,5.2,4.2)];
 var route=new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(routePts),40,0.045,8),
  emis(CHAMP,0.9));
 scene.add(route);
 var packet=sph(scene,0.22,emis(GREEN,1.4),0,5,0);
 var curve=new THREE.CatmullRomCurve3(routePts);
 ups.push(function(t){
  var p=curve.getPointAt((t*0.14)%1);packet.position.copy(p);
  packet.scale.setScalar(1+Math.sin(t*6)*0.22);
 });
 var cam=miniCam(0.5,9.8,15.8,-0.5,0.9,0.4);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.9)}};
},
school:function(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,34,24,0xE7F6E9);
 var ups=[];
 var school=building(scene,-3.6,-4.2,10.5,5.2,5,0xFFF3E2,VIO,0.08);
 var tower=box(school,2.2,3.2,2.2,0xFFF3E2,0,6.6,0,0.85);
 var spire=cyl(school,0.06,1.65,1.9,AUB,0,9.1,0,4);spire.rotation.y=Math.PI/4;
 var clockFace=cyl(school,0.62,0.62,0.1,0xFFF7ED,0,7.1,1.14,28);clockFace.rotation.x=Math.PI/2;
 var hand1=box(school,0.07,0.5,0.05,AUB,0,7.28,1.22);
 var hand2=box(school,0.06,0.38,0.05,BRONZE,0.13,7.05,1.22);hand2.rotation.z=-1.1;
 var flagPole=cyl(scene,0.045,0.045,5.6,0x374151,3.4,2.8,-1.2,10);
 var flagGeo=new THREE.PlaneGeometry(1.7,1.0,12,6);
 var flag=new THREE.Mesh(flagGeo,new THREE.MeshStandardMaterial({
  color:CHAMP,side:THREE.DoubleSide,roughness:0.8}));
 flag.position.set(4.28,5.05,-1.2);flag.castShadow=true;scene.add(flag);
 var flagBase=flagGeo.attributes.position.array.slice();
 ups.push(function(t){
  var pos=flagGeo.attributes.position;
  for(var i=0;i<pos.count;i++){
   var x=flagBase[i*3];
   pos.setZ(i,Math.sin(t*5+x*2.6)*0.14*(x+0.85)/1.7);
  }
  pos.needsUpdate=true;flagGeo.computeVertexNormals();
  hand1.rotation.z=-t*0.5;
 });
 var bus=makeVehicle(scene,0xF59E0B,6.2,true);
 var drive=driveLoop(bus.group,[[7.5,4.6],[1,5.6],[-5.5,4.8],[-8,2.2],[-2,1.4],[5,1.8],[8.4,3.0]],0.024,0.3);
 ups.push(function(t){drive(t);bus.update(t)});
 var kidColors=[PUR,TEAL,MAROON,BRONZE,NAVY];
 for(var k=0;k<(isMobile?3:5);k++){
  var kid=makeWorker(kidColors[k],NAVY,SKIN[k%4],k%2?"bundle":null);
  kid.scale.setScalar(0.68);
  var walk=pathWalker(scene,kid,
   [[-6+k*0.7,0.6],[-1+k*0.5,1.1],[3.2,0.4],[1.2,-0.9],[-3.5,-0.6]],
   0.04+k*0.004,k*1.7,k*0.19);
  ups.push(walk.update);
 }
 makeTree(scene,7.8,-3.8,1.35);makeTree(scene,-9.6,-1.5,1.1);
 makeTree(scene,8.9,0.6,0.95);makeTree(scene,-9.8,3.6,0.9);
 var sp=labelSprite("School · live",null,null,0.85);sp.position.set(-3.6,7.4,-3.4);scene.add(sp);
 var cam=miniCam(0.5,10,16.5,-0.8,1.1,-0.6);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.9)}};
},
owner:function(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,32,22,0xF3E8FF);
 var ups=[];
 box(scene,17,7.6,0.4,0xFFF3E2,0,3.8,-6.4,0.95).castShadow=false;
 var chart=chartTexture();
 var screenFrame=box(scene,8.6,5.0,0.22,AUB,-2.6,4.1,-6.05,0.4);
 var screen=new THREE.Mesh(new THREE.PlaneGeometry(8.1,4.55),
  new THREE.MeshBasicMaterial({map:chart.tex}));
 screen.position.set(-2.6,4.1,-5.92);scene.add(screen);
 ups.push(function(t){
  if(Math.floor(t*2.2)!==Math.floor((t-0.016)*2.2))chart.draw(t);
 });
 /* miniature factory behind glass, right side */
 var mini=new THREE.Group();mini.position.set(5.6,0,-3.4);mini.scale.setScalar(0.62);scene.add(mini);
 var mconv=makeConveyor(mini,7.5,0,1.8,0);ups.push(mconv.update);
 for(var s=0;s<3;s++){
  box(mini,1.7,0.12,0.9,0xFFF7ED,-2.6+s*2.6,0.92,-1.3,0.5);
  var machine=makeSewingMachine(mini,FABRICS[s+1]);
  machine.group.position.set(-2.7+s*2.6,0.98,-1.3);
  var op=makeWorker(FABRICS[s+1],NAVY,SKIN[s],null,"sit");
  op.position.set(-2.6+s*2.6,0.15,-0.35);op.rotation.y=Math.PI;mini.add(op);
  (function(o,m,idx){ups.push(function(t){
   o.userData.armL.rotation.x=-0.95+Math.sin(t*3.6+idx)*0.16;
   o.userData.armR.rotation.x=-0.95+Math.cos(t*3.6+idx)*0.16;
   m.needle.position.y=m.needleBaseY+Math.sin(t*17+idx*1.8)*0.07;
   m.wheel.rotation.x=t*9+idx;
  })})(op,machine,s);
 }
 var glass=new THREE.Mesh(new THREE.PlaneGeometry(7.6,5.6),
  new THREE.MeshPhysicalMaterial({color:0xEDE9FE,transparent:true,opacity:0.18,
   roughness:0.08,metalness:0,side:THREE.DoubleSide,depthWrite:false}));
 glass.position.set(5.6,2.9,-0.6);glass.renderOrder=5;scene.add(glass);
 box(scene,7.8,0.16,0.16,CHAMP,5.6,5.75,-0.6,0.4);
 box(scene,0.16,5.7,0.16,CHAMP,1.75,2.9,-0.6,0.4);
 box(scene,0.16,5.7,0.16,CHAMP,9.45,2.9,-0.6,0.4);
 /* owner desk */
 var desk=new THREE.Group();desk.position.set(-2.4,0,2.6);desk.rotation.y=0.35;scene.add(desk);
 box(desk,4.4,0.16,1.9,0xFFF7ED,0,1.08,0,0.35);
 box(desk,1.3,1.0,1.7,VIO,-1.45,0.52,0,0.5);
 box(desk,1.3,1.0,1.7,VIO,1.45,0.52,0,0.5);
 var laptop=box(desk,1.05,0.07,0.75,AUB,0.2,1.2,0.15,0.4);
 var lapScreen=box(desk,1.05,0.72,0.06,AUB,0.2,1.58,-0.2,0.4);lapScreen.rotation.x=-0.22;
 var lapGlow=box(desk,0.94,0.6,0.02,emis(0xA78BFA,0.9),0.2,1.59,-0.16);lapGlow.rotation.x=-0.22;
 cyl(desk,0.16,0.12,0.22,0xFFF7ED,-1.15,1.28,0.35,16);
 var owner=makeWorker(0xFFF7ED,AUB,SKIN[1],null,"sit");
 owner.position.set(-2.55,0.35,4.15);owner.rotation.y=Math.PI+0.35;scene.add(owner);
 box(scene,1.05,0.14,1.0,AUB,-2.55,0.95,4.35);
 box(scene,1.05,1.5,0.14,AUB,-2.45,1.75,4.85);
 ups.push(function(t){
  owner.userData.armL.rotation.x=-0.9+Math.sin(t*2.4)*0.1;
  owner.userData.armR.rotation.x=-0.9+Math.cos(t*3.1)*0.14;
  owner.userData.torso.rotation.y=Math.sin(t*0.45)*0.14;
 });
 var sp=labelSprite("Owner view",null,null,0.85);sp.position.set(-2.6,7.5,-5.6);scene.add(sp);
 var cam=miniCam(0,8.6,15.8,0.4,1.6,-1.8);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.8)}};
},
connected:function(){
 var scene=baseScene(0xFFF7ED);groundPlane(scene,36,24,0xF7EDFF);
 var ups=[];
 var sites=[
  {x:-7.5,z:-3.4,c:VIO,label:"Factory"},
  {x:7.2,z:-3.8,c:BRONZE,label:"Warehouse"},
  {x:-6.8,z:3.8,c:MAROON,label:"Distributor"},
  {x:7.4,z:3.6,c:TEAL,label:"School"}];
 sites.forEach(function(s,i){
  var plat=cyl(scene,3.5,3.9,0.55,0xFFF3E2,s.x,0.28,s.z,36);
  cyl(scene,3.55,3.55,0.12,s.c,s.x,0.6,s.z,36);
  building(scene,s.x,s.z-0.4,3.6,2.5+i*0.25,2.8,0xFFF7ED,s.c,i*0.3-0.4);
  var sp=labelSprite(s.label,null,null,0.62);
  sp.position.set(s.x,4.35,s.z);scene.add(sp);
  var pin=sph(scene,0.3,emis(GREEN,1.3),s.x+1.9,2.6,s.z+1.4);
  ups.push(function(t){
   pin.position.y=2.6+Math.sin(t*2.4+i*1.6)*0.22;
   pin.scale.setScalar(1+Math.sin(t*3.2+i)*0.16);
  });
  makeTree(scene,s.x-2.4,s.z+1.8,0.8);
 });
 var hub=cyl(scene,1.25,1.5,0.8,AUB,0,0.4,0,28);
 var hubBall=sph(scene,0.85,emis(CHAMP,0.75),0,1.85,0);
 var hubRing=new THREE.Mesh(new THREE.TorusGeometry(1.45,0.06,10,48),emis(CHAMP,1.1));
 hubRing.rotation.x=Math.PI/2.4;hubRing.position.y=1.85;scene.add(hubRing);
 var hubLabel=labelSprite("One ERP",null,null,0.7);hubLabel.position.set(0,3.5,0);scene.add(hubLabel);
 ups.push(function(t){
  hubBall.position.y=1.85+Math.sin(t*1.8)*0.14;
  hubBall.rotation.y=t*0.9;
  hubRing.rotation.z=t*0.8;
 });
 sites.forEach(function(s,i){
  var pts=[new THREE.Vector3(s.x,3.1,s.z),
   new THREE.Vector3(s.x*0.45,5.4,s.z*0.45),
   new THREE.Vector3(0,2.3,0)];
  var curve=new THREE.CatmullRomCurve3(pts);
  var tube=new THREE.Mesh(new THREE.TubeGeometry(curve,36,0.04,8),emis(CHAMP,0.85));
  scene.add(tube);
  var packet=sph(scene,0.2,emis(i%2?GREEN:0xA78BFA,1.5),0,3,0);
  ups.push(function(t){
   var u=((t*0.16+i*0.25)%1+1)%1;
   packet.position.copy(curve.getPointAt(u));
  });
 });
 var van=makeVehicle(scene,VIO,3.8,false);
 var drive=driveLoop(van.group,[[-7,1.2],[0,2.0],[7,1.4],[4,-0.8],[-3,-1.0]],0.03,0.45);
 ups.push(function(t){drive(t);van.update(t)});
 var cam=miniCam(0,12.5,17.5,0,0.8,0);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,1.0)}};
}
};




miniBuilders.garment=function(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,32,22,0xF3E8FF);
 var ups=[];
 for(var s=0;s<4;s++){
  var x=-6.8+s*4.4;
  box(scene,2.6,0.14,1.25,0xFFF7ED,x,0.95,-2.6,0.5);
  [[-1.15,-0.5],[1.15,-0.5],[-1.15,0.5],[1.15,0.5]].forEach(function(p){
   box(scene,0.09,0.92,0.09,VIO,x+p[0],0.46,-2.6+p[1])});
  var machine=makeSewingMachine(scene,FABRICS[s%FABRICS.length]);
  machine.group.position.set(x-0.15,1.02,-2.6);machine.group.scale.setScalar(1.15);
  var fabric=box(scene,1.25,0.05,0.85,FABRICS[s%FABRICS.length],x+0.35,1.05,-2.55,0.9);
  var op=makeWorker([PUR,TEAL,MAROON,BRONZE][s],NAVY,SKIN[s%4],null,"sit");
  op.position.set(x,0.18,-1.25);op.rotation.y=Math.PI;scene.add(op);
  box(scene,0.62,0.09,0.58,VIO,x,0.62,-1.18);
  box(scene,0.62,0.72,0.09,VIO,x,1.05,-0.9);
  (function(o,m,f,idx){ups.push(function(t){
   m.needle.position.y=m.needleBaseY+Math.sin(t*17+idx*1.8)*0.07;
   m.wheel.rotation.x=t*9+idx;m.spool.rotation.y=t*(5+idx*0.4);
   f.position.x=( -6.8+idx*4.4+0.35)+Math.sin(t*2.3+idx)*0.09;
   o.userData.armL.rotation.x=-0.95+Math.sin(t*3.5+idx)*0.14;
   o.userData.armR.rotation.x=-0.95+Math.cos(t*3.5+idx)*0.14;
  })})(op,machine,fabric,s);
 }
 var conv=makeConveyor(scene,11,0,2.9,0);ups.push(conv.update);
 var walker=makeWorker(PUR,NAVY,SKIN[1],"bundle");
 var walk=pathWalker(scene,walker,[[-7,5.2],[0,5.8],[7,5.1],[3,6.7],[-4,6.6]],0.034,0.7,0.3);
 ups.push(walk.update);
 var railBar=cyl(scene,0.045,0.045,9,CHAMP,0,3.1,-5.2,12);railBar.rotation.z=Math.PI/2;
 box(scene,0.1,3.1,0.1,0x374151,-4.5,1.55,-5.2,0.35);
 box(scene,0.1,3.1,0.1,0x374151,4.5,1.55,-5.2,0.35);
 var shirts=[];
 for(var sh=0;sh<8;sh++){
  var shirt=box(scene,0.78,1.25,0.12,FABRICS[sh%FABRICS.length],-4+sh*1.12,2.35,-5.2,0.9);
  shirts.push(shirt);
 }
 ups.push(function(t){
  shirts.forEach(function(shirt,i){
   shirt.position.x=-4.4+((i*1.12+t*0.42)%8.9);
   shirt.rotation.z=Math.sin(t*2.2+i*1.4)*0.06;
  });
 });
 var sp=labelSprite("Garment floor",null,null,0.85);sp.position.set(0,5.2,-4.4);scene.add(sp);
 var cam=miniCam(0,7.4,13.6,0,1.0,-0.9);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.9)}};
};

/* ===== scene 6: before / after as live 3D, wiped by the slider ===== */
function buildBefore(){
 var scene=baseScene(0xFEF3C7,0xFDE68A);groundPlane(scene,30,20,0xFDE9C8);
 var ups=[];
 var desk=new THREE.Group();desk.position.set(0,0,0.6);desk.rotation.y=0.18;scene.add(desk);
 box(desk,7.6,0.18,3.4,0xA97C50,0,1.05,0,0.7);
 [[-3.5,-1.45],[3.5,-1.45],[-3.5,1.45],[3.5,1.45]].forEach(function(p){
  box(desk,0.16,1.05,0.16,0x7C4A2D,p[0],0.52,p[1])});
 var papers=[];
 for(var i=0;i<(isMobile?8:14);i++){
  var paper=new THREE.Mesh(new THREE.PlaneGeometry(0.95,1.3),
   new THREE.MeshStandardMaterial({color:i%3?0xFFFFFF:0xFDE68A,side:THREE.DoubleSide,roughness:0.9}));
  paper.castShadow=true;
  paper.userData={x:(Math.random()-0.5)*10,y:1.6+Math.random()*3.6,
   z:(Math.random()-0.5)*5,ph:Math.random()*7,sp:0.7+Math.random()*0.9};
  scene.add(paper);papers.push(paper);
 }
 ups.push(function(t){
  papers.forEach(function(p){
   var u=p.userData;
   p.position.set(u.x+Math.sin(t*u.sp+u.ph)*0.85,
    u.y+Math.sin(t*u.sp*1.35+u.ph)*0.5,
    u.z+Math.cos(t*u.sp*0.8+u.ph)*0.6);
   p.rotation.set(t*u.sp+u.ph,t*u.sp*0.7,u.ph);
  });
 });
 var tools=[
  {label:"WhatsApp orders",c:0x22C55E,x:-3.4,y:3.9,z:-1.6},
  {label:"Excel v7 final?",c:0x16A34A,x:0.4,y:4.6,z:-2.4},
  {label:"Tally entries",c:0x2563EB,x:3.8,y:3.8,z:-1.4},
  {label:"Paper register",c:0xB45309,x:-1.8,y:2.9,z:1.8},
  {label:"Phone calls",c:0xDB2777,x:2.6,y:2.8,z:2.0}];
 tools.forEach(function(tool,i){
  var g=new THREE.Group();g.position.set(tool.x,tool.y,tool.z);scene.add(g);
  box(g,2.5,1.55,0.22,0xFFFFFF,0,0,0,0.45);
  box(g,2.5,0.42,0.24,tool.c,0,0.57,0,0.45);
  for(var r=0;r<3;r++)box(g,1.9-r*0.35,0.13,0.05,0xDDD6FE,-0.1,0.12-r*0.34,0.14,0.6);
  var badge=sph(g,0.3,emis(0xDC2626,1.2),1.28,0.82,0.16);
  var sp=labelSprite(tool.label,"rgba(255,255,255,0.94)","#3B123F",0.62);
  sp.position.set(0,1.25,0);g.add(sp);
  ups.push(function(t){
   g.position.y=tool.y+Math.sin(t*1.7+i*1.9)*0.24;
   g.rotation.z=Math.sin(t*1.35+i*2.2)*0.14;
   g.rotation.y=Math.sin(t*0.9+i)*0.24;
   badge.scale.setScalar(1+Math.abs(Math.sin(t*4+i))*0.3);
  });
 });
 for(var tg=0;tg<3;tg++){
  var pts=[];
  for(var p2=0;p2<=6;p2++)pts.push(new THREE.Vector3(
   -5+p2*1.7,2.6+Math.sin(p2*1.8+tg*2)*1.15,-0.8+Math.cos(p2*1.4+tg)*1.7));
  var tube=new THREE.Mesh(
   new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,0.035,6),
   emis(0xDC2626,0.65));
  scene.add(tube);
 }
 var worker=makeWorker(MAROON,NAVY,SKIN[0],"tablet");
 worker.position.set(-4.9,0,2.6);worker.rotation.y=0.7;scene.add(worker);
 ups.push(function(t){
  worker.userData.armL.rotation.x=-2.5+Math.sin(t*3.2)*0.22;
  worker.userData.armR.rotation.x=-0.7+Math.cos(t*2.6)*0.3;
  worker.userData.torso.rotation.z=Math.sin(t*1.8)*0.06;
  worker.position.x=-4.9+Math.sin(t*0.7)*0.5;
 });
 makeCarton(scene,1.0,5.2,0,2.4);makeCarton(scene,0.85,4.3,0,3.1,0xB98A5E);
 makeCarton(scene,0.8,4.85,0.76,2.7);
 var cam=miniCam(0,7.6,15.5,0,2.0,0);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.55)}};
}
function buildAfter(){
 var scene=baseScene(0x2A0B2E,0x3B123F);groundPlane(scene,30,20,0x3B123F);
 var ups=[];
 var conv=makeConveyor(scene,10.5,0,2.9,0);ups.push(conv.update);
 var steps=["Order","Plan","Make","Check","Dispatch"];
 steps.forEach(function(name,i){
  var x=-5.2+i*2.6;
  cyl(scene,0.72,0.85,0.5,VIO,x,0.25,-1.7,28);
  var orb=sph(scene,0.58,i===4?emis(GREEN,0.9):mat(CHAMP,0.35,0.35),x,1.55,-1.7);
  var sp=labelSprite(name,"rgba(255,247,237,0.95)","#3B123F",0.58);
  sp.position.set(x,2.75,-1.7);scene.add(sp);
  var check=labelSprite("✓","rgba(34,197,94,0.95)","#FFFFFF",0.34);
  check.position.set(x+0.62,2.15,-1.55);scene.add(check);
  ups.push(function(t){
   orb.position.y=1.55+Math.max(0,Math.sin(t*2.2-i*1.25))*0.34;
   orb.rotation.y=t*0.8+i;
   check.scale.set(1.16*(1+Math.max(0,Math.sin(t*2.2-i*1.25))*0.16),
    0.25*(1+Math.max(0,Math.sin(t*2.2-i*1.25))*0.16),1);
  });
  if(i<4){
   var link=cyl(scene,0.05,0.05,2.6,CHAMP,x+1.3,1.55,-1.7,10);
   link.rotation.z=Math.PI/2;
  }
 });
 var chart=chartTexture();
 box(scene,6.4,3.7,0.22,AUB,0,5.15,-4.6,0.4);
 var screen=new THREE.Mesh(new THREE.PlaneGeometry(6.0,3.35),
  new THREE.MeshBasicMaterial({map:chart.tex}));
 screen.position.set(0,5.15,-4.47);scene.add(screen);
 var title=labelSprite("One live system","rgba(232,196,122,0.96)","#3B123F",0.78);
 title.position.set(0,7.55,-4.4);scene.add(title);
 ups.push(function(t){
  if(Math.floor(t*2.2)!==Math.floor((t-0.016)*2.2))chart.draw(t);
 });
 var worker=makeWorker(TEAL,NAVY,SKIN[2],"tablet");
 var walk=pathWalker(scene,worker,[[-5,5.4],[0,5.9],[5,5.3],[2,6.8],[-3.5,6.6]],0.03,0.4,0.2);
 ups.push(walk.update);
 var fork=makeForklift(scene,CHAMP);
 var drive=driveLoop(fork.group,[[6.8,0.6],[7.6,3.8],[4.5,6.2],[6.2,1.8]],0.035,0.5);
 ups.push(function(t){drive(t);fork.update(t)});
 var particles=softParticles(scene,isMobile?60:130,22,7,12);
 ups.push(particles.update);
 var cam=miniCam(0,7.6,15.5,0,2.0,0);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.55)}};
}
/* ===== scene 7: exploded ERP layers assembling in 3D ===== */
function buildLayers(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,30,20,0xF3E8FF);
 var ups=[];
 var group=new THREE.Group();group.position.y=0.4;scene.add(group);
 var layers=[
  {label:"Floor data",sub:"scans and entries",c:AUB},
  {label:"Your workflow",sub:"orders to dispatch",c:VIO},
  {label:"Approvals",sub:"chains and audit",c:PUR},
  {label:"Owner view",sub:"money and reports",c:BRONZE}];
 var slabs=[];
 layers.forEach(function(layer,i){
  var g=new THREE.Group();group.add(g);
  var slab=box(g,7.6,0.62,4.6,layer.c,0,0,0,0.42);
  box(g,7.65,0.1,4.65,CHAMP,0,0.34,0,0.35);
  for(var k=0;k<4;k++){
   var icon;
   if(i===0)icon=cyl(g,0.3,0.3,0.55,CHAMP,-2.7+k*1.8,0.62,0,16);
   else if(i===1)icon=box(g,0.72,0.55,0.72,FABRICS[k+1],-2.7+k*1.8,0.62,0,0.6);
   else if(i===2)icon=sph(g,0.34,k===3?emis(GREEN,1.0):mat(0xFFF7ED,0.4),-2.7+k*1.8,0.66,0);
   else icon=cyl(g,0.16,0.16,0.7+k*0.34,CHAMP,-2.7+k*1.8,0.7+k*0.17,0,12);
   (function(ic,idx,li){ups.push(function(t){
    ic.position.y=(li===3?0.7+idx*0.17:0.64)+Math.max(0,Math.sin(t*2.4+idx*1.3+li))*0.13;
    ic.rotation.y=t*0.9+idx;
   })})(icon,k,i);
  }
  var sp=labelSprite(layer.label,null,null,0.8);
  sp.position.set(0,0.15,3.15);g.add(sp);
  slabs.push(g);
 });
 var packets=[];
 for(var p=0;p<7;p++){
  var packet=sph(group,0.19,emis(p%2?GREEN:CHAMP,1.5),0,0,0);
  packet.userData.off=p/7;packets.push(packet);
 }
 var baseRing=new THREE.Mesh(new THREE.TorusGeometry(5.4,0.07,12,72),emis(CHAMP,1.0));
 baseRing.rotation.x=Math.PI/2;baseRing.position.y=0.12;scene.add(baseRing);
 ups.push(function(t){
  var spread=(Math.sin(t*0.62)*0.5+0.5);
  slabs.forEach(function(g,i){
   var assembled=0.85+i*0.78;
   var exploded=0.7+i*1.72;
   g.position.y=assembled+(exploded-assembled)*spread;
   g.rotation.y=Math.sin(t*0.4+i*0.35)*0.045*(0.4+spread);
  });
  group.rotation.y=Math.sin(t*0.26)*0.42;
  packets.forEach(function(packet){
   var u=((t*0.13+packet.userData.off)%1+1)%1;
   packet.position.set(Math.sin(u*9)*1.15,0.7+u*(3.4+spread*2.6),Math.cos(u*9)*0.8);
   packet.scale.setScalar(0.8+Math.sin(u*Math.PI)*0.55);
  });
  baseRing.scale.setScalar(1+Math.sin(t*2.2)*0.035);
 });
 var particles=softParticles(scene,isMobile?50:110,20,8,13);
 ups.push(particles.update);
 var cam=miniCam(0,7.8,16.5,0,2.7,0);
 return{scene:scene,camera:cam,update:function(t){
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.7)}};
}
/* ===== scene 8: connected sites across India, pure moving 3D, geometry landmass ===== */
function indiaShape(){
 /* stylised India outline drawn as geometry: x east, y north */
 var pts=[[-1.6,4.9],[-0.6,5.3],[0.7,5.0],[1.9,4.55],[3.0,4.15],[3.45,3.75],
  [4.6,4.15],[5.15,3.65],[4.75,3.05],[3.9,3.15],[3.45,3.25],[3.35,2.45],
  [2.75,1.55],[2.15,0.45],[1.55,-1.15],[0.95,-2.35],[0.55,-3.15],[0.25,-3.8],
  [-0.05,-3.1],[-0.25,-2.5],[-0.95,-1.15],[-1.55,0.15],[-1.95,0.95],
  [-2.9,1.55],[-3.85,1.95],[-4.15,2.55],[-3.55,3.05],[-2.85,3.55],[-2.2,4.25]];
 var shape=new THREE.Shape();
 shape.moveTo(pts[0][0],pts[0][1]);
 shape.splineThru(pts.slice(1).concat([pts[0]]).map(function(p){
  return new THREE.Vector2(p[0],p[1])}));
 return shape;
}
function buildSites(){
 var scene=baseScene(0xFDF2FF);groundPlane(scene,64,44,0xF6EBFF);
 var ups=[];
 /* elliptical plinth the landmass floats over */
 var plinth=cyl(scene,5.95,6.18,0.34,AUB,0,0.05,0,64);plinth.scale.z=0.88;
 var rim=new THREE.Mesh(new THREE.TorusGeometry(5.97,0.07,10,90),emis(CHAMP,0.85));
 rim.rotation.x=Math.PI/2;rim.position.y=0.24;rim.scale.set(1,0.88,1);scene.add(rim);
 ups.push(function(t){rim.material.emissiveIntensity=0.65+Math.abs(Math.sin(t*1.6))*0.7});
 var land=new THREE.Group();land.position.set(-0.4,0.35,0);scene.add(land);
 function slab(depth,bevel,color,rough,scale,y){
  var geo=new THREE.ExtrudeGeometry(indiaShape(),{depth:depth,bevelEnabled:true,
   bevelThickness:bevel,bevelSize:bevel*0.92,bevelSegments:3,curveSegments:36});
  var m=new THREE.Mesh(geo,mat(color,rough));
  m.rotation.x=-Math.PI/2;m.scale.set(scale,scale,1);m.position.y=y;
  m.castShadow=true;m.receiveShadow=true;land.add(m);return m;
 }
 slab(0.55,0.15,VIO,0.5,1.045,0.02);          /* aubergine violet base edge */
 slab(0.42,0.13,0xC9A8F2,0.62,1.0,0.34);      /* lavender landmass body */
 slab(0.16,0.08,0xF3E8FF,0.8,0.935,0.72);     /* pearl glass top surface */
 var TOP=1.0;
 /* soft terrain domes and a glowing ground route, all geometry */
 [[0.1,-2.7,1.7,1.05],[1.1,0.8,1.15,0.8],[-1.9,-2.9,1.1,0.8]].forEach(function(d){
  var dome=sph(land,1,0xE4D2FB,d[0],TOP-0.06,d[1]);
  dome.scale.set(d[2],0.3,d[3]);dome.castShadow=false;
 });
 var groundCurve=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-0.55,TOP+0.06,-3.55),new THREE.Vector3(0.1,TOP+0.06,-1.7),
  new THREE.Vector3(0.55,TOP+0.06,-0.15),new THREE.Vector3(0.5,TOP+0.06,1.15),
  new THREE.Vector3(0.28,TOP+0.06,3.3)]);
 land.add(new THREE.Mesh(new THREE.TubeGeometry(groundCurve,64,0.035,8),emis(CHAMP,1.0)));
 var groundBead=sph(land,0.13,emis(GREEN,1.7),0,TOP+0.1,0);
 ups.push(function(t){
  var p=groundCurve.getPointAt(((t*0.07)%1+1)%1);
  groundBead.position.set(p.x,p.y+0.05,p.z);
 });
 [[-1.35,-4.35],[1.05,-1.15],[-0.15,2.0],[2.25,-2.0],[-3.15,-3.1]].forEach(function(p,i){
  var tree=makeTree(land,p[0],p[1],0.46);tree.position.y=TOP-0.04;
  ups.push(function(t){tree.rotation.z=Math.sin(t*1.7+i*1.3)*0.055});
 });
 var cities=[
  {name:"Delhi",x:-0.55,z:-3.55,bx:0.48,bz:0.32},
  {name:"Ahmedabad",x:-2.45,z:-1.95,bx:0.48,bz:0.3},
  {name:"Mumbai",x:-1.62,z:-0.92,bx:0.52,bz:0.24},
  {name:"Hyderabad",x:0.55,z:-0.15,bx:0.48,bz:0.34},
  {name:"Bengaluru",x:0.15,z:1.72,bx:-0.5,bz:-0.3},
  {name:"Chennai",x:1.28,z:1.32,bx:-0.54,bz:-0.28}];
 cities.forEach(function(city,i){
  /* small site building beside each pin */
  var site=new THREE.Group();site.position.set(city.x+city.bx,TOP,city.z+city.bz);land.add(site);
  var hgt=0.55+(i%3)*0.22;
  box(site,0.58,hgt,0.58,PEARL,0,hgt/2,0,0.7);
  box(site,0.68,0.1,0.68,CHAMP,0,hgt+0.05,0,0.45);
  var win=box(site,0.4,hgt*0.55,0.03,emis(0xFFE9C4,0.9),0,hgt*0.52,0.3,0.3);
  win.castShadow=false;
  ups.push(function(t){
   win.material.emissiveIntensity=0.65+Math.abs(Math.sin(t*2.4+i*1.1))*0.9});
  /* pulsing 3D pin: cone, glowing head, beam, expanding ring, label */
  var pin=new THREE.Group();pin.position.set(city.x,TOP,city.z);land.add(pin);
  var cone=cyl(pin,0.03,0.2,0.74,VIO,0,0.37,0,16);cone.rotation.x=Math.PI;
  var head=sph(pin,0.26,emis(i%2?CHAMP:GREEN,1.05),0,0.92,0);
  var beam=cyl(pin,0.045,0.045,1.7,new THREE.MeshStandardMaterial({color:CHAMP,
   emissive:CHAMP,emissiveIntensity:1.2,transparent:true,opacity:0.32,roughness:0.4}),
   0,1.55,0,10);
  beam.castShadow=false;
  var ring=new THREE.Mesh(new THREE.TorusGeometry(0.44,0.045,10,44),emis(CHAMP,1.15));
  ring.rotation.x=Math.PI/2;ring.position.y=0.05;pin.add(ring);
  var sp=labelSprite(city.name,null,null,0.54);
  sp.position.set(0,1.78,0);pin.add(sp);
  ups.push(function(t){
   var pulse=((t*0.65+i*0.17)%1+1)%1;
   pin.position.y=TOP+Math.max(0,Math.sin(t*2.1+i*1.15))*0.22;
   ring.scale.setScalar(1+pulse*1.05);
   ring.material.emissiveIntensity=1.25-pulse*0.95;
   head.scale.setScalar(1+Math.sin(t*3.1+i*1.4)*0.14);
   beam.material.opacity=0.2+Math.abs(Math.sin(t*2.6+i))*0.28;
  });
 });
 /* animated route arcs with travelling beads and order packets */
 var routes=[[1,2],[2,4],[0,1],[3,5],[4,3],[5,0],[2,3]];
 routes.forEach(function(route,i){
  var a=cities[route[0]],b=cities[route[1]];
  var lift=1.55+Math.hypot(a.x-b.x,a.z-b.z)*0.34;
  var curve=new THREE.CatmullRomCurve3([
   new THREE.Vector3(a.x,TOP+1.0,a.z),
   new THREE.Vector3((a.x+b.x)/2,TOP+lift,(a.z+b.z)/2),
   new THREE.Vector3(b.x,TOP+1.0,b.z)]);
  land.add(new THREE.Mesh(new THREE.TubeGeometry(curve,48,0.032,8),emis(CHAMP,0.85)));
  var beads=[];
  for(var k=0;k<4;k++){
   beads.push(sph(land,0.075,emis(k%2?0xA78BFA:GREEN,1.6),0,TOP+1.4,0));
  }
  var packet=sph(land,0.17,emis(i%2?GREEN:0xA78BFA,1.7),0,TOP+1.4,0);
  var carton=makeCarton(land,0.42,0,TOP+1.3,0);
  ups.push(function(t){
   beads.forEach(function(bead,k){
    var bu=((t*0.16+i*0.13+k*0.25)%1+1)%1;
    bead.position.copy(curve.getPointAt(bu));
   });
   var u=((t*0.1+i*0.17)%1+1)%1;
   var p=curve.getPointAt(u);
   packet.position.copy(p);
   carton.position.set(p.x,p.y-0.12,p.z);
   carton.rotation.y=t*1.8+i;
   carton.visible=i%2===0;
   packet.visible=i%2!==0;
  });
 });
 /* worker walking the landmass between factory and warehouse sites */
 var worker=makeWorker(PUR,NAVY,SKIN[1],"tablet");
 worker.scale.setScalar(0.55);
 var walk=pathWalker(scene,worker,[[-3.25,-2.3],[-2.05,-1.55],[-2.65,-0.35],[-3.55,-1.15]],
  0.045,1.4,0.35);
 land.add(worker);
 ups.push(function(t){walk.update(t);worker.position.y=TOP});
 /* truck driving the foreground road around the plinth */
 var road=new THREE.Mesh(new THREE.TorusGeometry(7.05,0.46,8,80),mat(AUB,0.85));
 road.rotation.x=Math.PI/2;road.position.y=0.02;road.scale.set(1,0.82,0.16);
 road.receiveShadow=true;scene.add(road);
 var truck=makeVehicle(scene,VIO,3.6,false);truck.group.scale.setScalar(0.78);
 var drive=driveLoop(truck.group,[[-6.6,2.0],[-2.45,5.45],[2.45,5.45],[6.6,2.0],
  [6.1,-2.9],[1.2,-5.7],[-4.5,-4.45],[-7.05,0]],0.026,0.2);
 ups.push(function(t){drive(t);truck.update(t)});
 /* floating dashboard HUD panel with live chart, KPI dots and clicking cursor */
 var hud=new THREE.Group();hud.position.set(4.75,3.45,-3.4);hud.rotation.y=-0.38;
 scene.add(hud);
 box(hud,3.35,2.3,0.1,CHAMP,0,0,-0.05,0.4);
 box(hud,3.2,2.15,0.12,AUB,0,0,0,0.45);
 var chart=chartTexture();
 var screen=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.5),
  new THREE.MeshBasicMaterial({map:chart.tex}));
 screen.position.set(0,0.14,0.075);hud.add(screen);
 var hudLabel=labelSprite("Live ERP · 6 sites",null,null,0.6);
 hudLabel.position.set(0,1.5,0.1);hud.add(hudLabel);
 var dots=[];
 for(var dI=0;dI<3;dI++){
  dots.push(sph(hud,0.1,emis([GREEN,CHAMP,0xA78BFA][dI],1.5),-0.55+dI*0.55,-0.85,0.1));
 }
 var cursor=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.46,4),emis(CHAMP,1.4));
 cursor.rotation.z=2.55;cursor.position.z=0.22;hud.add(cursor);
 ups.push(function(t){
  hud.position.y=3.45+Math.sin(t*0.9)*0.16;
  hud.rotation.y=-0.38+Math.sin(t*0.4)*0.06;
  if(Math.floor(t*2.2)!==Math.floor((t-0.016)*2.2))chart.draw(t);
  dots.forEach(function(dot,k){
   dot.scale.setScalar(1+Math.max(0,Math.sin(t*3.4+k*1.5))*0.55)});
  cursor.position.x=Math.sin(t*0.85)*1.05;
  cursor.position.y=0.15+Math.sin(t*1.35+1)*0.5;
  var click=Math.max(0,Math.sin(t*2.1));
  cursor.scale.setScalar(1-click*click*click*0.3);
 });
 var particles=softParticles(scene,isMobile?45:95,22,9,15);
 ups.push(particles.update);
 var cam=miniCam(0,10.1,13.1,0,0.7,-0.35);
 return{scene:scene,camera:cam,update:function(t){
  land.position.y=0.35+Math.sin(t*0.8)*0.07;
  land.rotation.y=Math.sin(t*0.18)*0.07;
  ups.forEach(function(u){u(t)});swayCam(cam,t,0.85)}};
}



/* shared offscreen renderer: only visible scenes render, round robin */
(function(){
 var entries=[];
 document.querySelectorAll("canvas[data-scene]").forEach(function(cv){
  var name=cv.getAttribute("data-scene");
  if(miniBuilders[name])entries.push({canvas:cv,build:miniBuilders[name],kind:"mini"});
 });
 var baCanvas=document.getElementById("baCanvas");
 if(baCanvas)entries.push({canvas:baCanvas,kind:"ba"});
 var layersCanvas=document.getElementById("layersCanvas");
 if(layersCanvas)entries.push({canvas:layersCanvas,build:buildLayers,kind:"mini"});
 var sitesCanvas=document.getElementById("sitesCanvas");
 if(sitesCanvas)entries.push({canvas:sitesCanvas,build:buildSites,kind:"mini"});
 if(!entries.length)return;
 var renderer;
 try{
  renderer=new THREE.WebGLRenderer({antialias:true,
   powerPreference:"high-performance"});
 }catch(e){return}
 renderer.setPixelRatio(1);
 renderer.shadowMap.enabled=!isMobile&&!detectSoftwareGL(renderer);
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.1;
 entries.forEach(function(entry){
  entry.ctx=entry.canvas.getContext("2d");
  entry.visible=false;entry.built=null;entry.last=0;
 });
 /* scenes are built one at a time while the browser is idle, or when the visitor gets close to one */
 function ensure(entry){
  if(entry.ready)return;entry.ready=true;
  if(entry.kind==="ba"){
   entry.before=buildBefore();entry.after=buildAfter();
   batchScene(entry.before.scene,entry.before.update);batchScene(entry.after.scene,entry.after.update);
  }else{entry.built=entry.build();batchScene(entry.built.scene,entry.built.update)}
 }
 var idle=window.requestIdleCallback?function(f){window.requestIdleCallback(f,{timeout:4000})}:function(f){setTimeout(f,250)};
 function buildNext(){
  var next=entries.find(function(e){return !e.ready});if(!next)return;
  ensure(next);if(!next.last)renderEntry(next,2.6);idle(buildNext);
 }
 setTimeout(function(){idle(buildNext)},2200);
 setTimeout(function(){applyEnvironment(renderer)},1500);
 if("IntersectionObserver" in window){
  var io=new IntersectionObserver(function(es){
   es.forEach(function(e){
    entries.forEach(function(entry){
     if(entry.canvas===e.target)entry.visible=e.isIntersecting;
    });
   });
  },{threshold:0.02,rootMargin:"60px 0px"});
  entries.forEach(function(entry){io.observe(entry.canvas)});
 }else entries.forEach(function(entry){entry.visible=true});
 var qualityScale=1;
 function renderEntry(entry,t){
  ensure(entry);
  var cv=entry.canvas;
  var w=cv.clientWidth||640,h=cv.clientHeight||360;
  var scale=(isMobile?1.35:1.5)*qualityScale;
  var rw=Math.min(1100,Math.max(360,Math.round(w*scale))),rh=Math.min(860,Math.max(260,Math.round(h*scale)));
  if(cv.width!==rw||cv.height!==rh){cv.width=rw;cv.height=rh}
  renderer.setSize(rw,rh,false);
  if(entry.kind==="ba"){
   var split=50;
   var ba=document.getElementById("ba");
   if(ba){
    var raw=getComputedStyle(ba).getPropertyValue("--split");
    split=parseFloat(raw)||50;
   }
   var splitX=Math.round(rw*split/100);
   entry.before.camera.aspect=rw/rh;entry.before.camera.updateProjectionMatrix();
   entry.after.camera.aspect=rw/rh;entry.after.camera.updateProjectionMatrix();
   entry.before.update(t);entry.after.update(t);refreshShadow(entry.before.scene);refreshShadow(entry.after.scene);
   renderer.setScissorTest(true);
   renderer.setScissor(0,0,splitX,rh);renderer.setViewport(0,0,rw,rh);
   renderer.render(entry.before.scene,entry.before.camera);
   renderer.setScissor(splitX,0,rw-splitX,rh);
   renderer.render(entry.after.scene,entry.after.camera);
   renderer.setScissorTest(false);
  }else{
   entry.built.camera.aspect=rw/rh;
   entry.built.camera.updateProjectionMatrix();
   entry.built.update(t);refreshShadow(entry.built.scene);
   renderer.render(entry.built.scene,entry.built.camera);
  }
  entry.ctx.imageSmoothingEnabled=true;entry.ctx.imageSmoothingQuality="high";entry.ctx.drawImage(renderer.domElement,0,0,rw,rh);
 }
 if(reduced){
  window.addEventListener("resize",function(){
   entries.forEach(function(entry){renderEntry(entry,2.6)})});
  var baRange=document.getElementById("baRange");
  if(baRange)baRange.addEventListener("input",function(){
   entries.forEach(function(entry){
    if(entry.kind==="ba")renderEntry(entry,2.6)})});
  return;
 }
 var start=performance.now(),pace=makePacer(16);
 (function loop(now){
  requestAnimationFrame(loop);
  if(document.hidden)return;
  now=performance.now();
  if(!pace.due(now))return;
  /* one picture per frame, always the one that has waited longest */
  var next=null;
  entries.forEach(function(e){if(e.visible&&now-e.last>=50&&(!next||e.last<next.last))next=e});
  if(!next)return;
  renderEntry(next,(now-start)/1000);
  next.last=now;
  pace.drawn(now,performance.now()-now);
 })(performance.now());
})();
})();



/* live workflow canvas: glowing beam travels node to node, caption on arrival */
(function(){
"use strict";
var reducedW=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var FLOWS={
 Garment:[["⌁","Order received","Sales desk","Order drafted"],["▦","Stock checked","Store","Fabric reserved"],["✂","Cutting planned","Cutting master","Bundles tagged"],["◎","Line running","Production","Output scanned"],["✓","Quality passed","Inspection","Defects logged"],["➤","Dispatch ready","Dispatch","Invoice matched"]],
 Warehouse:[["⇩","Goods received","Gate","GRN created"],["▦","Bin assigned","Store","Location saved"],["⌕","Pick list ready","Supervisor","Picker assigned"],["✓","Packed and labelled","Packing","Label printed"],["➤","Vehicle loaded","Dispatch","E-way bill ready"],["₹","Payment matched","Accounts","Ledger updated"]],
 Distributor:[["⌁","Retailer order","Sales","Scheme applied"],["▦","Stock reserved","Godown","Route planned"],["➤","Out for delivery","Driver","Stops sequenced"],["✓","Delivered","Retailer","Proof captured"],["₹","UPI collected","Collections","Receipt sent"],["◎","Ledger updated","Accounts","Outstanding clear"]],
 School:[["✎","Admission started","Front office","Form received"],["✓","Documents checked","Admin","Seat confirmed"],["₹","Fee due","Accounts","Reminder sent"],["➤","Bus assigned","Transport","Route shared"],["◎","Attendance marked","Class teacher","Parents notified"],["✦","Report ready","Principal","Summary shared"]]
};
var tabsEl=document.getElementById("workflowTabs"),nodesEl=document.getElementById("workflowNodes"),
 canvas=document.getElementById("workflowCanvas"),svg=document.getElementById("workflowSvg"),
 track=document.getElementById("beamTrack"),glow=document.getElementById("beamGlow"),
 packet=document.getElementById("beamPacket"),statusEl=document.getElementById("workflowStatus");
if(!tabsEl||!nodesEl||!canvas)return;
var names=Object.keys(FLOWS),cur="Garment",seg=0,prog=0,lastTs=0,visible=false,pathLen=0,segLens=[];
tabsEl.innerHTML=names.map(function(n){return '<button type="button" role="tab" data-flow="'+n+'" aria-selected="'+(n===cur)+'">'+n+'</button>'}).join("");
function render(){
 nodesEl.innerHTML=FLOWS[cur].map(function(s,i){
  return '<div class="wf-node" data-i="'+i+'"><span class="wf-port in"></span><span class="wf-port out"></span>'+
   '<span class="wf-cap">'+s[3]+'</span><span class="wf-ic" aria-hidden="true">'+s[0]+'</span><b>'+s[1]+'</b><small>'+s[2]+'</small></div>'}).join("");
 tabsEl.querySelectorAll("button").forEach(function(b){
  b.classList.toggle("on",b.dataset.flow===cur);b.setAttribute("aria-selected",b.dataset.flow===cur)});
 seg=0;prog=0;layout();light(0);
}
function centers(){
 var cr=canvas.getBoundingClientRect();
 return Array.prototype.map.call(nodesEl.children,function(el){
  var r=el.getBoundingClientRect();
  return {x:r.left-cr.left+r.width/2,y:r.top-cr.top+r.height/2};
 });
}
function layout(){
 var pts=centers();if(pts.length<2)return;
 var d="M "+pts[0].x+" "+pts[0].y;
 for(var i=1;i<pts.length;i++){
  var a=pts[i-1],b=pts[i],mx=(a.x+b.x)/2;
  if(Math.abs(a.y-b.y)<4)d+=" L "+b.x+" "+b.y;
  else d+=" C "+mx+" "+a.y+", "+mx+" "+b.y+", "+b.x+" "+b.y;
 }
 track.setAttribute("d",d);glow.setAttribute("d",d);
 pathLen=track.getTotalLength?track.getTotalLength():0;
 /* length at each node centre, by sampling */
 segLens=[0];
 var samples=240;
 for(var n=1;n<pts.length;n++){
  var best=0,bd=1e18;
  for(var s=0;s<=samples;s++){
   var L=pathLen*s/samples,pt=track.getPointAtLength(L);
   var dd=(pt.x-pts[n].x)*(pt.x-pts[n].x)+(pt.y-pts[n].y)*(pt.y-pts[n].y);
   if(dd<bd){bd=dd;best=L}
  }
  segLens.push(best);
 }
 draw();
}
function light(i){
 Array.prototype.forEach.call(nodesEl.children,function(el,j){
  el.classList.toggle("lit",j===i);el.classList.toggle("done",j<i)});
 statusEl.textContent=FLOWS[cur][i][1]+" · "+FLOWS[cur][i][3];
}
function draw(){
 if(!pathLen)return;
 var from=segLens[seg]||0,to=segLens[Math.min(seg+1,segLens.length-1)]||pathLen;
 var L=from+(to-from)*Math.max(0,Math.min(1,prog));
 glow.style.strokeDasharray=L+" "+Math.max(0,pathLen-L);
 var pt=track.getPointAtLength(L);
 packet.setAttribute("cx",pt.x);packet.setAttribute("cy",pt.y);
}
function frame(ts){
 requestAnimationFrame(frame);
 if(document.hidden||!visible)return;
 if(!lastTs)lastTs=ts;
 var dt=Math.min(80,ts-lastTs);lastTs=ts;
 prog+=dt/1500;
 if(prog>=1){
  seg++;
  if(seg>=FLOWS[cur].length){seg=0;light(0)}
  else light(seg);
  prog=-0.45;
 }
 draw();
}
tabsEl.addEventListener("click",function(e){
 var b=e.target.closest?e.target.closest("button[data-flow]"):null;
 if(!b)return;cur=b.dataset.flow;render();
});
window.addEventListener("resize",function(){layout()});
render();
if(reducedW){
 Array.prototype.forEach.call(nodesEl.children,function(el){el.classList.add("lit")});
 statusEl.textContent="Full workflow shown";
 glow.style.strokeDasharray="none";packet.setAttribute("cx","-20");
}else{
 if("IntersectionObserver" in window){
  new IntersectionObserver(function(es){visible=es[0].isIntersecting},{threshold:.15}).observe(canvas);
 }else visible=true;
 requestAnimationFrame(frame);
 setTimeout(layout,350);
}
/* hero dashboard search rotates example queries */
var q=document.getElementById("dashSearchQ");
if(q&&!reducedW){
 var queries=["Search order 4471","Search style 4418 stock","Search Line 2 output","Search dispatch today","Search collections due"],qi=0;
 setInterval(function(){if(document.hidden)return;qi=(qi+1)%queries.length;q.textContent=queries[qi]},2600);
}
})();
