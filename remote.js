class CricketRemote {
    constructor() {
        this.channel = new BroadcastChannel('cricket_scoreboard');
        this.connectionStatus = document.getElementById('status-indicator');
        this.maxOvers = 20;
        this.maxWickets = 10;
        this.team1Name = 'Team 1';
        this.team2Name = 'Team 2';
        this.battingSide = 'host';
        this.history = [];
        this.currentBowler = {
            name: 'Bowler Name',
            overs: 0,
            balls: 0,
            runs: 0,
            wickets: 0
        };
        
        this.initializeElements();
        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        this.updateConnectionStatus();
        this.updateLiveStats();
        // Listen for scoreboard broadcasts to stay in sync
        this.channel.onmessage = (event) => this.handleScoreboardMessage(event.data);
        
        // Check connection status periodically
        setInterval(() => this.updateConnectionStatus(), 1000);
        
        // Update live stats every second
        setInterval(() => this.updateLiveStats(), 1000);
    }

    handleScoreboardMessage(data) {
        const { action, value } = data || {};
        if (action === 'stateUpdate' && value) {
            // Track batting side so remote stays consistent with scoreboard innings
            if (typeof value.battingSide === 'string') {
                this.battingSide = value.battingSide;
            }
            // Optionally, future: update remote live stats or labels here using value fields
        }
    }
    
    initializeElements() {
        // Settings elements
        this.maxOversInput = document.getElementById('max-overs');
        this.maxWicketsInput = document.getElementById('max-wickets');
        
        // Team elements
        this.team1NameInput = document.getElementById('team1-name');
        this.team2NameInput = document.getElementById('team2-name');
        this.team1ScoreDisplay = document.getElementById('team1-score-display');
        this.team2ScoreDisplay = document.getElementById('team2-score-display');
        this.team1OversDisplay = document.getElementById('team1-overs-display');
        this.team2OversDisplay = document.getElementById('team2-overs-display');
        
        // Batsman elements
        this.team1Batsman1Input = document.getElementById('team1-batsman1');
        this.team1Batsman2Input = document.getElementById('team1-batsman2');
        this.team2Batsman1Input = document.getElementById('team2-batsman1');
        this.team2Batsman2Input = document.getElementById('team2-batsman2');
        
        // Bowler elements
        this.bowlerNameInput = document.getElementById('bowler-name-input');
        this.bowlerNameDisplay = document.getElementById('bowler-name-display');
        this.bowlerFiguresDisplay = document.getElementById('bowler-figures-display');
        this.bowlerOversDisplay = document.getElementById('bowler-overs-display');
        
        // Target elements
        this.targetInput = document.getElementById('target-input');
        
        // Stats elements
        this.liveStatsContent = document.getElementById('live-stats-content');
        
        // Load saved settings
        this.loadSettings();
    }
    
    setupEventListeners() {
        // Settings
        if (this.maxOversInput) this.maxOversInput.addEventListener('change', () => this.updateSettings());
        if (this.maxWicketsInput) this.maxWicketsInput.addEventListener('change', () => this.updateSettings());
        
        // Team names
        if (this.team1NameInput) this.team1NameInput.addEventListener('input', () => this.updateTeamName(1));
        if (this.team2NameInput) this.team2NameInput.addEventListener('input', () => this.updateTeamName(2));

        // Batsman name inputs
        if (this.team1Batsman1Input) this.team1Batsman1Input.addEventListener('input', (e) => this.updateBatsmanName(1, 0, e.target.value));
        if (this.team1Batsman2Input) this.team1Batsman2Input.addEventListener('input', (e) => this.updateBatsmanName(1, 1, e.target.value));
        if (this.team2Batsman1Input) this.team2Batsman1Input.addEventListener('input', (e) => this.updateBatsmanName(2, 0, e.target.value));
        if (this.team2Batsman2Input) this.team2Batsman2Input.addEventListener('input', (e) => this.updateBatsmanName(2, 1, e.target.value));

        // Bowler controls
        const updateBowlerBtn = document.getElementById('update-bowler');
        const bowlerBallBtn = document.getElementById('bowler-ball');
        const bowlerWicketBtn = document.getElementById('bowler-wicket');
        const resetBowlerBtn = document.getElementById('reset-bowler');

        if (updateBowlerBtn) updateBowlerBtn.addEventListener('click', () => {
            const bowlerName = this.bowlerNameInput.value;
            if (bowlerName) this.updateBowlerName(bowlerName);
        });
        if (bowlerBallBtn) bowlerBallBtn.addEventListener('click', () => this.addBowlerBall());
        if (bowlerWicketBtn) bowlerWicketBtn.addEventListener('click', () => this.addBowlerWicket());
        if (resetBowlerBtn) resetBowlerBtn.addEventListener('click', () => this.resetBowler());
        
        // Team 1 controls
        const team1Buttons = ['1', '2', '3', '4', '5', '6', 'wicket', 'over', 'wide', 'no-ball'];
        team1Buttons.forEach(action => {
            const button = document.getElementById(`team1-${action}`);
            if (button) {
                if (action === 'wicket') {
                    button.addEventListener('click', () => this.addWicket(1));
                } else if (action === 'over') {
                    button.addEventListener('click', () => this.addOver(1));
                } else if (action === 'wide') {
                    button.addEventListener('click', () => this.addWide(1));
                } else if (action === 'no-ball') {
                    button.addEventListener('click', () => this.addNoBall(1));
                } else {
                    button.addEventListener('click', () => this.addRuns(1, parseInt(action)));
                }
            }
        });
        
        // Team 2 controls
        const team2Buttons = ['1', '2', '3', '4', '5', '6', 'wicket', 'over', 'wide', 'no-ball'];
        team2Buttons.forEach(action => {
            const button = document.getElementById(`team2-${action}`);
            if (button) {
                if (action === 'wicket') {
                    button.addEventListener('click', () => this.addWicket(2));
                } else if (action === 'over') {
                    button.addEventListener('click', () => this.addOver(2));
                } else if (action === 'wide') {
                    button.addEventListener('click', () => this.addWide(2));
                } else if (action === 'no-ball') {
                    button.addEventListener('click', () => this.addNoBall(2));
                } else {
                    button.addEventListener('click', () => this.addRuns(2, parseInt(action)));
                }
            }
        });
        
        // Target controls
        const setTargetBtn = document.getElementById('set-target');
        const clearTargetBtn = document.getElementById('clear-target');
        const switchInningsBtn = document.getElementById('switch-innings');
        const resetMatchBtn = document.getElementById('reset-match');
        
        if (setTargetBtn) setTargetBtn.addEventListener('click', () => this.setTarget());
        if (clearTargetBtn) clearTargetBtn.addEventListener('click', () => this.clearTarget());
        if (switchInningsBtn) switchInningsBtn.addEventListener('click', () => this.switchInnings());
        if (resetMatchBtn) resetMatchBtn.addEventListener('click', () => this.resetMatch());
        
        // Advanced controls
        const undoBtn = document.getElementById('undo-action');
        const statsBtn = document.getElementById('show-stats');
        const exportBtn = document.getElementById('export-data');
        
        if (undoBtn) undoBtn.addEventListener('click', () => this.undoLastAction());
        if (statsBtn) statsBtn.addEventListener('click', () => this.showStatistics());
        if (exportBtn) exportBtn.addEventListener('click', () => this.exportData());
    }
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT') return; // Don't interfere with input fields
            
            switch(e.key.toLowerCase()) {
                // Team 1 shortcuts
                case 'q': this.addRuns(1, 1); break;
                case 'w': this.addRuns(1, 2); break;
                case 'e': this.addRuns(1, 3); break;
                case 'r': this.addRuns(1, 4); break;
                case 't': this.addRuns(1, 5); break;
                case 'y': this.addRuns(1, 6); break;
                case 'a': this.addWicket(1); break;
                case 's': this.addOver(1); break;
                
                // Team 2 shortcuts
                case 'u': this.addRuns(2, 1); break;
                case 'i': this.addRuns(2, 2); break;
                case 'o': this.addRuns(2, 3); break;
                case 'p': this.addRuns(2, 4); break;
                case '[': this.addRuns(2, 5); break;
                case ']': this.addRuns(2, 6); break;
                case 'j': this.addWicket(2); break;
                case 'k': this.addOver(2); break;
                
                // Other shortcuts
                case 'z': this.undoLastAction(); break;
                case 'escape': this.resetMatch(); break;
            }
        });
    }
    
    addRuns(team, runs) {
        this.saveAction('runs', { team, runs });
        // Align with scoreboard message format
        this.channel.postMessage({
            action: 'addRuns',
            value: { runs }
        });
    }
    
    addWicket(team) {
        this.saveAction('wicket', { team });
        this.channel.postMessage({
            action: 'addWicket'
        });
    }
    
    addOver(team) {
        this.saveAction('over', { team });
        // Scoreboard expects 'endOver' to close an over
        this.channel.postMessage({
            action: 'endOver'
        });
    }
    
    addWide(team) {
        this.saveAction('wide', { team });
        this.channel.postMessage({
            action: 'addWide'
        });
    }
    
    addNoBall(team) {
        this.saveAction('no-ball', { team });
        this.channel.postMessage({
            action: 'addNoBall'
        });
    }
    
    setTarget() {
        const target = parseInt(this.targetInput.value);
        if (target && target > 0) {
            this.channel.postMessage({
                action: 'setTarget'
            });
            this.targetInput.value = '';
        }
    }
    
    clearTarget() {
        this.channel.postMessage({
            action: 'clearTarget'
        });
    }
    
    switchInnings() {
        this.channel.postMessage({
            action: 'switchInnings'
        });
    }
    
    resetMatch() {
        if (confirm('Are you sure you want to reset the entire match? This cannot be undone.')) {
            this.channel.postMessage({
                action: 'resetMatch'
            });
            this.history = [];
            this.updateLiveStats();
        }
    }
    
    updateTeamName(team) {
        const name = team === 1 ? this.team1NameInput.value : this.team2NameInput.value;
        // Not directly supported by scoreboard; leaving as no-op broadcast
        this.channel.postMessage({
            action: 'stateUpdate',
            value: { [`team${team}Name`]: name }
        });
    }

    updateBatsmanName(team, batsmanIndex, name) {
        // Map to scoreboard’s A/B batter names
        const action = batsmanIndex === 0 ? 'setBatsmanAName' : 'setBatsmanBName';
        this.channel.postMessage({
            action,
            value: { name }
        });
    }

    updateBowlerName(name) {
        this.channel.postMessage({
            action: 'setBowlerName',
            value: { name }
        });
        
        if (this.bowlerNameDisplay) {
            this.bowlerNameDisplay.textContent = name;
        }
    }

    addBowlerBall() {
        // Send a legal dot ball through the unified delivery pipeline
        this.channel.postMessage({
            action: 'deliverBall',
            value: { runs: 0 }
        });
        
        // Update local display
        if (this.currentBowler) {
            this.currentBowler.balls += 1;
            if (this.currentBowler.balls === 6) {
                this.currentBowler.overs += 1;
                this.currentBowler.balls = 0;
            }
            this.updateBowlerDisplay();
        }
    }

    addBowlerWicket() {
        // Send a wicket through the unified delivery pipeline
        this.channel.postMessage({
            action: 'deliverBall',
            value: { wicket: true, wicketType: 'other' }
        });
        
        if (this.currentBowler) {
            this.currentBowler.wickets += 1;
            this.updateBowlerDisplay();
        }
    }

    resetBowler() {
        this.channel.postMessage({
            type: 'resetBowler'
        });
        
        this.currentBowler = {
            name: 'Bowler Name',
            overs: 0,
            balls: 0,
            runs: 0,
            wickets: 0
        };
        this.updateBowlerDisplay();
        
        if (this.bowlerNameInput) {
            this.bowlerNameInput.value = '';
        }
    }

    updateBowlerDisplay() {
        if (this.bowlerFiguresDisplay) {
            this.bowlerFiguresDisplay.textContent = `${this.currentBowler.wickets}-${this.currentBowler.runs}`;
        }
        if (this.bowlerOversDisplay) {
            this.bowlerOversDisplay.textContent = `(${this.currentBowler.overs}.${this.currentBowler.balls})`;
        }
    }
    
    updateSettings() {
        this.maxOvers = parseInt(this.maxOversInput.value) || 20;
        this.maxWickets = parseInt(this.maxWicketsInput.value) || 10;
        
        this.channel.postMessage({
            type: 'updateSettings',
            maxOvers: this.maxOvers,
            maxWickets: this.maxWickets
        });
        
        this.saveSettings();
    }
    
    saveAction(type, data) {
        this.history.push({
            type: type,
            data: data,
            timestamp: Date.now()
        });
    }
    
    undoLastAction() {
        if (this.history.length > 0) {
            this.history.pop();
            this.channel.postMessage({
                action: 'undoLastBall'
            });
        }
    }
    
    showStatistics() {
        this.channel.postMessage({
            type: 'showStatistics'
        });
    }
    
    exportData() {
        this.channel.postMessage({
            type: 'exportData'
        });
    }
    
    updateConnectionStatus() {
        // Simple connection check - in a real app, you'd have a proper heartbeat
        if (this.channel) {
            this.connectionStatus.className = 'connected';
            this.connectionStatus.textContent = '● Connected';
        } else {
            this.connectionStatus.className = 'disconnected';
            this.connectionStatus.textContent = '○ Disconnected';
        }
    }
    
    updateLiveStats() {
        // This would normally get data from the scoreboard
        // For now, we'll just show a placeholder
        this.liveStatsContent.innerHTML = `
            <div>RR: -</div>
            <div>Req RR: -</div>
            <div>Partnership: -</div>
        `;
    }
    
    saveSettings() {
        const settings = {
            maxOvers: this.maxOvers,
            maxWickets: this.maxWickets,
            team1Name: this.team1NameInput.value,
            team2Name: this.team2NameInput.value
        };
        localStorage.setItem('cricketRemoteSettings', JSON.stringify(settings));
    }
    
    loadSettings() {
        const saved = localStorage.getItem('cricketRemoteSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.maxOversInput.value = settings.maxOvers || 20;
            this.maxWicketsInput.value = settings.maxWickets || 10;
            this.team1NameInput.value = settings.team1Name || 'Team 1';
            this.team2NameInput.value = settings.team2Name || 'Team 2';
            this.maxOvers = settings.maxOvers || 20;
            this.maxWickets = settings.maxWickets || 10;
        }
    }
}

// Initialize the remote when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CricketRemote();
});