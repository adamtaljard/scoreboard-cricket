document.addEventListener('DOMContentLoaded', () => {
    // Single mode: no toggle; CSS controls visibility globally
    const channel = new BroadcastChannel('cricket_scoreboard');
    const connEl = document.getElementById('conn-status');
    try {
        channel.postMessage({ action: 'hello' });
    } catch (_) {}
    // Track scoreboard state to detect end of over
    let lastOversSeen = 0;
    let lastBallsSeen = 0;
    let stateInitialized = false;

    // Helper to open the Select Bowler modal
    let midOverBowlerChange = false;
    let correctBowlerThisOver = false;
    function openSelectBowlerModal() {
        const sbowModal = document.getElementById('select-bowler-modal');
        const sbowRosterSelect = document.getElementById('select-bowler-roster');
        const sbowNameInput = document.getElementById('select-bowler-name');
        const bowlingSide = currentBattingSide === 'host' ? 'visitor' : 'host';
        const lastKey = `lastBowlerName:${bowlingSide}`;
        let last = '';
        try { last = localStorage.getItem(lastKey) || ''; } catch {}
        const roster = readRoster(bowlingSide);
        if (sbowRosterSelect) {
            sbowRosterSelect.innerHTML = '<option value="">-- Select from roster --</option>' +
                (Array.isArray(roster) ? roster.map((name, idx) => {
                    const disabled = name === last ? ' disabled' : '';
                    return `<option value="${idx}"${disabled}>${idx+1}. ${name}</option>`;
                }).join('') : '');
            sbowRosterSelect.value = '';
        }
        if (sbowNameInput) sbowNameInput.value = '';
        if (sbowModal) {
            sbowModal.classList.remove('hidden');
            // default focus to roster select
            if (sbowRosterSelect) sbowRosterSelect.focus();
        }
    }

    channel.onmessage = (event) => {
        const { action, value } = event.data || {};
        if (action === 'hello-ack') {
            if (connEl) {
                connEl.textContent = 'Connected';
                connEl.classList.remove('muted');
                connEl.classList.add('success');
            }
        } else if (action === 'stateUpdate') {
            // Initialize state tracking
            if (!stateInitialized && value) {
                lastOversSeen = value.overs ?? 0;
                lastBallsSeen = value.balls ?? 0;
                stateInitialized = true;
            }
            const strikeEl = document.getElementById('strike-status');
            if (strikeEl && value) {
                const who = value.activeBatsman === 'A' ? (value.batsmanAName || 'A') : (value.batsmanBName || 'B');
                strikeEl.textContent = `Strike: ${who}`;
                strikeEl.classList.remove('muted');
                strikeEl.classList.add('success');
            }
            // Optional: highlight the on-strike input
            const aInput = document.getElementById('player-batsman-a');
            const bInput = document.getElementById('player-batsman-b');
            [aInput, bInput].forEach(el => el && el.classList.remove('on-strike'));
            if (value?.activeBatsman === 'A' && aInput) aInput.classList.add('on-strike');
            if (value?.activeBatsman === 'B' && bInput) bInput.classList.add('on-strike');
            // Track current active batsman for wicket replacement default
            currentActiveBatsman = value?.activeBatsman || currentActiveBatsman;

            // Sync batting side from scoreboard; if it changes, reset summary for new innings
            if (typeof value?.battingSide === 'string' && value.battingSide !== currentBattingSide) {
                currentBattingSide = value.battingSide;
                if (typeof renderPlayerSelects === 'function') renderPlayerSelects();
                // Reset local summary/over chips and balls faced for new innings
                localHistory.length = 0;
                local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
                batsmenBalls.A = 0;
                batsmenBalls.B = 0;
                renderOverChips();
                updateSummaryUI();
            }

            // Render batting table: names/runs from scoreboard, balls from scoreboard
            const aNameEl = document.getElementById('bat-a-name-display');
            const bNameEl = document.getElementById('bat-b-name-display');
            const aRunsEl = document.getElementById('bat-a-runs');
            const bRunsEl = document.getElementById('bat-b-runs');
            const aBallsEl = document.getElementById('bat-a-balls');
            const bBallsEl = document.getElementById('bat-b-balls');
            const rowA = document.getElementById('bat-row-a');
            const rowB = document.getElementById('bat-row-b');
            if (aNameEl) aNameEl.textContent = value?.batsmanAName || 'Batsman A';
            if (bNameEl) bNameEl.textContent = value?.batsmanBName || 'Batsman B';
            if (aRunsEl) aRunsEl.textContent = String(value?.teamAScore ?? 0);
            if (bRunsEl) bRunsEl.textContent = String(value?.teamBScore ?? 0);
            if (typeof value?.batsmanABalls === 'number') batsmenBalls.A = value.batsmanABalls;
            if (typeof value?.batsmanBBalls === 'number') batsmenBalls.B = value.batsmanBBalls;
            if (aBallsEl) aBallsEl.textContent = String(batsmenBalls.A);
            if (bBallsEl) bBallsEl.textContent = String(batsmenBalls.B);
            [rowA, rowB].forEach(r => r && r.classList.remove('strike'));
            if (value?.activeBatsman === 'A' && rowA) rowA.classList.add('strike');
            if (value?.activeBatsman === 'B' && rowB) rowB.classList.add('strike');

            // After each completed over, prompt for bowler selection via modal
            if (stateInitialized && typeof value?.overs === 'number' && typeof value?.balls === 'number') {
                const overEnded = value.balls === 0 && value.overs > lastOversSeen;
                if (overEnded) {
                    openSelectBowlerModal();
                }
                lastOversSeen = value.overs;
                lastBallsSeen = value.balls;
            }
        }
    };

    const on = (id, handler) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', (e) => {
            const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
            const isEditable = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'OPTION';
            if (!isEditable) {
                e.preventDefault();
            }
            e.stopPropagation();
            handler(e);
        });
    };

    // Toast helper for quick feedback
    const showToast = (msg) => {
        const toastEl = document.getElementById('toast');
        if (!toastEl) return;
        toastEl.textContent = msg;
        toastEl.classList.remove('hidden');
        toastEl.classList.add('show');
        setTimeout(() => { toastEl.classList.remove('show'); toastEl.classList.add('hidden'); }, 1800);
    };

    // Advanced settings storage helpers
    const SETTINGS_KEY = 'cricketRemoteSettingsSimple';
    const readSettings = () => {
        try {
            const raw = localStorage.getItem(SETTINGS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch { return {}; }
    };
    const writeSettings = (settings) => {
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
    };

    // Batting roster storage helpers for both teams
    const ROSTER_KEY_HOST = 'cricketRosterHost';
    const ROSTER_KEY_VISITOR = 'cricketRosterVisitor';
    const defaultRoster = Array.from({ length: 11 }, (_, i) => `Bat ${i + 1}`);
    const readRoster = (side = 'host') => {
        const key = side === 'visitor' ? ROSTER_KEY_VISITOR : ROSTER_KEY_HOST;
        try {
            const raw = localStorage.getItem(key);
            const arr = raw ? JSON.parse(raw) : defaultRoster.slice();
            if (!Array.isArray(arr) || arr.length < 11) return defaultRoster.slice();
            return arr.slice(0, 11);
        } catch { return defaultRoster.slice(); }
    };
    const writeRoster = (side = 'host', arr) => {
        const key = side === 'visitor' ? ROSTER_KEY_VISITOR : ROSTER_KEY_HOST;
        try { localStorage.setItem(key, JSON.stringify((arr || defaultRoster).slice(0, 11))); } catch {}
    };

    // Pending ball state to emulate live scoring
    let pendingBall = {
        runs: 0,         // off the bat
        byes: 0,
        legByes: 0,
        wides: 0,        // count of wides
        noBall: false,   // boolean for a single no-ball extra
        wicket: false,
        wicketType: 'none'
    };

    const resetPendingBall = () => {
        pendingBall = { runs: 0, byes: 0, legByes: 0, wides: 0, noBall: false, wicket: false, wicketType: 'none' };
    };

    // Local summary/over tracking for remote UI
    const localHistory = [];
    let local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
    // Track current striker and local balls faced (runs come from scoreboard)
    let currentActiveBatsman = 'A';
    const batsmenBalls = { A: 0, B: 0 };
    const els = {
        summaryTotal: document.getElementById('summary-total'),
        summaryWkts: document.getElementById('summary-wkts'),
        summaryOvers: document.getElementById('summary-overs'),
        summaryCrr: document.getElementById('summary-crr'),
        overChips: document.getElementById('over-chips')
    };

    const saveLocalSnapshot = () => {
        localHistory.push(JSON.parse(JSON.stringify(local)));
    };
    const restoreLocalSnapshot = () => {
        const prev = localHistory.pop();
        if (prev) {
            local = prev;
            renderOverChips();
            updateSummaryUI();
        }
    };

    const updateSummaryUI = () => {
        if (els.summaryTotal) els.summaryTotal.textContent = local.total;
        if (els.summaryWkts) els.summaryWkts.textContent = local.wickets;
        if (els.summaryOvers) els.summaryOvers.textContent = `${local.overs}.${local.balls}`;
        const oversFloat = local.overs + (local.balls / 6);
        const crr = oversFloat > 0 ? (local.total / oversFloat) : 0;
        if (els.summaryCrr) els.summaryCrr.textContent = crr.toFixed(2);
    };

    const renderOverChips = () => {
        if (!els.overChips) return;
        els.overChips.innerHTML = '';
        local.chips.forEach(chip => {
            const span = document.createElement('span');
            span.className = `chip-ball ${chip.kind || ''}`.trim();
            span.textContent = chip.text;
            if (chip.title) span.title = chip.title;
            if (chip.aria) span.setAttribute('aria-label', chip.aria);
            els.overChips.appendChild(span);
        });
    };

    const addLegalBall = () => {
        local.balls += 1;
        if (local.balls >= 6) {
            local.balls = 0;
            local.overs += 1;
            local.chips = [];
        }
    };

    const addDeliveryLocal = (evt) => {
        // Mirror scoreboard logic approximately
        const wides = evt.wides || 0;
        const noBall = !!evt.noBall;
        const runs = evt.runs || 0;
        const byes = evt.byes || 0;
        const legByes = evt.legByes || 0;
        const wicket = !!evt.wicket;

        saveLocalSnapshot();

        let legalBallAdded = false;

        if (wides > 0) {
            local.total += wides;
            const text = `wd${wides>1?`×${wides}`:''}`;
            const title = wides > 1 ? `Wides ×${wides}` : 'Wide';
            local.chips.push({ text, kind: 'wide', title, aria: title });
        }

        if (noBall) {
            local.total += 1;
            if (runs > 0) {
                local.total += runs;
                const title = `No ball + ${runs} runs`;
                local.chips.push({ text: `nb+${runs}`, kind: 'no-ball', title, aria: title });
            } else {
                const title = 'No ball';
                local.chips.push({ text: 'nb', kind: 'no-ball', title, aria: title });
            }
        }

        const extrasRuns = byes + legByes;
        if (extrasRuns > 0) {
            local.total += extrasRuns;
            if (byes > 0) {
                const title = `Byes ${byes}`;
                local.chips.push({ text: `${byes}b`, kind: 'byes', title, aria: title });
            } else if (legByes > 0) {
                const title = `Leg byes ${legByes}`;
                local.chips.push({ text: `${legByes}lb`, kind: 'leg-byes', title, aria: title });
            }
            addLegalBall();
            legalBallAdded = true;
        }

        // Only treat as a legal run/dot when there are no extras
        const isLegalRunBall = !noBall && wides === 0 && extrasRuns === 0;
        if (isLegalRunBall) {
            if (runs > 0) {
                local.total += runs;
                const kind = runs >= 4 ? 'boundary' : 'run';
                const title = runs >= 4 ? (runs === 6 ? 'Six' : 'Boundary 4') : `Runs ${runs}`;
                local.chips.push({ text: `${runs}`, kind, title, aria: title });
            } else {
                const title = 'Dot ball';
                local.chips.push({ text: '0', kind: 'dot', title, aria: title });
            }
            addLegalBall();
            legalBallAdded = true;
        }

        if (wicket) {
            if (!legalBallAdded && !noBall && wides === 0) {
                addLegalBall();
            }
            local.wickets += 1;
            const title = 'Wicket';
            local.chips.push({ text: 'W', kind: 'wicket', title, aria: title });
        }

        // Balls faced are tracked on the scoreboard and synced via broadcast

        renderOverChips();
        updateSummaryUI();
    };

    // Helpers to clamp non-negative integers
    const clampNonNegative = (n) => (n < 0 ? 0 : n);

    // (Handlers consolidated below to avoid duplicate bindings)

    // Wicket type select retained; toggle removed

    // Dot ball quick action: deliver a legal ball with zero runs
    on('dot-ball-plus', () => {
        pendingBall = { runs: 0, byes: 0, legByes: 0, wides: 0, noBall: false, wicket: false, wicketType: 'none' };
        deliverAndReset();
    });

    // Runs quick add
    on('runs-plus', () => { pendingBall.runs += 1; });
    on('fours-plus', () => { pendingBall.runs += 4; });
    on('sixes-plus', () => { pendingBall.runs += 6; });

    // Helpers to set runs respecting extras flags
    const applyRuns = (n) => {
        const isWide = document.getElementById('extra-wide')?.checked || false;
        const isNoBall = document.getElementById('extra-no-ball')?.checked || false;
        const isByes = document.getElementById('extra-byes')?.checked || false;
        const isLegByes = document.getElementById('extra-leg-byes')?.checked || false;

        // Reset composition
        pendingBall.runs = 0;
        pendingBall.byes = 0;
        pendingBall.legByes = 0;
        pendingBall.wides = 0;

        if (document.getElementById('extra-wicket')?.checked) {
            pendingBall.wicket = true;
        }

        // Wide: treat as wides only; keypad value sets wides count minimally (1)
        if (isWide) {
            pendingBall.wides = Math.max(1, n); // allow multi-wide if user taps >1
            pendingBall.noBall = false; // cannot be both in this simple UI
            return;
        }

        // No-ball: extra 1 plus runs off bat allowed
        pendingBall.noBall = isNoBall;

        if (isByes && !isLegByes) {
            pendingBall.byes = n;
        } else if (isLegByes) {
            pendingBall.legByes = n;
        } else {
            pendingBall.runs = n;
        }
    };

    // Track current batting side for roster defaults
    let currentBattingSide = 'host';

    // Helper: deliver current pending ball and reset + clear toggles
    let deferredWicketEvt = null;
    const deliverAndReset = () => {
        const evt = { ...pendingBall };
        // If this is a run-out, prompt first to decide which batter is out,
        // then send the delivery with outBatsman attached from the modal.
        if (evt.wicket && evt.wicketType === 'runout') {
            deferredWicketEvt = evt;
            nbOpen();
            resetPendingBall();
            ['extra-wide','extra-no-ball','extra-byes','extra-leg-byes','extra-wicket'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.checked = false;
            });
            return;
        }
        // Normal flow: send immediately
        channel.postMessage({ action: 'deliverBall', value: evt });
        addDeliveryLocal(evt);
        if (evt.wicket) nbOpen();
        resetPendingBall();
        ['extra-wide','extra-no-ball','extra-byes','extra-leg-byes','extra-wicket'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = false;
        });
    };

    // Direct run set (stumps/cricclubs style keypad) -> auto-complete
    on('runs-set-0', () => { applyRuns(0); deliverAndReset(); });
    on('runs-set-1', () => { applyRuns(1); deliverAndReset(); });
    on('runs-set-2', () => { applyRuns(2); deliverAndReset(); });
    on('runs-set-3', () => { applyRuns(3); deliverAndReset(); });
    on('runs-set-4', () => { applyRuns(4); deliverAndReset(); });
    on('runs-set-5', () => { applyRuns(5); deliverAndReset(); });
    on('runs-set-6', () => { applyRuns(6); deliverAndReset(); });

    // Extras
    on('byes-plus', () => { pendingBall.byes += 1; });
    on('leg-byes-plus', () => { pendingBall.legByes += 1; });
    on('wides-plus', () => { pendingBall.wides += 1; });
    on('no-ball-plus', () => { pendingBall.noBall = true; });

    // Decrements if needed
    on('runs-minus', () => { pendingBall.runs = Math.max(0, pendingBall.runs - 1); });
    on('byes-minus', () => { pendingBall.byes = Math.max(0, pendingBall.byes - 1); });
    on('leg-byes-minus', () => { pendingBall.legByes = Math.max(0, pendingBall.legByes - 1); });
    on('wides-minus', () => { pendingBall.wides = Math.max(0, pendingBall.wides - 1); });
    on('no-ball-minus', () => { pendingBall.noBall = false; });

    // Remove duplicate dot-ball composition reset (handled above)

    // Wicket toggle removed; keep type sync if select changes
    const wicketTypeEl = document.getElementById('wicket-type');
    if (wicketTypeEl) {
        wicketTypeEl.addEventListener('change', (e) => {
            pendingBall.wicketType = e.target.value || 'none';
        });
    }

    // Complete the pending ball -> send to scoreboard and update local
    on('complete-pending-ball', () => {
        const evt = { ...pendingBall };
        channel.postMessage({ action: 'deliverBall', value: evt });
        addDeliveryLocal(evt);
        if (evt.wicket) nbOpen();
        resetPendingBall();
    });

    // Undo last ball
    on('undo-previous-ball', () => {
        channel.postMessage({ action: 'undoLastBall' });
        restoreLocalSnapshot();
        resetPendingBall();
        ['extra-wide','extra-no-ball','extra-byes','extra-leg-byes','extra-wicket'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.checked = false;
        });
    });

    // End over
    on('end-over', () => {
        channel.postMessage({ action: 'endOver' });
        if (local.balls > 0) {
            local.balls = 0;
            local.overs += 1;
            local.chips = [];
            renderOverChips();
            updateSummaryUI();
        }
    });

    // Change strike (support both legacy and current button ids)
    on('change-strike', () => channel.postMessage({ action: 'toggleStrike' }));
    on('swap-strike-btn', () => channel.postMessage({ action: 'toggleStrike' }));

    // Names display toggle
    on('names-display', () => channel.postMessage({ action: 'toggleNamesDisplay' }));

    // Advanced settings modal wiring
    const advModal = document.getElementById('advanced-modal');
    const advMaxOvers = document.getElementById('adv-max-overs');
    const advMaxWickets = document.getElementById('adv-max-wickets');
    const advTeam1 = document.getElementById('adv-team1');
    const advTeam2 = document.getElementById('adv-team2');

    const openAdvanced = () => {
        const s = readSettings();
        if (advMaxOvers) advMaxOvers.value = s.maxOvers ?? '';
        if (advMaxWickets) advMaxWickets.value = s.maxWickets ?? '';
        if (advTeam1) advTeam1.value = s.team1Name ?? '';
        if (advTeam2) advTeam2.value = s.team2Name ?? '';
        advModal && advModal.classList.remove('hidden');
    };
    const closeAdvanced = () => { advModal && advModal.classList.add('hidden'); };

    on('advanced-settings', openAdvanced);
    on('adv-cancel', closeAdvanced);
    on('adv-save', () => {
        const s = readSettings();
        const next = {
            ...s,
            maxOvers: advMaxOvers?.value ? parseInt(advMaxOvers.value, 10) : s.maxOvers,
            maxWickets: advMaxWickets?.value ? parseInt(advMaxWickets.value, 10) : s.maxWickets,
            team1Name: advTeam1?.value ?? s.team1Name,
            team2Name: advTeam2?.value ?? s.team2Name,
        };
        writeSettings(next);
        const oversInput = document.getElementById('overs-input');
        if (oversInput && next.maxOvers) oversInput.value = String(next.maxOvers);
        closeAdvanced();
    });

    // Names: set batsmen names
    on('set-batsman-a-name', () => {
        const name = (document.getElementById('batsman-a-name-input')?.value || '').trim();
        channel.postMessage({ action: 'setBatsmanAName', value: { name } });
    });
    on('set-batsman-b-name', () => {
        const name = (document.getElementById('batsman-b-name-input')?.value || '').trim();
        channel.postMessage({ action: 'setBatsmanBName', value: { name } });
    });

    // Innings management
    on('switch-batting-team', () => {
        channel.postMessage({ action: 'switchInnings' });
        // Toggle local batting side and refresh roster-backed selects
        currentBattingSide = currentBattingSide === 'host' ? 'visitor' : 'host';
        if (typeof renderPlayerSelects === 'function') renderPlayerSelects();
        local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
        batsmenBalls.A = 0; batsmenBalls.B = 0;
        renderOverChips();
        updateSummaryUI();
    });
    // Start second innings directly from remote
    on('start-second-innings', () => {
        channel.postMessage({ action: 'resumeInnings' });
        // Reset local summary/over chips and balls faced
        local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
        batsmenBalls.A = 0; batsmenBalls.B = 0;
        renderOverChips();
        updateSummaryUI();
        // Re-render player selects for flipped batting side
        if (typeof renderPlayerSelects === 'function') renderPlayerSelects();
    });
    on('innings-plus', () => {
        channel.postMessage({ action: 'setTarget' });
        local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
        batsmenBalls.A = 0; batsmenBalls.B = 0;
        renderOverChips();
        updateSummaryUI();
    });
    on('innings-minus', () => {
        channel.postMessage({ action: 'clearTarget' });
    });

    // Reset only the pending ball composition (no message to scoreboard)
    on('reset-pending-ball', () => resetPendingBall());

    // Match setup: Start match resets the scoreboard and stores local metadata
    on('start-match', () => {
        const host = (document.getElementById('host-team')?.value || '').trim();
        const visitor = (document.getElementById('visitor-team')?.value || '').trim();
        const tossWon = document.querySelector('input[name="toss-won"]:checked')?.value || 'host';
        const optedTo = document.querySelector('input[name="opted-to"]:checked')?.value || 'bat';
        const overs = parseInt(document.getElementById('overs-input')?.value || '0', 10) || 0;
        const advOvers = parseInt(document.getElementById('adv-max-overs')?.value || '0', 10) || 0;
        const advWickets = parseInt(document.getElementById('adv-max-wickets')?.value || '0', 10) || 0;
        const inningsPerSide = parseInt(document.getElementById('innings-per-side')?.value || '1', 10) || 1;

        // Persist locally for convenience
        try {
            const meta = { host, visitor, tossWon, optedTo, overs };
            localStorage.setItem('matchSetupMeta', JSON.stringify(meta));
        } catch {}

        // Compute batting first side
        const battingFirst = (tossWon === 'host' && optedTo === 'bat') || (tossWon === 'visitor' && optedTo === 'bowl') ? 'host' : 'visitor';
        currentBattingSide = battingFirst;

        // Send team names and batting-first to scoreboard
        channel.postMessage({ action: 'setTeamNames', value: { host, visitor, battingFirst } });

        // Send match configuration to scoreboard
        const maxOvers = advOvers > 0 ? advOvers : overs;
        const maxWickets = advWickets > 0 ? advWickets : 10;
        channel.postMessage({ action: 'updateSettings', value: { maxOvers, maxWickets, inningsPerSide } });

        // Reset the scoreboard state and local tracking
        channel.postMessage({ action: 'resetMatch' });
        localHistory.length = 0;
        local = { total: 0, wickets: 0, overs: 0, balls: 0, chips: [] };
        batsmenBalls.A = 0; batsmenBalls.B = 0;
        renderOverChips();
        updateSummaryUI();
    });

    // Players panel wiring: roster selects and swap strike (typed inputs removed)
    const batter1Sel = document.getElementById('batter1');
    const batter2Sel = document.getElementById('batter2');
    const bowlerSel = document.getElementById('bowler');
    const setPlayersBtn = document.getElementById('set-players');
    const setBowlerBtn = document.getElementById('set-bowler-btn');
    // Explicit Set Bowler button opens Select Bowler modal
    if (setBowlerBtn) {
        setBowlerBtn.addEventListener('click', () => {
            midOverBowlerChange = false;
            correctBowlerThisOver = false;
            openSelectBowlerModal();
        });
    }
    const changeMidBtn = document.getElementById('change-bowler-mid');
    if (changeMidBtn) {
        changeMidBtn.addEventListener('click', () => {
            midOverBowlerChange = true;
            correctBowlerThisOver = false;
            openSelectBowlerModal();
        });
    }
    const correctBowBtn = document.getElementById('correct-bowler-btn');
    if (correctBowBtn) {
        correctBowBtn.addEventListener('click', () => {
            midOverBowlerChange = false;
            correctBowlerThisOver = true;
            openSelectBowlerModal();
        });
    }
    // Populate batter/bowler selects from current team rosters
    const renderPlayerSelects = () => {
        if (!batter1Sel && !batter2Sel && !bowlerSel) return;
        const battingRoster = readRoster(currentBattingSide);
        const bowlingSide = currentBattingSide === 'host' ? 'visitor' : 'host';
        const bowlingRoster = readRoster(bowlingSide);
        const toOptions = (arr, placeholder = '-- Select --') => `<option value="">${placeholder}</option>` + arr.map((name, idx) => `<option value="${idx}">${idx+1}. ${name}</option>`).join('');
        if (batter1Sel) { batter1Sel.innerHTML = toOptions(battingRoster); batter1Sel.value = ''; }
        if (batter2Sel) { batter2Sel.innerHTML = toOptions(battingRoster); batter2Sel.value = ''; }
        // Only override existing bowler dropdown options if a bowling roster exists
        if (bowlerSel) {
            if (bowlingRoster && bowlingRoster.length > 0) {
                bowlerSel.innerHTML = toOptions(bowlingRoster, '-- Choose Bowler --');
                bowlerSel.value = '';
            }
        }
    };
    renderPlayerSelects();

    // Apply selected players from roster selects
    if (setPlayersBtn) {
        setPlayersBtn.addEventListener('click', () => {
            const battingRoster = readRoster(currentBattingSide);
            const bowlingSide = currentBattingSide === 'host' ? 'visitor' : 'host';
            const bowlingRoster = readRoster(bowlingSide);
            const b1Idx = batter1Sel && batter1Sel.value !== '' ? parseInt(batter1Sel.value, 10) : null;
            const b2Idx = batter2Sel && batter2Sel.value !== '' ? parseInt(batter2Sel.value, 10) : null;
            const bowIdx = bowlerSel && bowlerSel.value !== '' ? parseInt(bowlerSel.value, 10) : null;
            if (b1Idx !== null && battingRoster[b1Idx]) channel.postMessage({ action: 'setBatsmanAName', value: { name: battingRoster[b1Idx] } });
            if (b2Idx !== null && battingRoster[b2Idx]) channel.postMessage({ action: 'setBatsmanBName', value: { name: battingRoster[b2Idx] } });
            if (bowIdx !== null && bowlingRoster[bowIdx]) {
                const name = bowlingRoster[bowIdx];
                const lastKey = `lastBowlerName:${bowlingSide}`;
                let last = '';
                try { last = localStorage.getItem(lastKey) || ''; } catch {}
                if (name !== last) {
                    channel.postMessage({ action: 'setBowlerName', value: { name } });
                    try { localStorage.setItem(lastKey, name); } catch {}
                    // optional toast if available
                    const toastEl = document.getElementById('toast');
                    if (toastEl) {
                        toastEl.textContent = `Bowler set: ${name}`;
                        toastEl.classList.remove('hidden');
                        toastEl.classList.add('show');
                        setTimeout(() => { toastEl.classList.remove('show'); toastEl.classList.add('hidden'); }, 1800);
                    }
                } else {
                    const toastEl = document.getElementById('toast');
                    if (toastEl) {
                        toastEl.textContent = 'Cannot set same bowler for consecutive overs';
                        toastEl.classList.remove('hidden');
                        toastEl.classList.add('show');
                        setTimeout(() => { toastEl.classList.remove('show'); toastEl.classList.add('hidden'); }, 1800);
                    }
                }
            }
        });
    }

    // Switch batters button wiring
    on('switch-batters', () => channel.postMessage({ action: 'toggleStrike' }));
    // Removed typed bowler input handling

    // Removed immediate dropdown change for bowler; use Set Players or modal

    // Track active batsman from scoreboard updates (declared above)

    // New Batter modal controls
    const nbModal = document.getElementById('new-batter-modal');
    const nbName = document.getElementById('new-batter-name');
    const nbRosterSelect = document.getElementById('nb-roster-select');
    const nbOpen = () => {
        // Default radio selection based on active batsman
        const defaultOut = currentActiveBatsman;
        const radios = document.querySelectorAll('input[name="out-batter"]');
        radios.forEach(r => { r.checked = (r.value === defaultOut); });
        // populate roster options
        if (nbRosterSelect) {
            const roster = readRoster(currentBattingSide);
            nbRosterSelect.innerHTML = '<option value="">-- Select from roster --</option>' +
                roster.map((name, idx) => `<option value="${idx}">${idx+1}. ${name}</option>`).join('');
            nbRosterSelect.value = '';
        }
        if (nbName) { nbName.value = ''; nbName.focus(); }
        nbModal && nbModal.classList.remove('hidden');
    };
    const nbClose = () => { nbModal && nbModal.classList.add('hidden'); };
    on('new-batter-cancel', nbClose);
    on('new-batter-save', () => {
        let name = (nbName?.value || '').trim();
        if (!name && nbRosterSelect && nbRosterSelect.value !== '') {
            const roster = readRoster(currentBattingSide);
            const idx = parseInt(nbRosterSelect.value, 10);
            name = roster[idx] || name;
        }
        const selected = document.querySelector('input[name="out-batter"]:checked');
        const which = selected?.value || currentActiveBatsman;
        // If we deferred a run-out delivery, send it now with outBatsman
        if (deferredWicketEvt) {
            const evt = { ...deferredWicketEvt, outBatsman: which };
            channel.postMessage({ action: 'deliverBall', value: evt });
            addDeliveryLocal(evt);
            deferredWicketEvt = null;
        }
        if (name) {
            if (which === 'A') channel.postMessage({ action: 'setBatsmanAName', value: { name } });
            else channel.postMessage({ action: 'setBatsmanBName', value: { name } });
        }
        nbClose();
    });

    // Select Batsman modal controls
    const sbModal = document.getElementById('select-batsman-modal');
    const sbRosterSelect = document.getElementById('select-batsman-roster');
    const sbNameInput = document.getElementById('select-batsman-name');
    const sbOpen = () => {
        if (sbRosterSelect) {
            const roster = readRoster(currentBattingSide);
            sbRosterSelect.innerHTML = '<option value="">-- Select from roster --</option>' +
                roster.map((name, idx) => `<option value="${idx}">${idx+1}. ${name}</option>`).join('');
            sbRosterSelect.value = '';
        }
        if (sbNameInput) sbNameInput.value = '';
        sbModal && sbModal.classList.remove('hidden');
    };
    const sbClose = () => { sbModal && sbModal.classList.add('hidden'); };
    on('select-batsman-btn', sbOpen);
    on('select-batsman-cancel', sbClose);
    on('select-batsman-save', () => {
        let name = (sbNameInput?.value || '').trim();
        if (!name && sbRosterSelect && sbRosterSelect.value !== '') {
            const roster = readRoster(currentBattingSide);
            const idx = parseInt(sbRosterSelect.value, 10);
            name = roster[idx] || name;
        }
        const selected = document.querySelector('input[name="assign-batter"]:checked');
        const which = selected?.value || 'A';
        if (name) {
            if (which === 'A') channel.postMessage({ action: 'setBatsmanAName', value: { name } });
            else channel.postMessage({ action: 'setBatsmanBName', value: { name } });
        }
        sbClose();
    });

    // Manage roster modal controls
    const mrModal = document.getElementById('manage-roster-modal');
    const mrGrid = document.getElementById('manage-roster-grid');
    const mrSideHost = document.getElementById('mr-side-host');
    const mrSideVisitor = document.getElementById('mr-side-visitor');
    let mrEditingSide = 'host';
    const renderMrGrid = () => {
        const roster = readRoster(mrEditingSide);
        if (mrGrid) {
            mrGrid.innerHTML = roster.map((name, idx) => `
                <label for="mr-${idx}">Bat ${idx+1}</label>
                <input id="mr-${idx}" type="text" value="${name}" />
            `).join('');
        }
    };
    const mrOpen = () => {
        mrEditingSide = currentBattingSide;
        if (mrSideHost) mrSideHost.checked = mrEditingSide === 'host';
        if (mrSideVisitor) mrSideVisitor.checked = mrEditingSide === 'visitor';
        renderMrGrid();
        mrModal && mrModal.classList.remove('hidden');
    };
    const mrClose = () => { mrModal && mrModal.classList.add('hidden'); };
    on('manage-roster-btn', mrOpen);
    on('manage-roster-cancel', mrClose);
    if (mrSideHost) mrSideHost.addEventListener('change', () => { mrEditingSide = 'host'; renderMrGrid(); });
    if (mrSideVisitor) mrSideVisitor.addEventListener('change', () => { mrEditingSide = 'visitor'; renderMrGrid(); });
    on('manage-roster-save', () => {
        if (!mrGrid) return;
        const inputs = mrGrid.querySelectorAll('input[id^="mr-"]');
        const next = Array.from({ length: 11 }, (_, i) => {
            const el = mrGrid.querySelector(`#mr-${i}`);
            return (el?.value || '').trim() || `Bat ${i+1}`;
        });
        writeRoster(mrEditingSide, next);
        // Refresh any roster selects if those modals are open
        const roster = readRoster(currentBattingSide);
        if (typeof sbRosterSelect !== 'undefined' && sbRosterSelect) {
            sbRosterSelect.innerHTML = '<option value="">-- Select from roster --</option>' +
                roster.map((name, idx) => `<option value="${idx}">${idx+1}. ${name}</option>`).join('');
        }
        if (typeof nbRosterSelect !== 'undefined' && nbRosterSelect) {
            nbRosterSelect.innerHTML = '<option value="">-- Select from roster --</option>' +
                roster.map((name, idx) => `<option value="${idx}">${idx+1}. ${name}</option>`).join('');
        }
        mrClose();
    });
    // Select Bowler modal controls
    const sbowModal = document.getElementById('select-bowler-modal');
    const sbowRosterSelect = document.getElementById('select-bowler-roster');
    const sbowNameInput = document.getElementById('select-bowler-name');
    const closeSelectBowlerModal = () => { sbowModal && sbowModal.classList.add('hidden'); };
    on('select-bowler-cancel', closeSelectBowlerModal);
    on('select-bowler-save', () => {
        const bowlingSide = currentBattingSide === 'host' ? 'visitor' : 'host';
        const roster = readRoster(bowlingSide);
        let name = (sbowNameInput?.value || '').trim();
        // if no typed name, use roster selection
        if (!name && sbowRosterSelect && sbowRosterSelect.value !== '') {
            const idx = parseInt(sbowRosterSelect.value, 10);
            name = roster[idx] || name;
            // reflect selection in main dropdown if present
            if (bowlerSel) bowlerSel.value = String(idx);
        }
        const lastKey = `lastBowlerName:${bowlingSide}`;
        let last = '';
        try { last = localStorage.getItem(lastKey) || ''; } catch {}
        if (name && name !== last) {
            if (correctBowlerThisOver) {
                channel.postMessage({ action: 'correctBowlerAttribution', value: { name } });
            } else {
                const payload = midOverBowlerChange ? { name, midOver: true } : { name };
                channel.postMessage({ action: 'setBowlerName', value: payload });
            }
            try { localStorage.setItem(lastKey, name); } catch {}
            if (correctBowlerThisOver) {
                showToast(`Bowler corrected this over: ${name}`);
            } else {
                showToast(midOverBowlerChange ? `Bowler changed mid-over: ${name}` : `Bowler set: ${name}`);
            }
            midOverBowlerChange = false;
            correctBowlerThisOver = false;
        } else if (name && name === last) {
            showToast('Cannot set same bowler for consecutive overs');
        } else {
            showToast('Please select a bowler');
        }
        closeSelectBowlerModal();
    });

    // Retire Batter modal wiring
    const retireModal = document.getElementById('retire-batter-modal');
    const retireOpen = () => { retireModal && retireModal.classList.remove('hidden'); };
    const retireClose = () => { retireModal && retireModal.classList.add('hidden'); };
    on('retire-batter-cancel', retireClose);
    on('retire-batter-save', () => {
        const whichSel = document.querySelector('input[name="retire-batter-which"]:checked');
        const reasonSel = document.querySelector('input[name="retire-reason"]:checked');
        const which = whichSel?.value || 'A';
        const reason = reasonSel?.value || 'injured';
        channel.postMessage({ action: 'retireBatter', value: { which, reason } });
        showToast(reason === 'injured' ? `Batsman ${which} retired injured` : `Batsman ${which} retired out`);
        retireClose();
    });
    // Expose open from a simple button if present
    const retireBtn = document.getElementById('retire-batter-btn');
    if (retireBtn) retireBtn.addEventListener('click', retireOpen);
});