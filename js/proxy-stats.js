var proxyStatsRefreshTimer;
var proxyStatsRequestSerial=0;
var proxyRouteDefinitions=[
 {key:"btc",name:"Bitcoin plus AuxPoW",label:"Bitcoin + AuxPoW",css:"bitcoin"},
 {key:"aur",name:"Auroracoin",label:"Auroracoin",css:"aur"},
 {key:"joule",name:"Joulecoin",label:"Joulecoin",css:"joule"},
 {key:"bul",name:"Bullion256",label:"Bullion256",css:"bullion"}
];
function proxyRate(v){v=Number(v);return !isFinite(v)||v<0?"—":_formatter(v,2,"H/s")}
function proxyAjax(path,opts){opts=opts||{};opts.url=path;opts.dataType="json";opts.cache=false;return $.ajax(opts)}
function loadProxyStats(){
 clearInterval(proxyStatsRefreshTimer);var id=++proxyStatsRequestSerial;loadProxyScheduleStats();
 $("#proxyStatsUnavailable").prop("hidden",true);$("#proxyStatsState").text("Refreshing…").removeClass("is-down");
 var end=Math.floor(Date.now()/1000),start=end-86400;
 var req=proxyRouteDefinitions.map(function(route){return proxyAjax("/proxy-stats/hashrate/pool?start="+start+"&end="+end,{method:"POST",contentType:"application/json",data:JSON.stringify({poolName:route.name})})});
 req.push(proxyAjax("/proxy-stats/summary",{method:"GET"}));
 $.when.apply($,req).done(function(){
  if(id!==proxyStatsRequestSerial)return;var hist=[];
  for(var i=0;i<proxyRouteDefinitions.length;i++){var x=arguments[i];hist.push(x&&x[0]&&Array.isArray(x[0].hashrates)?x[0].hashrates:[])}
  var sr=arguments[proxyRouteDefinitions.length],sum=sr&&sr[0]?sr[0]:sr;
  $("#proxyAcceptedRate").text(proxyRate(sum.acceptedHashrate));$("#proxyRejectedRate").text(proxyRate(sum.rejectedHashrate));
  $("#proxyCurrentRoute").text(sum.currentPoolName||"No active route");$("#proxyErrorCount").text(Number(sum.totalErrors||0).toLocaleString());
  $("#proxyStatsState").text("Live · "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})).removeClass("is-down");
  renderProxyRouteStats(hist);renderProxyHashrateChart(hist);
 }).fail(function(){if(id!==proxyStatsRequestSerial)return;$("#proxyStatsState").text("Stats unavailable").addClass("is-down");$("#proxyStatsUnavailable").prop("hidden",false)});
 proxyStatsRefreshTimer=setInterval(loadProxyStats,60000)
}
function proxyPercent(v){v=Number(v);return !isFinite(v)||v<0?"0.0%":v.toFixed(1)+"%"}
function proxyDuration(v){v=Math.max(0,Math.floor(Number(v)||0));var h=Math.floor(v/3600),m=Math.floor((v%3600)/60),s=v%60;return h?h+"h "+m+"m":m?m+"m "+s+"s":s+"s"}
function proxyEscape(v){return String(v==null?"":v).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function loadProxyScheduleStats(){
 proxyAjax("/proxy-stats/schedule/list",{method:"GET"}).done(function(data){renderProxyScheduleStats(data||{})}).fail(function(){$("#proxyScheduleWindow").text("Schedule data unavailable");$("#proxyScheduleUnavailable").prop("hidden",false)})
}
function renderProxyScheduleStats(data){
 $("#proxyScheduleUnavailable").prop("hidden",true);
 var workers=Array.isArray(data.workers)?data.workers:[];
 if(!workers.length){$("#proxyScheduleWindow").text("No active scheduled workers");$("#proxyScheduleSummary").empty();$("#proxyScheduleWorkers").html('<p class="proxy-schedule-empty">Connect a miner to collect route-time data.</p>');return}
 var totalObserved=0,expected={},actual={};
 proxyRouteDefinitions.forEach(function(r){expected[r.key]=0;actual[r.key]=0});
 workers.forEach(function(w){var elapsed=Number(w.observedSeconds)||0;totalObserved+=elapsed;(w.routes||[]).forEach(function(r){expected[r.key]=(expected[r.key]||0)+elapsed*(Number(r.expectedPercent)||0)/100;actual[r.key]=(actual[r.key]||0)+(Number(r.observedSeconds)||0)})});
 var cycleList=workers.map(function(w){return Number(w.cycleSeconds)||0}),minCycle=Math.min.apply(null,cycleList),maxCycle=Math.max.apply(null,cycleList);
 $("#proxyScheduleWindow").text((minCycle===maxCycle?proxyDuration(minCycle):"Per-worker cycles vary")+" · "+workers.length+" active "+(workers.length===1?"worker":"workers")+" · rolling window");
 var summary="";
 proxyRouteDefinitions.forEach(function(route){
  var exp=totalObserved?100*expected[route.key]/totalObserved:0,act=totalObserved?100*actual[route.key]/totalObserved:0;
  var unavailable=workers.some(function(w){return (w.routes||[]).some(function(r){return r.key===route.key&&r.available===false})});
  summary+='<article class="proxy-schedule-route proxy-route-stat-'+route.css+'"><span>'+proxyEscape(route.label)+'</span><strong>Expected '+proxyPercent(exp)+'</strong><small>Observed '+proxyPercent(act)+' · '+proxyDuration(actual[route.key]||0)+' of '+proxyDuration(totalObserved)+(unavailable?' · route offline':'')+'</small><div class="proxy-dwell-track"><i style="width:'+Math.max(0,Math.min(100,act))+'%"></i></div></article>'
 });
 $("#proxyScheduleSummary").html(summary);
 var table='<table class="table proxy-schedule-table"><thead><tr><th>Worker</th><th>Current route</th>';
 proxyRouteDefinitions.forEach(function(r){table+='<th>'+proxyEscape(r.label)+'</th>'});
 table+='</tr></thead><tbody>';
 workers.forEach(function(w){
  var byKey={};(w.routes||[]).forEach(function(r){byKey[r.key]=r});
  var windowSeconds=Number(w.observedSeconds)||0,cycleSeconds=Number(w.cycleSeconds)||0;
  table+='<tr><th>'+proxyEscape(w.workerId)+'<small>Window '+proxyDuration(windowSeconds)+' / '+proxyDuration(cycleSeconds)+'</small></th><td>'+proxyEscape(w.currentRoute)+'</td>';
  proxyRouteDefinitions.forEach(function(route){
   var r=byKey[route.key]||{},act=Number(r.observedPercent)||0,exp=Number(r.expectedPercent)||0,secs=Number(r.observedSeconds)||0;
   table+='<td><strong>'+proxyPercent(act)+' actual</strong><small>'+proxyPercent(exp)+' configured · '+proxyDuration(secs)+'</small><div class="proxy-dwell-track"><i class="dwell-'+route.css+'" style="width:'+Math.max(0,Math.min(100,act))+'%"></i></div></td>'
  });
  table+='</tr>'
 });
 table+='</tbody></table>';
 $("#proxyScheduleWorkers").html(table);
 $("#proxyScheduleNote").text("Observed percentages use each worker’s own rolling schedule-cycle window. After a reconnect or proxy restart, the window fills from zero. Configured split is time allocation; observed route time is not hashrate.");
}
function proxyDate(v){var t=Number(v);if(!isFinite(t))return"Sample time unavailable";if(t<1e12)t*=1000;return"sampled "+new Date(t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}
function renderProxyRouteStats(hist){
 var html="";for(var i=0;i<proxyRouteDefinitions.length;i++){var route=proxyRouteDefinitions[i],points=hist[i]||[],last=points.length?points[points.length-1]:null;
 html+="<article class='proxy-route-stat proxy-route-stat-"+route.css+"'><span class='proxy-route-stat-label'>Accepted hashrate</span><strong>"+(last?proxyRate(last.acceptedHashrate):"No samples yet")+"</strong><h4>"+route.label+"</h4><small>Rejected "+(last?proxyRate(last.rejectedHashrate):"—")+" · "+(last?proxyDate((last.captureTimeUTC||last.captureTime)):"Waiting for share history")+"</small></article>"}
 $("#proxyRouteStats").html(html)
}
function renderProxyHashrateChart(hist){
 if(!window.Chartist||!document.getElementById("chartProxyHashrate"))return;var all=[];
 hist.forEach(function(points){(points||[]).forEach(function(point){var t=Number((point.captureTimeUTC||point.captureTime));if(t<1e12)t*=1000;all.push(t)})});
 var times=Array.from(new Set(all)).sort(function(a,b){return a-b});
 if(!times.length){$("#chartProxyHashrate").html("<div class='proxy-chart-empty'>Waiting for the first proxy rate samples.</div>");return}
 var series=hist.map(function(points){var values={};(points||[]).forEach(function(point){var t=Number((point.captureTimeUTC||point.captureTime));if(t<1e12)t*=1000;values[t]=Number(point.acceptedHashrate)||0});return times.map(function(t){return Object.prototype.hasOwnProperty.call(values,t)?values[t]:null})});
 var data={labels:times.map(function(t){return new Date(t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}),series:series};
 var options={height:"280px",fullWidth:true,showPoint:false,lineSmooth:Chartist.Interpolation.simple({divisor:2}),axisX:{showGrid:false,offset:30,labelInterpolationFnc:function(v,i){var n=Math.max(1,Math.floor(times.length/6));return i%n===0?v:""}},axisY:{offset:58,labelInterpolationFnc:function(v){return proxyRate(v)}},chartPadding:{right:18,left:4,top:12,bottom:0}};
 $("#chartProxyHashrate").empty();Chartist.Line("#chartProxyHashrate",data,options)
}
