/*****
** AudioController is a manager for audio tracks, managing them in one place.
*****/
class AudioController {
    constructor() {
        this.audioTracks = {};
    }

    static create() {
        /* Setup */

        let nThis = new this();

        nThis.addAudioTrack(nThis.getMusicTrackId());

        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
        for (let [trackKey, trackVal] of Object.entries(this.audioTracks)) {
            trackVal.prepareRemoval();
        }
        this.audioTracks = {};

        // console.log("Prepared removal of self");
    }

    getAudioTrack(inId) {
        return this.audioTracks[inId];
    }

    addAudioTrack(inId) {
        if (this.audioTracks[inId] != null) {
            console.error(`Audio track with Id exists and can not be added: ${inId}`);
            return;
        }

        this.audioTracks[inId] = AudioTrack.create();
    }

    getMusicTrackId() {
        return "music";
    }
    
    setAudio(inAudioTrackId, inAudioIndex, inFadeDuration) {
        let theAudioTrack = this.getAudioTrack(inAudioTrackId);
        if (theAudioTrack == null) {
            console.error(`The audio track does not exist. Id: ${inAudioTrackId}`);
            return;
        }

        theAudioTrack.setAudio(inAudioIndex, inFadeDuration);
    }

    stopAudio(inAudioTrackId, inFadeDuration) {
        this.setAudio(inAudioTrackId, null, inFadeDuration);
    }
}