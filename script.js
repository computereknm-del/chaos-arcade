/* ===== CHAOS ARCADE – script.js ===== */
const $ = s => document.querySelector(s);
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];

/* ---------- Storage (localStorage, safe) ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
let scores = store.get('ca_scores', {});   // {gameId: {score, name}}
let played = store.get('ca_played', 0);
let daily = store.get('ca_daily', { last: '', streak: 0 });
let muted = store.get('ca_muted', false);

/* ---------- Sound ---------- */
let actx;
function beep(freq = 440, dur = .12, type = 'sine') {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = .08;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(.001, actx.currentTime + dur);
    o.stop(actx.currentTime + dur);
  } catch (e) {}
}
const winSound = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .2), i * 110));
const loseSound = () => [300, 220, 150].forEach((f, i) => setTimeout(() => beep(f, .25, 'sawtooth'), i * 140));
$('#mute').onclick = () => { muted = !muted; store.set('ca_muted', muted); $('#mute').textContent = muted ? '🔇' : '🔊'; beep(600); };
$('#mute').textContent = muted ? '🔇' : '🔊';

/* ---------- Background particles ---------- */
const bg = $('#bg'), bx = bg.getContext('2d'); let parts = [];
function sizeBg() { bg.width = innerWidth; bg.height = innerHeight; }
sizeBg(); addEventListener('resize', sizeBg);
const cols = ['#a855f7', '#38bdf8', '#ff2e93'];
for (let i = 0; i < 70; i++) parts.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: Math.random() * 2 + .5, dx: (Math.random() - .5) * .4, dy: (Math.random() - .5) * .4, c: pick(cols) });
(function loop() {
  bx.clearRect(0, 0, bg.width, bg.height);
  parts.forEach(p => {
    p.x = (p.x + p.dx + bg.width) % bg.width; p.y = (p.y + p.dy + bg.height) % bg.height;
    bx.beginPath(); bx.arc(p.x, p.y, p.r, 0, 7); bx.fillStyle = p.c; bx.shadowBlur = 12; bx.shadowColor = p.c; bx.fill();
  });
  requestAnimationFrame(loop);
})();

/* ---------- Confetti ---------- */
const cf = $('#confetti'), cx = cf.getContext('2d'); let bits = [], cfOn = false;
function confetti() {
  cf.width = innerWidth; cf.height = innerHeight;
  for (let i = 0; i < 150; i++) bits.push({ x: innerWidth / 2, y: innerHeight / 2, vx: (Math.random() - .5) * 16, vy: Math.random() * -14 - 3, s: Math.random() * 8 + 4, c: pick(['#a855f7', '#38bdf8', '#ff2e93', '#facc15', '#4ade80']), a: 1 });
  if (!cfOn) { cfOn = true; draw(); }
}
function draw() {
  cx.clearRect(0, 0, cf.width, cf.height);
  bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .35; b.a -= .008; cx.globalAlpha = Math.max(b.a, 0); cx.fillStyle = b.c; cx.fillRect(b.x, b.y, b.s, b.s * .6); });
  bits = bits.filter(b => b.a > 0 && b.y < cf.height);
  if (bits.length) requestAnimationFrame(draw); else { cfOn = false; cx.clearRect(0, 0, cf.width, cf.height); }
}

