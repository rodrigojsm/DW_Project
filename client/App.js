const { ipcRenderer } = require('electron')

// ---------- Helpers ----------
function show(screenId) {
	document.querySelectorAll('.screen').forEach(s => { s.hidden = true })
	document.getElementById(screenId).hidden = false
}

function on(selector, handler) {
	document.querySelectorAll(selector).forEach(el => el.addEventListener('click', handler))
}

// ---------- State ----------
let currentLoggedInUser = ''
let selectedJokers = []
let allCards = []
let selectedCards = [null, null, null, null, null]
let currentSlot = 0
let choice = { suit: null, rank: null, modifier: null }

const SUITS = { spades_button: 'Spades', hearts_button: 'Hearts', clubs_button: 'Clubs', diamond_button: 'Diamonds' }
const RANKS = {
	aces_button: 'Aces', kings_button: 'Kings', queens_button: 'Queens', jacks_button: 'Jacks', '10s_button': '10s',
	'9s_button': '9s', '8s_button': '8s', '7s_button': '7s', '6s_button': '6s',
	'5s_button': '5s', '4s_button': '4s', '3s_button': '3s', '2s_button': '2s'
}
const MODIFIERS = {
	none_button: 'None', bonus_button: 'Bonus', mult_button: 'Mult', wild_button: 'Wild',
	glass_button: 'Glass', steel_button: 'Steel', stone_button: 'Stone', gold_button: 'Gold', lucky_button: 'Lucky'
}

// ---------- Startup ----------
async function startup() {
	// Login screen
	on('#screen-login .login', async () => {
		if (await checkLogin()) {
			show('screen-calculator')
			currentLoggedInUser = document.getElementById('name').value.trim() 
		} else {
			alert('Wrong username or password')
		}
	})

	on('#screen-login .authenticate', async () => {
		const username = document.getElementById('name').value.trim()
		const password = document.getElementById('pass').value

		if (!username || !password) {
			alert('Fill in username and password')
			return
		}

		const result = await ipcRenderer.invoke('register-user', username, password, '')
		if (result.ok) {
			alert('Account created. You can now log in.')
		} else {
			alert(result.reason)
		}
	})

	// Calculator screen
	on('#screen-calculator .Add_Joker', () => show('screen-joker'))
	on('#screen-calculator .Exit',      () => {
		currentLoggedInUser = ''
		show('screen-login')
	})
	on('#screen-calculator .Remove_Joker', () => {
		selectedJokers.pop()
		renderSelectedJokers()
	})
	
	on('#screen-calculator .Calculate', calculate)

	document.querySelectorAll('#screen-calculator .Choose_Card').forEach((btn, i) => {
		btn.addEventListener('click', () => {
			currentSlot = i
			resetCardPicker()
			show('screen-card')
		})
	})

	// Joker screen
	on('#screen-joker .static_button',  () => showJokers('Static'))
	on('#screen-joker .dynamic_button', () => showJokers('Dynamic'))
	on('#screen-joker .chance_button',  () => showJokers('Chance'))

	// Card screen: highlight logic first, so a data error can't stop it
	setupPicker(SUITS, 'suit')
	setupPicker(RANKS, 'rank')
	setupPicker(MODIFIERS, 'modifier')

	try {
		allCards = await ipcRenderer.invoke('get-cards')
	} catch (err) {
		console.error('get-cards failed:', err)
	}

	renderSelectedJokers()
	renderSelectedCards()
	show('screen-login')
}

document.addEventListener('DOMContentLoaded', startup)

// ---------- Login ----------
async function checkLogin() {
	const username = document.getElementById('name').value.trim()
	const password = document.getElementById('pass').value

	if (!username || !password) return false

	return await ipcRenderer.invoke('check-login', username, password)
}

