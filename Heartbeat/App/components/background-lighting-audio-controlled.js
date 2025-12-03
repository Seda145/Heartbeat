class BackgroundLightingAudioControlled {
	static create(inScopeElement) {
		/* Setup */

		let nThis = new this();

		nThis.acEventListener = new AbortController();

		nThis.element = UIUtils.replaceElement(inScopeElement.querySelector('[data-component="background-lighting-audio-controlled"]'), nThis.getHTMLTemplate());

		nThis.drawTimeS = 0;

		nThis.initialStageColorBottom = 'rgb(4, 4, 7)';
		nThis.initialStageColorCenter = 'rgb(17, 18, 32)';
		nThis.initialStageColorTop = 'rgb(31, 34, 60)';

		nThis.alphaStages = [
			{
				color: 'rgb(49, 53, 95)',
				spotIntensityA: 1.6,
				spotWhiteAddition: 9,
				spotAngle: 85
			},
			{
				color: 'rgb(35, 37, 67)',
				spotIntensityA: 1.6,
				spotWhiteAddition: 9,
				spotAngle: 110
			}
		];
		nThis.curAlphaStage = 0;
		nThis.interpolatedAlphaStageData = nThis.alphaStages[0];

		/* Events */

		let audioTrackElem = app.audioController.getAudioTrack("music").element;
		audioTrackElem.addEventListener("audio-track-audio-play", nThis.actOnAudioTrackAudioPlay.bind(nThis), { signal: nThis.acEventListener.signal });
		audioTrackElem.addEventListener("audio-track-audio-stop", nThis.actOnAudioTrackAudioStop.bind(nThis), { signal: nThis.acEventListener.signal });

		/* Return self */

		return nThis;
	}
	
	prepareRemoval() {
		this.acEventListener.abort();

		window.cancelAnimationFrame(this.requestAnimationDrawFrame);

        this.element.remove();
        this.element = null;

		// console.log("Prepared removal of self");
    }

	draw() {
		this.interpolateAlphaData();
		this.drawStage();
		
		window.cancelAnimationFrame(this.requestAnimationDrawFrame);
		this.requestAnimationDrawFrame = window.requestAnimationFrame((inMS) => { 
			this.drawTimeS = inMS / 1000; 
			this.draw(); 
		});
    }

	interpolateAlphaData() {
		// Loop all stages every X seconds.
		const stageTime = 25;
		// Decided not to ensure that all stages are shown within total audio duration,
		// Because that gives different stage speeds per audio file.
		// Also not using audio.currentTime to calc alpha to avoid skips in the lighting.
		// Seems I can get a count in MS from the window.requestAnimationFrame.
		const stageAlpha = this.drawTimeS % stageTime / stageTime;
		const stageLoopAlpha = this.drawTimeS % (stageTime * this.alphaStages.length) / (stageTime * this.alphaStages.length);

		this.curAlphaStage = Math.max(0, Math.floor(this.alphaStages.length * stageLoopAlpha));
		// console.log(stageLoopAlpha);

		// Interpolate the data of the current alpha stage to the data of the next.
		const curData = this.getAlphaStageData(this.curAlphaStage);
		// Get next but wrap around to 0 if required.
		const nextStageIndex = this.curAlphaStage + 1 == this.alphaStages.length ? 0 : this.curAlphaStage + 1; 
		const nextData = this.getAlphaStageData(nextStageIndex);

		let newData = {};
		newData.color = UIUtils.getRGBObjectAsCss(UIUtils.interpolateRGBAsObjects(curData.color, nextData.color, stageAlpha));
		newData.spotIntensityA = MathUtils.lerp(curData.spotIntensityA, nextData.spotIntensityA, stageAlpha);
		newData.spotWhiteAddition = MathUtils.lerp(curData.spotWhiteAddition, nextData.spotWhiteAddition, stageAlpha);
		newData.spotAngle = MathUtils.lerp(curData.spotAngle, nextData.spotAngle, stageAlpha);
		this.interpolatedAlphaStageData = newData;
	}

	getAlphaStageData(inAlphaStage) {
		// Clamp to the start and end of the data.
		return this.alphaStages[MathUtils.clamp(inAlphaStage, 0, this.alphaStages.length - 1)];
	}

	stopStage() {
		this.element.style.opacity = 0;
		// I'm currently not aborting the animation frames.
		// Aborting causes a small jump in the lighting animation when restarted.
		// So... The stage is still running but with opacity 0.
	}

	drawStage() {
		// Calculate the center color, which is the main "ambience" of the room.
		this.element.style.opacity = 1;

		let spotColorAObj = UIUtils.getCssRGBAsObject(this.interpolatedAlphaStageData.color);
		// Alter color or intensity a bit on the light.
		spotColorAObj.r = Math.min(255, spotColorAObj.r * this.interpolatedAlphaStageData.spotIntensityA + this.interpolatedAlphaStageData.spotWhiteAddition);
		spotColorAObj.g = Math.min(255, spotColorAObj.g * this.interpolatedAlphaStageData.spotIntensityA + this.interpolatedAlphaStageData.spotWhiteAddition);
		spotColorAObj.b = Math.min(255, spotColorAObj.b * this.interpolatedAlphaStageData.spotIntensityA + this.interpolatedAlphaStageData.spotWhiteAddition);

		const spotColorA = UIUtils.getRGBObjectAsCss(spotColorAObj);

		// 1. Base stage color. 2. Repeating vertical light beams, 3. fade to bottom.
		this.element.style.backgroundImage = `
			linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 45%, ${this.initialStageColorBottom} 80%),
			repeating-linear-gradient(${this.interpolatedAlphaStageData.spotAngle}deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) 5%, ${spotColorA} 15%, rgba(0, 0, 0, 0) 25%, rgba(0, 0, 0, 0) 30%), 
			linear-gradient(0deg, ${this.initialStageColorBottom} 10%, ${this.interpolatedAlphaStageData.color} 40%, ${this.interpolatedAlphaStageData.color} 50%, ${this.initialStageColorTop} 100%)
		`;
	}

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        return (html`
 
<div class="background-lighting">
</div>


        `);
    }

	/* Events */

	actOnAudioTrackAudioPlay() {
		window.cancelAnimationFrame(this.requestAnimationDrawFrame);
		this.requestAnimationDrawFrame = window.requestAnimationFrame((inMS) => {
			this.drawTimeS = inMS / 1000;
			this.draw();
		});
	}

	actOnAudioTrackAudioStop() {
		this.stopStage();
	}
}