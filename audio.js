// Sistema de Sonido Procedural con Web Audio API (100% nativo, sin archivos externos ni errores CORS)
class GameAudio {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.buzzOsc = null;
        this.buzzGain = null;
        this.buzzFilter = null;
        this.buzzMod = null;
        this.isBuzzing = false;
        this.sirenInterval = null;
    }

    init() {
        if (this.initialized) return;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.initialized = true;
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Pasos sobre hierba
    playStep() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        
        const bufferSize = this.ctx.sampleRate * 0.08;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320 + Math.random() * 80, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Zumbido dinámico de enjambre de abejas
    startBeeBuzz(hostile = false) {
        this.init();
        if (!this.ctx || this.isBuzzing) return;

        const now = this.ctx.currentTime;
        const baseFreq = hostile ? 230 : 180;

        this.buzzOsc = this.ctx.createOscillator();
        this.buzzOsc.type = 'sawtooth';
        this.buzzOsc.frequency.setValueAtTime(baseFreq, now);

        this.buzzMod = this.ctx.createOscillator();
        this.buzzMod.type = 'sine';
        this.buzzMod.frequency.setValueAtTime(hostile ? 26 : 18, now);

        const modGain = this.ctx.createGain();
        modGain.gain.setValueAtTime(30, now);
        this.buzzMod.connect(modGain);
        modGain.connect(this.buzzOsc.frequency);

        this.buzzFilter = this.ctx.createBiquadFilter();
        this.buzzFilter.type = 'bandpass';
        this.buzzFilter.frequency.setValueAtTime(hostile ? 650 : 450, now);
        this.buzzFilter.Q.setValueAtTime(4.0, now);

        this.buzzGain = this.ctx.createGain();
        this.buzzGain.gain.setValueAtTime(0.01, now);
        this.buzzGain.gain.linearRampToValueAtTime(hostile ? 0.25 : 0.09, now + 0.3);

        this.buzzOsc.connect(this.buzzFilter);
        this.buzzFilter.connect(this.buzzGain);
        this.buzzGain.connect(this.ctx.destination);

        this.buzzOsc.start(now);
        this.buzzMod.start(now);
        this.isBuzzing = true;
    }

    updateBeeBuzz(intensity, hostile = false) {
        if (!this.ctx || !this.isBuzzing || !this.buzzGain) return;
        const now = this.ctx.currentTime;
        const targetVol = Math.max(0, Math.min(0.35, intensity * (hostile ? 0.3 : 0.15)));
        this.buzzGain.gain.setTargetAtTime(targetVol, now, 0.1);
        if (this.buzzOsc) {
            this.buzzOsc.frequency.setTargetAtTime(hostile ? 240 : 180, now, 0.1);
        }
        if (this.buzzFilter) {
            this.buzzFilter.frequency.setTargetAtTime(hostile ? 750 : 480, now, 0.1);
        }
    }

    stopBeeBuzz() {
        if (!this.ctx || !this.isBuzzing) return;
        try {
            const now = this.ctx.currentTime;
            this.buzzGain.gain.linearRampToValueAtTime(0.001, now + 0.2);
            setTimeout(() => {
                try {
                    if (this.buzzOsc) this.buzzOsc.stop();
                    if (this.buzzMod) this.buzzMod.stop();
                } catch(e) {}
                this.isBuzzing = false;
            }, 220);
        } catch(e) {
            this.isBuzzing = false;
        }
    }

    // Picadura de abeja
    playSting() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.25);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        const sub = this.ctx.createOscillator();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(90, now);
        sub.frequency.exponentialRampToValueAtTime(40, now + 0.35);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.4, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        sub.connect(subGain);
        subGain.connect(this.ctx.destination);

        osc.start(now);
        sub.start(now);
        osc.stop(now + 0.3);
        sub.stop(now + 0.36);
    }

    // Apaciguar abejas con flor favorita
    playPacify() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50];

        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.12);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.001, now + idx * 0.12);
            gain.gain.linearRampToValueAtTime(0.2, now + idx * 0.12 + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.9);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.12);
            osc.stop(now + idx * 0.12 + 0.95);
        });
    }

    // Recolectar planta
    playCollect() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.18);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.26);
    }

    // Escaneo botánico
    playScan() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.linearRampToValueAtTime(700, now + 0.15);
        osc.frequency.linearRampToValueAtTime(550, now + 0.3);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.36);
    }

    // Pasar página
    playPage() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.Q.setValueAtTime(2.0, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Cosechar miel
    playHoney() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [659.25, 880, 1174.66, 1318.51];

        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + i * 0.08);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.2, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.45);
        });
    }

    // Curar en el botiquín
    playHeal() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.linearRampToValueAtTime(523.25, now + 0.2);
        osc.frequency.linearRampToValueAtTime(659.25, now + 0.4);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.62);
    }

    // SIRENA DE AMBULANCIA Y ELECTROCARDIOGRAMA (HOSPITAL)
    playAmbulanceSiren() {
        this.init();
        if (!this.ctx) return;
        this.stopAmbulanceSiren();

        let toggle = false;
        let count = 0;
        this.sirenInterval = setInterval(() => {
            if (!this.ctx || count > 8) {
                this.stopAmbulanceSiren();
                return;
            }
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(toggle ? 660 : 880, now);
            
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.4);

            toggle = !toggle;
            count++;
        }, 400);

        // Sonido de monitor cardíaco (bip... bip...)
        for (let b = 0; b < 3; b++) {
            setTimeout(() => {
                if (!this.ctx) return;
                const now = this.ctx.currentTime;
                const beep = this.ctx.createOscillator();
                beep.type = 'sine';
                beep.frequency.setValueAtTime(1100, now);
                const bgain = this.ctx.createGain();
                bgain.gain.setValueAtTime(0.25, now);
                bgain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
                beep.connect(bgain);
                bgain.connect(this.ctx.destination);
                beep.start(now);
                beep.stop(now + 0.14);
            }, b * 900 + 400);
        }
    }

    stopAmbulanceSiren() {
        if (this.sirenInterval) {
            clearInterval(this.sirenInterval);
            this.sirenInterval = null;
        }
    }

    // SONIDOS DEL BOSS PLANTA INVASORA
    // Rugido vegetal oscuro
    playBossRoar() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.4);
        osc.frequency.exponentialRampToValueAtTime(45, now + 1.2);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(380, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.25);
    }

    // Latigazo de zarcillo giratorio (whoosh sibilante)
    playWhip() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.15);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.3);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Onda de choque / Terremoto sísmico
    playShockwave() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(35, now + 0.6);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.7);
    }

    // Daño recibido por el Boss
    playBossHit() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.2);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.22);
    }

    // Fanfarria de victoria (Liberación de la Abeja Reina)
    playVictory() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51];

        chord.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.08);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.25, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 1.8);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 1.85);
        });
    }

    // Acorde oscuro (Final Malo)
    playDefeat() {
        this.init();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const chord = [130.81, 155.56, 185.00, 246.94]; // Do menor disonante

        chord.forEach((f) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, now);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 2.6);
        });
    }
}

window.gameAudio = new GameAudio();
