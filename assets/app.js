
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeLink = value => { try { const u = new URL(value); return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
  const link = (url, text) => safeLink(url) ? '<a href="'+esc(safeLink(url))+'" target="_blank" rel="noopener noreferrer">'+esc(text)+'</a>' : "";
  let snapshot = globalThis.ABISO_SNAPSHOT || {};
  let weather = null;
  let marine = null;
  let busy = false; let syncState = "syncing";
  let lang = "en";
  let theme = "dark";
  try { lang = localStorage.getItem("abiso-language") === "tl" ? "tl" : "en"; } catch {}
  try { theme = localStorage.getItem("abiso-theme") === "light" ? "light" : "dark"; } catch {}
  const copy = {
    en: {
      subtitle:"Bagac, Bataan Weather & LGU Advisories", updated:"Last synced:", unavailable:"Not available", live:"LIVE", syncing:"SYNCING", stale:"CHECK",
      active:"Active Advisories", weather:"Bagac Weather", refresh:"Refresh", refreshing:"Updating…",
      hourly:"Bagac Hourly Forecast", hourlyNote:"Rain chance and temperature · Philippine time",
      quick:"Barangay Quick-Check", select:"Select your barangay", sources:"Official Sources",
      local:"Local Notices", temp:"Temperature", feels:"Feels like", rain:"Rain chance", wind:"Wind",
      unknown:"Advisory status unavailable", unknownNote:"PAGASA feed data is unavailable or older than 90 minutes. Check PAGASA and the LGU directly.",
      clear:"No matching notices in the latest PAGASA feed", clearNote:"A missing match is not an all-clear. This feed may miss local warnings; check PAGASA and the LGU.",
      alert:"PAGASA notices mentioning Bataan", feedTime:"Feed checked", lastSuccess:"Last successful check", lastAttempt:"Last feed attempt",
      sea:"Coastal / Sea Condition", seaMissing:"Marine forecast unavailable", wave:"Significant wave height",
      seaNote:"Model estimate for the nearest sea grid cell. Check PAGASA and Coast Guard before going to sea.",
      light:"Light", dark:"Dark", switchLight:"Switch to light theme", switchDark:"Switch to dark theme",
      forecastMissing:"Forecast unavailable. Try Refresh or check PAGASA.", model:"Model forecast for central Bagac",
      hourlyMissing:"No recent hourly forecast available.", quickNone:"No current notice source names this barangay. This check does not confirm that local conditions are clear.",
      quickMatch:"Notices naming this barangay", coastal:"For fishing and boat trips, check PAGASA gale warnings and Philippine Coast Guard advisories.",
      gale:"Gale warnings", coastGuard:"Coast Guard", pagasa:"Weather bulletins and warnings", mdrrmo:"Municipal disaster advisories",
      pdrrmo:"Provincial disaster office", report:"Report an Issue", credit:"Built in Bagac • Open Source",
      independent:"Independent community project. Follow official instructions during emergencies.",
      reportHelp:"Describe the page or source that needs correction. Do not include personal information.",
      reportLabel:"Issue details", cancel:"Cancel", copy:"Copy report", open:"Open GitHub issue",
      copied:"Report copied.", copyFailed:"Copy is unavailable. Select and copy the text below.", source:"Original source",
      repository:"GitHub", repoUnset:"GitHub (repository not set)", day:"Day", pht:"PHT"
    },
    tl: {
      subtitle:"Panahon at mga Abiso ng LGU sa Bagac, Bataan", updated:"Huling na-sync:", unavailable:"Walang datos", live:"LIVE", syncing:"KUMUKUHA", stale:"SURIIN",
      active:"Mga Aktibong Abiso", weather:"Panahon sa Bagac", refresh:"I-refresh", refreshing:"Nag-a-update…",
      hourly:"Orasang Taya sa Bagac", hourlyNote:"Tsansa ng ulan at temperatura · Oras sa Pilipinas",
      quick:"Barangay Quick-Check", select:"Piliin ang barangay", sources:"Mga Opisyal na Sanggunian",
      local:"Mga Lokal na Abiso", temp:"Temperatura", feels:"Pakiramdam", rain:"Tsansa ng ulan", wind:"Hangin",
      unknown:"Hindi makumpirma ang mga abiso", unknownNote:"Walang datos ang feed ng PAGASA o lampas 90 minuto na ito. Direktang tingnan ang PAGASA at LGU.",
      clear:"Walang tugmang abiso sa pinakabagong PAGASA feed", clearNote:"Hindi ibig sabihin nito na walang panganib. Maaaring may lokal na babalang wala sa feed; tingnan ang PAGASA at LGU.",
      alert:"Mga abiso ng PAGASA na bumabanggit sa Bataan", feedTime:"Sinuri ang feed", lastSuccess:"Huling matagumpay na pagsusuri", lastAttempt:"Huling pagsubok sa feed",
      sea:"Kalagayan ng Dagat", seaMissing:"Walang makuhang taya sa dagat", wave:"Taas ng alon",
      seaNote:"Modelong taya sa pinakamalapit na grid sa dagat. Tingnan ang PAGASA at Coast Guard bago pumalaot.",
      light:"Maliwanag", dark:"Madilim", switchLight:"Gamitin ang maliwanag na tema", switchDark:"Gamitin ang madilim na tema",
      forecastMissing:"Walang makuhang taya. Subukang i-refresh o tingnan ang PAGASA.", model:"Modelong taya para sa sentro ng Bagac",
      hourlyMissing:"Walang bagong orasang taya.", quickNone:"Walang kasalukuyang abiso sa datos na bumabanggit sa barangay na ito. Hindi nito pinatutunayang ligtas o walang panganib dito.",
      quickMatch:"Mga abisong bumabanggit sa barangay", coastal:"Para sa pangingisda at pagbangka, tingnan ang gale warnings ng PAGASA at mga abiso ng Philippine Coast Guard.",
      gale:"Gale warnings", coastGuard:"Coast Guard", pagasa:"Mga bulletin at babala sa panahon",
      mdrrmo:"Mga abiso ng munisipyo sa sakuna", pdrrmo:"Tanggapan ng lalawigan para sa sakuna",
      report:"Mag-ulat ng Isyu", credit:"Built in Bagac • Open Source",
      independent:"Malayang proyekto ng komunidad. Sundin ang opisyal na tagubilin sa oras ng sakuna.",
      reportHelp:"Ilarawan ang pahina o sangguniang kailangang itama. Huwag isama ang personal na impormasyon.",
      reportLabel:"Detalye ng isyu", cancel:"Isara", copy:"Kopyahin ang ulat", open:"Buksan ang GitHub issue",
      copied:"Nakopya ang ulat.", copyFailed:"Hindi makopya. Piliin at kopyahin ang teksto sa ibaba.",
      source:"Orihinal na sanggunian", repository:"GitHub", repoUnset:"GitHub (walang repository)", day:"Araw", pht:"PHT"
    }
  };
  const t = key => copy[lang][key] || key;
  const barangays = ["Bagumbayan","Banawang","Binuangan","Binukawan","Ibaba","Ibis","Pag-asa","Parang","Paysawan","Quinawan","San Antonio","Saysain","Tabing-Ilog","Atilano L. Ricardo"];
  const repo = (() => {
    const url = safeLink(globalThis.ABISO_CONFIG?.repositoryUrl) || "https://github.com/kevievxs/abiso-bagac";
    return /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/.test(url) ? url.replace(/\/$/,"") : "";
  })();
  const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=14.6025&longitude=120.3886&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FManila&forecast_days=3";
  const marineUrl = "https://marine-api.open-meteo.com/v1/marine?latitude=14.6025&longitude=120.3886&cell_selection=sea&current=wave_height,wave_period&timezone=Asia%2FManila";
  function formatDate(value) {
    const d = new Date(value);
    return value && Number.isFinite(d.getTime()) ? new Intl.DateTimeFormat(lang === "tl" ? "fil-PH" : "en-PH", {
      timeZone:"Asia/Manila", year:"numeric", month:"short", day:"numeric", hour:"numeric", minute:"2-digit"
    }).format(d)+" PHT" : t("unavailable");
  }
  const phtDateFormatter=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Manila",month:"short",day:"numeric",year:"numeric"}); const phtTimeFormatter=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Manila",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}); function updateClock(){const now=new Date();$("live-clock").textContent=phtDateFormatter.format(now)+" • "+phtTimeFormatter.format(now)+" PHT";} function phHour(date) {
    const parts = new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"}).formatToParts(date);
    const p = Object.fromEntries(parts.map(x=>[x.type,x.value]));
    return p.year+"-"+p.month+"-"+p.day+"T"+p.hour+":00";
  }
  function recent(time, maxAge=10800000) { const n=Date.parse(time); return Number.isFinite(n) && Date.now()-n >= -300000 && Date.now()-n < maxAge; }
  function validWeather(w) { return w && Number.isFinite(w.current?.temperature_2m) && Array.isArray(w.hourly?.time); }
  function getWeather() {
    return validWeather(weather) && recent(weather.fetchedAt) ? weather : null;
  }
  function value(n, unit) {
    return Number.isFinite(n) ? Math.round(n)+'<small> '+esc(unit)+'</small>' : "—";
  }
  function alerts() {
    return (Array.isArray(snapshot.alerts) ? snapshot.alerts : []).filter(a=>safeLink(a.url) && a.title &&
      (!a.expires || !Number.isFinite(Date.parse(a.expires)) || Date.parse(a.expires)>Date.now()));
  }
  function alertCard(a) {
    return '<details class="advisory-item"><summary>'+esc(a.title)+'</summary><p>'+esc(formatDate(a.sent))+
      (a.area ? ' · '+esc(a.area) : "")+'</p>'+(a.description?'<p>'+esc(a.description)+'</p>':"")+
      link(a.url,t("source"))+'</details>';
  }
  function renderAlerts() {
    const list = alerts(), status = $("alert-status");
    const fresh = snapshot.feed?.state==="ok" && recent(snapshot.feed.checkedAt,90*60*1000);
    let title, note, cls;
    if (!fresh) {title=t("unknown");note=t("unknownNote")+(snapshot.feed?.checkedAt?" "+t("lastAttempt")+": "+formatDate(snapshot.feed.checkedAt)+".":"")+(snapshot.feed?.lastSuccessAt?" "+t("lastSuccess")+": "+formatDate(snapshot.feed.lastSuccessAt)+".":"");cls="status-unknown";}
    else if (list.length) {
      title=t("alert");note=t("feedTime")+" "+formatDate(snapshot.feed.checkedAt);
      cls=list.some(a=>["Severe","Extreme"].includes(a.severity) || /typhoon warning|tropical cyclone wind signal/i.test(a.title))?"status-severe":"status-alert";
    }
    else {title=t("clear");note=t("feedTime")+" "+formatDate(snapshot.feed.checkedAt)+". "+t("clearNote");cls="status-ok";}
    status.className="status "+cls;
    status.innerHTML='<div>'+esc(title)+'<p class="note status-note">'+esc(note)+'</p></div>';
    $("alert-list").innerHTML=list.map(alertCard).join("");
  }
  function renderWeather() {
    const w=getWeather(), c=w?.current, hour=phHour(new Date());
    const rows=w?.hourly?.time?.map((time,i)=>({time,temp:w.hourly.temperature_2m?.[i],rain:w.hourly.precipitation_probability?.[i]}))
      .filter(r=>r.time>=hour).slice(0,12) || [];
    const day=hour.slice(0,10);
    const dayRain=w?.hourly?.time?.map((time,i)=>({time,n:w.hourly.precipitation_probability?.[i]}))
      .filter(r=>r.time.startsWith(day)&&Number.isFinite(r.n)).map(r=>r.n) || [];
    const rain=dayRain.length?Math.max(...dayRain):null;
    $("weather-stats").innerHTML=[
      [t("temp"),c?.temperature_2m,"°C"],[t("feels"),c?.apparent_temperature,"°C"],
      [t("rain"),rain,"%"],[t("wind"),c?.wind_speed_10m,"km/h"]
    ].map(([label,n,unit])=>'<div class="stat"><div class="stat-label">'+esc(label)+'</div><span class="stat-value">'+value(n,unit)+'</span></div>').join("");
    $("weather-note").innerHTML=!w ? esc(t("forecastMissing")) :
      esc(t("model"))+' · '+link("https://open-meteo.com/","Open-Meteo")+' · '+link("https://creativecommons.org/licenses/by/4.0/","CC BY 4.0");
    const wave=recent(marine?.fetchedAt) ? marine?.current?.wave_height : null;
    $("sea-status").textContent=Number.isFinite(wave) ? t("wave")+" "+wave.toFixed(1)+" m · "+formatDate(marine.fetchedAt) : t("seaMissing");
    $("sea-note").innerHTML=esc(t("seaNote"))+' '+link("https://open-meteo.com/en/docs/marine-weather-api","Open-Meteo")+
      ' · '+link("https://www.pagasa.dost.gov.ph/marine/gale-warning","PAGASA")+' · '+link("https://www.coastguard.gov.ph/","Coast Guard");
    $("hourly").innerHTML=rows.length ? rows.map(r=>{
      const h=Number(r.time.slice(11,13)), label=(h%12||12)+":00 "+(h>=12?"PM":"AM");
      return '<div class="hour"><span class="hour-time time-pill">'+esc(label)+'</span><span class="hour-rain">'+
        (Number.isFinite(r.rain)?Math.round(r.rain)+"%":"—")+'</span><span class="hour-temp">'+
        (Number.isFinite(r.temp)?Math.round(r.temp)+"°C":"—")+'</span></div>';
    }).join("") : '<p class="empty">'+esc(t("hourlyMissing"))+'</p>';
    const times=[w?.fetchedAt,marine?.fetchedAt,snapshot.feed?.state==="ok"?snapshot.feed.checkedAt:null].filter(x=>Number.isFinite(Date.parse(x)));
    const latest=times.sort((a,b)=>Date.parse(b)-Date.parse(a))[0];
    $("updated-time").textContent=latest?formatDate(latest):t("unavailable");
    if(latest) $("updated-time").dateTime=latest;
    else $("updated-time").removeAttribute("datetime");
  }
  function renderQuick() {
    const name=$("barangay").value || barangays[0];
    const matches=alerts().filter(a=>{
      const area=String(a.area||"").toLowerCase();
      return area.includes(name.toLowerCase()) || (name==="Bagumbayan" && area.includes("poblacion"));
    });
    const local=(Array.isArray(snapshot.localNotices)?snapshot.localNotices:[]).filter(a=>
      String(a.title||"").toLowerCase().includes(name.toLowerCase()) ||
      (name==="Bagumbayan" && String(a.title||"").toLowerCase().includes("poblacion")));
    $("barangay-result").innerHTML=matches.length||local.length ?
      '<strong>'+esc(t("quickMatch"))+'</strong>'+matches.map(alertCard).join("")+
      local.map(a=>'<p>'+link(a.url,a.title)+'</p>').join("") : esc(t("quickNone"));
    $("coastal-note").innerHTML=esc(t("coastal"))+' '+link("https://www.pagasa.dost.gov.ph/marine/gale-warning",t("gale"))+
      ' · '+link("https://www.coastguard.gov.ph/",t("coastGuard"));
  }
  function renderCopy() {
    document.documentElement.lang=lang==="tl"?"fil":"en";
    document.documentElement.dataset.theme=theme;
    $("theme-toggle").textContent=t(theme==="dark"?"light":"dark");
    $("theme-toggle").setAttribute("aria-label",t(theme==="dark"?"switchLight":"switchDark"));$("sync-status").className="sync-status is-"+syncState;$("sync-state").textContent=t(syncState);
    $("sea-heading").textContent=t("sea");
    const labels={"subtitle":"subtitle","updated-label":"updated","advisory-heading":"active","weather-heading":"weather",
      "hourly-heading":"hourly","hourly-note":"hourlyNote","barangay-heading":"quick","barangay-label":"select",
      "sources-heading":"sources","local-heading":"local","pagasa-desc":"pagasa","mdrrmo-desc":"mdrrmo","pdrrmo-desc":"pdrrmo",
      "report":"report","credit":"credit","independent":"independent","report-heading":"report","report-help":"reportHelp",
      "report-label":"reportLabel","close-report":"cancel"};
    for(const [id,key] of Object.entries(labels)) $(id).textContent=t(key);
    $("refresh").textContent=busy?t("refreshing"):t("refresh");
    $("submit-report").textContent=repo?t("open"):t("copy");
    document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===lang)));
  }
  function render() {
    renderCopy();renderAlerts();renderWeather();renderQuick();
    const local=(Array.isArray(snapshot.localNotices)?snapshot.localNotices:[]).filter(a=>safeLink(a.url)&&a.title);
    $("local-section").hidden=!local.length;
    $("local-list").innerHTML=local.map(alertCard).join("");
    $("repo-link").textContent=repo?t("repository"):t("repoUnset");
    $("repo-link").href=repo||"https://github.com/";
  }
  async function refresh(force=false,manual=false) {
    if(busy) return;
    busy=true;if(manual)$("refresh").textContent=t("refreshing");let snapshotOk=false;
    try {
      const r=await fetch(location.hostname.endsWith(".pages.dev")?"https://raw.githubusercontent.com/kevievxs/abiso-bagac/main/data/snapshot.json":"data/snapshot.json",{cache:"no-store",signal:AbortSignal.timeout(8000)});
      if(r.ok) {const parsed=await r.json();if(parsed.version===1) {snapshot=parsed;snapshotOk=true;}}
    } catch {}
    let weatherOk=validWeather(weather)&&recent(weather?.fetchedAt);let marineOk=recent(marine?.fetchedAt)&&Number.isFinite(marine?.current?.wave_height);if(validWeather(snapshot.weather)&&recent(snapshot.weather.fetchedAt)) {weather=snapshot.weather;weatherOk=true;}
    if(recent(snapshot.marine?.fetchedAt)) {marine=snapshot.marine;marineOk=Number.isFinite(marine?.current?.wave_height);}
    const jobs=[];
    if(force===true || !recent(weather?.fetchedAt)) {weatherOk=false;
      jobs.push((async()=>{
        try {
          const r=await fetch(weatherUrl,{cache:"no-store",signal:AbortSignal.timeout(12000)});
          if(!r.ok) return;
          const data=await r.json();
          const candidate={...data,fetchedAt:new Date().toISOString()};
          if(validWeather(candidate)) {weather=candidate;weatherOk=true;}
        } catch {}
      })());
    }
    if(force===true || !recent(marine?.fetchedAt)) {marineOk=false;
      jobs.push((async()=>{
        try {
          const r=await fetch(marineUrl,{cache:"no-store",signal:AbortSignal.timeout(12000)});
          if(!r.ok) return;
          const data=await r.json();
          if(Number.isFinite(data.current?.wave_height) && Number.isFinite(data.latitude) && Number.isFinite(data.longitude))
            marine={fetchedAt:new Date().toISOString(),current:data.current,latitude:data.latitude,longitude:data.longitude};marineOk=Number.isFinite(data.current?.wave_height)&&Number.isFinite(data.latitude)&&Number.isFinite(data.longitude);
        } catch {}
      })());
    }
    await Promise.all(jobs);const feedOk=snapshot.feed?.state==="ok"&&recent(snapshot.feed.checkedAt,90*60*1000);syncState=snapshotOk&&weatherOk&&marineOk&&feedOk?"live":"stale";busy=false;render();
  }
  $("barangay").innerHTML=barangays.map(n=>'<option value="'+esc(n)+'">'+esc(n==="Bagumbayan"?"Bagumbayan (Poblacion)":n)+'</option>').join("");
  $("barangay").addEventListener("change",renderQuick);
  document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>{
    lang=b.dataset.lang==="tl"?"tl":"en";
    try {localStorage.setItem("abiso-language",lang);} catch {}
    render();
  }));
  $("refresh").addEventListener("click",()=>refresh(true,true));
  $("theme-toggle").addEventListener("click",()=>{
    theme=theme==="dark"?"light":"dark";
    try {localStorage.setItem("abiso-theme",theme);} catch {}
    renderCopy();
  });
  $("report").addEventListener("click",()=>{$("report-result").textContent="";$("report-dialog").showModal();});
  $("close-report").addEventListener("click",()=>$("report-dialog").close());
  $("report-form").addEventListener("submit",async e=>{
    e.preventDefault();
    const details=$("report-text").value.trim(); if(!details) return;
    if(repo) {
      const q=new URLSearchParams({title:"Abiso Bagac correction",body:details});
      window.open(repo+"/issues/new?"+q.toString(),"_blank","noopener,noreferrer");
      $("report-dialog").close();return;
    }
    try {await navigator.clipboard.writeText(details);$("report-result").textContent=t("copied");}
    catch {$("report-result").textContent=t("copyFailed");$("report-text").focus();$("report-text").select();}
  });
  if(validWeather(snapshot.weather)) weather=snapshot.weather;
  if(snapshot.marine) marine=snapshot.marine;
  render();
  updateClock();setInterval(updateClock,1000);refresh(true,false);setInterval(()=>{if(document.visibilityState==="visible")refresh(true,false);},60*1000);if(document.addEventListener)document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refresh(true,false);});if(typeof window.addEventListener==="function")window.addEventListener("online",()=>refresh(true,false));
})();
