const EASE = "cubic-bezier(.2,.8,.2,1)";

export const LANDING_CSS =
  ".hj-root{--bg:#ffffff;--ink:#0f141c;--navy:#1b2236;--mute:#8b919b;--soft:#f2f3f5;--line:#e7e8eb;--card:#f3f4f6;--dark:#0e1422;--dark2:#272e3b;--blue:#2f6bff;--sh:0 30px 60px -28px rgba(15,20,40,.45);" +
  "position:relative;width:100%;background:var(--bg);color:var(--ink);font-family:var(--font-sans),'Inter Tight',Inter,ui-sans-serif,system-ui,sans-serif;font-feature-settings:'kern';-webkit-font-smoothing:antialiased;overflow-x:clip;letter-spacing:-.01em}" +
  ".dark .hj-root{--bg:#0b0e14;--ink:#eef0f4;--navy:#dfe5f3;--mute:#8d93a0;--soft:#171c26;--line:#222836;--card:#141922;--dark:#1a2234;--dark2:#2d3648;--sh:0 30px 60px -28px rgba(0,0,0,.8)}" +
  ".hj-root *,.hj-root *::before,.hj-root *::after{box-sizing:border-box}" +
  ".hj-root img{max-width:none;display:block}" +
  ".hj-root button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}" +
  ".hj-root a{color:inherit;text-decoration:none}" +
  ".hj-root :focus-visible{outline:2px solid var(--blue);outline-offset:3px}" +
  ".hj-serif{font-family:var(--font-serif),'Playfair Display',Georgia,serif;font-style:italic;font-weight:600;letter-spacing:-.02em}" +
  // nav
  ".hj-navwrap{position:sticky;top:0;height:0;z-index:60}" +
  ".hj-nav{position:absolute;left:50%;top:0;transform:translateX(-50%);width:100%;max-width:100%;display:flex;align-items:center;justify-content:space-between;padding:34px 42px;color:#fff;border-radius:0;transition:max-width .7s " + EASE + ",top .7s " + EASE + ",padding .7s " + EASE + ",border-radius .7s " + EASE + ",background-color .5s,color .5s,box-shadow .5s;background:rgba(255,255,255,0)}" +
  ".hj-nav[data-compact]{top:14px;max-width:min(1020px,calc(100% - 24px));padding:9px 10px 9px 24px;border-radius:999px;color:var(--ink);background:rgba(255,255,255,.74);box-shadow:0 12px 40px -18px rgba(15,20,40,.35),inset 0 0 0 1px rgba(15,20,40,.06);-webkit-backdrop-filter:blur(16px) saturate(1.4);backdrop-filter:blur(16px) saturate(1.4)}" +
  ".dark .hj-nav[data-compact]{background:rgba(20,25,34,.72);box-shadow:0 12px 40px -18px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.07)}" +
  ".hj-brand{font-size:15px;font-weight:600;letter-spacing:-.02em;display:flex;align-items:center;gap:8px;white-space:nowrap}" +
  ".hj-brand i{width:18px;height:18px;display:block}" +
  ".hj-links{position:relative;display:flex;align-items:center;gap:2px;font-size:14px;font-weight:500}" +
  ".hj-links-ink{position:absolute;inset:0;display:flex;align-items:center;gap:2px;pointer-events:none;background:#fff;color:var(--ink);border-radius:999px;clip-path:inset(0 100% 0 0 round 999px)}" +
  ".hj-nav[data-compact] .hj-links-ink{background:var(--ink);color:var(--bg)}" +
  ".hj-link{position:relative;display:flex;align-items:center;gap:7px;padding:9px 20px;border-radius:999px;white-space:nowrap}" +
  ".hj-badge{font-size:9px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;background:#0f141c;color:#fff;border-radius:999px;padding:3px 7px;line-height:1}" +
  ".hj-links-ink .hj-badge{background:var(--blue)}" +
  ".hj-login{display:flex;align-items:center;gap:10px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;padding:6px 8px 6px 6px;border-radius:999px;transition:background-color .3s}" +
  ".hj-login svg{width:26px;height:26px;transition:transform .5s " + EASE + "}" +
  ".hj-menu{display:none;width:40px;height:40px;border-radius:999px;position:relative}" +
  ".hj-menu i{position:absolute;left:12px;right:12px;height:1.6px;background:currentColor;border-radius:2px;transition:transform .45s " + EASE + ",top .45s " + EASE + "}" +
  ".hj-menu i:first-child{top:15px}.hj-menu i:last-child{top:23px}" +
  ".hj-menu[aria-expanded=true] i:first-child{top:19px;transform:rotate(45deg)}.hj-menu[aria-expanded=true] i:last-child{top:19px;transform:rotate(-45deg)}" +
  ".hj-drop{position:absolute;left:12px;right:12px;top:72px;border-radius:28px;background:rgba(255,255,255,.92);color:#0f141c;-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:var(--sh);padding:10px;display:grid;gap:2px;transform-origin:50% 0;transform:scale(.9) translateY(-10px);opacity:0;pointer-events:none;transition:transform .5s " + EASE + ",opacity .3s}" +
  ".hj-drop[data-open]{transform:none;opacity:1;pointer-events:auto}" +
  ".hj-drop a{padding:14px 16px;border-radius:18px;font-size:17px;font-weight:500;display:flex;align-items:center;gap:8px}" +
  ".hj-drop a[aria-current]{background:#f2f3f5}" +
  // hero
  ".hj-hero{position:relative;overflow:hidden;color:#fff;background:#3d4a73;min-height:560px}" +
  ".hj-hero-bg{position:absolute;inset:-6% 0 0 0;will-change:transform}" +
  ".hj-hero-bg img{width:100%;height:100%;object-fit:cover;object-position:50% 70%;animation:hj-zoom 2.4s " + EASE + " both}" +
  ".hj-hero-tint{position:absolute;inset:0;background:linear-gradient(180deg,rgba(30,60,170,.28) 0%,rgba(40,70,170,.08) 32%,rgba(5,10,30,0) 52%,rgba(8,12,40,.32) 74%,rgba(4,6,20,.62) 100%)}" +
  ".hj-h1{position:relative;margin:0;padding-top:clamp(130px,18.5vh,170px);text-align:center;font-weight:500;font-size:clamp(38px,4.75vw,70px);line-height:1.07;letter-spacing:-.045em;text-shadow:0 2px 30px rgba(20,30,80,.25)}" +
  ".hj-h1 .hj-serif{font-weight:600;letter-spacing:-.03em}" +
  ".hj-h1>span{display:block}" +
  ".hj-rise{display:inline-block;animation:hj-rise 1.1s " + EASE + " both}" +
  ".hj-morph{position:relative;margin-left:.08em;display:inline-block;vertical-align:top;white-space:nowrap;text-align:left;transition:width .75s " + EASE + "}" +
  ".hj-morph>span{display:inline-block}" +
  ".hj-morph>span[data-out]{position:absolute;left:0;top:0}" +
  ".hj-ch{display:inline-block;white-space:pre}" +
  ".hj-morph>span[data-in] .hj-ch{animation:hj-chin .7s " + EASE + " both}" +
  ".hj-morph>span[data-out] .hj-ch{animation:hj-chout .45s cubic-bezier(.5,0,.75,0) both}" +
  ".hj-measure{position:absolute;visibility:hidden;white-space:nowrap;pointer-events:none}" +
  ".hj-hero-foot{position:absolute;left:0;right:0;bottom:clamp(64px,10.5%,100px);display:flex;flex-direction:column;align-items:center;gap:clamp(28px,4.4vh,44px);text-align:center;padding:0 20px}" +
  ".hj-hero-foot p{margin:0;max-width:640px;font-size:clamp(15px,1.2vw,17px);line-height:1.45;color:rgba(255,255,255,.92);letter-spacing:-.005em}" +
  ".hj-root .hj-cta{position:relative;display:inline-flex;align-items:center;justify-content:center;height:66px;width:min(340px,calc(100vw - 48px));border-radius:999px;background:#fff;color:#0f141c;font-size:17px;font-weight:500;overflow:hidden;box-shadow:0 18px 40px -18px rgba(0,0,0,.6);transition:transform .5s " + EASE + ",box-shadow .5s}" +
  ".hj-cta-t{position:relative;display:block;height:1.2em;overflow:hidden;line-height:1.2}" +
  ".hj-cta-t span{display:block;transition:transform .55s " + EASE + "}" +
  ".hj-cta-dot{position:absolute;right:10px;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:999px;background:#0f141c;color:#fff;display:grid;place-items:center;transform:scale(0);transition:transform .55s " + EASE + "}" +
  ".hj-cta-dot svg{width:18px;height:18px}" +
  // sections
  ".hj-pill{display:inline-flex;align-items:center;justify-content:center;height:50px;padding:0 44px;border-radius:999px;background:var(--soft);font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}" +
  ".hj-tours{padding:84px 0 0;text-align:center}" +
  ".hj-h2{margin:22px auto 0;font-weight:500;font-size:clamp(40px,6vw,88px);line-height:1.1;letter-spacing:-.05em;color:var(--ink)}" +
  ".hj-h2 .hj-serif{color:var(--navy);letter-spacing:-.035em}" +
  ".hj-stage{position:relative;margin-top:40px;perspective:1600px;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;outline:none}" +
  ".hj-stage[data-drag]{cursor:grabbing}" +
  ".hj-card{position:absolute;left:50%;top:50%;width:372px;height:488px;margin:-244px 0 0 -186px;border-radius:26px;overflow:hidden;background:#273049;transform-origin:50% 50%;will-change:transform;box-shadow:0 26px 50px -24px rgba(15,20,40,.55);text-align:left;color:#fff;-webkit-tap-highlight-color:transparent}" +
  ".hj-card[data-center]{box-shadow:0 44px 70px -26px rgba(15,20,40,.6)}" +
  ".hj-card[data-hide]{visibility:hidden}" +
  ".hj-card-img,.hj-card-blur{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}" +
  ".hj-card-img{transition:transform 1.2s " + EASE + "}" +
  ".hj-card-blur{filter:blur(16px) saturate(1.15);transform:scale(1.15);-webkit-mask-image:linear-gradient(180deg,transparent 40%,#000 56%);mask-image:linear-gradient(180deg,transparent 40%,#000 56%)}" +
  ".hj-card-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(10,14,30,.22) 60%,rgba(10,14,30,.42) 100%)}" +
  ".hj-card-body{position:absolute;left:0;right:0;bottom:0;padding:0 10px 10px;display:flex;flex-direction:column}" +
  ".hj-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 12px}" +
  ".hj-card-head h3{margin:0;font-size:28px;font-weight:600;letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".hj-price{flex:none;background:#0f141c;color:#fff;border-radius:999px;padding:7px 12px;font-size:12px;font-weight:600}" +
  ".hj-card-body p{margin:12px 12px 0;font-size:14px;line-height:1.4;color:rgba(255,255,255,.8);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}" +
  ".hj-chips{display:flex;gap:7px;margin:18px 12px 18px}" +
  ".hj-chips span{font-size:11.5px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}" +
  ".hj-explore{height:60px;border-radius:16px;background:#fff!important;color:#0f141c!important;font-size:16px!important;font-weight:500;display:flex;align-items:center;justify-content:center;gap:8px;transition:gap .4s " + EASE + "}" +
  ".hj-explore svg{width:0;height:16px;opacity:0;transition:width .4s " + EASE + ",opacity .3s}" +
  ".hj-ctrl{display:flex;align-items:center;justify-content:center;gap:clamp(40px,4.4vw,64px);margin-top:44px}" +
  ".hj-arrow{width:62px;height:62px;border-radius:999px;display:grid;place-items:center;box-shadow:inset 0 0 0 1.6px var(--ink);transition:transform .45s " + EASE + ",background-color .3s,color .3s}" +
  ".hj-arrow[data-soft]{box-shadow:inset 0 0 0 1.6px var(--line);color:#c4c7cd}" +
  ".dark .hj-arrow[data-soft]{color:#566070}" +
  ".hj-arrow svg{width:22px;height:22px}" +
  ".hj-more{position:relative;font-size:16px;font-weight:500;padding:6px 0}" +
  ".hj-more::after{content:'';position:absolute;left:0;right:0;bottom:2px;height:1.5px;background:currentColor;transform:scaleX(0);transform-origin:100% 50%;transition:transform .5s " + EASE + "}" +
  ".hj-live{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}" +
  // about
  ".hj-about{display:grid;grid-template-columns:1fr minmax(0,660px);align-items:start;gap:40px;padding:150px 36px 0 98px}" +
  ".hj-about .hj-pill{height:40px;padding:0 54px;font-size:9px;margin-top:6px;justify-self:start}" +
  ".hj-about p{margin:0;max-width:650px;font-size:clamp(19px,1.6vw,23px);line-height:1.33;font-weight:500;letter-spacing:-.025em;justify-self:end;width:100%}" +
  ".hj-word{transition:opacity .25s linear}" +
  // bento
  ".hj-bento{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:80px 20px 0}" +
  ".hj-tile{position:relative;height:372px;border-radius:30px;overflow:hidden}" +
  ".hj-darkc{background:var(--dark);color:#fff;padding:26px 26px 22px;display:flex;flex-direction:column}" +
  ".dark .hj-darkc{box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}" +
  ".hj-darkc-top{display:flex;justify-content:space-between;align-items:center}" +
  ".hj-darkc-top svg{width:30px;height:30px}" +
  ".hj-switch{display:flex;align-items:center;gap:9px;font-size:10px;color:rgba(255,255,255,.65)}" +
  ".hj-switch-l{position:relative;display:inline-block;height:12px;overflow:hidden}" +
  ".hj-switch-l span{display:block;line-height:12px;transition:transform .5s " + EASE + "}" +
  ".hj-track{position:relative;width:40px;height:22px;border-radius:999px;background:#3a4252;transition:background-color .4s}" +
  ".hj-track[aria-checked=true]{background:var(--blue)}" +
  ".hj-knob{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:999px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .45s " + EASE + ",width .45s " + EASE + "}" +
  ".hj-track[aria-checked=true] .hj-knob{left:21px}" +
  ".hj-track[data-moving] .hj-knob{width:24px}.hj-track[data-moving][aria-checked=true] .hj-knob{left:13px}" +
  ".hj-darkc-copy{position:relative;margin-top:44px;flex:1}" +
  ".hj-darkc-copy p{position:absolute;inset:0;margin:0;font-size:clamp(18px,1.7vw,24px);line-height:1.27;letter-spacing:-.025em;color:rgba(255,255,255,.72);transition:opacity .55s " + EASE + ",filter .55s " + EASE + ",transform .55s " + EASE + "}" +
  ".hj-darkc-copy b{color:#fff;font-weight:600}" +
  ".hj-darkc-copy p[data-off]{opacity:0;filter:blur(8px);transform:translateY(10px);pointer-events:none}" +
  ".hj-tailor{height:66px;border-radius:22px;background:var(--dark2);color:#fff;font-size:18px;font-weight:500;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:background-color .35s}" +
  ".hj-tailor-t{display:block;height:1.25em;line-height:1.25;overflow:hidden}" +
  ".hj-tailor-t span{display:block;transition:transform .55s " + EASE + "}" +
  ".hj-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;transition:transform 1.4s " + EASE + "}" +
  ".hj-photo::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,20,40,.18),rgba(0,0,0,0) 30%);pointer-events:none}" +
  ".hj-root .hj-mfy{position:absolute;z-index:2;left:14px;right:14px;top:14px;height:68px;border-radius:24px;background:rgba(255,255,255,.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);color:#fff;text-align:left;overflow:hidden;transition:height .6s " + EASE + ",border-radius .6s " + EASE + ",background-color .4s}" +
  ".hj-root .hj-mfy[aria-expanded=true]{height:246px;border-radius:26px;background:rgba(20,26,40,.42)}" +
  ".hj-mfy-h{height:68px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:500;gap:10px;transition:transform .6s " + EASE + "}" +
  ".hj-mfy-plus{width:20px;height:20px;position:relative;transition:transform .6s " + EASE + ",opacity .3s;opacity:.85}" +
  ".hj-mfy-plus::before,.hj-mfy-plus::after{content:'';position:absolute;left:50%;top:50%;width:12px;height:1.6px;margin:-.8px 0 0 -6px;background:#fff;border-radius:2px}" +
  ".hj-mfy-plus::after{transform:rotate(90deg)}" +
  ".hj-mfy[aria-expanded=true] .hj-mfy-plus{transform:rotate(135deg)}" +
  ".hj-mfy-b{padding:0 22px;display:grid;gap:9px;font-size:13px;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .5s " + EASE + "}" +
  ".hj-mfy[aria-expanded=true] .hj-mfy-b{opacity:1;transform:none;transition-delay:.18s}" +
  ".hj-mfy-b div{display:flex;justify-content:space-between;gap:12px;border-top:1px solid rgba(255,255,255,.2);padding-top:9px}" +
  ".hj-mfy-b span{color:rgba(255,255,255,.7)}" +
  ".hj-statc{background:var(--card);padding:26px 26px 52px;display:flex;flex-direction:column}" +
  ".hj-big{font-size:46px;font-weight:500;letter-spacing:-.05em;line-height:1}" +
  ".hj-statc h4{margin:8px 0 0;font-size:12px;font-weight:500}" +
  ".hj-statc>p{margin:24px 0 0;font-size:13px;line-height:1.45;color:var(--mute);max-width:66%}" +
  ".hj-bars{margin-top:auto;display:grid;gap:22px}" +
  ".hj-bar{display:grid;grid-template-columns:140px 1fr 30px;align-items:center;font-size:12px}" +
  ".hj-bar>span:last-child{text-align:right;color:var(--mute)}" +
  ".hj-dots{display:flex;gap:6px}" +
  ".hj-dots i{width:10px;height:10px;border-radius:999px;background:var(--blue);transform:scale(0);transition:transform .5s cubic-bezier(.3,1.6,.5,1)}" +
  ".hj-dots[data-on] i{transform:scale(1)}" +
  // stats + footer
  ".hj-stats{display:flex;justify-content:center;flex-wrap:wrap;gap:30px 128px;padding:96px 20px 100px;text-align:center}" +
  ".hj-stat strong{display:block;font-size:clamp(40px,3.9vw,57px);font-weight:500;letter-spacing:-.055em;line-height:1}" +
  ".hj-stat>span{display:block;margin-top:14px;font-size:13px;color:var(--mute)}" +
  ".hj-roll{display:inline-flex;align-items:flex-start;white-space:pre}" +
  ".hj-col{display:inline-block;height:1em;overflow:hidden;line-height:1}" +
  ".hj-strip{display:block;transition:transform 1.8s cubic-bezier(.16,1,.3,1)}" +
  ".hj-strip>span{display:block;height:1em;line-height:1}" +
  ".hj-foot{background:var(--dark);color:#fff;padding:56px 42px 40px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:28px}" +
  ".hj-foot h5{margin:0;font-size:clamp(28px,3.2vw,46px);font-weight:500;letter-spacing:-.045em;line-height:1.08}" +
  ".hj-foot h5 .hj-serif{color:#b9c8ff}" +
  ".hj-foot a{display:inline-flex;align-items:center;gap:10px;height:54px;padding:0 24px;border-radius:999px;background:#fff;color:#0f141c;font-size:15px;font-weight:500;margin-top:22px;transition:transform .45s " + EASE + "}" +
  ".hj-foot small{display:block;font-size:12px;color:rgba(255,255,255,.55);text-align:right;line-height:1.6}" +
  // sheet
  ".hj-veil{position:fixed;inset:0;z-index:90;background:rgba(8,12,24,.5);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .55s}" +
  ".hj-veil[data-st=open]{opacity:1}" +
  ".hj-sheet{position:fixed;z-index:91;overflow:hidden;background:var(--bg);color:var(--ink);box-shadow:0 50px 100px -30px rgba(0,0,0,.6);transition:left .7s " + EASE + ",top .7s " + EASE + ",width .7s " + EASE + ",height .7s " + EASE + ",border-radius .7s " + EASE + "}" +
  ".hj-sheet-media{position:absolute;left:0;top:0;bottom:0;width:100%;overflow:hidden;transition:width .7s " + EASE + ",height .7s " + EASE + "}" +
  ".hj-sheet[data-st=open] .hj-sheet-media{width:46%}" +
  ".hj-sheet-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}" +
  ".hj-sheet-cap{position:absolute;left:22px;right:22px;bottom:22px;color:#fff;display:flex;justify-content:space-between;align-items:center;transition:opacity .45s}" +
  ".hj-sheet-cap h3{margin:0;font-size:23px;font-weight:600;letter-spacing:-.03em}" +
  ".hj-sheet[data-st=from] .hj-sheet-cap,.hj-sheet[data-st=closing] .hj-sheet-cap{opacity:0}" +
  ".hj-sheet-media::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 55%,rgba(5,10,25,.55))}" +
  ".hj-sheet-body{position:absolute;top:0;right:0;bottom:0;width:54%;padding:44px 44px 34px;overflow:auto;display:flex;flex-direction:column;opacity:0;transform:translateX(30px);transition:opacity .3s,transform .6s " + EASE + "}" +
  ".hj-sheet[data-st=open] .hj-sheet-body{opacity:1;transform:none;transition:opacity .5s .25s,transform .7s " + EASE + " .2s}" +
  ".hj-sheet-body .hj-pill{height:34px;padding:0 18px;align-self:flex-start}" +
  ".hj-sheet-body h2{margin:18px 0 0;font-size:clamp(32px,3.4vw,46px);font-weight:500;letter-spacing:-.05em;line-height:1.02}" +
  ".hj-sheet-body h2 .hj-serif{color:var(--navy)}" +
  ".hj-sheet-body>p{margin:14px 0 0;color:var(--mute);font-size:15px;line-height:1.5}" +
  ".hj-meta{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:22px}" +
  ".hj-meta div{background:var(--soft);border-radius:16px;padding:12px 12px 11px}" +
  ".hj-meta span{display:block;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}" +
  ".hj-meta b{display:block;margin-top:6px;font-size:15px;font-weight:600;letter-spacing:-.02em}" +
  ".hj-plan{list-style:none;margin:22px 0 0;padding:0;display:grid;gap:0}" +
  ".hj-plan li{display:grid;grid-template-columns:64px 1fr;padding:11px 0;border-top:1px solid var(--line);font-size:14px}" +
  ".hj-plan li span{color:var(--mute)}" +
  ".hj-sheet-act{display:flex;gap:10px;margin-top:auto;padding-top:22px}" +
  ".hj-book{flex:1;height:56px;border-radius:16px;background:var(--ink);color:var(--bg)!important;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:500}" +
  ".hj-x{position:absolute;top:16px;right:16px;z-index:3;width:44px;height:44px;border-radius:999px;background:rgba(255,255,255,.85);color:#0f141c!important;display:grid;place-items:center;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:transform .45s " + EASE + ",opacity .3s}" +
  ".hj-sheet[data-st=from] .hj-x,.hj-sheet[data-st=closing] .hj-x{opacity:0}" +
  ".hj-x svg{width:18px;height:18px}" +
  // reveals
  ".hj-root [data-rv]{opacity:0;transform:translateY(34px);filter:blur(6px);transition:opacity .9s " + EASE + ",transform 1.1s " + EASE + ",filter .9s " + EASE + ";transition-delay:var(--rd,0ms)}" +
  ".hj-root [data-rv][data-in]{opacity:1;transform:none;filter:none}" +
  "@keyframes hj-zoom{from{transform:scale(1.14)}to{transform:none}}" +
  "@keyframes hj-rise{from{opacity:0;transform:translateY(.55em);filter:blur(10px)}to{opacity:1;transform:none;filter:none}}" +
  "@keyframes hj-chin{from{opacity:0;transform:translateY(.45em) rotate(6deg);filter:blur(8px)}to{opacity:1;transform:none;filter:none}}" +
  "@keyframes hj-chout{from{opacity:1;transform:none;filter:none}to{opacity:0;transform:translateY(-.4em) rotate(-5deg);filter:blur(8px)}}" +
  "@media (hover:hover) and (pointer:fine){" +
  ".hj-login:hover svg{transform:rotate(-45deg)}" +
  ".hj-root .hj-cta:hover{transform:translateY(-2px);box-shadow:0 26px 50px -20px rgba(0,0,0,.7)}" +
  ".hj-cta:hover .hj-cta-t span{transform:translateY(-100%)}" +
  ".hj-cta:hover .hj-cta-dot{transform:scale(1)}" +
  ".hj-card[data-center]:hover .hj-card-img{transform:scale(1.06)}" +
  ".hj-explore:hover{gap:12px}.hj-explore:hover svg{width:16px;opacity:1}" +
  ".hj-arrow:hover{transform:scale(1.08);background:var(--ink);color:var(--bg);box-shadow:none}" +
  ".hj-more:hover::after{transform:scaleX(1);transform-origin:0 50%}" +
  ".hj-tailor:hover{background:var(--blue)}" +
  ".hj-photo:hover img{transform:scale(1.05)}" +
  ".hj-foot a:hover{transform:translateY(-2px)}" +
  ".hj-x:hover{transform:rotate(90deg)}" +
  "}" +
  "@media (max-width:860px){" +
  ".hj-nav{padding:22px 18px}" +
  ".hj-nav[data-compact]{padding:6px 6px 6px 18px}" +
  ".hj-links,.hj-login{display:none}" +
  ".hj-menu{display:block}" +
  ".hj-tours{padding-top:80px}" +
  ".hj-ctrl{margin-top:40px}" +
  ".hj-about{grid-template-columns:1fr;padding:110px 20px 0;gap:22px}" +
  ".hj-about p{justify-self:start}" +
  ".hj-bento{grid-template-columns:1fr;padding:56px 14px 0;gap:14px}" +
  ".hj-tile{height:360px}" +
  ".hj-bar{grid-template-columns:86px 1fr 28px}.hj-dots{gap:5px}.hj-dots i{width:9px;height:9px}" +
  ".hj-hero-bg img{object-position:36% 70%}" +
  ".hj-stats{display:grid;grid-template-columns:1fr 1fr;gap:44px 10px;padding:70px 14px}" +
  ".hj-foot{padding:44px 20px 32px}.hj-foot small{text-align:left}" +
  ".hj-sheet[data-st=open] .hj-sheet-media{width:100%;height:34%}" +
  ".hj-sheet-body{top:34%;width:100%;padding:24px 20px 20px;transform:translateY(30px)}" +
  ".hj-meta{grid-template-columns:1fr 1fr}" +
  "}" +
  "@media (prefers-reduced-motion:reduce){" +
  ".hj-root *,.hj-root *::before,.hj-root *::after{animation-duration:1ms!important;animation-delay:0ms!important;transition-duration:1ms!important;transition-delay:0ms!important}" +
  ".hj-root [data-rv]{transform:none;filter:none}" +
  "}";