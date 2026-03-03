/*****
** Configures a setting, used with ConfigPage.
*****/
class SettingSelect {
    static create(inScopeElement, inSettingName, inConfigField, inOptions, inHelpTitle) {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

        nThis.configField = inConfigField;

        nThis.element = UIUtils.appendInnerHTML(inScopeElement, nThis.getHTMLTemplate());
        nThis.element.title = inHelpTitle;

        nThis.eName = nThis.element.querySelector(".setting-name");
        nThis.eName.innerText = inSettingName + ":";

        nThis.eInput = nThis.element.querySelector('select');
        nThis.eInput.name = `config-${inSettingName}`;
        for (const optionX of inOptions) {
            UIUtils.appendInnerHTML(nThis.eInput, `<option value="${optionX}">${optionX}</option>`);
        }
        nThis.eInput.value = app.configData.getConfigVal(nThis.configField);

        /* Events */

        nThis.eInput.addEventListener("change", nThis.actOnChange.bind(nThis), { signal: nThis.acEventListener.signal });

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
 
<label class="setting setting-select">
    <span class="setting-name"></span>
    <select class="button-type-2"></select> 
</label>

        `);
    }

    /* Events */

    actOnChange(inEvent) {
        app.configData.setConfigVal(this.configField, inEvent.currentTarget.value);
    }
}