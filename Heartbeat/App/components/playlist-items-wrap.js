/*****
** 
*****/
class PlaylistItemsWrap {
    static create(inScopeElement) {
        /* Setup */

        let nThis = new this();

        nThis.acEventListener = new AbortController();

        nThis.activeAudioIndex = 0;

        nThis.element = UIUtils.replaceElement(inScopeElement.querySelector('[data-component="playlist-items-wrap"]'), nThis.getHTMLTemplate());

        nThis.playlistItems = [];

        for (const fileX of app.userdataPorter.importedData.audioFiles) {
            nThis.playlistItems.push(PlaylistItem.create(nThis.element, fileX.name));
        }

        /* Events */
        
        window.addEventListener("resize", nThis.actOnWindowResize.bind(nThis), { signal: nThis.acEventListener.signal });

        /* Return self */

        return nThis;
    }

    prepareRemoval() {
        this.acEventListener.abort();

        for (let [itemKey, itemVal] of Object.entries(this.playlistItems)) {
            itemVal.prepareRemoval();
        }
        this.playlistItems = [];

        this.element.remove();
		this.element = null;
        
        // console.log("Prepared removal of self");
    }

    getHTMLTemplate() {
        const html = (inString) => { return inString };
        // return (html`
        return (`
 
<div class="playlist-items-wrap">

</div>

        `);
    }

    setActiveAudioIndex(inIndex) {
        this.activeAudioIndex = inIndex;

        for (let i = 0; i < this.playlistItems.length; i++) {
            let itemX = this.playlistItems[i];
            // Add the index difference to the element's dataset, but clamp to not add many indexes.
            // This can be used to add some style to css.
            itemX.element.dataset["index_to_cur_mult"] = MathUtils.clamp(Math.abs(i - this.activeAudioIndex), 0, 4);
        }

        this.syncScrollToAudioIndex();
    }

    syncScrollToAudioIndex() {
        // Center parent scroll to the center of the item.
        let scrollTo = this.element.scrollTop;
        scrollTo += UIUtils.getTopLeftCoordDiffTo(UIUtils.getElementCenterCoord(this.playlistItems[this.activeAudioIndex].element), this.element).y;
        scrollTo -= this.element.offsetHeight / 2;
        this.element.scrollTo(0, scrollTo);
    }

    /* Events */

    actOnWindowResize() {
        this.syncScrollToAudioIndex();
    }
}