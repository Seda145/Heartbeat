/*****
** 
*****/
class UserdataPorter {
    constructor() {
        this.hasImportedSuccess = false;
        this.importedData = {};
    }

    static create() {
        /* Setup */

        let nThis = new this();

        nThis.element = document.createElement("div"); 

        /* Return self */

        return nThis;
    }

    prepareRemoval() {
        this.element.remove();
        this.element = null;
        
        // console.log("Prepared removal of self");
    }

    async importUserdataFolder(inFileList) {
        if (this.hasImportedSuccess) {
            console.error("Importing the userdata folder after first success is not allowed.");
            return;
        }

        // console.log("Starting import of userdata folder.");
       
        const collected = UserdataPorter.collectImportableData(inFileList);
        if (!collected.success) {
            console.error("Critical error during collection of importable data.");
            return;
        }
        this.importedData = collected.data;

        this.hasImportedSuccess = true;
        // console.log("Rebuilt userdata. Success!");

        const loadedDataFromFileEvent = new Event('loaded-data-from-file', { bubbles: false });
        this.element.dispatchEvent(loadedDataFromFileEvent);
    }

    static collectImportableData(inFileList) {
        let result = {
            data: {
                audioFiles: [],
            },
            success: false
        }

        if (!inFileList || inFileList.length < 1) {
            alert("Error: Received an empty file list.");
            return result;
        }

        for (let i = 0; i < inFileList.length; i++) {
            const fileX = inFileList[i];
            const path = fileX.webkitRelativePath;
            // const pathStructure = path.split("/");
            // console.debug(pathStructure);
            // TODO extension filter. What is supported by what?
            if (!fileX.type.startsWith("audio/")
                || fileX.name.endsWith(".mid")
            ) {
                console.debug(`skipped non audio file from loading: ${fileX.name}`);
                continue;
            }
            else {
                result.data.audioFiles.push(fileX);
            }

            const testedUnsupportedChars = PathUtils.findUnsupportedUserdataChars(path);
            if (testedUnsupportedChars.length > 0) {
                alert(`Error: Unsupported character(s) detected:\r\n\r\n${testedUnsupportedChars.join().replaceAll(",", "")}\r\n\r\nPlease remove the character(s) from your path: ${path}`);
                return result;
            }
        }

        if (result.data.audioFiles.length == 0) {
            alert("Error: No audio files were found.");
            return result;
        }

        result.success = true;

        console.debug("Collected importable data:");
        console.debug(result);
        console.debug("From file list:");
        console.debug(inFileList);

        return result;
    }
}