const { ipcRenderer } = require('electron')

async function startup() {
	// const video = await ipcRenderer.invoke('get-video', 'balatro-4')
	// console.log(`example ${video}`)
}

document.addEventListener('DOMContentLoaded', startup)