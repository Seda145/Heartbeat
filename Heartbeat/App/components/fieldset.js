/*****
** Just a fieldset. Does nothing but exist as HTML wrapper.
*****/
class Fieldset {
    static create(inScopeElement, inLegendTitle, inHelpTitle) {
        /* Setup */

        let nThis = new this();

        nThis.element = UIUtils.appendInnerHTML(inScopeElement, nThis.getHTMLTemplate());

        nThis.eLegend = nThis.element.querySelector("legend");
        nThis.eLegend.innerText = inLegendTitle;

        nThis.eFieldsetHelp = nThis.element.querySelector(".fieldset-help");
        nThis.eFieldsetHelp.innerText = inHelpTitle;

        /* Return self */
        
        return nThis;
    }

    prepareRemoval() {
        this.element.remove();
		this.element = null;

        this.eLegend = null;
        this.eFieldsetHelp = null;
        
        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        //return (html`
        return (`
 
<fieldset>
    <legend></legend>

    <p class="fieldset-help"></p>
</fieldset>

        `);
    }

}