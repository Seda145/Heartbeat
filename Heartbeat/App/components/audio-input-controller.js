/*****
** This class processes audio input (mic / line-in etc.),
** into data for other classes.
*****/
class AudioInputController {
    constructor() {
		this.audioContext = new AudioContext();
        this.hasSentMicPermissionRequest = false;
		this.intervalResolution = 1;
        this.micGainNode = null;
		this.analyserNode = null;
		this.micAudioBuffer = null;
        this.micSource = null;
        this.highestRMS = 0;
        this.isDetectingPulse = false;
        this.pulseInactivityTestTimeoutHandle = null;
        this.pulseInactivityTimeReached = true;
    }

    static create() {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

        nThis.element = document.createElement("div");

        // Currently done elsewhere. To start:
        // nThis.requestMicDevice();

        /* Events */

        app.configData.element.addEventListener("set-config-val", nThis.actOnConfigDataSetConfigVal.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Return self */

        return nThis;
    }

    prepareRemoval() {
        this.acEventListener.abort();

        window.clearInterval(this.analyseIntervalHandle);
        this.analyseIntervalHandle = null;

        this.clearPulseInactivityTestTimeout();

        this.element.remove();
        this.element = null;
        
        // console.log("Prepared removal of self");
    }

    async requestMicDevice() {
        if (this.hasSentMicPermissionRequest == true) {
            // Don't ask twice.
            return;
        }
        this.hasSentMicPermissionRequest = true;

        // https://webaudio.github.io/web-audio-api/
        navigator.mediaDevices.getUserMedia({
            video: false,
            audio: {
                echoCancellation: { ideal: false },
                autoGainControl: { ideal: false },
                noiseSuppression: { ideal: false },
                latency: { ideal: 0 },
                channelCount: { ideal: 1 }
            }
        })
            .then((stream) => {
                console.log("Starting mic audio.");

                this.analyserNode = this.audioContext.createAnalyser();
                this.analyserNode.fftSize = 2048;
                this.bufferLength = this.analyserNode.fftSize;
                this.micAudioBuffer = new Float32Array(this.bufferLength);

                // Chain: Microphone > Gain > Analyser
                this.micGainNode = this.audioContext.createGain();
                this.micGainNode.gain.value = 3;
                this.micSource = this.audioContext.createMediaStreamSource(stream);
                this.micSource.connect(this.micGainNode);
                this.micGainNode.connect(this.analyserNode);

                this.analyseIntervalHandle = setInterval(() => { 
                    this.analyseMic();
                }, this.intervalResolution);

                // Calculate initial buffer values.
                this.analyseMic();

                let connectedMicEvent = new Event('connected-mic', { bubbles: false });
                this.element.dispatchEvent(connectedMicEvent);
            }).catch((err) => {
                console.error(`${err.name}: ${err.message}`);
                console.error("Could not find a microphone.");
                alert("Error: Please connect and enable your mic / line-in device, then restart the app.");
            });
    }

    analyseMic() {
        // For unknown reason, audioContext can go into suspended state on Chrome, 
        // in which case it does absolutely nothing.
        if (this.audioContext.state == "suspended") {
            console.log("Resuming audioContext from suspended state.")
            this.audioContext.resume();
        }

        this.analyserNode.getFloatTimeDomainData(this.micAudioBuffer);

        // Update RMS value (volume).
        let currentRMS = 0;
        {
            let sum = 0;
            for (let i = 0; i < this.bufferLength; i++) {
                const val = this.micAudioBuffer[i];
                sum += val * val;
            }
            currentRMS = Math.sqrt(sum / this.bufferLength);
            // console.log("RMS: " + currentRMS.toString());

            if (currentRMS > this.highestRMS) {
                this.highestRMS = currentRMS;
                // console.log("Highest RMS: " + this.highestRMS);
            }
        }

        const oldIsDetectingPulse = this.isDetectingPulse;

        this.isDetectingPulse = app.configData.data.pulse_found_at_high_signal 
            ? currentRMS > this.highestRMS * app.configData.data.pulse_noise_filter
            : currentRMS < this.highestRMS * (1 - app.configData.data.pulse_noise_filter)
        ;

        // TODO comment this 1 line developer test. It's to keep the music playing while programming.
        // this.isDetectingPulse = true;

        // console.log("Is detecting pulse input: " + this.isDetectingPulse.toString());

        if (oldIsDetectingPulse != this.isDetectingPulse) {
            // console.log("Is detecting pulse changed: " + this.isDetectingPulse.toString());

            if (this.isDetectingPulse) {
                const oldPulseInactivityTimeReached = this.pulseInactivityTimeReached;

                this.clearPulseInactivityTestTimeout();

                if (oldPulseInactivityTimeReached) {
                    // Broadcast if activity starts after a time of inactivity (not for every detection switch).
                    // console.log("pulse activity time starts.");
                    let pulseActivityStartsEvent = new Event('pulse-activity-starts', { bubbles: false });
                    this.element.dispatchEvent(pulseActivityStartsEvent);
                }
            }
            else if (this.pulseInactivityTestTimeoutHandle == null) {
                // Only start if not started already.
                this.setPulseInactivityTestTimeout();
            }
        } 
    }

    resetHighestRMS() {
        // Has no side effects on functionality.
        // Used to reset manually after an unintentionally high signal is stored or received.
        // For example, after touching the end of the input cable, or after lowering input volume in the OS.
        this.highestRMS = 0;
        // console.log("Reset highest RMS.");
    }

    clearPulseInactivityTestTimeout() {
        window.clearTimeout(this.pulseInactivityTestTimeoutHandle);
        this.pulseInactivityTestTimeoutHandle = null;

        this.pulseInactivityTimeReached = false;
    }

    setPulseInactivityTestTimeout() {
        this.pulseInactivityTestTimeoutHandle = window.setTimeout(() => {
            // console.log("pulse inactivity time reached.");

            this.pulseInactivityTimeReached = true;

            let pulseInactivityTimeReachedEvent = new Event('pulse-inactivity-time-reached', { bubbles: false });
            this.element.dispatchEvent(pulseInactivityTimeReachedEvent);
        }, app.configData.data.pulse_inactivity_seconds * 1000);
    }

    /* Events */

    actOnConfigDataSetConfigVal(inEvent) {
        if (inEvent.configField == "pulse_inactivity_seconds") {
            if (this.pulseInactivityTestTimeoutHandle != null) {
                // Reset with new time
                this.clearPulseInactivityTestTimeout();
                this.setPulseInactivityTestTimeout();
            }
        }
    }
}