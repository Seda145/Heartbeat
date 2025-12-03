/*****
** Independend global utility to retrieve filesystem paths.
** Used to build absolute paths when the app's root folder has to be figured out.
*****/
class PathUtils {
    static getAppName() {
        return "Heartbeat";
    }

    static getAppDisplayName() {
        return "Heartbeat";
    }

    static getUnsupportedUserdataChars() {
        // On my previous app Ferret Tale I did some checks, because of how I rebuilt data from imports.
        // I ran into the issue there  that if an audio path has a name with a "#" in it,
        // Any GET requests on audio would fail. The get request would cut off the local url at the #.

        // This app currently doesn't have the issue (I suppose because I'm not rebuilding data.)
        // When I take the audio directly from the import I don't have a symbol problem.
        return [];
    }

    static findUnsupportedUserdataChars(inString) {
        let unsupportedChars = [];

        for (const charX of inString) {
            if (PathUtils.getUnsupportedUserdataChars().includes(charX)) {
                if (!unsupportedChars.includes(charX)) {
                    // console.log(`unsupported char detected: ${charX} in string: ${inString}`);
                    unsupportedChars.push(charX);
                }
            }
        }

        return unsupportedChars;
    }

    static getAppRootPath() {
        return document.location.pathname.split('/' + PathUtils.getAppName() + '/App/')[0] + '/' + PathUtils.getAppName() + '/App/';
    }

    static getAppMediaPath() {
        return PathUtils.getAppRootPath() + 'media/';
    }

    static getAppMediaHelpPath() {
        return PathUtils.getAppRootPath() + 'media/help/';
    }

    static getAppMediaIconsPath() {
        return PathUtils.getAppRootPath() + 'media/icons/';
    }

    static getUserdataPath() {
        return PathUtils.getAppRootPath() + "userdata/";
    }
}