/* ---------- Content lists ---------- */
const TRUTHS = ["What's the most embarrassing thing in your search history?", "What's the weirdest thing you've done when nobody was watching?", "Who in this room would survive a zombie apocalypse the longest?", "What's your most irrational fear?", "What's the worst gift you've ever pretended to love?", "What's the silliest lie you told that still haunts you?", "Which app do you waste the most time on?", "What's your most cringe childhood memory?"];
const DARES = ["Talk in a robot voice for the next 3 minutes.", "Do your best impression of a chicken laying an egg.", "Text your best friend only emojis for 10 minutes.", "Dance with no music for 30 seconds.", "Speak like a pirate until your next turn.", "Let someone draw a moustache on you with a finger.", "Sing the alphabet backwards... or try!", "Walk like a penguin to the nearest door and back."];
const ROASTS = ["{n}, you're the human version of a 'Loading…' screen.", "{n}, your Wi-Fi has more connection than your jokes.", "{n}, if laziness were an Olympic sport, you'd send someone to compete for you.", "{n}, you bring everyone together — mostly to talk about how late you are.", "{n}, you're not stupid, you just have bad luck thinking.", "{n}, your phone battery lasts longer than your attention span.", "{n}, you're the reason the 'Skip Intro' button exists.", "{n}, even autocorrect gave up on you.", "{n}, you're like a cloud: when you disappear, it's a beautiful day. (Love you though! 💜)"];
const WYR = [["Fight 1 horse-sized duck", "Fight 100 duck-sized horses"], ["Always speak in rhymes", "Always sing instead of talking"], ["Have no phone for a year", "Have no friends for a month"], ["Be able to fly, but only 1 metre high", "Be invisible, but only when nobody's looking"], ["Eat pizza for every meal", "Never eat pizza again"], ["Sneeze glitter", "Burp bubbles"], ["Lose your Wi-Fi forever", "Lose your favourite song forever"], ["Wear wet socks all day", "Wear a too-tight hat all day"], ["Be famous for something embarrassing", "Be unknown but extremely talented"]];
const JOKES = ["Why don't skeletons fight each other? They don't have the guts.", "I told my computer I needed a break. Now it won't stop sending me Kit-Kat ads.", "Why did the scarecrow win an award? He was outstanding in his field.", "I'm reading a book about anti-gravity. It's impossible to put down.", "Why do programmers prefer dark mode? Because light attracts bugs.", "What do you call fake spaghetti? An impasta.", "I would tell you a UDP joke, but you might not get it.", "Why did the math book look sad? It had too many problems.", "I used to hate facial hair, but then it grew on me.", "How does a penguin build its house? Igloos it together."];

/* ---------- Game framework ---------- */
let cleanup = () => {}, cur = null, isDaily = false;
const stage = $('#stage');
const today = () => new Date().toISOString().slice(0, 10);

function end(score, win, msg) {
  cleanup(); played++; store.set('ca_played', played); refreshStats();
  let note = '';
  if (cur.scored) {
    const old = scores[cur.id];
    const better = !old || (cur.hi ? score > old.score : score < old.score);
    if (better) { scores[cur.id] = { score, name: $('#name').value.trim() || store.get('ca_name', 'Player 1') }; store.set('ca_scores', scores); note = '🏆 NEW HIGH SCORE!'; win = true; }
    else note = 'Best: ' + old.score + cur.unit;
  }
  if (isDaily && daily.last !== today()) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    daily = { last: today(), streak: daily.last === y ? daily.streak + 1 : 1 }; store.set('ca_daily', daily);
    note += ' ✅ Daily challenge complete!'; win = true; refreshStats();
  }
  win ? (winSound(), confetti()) : loseSound();
  stage.innerHTML = `<div class="over"><h2>${win ? '🎉 YOU WIN!' : '💀 GAME OVER'}</h2>
    ${cur.scored ? `<div class="score">${score}${cur.unit}</div>` : ''}<p>${msg || ''}</p><p>${note}</p>
    <div class="opts"><button class="btn" id="again">↻ Play Again</button><button class="btn ghost" id="home2">🏠 Home</button></div></div>`;
  $('#again').onclick = run; $('#home2').onclick = closeGame;
}
function openGame(id, fromDaily) {
  cur = GAMES.find(g => g.id === id); isDaily = !!fromDaily;
  $('#gTitle').textContent = cur.icon + ' ' + cur.name; $('#gIcon').textContent = cur.icon; $('#gHow').textContent = cur.how;
  $('#modal').classList.remove('hidden'); $('#intro').style.display = ''; stage.innerHTML = ''; beep(500);
}
function run() { cleanup(); cleanup = () => {}; $('#intro').style.display = 'none'; stage.innerHTML = ''; beep(660); cur.play(stage); }
function closeGame() { cleanup(); cleanup = () => {}; $('#modal').classList.add('hidden'); renderLB(); renderGrid(); }
$('#gStart').onclick = run; $('#gRestart').onclick = run; $('#gHome').onclick = closeGame;
addEventListener('keydown', e => { if (e.key === 'Escape') closeGame(); });

