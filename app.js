document.addEventListener('DOMContentLoaded', () => {
  // Navigation active state
  initNavigation();

  // Bridge Analogy Slider
  initBridgeAnalogy();

  // Resource Allocation Graph (RAG) Simulator
  initRAGSimulator();

  // OS Scheduler Game
  initSchedulerGame();

  // Interactive Quiz
  initQuiz();
});

/* ==========================================================================
   1. Navigation
   ========================================================================== */
function initNavigation() {
  const sections = document.querySelectorAll('.section, .hero-section');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= sectionTop - 120) {
        current = section.getAttribute('id') || '';
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').substring(1) === current) {
        link.classList.add('active');
      }
    });
  });
}

/* ==========================================================================
   2. Bridge Analogy Simulator
   ========================================================================== */
function initBridgeAnalogy() {
  const slider = document.getElementById('bridge-slider');
  const carLeft = document.getElementById('car-left');
  const carRight = document.getElementById('car-right');
  const statusAlert = document.getElementById('bridge-status');

  if (!slider) return;

  function updateBridgeState() {
    const val = parseInt(slider.value);
    
    // Left car moves from left to right (0% to 55%)
    // Right car moves from right to left (0% to 55%)
    const leftPos = (val * 0.55);
    const rightPos = (val * 0.55);
    
    carLeft.style.left = `${10 + leftPos * 3.5}px`;
    carRight.style.right = `${10 + rightPos * 3.5}px`;

    // Overlap / deadlock check when slider is close to maximum (e.g. > 75)
    if (val > 70) {
      statusAlert.textContent = "⚠️ สภาวะอับ (Deadlock)! ไม่มีรถคันไหนยอมถอยหลัง และไม่มีใครไปต่อได้";
      statusAlert.className = "bridge-status-alert status-deadlock";
    } else {
      statusAlert.textContent = "✅ สภาวะปกติ: รถยนต์สามารถเคลื่อนที่สวนทางกันได้หากยังไม่จ๊ะเอ๋กันบนสะพาน";
      statusAlert.className = "bridge-status-alert status-ok";
    }
  }

  slider.addEventListener('input', updateBridgeState);
  updateBridgeState(); // Initial run
}

/* ==========================================================================
   3. Resource Allocation Graph (RAG) Simulator
   ========================================================================== */
