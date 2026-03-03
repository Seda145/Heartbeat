/*****
** A content page, that can be injected by PageInjector on demand.
** Used to let the user upload his user data folder, after which this page is no longer used.
*****/
class LoadUserdataPage {
    static create(inScopeElement) {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

		nThis.element = UIUtils.setInnerHTML(inScopeElement.querySelector('[data-component="injected-page"]'), nThis.getHTMLTemplate());

        nThis.eBackground = nThis.element.querySelector(".load-userdata-page-background");
        nThis.eBackground.style.backgroundImage = `url('${PathUtils.getAppMediaPath()}heartbeat_background.png')`;

        nThis.backgroundLighting = BackgroundLighting.create(nThis.element);

        nThis.eWelcomeToAppHeader = nThis.element.querySelector(".welcome-to-app-header");
        nThis.eWelcomeToAppHeader.innerText = `Welcome to ${PathUtils.getAppDisplayName()}!`;

		nThis.eInputUserdataFolder = nThis.element.querySelector('.input-userdata-folder');

        nThis.eCopyPath = nThis.element.querySelector(".load-userdata-two-steps-copy-path");

        nThis.eNavHelpPage = nThis.element.querySelector(".nav-help-page");

        /* Events */

        nThis.eInputUserdataFolder.addEventListener("change", nThis.actOnInputUserdataFolderChange.bind(nThis), { signal: nThis.acEventListener.signal });

        nThis.eNavHelpPage.addEventListener("click", nThis.actOnNavHelpPageClick.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eNavHelpPage.addEventListener("keyup", nThis.actOnNavHelpPageKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });
                  
        /* Return self */
        
        return nThis;
	}

    prepareRemoval() {
        this.acEventListener.abort();

        this.backgroundLighting.prepareRemoval();
        this.backgroundLighting = null;

        this.element.remove();
		this.element = null;

        this.eBackground = null;
        this.eWelcomeToAppHeader = null;
        this.eInputUserdataFolder = null;
        this.eCopyPath = null;
        this.eNavHelpPage = null;
        
        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        // return (html`
        return (`
 
<div class="load-userdata-page">
    <div class="max-width-wrap">
        <div data-component="background-lighting"></div>

        <div class="load-userdata-page-background"></div>
    
        <div class="load-userdata-section">
            <h2 class="welcome-to-app-header"></h2>

            <p>New here? <a class="nav-help-page" tabindex="0">Read the Help page</a></p>

            <br>

            <p>Ready? Load a music folder.<br>It is your playlist:</p>

            <input class="input-userdata-folder button-type-1" type="file" webkitdirectory="true"/>
        </div>
    </div>
</div>

        `);
    }

    /* Events */

    async actOnInputUserdataFolderChange(inEvent) {
        inEvent.preventDefault();

        app.userdataPorter.importUserdataFolder(inEvent.currentTarget.files);
    }

    actOnCopyPathClick() {
        // Remove the first / in /C:/.
        const pathX = PathUtils.getUserdataPath().substring(1);
        // console.log("Writing userdata folder path to the clipboard: ");
        // console.log(pathX);
        navigator.clipboard.writeText(pathX);
    }

    actOnNavHelpPageClick() {
        // Quick dirty way to include a help page link.
        // The help page is available at all times through the app.
        // Right now I don't do any post building injection of navigation links into content, 
		// and I just declared the help page before all other pages.
        // Then we can do:
        app.navigation.navigateTo(HelpPage);
        // I honestly don't expect navigation injection into content to happen anywhere but here. 
        // It's just useful to point new users to the help page on launch page right away instead of letting them search for it.
		// A more common solution could be made if I'm ever going to add in navigation links.
    }

    actOnCopyPathKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnCopyPathClick();
        }
    }

    actOnNavHelpPageKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.actOnNavHelpPageClick();
        }
    }
}