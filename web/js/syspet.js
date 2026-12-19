(function () {
      const FACE_MOODS = {
        happy: {
          className: 'mood-calm',
          badgeText: 'MOOD: HAPPY',
          badgeBg: 'bg-success text-on-success',
          dotBg: 'bg-success',
          title: 'Calm Tide',
          desc: 'Normla glides through the reef with no reported alert.',
          caption: '"The live tide feels crisp!"',
          image: 'imges/Happy.jpeg',
          imageAlt: 'Happy Normla in a calm reef mood'
        },
        tired: {
          className: 'mood-busy',
          badgeText: 'MOOD: TIRED',
          badgeBg: 'bg-warning text-on-warning',
          dotBg: 'bg-warning',
          title: 'Warning Current',
          desc: 'CPU or load warning threshold reported by the team.',
          caption: '"CPU or load is in the warning range."',
          image: 'imges/Tired.jpeg',
          imageAlt: 'Tired Normla in a warning reef mood'
        },
        hungry: {
          className: 'mood-busy',
          badgeText: 'MOOD: HUNGRY',
          badgeBg: 'bg-warning text-on-warning',
          dotBg: 'bg-warning',
          title: 'Low Disk Tide',
          desc: 'Free disk reached the documented warning threshold.',
          caption: '"Disk space is running low."',
          image: 'imges/Hungry.jpeg',
          imageAlt: 'Hungry Normla with low free disk'
        },
        feverish: {
          className: 'mood-overheated',
          badgeText: 'MOOD: FEVERISH',
          badgeBg: 'bg-light-error text-light-on-error',
          dotBg: 'bg-light-error',
          title: 'High Process Count',
          desc: 'Process count crossed the team-documented warning threshold.',
          caption: '"Process count crossed the documented warning threshold."',
          image: 'imges/Feverish.jpeg',
          imageAlt: 'Feverish Normla'
        },
        scared: {
          className: 'mood-overheated',
          badgeText: 'MOOD: SCARED',
          badgeBg: 'bg-light-error text-light-on-error',
          dotBg: 'bg-light-error',
          title: 'Guard Event',
          desc: 'The guard-dog component reported an event.',
          caption: '"The guard-dog reported an event."',
          image: 'imges/Scared.jpeg',
          imageAlt: 'Scared Normla after a guard-dog event'
        },
        worried: {
          className: 'mood-busy',
          badgeText: 'MOOD: WORRIED',
          badgeBg: 'bg-warning text-on-warning',
          dotBg: 'bg-warning',
          title: 'Brain Warning',
          desc: 'The brain component predicted trouble within 30 minutes.',
          caption: '"The brain predicted trouble within 30 minutes."',
          image: 'imges/Worried.jpeg',
          imageAlt: 'Worried Normla after a brain prediction'
        },
        sleeping: {
          className: 'mood-sleepy',
          badgeText: 'MOOD: SLEEPING',
          badgeBg: 'bg-light-primary text-light-on-primary',
          dotBg: 'bg-light-primary',
          title: 'Deep Sleep',
          desc: 'Documented low activity remained present for the team duration.',
          caption: '"So peaceful... wake me for a new pulse."',
          image: 'imges/Sleeping.jpeg',
          imageAlt: 'Sleeping Normla in a deep sleep mood'
        }
      };

      let currentMood = 'calm';
      let autoPulse = true;
      let logCount = 2;
      let reactionTimer = null;
      const cpuHistory = [];
      let refreshTimer = null;
      let disconnectedLogged = false;
      let staleLogged = false;
      let facePreviewTimer = null;
      let faceActionActive = false;
      let lowActivityStart = null;

      const root = document.getElementById('app-root');
      const headerBadge = document.getElementById('header-mood-badge');
      const headerMoodText = document.getElementById('header-mood-text');
      const heartbeatDot = document.getElementById('heartbeat-dot');
      const habitatTitle = document.getElementById('habitat-mood-title');
      const habitatDesc = document.getElementById('habitat-mood-desc');
      const asciiCaption = document.getElementById('ascii-caption');
      const asciiFaceDisplay = document.getElementById('ascii-face-display');
      const asciiFace = document.getElementById('ascii-face');
      const asciiFaceLabel = document.getElementById('ascii-face-label');

      const FACE_STATES = {
        happy: { face: '(^_^)', image: 'imges/Happy.jpeg', alt: 'Happy Normla', caption: '"The live tide feels crisp!"' },
        tired: { face: '(-_-)z', image: 'imges/Tired.jpeg', alt: 'Tired Normla', caption: '"CPU or load is in the warning range."' },
        hungry: { face: '(o_o)~', image: 'imges/Hungry.jpeg', alt: 'Hungry Normla', caption: '"Disk space is running low."' },
        feverish: { face: '(>_<)', image: 'imges/Feverish.jpeg', alt: 'Feverish Normla', caption: '"Process count crossed the documented warning threshold."' },
        scared: { face: '(0_0)!', image: 'imges/Scared.jpeg', alt: 'Scared Normla', caption: '"The guard-dog reported an event."' },
        worried: { face: '(._.)?', image: 'imges/Worried.jpeg', alt: 'Worried Normla', caption: '"The brain predicted trouble within 30 minutes."' },
        sleeping: { face: '(u_u)', image: 'imges/Sleeping.jpeg', alt: 'Sleeping Normla', caption: '"So peaceful... wake me for a new pulse."' }
      };

      function showFace(faceKey) {
        const face = FACE_STATES[faceKey];
        if (!face) return;
        const label = faceKey.charAt(0).toUpperCase() + faceKey.slice(1);
        asciiFace.textContent = face.face;
        asciiFaceLabel.textContent = label;
        asciiFaceDisplay.setAttribute('aria-label', label + ' face');
      }

      function previewFace(faceKey, temporary) {
        const face = FACE_STATES[faceKey];
        if (!face) return;
        window.clearTimeout(facePreviewTimer);
        faceActionActive = true;
        showFace(faceKey);
        asciiCaption.textContent = face.caption;
        normlaImg.src = face.image;
        normlaImg.alt = face.alt;
        if (temporary) {
          facePreviewTimer = window.setTimeout(function () {
            faceActionActive = false;
            applyFaceState(currentMood);
          }, 1400);
        }
      }

      const cpuSlider = document.getElementById('cpu-slider');
      const memSlider = document.getElementById('mem-slider');
      const processSlider = document.getElementById('process-slider');
      const cpuSliderVal = document.getElementById('cpu-slider-val');
      const memSliderVal = document.getElementById('mem-slider-val');
      const processSliderVal = document.getElementById('process-slider-val');

      const dockCpu = document.getElementById('dock-cpu');
      const dockMem = document.getElementById('dock-mem');
      const dockProcesses = document.getElementById('dock-processes');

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

      function applyFaceState(faceKey) {
        const m = FACE_MOODS[faceKey];
        if (!m) return;
        currentMood = faceKey;

        root.classList.remove('mood-calm', 'mood-busy', 'mood-overheated', 'mood-sleepy');
        root.classList.add(m.className);

        headerBadge.className =
          'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-deep-ink rounded-full retro-shadow-sm ' + m.badgeBg;
        headerMoodText.textContent = m.badgeText;

        heartbeatDot.className = 'inline-block w-3 h-3 border border-deep-ink rounded-full ' + m.dotBg;

        habitatTitle.textContent = m.title;
        habitatDesc.textContent = m.desc;
        if (!faceActionActive) {
          asciiCaption.textContent = m.caption;
          normlaImg.src = m.image;
          normlaImg.alt = m.imageAlt;
          showFace(faceKey);
        }
      }

      function parseCsv(text) {
        const latest = {};
        const history = [];
        text.split(/\r?\n/).forEach(function (line) {
          if (!line.trim()) return;
          const columns = line.split(',');
          if (columns.length !== 3) return;
          const timestamp = Number(columns[0].trim());
          const metric = columns[1].trim();
          const value = Number(columns[2].trim());
          if (!Number.isFinite(timestamp) || !metric || !Number.isFinite(value)) return;
          const reading = { timestamp: Math.trunc(timestamp), value: value };
          if (!latest[metric] || reading.timestamp >= latest[metric].timestamp) latest[metric] = reading;
          if (metric === 'cpu_percent' && value >= 0 && value <= 100) history.push(reading);
        });

        const unique = [];
        const seen = new Set();
        history.sort(function (a, b) { return b.timestamp - a.timestamp; });
        history.forEach(function (reading) {
          if (!seen.has(reading.timestamp)) {
            seen.add(reading.timestamp);
            unique.push(reading);
          }
        });
        unique.reverse();
        return { latest: latest, cpuHistory: unique.slice(-60) };
      }

      function getFreshReading(latest, metric, now) {
        const reading = latest[metric];
        if (!reading || !Number.isFinite(reading.value)) return null;
        if (reading.timestamp > now + 60 || now - reading.timestamp > 15) return null;
        return reading.value;
      }

      function formatBytes(value) {
        if (value >= 1024 * 1024) return (value / (1024 * 1024)).toFixed(1) + ' MB';
        if (value >= 1024) return (value / 1024).toFixed(1) + ' KB';
        return Math.round(value) + ' B';
      }

      function setStatus(label, badgeClass, dotClass) {
        headerBadge.className =
          'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs border border-deep-ink rounded-full retro-shadow-sm ' + badgeClass;
        headerMoodText.textContent = label;
        heartbeatDot.className = 'inline-block w-3 h-3 border border-deep-ink rounded-full ' + dotClass;
      }

      function setCardStatus(text) {
        const chip = document.querySelector('.collector-status-chip');
        if (chip) chip.textContent = text;
        const status = cpuHistoryBars && cpuHistoryBars.parentElement &&
          cpuHistoryBars.parentElement.querySelector('span:last-child');
        if (status) status.textContent = text;
      }

      function setUnavailable() {
        cpuSlider.value = '0';
        memSlider.value = '0';
        processSlider.value = '0';
        cpuSliderVal.textContent = 'Unavailable';
        memSliderVal.textContent = 'Unavailable';
        processSliderVal.textContent = 'Unavailable';
        dockCpu.textContent = 'Unavailable';
        dockMem.textContent = 'Unavailable';
        dockProcesses.textContent = 'Unavailable';
        cpuHistory.length = 0;
        renderCpuHistory();
        document.getElementById('disk-readout').textContent = 'Unavailable';
        document.getElementById('network-readout').textContent = 'Unavailable';
        document.getElementById('load-readout').textContent = 'Unavailable';
        document.getElementById('process-readout').textContent = 'Unavailable';
      }

      function renderCpuHistory(history) {
        const readings = history || cpuHistory;
        if (!cpuHistoryBars) return;
        cpuHistoryBars.innerHTML = '';
        readings.forEach(function (reading) {
          const bar = document.createElement('span');
          const value = typeof reading === 'number' ? reading : reading.value;
          bar.style.height = Math.max(12, Math.min(100, value)) + '%';
          bar.className = 'block flex-1 min-w-[4px] max-w-[12px] bg-light-primary border border-deep-ink';
          bar.setAttribute('aria-hidden', 'true');
          cpuHistoryBars.appendChild(bar);
        });
        cpuHistoryBars.setAttribute(
          'aria-label',
          readings.length ? 'Live CPU history, latest reading ' +
            (typeof readings[readings.length - 1] === 'number'
              ? readings[readings.length - 1]
              : readings[readings.length - 1].value) + ' percent'
            : 'No recent CPU history'
        );
      }

      function selectFaceFromReadings(latest, now) {
        const guardEvent = getFreshReading(latest, 'guard_event', now);
        if (guardEvent === 1) return 'scared';

        const brainPrediction = getFreshReading(latest, 'brain_trouble_within_30m', now);
        if (brainPrediction === 1) return 'worried';

        const processCount = getFreshReading(latest, 'process_count', now);
        const processThreshold = getFreshReading(latest, 'process_count_warning', now);
        if (processCount !== null && processThreshold !== null &&
            processCount >= processThreshold) {
          return 'feverish';
        }

        const cpu = getFreshReading(latest, 'cpu_percent', now);
        const cpuThreshold = getFreshReading(latest, 'cpu_warning_percent', now);
        const load1 = getFreshReading(latest, 'load_1m', now);
        const loadThreshold = getFreshReading(latest, 'load_warning_1m', now);
        if ((cpu !== null && cpuThreshold !== null && cpu >= cpuThreshold) ||
            (load1 !== null && loadThreshold !== null && load1 >= loadThreshold)) {
          return 'tired';
        }

        const diskFree = getFreshReading(latest, 'disk_free_percent', now);
        const diskThreshold = getFreshReading(latest, 'disk_free_warning_percent', now);
        if (diskFree !== null && diskThreshold !== null && diskFree <= diskThreshold) {
          return 'hungry';
        }

        const lowCpuThreshold = getFreshReading(latest, 'low_activity_cpu_percent', now);
        const lowLoadThreshold = getFreshReading(latest, 'low_activity_load_1m', now);
        const lowActivitySeconds = getFreshReading(latest, 'low_activity_seconds', now);
        const isLowActivity = cpu !== null && load1 !== null &&
          lowCpuThreshold !== null && lowLoadThreshold !== null &&
          cpu <= lowCpuThreshold && load1 <= lowLoadThreshold;

        if (isLowActivity) {
          if (lowActivityStart === null) lowActivityStart = now;
          if (lowActivitySeconds !== null &&
              now - lowActivityStart >= lowActivitySeconds) {
            return 'sleeping';
          }
        } else {
          lowActivityStart = null;
        }

        return 'happy';
      }

      async function fetchReadings() {
        let text = null;
        try {
          const response = await fetch('/collector/history.csv', { cache: 'no-store' });
          if (response.ok) {
            text = await response.text();
          }
        } catch (_error) {
          text = null;
        }

        if (text === null) {
          setUnavailable();
          setStatus('DATA UNAVAILABLE', 'bg-light-error text-light-on-error', 'bg-light-error');
          setCardStatus('Unavailable');
          if (!disconnectedLogged) {
            appendLog('COLLECTOR CSV UNAVAILABLE', 'OFFLINE');
            disconnectedLogged = true;
          }
          return;
        }

        disconnectedLogged = false;
        const parsed = parseCsv(text);
        const now = Math.floor(Date.now() / 1000);
        const timestamps = Object.keys(parsed.latest).map(function (metric) {
          return parsed.latest[metric].timestamp;
        });
        const latestTimestamp = timestamps.length ? Math.max.apply(null, timestamps) : null;
        const stale = latestTimestamp === null ||
          latestTimestamp > now + 60 ||
          now - latestTimestamp > 15;

        if (stale) {
          setUnavailable();
          setStatus('READINGS STALE', 'bg-warning text-on-warning', 'bg-warning');
          setCardStatus('Stale');
          if (!staleLogged) {
            appendLog('COLLECTOR READINGS STALE', 'STALE');
            staleLogged = true;
          }
          return;
        }
        staleLogged = false;

        const cpu = getFreshReading(parsed.latest, 'cpu_percent', now);
        const memory = getFreshReading(parsed.latest, 'memory_percent', now);
        const disk = getFreshReading(parsed.latest, 'disk_free_percent', now);
        const rx = getFreshReading(parsed.latest, 'network_rx_bytes_per_sec', now);
        const tx = getFreshReading(parsed.latest, 'network_tx_bytes_per_sec', now);
        const load1 = getFreshReading(parsed.latest, 'load_1m', now);
        const load5 = getFreshReading(parsed.latest, 'load_5m', now);
        const load15 = getFreshReading(parsed.latest, 'load_15m', now);
        const processes = getFreshReading(parsed.latest, 'process_count', now);

        setStatus(cpu === null || memory === null ? 'PARTIAL LIVE' : 'LIVE READINGS',
          'bg-success text-on-success', 'bg-success');
        setCardStatus('Live');

        if (cpu !== null) {
          cpuSlider.value = String(Math.round(cpu));
          cpuSliderVal.textContent = Math.round(cpu) + '%';
          dockCpu.textContent = Math.round(cpu) + '%';
        } else {
          cpuSliderVal.textContent = 'Unavailable';
          dockCpu.textContent = 'Unavailable';
        }
        if (memory !== null) {
          memSlider.value = String(Math.round(memory));
          memSliderVal.textContent = Math.round(memory) + '%';
          dockMem.textContent = Math.round(memory) + '%';
        } else {
          memSliderVal.textContent = 'Unavailable';
          dockMem.textContent = 'Unavailable';
        }
        if (processes !== null) {
          processSlider.value = String(Math.min(1000, Math.max(0, Math.round(processes))));
          processSliderVal.textContent = String(Math.round(processes));
          dockProcesses.textContent = String(Math.round(processes));
        } else {
          processSlider.value = '0';
          processSliderVal.textContent = 'Unavailable';
          dockProcesses.textContent = 'Unavailable';
        }
        cpuHistory.length = 0;
        parsed.cpuHistory.forEach(function (reading) {
          if (reading.timestamp <= now + 60 && now - reading.timestamp <= 15) cpuHistory.push(reading);
        });
        renderCpuHistory();

        document.getElementById('disk-readout').textContent =
          disk === null ? 'Unavailable' : Math.round(disk) + '%';
        document.getElementById('network-readout').textContent =
          rx === null && tx === null ? 'Unavailable'
            : (rx === null ? 'Unavailable' : formatBytes(rx) + '/s RX') + ' · ' +
              (tx === null ? 'Unavailable' : formatBytes(tx) + '/s TX');
        document.getElementById('load-readout').textContent =
          load1 === null && load5 === null && load15 === null ? 'Unavailable'
            : (load1 === null ? 'Unavailable' : load1.toFixed(2)) + ' / ' +
              (load5 === null ? 'Unavailable' : load5.toFixed(2)) + ' / ' +
              (load15 === null ? 'Unavailable' : load15.toFixed(2));
        document.getElementById('process-readout').textContent =
          processes === null ? 'Unavailable' : String(Math.round(processes));

        const processThreshold = getFreshReading(parsed.latest, 'process_count_warning', now);
        document.getElementById('fever-signal').textContent =
          processThreshold !== null
            ? 'Live'
            : 'Threshold needed';
        document.getElementById('fever-signal-desc').textContent =
          'Processes ' + (processes === null ? 'Unavailable' : String(Math.round(processes)));

        document.getElementById('cpu-load-signal').textContent =
          getFreshReading(parsed.latest, 'cpu_warning_percent', now) !== null ||
          getFreshReading(parsed.latest, 'load_warning_1m', now) !== null
            ? 'Live'
            : 'Threshold needed';
        document.getElementById('cpu-load-signal-desc').textContent =
          'CPU ' + (cpu === null ? 'Unavailable' : Math.round(cpu) + '%') +
          ' · Load ' + (load1 === null ? 'Unavailable' : load1.toFixed(2));

        document.getElementById('disk-memory-signal').textContent =
          getFreshReading(parsed.latest, 'disk_free_warning_percent', now) !== null
            ? 'Live'
            : 'Disk threshold needed';
        document.getElementById('disk-memory-signal-desc').textContent =
          'Disk free ' + (disk === null ? 'Unavailable' : Math.round(disk) + '%') +
          ' · Memory ' + (memory === null ? 'Unavailable' : Math.round(memory) + '%');

        const guardEvent = getFreshReading(parsed.latest, 'guard_event', now);
        const brainPrediction = getFreshReading(parsed.latest, 'brain_trouble_within_30m', now);
        document.getElementById('component-signal').textContent =
          guardEvent !== null || brainPrediction !== null ? 'Data received' : 'Waiting';
        document.getElementById('component-signal-desc').textContent =
          'Guard event ' + (guardEvent === null ? 'Unavailable' : String(guardEvent)) +
          ' · 30-minute brain ' + (brainPrediction === null ? 'Unavailable' : String(brainPrediction));

        const nextFace = selectFaceFromReadings(parsed.latest, now);
        if (nextFace !== currentMood) {
          applyFaceState(nextFace);
          appendLog('FACE → ' + FACE_MOODS[nextFace].title.toUpperCase(), nextFace.toUpperCase());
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

      cpuSlider.disabled = true;
      memSlider.disabled = true;
      processSlider.disabled = true;
      document.getElementById('feed-btn').addEventListener('click', function () {
        previewFace('hungry', true);
        showReaction('*nom nom*');
        appendLog('FED KRILL TO NORMLA · (o_o)~', 'CARE');
      });

      function pokeNormla() {
        previewFace('happy', true);
        showReaction('*splash!*');
        appendLog('POKED NORMLA · (^_^)', 'PLAY');
      }

      document.getElementById('poke-btn').addEventListener('click', pokeNormla);
      document.getElementById('normla-img').addEventListener('click', pokeNormla);
      document.getElementById('poke-header-btn').addEventListener('click', pokeNormla);

      const autoPulseBtn = document.getElementById('auto-pulse-btn');
      const autoPulseLabel = document.getElementById('auto-pulse-label');
      function stopRefresh() {
        if (refreshTimer) window.clearInterval(refreshTimer);
        refreshTimer = null;
      }
      function startRefresh() {
        stopRefresh();
        refreshTimer = window.setInterval(fetchReadings, 2000);
      }
      autoPulseBtn.setAttribute('aria-pressed', 'true');
      autoPulseLabel.textContent = 'LIVE REFRESH: ON';
      autoPulseBtn.addEventListener('click', function () {
        autoPulse = !autoPulse;
        autoPulseLabel.textContent = autoPulse ? 'LIVE REFRESH: ON' : 'LIVE REFRESH: OFF';
        autoPulseBtn.setAttribute('aria-pressed', String(autoPulse));
        if (autoPulse) {
          fetchReadings();
          startRefresh();
        } else {
          stopRefresh();
        }
        appendLog(autoPulse ? 'LIVE REFRESH ENABLED' : 'LIVE REFRESH PAUSED', 'LIVE');
      });

      applyFaceState('happy');
      setUnavailable();
      setCardStatus('Waiting');
      fetchReadings();
      startRefresh();
    })();
