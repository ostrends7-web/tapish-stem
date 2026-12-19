<!doctype html><html lang="kk"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c102c"><title>Тәпіш · Ай зертханасы | Tapish Gravity Lab</title>
<meta name="description" content="Drop two capsules on Earth and the Moon. Explore gravity in three playable challenges with Tapish, in Kazakh and English.">
<link rel="icon" href="data:,">
<style>REPLACE_CSS</style></head>
<body>
<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden" xmlns="http://www.w3.org/2000/svg">
<symbol id="stars" viewBox="0 0 24 24"><path d="M12 1.7 15.2 8l7.1 1-5.15 5 1.2 7L12 17.7 5.6 21l1.2-7-5.1-5 7.1-1Z" fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="2"/></symbol>
<symbol id="speaker" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/></symbol>
<symbol id="off" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor"/><path d="m16 9 6 6m-6 0 6-6"/></symbol>
<symbol id="grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></symbol>
<symbol id="watch" viewBox="0 0 24 24"><circle cx="12" cy="14" r="8.5"/><path d="M9 2h6m-3 0v3m7 2 1.5-1.5M12 14l3-4"/></symbol>
<symbol id="bars" viewBox="0 0 24 24"><path d="M4 4v16h17"/><path d="M9 15v-5m5 5V4m5 11V8" stroke-width="3"/></symbol>
<symbol id="down" viewBox="0 0 24 24"><path d="M12 3v13m-6-6 6 6 6-6M4 20h16" stroke-width="2.7"/></symbol>
<symbol id="reload" viewBox="0 0 24 24"><path d="M3 10a9 9 0 1 1 1.4 7M3 4v6h6"/></symbol>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></symbol>
<symbol id="pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></symbol>
<symbol id="play" viewBox="0 0 24 24"><path d="M6 4 20 12 6 20Z" fill="currentColor"/></symbol>
<symbol id="info" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.4 2.7c-1 .5-1.4.8-1.4 2M12 17h.01"/></symbol>
<symbol id="close" viewBox="0 0 24 24"><path d="m6 6 12 12M6 18 18 6"/></symbol>
<symbol id="ruler" viewBox="0 0 24 24"><path d="m2 16 14-14 6 6-14 14zm4-4 3 3m0-6 2 2m1-5 3 3"/></symbol>
<symbol id="back" viewBox="0 0 24 24"><path d="M21 12H4m7-7-7 7 7 7"/></symbol>
</svg>
<canvas id="sky" aria-hidden="true"></canvas>
<div id="game">
<header>
<div class="brand"><svg viewBox="0 0 58 52" class="logo" aria-hidden="true"><defs><linearGradient id="shell" x2=".3" y2="1"><stop stop-color="#ffe963"/><stop offset="1" stop-color="#ff8029"/></linearGradient></defs>
<g transform="rotate(-9 27 25)" stroke="none"><rect x="25" y="5" rx="2" width="5" height="12" fill="#ffbf2e"/><circle cx="27.5" cy="5" r="4.5" fill="#ff6853"/><rect x="1" y="22" width="54" height="16" rx="6" fill="#50eddf"/><rect x="5" y="12" width="46" height="36" rx="14" fill="url(#shell)"/><rect x="9" y="17" width="38" height="26" rx="10" fill="#101833"/><path d="M19 27v5m18-5v5" stroke="#51ffe5" stroke-width="4" stroke-linecap="round"/><path d="M25 33q3 4 6 0" stroke="#51ffe5" stroke-width="2"/></g></svg><b id="brandName">ТӘПІШ</b><i></i><span id="labName">Ай зертханасы</span></div>
<div class="nav"><button id="series"><svg><use href="#grid"/></svg><span></span></button><button class="icon" id="infoBtn"><svg><use href="#info"/></svg></button><button class="icon" id="mute"></button><div class="lang"><button id="kk" lang="kk">ҚАЗ</button><button id="en" lang="en">EN</button></div></div>
</header>
<main id="arena">
<section id="brief">
<button id="tapish" aria-label="Тәпіш"><span id="bot"></span></button>
<div class="script" aria-live="polite"><div id="status"></div><h1 id="question"></h1><p id="hint"></p></div>
<div id="missions"></div>
</section>
<div id="worlds"></div>
<canvas id="scene" aria-hidden="true"></canvas>
</main>
<section id="panel">
<div id="sliderArea">
<label for="range"><svg><use href="#ruler"/></svg><span id="parameter"></span><output for="range" id="value"></output></label>
<div class="rail"><button id="minus">−</button><input type="range" id="range" min="5" max="60" step="1" value="30"><button id="plus">+</button></div></div>
<div id="task">
<div id="choose"><div class="sub" id="forecast"></div><div id="options" role="group"></div></div>
<div id="missionHint"></div></div>
<div class="buttons"><button id="retry"><svg><use href="#reload"/></svg></button><button id="launch"></button></div>
</section>
<footer><span id="conditions"></span><button id="logBtn"><svg><use href="#bars"/></svg><span></span><em>0</em></button></footer>
</div>
<div id="party" aria-hidden="true"></div>
<dialog id="pop"><div class="dialogTop"><h2 id="popTitle"></h2><button id="dismiss" class="icon"><svg><use href="#close"/></svg></button></div><div id="content"></div></dialog>
<noscript>Тәжірибені бастау үшін JavaScript қосыңыз. Please enable JavaScript.</noscript>
<script>REPLACE_JS</script></body></html>