function initRAGSimulator() {
  const presetSafeBtn = document.getElementById('btn-preset-safe');
  const presetDeadlockBtn = document.getElementById('btn-preset-deadlock');
  const resetGraphBtn = document.getElementById('btn-reset-graph');
  const ragStatusBox = document.getElementById('rag-status-box');
  const ragStatusText = document.getElementById('rag-status-text');

  // SVG Elements
  const edges = {
    'R1_P1': document.getElementById('edge-R1-P1'),
    'P1_R2': document.getElementById('edge-P1-R2'),
    'R2_P2': document.getElementById('edge-R2-P2'),
    'P2_R1': document.getElementById('edge-P2-R1'),
  };

  const nodes = {
    'P1': document.getElementById('node-P1'),
    'P2': document.getElementById('node-P2'),
    'R1': document.getElementById('node-R1'),
    'R2': document.getElementById('node-R2'),
  };

  // State representation of the graph
  // Edges are toggled on click.
  // Format: direction of arrow
  // R1 -> P1 (R1 allocated to P1)
  // P1 -> R2 (P1 requesting R2)
  // R2 -> P2 (R2 allocated to P2)
  // P2 -> R1 (P2 requesting R1)
  let graphState = {
    'R1_P1': true,  // Allocated
    'P1_R2': false, // Requested
    'R2_P2': true,  // Allocated
    'P2_R1': false  // Requested
  };

  function updateGraphUI() {
    // Update edge lines
    for (const [edgeKey, edgeEl] of Object.entries(edges)) {
      if (!edgeEl) continue;
      
      const isExist = graphState[edgeKey];
      if (isExist) {
        edgeEl.style.display = 'block';
        // Classify style: Allocated (R->P) or Requested (P->R)
        if (edgeKey.startsWith('R')) {
          edgeEl.setAttribute('class', 'rag-edge allocated');
        } else {
          edgeEl.setAttribute('class', 'rag-edge requested');
        }
      } else {
        edgeEl.style.display = 'none';
        edgeEl.setAttribute('class', 'rag-edge');
      }
    }

    // Cycle detection
    const hasCycle = detectCycle();

    if (hasCycle) {
      ragStatusBox.className = "rag-status-box status-deadlock";
      ragStatusText.innerHTML = "<strong>ตรวจพบ Deadlock!</strong> เกิดวงกลมการรอคอย (Circular Wait) ระหว่าง P1 และ P2 โดย P1 ถือครอง R1 และร้องขอ R2 ขณะที่ P2 ถือครอง R2 และร้องขอ R1";
      
      // Highlight edges in deadlock
      for (const [edgeKey, edgeEl] of Object.entries(edges)) {
        if (graphState[edgeKey]) {
          edgeEl.classList.add('in-cycle');
        }
      }
    } else {
      ragStatusBox.className = "rag-status-box status-ok";
      ragStatusText.innerHTML = "<strong>ระบบปลอดภัย (Safe State):</strong> ไม่พบวงรอบการติดขัด ทรัพยากรสามารถจัดสรรและปลดปล่อยได้สำเร็จโดยไม่เกิดสภาวะอับ";
    }
  }

  function detectCycle() {
    // In our simplified 4-edge loop:
    // Cycle exists if and only if all 4 edges are active simultaneously.
    // R1 -> P1 -> R2 -> P2 -> R1
    return graphState['R1_P1'] && graphState['P1_R2'] && graphState['R2_P2'] && graphState['P2_R1'];
  }

  // Add click listeners to interactive edge triggers
  // We can let users toggle edges by clicking on nodes to create/destroy relationships
  // Or click the edges themselves. Let's make it so clicking on specific node pairs toggles the edge.
  if (nodes['P1'] && nodes['R2']) {
    nodes['P1'].addEventListener('click', () => {
      graphState['P1_R2'] = !graphState['P1_R2'];
      updateGraphUI();
    });
  }
  if (nodes['P2'] && nodes['R1']) {
    nodes['P2'].addEventListener('click', () => {
      graphState['P2_R1'] = !graphState['P2_R1'];
      updateGraphUI();
    });
  }
  if (nodes['R1'] && nodes['P1']) {
    nodes['R1'].addEventListener('click', () => {
      graphState['R1_P1'] = !graphState['R1_P1'];
      updateGraphUI();
    });
  }
  if (nodes['R2'] && nodes['P2']) {
    nodes['R2'].addEventListener('click', () => {
      graphState['R2_P2'] = !graphState['R2_P2'];
      updateGraphUI();
    });
  }

  // Also enable direct clicking on the SVG path edges if visible
  for (const [key, edgeEl] of Object.entries(edges)) {
    if (edgeEl) {
      edgeEl.addEventListener('click', () => {
        graphState[key] = !graphState[key];
        updateGraphUI();
      });
    }
  }

  // Presets
  if (presetSafeBtn) {
    presetSafeBtn.addEventListener('click', () => {
      graphState = {
        'R1_P1': true,
        'P1_R2': true,
        'R2_P2': true,
        'P2_R1': false
      };
      updateGraphUI();
    });
  }

  if (presetDeadlockBtn) {
    presetDeadlockBtn.addEventListener('click', () => {
      graphState = {
        'R1_P1': true,
        'P1_R2': true,
        'R2_P2': true,
        'P2_R1': true
      };
      updateGraphUI();
    });
  }

  if (resetGraphBtn) {
    resetGraphBtn.addEventListener('click', () => {
      graphState = {
        'R1_P1': false,
        'P1_R2': false,
        'R2_P2': false,
        'P2_R1': false
      };
      updateGraphUI();
    });
  }

  updateGraphUI(); // Initial layout setup
}

/* ==========================================================================
   4. OS Scheduler Game (Banker's Algorithm Safety Game)
   ========================================================================== */
