class App {
	constructor() {
        // Keep screenWidthMobile in sync with the less variable @screen-width-mobile in var.less!
        this.screenWidthMobile = 1024;
        // Increment for every git commit that changes the app itself. 
        // Naming for branches? ("BranchX 1.00")
        this.version = "1.00";
        this.publicationYear = 2026;
        this.userdataSetupComplete = false;
    }

	create(inScopeElement) {
        console.log("Hi! I am Roy Wierer (Seda145).\r\n\r\nCurious how my app works?\r\n\r\nType app into the console to inspect its current state (app / app.audioController, etc.). Everything is custom made.\r\n\r\nThe core of this app is inspired by my own older apps (Melonade, Ferrefy, Ferret Tale).\r\n\r\nThis app works 100% offline.\r\n\r\nEnjoy!\r\n\r\n\r\n\r\n");
        // console.log("App starting...");

        /* Setup */
        
        // Take a look at app.htm on how things might depend on another. 
        // Keeping the same load / set up order here.

        this.element = UIUtils.replaceElement(inScopeElement.querySelector('[data-component="app"]'), this.getHTMLTemplate());

        this.uiUtils = UIUtils.create();
        this.configData = ConfigData.create();
        this.userdataPorter = UserdataPorter.create();
		this.navigation = Navigation.create();
        this.audioInputController = AudioInputController.create();
        this.audioController = AudioController.create();
        this.pageInjector = PageInjector.create(this.element);
        this.header = Header.create(this.element);
        this.footer = Footer.create(this.element);

        // Display the app title instead of the htm file name.
        document.title = PathUtils.getAppDisplayName();

        // Inject favicon
        UIUtils.appendInnerHTML(document.head, `<link rel="icon" type="image/x-icon" href="${PathUtils.getAppMediaPath()}/favicon.ico" />`);

        // Adding this class allows CSS transitions on page load. 
        window.setTimeout(() => {
            document.body.classList.add("js-loaded-app");
        }, 1);

        // Navigation is done down here. 
        // Previously built content has now been set up as listeners for navigation events.
        // A user should not be navigating himself from the UI until userdata has been set up successfully.
        this.navigation.navigateTo(LoadUserdataPage);

		/* Events */

        this.userdataPorter.element.addEventListener("loaded-data-from-file", this.actOnUserdataLoadedDataFromFile.bind(this), {once : true});
        window.addEventListener("beforeunload", this.actOnPossibleDataLossOnUnload.bind(this));
        window.addEventListener("onclose", this.actOnPossibleDataLossOnUnload.bind(this));
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        return (html`
 
<div id="app-wrap">
    <div data-component="header"></div>

    <main>
        <div data-component="page-injector"></div>
    </main>

    <div data-component="footer"></div>
</div>
        `);
    }

    /* Events */

    actOnUserdataLoadedDataFromFile() {
        // This event may only run once. LoadUserdataPage will not be used again.
        // We will navigate away from LoadUserData through PageInjector.

        this.userdataSetupComplete = true;

        console.log(`app completed userdata setup, and proceeds to the next page. New users should visit the help page.\r\n\r\n`);
        this.navigation.navigateTo(PlaylistPage);

        // User navigation through UI is now allowed.
        // Listeners to this event, components building UI navigation links in particular, could build in response to this event.
        const appUserdataSetupCompleteEvent = new Event('app-userdata-setup-complete', { bubbles: false });
        this.element.dispatchEvent(appUserdataSetupCompleteEvent);
    }

    actOnPossibleDataLossOnUnload(inEvent) {
        if (!this.userdataSetupComplete) {
            // No need to bother the user if there is no risk of data loss.
            return;
        }

        inEvent.preventDefault();
        console.debug("a default browser alert should pop up now to instruct users to save before unloading the app.");
    }
}
