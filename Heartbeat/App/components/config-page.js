/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class ConfigPage {
    static create(inScopeElement) {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

        nThis.settings = [];

        nThis.element = UIUtils.setInnerHTML(inScopeElement.querySelector('[data-component="injected-page"]'), nThis.getHTMLTemplate());
        
        nThis.eContentWrap = nThis.element.querySelector(".max-width-wrap");

        nThis.audioFieldset = Fieldset.create(nThis.eContentWrap, "Pulse detection", "Heartbeat behaves as intended if configured for your sports training device. The 'Help' page explains technical details. Hover a setting for an explanation.");
        nThis.settings.push(SettingCheck.create(nThis.audioFieldset.element, "Pulse found at high signal", "pulse_found_at_high_signal", "If music consistently plays while you don't exercise, and stops when you do, flip this switch."));
        nThis.settings.push(SettingRange.create(nThis.audioFieldset.element, "Pulse noise filter", "pulse_noise_filter", 0.05, 0.95, 0.05, "Background noise confuses pulse detection. Steps to take: 1. Use line-in port instead of mic port. 2. Decrease input volume if loud. 3. Increase this setting a little and retry. This value can be set too high, resulting in no detection."));
        nThis.settings.push(SettingRange.create(nThis.audioFieldset.element, "Pulse inactivity seconds", "pulse_inactivity_seconds", 1, 120, 1, "After how many seconds of pulse inactivity have you stopped exercising?"));
        // nThis.settings.push(SettingSelect.create(nThis.audioFieldset.element, "Pulse detection buffer size", "pulse_detection_buffer_size", [512, 1024, 2048, 4096, 8192], "Increase first if nothing else works. Configures how much data is scanned for a pulse."));

        nThis.calibrateFieldset = Fieldset.create(nThis.eContentWrap, "Input volume recalibration", "Press this button if you have lowered your input volume, or if you might have accidentally sent a high signal (by touching the cable end, etc.).");
        UIUtils.appendInnerHTML(nThis.calibrateFieldset.element, `<div tabindex="0" class="button-type-2 button-recalibrate-input-volume">Recalibrate input volume</div>`);

        nThis.eButtonRecalibrateInputVolume = nThis.element.querySelector(".button-recalibrate-input-volume");

        nThis.referenceFieldset = Fieldset.create(nThis.eContentWrap, "Oscilloscope", "");
        UIUtils.appendInnerHTML(nThis.referenceFieldset.element, `
<div class="oscilloscope-wrap">
    <p>The oscilloscope below visualizes your current unmodified input signal (white line). It is just an extra reference to help configure your input. Heartbeat looks for short (low or high) signal spikes occurring in intervals (called 'pulse' in settings). These are often too fast for the eye.</p>

    <p>No line / flat line means no signal. An almost flat line is very weak. A line filling vertical space is loud. Unintentional signal (noise) looks like a shaky line (some is normal).</p>

    <div data-component="oscilloscope"></div>
</div>
        `);

        nThis.oscilloscope = Oscilloscope.create(nThis.element);

        /* Events */

        nThis.eButtonRecalibrateInputVolume.addEventListener("click", nThis.actOnButtonRecalibrateInputVolumeClick.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eButtonRecalibrateInputVolume.addEventListener("keyup", nThis.actOnButtonRecalibrateInputVolumeKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
        this.acEventListener.abort();

		this.audioFieldset.prepareRemoval();
		this.audioFieldset = null;

        this.calibrateFieldset.prepareRemoval();
        this.calibrateFieldset = null;

        this.referenceFieldset.prepareRemoval();
        this.referenceFieldset = null;

        for (let settingX of this.settings) {
            settingX.prepareRemoval();
        }
        this.settings = [];

        this.oscilloscope.prepareRemoval();
        this.oscilloscope = null;

        this.element.remove();
		this.element = null;

        this.eContentWrap = null;
        this.eButtonRecalibrateInputVolume = null;

        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        //return (html`
        return (`
 
<div class="config-page">
    <div class="max-width-wrap">
        <h1>Settings</h1>

    
    </div>
</div>

        `);
    }

    actOnButtonRecalibrateInputVolumeClick() {
        app.audioInputController.resetHighestRMS();
    }

    actOnButtonRecalibrateInputVolumeKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnButtonRecalibrateInputVolumeClick();
        }
    }
}