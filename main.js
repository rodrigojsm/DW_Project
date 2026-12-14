const { app, ipcMain, BrowserWindow } = require('electron')
const path = require('path')

const VIDEOFOLDER = './Videos/'

async function main() {
	await app.whenReady()

	let window = new BrowserWindow({ 
		webPreferences: { preload: path.join(__dirname, 'client/Login.js'), contextIsolation: false },
		width: 1000, height: 700,
		titleBarStyle: 'hidden',
		titleBarOverlay: {
			symbolColor: '#ededed',
			color: '#2b252c',
			height: 10
		}
	})

	window.on('closed', () => app.quit())
	window.loadFile('client/Login.html')
}

main()