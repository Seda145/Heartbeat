class Oscilloscope {
	static create(inScopeElement) {
		/* Setup */

		let nThis = new this();

		nThis.acEventListener = new AbortController();

		nThis.element = UIUtils.replaceElement(inScopeElement.querySelector('[data-component="oscilloscope"]'), nThis.getHTMLTemplate());

		nThis.eCanvas = nThis.element.querySelector(".oscilloscope-canvas");
		nThis.canvasCtx = nThis.eCanvas.getContext("2d");

		/* Events */

		app.audioInputController.element.addEventListener("connected-mic", nThis.actOnAudioInputControllerConnectedMic.bind(nThis), { signal: nThis.acEventListener.signal });

		/* Act no event */

		if (app.audioInputController.micAudioBuffer != null) {
			nThis.actOnAudioInputControllerConnectedMic();
		}

		/* Return self */

		return nThis;
	}

	prepareRemoval() {
		this.acEventListener.abort();

		window.cancelAnimationFrame(this.requestAnimationDrawFrame);

		this.element.remove();
		this.element = null;

		this.eCanvas = null;
		this.canvasCtx = null;

		// console.log("Prepared removal of self");
	}

	draw() {
		// I've been thinking about changing the rms detection widget from a bar to a simple background light behind the oscillator. Mind food for later.
		// Simplifying the UI reduces the need for explanations as literal text like "input volume" if it feels right.
		// Would need to use clearRect so that the background can be set to transparent without drawing on top of previous frames.
		this.canvasCtx.fillStyle = "#120006";
		this.canvasCtx.fillRect(0, 0, this.eCanvas.width, this.eCanvas.height);

		this.canvasCtx.lineWidth = 3;
		this.canvasCtx.strokeStyle = "#ebe2e5";

		this.canvasCtx.beginPath();

		{
			const sliceWidth = (this.eCanvas.width * 1.0) / app.audioInputController.bufferLength;
			let x = 0;
			for (let i = 0; i < app.audioInputController.bufferLength; i++) {
				const v = app.audioInputController.micAudioBuffer[i] * 200.0;
				const y = this.eCanvas.height / 2 + v;

				if (i === 0) {
					this.canvasCtx.moveTo(x, y);
				}
				else {
					this.canvasCtx.lineTo(x, y);
				}

				x += sliceWidth;
			}
		}

		this.canvasCtx.lineTo(this.eCanvas.width, this.eCanvas.height / 2);
		this.canvasCtx.stroke();

		window.cancelAnimationFrame(this.requestAnimationDrawFrame);
		this.requestAnimationDrawFrame = window.requestAnimationFrame(() => { this.draw(); });
	}

	getHTMLTemplate() {
		const html = (inString) => { return inString };
		return (html`
 
<div class="oscilloscope">
    <!-- Canvas resolution needs to be specified like width and height here. -->
    <canvas class="oscilloscope-canvas"  width="1920px" height="150px"></canvas>
</div>


        `);
	}

	/* Events */

	actOnAudioInputControllerConnectedMic() {
		window.cancelAnimationFrame(this.requestAnimationDrawFrame);
		this.requestAnimationDrawFrame = window.requestAnimationFrame(() => { this.draw(); });
	}
}