<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff"><title>全凭自愿 · Everyone Is Free to Choose</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect x='12' y='5' width='40' height='54' rx='7' transform='rotate(12 32 32)' fill='%23ffe863' stroke='%23262626' stroke-width='3'/%3E%3Cpath d='M32 17L36 26 46 28 39 35 39 45 30 40 21 43 24 33 18 25 28 25Z' fill='white' stroke='%23262626' stroke-width='2'/%3E%3C/svg%3E">
<style>/*STYLES*/</style></head>
<body><div id="wrap"><main id="stage" class="intro">
  <header>
   <button id="config" class="plain" title="组桌设置"></button>
   <div id="tools">
    <button id="history" aria-label="牌局记录" title="牌局记录"></button>
    <button id="speed" title="切换 AI 出牌速度"></button>
    <button id="sound" title="开关音效" aria-label="开关音效"></button>
    <button id="manual" title="玩法" aria-label="玩法"></button>
    <button id="menu" title="菜单" aria-label="菜单"></button>
   </div>
  </header>
  <section id="lobby"><h1>我们来玩个游戏吧。</h1></section>
  <div id="introLine" aria-live="polite"></div>
  <section id="arena" aria-label="牌桌">
   <div id="wood"></div>
   <div id="crowd"></div>
   <div id="props"></div>
   <div id="notes"></div>
   <div id="center"></div>
   <button id="chair" aria-label="自己玩，坐下开局"></button>
   <div id="picker"></div>
  </section>
  <div id="caption" role="status" aria-live="polite"></div>
  <div id="me"></div>
  <section id="rack" aria-label="你的手牌"></section>
  <div id="abilities"></div>
  <div id="dealTitle"><div>全凭自愿</div><i>Everyone Is Free to Choose</i></div>
  <div id="fx"></div>
  <div id="tip" role="status"></div>
  <button id="skip">跳过开场 ›</button>
  <div id="onlineNav"></div>
  <button id="classEntry" aria-label="课堂模式"></button>
  <div id="connection" role="status" hidden></div>
  <div id="classPause" hidden>老师暂停了牌局，一起聊聊这一手。</div>
</main></div>
<section id="projector" hidden aria-label="课堂大屏"></section>
<dialog id="sheet" closedby="any" aria-labelledby="sheetTitle"><div class="paper">
  <div class="head"><h2 id="sheetTitle"></h2><button id="close" aria-label="关闭">×</button></div>
  <article id="content"></article><footer id="foot"></footer>
  <p id="roomMessage" role="status" hidden></p>
</div></dialog>
<script>/*SCRIPTS*/</script></body></html>
