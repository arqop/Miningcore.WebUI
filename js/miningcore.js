/*!
  * Miningcore.js v1.02
  * Copyright 2020 Authors (https://github.com/minernl/Miningcore)
  */

// --------------------------------------------------------------------------------------------
// --------------------------------------------------------------------------------------------
// Current running domain (or ip address) url will be read from the browser url bar.
// You can check the result in you browser development view -> F12 -> Console 
// -->> !! no need to change anything below here !! <<--
// --------------------------------------------------------------------------------------------
// --------------------------------------------------------------------------------------------












// read WebURL from current browser
var WebURL         = window.location.protocol + "//" + window.location.host + "/";  // Website URL is:  https://domain.com/
// WebURL correction if not ends with /
if (WebURL.substring(WebURL.length-1) != "/")
{
	WebURL = WebURL + "/";
	console.log('Corrected WebURL, does not end with / -> New WebURL : ', WebURL);
}
var API            = WebURL + "api/";   						// API address is:  https://domain.com/api/
// API correction if not ends with /
if (API.substring(API.length-1) != "/")
{
	API = API + "/";
	console.log('Corrected API, does not end with / -> New API : ', API);
} 
var stratumAddress = window.location.hostname;

var auxPowParents = {
  "ixcoin-auxiliary-pplns": { pool: "bitcoin-ixcoin-merged-pplns", name: "Bitcoin", parameter: "ixc" },
  "terracoin-auxiliary-pplns": { pool: "bitcoin-ixcoin-merged-pplns", name: "Bitcoin", parameter: "trc" },
  "unobtanium-auxiliary-pplns": { pool: "bitcoin-ixcoin-merged-pplns", name: "Bitcoin", parameter: "uno" },
  "namecoin-auxiliary-pplns": { pool: "bitcoin-ixcoin-merged-pplns", name: "Bitcoin", parameter: "nmc" },
  "mydogecoin-auxiliary-pplns": { pool: "zetacoin-scrypt-pplns", name: "Zetacoin", parameter: "mydoge" },
  "worldcoin-auxiliary-pplns": { pool: "zetacoin-scrypt-pplns", name: "Zetacoin", parameter: "wdc" }
};           				// Stratum address is:  domain.com

// Chainz currently provides explorers for these pool daemons.
var externalExplorers = {
  "bullion256-sha256-pplns": "https://explorer.bullion256.org/"
};

var chainzCoins = {
  "auroracoin-sha256-pplns": "aur",
  "ixcoin-auxiliary-pplns": "ixc",
  "unobtanium-auxiliary-pplns": "uno",
  "zetacoin-scrypt-pplns": "zet"
};

function chainzExplorerUrl(poolId) {
  var slug = chainzCoins[poolId];
  return slug ? "https://chainz.cryptoid.info/" + slug + "/" : "";
}

function poolExplorerUrl(poolId) {
  return externalExplorers[poolId] || chainzExplorerUrl(poolId);
}

function blockExplorerUrl(poolId, height, fallbackUrl) {
  if (externalExplorers[poolId]) return fallbackUrl || externalExplorers[poolId];
  var explorerUrl = chainzExplorerUrl(poolId);
  if (explorerUrl && height !== undefined && height !== null) {
    return explorerUrl + "block.dws?" + encodeURIComponent(height) + ".htm";
  }
  return fallbackUrl || "";
}








// --------------------------------------------------------------------------------------------
// no need to change anything below here
// --------------------------------------------------------------------------------------------
console.log('MiningCore.WebUI : ', WebURL);		                      // Returns website URL
console.log('API address used : ', API);                                      // Returns API URL
console.log('Stratum address  : ', "stratum+tcp://" + stratumAddress + ":");  // Returns Stratum URL
console.log('Page Load        : ', window.location.href);                     // Returns full URL

currentPage = "index"

// check browser compatibility
var nua = navigator.userAgent;
//var is_android = ((nua.indexOf('Mozilla/5.0') > -1 && nua.indexOf('Android ') > -1 && nua.indexOf('AppleWebKit') > -1) && !(nua.indexOf('Chrome') > -1));
var is_IE = ((nua.indexOf('Mozilla/5.0') > -1 && nua.indexOf('Trident') > -1) && !(nua.indexOf('Chrome') > -1));
if(is_IE) {
	console.log('Running in IE browser is not supported - ', nua);
}

