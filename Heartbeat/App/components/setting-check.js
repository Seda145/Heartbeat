/*****
** Configures a setting, used with ConfigPage.
*****/
class SettingCheck {
    static create(inScopeElement, inSettingName, inConfigField, inHelpTitle) {
        /* Setup */

        let nThis = new this();
        
        nThis.acEventListener = new AbortController();

        nThis.configField = inConfigField;

        nThis.element = UIUtils.appendInnerHTML(inScopeElement, nThis.getHTMLTemplate());
        nThis.element.title = inHelpTitle;

        nThis.eName = nThis.element.querySelector(".setting-name");
        nThis.eName.innerText = inSettingName + ":";

        nThis.eInput = nThis.element.querySelector("input");
        nThis.eInput.name = `config-${inSettingName}`;
        nThis.eInput.innerText = nThis.configField;
        nThis.eInput.checked = app.configData.getConfigVal(nThis.configField);

        /* Events */

        nThis.eInput.addEventListener("change", nThis.actOnChange.bind(nThis), { signal: nThis.acEventListener.signal });
        nThis.eInput.addEventListener("keyup", nThis.actOnKeyUp.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
        this.acEventListener.abort();
        
        this.element.remove();
		this.element = null;

        this.eName = null;
        this.eInput = null;

        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        //return (html`
        return (`
 
<label class="setting setting-check">
    <span class="setting-name"></span>
    <input type="checkbox">
</label>

        `);
    }

    /* Events */

    actOnChange(inEvent) {
        app.configData.setConfigVal(this.configField, inEvent.currentTarget.checked);
    }

    actOnKeyUp(inEvent) {
        if (inEvent.keyCode == 13) {
            // If this widget receives the enter key as input (key up) then simulate a click event.
            this.eInput.click();
        }
    }
}