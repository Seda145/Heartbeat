/*****
** A content page, that can be injected by PageInjector on demand.
*****/
class HelpPage {
    static create(inScopeElement) {
        /* Setup */
        
        let nThis = new this();
        
        nThis.helpItems = [];
        nThis.helpItemLinks = [];

        nThis.element = UIUtils.setInnerHTML(inScopeElement.querySelector('[data-component="injected-page"]'), nThis.getHTMLTemplate());

        nThis.eHelpLinksWrap = nThis.element.querySelector(".help-links-wrap");

        nThis.eHelpItemWrap = nThis.element.querySelector(".help-item-wrap");

        nThis.addHelpItems();
        
        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
		for (let helpItemX of this.helpItems) {
			helpItemX.prepareRemoval();
		}
		this.helpItems = [];

		for (let helpItemLinkX of this.helpItemLinks) {
			helpItemLinkX.prepareRemoval();
		}
		this.helpItemLinks = [];

        this.element.remove();
		this.element = null;

        this.eHelpLinksWrap = null;
        this.eHelpItemWrap = null;
        
        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        //return (html`
        return (`

<div class="help-page max-width-wrap">
    <h1>Help</h1>
    
    <ul class="help-links-wrap">
		
    </ul>

    <div class="help-item-wrap">

    </div>
</div>

        `);
    }

    addHelpItems() {
		const addHelpItem = function (inThis, inHelpTitle, inImage, inHelpDescription) {
			let newHelpItem = HelpItem.create(inThis.eHelpItemWrap, inHelpTitle, inHelpDescription, inImage);
			inThis.helpItems.push(newHelpItem);
			
			// I chose not to make this a simple anchor link because it turns the URL into hashtag garbage globally.
			// Just as elsewhere in the app I prefer a controllable click event without URL modding.
			inThis.helpItemLinks.push(HelpItemLink.create(inThis.eHelpLinksWrap, inHelpTitle, newHelpItem));
        }
        
        addHelpItem(this, "Introduction", null, `  
-- What is Heartbeat? --

This app is an audio player. It includes navigation, loop and shuffle modes. It comes with a dark ruby red theme, and animated background lighting. Music transitions by fading in and out smoothly.

The feature which makes it unique is that audio play / pause functionality is not controlled by a button, but by an "audio" input signal.

The app is used in combination with sports training devices which provide this signal. Combined, music plays while you exercise and stops when you stop exercising.

Heartbeat increases attention and motivation while exercising. Your exercise "powers the music player". This is why it is called Heartbeat.


Read the following chapters from top to bottom.


-- How I use Heartbeat --

Exercising alone and at home can be repetitive and boring. Here's how I fixed that. My setup is a stationary bike (sports training device) placed under a standing desk. On top of my standing desk I place my mouse / keyboard / game controller, so that I can work or play video games while I exercise. This is fun, but can distract me from the exercise too much, causing me to slow down or stop without noticing.

Heartbeat solves both challenges, by increasing motivation and awareness.

Heartbeat can run in the background in addition to whatever I'm doing. I connect the stationary bike to Heartbeat, play a video game while I exercise, and let Heartbeat fully replace the video game's music. Or, I exercise while Heartbeat plays jazz and I can fully concentrate on my work.

Combining Heartbeat with anything else is simple and makes every task more enjoyable. The seamless combination of exercise, music and a task keeps me fully concentrated on what matters.

When I stop exercising, Heartbeat softly notifies me by fading out my music. This trigger keeps me aware and motivated, never annoys me, and never distracts me from my tasks. Subconsciously I synchronize to its configurable system.
`);    

        addHelpItem(this, "Copyright", null, ` 
The app and all its content (code, graphics, the logo, texts, sound effects, music, music score, etc.) are made by me, Roy Wierer. They are protected. You do not have permission to share anything.

© ${app.publicationYear}: Roy Wierer. All rights reserved.
`);

        addHelpItem(this, "Starting the app", "help_input_audio_device.jpg", `  
The app is made for modern desktop web browsers, and tested on Chrome browser using Windows OS. English was used during testing. The recommended minimum screen size is 500x500 pixels. Optimal is 1920x1080 pixels. Mouse and keyboard navigation are implemented. Use full screen mode (F11) for the best experience.

Download the app to a location on your desktop.

Some sports training devices (stationary bicycles etc.) send signals to their little calory monitor during exercise. If it connects using a mini-jack cable (an audio cable fitting your PC's line-in / mic port), then you could take the cable out of the monitor and plug it into the PC as an "audio" device (line-in / mic port). My app can then read the signal to figure out when you are exercising. You figure out if it's safe to connect your device. A low enough intensity signal is safe to connect (Don't blast ports with strongly amplified signals, or don't blame me if you do.). The line-in port has less noise, and can handle more input. Try the audio input volume at around 50%.

To start the app, open "/App/app.htm" in your web browser. The app does not use an internet connection. It works just like a website, but offline.

Next you are asked to load a folder on your PC containing audio files. This will be your playlist. If your browser can play it as audio, it is supported. Some extensions (.mid, non audio) aren't loaded.

The app will now ask for microphone permission. Permission is required so that my app can read signals from the connected "audio" device (the sports training device).

That's all. You are on the Playlist page. New buttons will appear on the navigation panel. 

Read the next chapter "Setup", which helps you set up signal detection for correct app behavior.

        `);  

        addHelpItem(this, "Setup", null, `  
If the app does not behave as intended or desired, you can alter settings on the Settings page. All input devices are different, and some will not be supported.

Intended (default) behavior of the app is:

1. It starts playing music.
2. It calibrates to the highest input signal received from there on.
3. Music stops when you stop exercising for X seconds (default: 7 seconds, signal <= highest signal * (75%) noise filter factor), then skips the current song.
4. Music starts when you start exercising (default: signal > highest signal * (75%) noise filter factor).

The settings page contains a button to recalibrate input volume. Click it if you have adjusted your input volume, or if you have unintentionally sent a signal (by touching the cable's end, etc.). This resets the stored "highest signal".

On the Settings page you will find the settings that influence step 3 and 4. Configuring those correctly for your device in use is essential for correct app behavior. There are only 3 simple settings. Every setting is explained again when you hover them with your cursor. Write down working values per device, for next time.

Heartbeat scans the signal from your sports device for short (low or high) signal spikes occurring in intervals (called 'pulse' in settings). To do so, it must be instructed if the spike is a high or low signal (setting 1), and how much noise there is on the signal (setting 2). Setting 3 is just up to preference, assuming pulse intervals don't take much time.

1. "Pulse found at high signal":
If music consistently plays while you don't exercise, and stops when you do, flip this switch.

2. "Pulse noise filter":
Background noise confuses pulse detection. Steps to take: 1. Use line-in port instead of mic port. 2. Decrease input volume if loud. 3. Increase this setting a little and retry. This value can be set too high, resulting in no detection.

3. "Pulse inactivity seconds":
After how many seconds of pulse inactivity have you stopped exercising?
        `);

    }
}
