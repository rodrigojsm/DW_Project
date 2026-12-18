// App.js: merged from Login.js plus screen switching for the single-page App.html.
// It is still loaded as the Electron preload script (see main.js).
const { ipcRenderer } = require('electron')

// ---------- Screen switching ----------
function show(screenId) {
	document.querySelectorAll('.screen').forEach(s => { s.hidden = true })
	document.getElementById(screenId).hidden = false
}

function on(selector, handler) {
	document.querySelectorAll(selector).forEach(el => el.addEventListener('click', handler))
}

async function startup() {
	// from Login.js
	// const video = await ipcRenderer.invoke('get-video', 'balatro-4')
	// console.log(`example ${video}`)

	// Login screen
	// TODO: check the credentials against the database before moving on.
	on('#screen-login .login',        () => show('screen-calculator'))
	on('#screen-login .authenticate', () => show('screen-calculator'))

	// Calculator screen
	on('#screen-calculator .Add_Joker',   () => show('screen-joker'))
	on('#screen-calculator .Choose_Card', () => show('screen-card'))
	on('#screen-calculator .Exit',        () => show('screen-login'))
	// TODO: History and Calculate

	// Choose-a-Joker screen
	// TODO: each type button should list the jokers of that type, then return here.
	on('#screen-joker .static_button',  () => show('screen-calculator'))
	on('#screen-joker .dynamic_button', () => show('screen-calculator'))
	on('#screen-joker .chance_button',  () => show('screen-calculator'))

	// Choose-a-Card screen
	// TODO: store the selected suit / rank / modifier, then return here.
	on('#screen-card .joker_button', () => show('screen-calculator'))

	show('screen-login')
}

document.addEventListener('DOMContentLoaded', startup)