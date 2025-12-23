class ChristmasWerewolf {
    constructor() {
        this.players = [];
        this.roles = [];
        this.currentPlayerIndex = 0;
        this.phase = 'setup'; // setup, roleReveal, night, day, gameOver
        this.eliminatedPlayers = [];
        this.selectedPlayer = null;
        this.votes = {};
        this.protectedPlayer = null;
        this.santaGuessResult = '';
        this.roundNumber = 1;
        this.gameLog = []; // New game log array
        this.gameStartTime = null;
        this.soundEnabled = true;
        this.sounds = {}; // Sound cache

        this.roleDefinitions = {
            grinch: {
                name: 'Grinch',
                icon: '<img src="download.jpg" alt="Grinch" style="width: 1em; height: 1em; object-fit: cover; border-radius: 3px;">',
                team: 'evil',
                description: 'You want to ruin Christmas! Work with other Grinches to sabotage the workshop and eliminate all the Christmas spirits.',
                nightAction: true,
                eliminationMessages: [
                    "sabotaged the toy conveyor belt, causing chaos in the workshop",
                    "poisoned the hot cocoa in the break room",
                    "cut the power lines to the Christmas light factory",
                    "released all the reindeer from their stables",
                    "froze the pipes in the gingerbread bakery"
                ]
            },
            santa: {
                name: 'Santa Claus',
                icon: '🎅',
                team: 'good',
                description: 'You are the jolly Santa! Each night, you can guess a player\'s role using your Christmas magic. If correct, it\'s revealed to everyone.',
                special: 'role_guess',
                nightAction: true,
                eliminationMessages: [
                    "was found unconscious in his sleigh after the Grinches tampered with the navigation system",
                    "collapsed from exhaustion after the Grinches sabotaged the cookie supply",
                    "got trapped in the chimney by Grinch trickery",
                    "was overwhelmed by all the naughty list reports the Grinches forged"
                ]
            },
            elf: {
                name: 'Christmas Elf',
                icon: '🧝',
                team: 'good',
                description: 'You are one of Santa\'s helpers! Work with Santa and other good players to save the Christmas workshop.',
                eliminationMessages: [
                    "slipped off the toy conveyor belt that was sabotaged by the Grinches",
                    "got caught in a trap while working late in the workshop",
                    "was buried under an avalanche of broken toys",
                    "fell into the hot chocolate vat after the Grinches loosened the safety rails",
                    "got lost in the blizzard while delivering supplies between workshops"
                ]
            },
            reindeer: {
                name: 'Reindeer',
                icon: '🦌',
                team: 'good',
                description: 'You help guide Santa\'s sleigh! You\'re on the good team but don\'t know who anyone else is.',
                eliminationMessages: [
                    "got spooked by Grinch pranks and ran off into the snowy wilderness",
                    "ate poisoned carrots left by the Grinches near the stable",
                    "got tangled in Christmas lights that were sabotaged to be extra sticky",
                    "slipped on ice that the Grinches spread around the landing pad",
                    "was lured away by fake distress calls from the Grinches"
                ]
            },
            snowman: {
                name: 'Snowman',
                icon: '⛄',
                team: 'good',
                description: 'You\'re a magical snowman who can protect players! Each night, choose someone to shield with your winter magic.',
                special: 'protect',
                nightAction: true,
                eliminationMessages: [
                    "melted away after the Grinches turned up the workshop heating",
                    "was knocked over by a runaway sleigh the Grinches sent careening down the hill",
                    "lost his magic hat to Grinch thieves and slowly faded away",
                    "was buried under coal that the Grinches dumped from the naughty list storage"
                ]
            },
            jester: {
                name: 'Jack in the Box',
                icon: '🎁',
                team: 'jester',
                description: 'You\'re a mischievous Jack in the Box toy! Your goal is to get VOTED OUT during the day phase. Pop out and surprise everyone by winning alone!',
                eliminationMessages: [
                    "was voted out by the villagers, but surprise! The Jack popped out and won the game!",
                    "got eliminated, but it was all part of the plan - Jack in the Box springs to victory!",
                    "was sent away, only to reveal the ultimate Christmas surprise - a solo victory!"
                ]
            }
        };

        this.initializeEventListeners();
    }

    getThemedEliminationMessage(player, isNight = true) {
        // Special handling for Jack in the Box
        if (player.role === 'jester' && !isNight) {
            const jackMessages = [
                `🎁 SURPRISE! 🎁\n\nThey thought they were voting out trouble,\nBut the Jack popped out on the double!\n${player.name} was the toy in disguise—\nA Christmas surprise before their eyes!\n\nThe Jack in the Box wins the game!`,

                `🎪 POP GOES THE JACK! 🎪\n\nWith a spring and a bounce and a "How do you do?"\n${player.name} fooled the village through and through!\nNot a Grinch, not a helper, but a toy so sly—\nThe Jack in the Box says "Goodbye!"\n\nVictory belongs to the surprise!`,

                `🎁 JACK'S CHRISTMAS SURPRISE! 🎁\n\nThey voted and pointed with confident cheer,\nBut ${player.name} had a secret, oh dear!\nA Jack in the Box with a mischievous plan—\nTo pop out and win as only Jack can!\n\nThe toy takes the prize!`
            ];

            return jackMessages[Math.floor(Math.random() * jackMessages.length)];
        }

        // Night elimination messages (general atmospheric)
        const nightMessages = [
            "As the snow settles, one villager won't be waking up to presents this morning.",
            "The bells keep ringing… but they won't hear them anymore.",
            "A stocking hangs empty. They have been taken out during the night.",
            "Christmas morning comes with one less seat at the table.",
            "Footprints in the snow lead away from their house… but none lead back.",
            "The fire's still warm, the cocoa untouched. They are gone.",
            "Under the twinkling lights, a body is discovered—Christmas cheer shattered.",
            "The carolers fall silent as the village discovers they didn't survive the night.",
            "A red stain spreads across the snow. They have been eliminated.",
            "Christmas magic couldn't save them from the Grinches."
        ];

        // Dr. Seuss style night messages
        const seussNightMessages = [
            `In Whoville they waited for morning to glow,\nBut oh dear, oh my, someone's missing below!\nWith a gasp and a shout and a terrible fuss,\nThey found poor ${player.name}—no longer with us.`,

            `They checked all the stockings, they peeked by the tree,\nThey looked near the cocoa and under the knee,\nBut who was not breathing? Who failed the night test?\nIt was ${player.name}, alas, now laid down to rest.`,

            `The snow it went crunch and the wind went whoo-whoo,\nSomething felt wrong—and the villagers knew.\nThey followed the trail with a shiver and gulp,\nAnd found ${player.name} was missing their holiday pulse.`,

            `Oh the bells they went jingle, the lights they went glow,\nBut something went terribly wrong in the snow!\nFor while all were dreaming of presents and play,\n${player.name} was quite rudely taken away.`,

            `They looked left and right, they looked up and around,\nThen SOMEONE cried out, "There's a body we found!"\nWith a gasp and a groan and a dramatic fuss,\nIt was ${player.name}—no longer among us.`
        ];

        // Day voting messages for innocent players
        const innocentVotedMessages = [
            `They pointed and shouted, they voted with flair,\nBut OH what a blunder—this wasn't quite fair!\nFor ${player.name} was as kind as a warm cup of punch…\nNot a Grinch at all! Just an Innocent—CRUNCH.`,

            `The vote went this way and the gavel went BAM,\nBut goodness, oh mercy—this plan was a sham!\n${player.name} loved the village, the cheer, and the lights,\nAn Innocent voted out—oh terrible sights!`,

            `They thought they were clever, they thought they were slick,\nBut this was a choice that was terribly quick.\nFor ${player.name} was not sneaky, not shady, not mean—\nAn Innocent soul in a Grinch-hunting scene.`,

            `With murmurs and whispers and pointing galore,\nThe village cried "Grinch!" and then cried it once more.\nBut OH what a twist! What a tragic event!\n${player.name} was not evil—they were Innocent!`
        ];

        // Day voting messages for Grinches
        const grinchVotedMessages = [
            `They gasped and they cheered as the truth was revealed,\nFor finally, FINALLY, the Grinch was unsealed!\n${player.name} was the villain—no denying the stench—\nA Grinch has been caught! Off the board! Off the bench!`,

            `They plotted, they lied, they smirked and they schemed,\nBut the village woke up from the lies they'd been dreamed.\n${player.name} was the Grinch with a heart far too small—\nAnd out they now go, scarf and lies and all!`,

            `The vote came down heavy, the verdict came quick,\nAnd WHAM went the truth like a holiday brick.\n${player.name} was the Grinch sneaking through in the night—\nAnd Whoville cried, "YES! We got one right!"`,

            `With a gasp and a cheer and a triumphant shout,\nThe village declared, "That Grinch is OUT!"\n${player.name} had been sneaky, deceitful, and rude—\nA true holiday villain—EXPELLED and SUBDUED!`
        ];

        if (isNight) {
            // 70% chance for Dr. Seuss style, 30% for regular atmospheric
            if (Math.random() < 0.7) {
                const randomSeuss = seussNightMessages[Math.floor(Math.random() * seussNightMessages.length)];
                return randomSeuss;
            } else {
                const randomNight = nightMessages[Math.floor(Math.random() * nightMessages.length)];
                return randomNight.replace(/they|them|their/gi, player.name);
            }
        } else {
            // Day voting - check if player is Grinch or innocent
            if (player.role === 'grinch') {
                const randomGrinch = grinchVotedMessages[Math.floor(Math.random() * grinchVotedMessages.length)];
                return randomGrinch;
            } else {
                const randomInnocent = innocentVotedMessages[Math.floor(Math.random() * innocentVotedMessages.length)];
                return randomInnocent;
            }
        }
    }

    initializeEventListeners() {
        document.getElementById('player-count').addEventListener('input', () => {
            this.updateRoleDistribution();
            this.updatePlayerNameInputs();
        });
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        document.getElementById('reveal-role').addEventListener('click', () => this.revealRole());
        document.getElementById('hide-role').addEventListener('click', () => this.hideRole());
        document.getElementById('grinch-ready').addEventListener('click', () => this.showGrinchSelection());
        document.getElementById('snowman-ready').addEventListener('click', () => this.showSnowmanSelection());
        document.getElementById('confirm-grinch-action').addEventListener('click', () => this.confirmGrinchAction());
        document.getElementById('confirm-snowman-action').addEventListener('click', () => this.confirmSnowmanAction());
        document.getElementById('skip-grinch-action').addEventListener('click', () => this.skipGrinchAction());
        document.getElementById('skip-snowman-action').addEventListener('click', () => this.skipSnowmanAction());
        document.getElementById('santa-ready').addEventListener('click', () => this.showSantaSelection());
        document.getElementById('make-guess').addEventListener('click', () => this.makeSantaGuess());
        document.getElementById('skip-guess').addEventListener('click', () => this.skipSantaGuess());
        document.getElementById('continue-after-santa').addEventListener('click', () => this.startDayPhase());
        document.getElementById('confirm-vote').addEventListener('click', () => this.confirmVote());
        document.getElementById('continue-after-vote').addEventListener('click', () => this.continueAfterVote());
        document.getElementById('new-game').addEventListener('click', () => this.resetGame());
        document.getElementById('export-log').addEventListener('click', () => this.exportGameLog());
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());

        // Setup mode radio buttons
        document.querySelectorAll('input[name="setup-mode"]').forEach(radio => {
            radio.addEventListener('change', () => this.toggleSetupMode());
        });

        // Custom role inputs
        document.querySelectorAll('#custom-roles input').forEach(input => {
            input.addEventListener('input', () => this.updateCustomTotal());
        });

        // Initialize role distribution display
        this.updateRoleDistribution();

        // Initialize player name inputs
        this.updatePlayerNameInputs();

        // Initialize sound system
        this.initializeSounds();

        // Add click sounds to all buttons
        this.addButtonClickSounds();

        // Initialize setup mode (ensure correct initial state)
        this.toggleSetupMode();
    }

    updateRoleDistribution() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const isCustomMode = document.querySelector('input[name="setup-mode"]:checked').value === 'custom';

        if (isCustomMode) {
            document.getElementById('target-total').textContent = playerCount;
            this.updateCustomTotal();
            return;
        }

        const distribution = this.calculateRoleDistribution(playerCount);

        const container = document.getElementById('role-distribution');
        container.innerHTML = '<h3>Role Distribution:</h3>';

        Object.entries(distribution).forEach(([role, count]) => {
            if (count > 0) {
                const roleInfo = this.roleDefinitions[role];
                const div = document.createElement('div');
                div.className = 'role-item';
                div.innerHTML = `
                    <span>${roleInfo.icon} ${roleInfo.name}</span>
                    <span>${count}</span>
                `;
                container.appendChild(div);
            }
        });
    }

    toggleSetupMode() {
        const isCustomMode = document.querySelector('input[name="setup-mode"]:checked').value === 'custom';
        const customRoles = document.getElementById('custom-roles');
        const roleDistribution = document.getElementById('role-distribution');

        console.log('Toggle setup mode:', isCustomMode ? 'custom' : 'auto');

        if (isCustomMode) {
            customRoles.classList.remove('hidden');
            roleDistribution.classList.add('hidden');
            this.updateCustomRoleInputs();
        } else {
            customRoles.classList.add('hidden');
            roleDistribution.classList.remove('hidden');
            this.updateRoleDistribution();
        }
    }

    updateCustomRoleInputs() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const distribution = this.calculateRoleDistribution(playerCount);

        // Set default values based on auto distribution
        document.getElementById('custom-grinch').value = distribution.grinch;
        document.getElementById('custom-santa').value = distribution.santa;
        document.getElementById('custom-elf').value = distribution.elf;
        document.getElementById('custom-reindeer').value = distribution.reindeer;
        document.getElementById('custom-snowman').value = distribution.snowman;
        document.getElementById('custom-jester').value = distribution.jester;

        document.getElementById('target-total').textContent = playerCount;
        this.updateCustomTotal();
    }

    updateCustomTotal() {
        const grinch = parseInt(document.getElementById('custom-grinch').value) || 0;
        const santa = parseInt(document.getElementById('custom-santa').value) || 0;
        const elf = parseInt(document.getElementById('custom-elf').value) || 0;
        const reindeer = parseInt(document.getElementById('custom-reindeer').value) || 0;
        const snowman = parseInt(document.getElementById('custom-snowman').value) || 0;
        const jester = parseInt(document.getElementById('custom-jester').value) || 0;

        const total = grinch + santa + elf + reindeer + snowman + jester;
        const target = parseInt(document.getElementById('target-total').textContent);

        document.getElementById('custom-total').textContent = total;

        const totalDiv = document.querySelector('.custom-total');
        if (total === target && grinch >= 1) {
            totalDiv.classList.remove('invalid');
        } else {
            totalDiv.classList.add('invalid');
        }
    }

    getCustomRoleDistribution() {
        return {
            grinch: parseInt(document.getElementById('custom-grinch').value) || 0,
            santa: parseInt(document.getElementById('custom-santa').value) || 0,
            elf: parseInt(document.getElementById('custom-elf').value) || 0,
            reindeer: parseInt(document.getElementById('custom-reindeer').value) || 0,
            snowman: parseInt(document.getElementById('custom-snowman').value) || 0,
            jester: parseInt(document.getElementById('custom-jester').value) || 0
        };
    }

    updatePlayerNameInputs() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const container = document.getElementById('player-names-grid');

        container.innerHTML = '';

        for (let i = 1; i <= playerCount; i++) {
            const div = document.createElement('div');
            div.className = 'player-name-input';

            div.innerHTML = `
                <label for="player-name-${i}">Player ${i}:</label>
                <input type="text" id="player-name-${i}" placeholder="Enter name..." maxlength="20">
            `;

            container.appendChild(div);
        }
    }

    logEvent(type, message, details = {}) {
        const timestamp = new Date().toLocaleTimeString();
        this.gameLog.push({
            timestamp,
            round: this.roundNumber,
            phase: this.phase,
            type,
            message,
            details
        });
        console.log(`[${timestamp}] ${type}: ${message}`);
    }

    exportGameLog() {
        const gameEndTime = new Date();
        const gameDuration = this.gameStartTime ?
            Math.round((gameEndTime - this.gameStartTime) / 1000 / 60) : 0;

        const logContent = `
🎄 HOW THE GRINCHES STOLE MAFIA - GAME LOG 🎄
=============================================

Game Started: ${this.gameStartTime ? this.gameStartTime.toLocaleString() : 'Unknown'}
Game Ended: ${gameEndTime.toLocaleString()}
Duration: ${gameDuration} minutes
Total Players: ${this.players.length}

FINAL ROLES:
${this.players.map(p => {
            const roleInfo = this.roleDefinitions[p.role];
            const status = p.alive ? '✅ Survived' : '💀 Eliminated';
            return `${p.name}: ${roleInfo.icon} ${roleInfo.name} - ${status}`;
        }).join('\n')}

GAME EVENTS:
============
${this.gameLog.map(event =>
            `[Round ${event.round} - ${event.phase.toUpperCase()}] ${event.timestamp}: ${event.message}`
        ).join('\n')}

Generated by How the Grinches Stole Mafia
        `.trim();

        // Create and download the file
        const blob = new Blob([logContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `grinch-mafia-log-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.logEvent('SYSTEM', 'Game log exported successfully');
    }

    // Sound System
    initializeSounds() {
        // Create audio context for Web Audio API sounds
        this.audioContext = null;

        // Try to initialize audio context (will be done on first user interaction)
        this.initAudioContext();
    }

    initAudioContext() {
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                console.log('Web Audio API not supported');
                this.audioContext = null;
            }
        }
    }

    // Generate Christmas-themed sound effects using Web Audio API
    playSound(type) {
        if (!this.soundEnabled || !this.audioContext) return;

        // Resume audio context if suspended (required by browsers)
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        switch (type) {
            case 'bell':
                this.playBellSound();
                break;
            case 'sleighBells':
                this.playSleighBells();
                break;
            case 'spooky':
                this.playSpookySound();
                break;
            case 'victory':
                this.playVictoryFanfare();
                break;
            case 'defeat':
                this.playDefeatSound();
                break;
            case 'surprise':
                this.playSurpriseSound();
                break;
            case 'click':
                this.playClickSound();
                break;
            case 'whoosh':
                this.playWhooshSound();
                break;
            case 'correct':
                this.playCorrectSound();
                break;
            case 'wrong':
                this.playWrongSound();
                break;
        }
    }

    playBellSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.3);

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    playSleighBells() {
        const frequencies = [659, 784, 880, 1047]; // E, G, A, C
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                oscillator.type = 'sine';

                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + 0.2);
            }, index * 100);
        });
    }

    playSpookySound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(100, this.audioContext.currentTime + 1);
        oscillator.type = 'sawtooth';

        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.5);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 1);
    }

    playVictoryFanfare() {
        const melody = [523, 659, 784, 1047]; // C, E, G, C
        melody.forEach((freq, index) => {
            setTimeout(() => {
                const oscillator = this.audioContext.createOscillator();
                const gainNode = this.audioContext.createGain();

                oscillator.connect(gainNode);
                gainNode.connect(this.audioContext.destination);

                oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                oscillator.type = 'square';

                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);

                oscillator.start(this.audioContext.currentTime);
                oscillator.stop(this.audioContext.currentTime + 0.4);
            }, index * 200);
        });
    }

    playDefeatSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 1);
        oscillator.type = 'triangle';

        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 1);
    }

    playSurpriseSound() {
        // Jack in the Box pop sound
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.3);

        gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
    }

    playClickSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
        oscillator.type = 'square';

        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    playWhooshSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.5);
        oscillator.type = 'sawtooth';

        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    playCorrectSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime); // C
        oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1); // E
        oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2); // G

        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.4);
    }

    playWrongSound() {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(250, this.audioContext.currentTime + 0.2);
        oscillator.type = 'square';

        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);

        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.4);
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const button = document.getElementById('sound-toggle');
        if (button) {
            button.textContent = this.soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
            button.style.opacity = this.soundEnabled ? '1' : '0.6';
        }

        // Initialize audio context on first interaction
        if (this.soundEnabled && !this.audioContext) {
            this.initAudioContext();
        }

        // Play a test sound when enabling
        if (this.soundEnabled) {
            setTimeout(() => this.playSound('bell'), 100);
        }
    }

    addButtonClickSounds() {
        // Add click sound to all buttons
        document.addEventListener('click', (event) => {
            if (event.target.classList.contains('btn') || event.target.classList.contains('player-button')) {
                this.playSound('click');
            }
        });
    }

    calculateRoleDistribution(playerCount) {
        const grinchCount = Math.floor(playerCount / 3);
        const santaCount = 1;
        const jesterCount = playerCount >= 6 ? 1 : 0; // Add Jack in the Box for 6+ players
        const elfCount = Math.min(2, Math.floor((playerCount - grinchCount - santaCount - jesterCount) / 2));
        const remainingCount = playerCount - grinchCount - santaCount - elfCount - jesterCount;

        return {
            grinch: grinchCount,
            santa: santaCount,
            jester: jesterCount,
            elf: elfCount,
            reindeer: Math.floor(remainingCount / 2),
            snowman: Math.ceil(remainingCount / 2)
        };
    }

    startGame() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        if (playerCount < 4) {
            alert('Need at least 4 players to play!');
            return;
        }

        const isCustomMode = document.querySelector('input[name="setup-mode"]:checked').value === 'custom';

        if (isCustomMode) {
            const customDistribution = this.getCustomRoleDistribution();
            const total = Object.values(customDistribution).reduce((sum, count) => sum + count, 0);

            if (total !== playerCount) {
                alert(`Role total (${total}) must equal player count (${playerCount})!`);
                return;
            }

            if (customDistribution.grinch < 1) {
                alert('Need at least 1 Grinch to play!');
                return;
            }
        }

        // Initialize game log
        this.gameLog = [];
        this.gameStartTime = new Date();
        this.logEvent('GAME_START', `Game started with ${playerCount} players`);

        this.setupPlayers(playerCount);
        this.assignRoles(isCustomMode);

        // Log role assignments
        this.players.forEach(player => {
            const roleInfo = this.roleDefinitions[player.role];
            this.logEvent('ROLE_ASSIGNED', `${player.name} assigned as ${roleInfo.name}`);
        });

        this.showScreen('role-reveal-screen');
        this.phase = 'roleReveal';
        this.currentPlayerIndex = 0;
        this.showNextPlayer();

        // Play game start sound
        this.playSound('sleighBells');
    }

    setupPlayers(count) {
        this.players = [];
        for (let i = 1; i <= count; i++) {
            // Get custom name from input, fallback to generic name
            const nameInput = document.getElementById(`player-name-${i}`);
            const customName = nameInput ? nameInput.value.trim() : '';
            const playerName = customName || `Player ${i}`;

            this.players.push({
                id: i,
                name: playerName,
                role: null,
                alive: true
            });
        }
    }

    assignRoles(isCustomMode = false) {
        let distribution;

        if (isCustomMode) {
            distribution = this.getCustomRoleDistribution();
        } else {
            distribution = this.calculateRoleDistribution(this.players.length);
        }

        const rolePool = [];

        Object.entries(distribution).forEach(([role, count]) => {
            for (let i = 0; i < count; i++) {
                rolePool.push(role);
            }
        });

        // Shuffle roles
        for (let i = rolePool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
        }

        // Assign roles to players
        this.players.forEach((player, index) => {
            player.role = rolePool[index];
        });
    }

    showNextPlayer() {
        if (this.currentPlayerIndex >= this.players.length) {
            this.startNightPhase();
            return;
        }

        const player = this.players[this.currentPlayerIndex];
        document.getElementById('current-player').textContent = player.name;
        document.getElementById('role-display').classList.add('hidden');
        document.getElementById('reveal-role').style.display = 'block';
        document.getElementById('hide-role').style.display = 'none';
    }

    revealRole() {
        const player = this.players[this.currentPlayerIndex];
        const roleInfo = this.roleDefinitions[player.role];

        document.getElementById('role-name').textContent = roleInfo.name;
        document.getElementById('role-icon').innerHTML = roleInfo.icon;
        document.getElementById('role-description').textContent = roleInfo.description;

        // Play role-specific sound
        if (player.role === 'grinch') {
            this.playSound('spooky');
        } else if (player.role === 'santa') {
            this.playSound('sleighBells');
        } else if (player.role === 'jester') {
            this.playSound('surprise');
        } else {
            this.playSound('bell');
        }

        // Show teammates for Grinches
        const teammatesDiv = document.getElementById('role-teammates');
        if (player.role === 'grinch') {
            const otherGrinches = this.players
                .filter(p => p.role === 'grinch' && p.id !== player.id)
                .map(p => p.name);

            if (otherGrinches.length > 0) {
                teammatesDiv.innerHTML = `<strong>Other Grinches:</strong> ${otherGrinches.join(', ')}`;
            } else {
                teammatesDiv.innerHTML = '<strong>You are the only Grinch!</strong>';
            }
        } else {
            teammatesDiv.innerHTML = '';
        }

        document.getElementById('role-display').classList.remove('hidden');
        document.getElementById('reveal-role').style.display = 'none';
        document.getElementById('hide-role').style.display = 'block';
    }

    hideRole() {
        this.currentPlayerIndex++;
        this.showNextPlayer();
    }

    startNightPhase() {
        this.phase = 'night';
        this.protectedPlayer = null;
        this.selectedPlayer = null;
        this.grinchTarget = null;

        // Start with Grinch screen
        this.showGrinchScreen();
    }

    showGrinchScreen() {
        // Check if there are any alive Grinches
        const aliveGrinches = this.players.filter(p => p.alive && p.role === 'grinch');

        if (aliveGrinches.length === 0) {
            // No Grinches alive, skip to Snowman
            this.showSnowmanScreen();
            return;
        }

        this.showScreen('grinch-screen');
        // Show instruction, hide selection
        document.getElementById('grinch-instruction').classList.remove('hidden');
        document.getElementById('grinch-selection').classList.add('hidden');
    }

    showGrinchSelection() {
        // Hide instruction, show selection
        document.getElementById('grinch-instruction').classList.add('hidden');
        document.getElementById('grinch-selection').classList.remove('hidden');

        this.populatePlayerList('grinch-player-list', 'grinch');
    }

    showSnowmanScreen() {
        const aliveSnowmen = this.players.filter(p => p.alive && p.role === 'snowman');

        if (aliveSnowmen.length === 0) {
            this.showSantaScreen();
            return;
        }

        this.showScreen('snowman-screen');
        // Show instruction, hide selection
        document.getElementById('snowman-instruction').classList.remove('hidden');
        document.getElementById('snowman-selection').classList.add('hidden');
    }

    showSnowmanSelection() {
        // Hide instruction, show selection
        document.getElementById('snowman-instruction').classList.add('hidden');
        document.getElementById('snowman-selection').classList.remove('hidden');

        this.populatePlayerList('snowman-player-list', 'snowman');
    }

    showSantaScreen() {
        const santa = this.players.find(p => p.role === 'santa' && p.alive);

        if (!santa) {
            // No Santa alive, skip to day phase
            this.startDayPhase();
            return;
        }

        this.showScreen('santa-screen');
        // Show instruction, hide selection
        document.getElementById('santa-instruction').classList.remove('hidden');
        document.getElementById('santa-selection').classList.add('hidden');
    }

    showSantaSelection() {
        // Hide instruction, show selection
        document.getElementById('santa-instruction').classList.add('hidden');
        document.getElementById('santa-selection').classList.remove('hidden');

        // Populate player options
        const playerSelect = document.getElementById('guess-player');
        playerSelect.innerHTML = '<option value="">Choose a player...</option>';

        this.players.forEach(player => {
            if (player.alive && player.role !== 'santa') {
                const option = document.createElement('option');
                option.value = player.id;
                option.textContent = player.name;
                playerSelect.appendChild(option);
            }
        });
    }

    populatePlayerList(containerId, actionType) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        this.players.forEach(player => {
            if (player.alive) {
                // For snowman, they can protect anyone including themselves
                // For grinches, they can't target other grinches
                if (actionType === 'grinch') {
                    const isGrinch = player.role === 'grinch';
                    if (isGrinch) return; // Grinches can't target other grinches
                }

                const button = document.createElement('div');
                button.className = 'player-button';
                button.textContent = player.name;
                button.addEventListener('click', () => this.selectPlayerForNightAction(player.id, button, actionType));
                container.appendChild(button);
            }
        });
    }

    selectPlayerForNightAction(playerId, buttonElement, actionType) {
        // Remove previous selection
        const container = buttonElement.parentElement;
        container.querySelectorAll('.player-button').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Select new player
        buttonElement.classList.add('selected');
        this.selectedPlayer = playerId;

        if (actionType === 'grinch') {
            document.getElementById('confirm-grinch-action').classList.remove('hidden');
        } else if (actionType === 'snowman') {
            document.getElementById('confirm-snowman-action').classList.remove('hidden');
        }
    }

    confirmGrinchAction() {
        if (!this.selectedPlayer) {
            // No target selected - Grinches chose not to eliminate anyone
            this.grinchTarget = null;
        } else {
            this.grinchTarget = this.selectedPlayer;
        }

        this.selectedPlayer = null;
        this.showSnowmanScreen();
    }

    confirmSnowmanAction() {
        if (!this.selectedPlayer) return;

        this.protectedPlayer = this.selectedPlayer;
        this.selectedPlayer = null;
        this.showSantaScreen();
    }

    skipGrinchAction() {
        this.grinchTarget = null;
        this.selectedPlayer = null;
        this.showSnowmanScreen();
    }

    skipSnowmanAction() {
        this.protectedPlayer = null;
        this.selectedPlayer = null;
        this.showSantaScreen();
    }

    startDayPhase() {
        this.phase = 'day';
        this.showScreen('day-screen');

        // Show current game status
        this.updateGameStatus();

        console.log(`=== NIGHT RESULTS ===`);
        console.log(`Grinch target: ${this.grinchTarget ? this.players.find(p => p.id === this.grinchTarget)?.name : 'None'}`);
        console.log(`Protected player: ${this.protectedPlayer ? this.players.find(p => p.id === this.protectedPlayer)?.name : 'None'}`);

        // Process night actions and show results
        let eliminationMessage = '';
        if (this.grinchTarget) {
            const targetPlayer = this.players.find(p => p.id === this.grinchTarget);
            console.log(`Target player found: ${targetPlayer?.name} (${targetPlayer?.role})`);

            if (this.protectedPlayer === this.grinchTarget) {
                console.log('Target was protected by Snowman');
                eliminationMessage = `
                    <h3>❄️ No one was eliminated!</h3>
                    <p style="color: #74b9ff; font-style: italic;">The Snowman's magical winter shield protected someone from the Grinches' sabotage!</p>
                    <p style="font-size: 0.9em; margin-top: 10px;">The village wakes to find mysterious snow patterns around someone's home...</p>
                `;
            } else {
                console.log(`Eliminating ${targetPlayer.name}`);
                targetPlayer.alive = false;
                this.eliminatedPlayers.push(targetPlayer);

                // Log the elimination
                this.logEvent('NIGHT_ELIMINATION', `${targetPlayer.name} was eliminated by the Grinches`, {
                    victim: targetPlayer.name,
                    role: targetPlayer.role,
                    round: this.roundNumber
                });

                // Play elimination sound
                this.playSound('spooky');
                const roleInfo = this.roleDefinitions[targetPlayer.role];
                const themedMessage = this.getThemedEliminationMessage(targetPlayer, true);
                eliminationMessage = `
                    <h3>💀 ${targetPlayer.name} was eliminated!</h3>
                    <p style="font-style: italic; color: #ff6b6b; margin: 15px 0; white-space: pre-line; line-height: 1.4;">${themedMessage}</p>
                    <p>They were: ${roleInfo.icon} ${roleInfo.name}</p>
                `;
            }
        } else {
            console.log('No Grinch target - quiet night');
            eliminationMessage = `
                <h3>🌙 A peaceful night in the village...</h3>
                <p style="color: #74b9ff; font-style: italic;">The Grinches were too busy planning their next move to cause any trouble tonight.</p>
                <p style="font-size: 0.9em; margin-top: 10px;">The Christmas village sleeps soundly under the starry winter sky.</p>
            `;
        }

        document.getElementById('elimination-result').innerHTML = eliminationMessage + (this.santaGuessResult || '');

        // Check win conditions
        if (this.checkWinCondition()) {
            return;
        }

        this.populateVotingList();
    }

    updateGameStatus() {
        const aliveGrinches = this.players.filter(p => p.alive && p.role === 'grinch');
        const aliveGood = this.players.filter(p => p.alive && p.role !== 'grinch' && p.role !== 'jester');
        const aliveJester = this.players.filter(p => p.alive && p.role === 'jester');
        const totalAlive = this.players.filter(p => p.alive);

        // Check if game is close to ending
        let warningMessage = '';
        const aliveNonGrinches = this.players.filter(p => p.alive && p.role !== 'grinch');

        if (aliveNonGrinches.length === 1) {
            warningMessage = '<div style="color: #ff6b6b; font-weight: bold; margin-top: 10px;">⚠️ CRITICAL: Only 1 non-Grinch remains! One more elimination and Grinches win!</div>';
        } else if (aliveNonGrinches.length === 2) {
            warningMessage = '<div style="color: #fdcb6e; font-weight: bold; margin-top: 10px;">⚠️ WARNING: Only 2 non-Grinches left! Grinches are getting close!</div>';
        } else if (aliveGrinches.length === 1) {
            warningMessage = '<div style="color: #74b9ff; font-weight: bold; margin-top: 10px;">🎯 Only 1 Grinch remains!</div>';
        }

        const statusHtml = `
            <h4>Day ${this.roundNumber} - Current Game Status</h4>
            <div class="status-counts">
                <div class="status-item status-evil"><img src="download.jpg" alt="Grinch" style="width: 1.2em; height: 1.2em; object-fit: cover; border-radius: 3px; vertical-align: middle; margin-right: 5px;"> Grinches: ${aliveGrinches.length}</div>
                <div class="status-item status-good">🎄 Good Team: ${aliveGood.length}</div>
                ${aliveJester.length > 0 ? `<div class="status-item status-neutral">🎁 Jack: ${aliveJester.length}</div>` : ''}
                <div class="status-item">👥 Total Alive: ${totalAlive.length}</div>
            </div>
            ${warningMessage}
        `;

        document.getElementById('game-status').innerHTML = statusHtml;
    }


    makeSantaGuess() {
        const playerId = parseInt(document.getElementById('guess-player').value);
        const guessedRole = document.getElementById('guess-role').value;

        if (!playerId || !guessedRole) {
            alert('Please select both a player and a role!');
            return;
        }

        const targetPlayer = this.players.find(p => p.id === playerId);
        const isCorrect = targetPlayer.role === guessedRole;

        // Log Santa's guess
        this.logEvent('SANTA_GUESS', `Santa guessed ${targetPlayer.name} is ${this.roleDefinitions[guessedRole].name} - ${isCorrect ? 'CORRECT' : 'WRONG'}`, {
            target: targetPlayer.name,
            guessedRole: guessedRole,
            actualRole: targetPlayer.role,
            correct: isCorrect,
            round: this.roundNumber
        });

        const roleInfo = this.roleDefinitions[targetPlayer.role];
        let resultMessage = '';

        if (isCorrect) {
            resultMessage = `
                <h3>🎅 Santa's Guess: CORRECT!</h3>
                <div style="font-size: 3em; margin: 20px 0;">${roleInfo.icon}</div>
                <h4><strong>${targetPlayer.name}</strong> is revealed to be: ${roleInfo.name}</h4>
                <p style="font-style: italic; margin-top: 15px; color: #00ff00;">"${roleInfo.description}"</p>
            `;
        } else {
            resultMessage = `
                <h3>🎅 Santa's Guess: WRONG!</h3>
                <div style="font-size: 3em; margin: 20px 0;">❌</div>
                <h4><strong>${targetPlayer.name}</strong> is NOT a ${this.roleDefinitions[guessedRole].name}</h4>
                <p style="font-style: italic; margin-top: 15px; color: #ff6b6b;">Their true role remains hidden.</p>
            `;
        }

        // Show the result immediately
        this.showScreen('santa-result-screen');
        document.getElementById('santa-guess-result').innerHTML = resultMessage;

        // Play sound based on result
        if (isCorrect) {
            this.playSound('correct');
        } else {
            this.playSound('wrong');
        }

        // Store result for day phase display if needed
        if (isCorrect) {
            this.santaGuessResult = `
                <div class="result-card" style="background: rgba(0, 255, 0, 0.2);">
                    <h3>🎅 Santa revealed: ${targetPlayer.name} is ${roleInfo.icon} ${roleInfo.name}</h3>
                </div>
            `;
        } else {
            this.santaGuessResult = '';
        }
    }

    skipSantaGuess() {
        this.santaGuessResult = '';
        this.startDayPhase();
    }

    populateVotingList() {
        const container = document.getElementById('voting-list');
        container.innerHTML = '';

        this.players.forEach(player => {
            if (player.alive) {
                const button = document.createElement('div');
                button.className = 'player-button';
                button.textContent = player.name;
                button.addEventListener('click', () => this.selectPlayer(player.id, button));
                container.appendChild(button);
            }
        });
    }

    confirmVote() {
        if (!this.selectedPlayer) return;

        const votedPlayer = this.players.find(p => p.id === this.selectedPlayer);
        votedPlayer.alive = false;
        this.eliminatedPlayers.push(votedPlayer);

        // Log the voting elimination
        this.logEvent('DAY_ELIMINATION', `${votedPlayer.name} was voted out`, {
            victim: votedPlayer.name,
            role: votedPlayer.role,
            round: this.roundNumber,
            votes: this.votes
        });

        // Play voting sound
        this.playSound('whoosh');

        // Show vote result screen
        this.showVoteResult(votedPlayer);
    }

    showVoteResult(votedPlayer) {
        this.showScreen('vote-result-screen');

        const roleInfo = this.roleDefinitions[votedPlayer.role];

        // Special handling for Jack in the Box
        if (votedPlayer.role === 'jester') {
            const resultHtml = `
                <h3>⚖️ ${votedPlayer.name} has been voted out!</h3>
                <div style="font-size: 3em; margin: 20px 0;">${roleInfo.icon}</div>
                <h4>They were: ${roleInfo.name}</h4>
                <p style="font-style: italic; margin-top: 15px;">"${roleInfo.description}"</p>
                <div id="jack-surprise" class="hidden" style="margin-top: 30px; padding: 20px; background: rgba(255, 105, 180, 0.3); border-radius: 10px; border: 2px solid #ff69b4;">
                    <h3 style="color: #ff69b4;">🎁 SURPRISE! 🎁</h3>
                    <p style="font-size: 1.2em; font-weight: bold;">The Jack in the Box popped out and wins the game!</p>
                </div>
            `;

            document.getElementById('vote-result').innerHTML = resultHtml;
            document.getElementById('continue-after-vote').style.display = 'none';

            // Show the surprise after a delay
            setTimeout(() => {
                const surpriseElement = document.getElementById('jack-surprise');
                surpriseElement.classList.remove('hidden');
                surpriseElement.classList.add('jack-surprise-animation');

                // Play Jack's surprise sound
                this.playSound('surprise');
            }, 1500);

            // End the game after showing the surprise
            setTimeout(() => {
                this.endGame('jester', votedPlayer);
            }, 3500);
            return;
        }

        // Regular elimination
        const themedMessage = this.getThemedEliminationMessage(votedPlayer, false);
        const resultHtml = `
            <h3>⚖️ ${votedPlayer.name} has been voted out!</h3>
            <p style="font-style: italic; color: #74b9ff; margin: 15px 0; white-space: pre-line; line-height: 1.4;">${themedMessage}</p>
            <div style="font-size: 3em; margin: 20px 0;">${roleInfo.icon}</div>
            <h4>They were: ${roleInfo.name}</h4>
            <p style="font-style: italic; margin-top: 15px;">"${roleInfo.description}"</p>
        `;

        document.getElementById('vote-result').innerHTML = resultHtml;
        document.getElementById('continue-after-vote').style.display = 'block';
    }

    continueAfterVote() {
        // Check win conditions
        if (this.checkWinCondition()) {
            return;
        }

        this.selectedPlayer = null;
        this.roundNumber++;
        this.startNightPhase();
    }

    checkWinCondition() {
        const aliveGrinches = this.players.filter(p => p.alive && p.role === 'grinch');
        const aliveNonGrinches = this.players.filter(p => p.alive && p.role !== 'grinch');
        const aliveGood = this.players.filter(p => p.alive && p.role !== 'grinch' && p.role !== 'jester');
        const aliveJester = this.players.filter(p => p.alive && p.role === 'jester');
        const totalAlive = this.players.filter(p => p.alive);

        console.log(`=== WIN CONDITION CHECK ===`);
        console.log(`Grinches alive: ${aliveGrinches.length} (${aliveGrinches.map(p => p.name).join(', ')})`);
        console.log(`Non-Grinches alive: ${aliveNonGrinches.length} (${aliveNonGrinches.map(p => p.name).join(', ')})`);
        console.log(`Good players alive: ${aliveGood.length} (${aliveGood.map(p => p.name).join(', ')})`);
        console.log(`Jack alive: ${aliveJester.length} (${aliveJester.map(p => p.name).join(', ')})`);
        console.log(`Total alive: ${totalAlive.length}`);
        console.log(`All players:`, this.players.map(p => `${p.name}(${p.role}): ${p.alive ? 'alive' : 'dead'}`));

        // Good team wins if all Grinches are eliminated
        if (aliveGrinches.length === 0) {
            console.log('🎄 GOOD TEAM WINS - All Grinches eliminated');
            this.endGame('good');
            return true;
        }

        // Evil team wins if only Grinches remain alive (everyone else is dead)
        if (aliveNonGrinches.length === 0) {
            console.log('💚 EVIL TEAM WINS - Only Grinches remain alive');
            this.endGame('evil');
            return true;
        }

        console.log('Game continues...');
        return false;
    }

    endGame(winner, jesterPlayer = null) {
        this.phase = 'gameOver';

        // Log the game end
        const winnerDetails = {
            winner: winner,
            totalRounds: this.roundNumber,
            survivors: this.players.filter(p => p.alive).map(p => ({ name: p.name, role: p.role })),
            eliminated: this.eliminatedPlayers.map(p => ({ name: p.name, role: p.role }))
        };

        if (winner === 'good') {
            this.logEvent('GAME_END', 'Christmas village saved! Good team wins!', winnerDetails);
        } else if (winner === 'evil') {
            this.logEvent('GAME_END', 'Grinches have taken over! Evil team wins!', winnerDetails);
        } else if (winner === 'jester') {
            this.logEvent('GAME_END', `Jack in the Box wins! ${jesterPlayer.name} fooled everyone!`, { ...winnerDetails, jesterWinner: jesterPlayer.name });
        }

        // Clear all game state and show game over screen
        this.clearAllScreenStates();
        this.showScreen('game-over-screen');

        // Play victory/defeat sound
        if (winner === 'good') {
            this.playSound('victory');
        } else if (winner === 'evil') {
            this.playSound('defeat');
        } else if (winner === 'jester') {
            this.playSound('surprise');
        }

        // Make the win announcement very clear
        const announcement = document.getElementById('winner-announcement');
        const icon = document.getElementById('winner-icon');
        const description = document.getElementById('winner-description');

        if (winner === 'good') {
            announcement.textContent = '🎄 CHRISTMAS IS SAVED! 🎄';
            announcement.style.color = '#00ff00';
            icon.textContent = '🎄🎅🎁';
            description.innerHTML = '<strong>The Christmas village has been saved!</strong><br>All the Grinches have been banished and Christmas will go on!';
        } else if (winner === 'evil') {
            announcement.textContent = 'THE GRINCHES HAVE WON!';
            // Add Grinch images after setting text
            setTimeout(() => {
                announcement.innerHTML = '<img src="download.jpg" alt="Grinch" style="width: 2em; height: 2em; object-fit: cover; border-radius: 5px; vertical-align: middle; margin: 0 10px;"> THE GRINCHES HAVE WON! <img src="download.jpg" alt="Grinch" style="width: 2em; height: 2em; object-fit: cover; border-radius: 5px; vertical-align: middle; margin: 0 10px;">';
            }, 100);
            announcement.style.color = '#ff0000';
            icon.innerHTML = '<img src="download.jpg" alt="Grinch" style="width: 1.5em; height: 1.5em; object-fit: cover; border-radius: 5px; margin: 0 5px;">💀🔥';
            description.innerHTML = '<strong>The Grinches have taken over the North Pole!</strong><br>Christmas has been ruined and the workshop lies in chaos!';
        } else if (winner === 'jester') {
            announcement.textContent = '🎁 JACK IN THE BOX SURPRISE! 🎁';
            announcement.style.color = '#ff69b4';
            icon.textContent = '🎁🎪✨';
            description.innerHTML = `<strong>${jesterPlayer.name} fooled the entire village!</strong><br>The mischievous toy popped out and won Christmas for themselves!`;
        }

        // Add some visual flair
        announcement.style.fontSize = '2.5em';
        announcement.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';

        this.showFinalRoles();
    }

    showFinalRoles() {
        const container = document.getElementById('final-roles');
        container.innerHTML = '<h3>🎭 Final Roles Revealed 🎭</h3>';

        this.players.forEach(player => {
            const roleInfo = this.roleDefinitions[player.role];
            const div = document.createElement('div');
            div.className = 'role-reveal';

            // Highlight Jack in the Box if they won
            if (player.role === 'jester' && !player.alive && this.phase === 'gameOver') {
                const lastEliminated = this.eliminatedPlayers[this.eliminatedPlayers.length - 1];
                if (lastEliminated && lastEliminated.id === player.id) {
                    div.classList.add('jack-highlight');
                }
            }

            const statusIcon = player.alive ? '✅ Survived' : '💀 Eliminated';
            const statusColor = player.alive ? '#00ff00' : '#ff6b6b';

            div.innerHTML = `
                <span style="font-weight: bold;">${player.name}</span>
                <span>
                    ${roleInfo.icon} ${roleInfo.name} 
                    <span style="color: ${statusColor}; margin-left: 10px;">${statusIcon}</span>
                </span>
            `;
            container.appendChild(div);
        });
    }

    showScreen(screenId) {
        // Clear all screen states first
        this.clearAllScreenStates();

        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });

        // Show the target screen
        document.getElementById(screenId).classList.add('active');
    }

    clearAllScreenStates() {
        // Clear any lingering UI states from previous screens

        // Reset grinch screen
        document.getElementById('grinch-instruction')?.classList.remove('hidden');
        document.getElementById('grinch-selection')?.classList.add('hidden');

        // Reset snowman screen
        document.getElementById('snowman-instruction')?.classList.remove('hidden');
        document.getElementById('snowman-selection')?.classList.add('hidden');

        // Reset santa screen
        document.getElementById('santa-instruction')?.classList.remove('hidden');
        document.getElementById('santa-selection')?.classList.add('hidden');

        // Clear any selected players
        document.querySelectorAll('.player-button.selected').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Hide action buttons
        document.querySelectorAll('.btn.hidden').forEach(btn => {
            if (!btn.id.includes('selection') && !btn.id.includes('instruction')) {
                btn.classList.add('hidden');
            }
        });

        // Reset vote result screen
        const continueBtn = document.getElementById('continue-after-vote');
        if (continueBtn) {
            continueBtn.style.display = 'block';
        }

        // Reset santa result screen
        const continueSantaBtn = document.getElementById('continue-after-santa');
        if (continueSantaBtn) {
            continueSantaBtn.style.display = 'block';
        }
    }

    resetGame() {
        // Clear all game state
        this.players = [];
        this.roles = [];
        this.currentPlayerIndex = 0;
        this.phase = 'setup';
        this.eliminatedPlayers = [];
        this.selectedPlayer = null;
        this.votes = {};
        this.protectedPlayer = null;
        this.grinchTarget = null;
        this.santaGuessResult = '';
        this.roundNumber = 1;

        // Clear all UI states
        this.clearAllScreenStates();

        // Reset winner announcement styles
        const announcement = document.getElementById('winner-announcement');
        if (announcement) {
            announcement.style.color = '';
            announcement.style.fontSize = '';
            announcement.style.textShadow = '';
        }

        // Show setup screen and update role distribution
        this.showScreen('setup-screen');
        this.updateRoleDistribution();

        console.log('Game reset complete');
    }

    populateVotingList() {
        const container = document.getElementById('voting-list');
        container.innerHTML = '';

        this.players.forEach(player => {
            if (player.alive) {
                const button = document.createElement('div');
                button.className = 'player-button';
                button.textContent = player.name;
                button.addEventListener('click', () => this.selectPlayerForVote(player.id, button));
                container.appendChild(button);
            }
        });
    }

    selectPlayerForVote(playerId, buttonElement) {
        // Remove previous selection
        document.querySelectorAll('#voting-list .player-button').forEach(btn => {
            btn.classList.remove('selected');
        });

        // Select new player
        buttonElement.classList.add('selected');
        this.selectedPlayer = playerId;
        document.getElementById('confirm-vote').classList.remove('hidden');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new ChristmasWerewolf();
});