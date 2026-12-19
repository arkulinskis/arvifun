/* The main user journey, run inside the real app (Anvil App Server) by tools/ui_test.py through tools/live/drive.mjs.
   Resolves to {ok, log}. Keep log lines ASCII (the Windows console). ADD THE APP'S OWN JOURNEYS HERE as you build
   features: every page reached, every main button pressed, the result checked on screen. */
(async function () {
  const log = [], t0 = Date.now();
  const say = (m) => log.push(((Date.now() - t0) / 1000).toFixed(1) + 's ' + m);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function until(fn, what, ms) {
    const end = Date.now() + (ms || 20000);
    while (Date.now() < end) { try { const v = fn(); if (v) return v; } catch (e) {} await sleep(150); }
    throw new Error('timed out waiting for: ' + what);
  }
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const byText = (sel, text) => $$(sel).find((e) => e.textContent.trim().replace(/\s+/g, ' ') === text);
  async function click(sel, text) {
    const el = await until(() => (text ? byText(sel, text) : $(sel)), sel + (text ? ' "' + text + '"' : ''));
    el.scrollIntoView({ block: 'center' });
    el.click();
    return el;
  }
  function type(input, value) {
    input.focus();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  async function page(hash, ready, what) {
    if (location.hash !== hash) window.UI_READY = false;  // the old page stays until the router runs
    location.hash = hash;
    await until(() => window.UI_READY && location.hash === hash && ready(), what || hash, 30000);
    await sleep(300);
  }
  const ok = (cond, msg) => { if (!cond) throw new Error('FAILED: ' + msg); say('ok   ' + msg); };

  try {
    // ---- landing (visitors)
    await page('#landing', () => $('.lp-hero'), 'landing');
    ok($('.af-claw') && $$('.af-claw-pad button').length === 4 && $('[data-claw="drop"]'), 'landing: the claw machine with its pad and Drop button');
    ok($('.af-claw-ticket').hidden, 'landing: no prize ticket before a win');
    await until(() => $('.af-claw.af-claw-ready, .af-claw.af-claw-off'), 'claw machine started', 30000);
    if ($('.af-claw.af-claw-ready')) {
      ok($('.af-claw-canvas').width > 0, 'landing: the 3D machine draws');
      for (let i = 0; i < 4 && $('.af-claw-ticket').hidden; i++) {  // a grab slips about 1 in 5 times, on purpose
        $('[data-claw="lucky"]').click();
        await until(() => !$('.af-claw-ticket').hidden || /Missed|slipped/.test($('.af-claw-msg').textContent), 'a lucky grab ends', 30000);
        await sleep(400);
      }
      ok(!$('.af-claw-ticket').hidden, 'landing: Lucky grab wins a prize');
      ok(/^\/[a-z]+$/.test($('[data-claw="go"]').getAttribute('href')) && /^Play /.test($('[data-claw="go"]').textContent), 'landing: the prize links through the hub redirect (/key)');
      ok(/Prizes: 1 \/ 28/.test($('.af-claw-count').textContent), 'landing: prize counter counts the win');
      $('[data-claw="again"]').click();
      await until(() => $('.af-claw-ticket').hidden, 'ticket closed');
      ok(true, 'landing: Put it back closes the ticket');
    } else ok(/shelf below/.test($('.af-claw-msg').textContent), 'landing: without WebGL the machine points to the shelf');
    ok($$('.af-own a').length === 12, 'landing: the twelve own domains are listed');
    ok($$('.af-game').length === 28 && /28 apps/.test($('.anvil-role-af-count').textContent), 'landing: twenty-eight app cards');
    ok(!$('.af-shelf-row').offsetParent, 'landing: game shelves hidden until Games is picked');
    await click('.af-shelves button', 'Creativity');
    await until(() => $$('.af-game').length === 8, 'creativity');
    ok(/8 apps/.test($('.anvil-role-af-count').textContent) && $('.af-game[href="/yabanana"]'), 'landing: Creativity shows its eight apps');
    await click('.af-shelves button', 'Social');
    await until(() => $$('.af-game').length === 4, 'social');
    ok($('.af-game[href="/planfriday"]'), 'landing: Social shows its four apps');
    await click('.af-shelves button', 'Games');
    await until(() => $$('.af-game').length === 16 && $('.af-shelf-row').offsetParent, 'games + shelves');
    ok(/16 games/.test($('.anvil-role-af-count').textContent), 'landing: Games shows sixteen games and the shelves');
    await click('.af-shelves button', 'Move');
    await until(() => $$('.af-game').length === 3, 'filtered to three');
    ok(/3 games/.test($('.anvil-role-af-count').textContent) && $('.af-game[href="/snackpuncher"]'), 'landing: shelf filter shows the three Move games');
    await click('.af-shelves button', 'Everything');
    await until(() => $$('.af-game').length === 28, 'all again');
    ok(true, 'landing: Everything brings back the full list');
    const res = await fetch('/fire', { redirect: 'manual' });
    ok(res.type === 'opaqueredirect' || res.status === 302, 'redirect: /fire answers with a redirect');
    ok($('.ui-header .ui-btn.primary'), 'landing: Browse button in the header');

    // ---- members-only page sends visitors to sign in, then back
    await page('#profile', () => true);
    await until(() => window.UI_READY && $$('.au-card input').length >= 2, 'redirected to sign in');
    ok(true, 'a members-only page asks visitors to sign in');

    // ---- sign up
    await click('.au-card .ui-seg button', 'Create account');
    await until(() => $$('.au-card input[type=password]').length && $$('.au-card input').filter((i) => i.offsetParent).length >= 3, 'sign-up form');
    const inputs = $$('.au-card input[type=text], .au-card input[type=email], .au-card input[type=password]').filter((i) => i.offsetParent);
    type(inputs[0], 'Flow Tester'); type(inputs[1], 'flow' + Date.now() + '@example.com'); type(inputs[2], 'Hb-' + Math.random().toString(36).slice(2) + '-Kq7');
    const tick = $('.au-card input[type=checkbox]');
    if (tick && !tick.checked) tick.click();
    await click('.anvil-role-btn-block button', 'Create account');
    await until(() => location.hash === '#profile' && window.UI_READY && $('.pf-grid'), 'back on the page they wanted', 40000);
    ok(true, 'sign-up: signed in and sent on to the page they asked for');
    ok($('.anvil-role-avatar button') && /FT/.test($('.anvil-role-avatar button').textContent), 'header: account button with initials');

    // ---- home: the game cards for signed-in people
    await page('#home', () => $$('.af-game').length === 28, 'home');
    ok($('.af-game[href="/taichiplease"]') && $('.af-game[href="/adorablescience"]'), 'home: all twenty-eight apps as links through the redirect');

    // ---- profile: change the name
    await page('#profile', () => $('.pf-grid'), 'profile');
    type($('.pf-grid input'), 'Flow Tester Two');
    await click('.pf-grid .anvil-role-btn-primary button', 'Save');
    await until(() => /Flow Tester Two/.test($('.pf-head').textContent), 'name saved');
    ok(true, 'profile: name saved');

    // ---- light / dark switch in the account menu
    await click('.anvil-role-avatar button');
    await click('.ui-menu .ui-seg button', 'Dark');
    ok(document.documentElement.classList.contains('ui-dark'), 'menu: Dark switches the theme');
    await click('.ui-menu .ui-seg button', 'Auto');

    // ---- sign out
    await click('.ui-menu button', 'Sign out');
    await until(() => location.hash === '#landing' && window.UI_READY && $('.ui-header .ui-btn.primary'), 'signed out');
    ok(true, 'sign out: back to the landing page as a visitor');

    say('PASSED');
    return { ok: true, log: log };
  } catch (e) {
    say(String(e && e.message || e));
    return { ok: false, log: log };
  }
})();
