/*****
** AudioTrack plays audio and fades out / in volume when requested to play new audio.
** Used together with AudioController.
*****/
class AudioTrack {
    constructor() {
        this.audioIndex =  null;
        this.requestedAudioIndex = null;
        this.audio =  null;
        this.fadeIntervalHandle =  null;
        // fadeDuration: Integer >= 1.
        this.fadeDuration =  500;
        this.fadePosition =  0;
        // Integer >= 0 && <= 1.
        this.targetVolume = 1;
    }

    static create() {
        /* Setup */

        let nThis = new this();

        nThis.element = document.createElement("div"); 

        /* Return self */

        return nThis;
    }

    prepareRemoval() {
		window.clearInterval(this.fadeIntervalHandle);
		
        this.stopAudioDirectly();

        this.element.remove();
        this.element = null;
        
        // console.log("Prepared removal of self");
    }

    stopAudioDirectly() {
        this.audioIndex = null;
        if (this.audio != null) {
            // console.log(`Audio: ${this.audioIndex}, Stopping.`);
            this.audio.pause();

            this.acAudioEventListener.abort();

            let audioTrackAudioStopEvent = new Event('audio-track-audio-stop', { bubbles: false });
            audioTrackAudioStopEvent.audioTrack = this;
            this.element.dispatchEvent(audioTrackAudioStopEvent);

            this.audio = null;
        }
    }

    setAudio(inAudioIndex, inFadeDuration) {
        // if (inAudioIndex == this.requestedAudioIndex) {
            // No change. Do nothing. Don't restart.
            // console.debug(`Audio: ${this.requestedAudioIndex}, already requested.`);
            // return;
        // }

        this.requestedAudioIndex = inAudioIndex;

        // TODO isn't it possible to set intervals / timeouts on elements?
        window.clearInterval(this.fadeIntervalHandle);

        this.fadeDuration =  Math.max(1, inFadeDuration);
        this.fadePosition = this.audio != null ? this.fadeDuration * -1 : 0;
        this.targetVolume = 1;

        this.fadeIntervalHandle = window.setInterval(() => { 
            if (this.audio != null) {
                // 1 to 0, then 0 to 1, assuming this.targetVolume == 1.
                let volInterp = Math.abs(this.fadePosition / this.fadeDuration) * this.targetVolume;
                // When fading out, avoid bumping up volume back to one for requrring requests.
                // The latest audio request will be fading in after the first fade out completes.
                const isFadingOut = this.fadePosition < 0;
                if (isFadingOut) {
                    if (volInterp > this.audio.volume) {
                        // console.log(`Audio: ${this.audioIndex}, clamping volume to resume fade out.`);
                        volInterp = this.audio.volume;
                    }
                }

                this.audio.volume = volInterp;
            }

            if (this.fadePosition == 0) {
                // Stop current audio.

                this.stopAudioDirectly();

                // Start new audio.

                if (inAudioIndex != null && (inAudioIndex < 0 || inAudioIndex == app.userdataPorter.importedData.audioFiles.length)) {
                    console.error("inAudioIndex out of bounds of imported audio files array: " + inAudioIndex.toString());
                    window.clearInterval(this.fadeIntervalHandle);
                    return;
                }

                this.audioIndex = inAudioIndex;

                if (this.audioIndex != null) {
                    this.audio = new Audio(URL.createObjectURL(app.userdataPorter.importedData.audioFiles[this.audioIndex]));
                    if (this.audio == null) {
                        console.error(`Audio: ${this.audioIndex}, error`);
                        window.clearInterval(this.fadeIntervalHandle);
                        return;
                    }

                    this.acAudioEventListener = new AbortController();
                    this.audio.addEventListener("timeupdate", this.actOnAudioTimeUpdate.bind(this), { signal: this.acAudioEventListener.signal });

                    // console.log(`Audio: ${this.audioIndex}, Playing`);
                    this.audio.loop = false;
                    this.audio.play();

                    // console.log(`Audio: ${this.audioIndex}, target volume: ${this.targetVolume}`);

                    let audioTrackAudioPlayEvent = new Event('audio-track-audio-play', { bubbles: false });
                    audioTrackAudioPlayEvent.audioTrack = this;
                    this.element.dispatchEvent(audioTrackAudioPlayEvent);
                }
                else {
                    // Can stop here, because there is no new audio. We faded out to null.
                    // console.log(`Audio: ${this.audioIndex}, fade out completed.`);
                    window.clearInterval(this.fadeIntervalHandle);
                }
            } 
            else if (this.fadePosition >= this.fadeDuration - 1) {
                // console.log(`Audio: ${this.audioIndex}, fade out and in completed.`);
                window.clearInterval(this.fadeIntervalHandle);
            }

            // Increment with 1MS, just like the interval.
            this.fadePosition++;
        }, 1);
    }

    actOnAudioTimeUpdate() {
        let audioTrackAudioTimeUpdateEvent = new Event('audio-track-audio-time-update', { bubbles: false });
        audioTrackAudioTimeUpdateEvent.audioTrack = this;
        this.element.dispatchEvent(audioTrackAudioTimeUpdateEvent);

        // I add a few null checks, because I read a comment I left in one of my older apps "Melonade":
        // Somehow the currentTime and duration properties can be undefined when audio is not.
        // This happens a few frames when the audio starts playing.

        if (this.audio == null
            || this.audio.duration == null
            || isNaN(this.audio.duration)
            || this.audio.currentTime == null
            || isNaN(this.audio.currentTime)
			// TODO check JS float / audio precision.
			|| this.audio.currentTime / this.audio.duration >= 0.999
        ) {
			this.stopAudioDirectly();
        }
    }
}