// ---------- Jokers ----------
async function showJokers(type) {
	const list = document.querySelector('#screen-joker .joker_list')
	list.innerHTML = ''

	const jokers = await ipcRenderer.invoke('get-jokers', type)

	if (jokers.length === 0) {
		list.textContent = 'No jokers of this type yet'
		return
	}

	for (const joker of jokers) {
		const button = document.createElement('button')
		button.title = joker.name + ': ' + joker.description

		const img = document.createElement('img')
		img.src = '../Joker_Imgs/80px-' + joker.name.replace(/ /g, '_') + '.webp'
		img.alt = joker.name
		button.appendChild(img)

		button.addEventListener('click', () => {
			if (selectedJokers.length >= 5) {
				alert('Maximum of 5 jokers')
				return
			}
			selectedJokers.push(joker.name)
			renderSelectedJokers()
			show('screen-calculator')
		})

		list.appendChild(button)
	}
}

function renderSelectedJokers() {
	const slots = document.querySelector('#screen-calculator .joker_slots')
	slots.innerHTML = ''

	for (const name of selectedJokers) {
		const img = document.createElement('img')
		img.src = '../Joker_Imgs/80px-' + name.replace(/ /g, '_') + '.webp'
		img.alt = name
		img.title = name
		slots.appendChild(img)
	}

	document.querySelector('#screen-calculator .Remove_Joker').style.visibility =
		selectedJokers.length > 0 ? 'visible' : 'hidden'
}

// ---------- Cards ----------
function setupPicker(map, key) {
	for (const [cls, value] of Object.entries(map)) {
		const btn = document.querySelector('#screen-card button.' + CSS.escape(cls))
		if (!btn) {
			console.error('Button not found:', cls)
			continue
		}
		btn.addEventListener('click', () => {
			choice[key] = value
			// clear the highlight from the other buttons of the same area, keep it on this one
			btn.closest('.suit_buttons, .rank_buttons, .modifier_buttons')
				.querySelectorAll('button').forEach(b => b.classList.remove('selected'))
			btn.classList.add('selected')
			updateCardResult()
		})
	}
}

function resetCardPicker() {
	choice = { suit: null, rank: null, modifier: null }
	document.querySelectorAll('#screen-card button.selected').forEach(b => b.classList.remove('selected'))
	updateCardResult()
}

function updateCardResult() {
	const list = document.querySelector('#screen-card .card_list')
	list.innerHTML = ''

	// nothing selected yet: show nothing
	if (!choice.suit && !choice.rank && !choice.modifier) return

	// seal is ignored; unselected groups match anything
	const matches = allCards.filter(c =>
		(!choice.suit     || c.cardSuit === choice.suit) &&
		(!choice.rank     || c.cardRank === choice.rank) &&
		(!choice.modifier || c.cardEnhancement === choice.modifier)
	)

	if (matches.length === 0) {
		list.textContent = 'No such card'
		return
	}

	for (const card of matches) {
		const button = document.createElement('button')
		button.title = card.cardRank + ' of ' + card.cardSuit

		const img = document.createElement('img')
		img.src = '../Playing_Cards/' + card.cardImage + '.webp'
		img.alt = card.cardRank + ' of ' + card.cardSuit
		button.appendChild(img)

		button.addEventListener('click', () => {
			selectedCards[currentSlot] = card
			renderSelectedCards()
			show('screen-calculator')
		})

		list.appendChild(button)
	}
}

function renderSelectedCards() {
	document.querySelectorAll('#screen-calculator .Choose_Card').forEach((btn, i) => {
		const card = selectedCards[i]
		if (card) {
			btn.innerHTML = '<img src="../Playing_Cards/' + card.cardImage + '.webp" alt="' + card.cardRank + '">'
		} else {
			btn.textContent = 'Choose a Card'
		}
	})
}

// ---------- Calculate ----------
async function calculate() {
	const scoreBox = document.querySelector('#screen-calculator input.no-pointer')
	const cards = selectedCards.filter(Boolean)

	if (cards.length === 0) {
		scoreBox.value = 'No cards'
		return
	}

	try {
		const result = await ipcRenderer.invoke('calculate', {
			givenCards: cards,                    // the card objects chosen from the database
			givenJokerNames: selectedJokers,
			givenHandLevel: 1,
			givenBlind: 'Normal',
			givenUserToUpdate: currentLoggedInUser
		})
		scoreBox.value = result.score
	} catch (err) {
		console.error('calculate failed:', err)
		scoreBox.value = 'Error'
	}
}