/* ---------- Games ---------- */
const GAMES = [
  { id: 'dot', icon: '🎯', name: 'Catch The Dot', desc: 'Catch as many dots as you can in 20 seconds.', how: 'Tap or click the glowing dot as fast as you can. You have 20 seconds!', scored: true, hi: true, unit: ' pts',
    play(el) {
      let s = 0, t = 20;
      el.innerHTML = `<div class="hud"><span>Score: <b id="s">0</b></span><span>Time: <b id="t">20</b></span></div><div class="arena" id="ar"><button class="dot" id="d"></button></div>`;
      const ar = $('#ar'), d = $('#d');
      const move = () => { d.style.left = rnd(ar.clientWidth - 52) + 'px'; d.style.top = rnd(ar.clientHeight - 52) + 'px'; };
      move();
      d.onclick = () => { s++; $('#s').textContent = s; beep(500 + s * 15, .08); move(); };
      const iv = setInterval(() => { t--; $('#t').textContent = t; if (t <= 0) end(s, s >= 15, s >= 15 ? 'Lightning fingers! ⚡' : 'Try to beat 15!'); }, 1000);
      cleanup = () => clearInterval(iv);
    } },
  { id: 'react', icon: '⚡', name: 'Reaction Test', desc: 'How fast are your reflexes? Average of 3 rounds.', how: 'Click the box when it turns GREEN. Clicking too early restarts the round. 3 rounds, lowest average wins.', scored: true, hi: false, unit: ' ms',
    play(el) {
      let round = 0, times = [], state = 'idle', start = 0, to;
      el.innerHTML = `<p id="info">Round 1 of 3</p><div class="react idle" id="box">Click to begin</div>`;
      const box = $('#box');
      box.onclick = () => {
        if (state === 'idle') { state = 'wait'; box.className = 'react wait'; box.textContent = 'Wait for green…';
          to = setTimeout(() => { state = 'go'; box.className = 'react go'; box.textContent = 'CLICK!'; start = performance.now(); beep(800); }, 1500 + rnd(2500)); }
        else if (state === 'wait') { clearTimeout(to); state = 'idle'; box.className = 'react idle'; box.textContent = 'Too soon! 😅 Click to retry'; loseSound(); }
        else if (state === 'go') {
          const ms = Math.round(performance.now() - start); times.push(ms); round++; state = 'idle'; box.className = 'react idle';
          if (round >= 3) { const avg = Math.round(times.reduce((a, b) => a + b) / 3); end(avg, avg < 300, `Rounds: ${times.join(', ')} ms`); }
          else { box.textContent = ms + ' ms! Click for next round'; $('#info').textContent = `Round ${round + 1} of 3`; }
        }
      };
      cleanup = () => clearTimeout(to);
    } },
  { id: 'guess', icon: '🔢', name: 'Number Guessing', desc: 'Find the secret number from 1 to 100.', how: 'I picked a number between 1 and 100. Guess it in as few tries as possible!', scored: true, hi: false, unit: ' tries',
    play(el) {
      const n = 1 + rnd(100); let tries = 0;
      el.innerHTML = `<p id="hint">Type your guess (1–100)</p><div class="opts"><input id="g" type="number" min="1" max="100" placeholder="?"><button class="btn" id="go">Guess</button></div><p id="tr">Tries: 0</p>`;
      const go = () => {
        const v = parseInt($('#g').value); if (!v || v < 1 || v > 100) { $('#hint').textContent = 'Enter 1 to 100! 🤨'; return; }
        tries++; $('#tr').textContent = 'Tries: ' + tries; $('#g').value = ''; beep(400 + v * 4, .08);
        if (v === n) end(tries, tries <= 7, `The number was ${n}!`);
        else $('#hint').textContent = (v < n ? '⬆️ Higher!' : '⬇️ Lower!') + (Math.abs(v - n) <= 5 ? ' 🔥 Very close!' : '');
      };
      $('#go').onclick = go; $('#g').onkeydown = e => e.key === 'Enter' && go(); $('#g').focus();
    } },
  { id: 'memory', icon: '🧠', name: 'Memory Challenge', desc: 'Repeat the flashing colour sequence.', how: 'Watch the pads flash, then repeat the sequence in the same order. It gets longer every level!', scored: true, hi: true, unit: ' levels',
    play(el) {
      const colors = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'], notes = [262, 330, 392, 523];
      let seq = [], pos = 0, lock = true, alive = true;
      el.innerHTML = `<p id="lv">Level 1</p><div class="pads">${colors.map((c, i) => `<button class="pad" data-i="${i}" style="background:${c};color:${c}"></button>`).join('')}</div>`;
      const pads = [...el.querySelectorAll('.pad')];
      const flash = i => { pads[i].classList.add('lit'); beep(notes[i], .25); setTimeout(() => pads[i].classList.remove('lit'), 300); };
      const next = () => { seq.push(rnd(4)); pos = 0; lock = true; $('#lv').textContent = 'Level ' + seq.length + ' – Watch!';
        seq.forEach((v, k) => setTimeout(() => alive && flash(v), 700 + k * 600));
        setTimeout(() => { if (alive) { lock = false; $('#lv').textContent = 'Level ' + seq.length + ' – Your turn!'; } }, 700 + seq.length * 600); };
      pads.forEach((p, i) => p.onclick = () => {
        if (lock) return; flash(i);
        if (i !== seq[pos]) { alive = false; end(seq.length - 1, seq.length - 1 >= 6, 'Wrong colour! You reached level ' + seq.length); return; }
        if (++pos === seq.length) { lock = true; setTimeout(next, 800); }
      });
      cleanup = () => alive = false; next();
    } },
  { id: 'rps', icon: '✊', name: 'Rock Paper Scissors', desc: 'Beat the computer. How long can you survive?', how: 'Pick rock, paper or scissors. Draws are fine. Your score is your win streak – one loss and it is over!', scored: true, hi: true, unit: ' wins',
    play(el) {
      const E = { rock: '✊', paper: '✋', scissors: '✌️' }, beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' }; let w = 0;
      el.innerHTML = `<p>Wins: <b id="w">0</b></p><div class="big" id="res">❔ vs ❔</div><p id="msg">Choose your weapon!</p><div class="opts">${Object.keys(E).map(k => `<button class="btn" data-k="${k}">${E[k]}</button>`).join('')}</div>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const me = b.dataset.k, cpu = pick(Object.keys(E)); $('#res').textContent = `${E[me]} vs ${E[cpu]}`; beep(450, .1);
        if (me === cpu) $('#msg').textContent = "Draw! 🤝";
        else if (beats[me] === cpu) { w++; $('#w').textContent = w; $('#msg').textContent = 'You win this round! 🎉'; beep(700); }
        else setTimeout(() => end(w, w >= 5, `${E[cpu]} beats ${E[me]}!`), 600);
      });
    } },
  { id: 'ttt', icon: '❌', name: 'Tic Tac Toe', desc: 'Play a friend or beat the computer.', how: 'Get three in a row. Choose 2 players or play against the computer. Win vs computer in fewer moves for more points!', scored: true, hi: true, unit: ' pts',
    play(el) {
      el.innerHTML = `<p>Choose a mode:</p><div class="opts"><button class="btn" id="m1">🤖 vs Computer</button><button class="btn ghost" id="m2">👫 2 Players</button></div>`;
      $('#m1').onclick = () => board(true); $('#m2').onclick = () => board(false);
      function board(cpu) {
        const b = Array(9).fill(''), L = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; let turn = 'X', moves = 0, over = false;
        el.innerHTML = `<p id="tm">Turn: X</p><div class="ttt">${b.map((_, i) => `<button class="cell" data-i="${i}"></button>`).join('')}</div>`;
        const cells = [...el.querySelectorAll('.cell')];
        const winner = () => { for (const l of L) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]]; return b.includes('') ? null : 'draw'; };
        const set = (i, p) => { b[i] = p; cells[i].textContent = p; cells[i].classList.add(p); beep(p === 'X' ? 520 : 380, .1); };
        const finish = () => { const w = winner(); if (!w) return false; over = true;
          setTimeout(() => {
            if (w === 'draw') { cur.scored = false; end(0, false, "It's a draw! 🤝"); cur.scored = true; }
            else if (cpu) w === 'X' ? end(100 - 10 * (moves - 2), true, 'You beat the computer! 🤖💥') : end(0, false, 'The computer wins! 🤖');
            else { cur.scored = false; end(0, true, `Player ${w} wins! 🎉`); cur.scored = true; }
          }, 600); return true; };
        const find = p => { for (const l of L) { const v = l.map(i => b[i]); if (v.filter(x => x === p).length === 2 && v.includes('')) return l[v.indexOf('')]; } return -1; };
        cells.forEach((c, i) => c.onclick = () => {
          if (over || b[i]) return; set(i, turn); if (turn === 'X') moves++;
          if (finish()) return;
          if (cpu) { over = true; setTimeout(() => { let m = find('O'); if (m < 0) m = find('X'); if (m < 0 && !b[4]) m = 4; if (m < 0) { const e = b.map((v, k) => v ? -1 : k).filter(k => k >= 0); m = pick(e); } set(m, 'O'); over = false; if (finish()) return; }, 400); }
          else { turn = turn === 'X' ? 'O' : 'X'; $('#tm').textContent = 'Turn: ' + turn; }
        });
      }
    } },
  { id: 'truth', icon: '🔥', name: 'Truth or Dare', desc: 'Random funny challenges for you and your friends.', how: 'Pick Truth or Dare and follow what the screen says. No chickening out!', scored: false,
    play(el) { generator(el, [['😇 Truth', () => '🗣️ ' + pick(TRUTHS)], ['😈 Dare', () => '🎬 ' + pick(DARES)]], 'Pick one…'); } },
  { id: 'roast', icon: '🎤', name: 'Roast Generator', desc: 'Friendly roasts that sting just a little.', how: 'Type a name (yours or a friend\'s) and get a harmless, funny roast. All love! 💜', scored: false,
    play(el) {
      el.innerHTML = `<div class="opts"><input id="rn" maxlength="20" placeholder="Enter a name"><button class="btn" id="rb">🔥 Roast!</button></div><div class="text" id="rt">Who's getting roasted?</div>`;
      $('#rb').onclick = () => { $('#rt').textContent = pick(ROASTS).replace('{n}', $('#rn').value.trim() || 'You'); beep(300 + rnd(300), .15, 'square'); };
    } },
  { id: 'wyr', icon: '🤔', name: 'Would You Rather', desc: 'Hilarious and impossible choices.', how: 'Two crazy options appear. Pick one, then argue about it with your friends!', scored: false,
    play(el) {
      let i = rnd(WYR.length);
      const show = () => { const q = WYR[i]; el.innerHTML = `<p>Would you rather…</p><div class="opts"><button class="btn" id="a">${q[0]}</button><b>OR</b><button class="btn ghost" id="b">${q[1]}</button></div><p id="r"></p><button class="btn small" id="nx">Next ➡️</button>`;
        const pickIt = t => { $('#r').textContent = 'You chose: ' + t + ' 😬'; beep(520); };
        $('#a').onclick = () => pickIt(q[0]); $('#b').onclick = () => pickIt(q[1]); $('#nx').onclick = () => { i = (i + 1) % WYR.length; show(); beep(400); }; };
      show();
    } },
  { id: 'joke', icon: '😂', name: 'Random Joke', desc: 'Dad-level jokes. Groans guaranteed.', how: 'Press the button for a random joke. Try not to laugh (or groan).', scored: false,
    play(el) { generator(el, [['😂 Tell me a joke', () => pick(JOKES)]], 'Ready for a bad joke?'); } }
];
function generator(el, btns, first) {
  el.innerHTML = `<div class="text" id="gt">${first}</div><div class="opts">${btns.map((b, i) => `<button class="btn" data-i="${i}">${b[0]}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { $('#gt').textContent = btns[b.dataset.i][1](); beep(300 + rnd(400), .12); });
}