function initSchedulerGame() {
  const gameOverlay = document.getElementById('game-overlay');
  const gameOverlayContent = document.getElementById('game-overlay-content');
  const btnStartGame = document.getElementById('btn-start-game');
  
  const valLevel = document.getElementById('game-val-level');
  const valScore = document.getElementById('game-val-score');
  
  const resGrid = document.getElementById('game-resources-grid');
  const processListEl = document.getElementById('game-process-list');
  
  const reqAlert = document.getElementById('game-request-alert');
  const btnGrant = document.getElementById('game-btn-grant');
  const btnDelay = document.getElementById('game-btn-delay');
  
  const gameLogsEl = document.getElementById('game-logs');

  if (!btnStartGame) return;

  // Game States
  let currentLevel = 1;
  let score = 0;
  let available = {};
  let totalResources = {};
  let processes = [];
  let currentRequest = null; // { processIndex, request: { resource: amount } }
  let logHistory = [];
  let gameState = 'START'; // START, PLAYING, DEADLOCK, WIN, TUTORIAL

  // Levels Configuration
  const levels = {
    1: {
      title: "ระดับ 1: ทรัพยากรเดี่ยว (Single Resource Type)",
      desc: "บริหารจัดการเครื่องพิมพ์ (Printer) เครื่องเดียว ให้กับโปรเซส P1 และ P2 โดยหลีกเลี่ยงการให้เครื่องพิมพ์หมดจนระบบเข้าสู่ Unsafe State",
      total: { '🖨️ Printer': 4 },
      available: { '🖨️ Printer': 2 },
      processes: [
        { name: "P1 (ระบบพิมพ์รายงาน)", alloc: { '🖨️ Printer': 1 }, max: { '🖨️ Printer': 3 }, state: "idle" },
        { name: "P2 (ระบบพิมพ์ใบเสร็จ)", alloc: { '🖨️ Printer': 1 }, max: { '🖨️ Printer': 2 }, state: "idle" }
      ],
      requestsQueue: [
        { processIndex: 0, request: { '🖨️ Printer': 1 }, safeAction: 'grant', explanation: "หากอนุญาต P1 จะมี Printer 2 เครื่อง เหลือว่าง 1 เครื่อง ซึ่งเพียงพอให้ P2 ทำงานจนจบได้ (P2 ต้องการเพิ่มอีก 1) ถือว่าอยู่ในสถานะปลอดภัย (Safe State)" },
        { processIndex: 1, request: { '🖨️ Printer': 1 }, safeAction: 'grant', explanation: "หากอนุญาต P2 จะมี Printer 2 เครื่องและจบงานได้ทันที จากนั้นจะคืนทรัพยากรทั้งหมดให้ระบบ" },
        { processIndex: 0, request: { '🖨️ Printer': 2 }, safeAction: 'delay', explanation: "ห้ามอนุญาตเด็ดขาด! เนื่องจากความต้องการพิมพ์ของ P1 เกินกว่า Printer ที่ระบบเหลืออยู่ ต้องให้รอไปก่อน" }
      ]
    },
    2: {
      title: "ระดับ 2: ทรัพยากรคู่ (Two Resource Types)",
      desc: "พบกับระบบที่มี 💾 หน่วยบันทึก (Disk) และ 🧠 หน่วยความจำ (RAM) ป้องกันการแย่งชิงแบบรอกันเป็นทอดๆ",
      total: { '💾 Disk': 6, '🧠 RAM': 8 },
      available: { '💾 Disk': 3, '🧠 RAM': 4 },
      processes: [
        { name: "P1 (งานอัปเดต DB)", alloc: { '💾 Disk': 1, '🧠 RAM': 2 }, max: { '💾 Disk': 3, '🧠 RAM': 4 }, state: "idle" },
        { name: "P2 (งานประมวลผลวิดีโอ)", alloc: { '💾 Disk': 2, '🧠 RAM': 1 }, max: { '💾 Disk': 4, '🧠 RAM': 3 }, state: "idle" },
        { name: "P3 (งานสำรองข้อมูล)", alloc: { '💾 Disk': 0, '🧠 RAM': 1 }, max: { '💾 Disk': 2, '🧠 RAM': 2 }, state: "idle" }
      ],
      requestsQueue: [
        { processIndex: 0, request: { '💾 Disk': 1, '🧠 RAM': 1 }, safeAction: 'grant', explanation: "ระบบมี Disk 3, RAM 4 การอนุญาตจะส่งผลให้เหลือ Disk 2, RAM 3 ซึ่ง P3 สามารถทำงานเสร็จได้แน่นอน ถือว่ายังปลอดภัย" },
        { processIndex: 1, request: { '💾 Disk': 2, '🧠 RAM': 1 }, safeAction: 'delay', explanation: "หากอนุญาต P2 ระบบจะเหลือ Disk 0, RAM 2 ส่งผลให้ไม่มีโปรเซสใดสามารถจบงานได้เลย (Unsafe State) เสี่ยงต่อ Deadlock!" },
        { processIndex: 2, request: { '💾 Disk': 1, '🧠 RAM': 1 }, safeAction: 'grant', explanation: "ความต้องการทรัพยากรตรงกับทรัพยากรคงเหลือ และเมื่อ P3 ทำเสร็จจะคืน Disk และ RAM ให้ระบบเอาไปรัน P1 และ P2 ต่อได้" }
      ]
    },
    3: {
      title: "ระดับ 3: ความท้าทายสูงสุด (Three Resource Types)",
      desc: "ระบบปฏิบัติการระดับสูงที่มี 💾 Disk, 🧠 RAM และ ⚙️ GPU สำหรับโปรเซสประมวลผลกราฟิก AI รักษาสมดุลความต้องการให้ดี!",
      total: { '💾 Disk': 8, '🧠 RAM': 10, '⚙️ GPU': 5 },
      available: { '💾 Disk': 3, '🧠 RAM': 3, '⚙️ GPU': 2 },
      processes: [
        { name: "P1 (AI Model Trainer)", alloc: { '💾 Disk': 2, '🧠 RAM': 3, '⚙️ GPU': 1 }, max: { '💾 Disk': 4, '🧠 RAM': 6, '⚙️ GPU': 2 }, state: "idle" },
        { name: "P2 (Cloud Storage Sync)", alloc: { '💾 Disk': 3, '🧠 RAM': 2, '⚙️ GPU': 0 }, max: { '💾 Disk': 5, '🧠 RAM': 4, '⚙️ GPU': 1 }, state: "idle" },
        { name: "P3 (3D Render Farm)", alloc: { '💾 Disk': 0, '🧠 RAM': 2, '⚙️ GPU': 2 }, max: { '💾 Disk': 2, '🧠 RAM': 4, '⚙️ GPU': 3 }, state: "idle" }
      ],
      requestsQueue: [
        { processIndex: 2, request: { '💾 Disk': 1, '🧠 RAM': 0, '⚙️ GPU': 1 }, safeAction: 'delay', explanation: "ไม่อนุญาต! หากให้ P3 ถือครองเพิ่ม จะดึงทรัพยากรจนระบบเหลือน้อยเกินไปจนทำให้โปรเซสอื่นประมวลผลต่อไม่ได้" },
        { processIndex: 0, request: { '💾 Disk': 1, '🧠 RAM': 1, '⚙️ GPU': 0 }, safeAction: 'grant', explanation: "ปลอดภัย เนื่องจากยังมีเหลือเพียงพอประคองโปรเซสอื่นๆ ให้สามารถสิ้นสุดการทำงานได้เป็นลำดับขั้น" },
        { processIndex: 1, request: { '💾 Disk': 2, '🧠 RAM': 1, '⚙️ GPU': 1 }, safeAction: 'delay', explanation: "ชะลอไว้ก่อนดีที่สุด ทรัพยากรเหลือไม่พอที่จะรับประกันความปลอดภัยของระบบ" }
      ]
    }
  };

  // Start / Reset game
  btnStartGame.addEventListener('click', () => {
    loadLevel(1);
    gameOverlay.style.display = 'none';
  });

  function addLog(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString('th-TH', { hour12: false });
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `[${timestamp}] ${message}`;
    gameLogsEl.appendChild(entry);
    gameLogsEl.scrollTop = gameLogsEl.scrollHeight;
  }

  function loadLevel(levelNum) {
    currentLevel = levelNum;
    const config = levels[levelNum];
    
    // Reset states
    available = { ...config.available };
    totalResources = { ...config.total };
    processes = JSON.parse(JSON.stringify(config.processes)); // deep copy
    currentRequest = null;
    gameState = 'PLAYING';
    
    valLevel.textContent = currentLevel;
    valScore.textContent = score;

    gameLogsEl.innerHTML = '';
    addLog(`🎮 เริ่มต้น ${config.title}`, 'info');
    addLog(`คำชี้แจง: ${config.desc}`, 'info');

    // Populate UI
    renderResources();
    renderProcesses();
    
    // Pick first request
    nextRequest(0);
  }

  function renderResources() {
    resGrid.innerHTML = '';
    for (const [res, count] of Object.entries(totalResources)) {
      const availCount = available[res];
      const card = document.createElement('div');
      
      // Determine card health color based on ratio available / total
      const ratio = availCount / count;
      let cardClass = 'res-card safe';
      if (ratio <= 0.25) {
        cardClass = 'res-card warning';
      }

      card.className = cardClass;
      
      // Icon mapping helper
      let icon = '💾';
      if (res.includes('Printer')) icon = '🖨️';
      else if (res.includes('RAM')) icon = '🧠';
      else if (res.includes('GPU')) icon = '⚙️';

      card.innerHTML = `
        <div class="res-icon">${icon}</div>
        <div class="res-title">${res}</div>
        <div class="res-count">${availCount} / ${count}</div>
      `;
      resGrid.appendChild(card);
    }
  }

  function renderProcesses() {
    processListEl.innerHTML = '';
    processes.forEach((p, idx) => {
      const card = document.createElement('div');
      
      let cardClass = 'process-card';
      if (currentRequest && currentRequest.processIndex === idx) {
        cardClass += ' active-card';
      }
      if (p.state === 'running') cardClass += ' running';
      if (p.state === 'completed') cardClass += ' completed';

      // HTML details for resource allocation & remaining need
      let detailHTML = '';
      for (const res of Object.keys(totalResources)) {
        const allocVal = p.alloc[res] || 0;
        const maxVal = p.max[res] || 0;
        const needVal = Math.max(0, maxVal - allocVal);

        detailHTML += `
          <div class="res-mini-box">
            <div class="res-mini-label">${res.split(' ')[1] || res}</div>
            <div class="res-mini-values">
              <span class="alloc">${allocVal}</span> / <span class="need">${needVal}</span>
            </div>
          </div>
        `;
      }

      // Badge for state
      let badgeHTML = '';
      if (p.state === 'idle') badgeHTML = `<span class="process-state-badge state-idle">ปกติ (Idle)</span>`;
      else if (p.state === 'waiting') badgeHTML = `<span class="process-state-badge state-waiting">รอคอย (Waiting)</span>`;
      else if (p.state === 'running') badgeHTML = `<span class="process-state-badge state-running">กำลังทำงาน (Running)</span>`;
      else if (p.state === 'completed') badgeHTML = `<span class="process-state-badge state-idle">เสร็จสิ้น (Completed)</span>`;

      card.className = cardClass;
      card.innerHTML = `
        <div class="process-info">
          <div class="process-name">${p.name}</div>
          <div>${badgeHTML}</div>
        </div>
        <div class="process-grid-details">
          ${detailHTML}
        </div>
      `;
      processListEl.appendChild(card);
    });
  }

  function nextRequest(queueIndex) {
    const config = levels[currentLevel];
    if (queueIndex >= config.requestsQueue.length) {
      // User successfully managed all requests in this level!
      triggerWin();
      return;
    }

    const rawReq = config.requestsQueue[queueIndex];
    currentRequest = {
      processIndex: rawReq.processIndex,
      request: rawReq.request,
      safeAction: rawReq.safeAction,
      explanation: rawReq.explanation,
      queueIndex: queueIndex
    };

    // Update process state to waiting
    processes[currentRequest.processIndex].state = 'waiting';

    renderProcesses();

    // Display request message
    const reqText = Object.entries(currentRequest.request)
      .map(([res, val]) => `${res} จำนวน ${val} เครื่อง`)
      .join(', ');
    
    reqAlert.innerHTML = `<strong>${processes[currentRequest.processIndex].name}</strong> ร้องขอทรัพยากร:<br><span style="font-size: 1.1rem; color: var(--color-primary); font-weight:700;">${reqText}</span>`;

    btnGrant.disabled = false;
    btnDelay.disabled = false;
  }

  // Handle Action: GRANT
  btnGrant.addEventListener('click', () => {
    if (!currentRequest) return;
    
    const pIdx = currentRequest.processIndex;
    const req = currentRequest.request;

    // Check if available resource is sufficient to fulfill the request
    let canFulfill = true;
    for (const [res, val] of Object.entries(req)) {
      if ((available[res] || 0) < val) {
        canFulfill = false;
        break;
      }
    }

    if (!canFulfill) {
      addLog(`❌ ระบบทรัพยากรว่างไม่เพียงพอสำหรับคำร้องของ ${processes[pIdx].name}!`, 'danger');
      triggerDeadlock("ทรัพยากรหมดเกลี้ยง! และไม่สามารถแจกจ่ายให้โปรเซสที่ร้องขอได้ เกิดการแย่งชิงทรัพยากรขึ้น");
      return;
    }

    // Process of Allocation
    for (const [res, val] of Object.entries(req)) {
      available[res] -= val;
      processes[pIdx].alloc[res] = (processes[pIdx].alloc[res] || 0) + val;
    }

    addLog(`✅ อนุญาตให้จัดสรรทรัพยากรแก่ ${processes[pIdx].name}`, 'success');

    // Run Safety Algorithm (Banker's Algorithm logic) to verify safety
    if (currentRequest.safeAction === 'grant') {
      // Correct Decision!
      score += 10;
      valScore.textContent = score;
      
      // Simulating process execution
      // Check if process has acquired its max needs
      let finished = true;
      for (const res of Object.keys(totalResources)) {
        if ((processes[pIdx].alloc[res] || 0) < (processes[pIdx].max[res] || 0)) {
          finished = false;
        }
      }

      if (finished) {
        processes[pIdx].state = 'completed';
        // Release resources back to pool
        for (const [res, val] of Object.entries(processes[pIdx].alloc)) {
          available[res] += val;
          processes[pIdx].alloc[res] = 0;
        }
        addLog(`🎉 ${processes[pIdx].name} ทำงานเสร็จสิ้น ปลดปล่อยทรัพยากรคืนเข้าระบบ!`, 'success');
      } else {
        processes[pIdx].state = 'idle'; // back to idle / active state
      }

      renderResources();
      renderProcesses();
      setTimeout(() => nextRequest(currentRequest.queueIndex + 1), 1000);

    } else {
      // Incorrect decision - system is now in Deadlock / Unsafe state
      triggerDeadlock(currentRequest.explanation);
    }
  });

  // Handle Action: DELAY (ชะลอ)
  btnDelay.addEventListener('click', () => {
    if (!currentRequest) return;

    const pIdx = currentRequest.processIndex;

    addLog(`⏳ ชะลอคำขอของ ${processes[pIdx].name} ไว้ชั่วคราวเพื่อประเมินความปลอดภัย`, 'warning');

    if (currentRequest.safeAction === 'delay') {
      // Correct Decision!
      score += 10;
      valScore.textContent = score;
      addLog(`✨ สมเหตุสมผล! ${currentRequest.explanation}`, 'success');
      
      // Reset process state from waiting to idle since they are waiting safely
      processes[pIdx].state = 'idle';
      
      renderResources();
      renderProcesses();
      setTimeout(() => nextRequest(currentRequest.queueIndex + 1), 1000);
    } else {
      // Delayed a safe and necessary request.
      addLog(`⚠️ การชะลอโปรเซสนี้ไม่จำเป็น และอาจทำให้ระบบประสิทธิภาพตกต่ำ (Starvation/Slowdown)`, 'warning');
      
      // Let it pass but deduct points
      score = Math.max(0, score - 5);
      valScore.textContent = score;

      processes[pIdx].state = 'idle';
      renderResources();
      renderProcesses();
      setTimeout(() => nextRequest(currentRequest.queueIndex + 1), 1000);
    }
  });

  function triggerDeadlock(reason) {
    gameState = 'DEADLOCK';
    btnGrant.disabled = true;
    btnDelay.disabled = true;
    
    addLog(`🚨 วงจรอับ (Deadlock) ก่อตัวขึ้นแล้ว!`, 'danger');
    
    // Show game over overlay
    gameOverlay.style.display = 'flex';
    gameOverlayContent.innerHTML = `
      <div class="overlay-icon">💀</div>
      <div class="overlay-title" style="color: var(--color-danger)">เกิด Deadlock ขึ้นในระบบ!</div>
      <p style="font-size: 1.05rem;"><strong>สาเหตุ:</strong> ${reason}</p>
      <p>คะแนนที่คุณทำได้: <strong style="color: var(--color-primary); font-size:1.3rem;">${score} คะแนน</strong></p>
      <button class="btn btn-primary" id="btn-restart-game">ลองใหม่อีกครั้ง</button>
    `;

    document.getElementById('btn-restart-game').addEventListener('click', () => {
      score = 0;
      loadLevel(1);
      gameOverlay.style.display = 'none';
    });
  }

  function triggerWin() {
    gameState = 'WIN';
    btnGrant.disabled = true;
    btnDelay.disabled = true;

    // Release all allocations to celebrate
    processes.forEach(p => {
      p.state = 'completed';
    });
    renderResources();
    renderProcesses();

    addLog(`🏆 ผ่านระดับการทดสอบขั้นสำเร็จ!`, 'success');

    gameOverlay.style.display = 'flex';
    
    if (currentLevel < 3) {
      gameOverlayContent.innerHTML = `
        <div class="overlay-icon">🌟</div>
        <div class="overlay-title" style="color: var(--color-success)">ผ่านด่านระดับ ${currentLevel}!</div>
        <p>คุณจัดสรรทรัพยากรระบบปฏิบัติการได้อย่างปลอดภัยและมีประสิทธิภาพ</p>
        <p>คะแนนรวมสะสม: <strong>${score} คะแนน</strong></p>
        <button class="btn btn-primary" id="btn-next-level">ลุยด่านระดับถัดไป</button>
      `;

      document.getElementById('btn-next-level').addEventListener('click', () => {
        loadLevel(currentLevel + 1);
        gameOverlay.style.display = 'none';
      });
    } else {
      gameOverlayContent.innerHTML = `
        <div class="overlay-icon">👑</div>
        <div class="overlay-title" style="color: var(--color-success)">สุดยอดผู้จัดการระบบปฏิบัติการ!</div>
        <p>คุณได้ผ่านด่านของวงจรอับสำเร็จครบถ้วนทั้ง 3 ระดับอย่างงดงาม!</p>
        <p>คะแนนรวมสุดท้าย: <strong style="font-size:1.5rem; color:var(--color-primary);">${score} คะแนน</strong></p>
        <button class="btn btn-primary" id="btn-replay-game">เล่นใหม่อีกรอบ</button>
      `;

      document.getElementById('btn-replay-game').addEventListener('click', () => {
        score = 0;
        loadLevel(1);
        gameOverlay.style.display = 'none';
      });
    }
  }
}

