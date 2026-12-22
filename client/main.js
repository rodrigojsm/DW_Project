const { app, ipcMain, BrowserWindow } = require('electron')
const path = require('path')
const { MongoClient } = require('mongodb')
const { calculateAll } = require('../server/loadCalculations')

const mongo = new MongoClient('mongodb://127.0.0.1:27017')

const fs = require('fs')

ipcMain.handle('get-cards', () => {
    const file = path.join(__dirname, '..', 'Data', 'CardsData.json')
    return JSON.parse(fs.readFileSync(file, 'utf8')).Cards
})


// // === Old Methods ===
// ipcMain.handle('check-login', async (event, username, password) => {
//     try {
//         const user = await mongo
//             .db('calculatorDatabase')
//             .collection('Users')
//             .findOne({ username: username, password: password })
//         return user !== null
//     } catch (err) {
//         console.error('check-login error:', err)
//         return false
//     }
// })

// ipcMain.handle('register-user', async (event, username, password) => {

//     console.log('register:', username, password)

//     try {
//         const users = mongo.db('calculatorDatabase').collection('Users')

//         const exists = await users.findOne({ username: username })
//         if (exists) return { ok: false, reason: 'Username already exists' }

//         await users.insertOne({
//             username: username,
//             password: password,
//             pastRounds: []
//         })
//         return { ok: true }
//     } catch (err) {
//         console.error('register-user error:', err)
//         return { ok: false, reason: 'Database error' }
//     }
// })

// ipcMain.handle('get-jokers', async (event, type) => {
//     try {
//         return await mongo
//             .db('calculatorDatabase')
//             .collection('Jokers')
//             .find({ type: type })
//             .project({ _id: 0, name: 1, description: 1 })
//             .toArray()
//     } catch (err) {
//         console.error('get-jokers error:', err)
//         return []
//     }
// })

// // ---------- Calculate ----------
// // calculations.js expects ranks 'A','K','Q','J','10'...'2' and suits 'Spade','Heart','Rod','Diamonds'.
// // These accept the usual spellings ("A", "Ace", "Aces", "Spade", "Spades", "Clubs", ...).
// function normalizeRank(r) {
//     const s = String(r).trim().toLowerCase()
//     const num = s.match(/^(\d+)s?$/)
//     if (num) return num[1]
//     if (s.startsWith('a')) return 'A'
//     if (s.startsWith('k')) return 'K'
//     if (s.startsWith('q')) return 'Q'
//     if (s.startsWith('j')) return 'J'
//     throw new Error('Unknown rank: ' + r)
// }

// function normalizeSuit(x) {
//     const s = String(x).trim().toLowerCase()
//     if (s.startsWith('spade'))   return 'Spade'
//     if (s.startsWith('heart'))   return 'Heart'
//     if (s.startsWith('club') || s.startsWith('rod')) return 'Rod'
//     if (s.startsWith('diamond')) return 'Diamonds'
//     throw new Error('Unknown suit: ' + x)
// }

// const RANK_VALUE = { A: 14, K: 13, Q: 12, J: 11, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2 }

// function detectHandType(cards) {
//     const counts = {}
//     cards.forEach(c => { counts[c.cardRank] = (counts[c.cardRank] || 0) + 1 })
//     const groups = Object.values(counts).sort((a, b) => b - a)
//     const n = cards.length

//     const flush = n === 5 && cards.every(c => c.cardSuit === cards[0].cardSuit)
//     const values = [...new Set(cards.map(c => RANK_VALUE[c.cardRank]))].sort((a, b) => a - b)
//     const straight = n === 5 && values.length === 5 &&
//         (values[4] - values[0] === 4 || values.join() === '2,3,4,5,14')

//     if (groups[0] === 5 && flush) return 'Flush_Five'
//     if (groups[0] === 3 && groups[1] === 2 && flush) return 'Flush_House'
//     if (groups[0] === 5) return 'Five_of_a_Kind'
//     if (straight && flush) return 'Straight_Flush'
//     if (groups[0] === 4) return 'Four_of_a_Kind'
//     if (groups[0] === 3 && groups[1] === 2) return 'Full_House'
//     if (flush) return 'Flush'
//     if (straight) return 'Straight'
//     if (groups[0] === 3) return 'Three_of_a_Kind'
//     if (groups[0] === 2 && groups[1] === 2) return 'Two_Pair'
//     if (groups[0] === 2) return 'Pair'
//     return 'High_Card'
// }

// ipcMain.handle('calculate', async (event, { cards, jokerNames, handLevel, blind }) => {
//     try {
//         const handCards = cards.map(c => ({
//             cardRank: normalizeRank(c.cardRank),
//             cardSuit: normalizeSuit(c.cardSuit),
//             cardEnhancement: c.cardEnhancement || 'None',
//             cardSeal: c.cardSeal || 'None'
//         }))

//         // Load each selected joker (with its triggers and effects) from the Jokers collection
//         const jokersCol = mongo.db('calculatorDatabase').collection('Jokers')
//         const jokers = []
//         for (const name of jokerNames) {
//             const joker = await jokersCol.findOne({ name: name })
//             if (joker) jokers.push(joker)
//             else console.warn('Joker not found in database (ignored):', name)
//         }

//         const handType = detectHandType(handCards)
//         const result = calculateAll(jokers, { handCards }, handType, handLevel, blind)
//         return { ...result, handType }
//     } catch (err) {
//         console.error('calculate error:', err)
//         throw err
//     }
// })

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
	// console.log(resultJSON)
	return resultJSON
}

ipcMain.handle('check-login', async (event, username, password) => {
    try {
		let serverResult = await callServer('http://localhost:3000/database/user/'+username+'/'+password, GENERIC_REQUEST_BODY_DB)
		currentLoggedInUser = await serverResult.user.username
		return serverResult.authenticated
    } catch (err) {
        console.error('check-login error:', err)
        return false
    }
})

ipcMain.handle('register-user', async (event, username, password) => {

    console.log('register:', username, password)

    try {
		const findUser = await callServer('http://localhost:3000/database/user/'+username, GENERIC_REQUEST_BODY_DB)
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

		const addUser = await callServer('http://localhost:3000/addUser', addUserRequestBody)
        return { ok: true }
    } catch (err) {
        console.error('register-user error:', err)
        return { ok: false, reason: 'Database error' }
    }
})

ipcMain.handle('get-jokers', async (event, type) => {
    try {
		const foundJokers = await callServer('http://localhost:3000/database/jokers', GENERIC_REQUEST_BODY_DB)
		return foundJokers.filter(joker => joker.type === type)
    } catch (err) {
        console.error('get-jokers error:', err)
        return []
    }
})

// // ---------- Calculate ----------

ipcMain.handle('calculate', async (event, { givenCards, givenJokerNames, givenHandLevel, givenBlind }) => {
    try {
		// console.log(currentLoggedInUser)

		const calculationsRequestBody = {
			method: 'POST',
			body: JSON.stringify({hand: givenCards, jokersNames: givenJokerNames, handLevel: givenHandLevel, blind: givenBlind, userToUpdate: 'Example1'}),
			headers: { 'Content-Type': 'application/json'}
		}

		// console.log(calculationsRequestBody.body)
		
        // const result = calculateAll(jokers, handCards, handLevel, blind)
		const result = await callServer('http://localhost:3000/calculations', calculationsRequestBody)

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