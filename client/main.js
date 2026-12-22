const { app, ipcMain, BrowserWindow } = require('electron')
const path = require('path')
const { MongoClient } = require('mongodb')
const { calculateAll } = require('../server/loadCalculations')

const mongo = new MongoClient('mongodb://127.0.0.1:27017')

const fs = require('fs')

const SERVER_ACCESS = 'http://10.17.0.225:3000/'
// const SERVER_ACCESS = 'http://localhost:3000/'

ipcMain.handle('get-cards', () => {
    const file = path.join(__dirname, '..', 'Data', 'CardsData.json')
    return JSON.parse(fs.readFileSync(file, 'utf8')).Cards
})

// === New Methods ===
const GENERIC_REQUEST_BODY_DB = {
	method: 'GET',
	headers: { 'Content-Type': 'application/json'}
}

let currentLoggedInUser = ''

async function callServer(url, requestBody){
	let result = await fetch(url, requestBody)
    let resultExtracted = await result.body.values().next()
    let resultStr = String.fromCharCode(...resultExtracted.value)
    let resultJSON = JSON.parse(resultStr)
	return resultJSON
}

ipcMain.handle('check-login', async (event, username, password) => {
    try {
		let serverResult = await callServer(SERVER_ACCESS+'database/user/'+username+'/'+password, GENERIC_REQUEST_BODY_DB)
		if (await serverResult.user != null){
			currentLoggedInUser = await serverResult.user.username
			return serverResult.authenticated
		}
		return false
    } catch (err) {
        console.error('check-login error:', err)
        return false
    }
})

ipcMain.handle('register-user', async (event, username, password) => {

    console.log('register:', username, password)

    try {
		const findUser = await callServer(SERVER_ACCESS+'database/user/'+username, GENERIC_REQUEST_BODY_DB)
        if (await findUser.authenticated) return { ok: false, reason: 'Username already exists' }

        const addingUser = {
            username: username,
            password: password,
			email: ''
        }
		const addUserRequestBody = {
			method: 'POST',
			body: JSON.stringify(addingUser),
			headers: { 'Content-Type': 'application/json'}
		}

		const addUser = await callServer(SERVER_ACCESS+'addUser', addUserRequestBody)
        return { ok: true }
    } catch (err) {
        console.error('register-user error:', err)
        return { ok: false, reason: 'Database error' }
    }
})

ipcMain.handle('get-jokers', async (event, type) => {
    try {
		const foundJokers = await callServer(SERVER_ACCESS+'database/jokers', GENERIC_REQUEST_BODY_DB)
		return foundJokers.filter(joker => joker.type === type)
    } catch (err) {
        console.error('get-jokers error:', err)
        return []
    }
})

// // ---------- Calculate ----------

ipcMain.handle('calculate', async (event, { givenCards, givenJokerNames, givenHandLevel, givenBlind }) => {
    try {

		const calculationsRequestBody = {
			method: 'POST',
			body: JSON.stringify({hand: givenCards, jokersNames: givenJokerNames, handLevel: givenHandLevel, blind: givenBlind, userToUpdate: 'Example1'}),
			headers: { 'Content-Type': 'application/json'}
		}
		
		const result = await callServer(SERVER_ACCESS+'calculations', calculationsRequestBody)

        return { ...result }
    } catch (err) {
        console.error('calculate error:', err)
        throw err
    }
})

// === Main ===

async function main() {
    await mongo.connect()
    await app.whenReady()

    let window = new BrowserWindow({
        webPreferences: { preload: path.join(__dirname, 'App.js'), contextIsolation: false },
        minWidth: 1280, minHeight: 720
    })


    window.maximize()

    window.on('closed', () => app.quit())
    window.loadFile(path.join(__dirname, 'App.html'))
}

main()