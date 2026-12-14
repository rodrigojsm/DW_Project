const { ipcRenderer } = require('electron')

function startup() {
	// EXERCISE 1: Instead of having a static list of images, let's automatically determine which images are inside
	// the "media" folder and display those. Use `ipcMain.handle` to define a function in main and `ipcRenderer.invoke` to call it from here.
	// EXERCISE 2: To make your new function reusable, make the path of the directory to be searched an input argument.
}

document.addEventListener('DOMContentLoaded', startup)