var proxyStatsRefreshTimer;
var proxyStatsRequestSerial=0;
var proxyRouteDefinitions=[
 {name:"Bitcoin plus AuxPoW",label:"Bitcoin + AuxPoW",css:"bitcoin"},
 {name:"Auroracoin",label:"Auroracoin",css:"aur"},
 {name:"Joulecoin",label:"Joulecoin",css:"joule"},
 {name:"Bullion256",label:"Bullion256",css:"bullion"}
];
function proxyRate(v){v=Number(v);return !isFinite(v)||v<0?"—":_formatter(v,2,"H/s")}
function proxyAjax(path,opts){opts=opts||{};opts.url=path;opts.dataType="json";opts.cache=false;return $.ajax(opts)}
function loadProxyStats(){
 clearInterval(proxyStatsRefreshTimer);var id=++proxyStatsRequestSerial;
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