/* ==========================================================================
   5. Interactive Quiz Section
   ========================================================================== */
function initQuiz() {
  const quizData = [
    {
      question: "1. ข้อใดอธิบายความหมายของ 'วงจรอับ (Deadlock)' ในระบบคอมพิวเตอร์ได้ถูกต้องที่สุด?",
      options: [
        "สภาวะที่คอมพิวเตอร์ทำงานเร็วเกินไปจนทรัพยากรรั่วไหล (Leak)",
        "สภาวะที่โปรเซสตั้งแต่ 2 โปรเซสขึ้นไปต่างรอคอยทรัพยากรซึ่งกันและกันจนไม่มีโปรเซสใดทำงานต่อได้",
        "การที่ฮาร์ดดิสก์เกิดความเสียหายทางกายภาพส่งผลให้ระบบเปิดไม่ติด",
        "โปรแกรมระบบปฏิบัติการค้างเนื่องจากไวรัสคอมพิวเตอร์เข้าทำลายหน่วยความจำหลัก"
      ],
      correct: 1,
      explanation: "Deadlock คือสภาวะหยุดนิ่งที่เกิดขึ้นเมื่อสองโปรเซสหรือมากกว่า ถือครองทรัพยากรบางส่วนไว้และหยุดรอทรัพยากรที่ถือครองโดยอีกโปรเซสหนึ่งเป็นวงกลม"
    },
    {
      question: "2. เงื่อนไขข้อใดใน 4 เงื่อนไขของการเกิด Deadlock (Coffman Conditions) ที่ระบุว่า 'โปรเซสต้องการครอบครองทรัพยากรไว้แต่เพียงผู้เดียวและไม่แบ่งปันให้ใคร'?",
      options: [
        "Hold and Wait (การถือครองและรอคอย)",
        "No Preemption (การไม่แทรกแซง/แย่งชิง)",
        "Mutual Exclusion (การครอบครองแบบไม่แบ่งปัน)",
        "Circular Wait (การรอคอยเป็นวงกลม)"
      ],
      correct: 2,
      explanation: "Mutual Exclusion คือเงื่อนไขที่ทรัพยากรแต่ละชิ้นจะสามารถมีโปรเซสเข้ามาครอบครองได้เพียง 1 โปรเซสต่อครั้งเท่านั้น ทรัพยากรชิ้นนั้นจึงแชร์กันใช้ในเวลาเดียวกันไม่ได้"
    },
    {
      question: "3. ในแผนภาพการจัดสรรทรัพยากร (Resource Allocation Graph) หากทิศทางของลูกศรชี้จาก 'ทรัพยากร (R1) ไปยัง โปรเซส (P1)' หมายถึงอะไร?",
      options: [
        "โปรเซส P1 กำลังร้องขอเพื่อใช้งานทรัพยากร R1",
        "ทรัพยากร R1 ได้รับการจัดสรร (Allocated) และกำลังถูกถือครองโดยโปรเซส P1",
        "เกิด Deadlock ระหว่าง R1 และ P1 เรียบร้อยแล้ว",
        "โปรเซส P1 ทำงานเสร็จและทำการคืนทรัพยากร R1 ให้ระบบแล้ว"
      ],
      correct: 1,
      explanation: "ลูกศรชี้จาก Resource (R) -> Process (P) คือ Assignment Edge หมายถึงทรัพยากรชิ้นนั้นถูกครอบครองอยู่ ส่วนลูกศรจาก Process (P) -> Resource (R) คือ Request Edge หมายถึงการร้องขอ"
    },
    {
      question: "4. อัลกอริทึมของนายธนาคาร (Banker's Algorithm) ถูกใช้เพื่อวัตถุประสงค์ใดในการแก้ปัญหา Deadlock?",
      options: [
        "หลีกเลี่ยงการเกิด Deadlock (Deadlock Avoidance) โดยวิเคราะห์ว่าการจัดสรรจะทำให้ระบบปลอดภัย (Safe State) หรือไม่",
        "ป้องกันการเกิด Deadlock (Deadlock Prevention) โดยทำลายเงื่อนไขใดเงื่อนไขหนึ่งใน 4 ข้อ",
        "การกู้คืนระบบหลังเกิด Deadlock (Deadlock Recovery) โดยสั่งให้โปรเซสรีสตาร์ต",
        "การตรวจจับ Deadlock (Deadlock Detection) หลังจากระบบเกิดการค้างไปแล้ว"
      ],
      correct: 0,
      explanation: "Banker's Algorithm เป็นอัลกอริทึมที่ใช้วิเคราะห์การร้องขอทรัพยากรของแต่ละโปรเซสแบบไดนามิก เพื่อพิจารณาและหลีกเลี่ยง (Avoidance) การเกิด Deadlock โดยไม่ปล่อยให้ระบบเข้าไปอยู่ในสถานะไม่ปลอดภัย (Unsafe State)"
    },
    {
      question: "5. วิธีแก้ไขปัญหา Deadlock แบบ 'Ostrich Algorithm (อัลกอริทึมนกกระจอกเทศ)' ทำงานอย่างไร?",
      options: [
        "สร้างซอฟต์แวร์สแกนหาข้อผิดพลาดตลอดเวลาทำงาน",
        "การปิดกั้นไม่ให้ยูสเซอร์เข้ามาใช้ทรัพยากรพร้อมกัน",
        "เพิกเฉยต่อปัญหา ประหนึ่งว่าไม่มีทางเกิด Deadlock ขึ้น เพื่อไม่ให้เกิดภาระ (Overhead) แก่ระบบ",
        "การปิดเครื่องคอมพิวเตอร์และถอดสายไฟออกทันทีเมื่อตรวจพบปัญหา"
      ],
      correct: 2,
      explanation: "Ostrich Algorithm เป็นวิธีเอาหูไปนาเอาตาไปทำสวน (เหมือนนกกระจอกเทศที่เอาหัวมุดทรายเมื่อภัยมา) เพราะคิดว่าโอกาสเกิด Deadlock นั้นน้อยมาก และการเขียนโค้ดป้องกันมันทำให้ระบบทำงานช้าลง จึงเลือกเพิกเฉยและแก้ปัญหาโดยการรีบูตเมื่อมันเกิดขึ้นจริง"
    }
  ];

  let currentQuestionIndex = 0;
  let quizScore = 0;
  let hasAnswered = false;

  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const quizProgressEl = document.getElementById('quiz-progress-bar');
  const quizProgressTextEl = document.getElementById('quiz-progress-text');
  const quizContainerEl = document.getElementById('quiz-container');

  if (!quizQuestionEl) return;

  function loadQuestion() {
    hasAnswered = false;
    quizFeedbackEl.className = 'quiz-feedback';
    quizFeedbackEl.innerHTML = '';
    
    // Update progress
    const progressPercent = (currentQuestionIndex / quizData.length) * 100;
    quizProgressEl.style.width = `${progressPercent}%`;
    quizProgressTextEl.textContent = `ข้อที่ ${currentQuestionIndex + 1} จากทั้งหมด ${quizData.length}`;

    const q = quizData[currentQuestionIndex];
    quizQuestionEl.textContent = q.question;

    quizOptionsEl.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const button = document.createElement('button');
      button.className = 'quiz-option';
      
      const letter = String.fromCharCode(65 + idx); // A, B, C, D
      button.innerHTML = `
        <span class="quiz-option-letter">${letter}</span>
        <span class="quiz-option-text">${opt}</span>
      `;

      button.addEventListener('click', () => selectOption(idx, button));
      quizOptionsEl.appendChild(button);
    });
  }

  function selectOption(selectedIdx, buttonEl) {
    if (hasAnswered) return;
    hasAnswered = true;

    const q = quizData[currentQuestionIndex];
    const optionButtons = quizOptionsEl.querySelectorAll('.quiz-option');

    // Disable all options
    optionButtons.forEach(btn => btn.classList.add('disabled'));

    if (selectedIdx === q.correct) {
      // Correct answer
      buttonEl.classList.add('correct');
      quizScore++;
      
      quizFeedbackEl.className = 'quiz-feedback status-ok show';
      quizFeedbackEl.innerHTML = `
        <div class="quiz-feedback-title">🎉 ถูกต้อง!</div>
        <p>${q.explanation}</p>
        <button class="btn btn-primary" id="btn-next-question" style="margin-top: 15px; padding: 10px 20px;">
          ${currentQuestionIndex === quizData.length - 1 ? 'ดูผลคะแนน' : 'ถัดไป'}
        </button>
      `;
    } else {
      // Incorrect answer
      buttonEl.classList.add('wrong');
      
      // Highlight the correct answer
      optionButtons[q.correct].classList.add('correct');
      
      quizFeedbackEl.className = 'quiz-feedback status-deadlock show';
      quizFeedbackEl.innerHTML = `
        <div class="quiz-feedback-title">❌ ยังไม่ถูกนะ...</div>
        <p><strong>คำอธิบาย:</strong> ${q.explanation}</p>
        <button class="btn btn-primary" id="btn-next-question" style="margin-top: 15px; padding: 10px 20px;">
          ${currentQuestionIndex === quizData.length - 1 ? 'ดูผลคะแนน' : 'ถัดไป'}
        </button>
      `;
    }

    document.getElementById('btn-next-question').addEventListener('click', () => {
      currentQuestionIndex++;
      if (currentQuestionIndex < quizData.length) {
        loadQuestion();
      } else {
        showResults();
      }
    });
  }

  function showResults() {
    quizProgressEl.style.width = '100%';
    quizContainerEl.innerHTML = `
      <div class="quiz-result-panel" style="animation: fadeIn 0.6s ease;">
        <div class="overlay-icon">🎓</div>
        <h2 class="section-title">สรุปผลการเรียนรู้</h2>
        <p style="margin-bottom:10px;">ขอบคุณที่ร่วมศึกษาและทำแบบทดสอบเรื่อง วงจรอับ (Deadlock)</p>
        
        <div class="quiz-score-circle">
          <span class="quiz-score-value">${quizScore}</span>
          <span class="quiz-score-max">/ ${quizData.length} คะแนน</span>
        </div>

        <p style="max-width: 500px; font-size:1.1rem; color:var(--text-muted);">
          ${quizScore === quizData.length 
            ? '🏆 สุดยอดมาก! คุณมีความเข้าใจในเรื่องวงจรอับและสภาวะการจัดสรรทรัพยากรของ OS ได้อย่างสมบูรณ์แบบ!' 
            : quizScore >= 3 
            ? '✨ ยอดเยี่ยม! คุณเข้าใจแนวคิดหลักๆ ของวงจรอับได้ค่อนข้างดีทีเดียว สามารถนำความรู้นี้ไปต่อยอดได้ครับ' 
            : '📚 พยายามอีกนิดนะ! ลองกลับไปทบทวนเนื้อหา แผนภาพ RAG และการแก้ปัญหา เพื่อทำคะแนนให้ดียิ่งขึ้นในครั้งหน้า'}
        </p>

        <button class="btn btn-primary" id="btn-restart-quiz" style="margin-top: 15px;">ทำแบบทดสอบอีกครั้ง</button>
      </div>
    `;

    document.getElementById('btn-restart-quiz').addEventListener('click', () => {
      currentQuestionIndex = 0;
      quizScore = 0;
      // Re-render baseline HTML since we overwrote the container
      quizContainerEl.innerHTML = `
        <div class="quiz-progress-bar-container">
          <div class="quiz-progress-bar" id="quiz-progress-bar"></div>
        </div>
        <div class="quiz-header">
          <span id="quiz-progress-text">ข้อที่ 1 จาก 5</span>
          <span>แบบทดสอบความเข้าใจ</span>
        </div>
        <div class="quiz-question" id="quiz-question"></div>
        <div class="quiz-options" id="quiz-options"></div>
        <div class="quiz-feedback" id="quiz-feedback"></div>
      `;
      // Re-query elements and run
      initQuiz();
    });
  }

  // Load first question
  loadQuestion();
}
