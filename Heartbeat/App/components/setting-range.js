/*****
** Configures a setting, used with ConfigPage.
*****/
class SettingRange {
    static create(inScopeElement, inSettingName, inConfigField, inMinValue, inMaxValue, inStepValue, inHelpTitle) {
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
        nThis.eInput.min = inMinValue;
        nThis.eInput.max = inMaxValue;
        nThis.eInput.step = inStepValue;
        nThis.eInput.value = app.configData.getConfigVal(nThis.configField);

        nThis.eValText = nThis.element.querySelector(".setting-range-val-text");

        nThis.updateTextVal();

        /* Events */

        nThis.eInput.addEventListener("change", nThis.actOnChange.bind(nThis), { signal: nThis.acEventListener.signal });

        nThis.eInput.addEventListener("input", nThis.actOnInput.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
        this.acEventListener.abort();

        this.element.remove();
		this.element = null;

        this.eName = null;
        this.eInput = null;
        this.eValText = null;

        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        //return (html`
        return (`
 
<label class="setting setting-range">
    <span class="setting-name"></span>

    <div class="setting-range-input-side">
        <div class="setting-range-val-text"></div>

        <input type="range">
    </div>
</label>

        `);
    }

    updateTextVal() {
        this.eValText.innerText = this.eInput.value;
    }

    /* Events */

    actOnChange() {
        this.updateTextVal();
        app.configData.setConfigVal(this.configField, this.eInput.value);
    }

    actOnInput() {
        this.updateTextVal();
    }
}