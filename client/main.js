const { app, ipcMain, BrowserWindow } = require('electron')
const path = require('path')
const { MongoClient } = require('mongodb')

const mongo = new MongoClient('mongodb://127.0.0.1:27017')

const fs = require('fs')

ipcMain.handle('get-cards', () => {
	const file = path.join(__dirname, '..', 'Data', 'CardsData.json')
	return JSON.parse(fs.readFileSync(file, 'utf8')).Cards
})



ipcMain.handle('check-login', async (event, username, password) => {
    try {
        const user = await mongo
            .db('calculatorDatabase')
            .collection('Users')
            .findOne({ username: username, password: password })
        return user !== null
    } catch (err) {
        console.error('check-login error:', err)
        return false
    }
})

ipcMain.handle('register-user', async (event, username, password) => {

	console.log('register:', username, password)

    try {
        const users = mongo.db('calculatorDatabase').collection('Users')

        const exists = await users.findOne({ username: username })
        if (exists) return { ok: false, reason: 'Username already exists' }

        await users.insertOne({
            username: username,
            password: password,
            pastRounds: []
        })
        return { ok: true }
    } catch (err) {
        console.error('register-user error:', err)
        return { ok: false, reason: 'Database error' }
    }
})

ipcMain.handle('get-jokers', async (event, type) => {
    try {
        return await mongo
            .db('calculatorDatabase')
            .collection('Jokers')
            .find({ type: type })
            .project({ _id: 0, name: 1, description: 1 })
            .toArray()
    } catch (err) {
        console.error('get-jokers error:', err)
        return []
    }
})

async function main() {
    await mongo.connect()
    await app.whenReady()

    let window = new BrowserWindow({
        webPreferences: { preload: path.join(__dirname, 'App.js'), contextIsolation: false },
        width: 1000, height: 700
    })


	window.maximize()

    window.on('closed', () => app.quit())
    window.loadFile(path.join(__dirname, 'App.html'))
}

main()