/* ---------- Pages ---------- */
function renderGrid() {
  $('#grid').innerHTML = GAMES.map(g => `<div class="card gcard" data-id="${g.id}"><div class="big">${g.icon}</div><h3>${g.name}</h3><p>${g.desc}</p><small>${scores[g.id] ? 'Best: ' + scores[g.id].score + g.unit : g.scored ? 'No score yet' : 'Just for fun'}</small></div>`).join('');
  document.querySelectorAll('.gcard').forEach(c => c.onclick = () => openGame(c.dataset.id));
}
function renderLB() {
  $('#lb').innerHTML = GAMES.filter(g => g.scored).map(g => { const s = scores[g.id]; return `<tr><td>${g.icon} ${g.name}</td><td>${s ? s.score + g.unit : '—'}</td><td>${s ? s.name : '—'}</td></tr>`; }).join('');
}
function renderDaily() {
  const sc = GAMES.filter(g => g.scored), d = new Date(), idx = (d.getFullYear() * 366 + d.getMonth() * 31 + d.getDate()) % sc.length, g = sc[idx], done = daily.last === today();
  $('#dailyBox').innerHTML = `<div class="big">${g.icon}</div><h3>Today: ${g.name}</h3><p>${g.desc}</p><p>${done ? '✅ Completed today! Come back tomorrow.' : 'Play it once today to keep your streak alive!'}</p><p>🔥 Streak: <b>${daily.streak}</b> day(s)</p><button class="btn" id="dgo">${done ? 'Play Again' : '▶ Start Challenge'}</button>`;
  $('#dgo').onclick = () => openGame(g.id, true);
}
function refreshStats() { $('#st-played').textContent = played; $('#st-streak').textContent = daily.streak; }
function go(id) {
  if (!document.getElementById(id)) id = 'home';
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('on', p.id === id));
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.go === id));
  if (id === 'daily') renderDaily(); if (id === 'leaderboard') renderLB(); scrollTo(0, 0); beep(380, .06);
}
document.querySelectorAll('[data-go]').forEach(e => e.addEventListener('click', ev => { ev.preventDefault(); history.replaceState(null, '', '#' + e.dataset.go); go(e.dataset.go); }));
$('#name').value = store.get('ca_name', ''); $('#name').oninput = () => store.set('ca_name', $('#name').value.trim());
$('#reset').onclick = () => { if (confirm('Delete all saved scores?')) { scores = {}; played = 0; daily = { last: '', streak: 0 }; store.set('ca_scores', scores); store.set('ca_played', 0); store.set('ca_daily', daily); renderLB(); renderGrid(); refreshStats(); } };

/* ---------- Start ---------- */
$('#yr').textContent = new Date().getFullYear();
renderGrid(); renderLB(); refreshStats(); go(location.hash.slice(1) || 'home');
addEventListener('load', () => setTimeout(() => $('#loader').classList.add('done'), 900));
