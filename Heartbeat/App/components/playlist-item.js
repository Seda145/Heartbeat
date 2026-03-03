/*****
** 
*****/
class PlaylistItem {
    static create(inScopeElement, inItemTitle) {
        /* Setup */

        let nThis = new this();

        nThis.element = UIUtils.appendInnerHTML(inScopeElement, nThis.getHTMLTemplate());

        nThis.eItemTitleP = nThis.element.querySelector("p");
        nThis.eItemTitleP.innerText = inItemTitle;

        /* Return self */

        return nThis;
    }

    prepareRemoval() {
        this.element.remove();
		this.element = null;
        
        this.eItemTitleP = null;
        
        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        // return (html`
        return (`
 
<div class="playlist-item">
    <p></p>
</div>

        `);
    }
}