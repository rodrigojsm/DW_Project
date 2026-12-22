const http = require('http')
// const Buffer = requires('buffer')

const exampleHand = [
    {
        'cardRank': 'A',
        'cardSuit': 'Spade',
        'cardEnhancement': 'Bonus',
        'cardSeal': 'None',
    },
    {
        'cardRank': 'K',
        'cardSuit': 'Heart',
        'cardEnhancement': 'None',
        'cardSeal': 'Blue',
    },
    {
        'cardRank': 'Q',
        'cardSuit': 'Spade',
        'cardEnhancement': 'Steel',
        'cardSeal': 'Purple',
    },
    {
        'cardRank': 'J',
        'cardSuit': 'Spade',
        'cardEnhancement': 'Gold',
        'cardSeal': 'Gold',
    },
    {
        'cardRank': '10',
        'cardSuit': 'Spade',
        'cardEnhancement': 'Mult',
        'cardSeal': 'Red',
    },
]

const exampleJoker = {
    name: 'example Joker',
    triggers: [
        {
            triggerName: 'PassCheck',
            triggerType: 'Action',
            triggerScript: 'if (true) {*add4Mult*}'
        }, {
            triggerName: 'checkPair',
            triggerType: 'Action',
            triggerScript: 'if (handContains(hand, \"Pair\")) {*add8Mult*}'
        }, {
            triggerName: 'playedAMult',
            triggerType: 'Listener',
            triggerScript: 'if (handContainsRank(hand, \"A\")) {*add4Mult*}'
        }, {
            triggerName: 'playedAChips',
            triggerType: 'Action',
            triggerScript: 'if (handContainsRank(hand, \"A\")) {*add50Chips*}'
        },
    ],
    effects: [
        {
            effectName: 'add8Mult',
            effectScript: 'mult += 8',
        },
        {
            effectName: 'add4Mult',
            effectScript: 'mult += 4',
        },
        {
            effectName: 'add50Chips',
            effectScript: 'chips += 50',
        }
    ],
    edition: 'Normal',
    inputs: []
}

async function main(){
    // Test Calculations
    const requestBodyCalc = {
        method: 'POST',
        body: JSON.stringify({hand: exampleHand, jokersNames: ['Joker', 'Jolly Joker', 'Lusty Joker'], handLevel: 4, blind: 'Normal', userToUpdate: 'Example1'}),
        headers: { 'Content-Type': 'application/json'}
    }
    testAPI('http://localhost:3000/calculations', requestBodyCalc)

    // Test Database Extraction
    const requestBodyDtbs = {
        method: 'GET',
        headers: { 'Content-Type': 'application/json'}
    }
    const requestBodyUser = {
        method: 'POST',
        body: JSON.stringify({username: 'test1', password: 'adition1', email: 'testing1@test.com'}),
        headers: { 'Content-Type': 'application/json'}
    }
    // testAPI('http://localhost:3000/database/jokers', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/database/joker/Joker', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/database/user/Example1/Pass1', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/database/user/Example1/Pass2', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/database/user/Example1', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/database/user/Example1000', requestBodyDtbs)
    
    // testAPI('http://localhost:3000/addUser', requestBodyUser)

    // testAPI('http://localhost:3000/database/user/test1/adition1', requestBodyDtbs)
}

async function testAPI(APIToTest, requestBody){
    let result = await fetch(APIToTest, requestBody)
    let resultExtracted = await result.body.values().next()
    let resultStr = String.fromCharCode(...resultExtracted.value)
    let resultJSON = JSON.parse(resultStr)
    console.log(APIToTest +' result:')
    console.log(resultJSON)
}

main()