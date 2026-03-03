/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class PlaylistPage {
    constructor () {
        this.activeAudioIndex = 0;
        this.audioPlayMode = "loop_all"; // loop_all, loop_one, shuffle
        this.musicFadeDuration = 250;
    }

    static create(inScopeElement) {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

		nThis.element = UIUtils.setInnerHTML(inScopeElement.querySelector('[data-component="injected-page"]'), nThis.getHTMLTemplate());

        nThis.backgroundLightingAudioControlled = BackgroundLightingAudioControlled.create(nThis.element);

        nThis.eBackground = nThis.element.querySelector(".playlist-page-background");
        nThis.eBackground.style.backgroundImage = `url('${PathUtils.getAppMediaPath()}heartbeat_background.png')`;

        nThis.playlistItemsWrap = PlaylistItemsWrap.create(nThis.element);

        nThis.eNowPlayingControls = nThis.element.querySelector(".playlist-now-playing-controls");

        nThis.eButtonPrevious = nThis.eNowPlayingControls.querySelector(".button-previous");
        nThis.eButtonPrevious.style.backgroundImage = `url("${PathUtils.getAppMediaIconsPath()}icon_button_arrow_right_2.png")`;

        nThis.eButtonNext = nThis.eNowPlayingControls.querySelector(".button-next");
        nThis.eButtonNext.style.backgroundImage = `url("${PathUtils.getAppMediaIconsPath()}icon_button_arrow_right_2.png")`;

        nThis.eButtonPlayMode = nThis.eNowPlayingControls.querySelector(".button-play-mode");

        nThis.eDurationBar = nThis.eNowPlayingControls.querySelector(".playlist-now-playing-duration-bar");

        nThis.eDurationBarHandle = nThis.eDurationBar.querySelector(".playlist-now-playing-duration-bar-handle");

        nThis.syncButtonAppearanceToPlayMode();

        nThis.setActiveAudioIndex(0);

        app.audioInputController.requestMicDevice();

        /* Events */

        nThis.eButtonPrevious.addEventListener("click", nThis.actOnButtonPreviousClick.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eButtonPrevious.addEventListener("keyup", nThis.actOnButtonPreviousKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });

        nThis.eButtonPlayMode.addEventListener("click", nThis.actOnButtonPlayModeClick.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eButtonPlayMode.addEventListener("keyup", nThis.actOnButtonPlayModeKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });

        nThis.eButtonNext.addEventListener("click", nThis.actOnButtonNextClick.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eButtonNext.addEventListener("keyup", nThis.actOnButtonNextKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });
        
        nThis.eDurationBar.addEventListener("click", nThis.actOnDurationBarClick.bind(nThis), { signal: nThis.acEventListener.signal });

        app.audioController.getAudioTrack("music").element.addEventListener("audio-track-audio-play", nThis.actOnAudioTrackAudioPlay.bind(nThis), { signal: nThis.acEventListener.signal });
        app.audioController.getAudioTrack("music").element.addEventListener("audio-track-audio-stop", nThis.actOnAudioTrackAudioStop.bind(nThis), { signal: nThis.acEventListener.signal });
        app.audioController.getAudioTrack("music").element.addEventListener("audio-track-audio-time-update", nThis.actOnAudioTrackAudioTimeUpdate.bind(nThis), { signal: nThis.acEventListener.signal });

        app.audioInputController.element.addEventListener("pulse-activity-starts", nThis.actOnAudioInputControllerPulseActivityStarts.bind(nThis), { signal: nThis.acEventListener.signal });
        app.audioInputController.element.addEventListener("pulse-inactivity-time-reached", nThis.actOnPulseInactivityTimeReached.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Act no event */

        if (!app.audioInputController.pulseInactivityTimeReached) {
            nThis.actOnAudioInputControllerPulseActivityStarts();
        }

        /* Return self */
        
        return nThis;
	}

    prepareRemoval() {
        this.acEventListener.abort();

        this.backgroundLightingAudioControlled.prepareRemoval();
        this.backgroundLightingAudioControlled = null;

        this.playlistItemsWrap.prepareRemoval();
        this.playlistItemsWrap = null;

        this.stopActiveAudio();

        this.element.remove();
		this.element = null;

        this.eBackground = null;
        this.eNowPlayingControls = null;
        this.eButtonPrevious = null;
        this.eButtonNext = null;
        this.eButtonPlayMode = null;
        this.eDurationBar = null;
        this.eDurationBarHandle = null;

        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        // return (html`
        return (`
 
<div class="playlist-page">
    <div data-component="background-lighting-audio-controlled"></div>

    <div class="playlist-page-content max-width-wrap">
        <div class="playlist-page-content-wrap">
            <div class="playlist-now-playing-wrap">
                <div class="playlist-page-background"></div>
            </div>

            <div data-component="playlist-items-wrap">

            </div>
        </div>

        <div class="playlist-now-playing-controls">
            <div class="playlist-now-playing-controls-wrap">
                <div class="playlist-now-playing-button button-previous" tabindex="0"></div>

                <div class="playlist-now-playing-button button-play-mode" tabindex="0"></div>

                <div class="playlist-now-playing-button button-next" tabindex="0"></div>
            </div>

            <div class="playlist-now-playing-duration-bar">
                <div class="playlist-now-playing-duration-bar-handle">

                </div>
            </div>
        </div>
    </div>
</div>

        `);
    }

    toggleAudioPlayMode() {
        // Using order commented in constructor.
        if (this.audioPlayMode == "loop_all") {
            this.audioPlayMode = "loop_one";
            this.eButtonPrevious.classList.remove("disabled");
        }
        else if (this.audioPlayMode == "loop_one") {
            this.audioPlayMode = "shuffle";
            this.eButtonPrevious.classList.add("disabled");
        }
        else if (this.audioPlayMode == "shuffle") {
            this.audioPlayMode = "loop_all";
            this.eButtonPrevious.classList.remove("disabled");
        }
        else {
            console.error("Detected invalid audio play mode: " + this.audioPlayMode);
        }

        this.syncButtonAppearanceToPlayMode();
    }

    syncButtonAppearanceToPlayMode() {
        let newBackgroundImage = "";

        if (this.audioPlayMode == "loop_all") {
            newBackgroundImage = "icon_button_loop_all.png";
        }
        else if (this.audioPlayMode == "loop_one") {
            newBackgroundImage = "icon_button_loop_one.png";
        }
        else if (this.audioPlayMode == "shuffle") {
            newBackgroundImage = "icon_button_shuffle.png";
        }

        this.eButtonPlayMode.style.backgroundImage = `url("${PathUtils.getAppMediaIconsPath() + newBackgroundImage}")`;
    }

    setActiveAudioIndex(inIndex) {
        this.eDurationBar.classList.add("disabled");

        if (inIndex < 0 && inIndex >= app.userdataPorter.importedData.audioFiles.length) {
            console.error("setActiveAudioIndex inIndex out of bounds of imported audio files array: " + inIndex.toString());
            return;
        }
        
        this.activeAudioIndex = inIndex;

        this.playlistItemsWrap.setActiveAudioIndex(this.activeAudioIndex);

        if (!app.audioInputController.pulseInactivityTimeReached) {
            // Start playing immediately only if the audio input controller is not registering an inactive pulse state.
            this.playActiveAudio();
        }
    }

    setPreviousActiveAudioIndex() {
        // Wrap around.
        this.setActiveAudioIndex(this.activeAudioIndex - 1 >= 0 ? this.activeAudioIndex - 1 : app.userdataPorter.importedData.audioFiles.length - 1); 
    }

    setNextActiveAudioIndex() {
        // Wrap around.
        this.setActiveAudioIndex(this.activeAudioIndex + 1 == app.userdataPorter.importedData.audioFiles.length ? 0 : this.activeAudioIndex + 1);
    }

    setNextActiveAudioIndexShuffle() {
        const getRnd = function (inThis) {
            const theLength = app.userdataPorter.importedData.audioFiles.length;

            // Get random of array.
            const newIndex = Math.floor(Math.random() * theLength);
            if (newIndex == inThis.activeAudioIndex && theLength > 1) {
                // Don't get the same index if possible.
                return getRnd(inThis);
            }
            return newIndex;
        }

        this.setActiveAudioIndex(getRnd(this));
    }

    setNextActiveAudioIndexByPlayMode() {
        // Depending on play mode, this is "loop all" (next / wrap around), "loop one" or "shuffle".
        if (this.audioPlayMode == "loop_all") {
            this.setNextActiveAudioIndex();
        }
        else if (this.audioPlayMode == "loop_one") {
            this.setActiveAudioIndex(this.activeAudioIndex);
        }
        else if (this.audioPlayMode == "shuffle") {
            this.setNextActiveAudioIndexShuffle();
        }
        else {
            console.error(`Invalid audio play mode detected: ${this.audioPlayMode }`)
        }
    }

    playActiveAudio() {
        app.audioController.setAudio(app.audioController.getMusicTrackId(), this.activeAudioIndex, this.musicFadeDuration);
    }

    stopActiveAudio() {
        app.audioController.setAudio(app.audioController.getMusicTrackId(), null, this.musicFadeDuration);
    }

    /* Events */

    actOnButtonPreviousClick() {
        if (this.audioPlayMode == "shuffle") {
            return;
        }
        else {
            this.setPreviousActiveAudioIndex();
        }
    }

    actOnButtonPreviousKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnButtonPreviousClick();
        }
    }

    actOnButtonPlayModeClick() {
        this.toggleAudioPlayMode();
    }

    actOnButtonPlayModeKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnButtonPlayModeClick();
        }
    }

    actOnButtonNextClick() {
        if (this.audioPlayMode == "shuffle") {
            this.setNextActiveAudioIndexShuffle();
        }
        else {
            this.setNextActiveAudioIndex();
        }
    }

    actOnButtonNextKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnButtonNextClick();
        }
    }

    actOnDurationBarClick(inEvent) {
        if (inEvent.target != this.eDurationBar) {
            // Avoid processing the duration bar handle.
            // Clicking that handle would give the wrong inEvent.offsetX
            return;
        }

        let theAudio = app.audioController.getAudioTrack("music").audio;

        // I add a few null checks, because I read a comment I left in one of my older apps "Melonade":
        // Somehow the currentTime and duration properties can be undefined when audio is not.
        // This happens a few frames when the audio starts playing.
        if (theAudio == null
            || theAudio.currentTime == null
            || isNaN(theAudio.currentTime)
            || theAudio.duration == null
            || isNaN(theAudio.duration)
        ) {
            return;
        }

        // This is a 0 to 1 float, where 0 is a click on the left end of the duration bar, and 1 is the right end.
        const offsetMult = inEvent.offsetX / this.eDurationBar.offsetWidth;
        // Using that multiplier, we can calculate the new current time of the active audio duration.
        const newCurrentTime = theAudio.duration * offsetMult;
        theAudio.currentTime = newCurrentTime;
    }

    actOnAudioInputControllerPulseActivityStarts() {
        // console.log("Playing audio for pulse activity.");
        this.playActiveAudio();
    }

    actOnPulseInactivityTimeReached() {
        // console.log("Stopping audio for pulse inactivity time reached.");
        this.stopActiveAudio();
        // Skip to next song to prepare for next pulse activity.
        // Prevents replaying the same song.
        this.setNextActiveAudioIndexByPlayMode();
    }

    actOnAudioTrackAudioPlay() {
        // console.log("audio plays");
        this.eDurationBar.classList.remove("disabled");
        this.eDurationBarHandle.style.left = `-${this.eDurationBarHandle.offsetWidth / 2}px`;
    }

    actOnAudioTrackAudioStop(inEvent) {
        // console.log("audio stops");
        this.eDurationBar.classList.add("disabled");

        if (inEvent.audioTrack.audio == null
            || inEvent.audioTrack.audio.duration == null
            || isNaN(inEvent.audioTrack.audio.duration)
            || inEvent.audioTrack.audio.currentTime == null
            || isNaN(inEvent.audioTrack.audio.currentTime)
            // TODO check JS float / audio precision.
            || inEvent.audioTrack.audio.currentTime / inEvent.audioTrack.audio.duration >= 0.999
        ) {
            // If the reason for stopping is that we finished the audio, proceed to the next.
            this.setNextActiveAudioIndexByPlayMode();
        }
    }

    actOnAudioTrackAudioTimeUpdate(inEvent) {
        // console.log("audio time updates");

        if (inEvent.audioTrack.audio == null
            || inEvent.audioTrack.audio.duration == null
            || isNaN(inEvent.audioTrack.audio.duration)
            || inEvent.audioTrack.audio.currentTime == null
            || isNaN(inEvent.audioTrack.audio.currentTime)
            || inEvent.audioTrack.audio.duration == 0
        ) {
            // avoid 0 division. Doubt this is ever reached.
            return;
        }

        const posMult = inEvent.audioTrack.audio.currentTime / inEvent.audioTrack.audio.duration;
        const posPerc = posMult * 100;
        this.eDurationBarHandle.style.left = `calc(${posPerc}% - ${this.eDurationBarHandle.offsetWidth / 2}px)`;
    }
}