// Load INDEX Page content
function loadIndex() {
  $("div[class^='page-").hide();
  
  $(".page").hide();
  //$(".page-header").show();
  $(".page-wrapper").show();
  $(".page-footer").show();
  
  var hashList = window.location.hash.split(/[#/?=]/);
  //var fullHash = document.URL.substr(document.URL.indexOf('#')+1);   //IE
  // example: #vtc/dashboard?address=VttsC2.....LXk9NJU
  currentPool    = hashList[1];
  currentPage    = hashList[2];
  currentAddress = hashList[3];
  
  if (currentPool && !currentPage)
  {
    currentPage ="stats"
  }
  else if(!currentPool && !currentPage)
  {
    currentPage ="index";
  }
  if (currentPage !== "stats") {
    clearInterval(statsRefreshTimer);
    clearInterval(statsChartRefreshTimer);
  }
  if (currentPage !== "dashboard") clearInterval(dashboardRefreshTimer);

  if (currentPool && currentPage) {
    clearInterval(proxyStatsRefreshTimer);
    loadNavigation();
    $(".main-index").hide();
	$(".main-pool").show();
	$(".page-" + currentPage).show();
	$(".main-sidebar").show();
  } else {
    $(".main-index").show();
	$(".main-pool").hide();
	$(".page-index").show();
    $(".main-sidebar").hide();
  }
  
  if (currentPool) {
	$("li[class^='nav-']").removeClass("active");
    
	switch (currentPage) {
      case "stats":
	    console.log('Loading stats page content');
	    $(".nav-stats").addClass("active");
        loadStatsPage();
        break;
      case "dashboard":
	    console.log('Loading dashboard page content');
        $(".nav-dashboard").addClass("active");
		loadDashboardPage();
        break;
	  case "miners":
	    console.log('Loading miners page content');
        $(".nav-miners").addClass("active");
		loadMinersPage();
        break;
      case "blocks":
	    console.log('Loading blocks page content');
	    $(".nav-blocks").addClass("active");
        loadBlocksPage();
        break;
      case "payments":
	    console.log('Loading payments page content');
	    $(".nav-payments").addClass("active");
        loadPaymentsPage();
        break;
      case "connect":
	    console.log('Loading connect page content');
        $(".nav-connect").addClass("active");
		loadConnectPage();
        break;
	  case "faq":
	    console.log('Loading faq page content');
        $(".nav-faq").addClass("active");
        break;
      case "support":
	    console.log('Loading support page content');
        $(".nav-support").addClass("active");
        break;
      default:
      // default if nothing above fits
    }
  } else {
    loadHomePage();
    loadProxyStats();
  }
  scrollPageTop();
}


// Load HOME page content
function loadHomePage() {
  console.log('Loading home page content');
  return $.ajax(API + "pools")
    .done(function(data) {
      var poolCoinTableTemplate = "";
      var pools = data.pools.slice();
      function poolCoinName(pool) {
        return pool.coin.name || pool.coin.type;
      }
      pools.sort(function(left, right) {
        var leftParent = auxPowParents[left.id];
        var rightParent = auxPowParents[right.id];
        var leftGroup = leftParent ? leftParent.name : poolCoinName(left);
        var rightGroup = rightParent ? rightParent.name : poolCoinName(right);
        var groupOrder = leftGroup.localeCompare(rightGroup);
        if (groupOrder !== 0) return groupOrder;

        // Keep each directly mineable parent first, followed by its children alphabetically.
        var leftIsParent = !leftParent || leftParent.pool === left.id;
        var rightIsParent = !rightParent || rightParent.pool === right.id;
        if (leftIsParent !== rightIsParent) return leftIsParent ? -1 : 1;
        return poolCoinName(left).localeCompare(poolCoinName(right));
      });
      $.each(pools, function(index, value) {
        var coinLogo = "<img class='coinimg' src='img/coin/icon/" + value.coin.type.toLowerCase() + ".png' onerror=\"this.onerror=null;this.src='img/coin/icon/generic.png';\" alt='' />";
        var coinName = value.coin.name || value.coin.type;
        var auxParent = auxPowParents[value.id];
        var routeKind = auxParent ? "auxpow" : "direct";
        var routeLabel = auxParent ? "MERGED REWARD · VIA " + auxParent.name : "DIRECT MINING · OWN POOL";
        var routeHref = auxParent ? "#" + auxParent.pool + "/connect" : "#" + value.id + "/connect";
        var routeAction = auxParent ? "Connect via " + auxParent.name : "Connect";
        var explorerUrl = poolExplorerUrl(value.id);
        var explorerLabel = externalExplorers[value.id] ? "Block explorer ↗" : "Chainz ↗";
        var explorerLink = explorerUrl ? " <a class='coin-explorer-link' href='" + explorerUrl + "' target='_blank' rel='noopener noreferrer'>" + explorerLabel + "</a>" : "";

        poolCoinTableTemplate += "<tr class='coin-table-row " + routeKind + "-route'>";
        poolCoinTableTemplate += "<td class='coin'><a href='#" + value.id + "/stats'>" + coinLogo + coinName + " (" + value.coin.type.toUpperCase() + ")</a>" + explorerLink + "<br><span class='route-pill route-pill-" + routeKind + "'>" + routeLabel + "</span></td>";
        poolCoinTableTemplate += "<td class='algo'>" + value.coin.algorithm + "</td>";
        poolCoinTableTemplate += "<td class='miners'>" + value.poolStats.connectedMiners + "</td>";
        poolCoinTableTemplate += "<td class='pool-hash'>" + _formatter(value.poolStats.poolHashrate, 5, "H/s") + "</td>";
        poolCoinTableTemplate += "<td class='fee'>" + value.poolFeePercent + " %</td>";
        poolCoinTableTemplate += "<td class='net-hash'>" + _formatter(value.networkStats.networkHashrate, 5, "H/s") + "</td>";
        poolCoinTableTemplate += "<td class='net-diff'>" + _formatter(value.networkStats.networkDifficulty, 5, "") + "</td>";
        poolCoinTableTemplate += "<td><a class='btn route-connect route-connect-" + routeKind + "' href='" + routeHref + "'><span class='route-connect-kicker'>" + (auxParent ? "MERGE MINE" : "DIRECT") + "</span><span class='route-connect-label'>" + routeAction + "</span></a></td>";
        poolCoinTableTemplate += "</tr>";
      });
      $(".pool-coin-table").html(poolCoinTableTemplate);
    })
    .fail(function() {
      $(".pool-coin-table").html("<tr><td colspan='8'><div class='alert alert-warning'><h4><i class='fas fa-exclamation-triangle'></i> Pool unavailable</h4><p>Pool data could not be loaded. Please try again later.</p></div></td></tr>");
    });
}

// Load STATS page content
var statsRefreshTimer;
var statsChartRefreshTimer;
function loadStatsPage() {
  clearInterval(statsRefreshTimer);
  clearInterval(statsChartRefreshTimer);
  statsRefreshTimer = setInterval(
    (function load() {
      loadStatsData();
      return load;
    })(),
    60000
  );
  statsChartRefreshTimer = setInterval(
    (function load() {
      loadStatsChart();
      return load;
    })(),
    600000
  );
}


// Load DASHBOARD page content
var dashboardRefreshTimer;
function loadDashboardPage() {
  function render() {
    var refresh = function() {
      var address = $("#walletAddress").val();
      if (!address) return;
      loadDashboardData(address);
      loadDashboardWorkerList(address);
      loadDashboardChart(address);
    };
    clearInterval(dashboardRefreshTimer);
    refresh();
    dashboardRefreshTimer = setInterval(refresh, 60000);
  }
  var walletQueryString = window.location.hash.split(/[#/?]/)[3];
  if (walletQueryString) {
    var wallet = window.location.hash.split(/[#/?]/)[3].replace("address=", "");
    if (wallet) {
      $("#walletAddress").val(wallet);
      localStorage.setItem(currentPool + "-walletAddress", wallet);
      render();
    }
  }
  if (localStorage[currentPool + "-walletAddress"]) {
    $("#walletAddress").val(localStorage[currentPool + "-walletAddress"]);
    if (!walletQueryString) render();
  }
}


// Load MINERS page content
function loadMinersPage() {
  return $.ajax(API + "pools/" + currentPool + "/miners?page=0&pagesize=20")
    .done(function(data) {
      var minerList = "";
      if (data.length > 0) {
        $.each(data, function(index, value) {
          minerList += "<tr>";
          //minerList +=   "<td>" + value.miner + "</td>";
		  minerList +=   '<td>' + value.miner.substring(0, 12) + ' &hellip; ' + value.miner.substring(value.miner.length - 12) + '</td>';
          //minerList += '<td><a href="' + value.minerAddressInfoLink + '" target="_blank">' + value.miner.substring(0, 12) + ' &hellip; ' + value.miner.substring(value.miner.length - 12) + '</td>';
          minerList += "<td>" + _formatter(value.hashrate, 5, "H/s") + "</td>";
          minerList += "<td>" + _formatter(value.sharesPerSecond, 5, "S/s") + "</td>";
          minerList += "</tr>";
        });
      } else {
        minerList += '<tr><td colspan="4">No miner connected</td></tr>';
      }
      $("#minerList").html(minerList);
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadMinersList)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// Load BLOCKS page content
function loadBlocksPage() {
  return $.ajax(API + "pools/" + currentPool + "/blocks?page=0&pageSize=100")
    .done(function(data) {
      var blockList = "";
      if (data.length > 0) {
        $.each(data, function(index, value) {
		  var createDate = new Date(value.created);
          var effort = Math.round(value.effort * 100);
          var effortClass = "";
          if (effort < 30) {
            effortClass = "effort1";
          } else if (effort < 80) {
            effortClass = "effort2";
          } else if (effort < 110) {
            effortClass = "effort3";
          } else {
            effortClass = "effort4";
          }

          blockList += "<tr>";
          blockList += "<td>" + createDate + "</td>";
          var explorerUrl = blockExplorerUrl(currentPool, value.blockHeight, value.infoLink);
          blockList += "<td>" + (explorerUrl ? "<a href='" + explorerUrl + "' target='_blank' rel='noopener noreferrer'>" + value.blockHeight + "</a>" : value.blockHeight) + "</td>";
          if (typeof value.effort !== "undefined") {
            blockList += "<td class='" + effortClass + "'>" + effort + "%</td>";
          } else {
            blockList += "<td>n/a</td>";
          }
          var status = value.status;
          blockList += "<td>" + status + "</td>";
          blockList += "<td>" + (value.status === "pending" && !value.reward ? "Maturing" : _formatter(value.reward, 5, "")) + "</td>";
          blockList += "<td><div class='c100 small p" + Math.round(value.confirmationProgress * 100) + "'><span>" + Math.round(value.confirmationProgress * 100) + "%</span><div class='slice'><div class='bar'></div><div class='fill'></div></div></div></td>";
          blockList += "</tr>";
        });
      } else {
        blockList += '<tr><td colspan="6">No blocks found yet</td></tr>';
      }

      $("#blockList").html(blockList);
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadBlocksList)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}

// Load PAYMENTS page content
function loadPaymentsPage() {
  return $.ajax(API + "pools/" + currentPool + "/payments?page=0&pageSize=500")
    .done(function(data) {
      var paymentList = "";
      if (data.length > 0) {
        $.each(data, function(index, value) {
          var createDate = new Date(value.created);
          paymentList += '<tr>';
          paymentList +=   "<td>" + createDate + "</td>";
          paymentList +=   '<td><a href="' + value.addressInfoLink + '" target="_blank">' + value.address.substring(0, 12) + ' &hellip; ' + value.address.substring(value.address.length - 12) + '</td>';
          paymentList +=   '<td>' + _formatter(value.amount, 5, '') + '</td>';
          paymentList +=   '<td colspan="2"><a href="' + value.transactionInfoLink + '" target="_blank">' + value.transactionConfirmationData.substring(0, 16) + ' &hellip; ' + value.transactionConfirmationData.substring(value.transactionConfirmationData.length - 16) + ' </a></td>';
          paymentList += '</tr>';
        });
      } else {
        paymentList += '<tr><td colspan="4">No payments found yet</td></tr>';
      }
      $("#paymentList").html(paymentList);
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadPaymentsList)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}

// Load CONNECTION page content
function loadConnectPage() {
  return $.ajax(API + "pools")
    .done(function(data) {
      var pool = data.pools.find(function(item) { return currentPool === item.id; });
      if (!pool) {
        $("#connectPoolConfig").html("<tr><td colspan='2'>Pool configuration not found.</td></tr>");
        $("#miner-config").html("");
        return;
      }

      var coinName = pool.coin.name || pool.coin.type;
      var algorithm = pool.coin.algorithm;
      var ports = pool.ports || {};
      var defaultPort = Object.keys(ports)[0];
      var parent = auxPowParents[pool.id];
      var config = "";
      config += "<tr><td>Coin</td><td>" + coinName + " (" + pool.coin.type + ")</td></tr>";
      config += "<tr><td>Algorithm</td><td>" + algorithm + "</td></tr>";
      config += "<tr><td>Pool wallet</td><td><a href='" + pool.addressInfoLink + "' target='_blank' rel='noopener'>" + pool.address.substring(0, 12) + " &hellip; " + pool.address.slice(-12) + "</a></td></tr>";
      config += "<tr><td>Payout scheme</td><td>" + pool.paymentProcessing.payoutScheme + "</td></tr>";
      config += "<tr><td>Minimum payment</td><td>" + pool.paymentProcessing.minimumPayment + " " + pool.coin.type + "</td></tr>";
      config += "<tr><td>Pool fee</td><td>" + pool.poolFeePercent + "%</td></tr>";

      if (parent) {
        var parentPool = data.pools.find(function(item) { return item.id === parent.pool; });
        var parentPort = parentPool && Object.keys(parentPool.ports || {})[0];
        var parentEndpoint = parentPort ? "stratum+tcp://" + stratumAddress + ":" + parentPort : "parent pool";
        config += "<tr><td>Mining route</td><td>AuxPoW reward through " + parent.name + "</td></tr>";
        config += "<tr><td>Miner endpoint</td><td><a href='#" + parent.pool + "/connect'>" + parentEndpoint + "</a></td></tr>";
        $("#auxpowNotice").html("<strong>AuxPoW reward only:</strong> You cannot mine " + coinName + " directly on a separate port. Mine on " + parent.name + " and add <code>" + parent.parameter + "=YOUR_" + pool.coin.type.toUpperCase() + "_ADDRESS</code> to the miner password to receive this child coin's reward. Omit that parameter to opt out; the reward remains in the pool wallet.").show();
        $("#miner-config").html("");
      } else if (defaultPort) {
        if (pool.id === "bitcoin-ixcoin-merged-pplns") {
          $("#auxpowNotice").html("<strong>Bitcoin AuxPoW payouts:</strong> You can receive child-coin rewards while mining Bitcoin. Add one or more comma-separated address parameters to the miner password: <code>ixc=ADDRESS,trc=ADDRESS,uno=ADDRESS,nmc=ADDRESS</code>. Any child coin omitted is opted out and its reward stays in the pool wallet.").show();
        } else if (pool.id === "zetacoin-scrypt-pplns") {
          $("#auxpowNotice").html("<strong>Zetacoin AuxPoW payouts:</strong> Mine Zetacoin here. Add <code>mydoge=ADDRESS</code> for Mydogecoin and/or <code>wdc=ADDRESS</code> for Worldcoin rewards. Omit either parameter to opt out of that child reward; it stays in the pool wallet.").show();
        } else {
          $("#auxpowNotice").hide().empty();
        }
        config += "<tr><td>Mining endpoint</td><td>stratum+tcp://" + stratumAddress + ":" + defaultPort + "</td></tr>";
        $.each(ports, function(port, options) {
          config += "<tr><td>Port " + port + "</td><td>";
          if (options.varDiff) {
            config += "Variable difficulty / " + options.varDiff.minDiff + " &harr; " + (options.varDiff.maxDiff == null ? "&infin;" : options.varDiff.maxDiff);
          } else {
            config += "Static difficulty / " + options.difficulty;
          }
          config += "</td></tr>";
        });
        var endpoint = stratumAddress + ":" + defaultPort;
        $("#miner-config").html("").load("poolconfig/default.html", function(response, status) {
          if (status !== "success") {
            $(this).html("<div class='alert alert-warning'>Miner connection instructions are unavailable.</div>");
            return;
          }

          var template = $(this).html()
            .replace(/{{ stratumAddress }}/g, endpoint)
            .replace(/{{ coinName }}/g, coinName)
            .replace(/{{ aglorithm }}/g, algorithm);
          $(this).html(template);
        });
      } else {
        $("#auxpowNotice").hide().empty();
        config += "<tr><td>Mining route</td><td>No direct mining port is configured for this coin.</td></tr>";
        $("#miner-config").html("<div class='alert alert-warning'>This coin currently has no direct Stratum port.</div>");
      }
      $("#connectPoolConfig").html(config);
    })
    .fail(function() {
      $.notify({ message: "Error: No response from API.<br>(loadConnectConfig)" }, { type: "danger", timer: 3000 });
    });
}

// Dashboard - load wallet stats
function loadWallet() {
  console.log( 'Loading wallet address:',$("#walletAddress").val() );
  if ($("#walletAddress").val().length > 0) {
    localStorage.setItem(currentPool + "-walletAddress", $("#walletAddress").val() );
  }
  var coin = window.location.hash.split(/[#/?]/)[1];
  var currentPage = window.location.hash.split(/[#/?]/)[2] || "stats";
  window.location.href = "#" + currentPool + "/" + currentPage + "?address=" + $("#walletAddress").val();
}


// General formatter function
function _formatter(value, decimal, unit) {
  if (value === 0) {
    return "0 " + unit;
  } else {
    var si = [
      { value: 1, symbol: "" },
      { value: 1e3, symbol: "k" },
      { value: 1e6, symbol: "M" },
      { value: 1e9, symbol: "G" },
      { value: 1e12, symbol: "T" },
      { value: 1e15, symbol: "P" },
      { value: 1e18, symbol: "E" },
      { value: 1e21, symbol: "Z" },
      { value: 1e24, symbol: "Y" }
    ];
    for (var i = si.length - 1; i > 0; i--) {
      if (value >= si[i].value) {
        break;
      }
    }
    return ((value / si[i].value).toFixed(decimal).replace(/\.0+$|(\.[0-9]*[1-9])0+$/, "$1") + " " + si[i].symbol + unit);
  }
}


// Time convert Local -> UTC
function convertLocalDateToUTCDate(date, toUTC) {
  date = new Date(date);
  //Local time converted to UTC
  var localOffset = date.getTimezoneOffset() * 60000;
  var localTime = date.getTime();
  if (toUTC) {
    date = localTime + localOffset;
  } else {
    date = localTime - localOffset;
  }
  newDate = new Date(date);
  return newDate;
}


// Time convert UTC -> Local
function convertUTCDateToLocalDate(date) {
    var newDate = new Date(date.getTime()+date.getTimezoneOffset()*60*1000);
    var localOffset = date.getTimezoneOffset() / 60;
    var hours = date.getUTCHours();
    newDate.setHours(hours - localOffset);
    return newDate;
}


// Scroll to top off page
function scrollPageTop() {
  document.body.scrollTop = 0;
  document.documentElement.scrollTop = 0;
  var elmnt = document.getElementById("page-scroll-top");
  elmnt.scrollIntoView();
}


// Check if file exits
function doesFileExist(urlToFile) {
    var xhr = new XMLHttpRequest();
    xhr.open('HEAD', urlToFile, false);
    xhr.send();
     
    if (xhr.status == "404") {
        return false;
    } else {
        return true;
    }
}


// STATS page data
function formatEstimateDuration(seconds) {
  if (!isFinite(seconds) || seconds <= 0) return "-";
  var day = 86400;
  var year = 365.25 * day;
  if (seconds >= year) {
    var years = seconds / year;
    return (years >= 100 ? Math.round(years) : years.toFixed(1)) + " years";
  }
  if (seconds >= 7 * day) return Math.round(seconds / day) + " days";
  if (seconds >= day) {
    var days = Math.floor(seconds / day);
    var hours = Math.round((seconds - days * day) / 3600);
    return hours >= 24 ? (days + 1) + " days" : days + " d " + hours + " hr";
  }
  if (seconds >= 3600) {
    var hours = Math.floor(seconds / 3600);
    var minutes = Math.round((seconds - hours * 3600) / 60);
    return minutes >= 60 ? (hours + 1) + " hr" : hours + " hr " + minutes + " min";
  }
  if (seconds >= 60) return Math.round(seconds / 60) + " min";
  return Math.max(1, Math.round(seconds)) + " sec";
}

function formatOddsPercent(percent) {
  if (!isFinite(percent) || percent < 0) return "-";
  if (percent > 0 && percent < 0.01) return "<0.01%";
  return percent.toFixed(percent < 1 ? 2 : 1) + "%";
}

function formatExpectedBlockCount(count) {
  if (!isFinite(count) || count < 0) return "-";
  return count > 0 && count < 0.01 ? count.toExponential(2) : count.toFixed(2);
}

function renderBlockOdds(pool) {
  var panel = $("#block-odds-panel");
  if (!pool) {
    panel.hide();
    return;
  }

  var coinName = pool.coin && (pool.coin.name || pool.coin.type) || "Coin";
  var ticker = pool.coin && pool.coin.type || "";
  var parent = auxPowParents[pool.id];
  var poolHashrate = Number(pool.poolStats && pool.poolStats.poolHashrate);
  var networkDifficulty = Number(pool.networkStats && pool.networkStats.networkDifficulty);
  var poolFeePercent = Number(pool.poolFeePercent);
  var blockSubsidy = Number(pool.networkStats && pool.networkStats.blockReward);
  if (!isFinite(blockSubsidy) || blockSubsidy <= 0) {
    var configuredSubsidies = { "mydogecoin-auxiliary-pplns": 2.5, "bullion256-sha256-pplns": 50 };
    blockSubsidy = configuredSubsidies[pool.id] || 0;
  }
  var hashesPerDifficultyOne = 4294967296;
  var routeText = parent ? "Merged AuxPoW reward - earned through " + parent.name : "Direct mining pool";

  $("#block-odds-title").text(coinName + " block odds");
  $("#block-odds-route").text(routeText);
  $("#block-odds-pool-hashrate").text(
    isFinite(poolHashrate) && poolHashrate > 0 ? _formatter(poolHashrate, 2, "H/s") : "Waiting for pool hashrate"
  );
  $("#block-odds-network-difficulty").text(
    isFinite(networkDifficulty) && networkDifficulty > 0 ? _formatter(networkDifficulty, 3, "") : "Unavailable"
  );

  var intervals = [
    { id: "1h", seconds: 3600 },
    { id: "6h", seconds: 21600 },
    { id: "24h", seconds: 86400 },
    { id: "7d", seconds: 604800 }
  ];

  if (!isFinite(poolHashrate) || poolHashrate <= 0 || !isFinite(networkDifficulty) || networkDifficulty <= 0) {
    $("#block-odds-mean-time").text("Unavailable");
    $("#block-odds-note").text("Odds appear when the pool has a live hashrate estimate and the daemon reports network difficulty. Expected reward appears only when the current block subsidy is known.");
    $.each(intervals, function(index, interval) {
      $("#block-odds-chance-" + interval.id).text("-");
      $("#block-odds-count-" + interval.id).text("-");
      $("#block-odds-reward-" + interval.id).text("Unavailable");
    });
    panel.show();
    return;
  }

  var expectedSeconds = networkDifficulty * hashesPerDifficultyOne / poolHashrate;
  $("#block-odds-mean-time").text(formatEstimateDuration(expectedSeconds));
  $("#block-odds-note").text(
    "Pool-wide estimate for " + coinName + (ticker ? " (" + ticker + ")" : "") +
    (parent ? ", using the " + parent.name + " parent pool hashrate" : "") +
    ". It uses current pool hashrate and network difficulty with a Poisson model; it is not a timer or guarantee. Expected reward is shown only when the current subsidy is available; actual miner rewards depend on payout rules and eligible shares."
  );

  $.each(intervals, function(index, interval) {
    var expectedBlocks = interval.seconds / expectedSeconds;
    var chancePercent = (1 - Math.exp(-expectedBlocks)) * 100;
    $("#block-odds-chance-" + interval.id).text(formatOddsPercent(chancePercent));
    $("#block-odds-count-" + interval.id).text(formatExpectedBlockCount(expectedBlocks));
    var netReward = blockSubsidy > 0 ? expectedBlocks * blockSubsidy * (1 - (isFinite(poolFeePercent) ? poolFeePercent : 0) / 100) : null;
    $("#block-odds-reward-" + interval.id).text(netReward === null ? "Unavailable" : netReward.toFixed(4) + " " + ticker);
  });
  panel.show();
}

function loadStatsData() {
  return $.ajax(API + "pools")
    .done(function(data) {
      renderBlockOdds(data.pools.find(function(item) { return currentPool === item.id; }));
      $.each(data.pools, function(index, value) {
        if (currentPool === value.id) {
			
		  $("#blockchainHeight").text(value.networkStats.blockHeight);
		  $("#connectedPeers").text(value.networkStats.connectedPeers);
		  $("#minimumPayment").text(value.paymentProcessing.minimumPayment + " " + value.coin.type);
		  $("#payoutScheme").text(value.paymentProcessing.payoutScheme);
		  $("#poolFeePercent").text(value.poolFeePercent + " %");
		  
          $("#poolHashRate").text(_formatter(value.poolStats.poolHashrate, 5, "H/s"));
		  $("#poolMiners").text(value.poolStats.connectedMiners + " Miner(s)");
          
          $("#networkHashRate").text(_formatter(value.networkStats.networkHashrate, 5, "H/s"));
          $("#networkDifficulty").text(_formatter(value.networkStats.networkDifficulty, 5, ""));
        }
      });
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadStatsData)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// STATS page charts
function loadStatsChart() {
  return $.ajax(API + "pools/" + currentPool + "/performance")
    .done(function(data) {
      labels = [];
	  
	  poolHashRate = [];
      networkHashRate = [];
      networkDifficulty = [];
      connectedMiners = [];
      connectedWorkers = [];
      
      $.each(data.stats, function(index, value) {
        if (labels.length === 0 || (labels.length + 1) % 4 === 1) {
          var createDate = new Date(value.created);
          labels.push(createDate.getHours() + ":00");
        } else {
          labels.push("");
        }
		poolHashRate.push(value.poolHashrate);
        networkHashRate.push(value.networkHashrate);
		networkDifficulty.push(value.networkDifficulty);
        connectedMiners.push(value.connectedMiners);
        connectedWorkers.push(value.connectedWorkers);
      });
	  
      var dataPoolHash          = {labels: labels,series: [poolHashRate]};
      var dataNetworkHash       = {labels: labels,series: [networkHashRate]};
      var dataNetworkDifficulty = {labels: labels,series: [networkDifficulty]};
      var dataMiners            = {labels: labels,series: [connectedMiners,connectedWorkers]};
	  
	  var options = {
		height: "200px",
        showArea: false,
        seriesBarDistance: 1,
        // low:Math.min.apply(null,networkHashRate)/1.1,
        axisX: {
          showGrid: false
        },
        axisY: {
          offset: 47,
          scale: "logcc",
          labelInterpolationFnc: function(value) {
            return _formatter(value, 1, "");
          }
        },
        lineSmooth: Chartist.Interpolation.simple({
          divisor: 2
        })
      };
	  
      var responsiveOptions = [
        [
          "screen and (max-width: 320px)",
          {
            axisX: {
              labelInterpolationFnc: function(value) {
                return value[1];
              }
            }
          }
        ]
      ];
      Chartist.Line("#chartStatsHashRate", dataNetworkHash, options, responsiveOptions);
      Chartist.Line("#chartStatsHashRatePool",dataPoolHash,options,responsiveOptions);
      Chartist.Line("#chartStatsDiff", dataNetworkDifficulty, options, responsiveOptions);
      Chartist.Line("#chartStatsMiners", dataMiners, options, responsiveOptions);
 
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadStatsChart)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// DASHBOARD page data
function loadDashboardData(walletAddress) {
  return $.ajax(API + "pools/" + currentPool + "/miners/" + walletAddress)
    .done(function(data) {
      $("#pendingShares").text(_formatter(data.pendingShares, 0, ""));
      var workerHashRate = 0;
      if (data.performance) {
        $.each(data.performance.workers, function(index, value) {
          workerHashRate += value.hashrate;
        });
      }
      $("#minerHashRate").text(_formatter(workerHashRate, 5, "H/s"));
      $("#pendingBalance").text(_formatter(data.pendingBalance, 5, ""));
      $("#paidBalance").text(_formatter(data.todayPaid, 5, ""));
      $("#lifetimeBalance").text(_formatter(data.pendingBalance + data.totalPaid, 5, "")
      );
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadDashboardData)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// DASHBOARD page Miner table
function loadDashboardWorkerList(walletAddress) {
  return $.ajax(API + "pools/" + currentPool + "/miners/" + walletAddress)
    .done(function(data) {
      var workerList = "";
      var workerCount = 0;
      if (data.performance) {
        $.each(data.performance.workers, function(index, value) {
          workerCount++;
          workerList += "<tr>";
          workerList += "<td>" + workerCount + "</td>";
          if (index.length === 0) {
            workerList += "<td>Unnamed</td>";
          } else {
            workerList += "<td>" + index + "</td>";
          }
          workerList += "<td>" + _formatter(value.hashrate, 5, "H/s") + "</td>";
          workerList +=
            "<td>" + _formatter(value.sharesPerSecond, 5, "S/s") + "</td>";
          workerList += "</tr>";
        });
      }
      if (workerCount === 0) {
        workerList = '<tr><td colspan="4">No workers found</td></tr>';
      }
      $("#workerCount").text(workerCount);
      $("#workerList").html(workerList);
    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadDashboardWorkerList)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// DASHBOARD page chart
function loadDashboardChart(walletAddress) {
  return $.ajax(API + "pools/" + currentPool + "/miners/" + walletAddress + "/performance")
    .done(function(data) {

		labels = [];
        minerHashRate = [];
		
        $.each(data, function(index, value) {
          if (labels.length === 0 || (labels.length + 1) % 4 === 1) {
            var createDate = new Date(value.created);
            labels.push(createDate.getHours() + ":00");
          } else {
            labels.push("");
          }
          var workerHashRate = 0;
          $.each(value.workers, function(index2, value2) {workerHashRate += value2.hashrate;});
          minerHashRate.push(workerHashRate);
        });
        var data = {labels: labels,series: [minerHashRate]};
        var options = {
          height: "200px",
		  showArea: true,
		  seriesBarDistance: 1,
          axisX: {
            showGrid: false
          },
          axisY: {
            offset: 47,
            labelInterpolationFnc: function(value) {
              return _formatter(value, 1, "");
            }
          },
          lineSmooth: Chartist.Interpolation.simple({
            divisor: 2
          })
        };
        var responsiveOptions = [
          [
          "screen and (max-width: 320px)",
          {
            axisX: {
              labelInterpolationFnc: function(value) {
                return value[0];
              }
            }
          }
        ]
        ];
        Chartist.Line("#chartDashboardHashRate", data, options, responsiveOptions);

    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadDashboardChart)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}


// Generate Coin based sidebar
function loadNavigation() {
  return $.ajax(API + "pools")
    .done(function(data) {
	  var coinLogo = "";
	  var coinName = "";
	  var poolList = "<ul class='navbar-nav '>";
      $.each(data.pools, function(index, value) {
		poolList += "<li class='nav-item'>";
        poolList += "  <a href='#" + value.id.toLowerCase() + "' class='nav-link coin-header" + (currentPool == value.id.toLowerCase() ? " coin-header-active" : "") + "'>"
		poolList += "  <img  src='img/coin/icon/" + value.coin.type.toLowerCase() + ".png' /> " + value.coin.type;
        poolList += "  </a>";
		poolList += "</li>";
		if (currentPool === value.id) {
			coinLogo = "<img style='width:40px' src='img/coin/icon/" + value.coin.type.toLowerCase() + ".png' />";
			coinName = value.coin.name;
			if (typeof coinName === "undefined" || coinName === null) {
				coinName = value.coin.type;
			} 
		}
      });
      poolList += "</ul>";
	  
      if (poolList.length > 0) {
        $(".coin-list-header").html(poolList);
      }
	  
	  var sidebarList = "";
	  const sidebarTemplate = $(".sidebar-template").html();
      sidebarList += sidebarTemplate
		.replace(/{{ coinId }}/g, currentPool)
		.replace(/{{ coinLogo }}/g, coinLogo)
		.replace(/{{ coinName }}/g, coinName)
      $(".sidebar-wrapper").html(sidebarList);

      var auxParent = auxPowParents[currentPool];
      if (auxParent) {
        $("#poolAuxpowNotice").html("<strong>AuxPoW reward:</strong> " + coinName + " is earned by mining on " + auxParent.name + ". This coin has no separate miner port. <a href='#" + auxParent.pool + "/connect'>View the " + auxParent.name + " connection details</a>.").show();
      } else {
        $("#poolAuxpowNotice").hide().empty();
      }
  
      $("a.link").each(function() {
	    if (localStorage[currentPool + "-walletAddress"] && this.href.indexOf("/dashboard") > 0)
	    {
		  this.href = "#" + currentPool + "/dashboard?address=" + localStorage[currentPool + "-walletAddress"];
	    } 
      });

    })
    .fail(function() {
      $.notify(
        {
          message: "Error: No response from API.<br>(loadNavigation)"
        },
        {
          type: "danger",
          timer: 3000
        }
      );
    });
}

