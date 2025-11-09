class CricketScoreboard {
    constructor() {
        this.initElements();
        this.initDefaults();
        this.setupEventListeners();
        this.setupBroadcastChannel();
    }

    initElements() {
        this.ui = {
            teamABatsmanScore: document.getElementById('team-a-batsman-score'),
            totalScore: document.getElementById('total-score'),
            totalLabel: document.getElementById('total-label'),
            teamBBatsmanScore: document.getElementById('team-b-batsman-score'),
            teamABatsmanName: document.getElementById('team-a-batsman-name'),
            teamBBatsmanName: document.getElementById('team-b-batsman-name'),
            lastWktScore: document.getElementById('last-wkt-score'),
            wicketsTotal: document.getElementById('wickets-total'),
            lastManScore: document.getElementById('last-man-score'),
            firstInnsScore: document.getElementById('first-inns-score'),
            oversTotal: document.getElementById('overs-total'),
            runsReqScore: document.getElementById('runs-req-score'),
            bgColorPicker: document.getElementById('bg-color'),
            textColorPicker: document.getElementById('text-color'),
            fontSizeInput: document.getElementById('font-size'),
            settingsPanel: document.getElementById('settings-panel'),
            bowlerNameDisplay: document.getElementById('bowler-name'),
            bowlerFiguresDisplay: document.getElementById('bowler-figures'),
            bowlerOversDisplay: document.getElementById('bowler-overs'),
            bowlerMaidensDisplay: document.getElementById('bowler-maidens'),
            bowlerEconomyDisplay: document.getElementById('bowler-economy'),
            bowlerDotsDisplay: document.getElementById('bowler-dots'),
            bowlerBoundariesDisplay: document.getElementById('bowler-boundaries'),
            bowlingCard: document.getElementById('bowling-card'),
            namesOverlay: document.getElementById('names-overlay'),
            overlayA: document.getElementById('overlay-batsman-a'),
            overlayB: document.getElementById('overlay-batsman-b'),
            // Innings break overlay elements
            inningsBreakOverlay: document.getElementById('innings-break-overlay'),
            breakSummaryLine: document.getElementById('break-summary-line'),
            breakTargetLine: document.getElementById('break-target-line'),
            startSecondBtn: document.getElementById('start-second-innings-btn'),
            endMatchBtn: document.getElementById('end-match-btn'),
            // Final match summary overlay elements
            matchSummaryOverlay: document.getElementById('match-summary-overlay'),
            matchResultLine: document.getElementById('match-result-line'),
            matchDetailLine: document.getElementById('match-detail-line'),
            matchTopBatterLine: document.getElementById('match-top-batter-line'),
            matchTopBowlerLine: document.getElementById('match-top-bowler-line'),
            closeMatchSummaryBtn: document.getElementById('close-match-summary-btn'),
            resumeMatchBtn: document.getElementById('resume-match-btn'),
            chaseStatusBanner: document.getElementById('chase-status'),
            milestoneToast: document.getElementById('milestone-toast'),
            // New metric blocks
            crrScore: document.getElementById('crr-score'),
            partnershipScore: document.getElementById('partnership-score'),
            rrrScore: document.getElementById('rrr-score'),
            // Batting card container
            battingCard: document.getElementById('batting-card'),
            // Wicket detail overlay elements
            wicketOverlay: document.getElementById('wicket-overlay'),
            wicketPlayerLine: document.getElementById('wicket-player-line'),
            wicketHowLine: document.getElementById('wicket-how-line'),
            wicketBowlerLine: document.getElementById('wicket-bowler-line'),
            wicketScoreLine: document.getElementById('wicket-score-line'),
            closeWicketOverlayBtn: document.getElementById('close-wicket-overlay-btn'),
            // Summary strip elements
            // Figures table elements (batters)
            figStripBatAName: document.getElementById('fig-bat-a-name'),
            figStripBatBName: document.getElementById('fig-bat-b-name'),
            figBatARuns: document.getElementById('fig-bat-a-runs'),
            figBatABalls: document.getElementById('fig-bat-a-balls'),
            figBatAFours: document.getElementById('fig-bat-a-fours'),
            figBatASixes: document.getElementById('fig-bat-a-sixes'),
            figBatASR: document.getElementById('fig-bat-a-sr'),
            figBatBRuns: document.getElementById('fig-bat-b-runs'),
            figBatBBalls: document.getElementById('fig-bat-b-balls'),
            figBatBFours: document.getElementById('fig-bat-b-fours'),
            figBatBSixes: document.getElementById('fig-bat-b-sixes'),
            figBatBSR: document.getElementById('fig-bat-b-sr'),
            // Figures table elements (bowlers)
            figBowler1Name: document.getElementById('fig-bowler-1-name'),
            figBowler1Overs: document.getElementById('fig-bowler-1-overs'),
            figBowler1Maidens: document.getElementById('fig-bowler-1-maidens'),
            figBowler1Runs: document.getElementById('fig-bowler-1-runs'),
            figBowler1Wickets: document.getElementById('fig-bowler-1-wickets'),
            figBowler1Econ: document.getElementById('fig-bowler-1-econ'),
            figBowler2Name: document.getElementById('fig-bowler-2-name'),
            figBowler2Overs: document.getElementById('fig-bowler-2-overs'),
            figBowler2Maidens: document.getElementById('fig-bowler-2-maidens'),
            figBowler2Runs: document.getElementById('fig-bowler-2-runs'),
            figBowler2Wickets: document.getElementById('fig-bowler-2-wickets'),
            figBowler2Econ: document.getElementById('fig-bowler-2-econ'),
            // Match summary per-innings elements
            sumFirstTitle: document.getElementById('sum-first-title'),
            sumFirstLine: document.getElementById('sum-first-line'),
            sumFirstTopBatter: document.getElementById('sum-first-top-batter'),
            sumFirstBestBowler: document.getElementById('sum-first-best-bowler'),
            sumSecondTitle: document.getElementById('sum-second-title'),
            sumSecondLine: document.getElementById('sum-second-line'),
            sumSecondTopBatter: document.getElementById('sum-second-top-batter'),
            sumSecondBestBowler: document.getElementById('sum-second-best-bowler'),
        };
    }

    initDefaults() {
        this.state = {
            teamAScore: 0,
            teamBScore: 0,
            totalScore: 0,
            wickets: 0,
            overs: 0,
            balls: 0,
            lastWicket: '0',
            firstInns: 0,
            runsReq: 0,
            lastMan: '0',
            activeBatsman: 'A',
            batsmanAName: '',
            batsmanBName: '',
            batsmanABalls: 0,
            batsmanBBalls: 0,
            // Per-innings batter stats: name -> { runs, balls }
            batters: {},
            bowlerName: '',
            bowlerStats: {
                runs: 0,
                wickets: 0,
                overs: 0,
                balls: 0,
                maidens: 0,
                overRunsConceded: 0,
                wides: 0,
                noBalls: 0,
                dots: 0,
                fours: 0,
                sixes: 0,
            },
            bowlers: {},
            currentBowlerName: '',
            namesOverlayVisible: false,
            teamHostName: '',
            teamVisitorName: '',
            battingSide: 'host',
            // Match configuration and progression
            maxOvers: 20,
            maxWickets: 10,
            inningsPerSide: 1,
            completedInningsHost: 0,
            completedInningsVisitor: 0,
            matchComplete: false,
            // Innings break / match summary
            breakActive: false,
            firstInnsOvers: 0,
            firstInnsBalls: 0,
            firstInnsWickets: 0,
            firstInningsSide: '',
            matchResultText: '',
            matchResultDetail: '',
            // Per-innings summary texts
            firstInnsTopBatterText: '',
            firstInnsBestBowlerText: '',
            secondInnsTopBatterText: '',
            secondInnsBestBowlerText: '',
            // Wicket detail overlay state
            wicketOverlayVisible: false,
            wicketPlayerText: '',
            wicketHowText: '',
            wicketBowlerText: '',
            wicketScoreText: '',
            // Attribution correction baseline for current over
            currentOverBowlerBaseline: null,
            currentOverBaselineName: '',
        };
        this.history = [];
        this.updateDisplay();
    }

    setupEventListeners() {
        // Overlay buttons
        if (this.ui.startSecondBtn) {
            this.ui.startSecondBtn.addEventListener('click', () => this.resumeInnings());
        }
        if (this.ui.endMatchBtn) {
            this.ui.endMatchBtn.addEventListener('click', () => this.endMatchNow());
        }
        if (this.ui.closeMatchSummaryBtn) {
            this.ui.closeMatchSummaryBtn.addEventListener('click', () => this.hideMatchSummary());
        }
        if (this.ui.resumeMatchBtn) {
            // Resume simply hides the summary overlay (keeps matchComplete true)
            this.ui.resumeMatchBtn.addEventListener('click', () => this.hideMatchSummary());
        }
        if (this.ui.closeWicketOverlayBtn) {
            this.ui.closeWicketOverlayBtn.addEventListener('click', () => this.hideWicketOverlay());
        }
    }

    setupBroadcastChannel() {
        this.channel = new BroadcastChannel('cricket_scoreboard');
        this.channel.onmessage = (event) => this.handleRemoteMessage(event.data);
    }

    broadcastState() {
        if (!this.channel) return;
        const payload = {
            activeBatsman: this.state.activeBatsman,
            batsmanAName: this.state.batsmanAName,
            batsmanBName: this.state.batsmanBName,
            batsmanABalls: this.state.batsmanABalls,
            batsmanBBalls: this.state.batsmanBBalls,
            teamAScore: this.state.teamAScore,
            teamBScore: this.state.teamBScore,
            totalScore: this.state.totalScore,
            overs: this.state.overs,
            balls: this.state.balls,
            battingSide: this.state.battingSide,
        };
        try {
            this.channel.postMessage({ action: 'stateUpdate', value: payload });
        } catch (_) {}
    }

    handleRemoteMessage(data) {
        const { action, value } = data;
        switch (action) {
            case 'hello':
                // Respond to connectivity check
                this.channel.postMessage({ action: 'hello-ack', value: { ok: true } });
                break;
            case 'updateSettings':
                this.updateSettings(value || {});
                break;
            case 'addRuns':
                this.addRuns(value.runs);
                break;
            case 'addWicket':
                this.addWicket();
                break;
            case 'addBall':
                this.addBall();
                break;
            case 'setTarget':
                this.setTarget();
                break;
            case 'switchInnings':
                this.switchInnings();
                break;
            case 'resumeInnings':
                this.resumeInnings();
                break;
            case 'resetMatch':
                this.resetMatch();
                break;
            case 'addWide':
                this.addWide();
                break;
            case 'addNoBall':
                this.addNoBall();
                break;
            case 'clearTarget':
                this.clearTarget();
                break;
            case 'setBatsmanAName':
                this.setBatsmanName('A', value?.name || '');
                break;
            case 'setBatsmanBName':
                this.setBatsmanName('B', value?.name || '');
                break;
            case 'deliverBall':
                this.deliverBall(value || {});
                break;
            case 'setBowlerName':
                this.setBowlerName(value?.name || '', { midOver: !!value?.midOver });
                break;
            case 'correctBowlerAttribution':
                this.correctBowlerAttribution(value?.name || '');
                break;
            case 'retireBatter':
                this.retireBatter(value?.which || 'A', value?.reason || 'injured');
                break;
            case 'setTeamNames':
                this.state.teamHostName = value?.host || '';
                this.state.teamVisitorName = value?.visitor || '';
                this.state.battingSide = value?.battingFirst === 'visitor' ? 'visitor' : 'host';
                this.updateDisplay();
                break;
            case 'undoLastBall':
                this.undoLastBall();
                break;
            case 'toggleStrike':
                this.toggleStrike();
                break;
            case 'endOver':
                this.endOver();
                break;
            case 'toggleNamesDisplay':
                this.toggleNamesOverlay();
                break;
        }
    }

    addRuns(runs) {
        if (this.state.breakActive || this.state.matchComplete) return;
        const who = this.state.activeBatsman;
        const name = who === 'A' ? (this.state.batsmanAName || '') : (this.state.batsmanBName || '');
        this.state.totalScore += runs;
        if (this.state.activeBatsman === 'A') {
            this.state.teamAScore += runs;
        } else {
            this.state.teamBScore += runs;
        }
        // Accumulate per-innings batter runs for the original striker
        if (name) {
            const rec = this.state.batters[name] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
            rec.runs += runs;
            if (runs === 4) rec.fours += 1;
            else if (runs === 6) rec.sixes += 1;
            this.state.batters[name] = rec;
        }
        
        if (runs % 2 !== 0) {
            this.state.activeBatsman = this.state.activeBatsman === 'A' ? 'B' : 'A';
        }

        // Auto-end match if target reached during second innings (direct addRuns path)
        const inSecondInningsRuns = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
        const targetRuns = (this.state.firstInns || 0) + 1;
        if (inSecondInningsRuns && (this.state.totalScore || 0) >= targetRuns) {
            this._finalizeMatch();
            return;
        }
        this.updateDisplay();
    }

    addWicket(which) {
        if (this.state.breakActive || this.state.matchComplete) return;
        if (this.state.wickets < 10) {
            const out = which || this.state.activeBatsman;
            this.state.lastWicket = this.state.totalScore;
            this.state.wickets++;
            this.state.lastMan = out === 'A' ? this.state.teamAScore : this.state.teamBScore;
            // Auto-switch innings if wickets reach configured max
            if (!this.state.matchComplete && this.state.wickets >= (this.state.maxWickets || 10)) {
                this._endInningsAuto('wickets');
            }
            this.updateDisplay();
        }
    }

    addBall() {
        if (this.state.breakActive || this.state.matchComplete) return;
        // Treat as a legal dot ball faced by the current striker
        this._addBallInternal(this.state.activeBatsman);
    }

    addWide() {
        if (this.state.breakActive || this.state.matchComplete) return;
        // Ensure bowler exists and capture baseline at start of over
        this._ensureCurrentBowler();
        this._ensureOverBaseline();
        this.state.totalScore += 1;
        // Auto-end match if target reached during second innings (direct addWide path)
        const inSecondInningsWide = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
        const targetWide = (this.state.firstInns || 0) + 1;
        if (inSecondInningsWide && (this.state.totalScore || 0) >= targetWide) {
            this._finalizeMatch();
            return;
        }
        this.updateDisplay();
    }

    addNoBall() {
        if (this.state.breakActive || this.state.matchComplete) return;
        // Ensure bowler exists and capture baseline at start of over
        this._ensureCurrentBowler();
        this._ensureOverBaseline();
        this.state.totalScore += 1;
        // Auto-end match if target reached during second innings (direct addNoBall path)
        const inSecondInningsNoBall = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
        const targetNoBall = (this.state.firstInns || 0) + 1;
        if (inSecondInningsNoBall && (this.state.totalScore || 0) >= targetNoBall) {
            this._finalizeMatch();
            return;
        }
        this.updateDisplay();
    }

    addExtras(runs) {
        if (this.state.breakActive || this.state.matchComplete) return;
        if (runs > 0) {
            this.state.totalScore += runs;
            // Auto-end match if target reached during second innings (direct addExtras path)
            const inSecondInningsExtras = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
            const targetExtras = (this.state.firstInns || 0) + 1;
            if (inSecondInningsExtras && (this.state.totalScore || 0) >= targetExtras) {
                this._finalizeMatch();
                return;
            }
            this.updateDisplay();
        }
    }

    setTarget() {
        // Trigger break to show summary/target and wait for second innings start
        this.startInningsBreak();
    }

    clearTarget() {
        this.state.runsReq = 0;
        this.updateDisplay();
    }

    switchInnings() {
        // Enter innings break instead of immediately resetting/flip
        this.startInningsBreak();
    }

    resetMatch() {
        // Preserve team names and current batting side while resetting scores/state
        const hostName = this.state.teamHostName;
        const visitorName = this.state.teamVisitorName;
        const currentBattingSide = this.state.battingSide;

        this.state.teamAScore = 0;
        this.state.teamBScore = 0;
        this.state.totalScore = 0;
        this.state.wickets = 0;
        this.state.overs = 0;
        this.state.balls = 0;
        this.state.lastWicket = '0';
        this.state.firstInns = 0;
        this.state.runsReq = 0;
        this.state.lastMan = '0';
        this.state.activeBatsman = 'A';
        this.state.batsmanABalls = 0;
        this.state.batsmanBBalls = 0;
        this.state.batsmanAName = '';
        this.state.batsmanBName = '';
        this.state.batters = {};
        this.state.bowlerName = '';
        this.state.bowlerStats = {
            runs: 0,
            wickets: 0,
            overs: 0,
            balls: 0,
            maidens: 0,
            overRunsConceded: 0,
            wides: 0,
            noBalls: 0,
            dots: 0,
            fours: 0,
            sixes: 0,
        };
        this.state.bowlers = {};
        this.state.currentBowlerName = '';
        this.state.namesOverlayVisible = false;

        // Restore preserved fields
        this.state.teamHostName = hostName;
        this.state.teamVisitorName = visitorName;
        this.state.battingSide = currentBattingSide;
        // Reset match configuration progression
        this.state.completedInningsHost = 0;
        this.state.completedInningsVisitor = 0;
        this.state.matchComplete = false;
        // Clear break and summary
        this.state.breakActive = false;
        this.state.firstInningsSide = '';
        this.state.firstInnsOvers = 0;
        this.state.firstInnsWickets = 0;
        this.state.matchResultText = '';
        this.state.matchResultDetail = '';
        this.updateDisplay();
    }

    setBatsmanName(which, name) {
        if (which === 'A') {
            this.state.batsmanAName = name;
        } else {
            this.state.batsmanBName = name;
        }
        // Ensure per-innings batter entry exists
        if (name) {
            const rec = this.state.batters[name] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
            this.state.batters[name] = rec;
        }
        // If replacing a batter after a wicket, start the new batter at 0 runs/balls
        if (this.state.wicketOverlayVisible) {
            if (which === 'A') {
                this.state.teamAScore = 0;
                this.state.batsmanABalls = 0;
            } else {
                this.state.teamBScore = 0;
                this.state.batsmanBBalls = 0;
            }
            this.state.wicketOverlayVisible = false;
        }
        this.updateDisplay();
    }

    setBowlerName(name, opts = {}) {
        // Persist current bowler's in-progress stats before switching
        this._syncCurrentBowlerStats();
        this.state.bowlerName = name;
        this.state.currentBowlerName = name;
        if (!this.state.bowlers[name]) {
            this.state.bowlers[name] = {
                runs: 0,
                wickets: 0,
                overs: 0,
                balls: 0,
                maidens: 0,
                overRunsConceded: 0,
                wides: 0,
                noBalls: 0,
                dots: 0,
                fours: 0,
                sixes: 0,
            };
        }
        // Load selected bowler's cumulative stats into current display
        this.state.bowlerStats = JSON.parse(JSON.stringify(this.state.bowlers[name]));
        // If changing mid-over, reset the per-over counters for the incoming bowler
        if (opts.midOver) {
            this.state.bowlerStats.balls = 0;
            this.state.bowlerStats.overRunsConceded = 0;
        }
        // New over baseline when setting bowler at over start
        if ((this.state.balls || 0) === 0) {
            // Always start the over with clean per-over counters
            this.state.bowlerStats.balls = 0;
            this.state.bowlerStats.overRunsConceded = 0;
            this.state.currentOverBowlerBaseline = JSON.parse(JSON.stringify(this.state.bowlerStats));
            this.state.currentOverBaselineName = name;
        }
        this.updateDisplay();
    }

    correctBowlerAttribution(newName) {
        if (!newName) return;
        // Ensure baseline exists and some balls have been bowled in current over
        const baseline = this.state.currentOverBowlerBaseline;
        const oldName = this.state.currentOverBaselineName || this.state.currentBowlerName || this.state.bowlerName;
        if (!baseline || (this.state.balls || 0) === 0) {
            // Fallback: redirect current in-progress over stats to the new bowler
            // without resetting any over counters.
            if (!this.state.bowlers[newName]) {
                this.state.bowlers[newName] = {
                    runs: 0, wickets: 0, overs: 0, balls: 0, maidens: 0,
                    overRunsConceded: 0, wides: 0, noBalls: 0, dots: 0, fours: 0, sixes: 0,
                };
            }
            this.state.currentBowlerName = newName;
            this.state.bowlerName = newName;
            // Keep current over stats exactly as-is
            this._syncCurrentBowlerStats();
            this.updateDisplay();
            return;
        }
        if (!this.state.bowlers[oldName]) {
            this.state.bowlers[oldName] = JSON.parse(JSON.stringify(this.state.bowlerStats));
        }
        if (!this.state.bowlers[newName]) {
            this.state.bowlers[newName] = {
                runs: 0, wickets: 0, overs: 0, balls: 0, maidens: 0,
                overRunsConceded: 0, wides: 0, noBalls: 0, dots: 0, fours: 0, sixes: 0,
            };
        }
        // Compute deltas since over start using the ORIGINAL bowler's stored record.
        // This avoids issues if the UI changed current bowler before correction.
        const originalCurrent = (this.state.bowlers[oldName]) ? JSON.parse(JSON.stringify(this.state.bowlers[oldName])) : JSON.parse(JSON.stringify(baseline));
        const fields = ['runs','wickets','wides','noBalls','dots','fours','sixes'];
        const delta = {};
        for (const k of fields) {
            delta[k] = (originalCurrent[k] || 0) - (baseline[k] || 0);
        }
        delta.balls = Math.max(0, (originalCurrent.balls || 0) - (baseline.balls || 0));
        delta.overRunsConceded = Math.max(0, (originalCurrent.overRunsConceded || 0) - (baseline.overRunsConceded || 0));
        // Force runs delta to match per-over runs conceded to avoid leakage from prior overs
        delta.runs = delta.overRunsConceded;
        // Move attribution: set old bowler totals back to the pre-over baseline
        // This is more robust than subtracting deltas and guarantees no leakage.
        const oldTotal = this.state.bowlers[oldName];
        this.state.bowlers[oldName] = JSON.parse(JSON.stringify(baseline));
        // Ensure per-over counters on old bowler are clean (not bowling this over)
        this.state.bowlers[oldName].balls = 0;
        this.state.bowlers[oldName].overRunsConceded = 0;
        // Add to new bowler totals
        const newTotal = this.state.bowlers[newName];
        for (const k of fields) {
            newTotal[k] = (newTotal[k] || 0) + (delta[k] || 0);
        }
        // Reflect in-progress balls on the new bowler cumulative display
        newTotal.balls = (newTotal.balls || 0) + (delta.balls || 0);
        // Set current bowler to new and reflect per-over counters
        this.state.currentBowlerName = newName;
        this.state.bowlerName = newName;
        // Start from new bowler's cumulative and apply current-over counters
        this.state.bowlerStats = JSON.parse(JSON.stringify(newTotal));
        this.state.bowlerStats.balls = delta.balls || 0;
        this.state.bowlerStats.overRunsConceded = delta.overRunsConceded || 0;
        // Update baseline to belong to the new bowler: represent their pre-over totals
        const newPreOverBaseline = JSON.parse(JSON.stringify(newTotal));
        for (const k of fields) {
            newPreOverBaseline[k] = Math.max(0, (newPreOverBaseline[k] || 0) - (delta[k] || 0));
        }
        newPreOverBaseline.balls = Math.max(0, (newPreOverBaseline.balls || 0) - (delta.balls || 0));
        newPreOverBaseline.overRunsConceded = Math.max(0, (newPreOverBaseline.overRunsConceded || 0) - (delta.overRunsConceded || 0));
        this.state.currentOverBowlerBaseline = newPreOverBaseline;
        this.state.currentOverBaselineName = newName;
        this._syncCurrentBowlerStats();
        this.updateDisplay();
    }

    retireBatter(which, reason) {
        if (this.state.breakActive || this.state.matchComplete) return;
        const outSide = which === 'A' ? 'A' : 'B';
        const name = outSide === 'A' ? (this.state.batsmanAName || '') : (this.state.batsmanBName || '');
        if (!name) return;
        const runs = outSide === 'A' ? (this.state.teamAScore || 0) : (this.state.teamBScore || 0);
        const balls = outSide === 'A' ? (this.state.batsmanABalls || 0) : (this.state.batsmanBBalls || 0);
        const scoreText = `${this.state.totalScore}/${this.state.wickets}`;
        // Show overlay text
        this.state.wicketPlayerText = `${name} ${reason === 'injured' ? 'RETIRED INJURED' : 'RETIRED OUT'} — ${runs} (${balls})`;
        this.state.wicketHowText = reason === 'injured' ? 'Not out' : 'Out';
        this.state.wicketBowlerText = '';
        this.state.wicketScoreText = `Score at retirement: ${scoreText}`;
        this.state.wicketOverlayVisible = true;
        // Update wickets only for retired out
        if (reason !== 'injured') {
            this.state.wickets++;
            this.state.lastWicket = this.state.totalScore;
        }
        // Clear the retired batter’s name; remote will assign a new batter
        if (outSide === 'A') this.state.batsmanAName = '';
        else this.state.batsmanBName = '';
        this.updateDisplay();
    }

    toggleStrike() {
        this.state.activeBatsman = this.state.activeBatsman === 'A' ? 'B' : 'A';
        this._syncCurrentBowlerStats();
        this.updateDisplay();
    }

    endOver() {
        if (this.state.balls > 0) {
            this.state.balls = 0;
            this.state.overs++;
            // End the over for the bowler as well
            this.state.bowlerStats.balls = 0;
            // Maiden check: no runs conceded by bowler in this over
            if (this.state.bowlerStats.overRunsConceded === 0) {
                this.state.bowlerStats.maidens++;
            }
            this.state.bowlerStats.overRunsConceded = 0;
            this.state.bowlerStats.overs++;
            this.toggleStrike();
            // Clear over baseline - next legal delivery will set a fresh baseline
            this.state.currentOverBowlerBaseline = null;
            this.state.currentOverBaselineName = null;
        }
        this.updateDisplay();
    }

    deliverBall(evt) {
        if (this.state.breakActive || this.state.matchComplete) return;
        // Ensure a current bowler exists so bowling card updates even if bowler not set
        this._ensureCurrentBowler();
        // Capture baseline at start of over, even if first events are extras
        this._ensureOverBaseline();
        // Save snapshot for undo
        const snapshot = JSON.parse(JSON.stringify(this.state));
        this.history.push(snapshot);
        const prevTotal = this.state.totalScore;
        const prevA = this.state.teamAScore;
        const prevB = this.state.teamBScore;
        const prevLastWicket = this.state.lastWicket;

        // Capture striker before any strike changes due to odd runs
        const striker = this.state.activeBatsman;

        const wides = evt.wides || 0;
        const noBall = !!evt.noBall;
        const runs = evt.runs || 0; // off the bat
        const byes = evt.byes || 0;
        const legByes = evt.legByes || 0;
        const wicket = !!evt.wicket;
        const wicketType = evt.wicketType || 'none';

        let legalBallAdded = false;

        // Wides: add extras, not a legal ball
        if (wides > 0) {
            this.state.totalScore += wides; // treat wides as 1-per increment
            // Charge wides to bowler runs conceded
            this.state.bowlerStats.runs += wides;
            this.state.bowlerStats.wides += wides;
            this.state.bowlerStats.overRunsConceded += wides;
        }

        // No-ball: add 1 extra; any runs scored off bat still count; ball not legal
        if (noBall) {
            this.addNoBall(); // adds 1
            // Charge no-ball to bowler runs conceded
            this.state.bowlerStats.runs += 1;
            this.state.bowlerStats.noBalls += 1;
            this.state.bowlerStats.overRunsConceded += 1;
            if (runs > 0) {
                this.addRuns(runs); // odd runs toggle strike handled inside
                // Bat runs on a no-ball also count to bowler's runs conceded
                this.state.bowlerStats.runs += runs;
                this.state.bowlerStats.overRunsConceded += runs;
                if (runs === 4) this.state.bowlerStats.fours++;
                else if (runs === 6) this.state.bowlerStats.sixes++;
                if (runs === 4) this.showMilestone('four', 'FOUR!');
                if (runs === 6) this.showMilestone('six', 'SIX!');
            }
            // Increment batsman balls faced on no-ball (does not count to over)
            const faced = striker || this.state.activeBatsman;
            if (faced === 'A') this.state.batsmanABalls++;
            else this.state.batsmanBBalls++;
            // Per-innings batter balls increment for no-ball delivery faced
            {
                const nm = faced === 'A' ? (this.state.batsmanAName || '') : (this.state.batsmanBName || '');
                if (nm) {
                    const rec = this.state.batters[nm] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
                    rec.balls += 1;
                    this.state.batters[nm] = rec;
                }
            }
        }

        // Byes/Leg byes: add to total, legal ball
        const extrasRuns = byes + legByes;
        if (extrasRuns > 0) {
            this.addExtras(extrasRuns);
            // Attribute the legal delivery to the original striker
            this._addBallInternal(striker);
            legalBallAdded = true;
            // Odd byes/leg-byes swap strike
            if (extrasRuns % 2 === 1) {
                this.state.activeBatsman = this.state.activeBatsman === 'A' ? 'B' : 'A';
            }
            // Byes/leg-byes do not count against the bowler
        }

        // Normal runs: legal ball (if not no-ball or wides) — runs-only
        const isLegalRunBall = !noBall && wides === 0 && (runs > 0);
        if (isLegalRunBall) {
            if (runs > 0) {
                this.addRuns(runs);
                // Runs off the bat count to bowler's runs conceded
                this.state.bowlerStats.runs += runs;
                this.state.bowlerStats.overRunsConceded += runs;
                if (runs === 4) this.state.bowlerStats.fours++;
                else if (runs === 6) this.state.bowlerStats.sixes++;
                if (runs === 4) this.showMilestone('four', 'FOUR!');
                if (runs === 6) this.showMilestone('six', 'SIX!');
            }
            this._addBallInternal(striker);
            legalBallAdded = true;
        }

        // Dot ball explicit (no runs, no extras, not no-ball/wide)
        if (!noBall && wides === 0 && runs === 0 && extrasRuns === 0 && !legalBallAdded && !wicket) {
            this._addBallInternal(striker);
            // Dot ball: legal ball with zero runs/extras
            this.state.bowlerStats.dots++;
            legalBallAdded = true;
        }

        // Wicket: if legal ball not already counted, count it; then apply wicket
        if (wicket) {
            if (!legalBallAdded && !noBall && wides === 0) {
                this._addBallInternal(striker);
            }
            this.addWicket(evt.outBatsman || this.state.activeBatsman);
            // Credit wicket to bowler unless it's a runout
            if (wicketType !== 'runout') {
                this.state.bowlerStats.wickets += 1;
                // Wicket ball can be a dot ball if no runs/extras
                if (!noBall && wides === 0 && runs === 0 && extrasRuns === 0) {
                    this.state.bowlerStats.dots++;
                }
            }
            this.showMilestone('wicket', 'WICKET!');
            // Populate wicket overlay details
            const outSide = evt.outBatsman || this.state.activeBatsman;
            const outName = outSide === 'A' ? (this.state.batsmanAName || 'Batter A') : (this.state.batsmanBName || 'Batter B');
            const typeMap = {
                bowled: 'Bowled',
                caught: 'Caught',
                lbw: 'LBW',
                runout: 'Run-out',
                stumped: 'Stumped',
                hitwicket: 'Hit Wicket',
            };
            const howText = typeMap[wicketType] || 'Out';
            const bowlerName = this.state.currentBowlerName || this.state.bowlerName || '';
            const scoreText = `${this.state.totalScore}/${this.state.wickets}`;
            const outRuns = this.state.lastMan || 0;
            const outBalls = outSide === 'A' ? this.state.batsmanABalls : this.state.batsmanBBalls;
            this.state.wicketPlayerText = `${outName} OUT — ${outRuns} (${outBalls})`;
            this.state.wicketHowText = howText;
            this.state.wicketBowlerText = bowlerName ? `Bowler: ${bowlerName}` : '';
            this.state.wicketScoreText = `Score at fall: ${scoreText}`;
            this.state.wicketOverlayVisible = true;
        }
        // If chasing and target reached or exceeded, finalize immediately mid-over
        const inSecondInnings = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
        const target = (this.state.firstInns || 0) + 1;
        if (inSecondInnings && (this.state.totalScore || 0) >= target) {
            this._finalizeMatch();
            return;
        }
        this._syncCurrentBowlerStats();
        this.checkTeamMilestones(prevTotal, this.state.totalScore);
        this.checkBatterMilestones(prevA, prevB);
        this.checkPartnershipMilestones(prevTotal, prevLastWicket);
        // Ensure the latest synced stats are rendered in the bowling card immediately
        this.updateDisplay();
    }

    _addBallInternal(striker) {
        // At the start of a new over, capture baseline of bowler cumulative stats
        if ((this.state.balls || 0) === 0) {
            this.state.currentOverBowlerBaseline = JSON.parse(JSON.stringify(this.state.bowlerStats));
            this.state.currentOverBaselineName = this.state.currentBowlerName || this.state.bowlerName || '';
        }
        this.state.balls++;
        // Increment balls faced for the original striker on every legal delivery
        const whoFaced = (striker === 'A' || striker === 'B') ? striker : this.state.activeBatsman;
        if (whoFaced === 'A') this.state.batsmanABalls++;
        else if (whoFaced === 'B') this.state.batsmanBBalls++;
        // Accumulate per-innings batter balls for the original striker
        {
            const name = whoFaced === 'A' ? (this.state.batsmanAName || '') : (this.state.batsmanBName || '');
            if (name) {
                const rec = this.state.batters[name] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
                rec.balls += 1;
                this.state.batters[name] = rec;
            }
        }
        // Track bowler balls/overs for legal deliveries
        this.state.bowlerStats.balls++;
        if (this.state.balls === 6) {
            this.state.balls = 0;
            this.state.overs++;
            // Over completed for the bowler
            this.state.bowlerStats.balls = 0;
            // Maiden check: no runs conceded by bowler in this over
            const maiden = (this.state.bowlerStats.overRunsConceded === 0);
            if (maiden) {
                this.state.bowlerStats.maidens++;
            }
            this.state.bowlerStats.overRunsConceded = 0;
            this.state.bowlerStats.overs++;
            this.state.activeBatsman = this.state.activeBatsman === 'A' ? 'B' : 'A';
            if (maiden) this.showMilestone('maiden', 'MAIDEN OVER');
            // Auto-switch innings if overs reach configured max
            if (!this.state.matchComplete && this.state.overs >= (this.state.maxOvers || 20)) {
                this._endInningsAuto('overs');
            }
        }
        // Keep bowler summary card in sync with current bowlerStats
        this._syncCurrentBowlerStats();
        this.updateDisplay();
    }

    showMilestone(type, text) {
        const toast = this.ui.milestoneToast;
        if (!toast || this.state.breakActive) return;
        // Suppress rapid duplicate toasts within the same over
        const now = Date.now();
        if (this._lastMilestoneText === text && this._lastMilestoneOver === this.state.overs && (now - (this._lastMilestoneTime || 0)) < 4000) {
            return;
        }
        // Reset classes to retrigger animation
        toast.classList.remove('hidden', 'show', 'four', 'six', 'wicket', 'fifty', 'hundred', 'maiden', 'endover');
        toast.textContent = text;
        toast.classList.add(type);
        // Force reflow to restart animation
        void toast.offsetWidth;
        toast.classList.add('show');
        clearTimeout(this._milestoneTimer);
        this._milestoneTimer = setTimeout(() => {
            toast.classList.remove('show');
            toast.classList.add('hidden');
        }, 3000);
        this._lastMilestoneText = text;
        this._lastMilestoneOver = this.state.overs;
        this._lastMilestoneTime = now;
    }

    checkTeamMilestones(prevTotal, newTotal) {
        if (this.state.breakActive || this.state.matchComplete) return;
        const thresholds = [50, 100, 150, 200];
        for (const t of thresholds) {
            if (prevTotal < t && newTotal >= t) {
                const type = t === 50 ? 'fifty' : 'hundred';
                const label = t === 50 ? 'FIFTY' : (t === 100 ? 'HUNDRED' : String(t));
                this.showMilestone(type, `${label} UP!`);
            }
        }
    }

    checkBatterMilestones(prevA, prevB) {
        if (this.state.breakActive || this.state.matchComplete) return;
        const aName = this.state.batsmanAName || 'Batsman A';
        const bName = this.state.batsmanBName || 'Batsman B';
        const aNow = this.state.teamAScore || 0;
        const bNow = this.state.teamBScore || 0;
        const thresholds = [50, 100, 150, 200];
        for (const t of thresholds) {
            const type = t === 50 ? 'fifty' : 'hundred';
            const label = t === 50 ? 'FIFTY' : (t === 100 ? 'HUNDRED' : String(t));
            if (prevA < t && aNow >= t) this.showMilestone(type, `${label} FOR ${aName}!`);
            if (prevB < t && bNow >= t) this.showMilestone(type, `${label} FOR ${bName}!`);
        }
    }

    checkPartnershipMilestones(prevTotal, prevLastWicket) {
        if (this.state.breakActive || this.state.matchComplete) return;
        // Skip when wicket fell this ball (lastWicket changed)
        if (prevLastWicket !== this.state.lastWicket) return;
        const prevP = (prevTotal || 0) - (Number(prevLastWicket) || 0);
        const newP = (this.state.totalScore || 0) - (Number(this.state.lastWicket) || 0);
        const aName = this.state.batsmanAName || 'Batsman A';
        const bName = this.state.batsmanBName || 'Batsman B';
        const thresholds = [50, 100, 150, 200];
        for (const t of thresholds) {
            if (prevP < t && newP >= t) {
                const type = t === 50 ? 'fifty' : 'hundred';
                const label = t === 50 ? 'FIFTY' : (t === 100 ? 'HUNDRED' : String(t));
                this.showMilestone(type, `${label} STAND: ${aName} + ${bName}`);
            }
        }
    }

    undoLastBall() {
        const prev = this.history.pop();
        if (prev) {
            this.state = prev;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        if (this.ui.teamABatsmanScore) this.ui.teamABatsmanScore.textContent = this.state.teamAScore;
        if (this.ui.teamBBatsmanScore) this.ui.teamBBatsmanScore.textContent = this.state.teamBScore;
        const aName = this.state.batsmanAName || '';
        const bName = this.state.batsmanBName || '';
        const aDisplay = this.state.activeBatsman === 'A' && aName ? `${aName} *` : aName;
        const bDisplay = this.state.activeBatsman === 'B' && bName ? `${bName} *` : bName;
        if (this.ui.teamABatsmanName) this.ui.teamABatsmanName.textContent = aDisplay;
        if (this.ui.teamBBatsmanName) this.ui.teamBBatsmanName.textContent = bDisplay;
        this.ui.totalScore.textContent = this.state.totalScore;
        if (this.ui.totalLabel) {
            const name = this.state.battingSide === 'host' ? this.state.teamHostName : this.state.teamVisitorName;
            // If team names are not set, fall back to side label so changes are visible
            const sideFallback = this.state.battingSide === 'host' ? 'HOST' : 'VISITOR';
            this.ui.totalLabel.textContent = name || sideFallback;
        }
        this.ui.wicketsTotal.textContent = this.state.wickets;
        this.ui.oversTotal.textContent = `${this.state.overs}.${this.state.balls}`;
        // Partnership and run rates
        const last = parseInt(this.state.lastWicket, 10) || 0;
        const partnership = Math.max(0, (this.state.totalScore || 0) - last);
        if (this.ui.partnershipScore) this.ui.partnershipScore.textContent = partnership;
        const ballsBowled = (this.state.overs * 6) + (this.state.balls || 0);
        const oversFloat = ballsBowled > 0 ? (ballsBowled / 6) : 0;
        const crr = oversFloat > 0 ? (this.state.totalScore / oversFloat).toFixed(1) : '0.0';
        if (this.ui.crrScore) this.ui.crrScore.textContent = crr;
        // Required run rate (RRR) only in second innings
        let rrrText = '0.0';
        const inSecondInnings = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
        if (inSecondInnings) {
            const target = (this.state.firstInns || 0) + 1;
            const need = Math.max(0, target - (this.state.totalScore || 0));
            const totalBalls = (this.state.maxOvers || 20) * 6;
            const ballsLeft = Math.max(0, totalBalls - ballsBowled);
            const oversLeft = ballsLeft / 6;
            rrrText = oversLeft > 0 ? (need / oversLeft).toFixed(1) : '0.0';
        }
        if (this.ui.rrrScore) this.ui.rrrScore.textContent = rrrText;
        this.ui.lastWktScore.textContent = this.state.lastWicket;
        this.ui.firstInnsScore.textContent = this.state.firstInns;
        // runs-req block replaced by RRR above
        this.ui.lastManScore.textContent = this.state.lastMan;
        if (this.ui.bowlerNameDisplay) this.ui.bowlerNameDisplay.textContent = this.state.bowlerName || '';
        const econOvers = this.state.bowlerStats.overs + (this.state.bowlerStats.balls / 6);
        const econ = econOvers > 0 ? (this.state.bowlerStats.runs / econOvers).toFixed(1) : '0.0';
        const oneLine = `${this.state.bowlerStats.overs}.${this.state.bowlerStats.balls}-${this.state.bowlerStats.maidens}-${this.state.bowlerStats.runs}-${this.state.bowlerStats.wickets} (Econ ${econ})`;
        if (this.ui.bowlerFiguresDisplay) this.ui.bowlerFiguresDisplay.textContent = oneLine;
        if (this.ui.bowlerOversDisplay) this.ui.bowlerOversDisplay.textContent = `${this.state.bowlerStats.overs}.${this.state.bowlerStats.balls}`;
        if (this.ui.bowlerMaidensDisplay) this.ui.bowlerMaidensDisplay.textContent = `M: ${this.state.bowlerStats.maidens}`;
        if (this.ui.bowlerEconomyDisplay) this.ui.bowlerEconomyDisplay.textContent = `Econ: ${econ}`;
        if (this.ui.bowlerDotsDisplay) this.ui.bowlerDotsDisplay.textContent = `Dots: ${this.state.bowlerStats.dots}`;
        if (this.ui.bowlerBoundariesDisplay) this.ui.bowlerBoundariesDisplay.textContent = `4s/6s: ${this.state.bowlerStats.fours}/${this.state.bowlerStats.sixes}`;
        this.renderBowlingCard();
        this.renderBattingCard();
        // Update compact summary strip (Bowler and two batters)
        // Figures table: batter names and stats
        if (this.ui.figStripBatAName) {
            const a = this.state.batsmanAName || 'Batsman A';
            this.ui.figStripBatAName.textContent = this.state.activeBatsman === 'A' ? `${a} *` : a;
        }
        if (this.ui.figStripBatBName) {
            const b = this.state.batsmanBName || 'Batsman B';
            this.ui.figStripBatBName.textContent = this.state.activeBatsman === 'B' ? `${b} *` : b;
        }
        const aRec = (this.state.batsmanAName && this.state.batters[this.state.batsmanAName]) || { runs: 0, balls: 0, fours: 0, sixes: 0 };
        const bRec = (this.state.batsmanBName && this.state.batters[this.state.batsmanBName]) || { runs: 0, balls: 0, fours: 0, sixes: 0 };
        const aSr = aRec.balls > 0 ? ((aRec.runs * 100) / aRec.balls).toFixed(2) : '0.00';
        const bSr = bRec.balls > 0 ? ((bRec.runs * 100) / bRec.balls).toFixed(2) : '0.00';
        if (this.ui.figBatARuns) this.ui.figBatARuns.textContent = String(aRec.runs || 0);
        if (this.ui.figBatABalls) this.ui.figBatABalls.textContent = String(aRec.balls || 0);
        if (this.ui.figBatAFours) this.ui.figBatAFours.textContent = String(aRec.fours || 0);
        if (this.ui.figBatASixes) this.ui.figBatASixes.textContent = String(aRec.sixes || 0);
        if (this.ui.figBatASR) this.ui.figBatASR.textContent = aSr;
        if (this.ui.figBatBRuns) this.ui.figBatBRuns.textContent = String(bRec.runs || 0);
        if (this.ui.figBatBBalls) this.ui.figBatBBalls.textContent = String(bRec.balls || 0);
        if (this.ui.figBatBFours) this.ui.figBatBFours.textContent = String(bRec.fours || 0);
        if (this.ui.figBatBSixes) this.ui.figBatBSixes.textContent = String(bRec.sixes || 0);
        if (this.ui.figBatBSR) this.ui.figBatBSR.textContent = bSr;
        // Figures table: show only the current bowler
        const fmtBow = (s) => {
            const o = s.overs || 0;
            const b = s.balls || 0;
            const m = s.maidens || 0;
            const r = s.runs || 0;
            const w = s.wickets || 0;
            const oDec = o + (b / 6);
            const econ = oDec > 0 ? (r / oDec).toFixed(2) : '0.00';
            return { o, b, m, r, w, econ };
        };
        let currentBowlerName = this.state.bowlerName || '';
        let currentBowlerStats = (currentBowlerName && this.state.bowlers[currentBowlerName]) || null;
        // Fallback: if no explicit current bowler, use the most recent entry
        if (!currentBowlerStats) {
            const entries = Object.entries(this.state.bowlers || {});
            if (entries.length > 0) {
                const [name, stats] = entries[entries.length - 1];
                currentBowlerName = name;
                currentBowlerStats = stats;
            }
        }
        if (currentBowlerStats) {
            const v = fmtBow(currentBowlerStats);
            if (this.ui.figBowler1Name) this.ui.figBowler1Name.textContent = currentBowlerName;
            if (this.ui.figBowler1Overs) this.ui.figBowler1Overs.textContent = `${v.o}.${v.b}`;
            if (this.ui.figBowler1Maidens) this.ui.figBowler1Maidens.textContent = String(v.m);
            if (this.ui.figBowler1Runs) this.ui.figBowler1Runs.textContent = String(v.r);
            if (this.ui.figBowler1Wickets) this.ui.figBowler1Wickets.textContent = String(v.w);
            if (this.ui.figBowler1Econ) this.ui.figBowler1Econ.textContent = v.econ;
            // Ensure first row is visible
            const row1El = this.ui.figBowler1Name && this.ui.figBowler1Name.parentElement;
            if (row1El && row1El.classList) row1El.classList.remove('hidden');
        } else {
            // Clear first row if no bowler
            if (this.ui.figBowler1Name) this.ui.figBowler1Name.textContent = '';
            if (this.ui.figBowler1Overs) this.ui.figBowler1Overs.textContent = '';
            if (this.ui.figBowler1Maidens) this.ui.figBowler1Maidens.textContent = '';
            if (this.ui.figBowler1Runs) this.ui.figBowler1Runs.textContent = '';
            if (this.ui.figBowler1Wickets) this.ui.figBowler1Wickets.textContent = '';
            if (this.ui.figBowler1Econ) this.ui.figBowler1Econ.textContent = '';
        }
        // Hide the second bowler row entirely
        const row2El = this.ui.figBowler2Name && this.ui.figBowler2Name.parentElement;
        if (row2El && row2El.classList) row2El.classList.add('hidden');
        if (this.ui.figBowler2Name) this.ui.figBowler2Name.textContent = '';
        if (this.ui.figBowler2Overs) this.ui.figBowler2Overs.textContent = '';
        if (this.ui.figBowler2Maidens) this.ui.figBowler2Maidens.textContent = '';
        if (this.ui.figBowler2Runs) this.ui.figBowler2Runs.textContent = '';
        if (this.ui.figBowler2Wickets) this.ui.figBowler2Wickets.textContent = '';
        if (this.ui.figBowler2Econ) this.ui.figBowler2Econ.textContent = '';
        // Names overlay content and visibility
        if (this.ui.overlayA) {
            const a = this.state.batsmanAName || 'Batsman A';
            this.ui.overlayA.textContent = this.state.activeBatsman === 'A' && a ? `${a} *` : a;
        }
        if (this.ui.overlayB) {
            const b = this.state.batsmanBName || 'Batsman B';
            this.ui.overlayB.textContent = this.state.activeBatsman === 'B' && b ? `${b} *` : b;
        }
        if (this.ui.namesOverlay) {
            const cls = this.ui.namesOverlay.classList;
            if (this.state.namesOverlayVisible) {
                cls.remove('hidden');
                cls.add('overlay');
            } else {
                cls.add('hidden');
                cls.remove('overlay');
            }
        }
        // Chase status banner during second innings
        if (this.ui.chaseStatusBanner) {
            const inSecondInnings = !!this.state.firstInningsSide && this.state.battingSide !== this.state.firstInningsSide;
            if (inSecondInnings) {
                const target = (this.state.firstInns || 0) + 1;
                const need = Math.max(0, target - (this.state.totalScore || 0));
                const ballsBowled = (this.state.overs * 6) + (this.state.balls || 0);
                const totalBalls = (this.state.maxOvers || 20) * 6;
                const ballsLeft = Math.max(0, totalBalls - ballsBowled);
                this.ui.chaseStatusBanner.textContent = `Target ${target} — Need ${need} off ${ballsLeft} balls`;
                this.ui.chaseStatusBanner.classList.remove('hidden');
            } else {
                this.ui.chaseStatusBanner.classList.add('hidden');
            }
        }
        // Innings break overlay visibility and content
        if (this.ui.inningsBreakOverlay) {
            const cls = this.ui.inningsBreakOverlay.classList;
            if (this.state.breakActive) {
                cls.remove('hidden');
                cls.add('overlay');
                const battingName = this.state.firstInningsSide === 'visitor'
                    ? (this.state.teamVisitorName || 'VISITOR')
                    : (this.state.teamHostName || 'HOST');
                if (this.ui.breakSummaryLine) {
                    const wkts = this.state.firstInnsWickets || 0;
                    const ovs = this.state.firstInnsOvers || 0;
                    this.ui.breakSummaryLine.textContent = `${battingName} ${this.state.firstInns}/${wkts} in ${ovs} overs`;
                }
                if (this.ui.breakTargetLine) {
                    const target = (this.state.firstInns || 0) + 1;
                    this.ui.breakTargetLine.textContent = `Target: ${target}`;
                }
            } else {
                cls.add('hidden');
                cls.remove('overlay');
            }
        }
        // Wicket detail overlay visibility and content
        if (this.ui.wicketOverlay) {
            const cls = this.ui.wicketOverlay.classList;
            if (this.state.wicketOverlayVisible) {
                cls.remove('hidden');
                cls.add('overlay');
                if (this.ui.wicketPlayerLine) this.ui.wicketPlayerLine.textContent = this.state.wicketPlayerText || '';
                if (this.ui.wicketHowLine) this.ui.wicketHowLine.textContent = this.state.wicketHowText || '';
                if (this.ui.wicketBowlerLine) this.ui.wicketBowlerLine.textContent = this.state.wicketBowlerText || '';
                if (this.ui.wicketScoreLine) this.ui.wicketScoreLine.textContent = this.state.wicketScoreText || '';
            } else {
                cls.add('hidden');
                cls.remove('overlay');
            }
        }
        // Final match summary overlay visibility and content
        if (this.ui.matchSummaryOverlay) {
            const cls = this.ui.matchSummaryOverlay.classList;
            const show = !!(this.state.matchComplete && this.state.matchResultText);
            if (show) {
                cls.remove('hidden');
                cls.add('overlay');
                if (this.ui.matchResultLine) this.ui.matchResultLine.textContent = this.state.matchResultText;
                if (this.ui.matchDetailLine) this.ui.matchDetailLine.textContent = this.state.matchResultDetail || '';
                // Per-innings summary
                if (this.ui.sumFirstTitle) this.ui.sumFirstTitle.textContent = 'First Innings:';
                if (this.ui.sumSecondTitle) this.ui.sumSecondTitle.textContent = 'Second Innings:';
                // First innings line
                if (this.ui.sumFirstLine) {
                    const side = this.state.firstInningsSide === 'visitor' ? 'visitor' : 'host';
                    const teamName = side === 'visitor' ? (this.state.teamVisitorName || 'VISITOR') : (this.state.teamHostName || 'HOST');
                    const total = this.state.firstInns || 0;
                    const wkts = this.state.firstInnsWickets || 0;
                    const o = this.state.firstInnsOvers || 0;
                    const b = this.state.firstInnsBalls || 0;
                    const oversText = b ? `${o}.${b}` : `${o}`;
                    this.ui.sumFirstLine.textContent = `${teamName} ${total}/${wkts} (${oversText} overs)`;
                }
                if (this.ui.sumFirstTopBatter) this.ui.sumFirstTopBatter.textContent = this.state.firstInnsTopBatterText || '';
                if (this.ui.sumFirstBestBowler) this.ui.sumFirstBestBowler.textContent = this.state.firstInnsBestBowlerText || '';
                // Second innings line
                if (this.ui.sumSecondLine) {
                    const secondSide = this.state.firstInningsSide === 'host' ? 'visitor' : 'host';
                    const teamName = secondSide === 'visitor' ? (this.state.teamVisitorName || 'VISITOR') : (this.state.teamHostName || 'HOST');
                    const total = this.state.totalScore || 0;
                    const wkts = this.state.wickets || 0;
                    const o2 = this.state.overs || 0;
                    const b2 = this.state.balls || 0;
                    const oversText2 = b2 ? `${o2}.${b2}` : `${o2}`;
                    this.ui.sumSecondLine.textContent = `${teamName} ${total}/${wkts} (${oversText2} overs)`;
                }
                if (this.ui.sumSecondTopBatter) {
                    const entries = Object.entries(this.state.batters || {});
                    let bestName = '';
                    let bestRuns = -1;
                    let bestBalls = 0;
                    for (const [name, rec] of entries) {
                        const r = rec?.runs || 0;
                        const b = rec?.balls || 0;
                        if (r > bestRuns || (r === bestRuns && b < bestBalls)) {
                            bestName = name;
                            bestRuns = r;
                            bestBalls = b;
                        }
                    }
                    const text = bestRuns >= 0 ? `Top Score - ${bestName} — ${bestRuns} (${bestBalls})` : '';
                    this.ui.sumSecondTopBatter.textContent = text;
                }
                if (this.ui.sumSecondBestBowler) {
                    const entries = Object.entries(this.state.bowlers || {});
                    let bestName = '';
                    let best = null;
                    for (const [name, s] of entries) {
                        if (!best) { bestName = name; best = s; continue; }
                        const w1 = s.wickets || 0;
                        const w2 = best.wickets || 0;
                        const r1 = s.runs || 0;
                        const r2 = best.runs || 0;
                        const econ1Overs = (s.overs || 0) + ((s.balls || 0) / 6);
                        const econ2Overs = (best.overs || 0) + ((best.balls || 0) / 6);
                        const econ1 = econ1Overs > 0 ? (r1 / econ1Overs) : Number.POSITIVE_INFINITY;
                        const econ2 = econ2Overs > 0 ? (r2 / econ2Overs) : Number.POSITIVE_INFINITY;
                        const better = (w1 > w2) || (w1 === w2 && (r1 < r2)) || (w1 === w2 && r1 === r2 && (econ1 < econ2));
                        if (better) { bestName = name; best = s; }
                    }
                    let text = '';
                    if (best) {
                        const oversBalls = `${best.overs || 0}.${best.balls || 0}`;
                        text = `Best Bowling Figures - ${bestName} — ${oversBalls}-${best.maidens || 0}-${best.runs || 0}-${best.wickets || 0}`;
                    }
                    this.ui.sumSecondBestBowler.textContent = text;
                }
            } else {
                cls.add('hidden');
                cls.remove('overlay');
            }
        }
        this.broadcastState();
    }

    updateSettings(cfg) {
        // Apply match configuration: max overs, wickets, innings per side
        const mOvers = parseInt(cfg.maxOvers, 10);
        const mWkts = parseInt(cfg.maxWickets, 10);
        const inns = parseInt(cfg.inningsPerSide, 10);
        if (!isNaN(mOvers) && mOvers > 0) this.state.maxOvers = mOvers;
        if (!isNaN(mWkts) && mWkts > 0) this.state.maxWickets = mWkts;
        if (!isNaN(inns) && (inns === 1 || inns === 2)) this.state.inningsPerSide = inns;
        this.updateDisplay();
    }

    _endInningsAuto(reason) {
        // Auto-end: if first innings, enter break; if second innings, finalize match
        const isFirstInnings = !this.state.firstInningsSide || this.state.battingSide === this.state.firstInningsSide;
        if (isFirstInnings) {
            this.startInningsBreak();
        } else {
            this._finalizeMatch();
        }
    }

    startInningsBreak() {
        // Capture first innings summary
        this.state.firstInns = this.state.totalScore;
        this.state.firstInnsOvers = this.state.overs;
        this.state.firstInnsBalls = this.state.balls;
        this.state.firstInnsWickets = this.state.wickets;
        this.state.firstInningsSide = this.state.battingSide;
        // Compute first-innings top batter across all batters
        {
            const entries = Object.entries(this.state.batters || {});
            let bestName = '';
            let bestRuns = -1;
            let bestBalls = 0;
            for (const [name, rec] of entries) {
                const r = rec?.runs || 0;
                const b = rec?.balls || 0;
                if (r > bestRuns || (r === bestRuns && b < bestBalls)) {
                    bestName = name;
                    bestRuns = r;
                    bestBalls = b;
                }
            }
            const text = bestRuns >= 0 ? `Top Score - ${bestName} — ${bestRuns} (${bestBalls})` : '';
            this.state.firstInnsTopBatterText = text;
        }
        // Compute first-innings best bowler from accumulated map
        {
            const entries = Object.entries(this.state.bowlers || {});
            let bestName = '';
            let best = null;
            for (const [name, s] of entries) {
                if (!best) { bestName = name; best = s; continue; }
                const w1 = s.wickets || 0;
                const w2 = best.wickets || 0;
                const r1 = s.runs || 0;
                const r2 = best.runs || 0;
                const econ1Overs = (s.overs || 0) + ((s.balls || 0) / 6);
                const econ2Overs = (best.overs || 0) + ((best.balls || 0) / 6);
                const econ1 = econ1Overs > 0 ? (r1 / econ1Overs) : Number.POSITIVE_INFINITY;
                const econ2 = econ2Overs > 0 ? (r2 / econ2Overs) : Number.POSITIVE_INFINITY;
                const better = (w1 > w2) || (w1 === w2 && (r1 < r2)) || (w1 === w2 && r1 === r2 && (econ1 < econ2));
                if (better) { bestName = name; best = s; }
            }
            let text = '';
            if (best) {
                const oversBalls = `${best.overs || 0}.${best.balls || 0}`;
                text = `Best Bowling Figures - ${bestName} — ${oversBalls}-${best.maidens || 0}-${best.runs || 0}-${best.wickets || 0}`;
            }
            this.state.firstInnsBestBowlerText = text;
        }
        // Set target for standard one-innings-per-side
        this.state.runsReq = (this.state.firstInns || 0) + 1;
        this.state.breakActive = true;
        this.updateDisplay();
    }

    resumeInnings() {
        // Increment completed innings for the side that just batted
        if (this.state.firstInningsSide === 'host') this.state.completedInningsHost++;
        else if (this.state.firstInningsSide === 'visitor') this.state.completedInningsVisitor++;
        // Flip batting side and reset for second innings
        this.state.battingSide = this.state.battingSide === 'host' ? 'visitor' : 'host';
        this.state.totalScore = 0;
        this.state.wickets = 0;
        this.state.overs = 0;
        this.state.balls = 0;
        this.state.batsmanABalls = 0;
        this.state.batsmanBBalls = 0;
        this.state.teamAScore = 0;
        this.state.teamBScore = 0;
        this.state.lastWicket = '0';
        this.state.lastMan = '0';
        this.state.activeBatsman = 'A';
        // Clear batter and bowler display names for the new innings
        this.state.batsmanAName = '';
        this.state.batsmanBName = '';
        // Reset per-innings batter stats
        this.state.batters = {};
        this.state.bowlerName = '';
        // Reset bowler stats at innings change
        this.state.bowlerStats = {
            runs: 0,
            wickets: 0,
            overs: 0,
            balls: 0,
            maidens: 0,
            overRunsConceded: 0,
            wides: 0,
            noBalls: 0,
            dots: 0,
            fours: 0,
            sixes: 0,
        };
        this.state.bowlers = {};
        this.state.currentBowlerName = '';
        this.state.breakActive = false;
        // Ensure any wicket overlay is hidden starting the new innings
        this.state.wicketOverlayVisible = false;
        this.updateDisplay();
    }

    endMatchNow() {
        // End match immediately and show summary. If only first innings done, no result.
        const totalCompleted = (this.state.completedInningsHost + this.state.completedInningsVisitor);
        if (totalCompleted < 2) {
            const battingName = this.state.firstInningsSide === 'visitor'
                ? (this.state.teamVisitorName || 'VISITOR')
                : (this.state.teamHostName || 'HOST');
            this.state.matchResultText = 'No result';
            this.state.matchResultDetail = `Match ended at innings break. ${battingName} scored ${this.state.firstInns}.`;
        } else {
            // If both innings were completed, compute winner based on totals
            this._computeMatchResult();
        }
        this.state.breakActive = false;
        this.state.matchComplete = true;
        this.updateDisplay();
    }

    hideMatchSummary() {
        this.state.matchResultText = '';
        this.state.matchResultDetail = '';
        this.updateDisplay();
    }

    hideWicketOverlay() {
        this.state.wicketOverlayVisible = false;
        this.updateDisplay();
    }

    renderBattingCard() {
        const container = this.ui.battingCard;
        if (!container) return;
        const aName = this.state.batsmanAName || 'Batsman A';
        const bName = this.state.batsmanBName || 'Batsman B';
        const aRuns = this.state.teamAScore || 0;
        const bRuns = this.state.teamBScore || 0;
        const aBalls = this.state.batsmanABalls || 0;
        const bBalls = this.state.batsmanBBalls || 0;
        const aStar = this.state.activeBatsman === 'A' ? ' *' : '';
        const bStar = this.state.activeBatsman === 'B' ? ' *' : '';
        container.innerHTML = `
            <div class="card-title">Batting</div>
            <div class="batsman-row"><span>${aName}${aStar}</span><span>${aRuns} (${aBalls})</span></div>
            <div class="batsman-row"><span>${bName}${bStar}</span><span>${bRuns} (${bBalls})</span></div>
        `;
    }

    _finalizeMatch() {
        // Mark the current (second innings) completed
        if (this.state.battingSide === 'host') this.state.completedInningsHost++;
        else this.state.completedInningsVisitor++;
        this._computeMatchResult();
        this.state.matchComplete = true;
        this.state.breakActive = false;
        this.updateDisplay();
    }

    _computeMatchResult() {
        const firstSide = this.state.firstInningsSide;
        const firstName = firstSide === 'visitor' ? (this.state.teamVisitorName || 'VISITOR') : (this.state.teamHostName || 'HOST');
        const secondSide = firstSide === 'host' ? 'visitor' : 'host';
        const secondName = secondSide === 'visitor' ? (this.state.teamVisitorName || 'VISITOR') : (this.state.teamHostName || 'HOST');
        const firstTotal = this.state.firstInns || 0;
        const secondTotal = this.state.totalScore || 0;
        const secondWkts = this.state.wickets || 0;
        const secondOvers = `${this.state.overs}.${this.state.balls}`;
        if (secondTotal > firstTotal) {
            const wicketsRemaining = Math.max(0, (this.state.maxWickets || 10) - secondWkts);
            this.state.matchResultText = `${secondName} won by ${wicketsRemaining} wickets`;
        } else if (secondTotal < firstTotal) {
            const margin = firstTotal - secondTotal;
            this.state.matchResultText = `${firstName} won by ${margin} runs`;
        } else {
            this.state.matchResultText = 'Match tied';
        }
        // Simplified summary line: show only team names
        this.state.matchResultDetail = `${firstName} vs ${secondName}`;
    }

    _syncCurrentBowlerStats() {
        const name = this.state.currentBowlerName;
        if (!name) return;
        this.state.bowlers[name] = JSON.parse(JSON.stringify(this.state.bowlerStats));
    }

    renderBowlingCard() {
        if (!this.ui.bowlingCard) return;
        const container = this.ui.bowlingCard;
        const name = this.state.currentBowlerName || this.state.bowlerName || '';
        if (!name || !this.state.bowlers[name]) {
            container.innerHTML = '<div class="card-title">Bowling</div><div class="bowler-row"><div class="bowler-name">No bowler set</div><div class="bowler-stats">Select a bowler or deliver a ball</div></div>';
            return;
        }
        const s = this.state.bowlers[name];
        const econOvers = s.overs + (s.balls / 6);
        const econ = econOvers > 0 ? (s.runs / econOvers).toFixed(1) : '0.0';
        const html = `<div class="card-title">Bowling</div><div class="bowler-row"><div class="bowler-name">${name}</div><div class="bowler-stats">${s.overs}.${s.balls}-${s.maidens}-${s.runs}-${s.wickets} (Econ ${econ})</div></div>`;
        container.innerHTML = html;
    }

    _ensureCurrentBowler() {
        if (this.state.currentBowlerName && this.state.bowlerName) return;
        const fallback = this.state.bowlerName || 'Unknown Bowler';
        this.state.bowlerName = fallback;
        this.state.currentBowlerName = fallback;
        if (!this.state.bowlers[fallback]) {
            this.state.bowlers[fallback] = {
                runs: 0,
                wickets: 0,
                overs: 0,
                balls: 0,
                maidens: 0,
                overRunsConceded: 0,
                wides: 0,
                noBalls: 0,
                dots: 0,
                fours: 0,
                sixes: 0,
            };
        }
        // Load into current bowler stats if they’re empty
        if (!this.state.bowlerStats || typeof this.state.bowlerStats !== 'object') {
            this.state.bowlerStats = JSON.parse(JSON.stringify(this.state.bowlers[fallback]));
        }
    }
    
    // Ensure per-over baseline snapshot exists at the start of the over,
    // even if the first events are wides/no-balls (non-legal deliveries)
    _ensureOverBaseline() {
        if ((this.state.balls || 0) === 0 && !this.state.currentOverBowlerBaseline) {
            this.state.currentOverBowlerBaseline = JSON.parse(JSON.stringify(this.state.bowlerStats));
            this.state.currentOverBaselineName = this.state.currentBowlerName || this.state.bowlerName || '';
        }
    }

    toggleNamesOverlay() {
        this.state.namesOverlayVisible = !this.state.namesOverlayVisible;
        this.updateDisplay();
    }
}

function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

function toggleSettings() {
    const settingsPanel = document.getElementById('settings-panel');
    settingsPanel.classList.toggle('hidden');
}

function updateColors() {
    const bgColor = document.getElementById('bg-color').value;
    const textColor = document.getElementById('text-color').value;
    document.body.style.backgroundColor = bgColor;
    document.body.style.color = textColor;
}

function updateFontSize() {
    const fontSize = document.getElementById('font-size').value;
    document.body.style.fontSize = `${fontSize}px`;
}

// Initialize the scoreboard
document.addEventListener('DOMContentLoaded', () => {
    new CricketScoreboard();
});