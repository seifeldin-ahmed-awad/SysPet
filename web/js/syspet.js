(function () {
      const MOODS = {
        calm: {
          className: 'mood-calm',
          badgeText: 'MOOD: CALM',
          badgeBg: 'bg-success text-on-success',
          dotBg: 'bg-success',
          title: 'Calm Tide',
          desc: 'Normla glides through cool cerulean waters while simulated load stays light.',
          kaomoji: '( ˘ ▽ ˘ )ノ°',
          ascii: '   .  o  .\n  ( ˘ ▽ ˘ )ノ°\n  /~~~~~~~\\',
          caption: '"The simulated tide feels crisp!"',
          image: 'imges/Happy.jpeg',
          imageAlt: 'Happy Normla in a calm reef mood',
          cpu: 24, mem: 42, temp: 44
        },
        busy: {
          className: 'mood-busy',
          badgeText: 'MOOD: BUSY',
          badgeBg: 'bg-warning text-on-warning',
          dotBg: 'bg-warning',
          title: 'Busy Current',
          desc: 'Strong currents and rising simulated CPU and memory keep Normla paddling.',
          kaomoji: '(ง •̀_•́)ง',
          ascii: '   ~  ~  ~\n  (ง •̀_•́)ง\n  /≈≈≈≈≈≈≈\\',
          caption: '"The busy current has me paddling faster!"',
          image: 'imges/Worried.jpeg',
          imageAlt: 'Worried Normla in a busy reef mood',
          cpu: 68, mem: 71, temp: 63
        },
        overheated: {
          className: 'mood-overheated',
          badgeText: 'OVERHEATED',
          badgeBg: 'bg-light-error text-light-on-error',
          dotBg: 'bg-light-error',
          title: 'Overheated Reef',
          desc: 'A simulated thermal spike warms the reef—time to cool things down.',
          kaomoji: '(；☉_☉)💦',
          ascii: '   !  !  !\n  (；☉_☉)💦\n  /^^^^^^^^\\',
          caption: '"This reef is hot! Use the Cool Down action."',
          image: 'imges/Feverish.jpeg',
          imageAlt: 'Feverish Normla in an overheated reef mood',
          cpu: 94, mem: 89, temp: 86
        },
        sleepy: {
          className: 'mood-sleepy',
          badgeText: 'MOOD: SLEEPY',
          badgeBg: 'bg-light-primary text-light-on-primary',
          dotBg: 'bg-light-primary',
          title: 'Deep Sleep',
          desc: 'The simulated workload is idle and Normla drifts in quiet twilight waters.',
          kaomoji: '(－ω－) zzZ',
          ascii: '   z  Z  z\n  (－ω－) zzZ\n  /________\\',
          caption: '"So peaceful... wake me for a new pulse."',
          image: 'imges/Sleeping.jpeg',
          imageAlt: 'Sleeping Normla in a deep sleep mood',
          cpu: 6, mem: 28, temp: 36
        }
      };

      let currentMood = 'calm';
      let autoPulse = true;
      let logCount = 3;
      let pulseTimer = null;
      let reactionTimer = null;
      const cpuHistory = [24, 26, 23, 31, 29, 34, 28, 24];

      const root = document.getElementById('app-root');
      const headerBadge = document.getElementById('header-mood-badge');
      const headerMoodText = document.getElementById('header-mood-text');
      const heartbeatDot = document.getElementById('heartbeat-dot');
      const habitatTitle = document.getElementById('habitat-mood-title');
      const habitatDesc = document.getElementById('habitat-mood-desc');
      const asciiArtBox = document.getElementById('ascii-art-box');
      const asciiKaomoji = document.getElementById('ascii-kaomoji');
      const asciiCaption = document.getElementById('ascii-caption');

      const cpuSlider = document.getElementById('cpu-slider');
      const memSlider = document.getElementById('mem-slider');
      const tempSlider = document.getElementById('temp-slider');
      const cpuSliderVal = document.getElementById('cpu-slider-val');
      const memSliderVal = document.getElementById('mem-slider-val');
      const tempSliderVal = document.getElementById('temp-slider-val');

      const dockCpu = document.getElementById('dock-cpu');
      const dockMem = document.getElementById('dock-mem');
      const dockTemp = document.getElementById('dock-temp');

      const logList = document.getElementById('mood-log-list');
      const logCountEl = document.getElementById('log-count');
      const reactionBubble = document.getElementById('reaction-bubble');
      const normlaImg = document.getElementById('normla-img');
      const cpuHistoryBars = document.getElementById('cpu-history-bars');

      function appendLog(message, tag) {
        logCount += 1;
        logCountEl.textContent = String(logCount);
        const now = new Date();
        const ts = now.toTimeString().slice(0, 8);
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between gap-gutter-md py-gutter-xs border-b border-light-outline-variant';
        li.innerHTML =
          '<span data-design-text-token="label-sm">[' + ts + '] ' + message + '</span>' +
          '<span class="text-light-primary uppercase" data-design-text-token="label-sm">' + tag + '</span>';
        logList.prepend(li);
        while (logList.children.length > 4) {
          logList.removeChild(logList.lastElementChild);
        }
      }

      function applyMood(moodKey, updateSliders) {
        const m = MOODS[moodKey];
        if (!m) return;
        currentMood = moodKey;

        root.classList.remove('mood-calm', 'mood-busy', 'mood-overheated', 'mood-sleepy');
        root.classList.add(m.className);

        headerBadge.className =
          'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-deep-ink rounded-full retro-shadow-sm ' + m.badgeBg;
        headerMoodText.textContent = m.badgeText;

        heartbeatDot.className = 'inline-block w-3 h-3 border border-deep-ink rounded-full ' + m.dotBg;

        habitatTitle.textContent = m.title;
        habitatDesc.textContent = m.desc;
        asciiArtBox.textContent = m.ascii;
        asciiKaomoji.textContent = m.kaomoji;
        asciiCaption.textContent = m.caption;
        normlaImg.src = m.image;
        normlaImg.alt = m.imageAlt;

        document.querySelectorAll('.mood-preset-card').forEach(function (card) {
          if (card.getAttribute('data-mood-preset') === moodKey) {
            card.classList.remove('bg-light-surface-container-lowest');
            card.classList.add('bg-hero-aqua');
          } else {
            card.classList.remove('bg-hero-aqua');
            card.classList.add('bg-light-surface-container-lowest');
          }
        });

        if (updateSliders) {
          cpuSlider.value = m.cpu;
          memSlider.value = m.mem;
          tempSlider.value = m.temp;
          syncReadouts();
        }
      }

      function syncReadouts() {
        const cpu = Number(cpuSlider.value);
        const mem = Number(memSlider.value);
        const temp = Number(tempSlider.value);
        cpuSliderVal.textContent = cpu + '%';
        memSliderVal.textContent = mem + '%';
        tempSliderVal.textContent = temp + '°C';

        dockCpu.textContent = cpu + '%';
        dockMem.textContent = ((mem / 100) * 16).toFixed(1) + ' GB';
        dockTemp.textContent = temp + '°C';
        cpuHistory.push(cpu);
        if (cpuHistory.length > 12) cpuHistory.shift();
        renderCpuHistory();
      }

      function renderCpuHistory() {
        if (!cpuHistoryBars) return;
        cpuHistoryBars.innerHTML = '';
        cpuHistory.forEach(function (value) {
          const bar = document.createElement('span');
          bar.style.height = Math.max(12, value) + '%';
          bar.className = 'block flex-1 min-w-[4px] max-w-[12px] bg-light-primary border border-deep-ink';
          bar.setAttribute('aria-hidden', 'true');
          cpuHistoryBars.appendChild(bar);
        });
        cpuHistoryBars.setAttribute('aria-label', 'CPU history sample data; latest simulated load ' + cpuSlider.value + ' percent');
      }

      function evaluateSystemLoad() {
        syncReadouts();
        const cpu = Number(cpuSlider.value);
        const temp = Number(tempSlider.value);
        let nextMood = 'calm';
        if (cpu >= 85 || temp >= 80) {
          nextMood = 'overheated';
        } else if (cpu >= 55 || temp >= 60) {
          nextMood = 'busy';
        } else if (cpu <= 15) {
          nextMood = 'sleepy';
        }
        if (nextMood !== currentMood) {
          applyMood(nextMood, false);
          appendLog('MOOD → ' + MOODS[nextMood].title.toUpperCase() + ' · CPU ' + cpu + '%', nextMood.toUpperCase());
        }
      }

      function showReaction(text) {
        reactionBubble.textContent = text;
        reactionBubble.classList.remove('hidden');
        window.clearTimeout(reactionTimer);
        reactionTimer = window.setTimeout(function () {
          reactionBubble.classList.add('hidden');
        }, 1400);
      }

      document.querySelectorAll('.mood-preset-card').forEach(function (card) {
        card.addEventListener('click', function () {
          const preset = card.getAttribute('data-mood-preset');
          applyMood(preset, true);
          appendLog('PRESET → ' + MOODS[preset].title.toUpperCase() + ' · ' + MOODS[preset].kaomoji, 'PRESET');
        });
        card.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            card.click();
          }
        });
      });

      [cpuSlider, memSlider, tempSlider].forEach(function (slider) {
        slider.addEventListener('input', evaluateSystemLoad);
      });

      document.getElementById('cool-down-btn').addEventListener('click', function () {
        applyMood('calm', true);
        showReaction('*cooled!*');
        appendLog('ACTION → COOL DOWN · THERMAL 44°C', 'COOL');
      });

      document.getElementById('spike-load-btn').addEventListener('click', function () {
        applyMood('overheated', true);
        showReaction('*whoa!*');
        appendLog('ACTION → SPIKE LOAD · CPU 94%', 'ALERT');
      });

      document.getElementById('feed-btn').addEventListener('click', function () {
        normlaImg.src = 'imges/Hungry.jpeg';
        normlaImg.alt = 'Hungry Normla ready for krill';
        asciiKaomoji.textContent = '(っ˘ڡ˘ς) ♥';
        asciiCaption.textContent = '"Yum! Pixel krill keeps my fins happy."';
        showReaction('*nom nom*');
        appendLog('FED KRILL TO NORMLA · (っ˘ڡ˘ς) ♥', 'CARE');
        window.setTimeout(function () {
          applyMood(currentMood, false);
        }, 1400);
      });

      function pokeNormla() {
        normlaImg.src = 'imges/Happy.jpeg';
        normlaImg.alt = 'Happy Normla reacting to a poke';
        asciiKaomoji.textContent = '(・ω・)ﾉ゛';
        asciiCaption.textContent = '"Boop! The simulated readings are humming right along."';
        showReaction('*splash!*');
        appendLog('POKED NORMLA · (・ω・)ﾉ゛', 'PLAY');
        window.setTimeout(function () {
          applyMood(currentMood, false);
        }, 1400);
      }

      document.getElementById('poke-btn').addEventListener('click', pokeNormla);
      document.getElementById('normla-img').addEventListener('click', pokeNormla);
      document.getElementById('poke-header-btn').addEventListener('click', pokeNormla);

      const autoPulseBtn = document.getElementById('auto-pulse-btn');
      const autoPulseLabel = document.getElementById('auto-pulse-label');
      function stopPulse() {
        if (pulseTimer) window.clearInterval(pulseTimer);
        pulseTimer = null;
      }
      function startPulse() {
        stopPulse();
        pulseTimer = window.setInterval(function () {
          const cpu = Number(cpuSlider.value);
          const mem = Number(memSlider.value);
          const temp = Number(tempSlider.value);
          cpuSlider.value = Math.max(2, Math.min(100, cpu + (Math.random() > 0.5 ? 4 : -4)));
          memSlider.value = Math.max(10, Math.min(98, mem + (Math.random() > 0.5 ? 2 : -2)));
          tempSlider.value = Math.max(30, Math.min(95, temp + (Math.random() > 0.5 ? 1 : -1)));
          evaluateSystemLoad();
        }, 2400);
      }
      autoPulseBtn.setAttribute('aria-pressed', 'true');
      autoPulseBtn.addEventListener('click', function () {
        autoPulse = !autoPulse;
        autoPulseLabel.textContent = autoPulse ? 'AUTO-PULSE: ON' : 'AUTO-PULSE: OFF';
        autoPulseBtn.setAttribute('aria-pressed', String(autoPulse));
        if (autoPulse) startPulse();
        else stopPulse();
        appendLog(autoPulse ? 'AUTO-PULSE ENABLED' : 'AUTO-PULSE PAUSED', 'PULSE');
      });

      applyMood('calm', false);
      syncReadouts();
      renderCpuHistory();
      startPulse();
    })();
