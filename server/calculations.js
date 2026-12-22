import { addRecord } from './databaseManagement.js'

const HAND_BOOK = {
    "High_Card": {
        "baseChips": 5,
        "baseMult": 1,
        "levelUpChips": 10,
        "levelUpMult": 1,
    },
    "Pair": {
        "baseChips": 10,
        "baseMult": 2,
        "levelUpChips": 15,
        "levelUpMult": 1,
    },
    "Two_Pair": {
        "baseChips": 20,
        "baseMult": 2,
        "levelUpChips": 20,
        "levelUpMult": 1,
    },
    "Three_of_a_Kind": {
        "baseChips": 30,
        "baseMult": 3,
        "levelUpChips": 20,
        "levelUpMult": 2,
    },
    "Straight": {
        "baseChips": 30,
        "baseMult": 4,
        "levelUpChips": 30,
        "levelUpMult": 3,
    },
    "Flush": {
        "baseChips": 35,
        "baseMult": 4,
        "levelUpChips": 15,
        "levelUpMult": 2,
    },
    "Full_House": {
        "baseChips": 40,
        "baseMult": 4,
        "levelUpChips": 25,
        "levelUpMult": 2,
    },
    "Four_of_a_Kind": {
        "baseChips": 60,
        "baseMult": 7,
        "levelUpChips": 30,
        "levelUpMult": 3,
    },
    "Straight_Flush": {
        "baseChips": 100,
        "baseMult": 8,
        "levelUpChips": 40,
        "levelUpMult": 4,
    },
    "Five_of_a_Kind": {
        "baseChips": 120,
        "baseMult": 12,
        "levelUpChips": 35,
        "levelUpMult": 3,
    },
    "Flush_House": {
        "baseChips": 140,
        "baseMult": 14,
        "levelUpChips": 40,
        "levelUpMult": 4,
    },
    "Flush_Five": {
        "baseChips": 160,
        "baseMult": 16,
        "levelUpChips": 50,
        "levelUpMult": 3,
    },
}
// const CARD_RANK = {
//     'A': 14,
//     'K': 13,
//     'Q': 12,
//     'J': 11,
//     '10': 10,
//     '9': 9,
//     '8': 8,
//     '7': 7,
//     '6': 6,
//     '5': 5,
//     '4': 4,
//     '3': 3,
//     '2': 2,
// }

export function calculateAll(jokers, hand, handLevel, blind, userToUpdate){
    let chips = 0
    let mult = 0
    let functionResult = {}
    let finalResult = {
        chips: 0,
        mult: 0,
        score: 0,
        handType: ''
    }

    let sanitizedHand = sanitizeHand(hand)
    let handType = detectHandType(sanitizedHand)

    functionResult = calculateHand(jokers, sanitizedHand, handType, handLevel, blind)
    chips = functionResult.chips
    mult = functionResult.mult

    functionResult = calculateJokers(jokers, sanitizedHand, handType, handLevel, blind, chips, mult, "Action")
    finalResult.chips = functionResult.chips
    finalResult.mult = functionResult.mult
    finalResult.score = finalResult.chips * finalResult.mult
    finalResult.handType = handType

    // db.AddUser()
    createRecord(jokers, sanitizedHand, handType, handLevel, blind, userToUpdate)
    return finalResult
}

function sanitizeHand(hand){
    for (let card in hand){
        card.cardRank = normalizeRank(card.cardRank)
        card.cardSuit = normalizeSuit(card.cardSuit)
    }
    return hand
}

function calculateHand(jokers, hand, handType, handLevel, blind){
    let chips = HAND_BOOK[handType].baseChips + HAND_BOOK[handType].levelUpChips * (handLevel-1)
    let mult = HAND_BOOK[handType].baseMult + HAND_BOOK[handType].levelUpMult * (handLevel-1)
    let result = {}
    // console.log(hand)
    for (let card of hand){
        if (card.cardRank === 'A') {
            chips += 11
        } else if ('KQJ'.includes(card.cardRank)) {
            chips += 10
        } else {
            chips += Number(card.cardRank)
        }
        result = calculateJokers(jokers, [card], handType, handLevel, blind, chips, mult, "Listener")
        chips = result.chips
        mult = result.mult
    }

    return {chips, mult}
}

function normalizeRank(r) {
    const s = String(r).trim().toLowerCase()
    const num = s.match(/^(\d+)s?$/)
    if (num) return num[1]
    if (s.startsWith('a')) return 'A'
    if (s.startsWith('k')) return 'K'
    if (s.startsWith('q')) return 'Q'
    if (s.startsWith('j')) return 'J'
    return 2
}

function normalizeSuit(x) {
    const s = String(x).trim().toLowerCase()
    if (s.startsWith('spade'))                          return 'Spade'
    if (s.startsWith('heart'))                          return 'Heart'
    if (s.startsWith('club') || s.startsWith('rod'))    return 'Rod'
    if (s.startsWith('diamond'))                        return 'Diamonds'
    else                                                return 'Spade'
}

const RANK_VALUE = { A: 14, K: 13, Q: 12, J: 11, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2 }

function detectHandType(cards) {
    const handInfo = handInformation(cards)

    if (handInfo.mostCommonGroupCount === 5     && handInfo.isFlush)                                                    return 'Flush_Five'
    if (handInfo.mostCommonGroupCount === 3     && handInfo.secondMostCommonGroupCount === 2     && handInfo.isFlush)   return 'Flush_House'
    if (handInfo.mostCommonGroupCount === 5)                                                                            return 'Five_of_a_Kind'
    if (handInfo.isStraight                     && handInfo.isFlush)                                                    return 'Straight_Flush'
    if (handInfo.mostCommonGroupCount === 4)                                                                            return 'Four_of_a_Kind'
    if (handInfo.mostCommonGroupCount === 3     && handInfo.secondMostCommonGroupCount === 2)                           return 'Full_House'
    if (handInfo.isFlush)                                                                                               return 'Flush'
    if (handInfo.isStraight)                                                                                            return 'Straight'
    if (handInfo.mostCommonGroupCount === 3)                                                                            return 'Three_of_a_Kind'
    if (handInfo.mostCommonGroupCount === 2     && handInfo.secondMostCommonGroupCount === 2)                           return 'Two_Pair'
    if (handInfo.mostCommonGroupCount === 2)                                                                            return 'Pair'
    else                                                                                                                return 'High_Card'
}

function handInformation(cards){
    const counts = {}
    cards.forEach(c => { counts[c.cardRank] = (counts[c.cardRank] || 0) + 1 })
    const groups = Object.values(counts).sort((a, b) => b - a)
    const n = cards.length
    const values = [...new Set(cards.map(c => RANK_VALUE[c.cardRank]))].sort((a, b) => a - b)
    
    return {
        mostCommonGroupCount: groups[0],
        secondMostCommonGroupCount: groups[1],
        isFlush: n === 5 && cards.every(c => c.cardSuit === cards[0].cardSuit),
        isStraight: n === 5 && values.length === 5 && (values[4] - values[0] === 4 || values.join() === '2,3,4,5,14')
    }
}

function calculateJokers(jokers, hand, handType, handLevel, blind, chips, mult, expectedAction){
    let result = {}

    for (let joker of jokers){
        result = executeJoker(joker, hand, handType, handLevel, blind, chips, mult, expectedAction)
        chips = result.chips
        mult = result.mult
    }

    return {chips, mult}
}

function executeJoker(joker, hand, handType, handLevel, blind, chips, mult, expectedAction){
    let modifiedTriggersJoker = joker
    const jokerEffects = joker.effects
    let toExecuteCode = ""
    for (let trigger of modifiedTriggersJoker.triggers){
        if (trigger.triggerType === expectedAction){
            for (let effect of jokerEffects) {
                if (trigger.triggerScript.includes('*'+effect.effectName+'*')){
                    toExecuteCode = trigger.triggerScript.replace('*'+effect.effectName+'*', effect.effectScript)
                    eval(toExecuteCode)
                }
            }

        }
    }
    return {chips, mult};
}

function handContains(cards, handType){
    const handInfo = handInformation(cards)

    if (handInfo.mostCommonGroupCount === 5     && handInfo.isFlush)                                                    return handType === 'Flush_Five'
    if (handInfo.mostCommonGroupCount === 3     && handInfo.secondMostCommonGroupCount === 2     && handInfo.isFlush)   return handType === 'Flush_House'
    if (handInfo.mostCommonGroupCount === 5)                                                                            return handType === 'Five_of_a_Kind'
    if (handInfo.isStraight                     && handInfo.isFlush)                                                    return handType === 'Straight_Flush'
    if (handInfo.mostCommonGroupCount === 4)                                                                            return handType === 'Four_of_a_Kind'
    if (handInfo.mostCommonGroupCount === 3     && handInfo.secondMostCommonGroupCount === 2)                           return handType === 'Full_House'
    if (handInfo.isFlush)                                                                                               return handType === 'Flush'
    if (handInfo.isStraight)                                                                                            return handType === 'Straight'
    if (handInfo.mostCommonGroupCount === 3)                                                                            return handType === 'Three_of_a_Kind'
    if (handInfo.mostCommonGroupCount === 2     && handInfo.secondMostCommonGroupCount === 2)                           return handType === 'Two_Pair'
    if (handInfo.mostCommonGroupCount === 2)                                                                            return handType === 'Pair'
    else                                                                                                                return handType === 'High_Card'
}

// Second iteration of counting finding if hand contains, too long and messy (v2)

// function handContains(hand, handType){
//     let rankCounter = {
//         'A': 0,
//         'K': 0,
//         'Q': 0,
//         'J': 0,
//         '10': 0,
//         '9': 0,
//         '8': 0,
//         '7': 0,
//         '6': 0,
//         '5': 0,
//         '4': 0,
//         '3': 0,
//         '2': 0,
//     }
//     let suitCounter = {
//         'Spade': 0,
//         'Rod': 0,
//         'Diamonds': 0,
//         'Heart': 0,
//     }
//     for (let card of hand.handCards){
//         rankCounter[card.cardRank] += 1
//         suitCounter[card.cardSuit] += 1
//     }
//     switch (handType) {
//         case "Pair":
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 2){
//                     return true
//                 }
//             }
//             return false
//         case "Two_Pair":
//             let previousPair = false
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 2){
//                     if (previousPair) {
//                         return true
//                     }
//                     else {
//                         previousPair = true
//                     }
//                 }
//             }
//             return false
//         case "Three_of_a_Kind":
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 3){
//                     return true
//                 }
//             }
//             return false
//         case "Straight":
//             let handCounter = 0
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] > 0){
//                     handCounter += 1
//                     if (handCounter >= 5){
//                         return true
//                     }
//                 } else {
//                     handCounter = 0
//                 }
//             }
//             return false
//         case "Flush":
//             for (let suit in suitCounter){
//                 if (suitCounter[suit] >= 5){
//                     return true
//                 }
//             }
//             return false
//         case "Full_House":
//             let pairFind = false
//             let tripleFind = false
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 3){
//                     if (pairFind) {
//                         return true
//                     }
//                     else {
//                         tripleFind = true
//                     }
//                 } else if (rankCounter[rankNum] >= 2){
//                     if (tripleFind) {
//                         return true
//                     }
//                     else {
//                         pairFind = true
//                     }
//                 }
//             }
//             return false
//         case "Four_of_a_Kind":
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 4){
//                     return true
//                 }
//             }
//             return false
//         case "Straight_Flush":
//             let straightCounter = 0
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] > 0){
//                     straightCounter += 1
//                     if (straightCounter >= 5){
//                         for (let suit in suitCounter){
//                             if (suitCounter[suit] >= 5){
//                                 return true
//                             }
//                         }
//                         return false
//                     }
//                 } else {
//                     straightCounter = 0
//                 }
//             }
//             return false
//         case "Five_of_a_Kind":
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 5){
//                     return true
//                 }
//             }
//             return false
//         case "Flush_House":
//             let housePairFind = false
//             let houseTripleFind = false
//             for (let rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 3){
//                     if (housePairFind) {
//                         for (let suit in suitCounter){
//                             if (suitCounter[suit] >= 5){
//                                 return true
//                             }
//                         }
//                         return false
//                     }
//                     else {
//                         houseTripleFind = true
//                     }
//                 } else if (rankCounter[rankNum] >= 2){
//                     if (houseTripleFind) {
//                         for (let suit in suitCounter){
//                             if (suitCounter[suit] >= 5){
//                                 return true
//                             }
//                         }
//                         return false
//                     }
//                     else {
//                         housePairFind = true
//                     }
//                 }
//             }
//             return false
//         case "Flush_Five":
//             for (rankNum in rankCounter) {
//                 if (rankCounter[rankNum] >= 5){
//                     for (suit in suitCounter){
//                         if (suitCounter[suit] >= 5){
//                             return true
//                         }
//                     }
//                     return false
//                 }
//             }
//             return false
        
//         default:
//             break;
//     }
// }

// Old way of finding hands, too much work (v1)

// function possibleCombinations(remainingCards, numNeededCards){
//     let possibleHands = []
//     if (numNeededCards === 1){
//         for (card of remainingCards){
//             possibleHands.push([card])
//         }
//     } else {
//         let currentRemainingCards = nonShallowCopyArray(remainingCards)
//         while (currentRemainingCards.length > numNeededCards){
//             let extractedCard = currentRemainingCards.pop()
//             let nextHands = drawACard(currentRemainingCards, numNeededCards-1)
//             for (nextHand of nextHands){
//                 nextHand.push(extractedCard)
//                 possibleHands.push(nextHand)
//             }
//         }
//         possibleHands.push(nonShallowCopyArray(currentRemainingCards))
//     }
//     return possibleHands
// }

// function nonShallowCopyArray(array){
//     let copyArray = []
//     for (item of array){
//         copyArray.push(item)
//     }
//     return copyArray
// }

function handContainsRank(hand, rank){
    for (let card of hand){
        if (card.cardRank == rank){
            return true
        }
    }
    return false
}

function handContainsSuit(hand, suit){
    for (card of hand){
        if (card.cardSuit == suit){
            return true
        }
    }
    return false
}

function createRecord(recordJokers, recordHand, recordHandType, recordHandLevel, recordBlind, userToUpdate){
    let record = {
        jokers: [],
        hand: recordHand.handCards,
        handType: recordHandType,
        handLevel: recordHandLevel,
        blind: recordBlind
    }
    for (const joker of recordJokers){
        record.jokers.push({
            name: joker.name,
            edition: joker.edition,
            inputs: joker.input,
        })
    }
    addRecord(record, userToUpdate)
}

// const exampleHand = [
//     {
//         "cardRank": "A",
//         "cardSuit": "Spade",
//         "cardEnhancement": "Bonus",
//         "cardSeal": "None",
//     },
//     {
//         "cardRank": "A",
//         "cardSuit": "Spade",
//         "cardEnhancement": "None",
//         "cardSeal": "Blue",
//     },
//     {
//         "cardRank": "Q",
//         "cardSuit": "Spade",
//         "cardEnhancement": "Steel",
//         "cardSeal": "Purple",
//     },
//     {
//         "cardRank": "J",
//         "cardSuit": "Spade",
//         "cardEnhancement": "Gold",
//         "cardSeal": "Gold",
//     },
//     {
//         "cardRank": "10",
//         "cardSuit": "Spade",
//         "cardEnhancement": "Mult",
//         "cardSeal": "Red",
//     },
// ]

// const exampleJoker = {
//     name: "example Joker",
//     triggers: [
//         {
//             triggerName: "PassCheck",
//             triggerType: "Action",
//             triggerScript: "if (true) {*add4Mult*}"
//         }, {
//             triggerName: "checkPair",
//             triggerType: "Action",
//             triggerScript: "if (handContains(hand, \"Pair\")) {*add8Mult*}"
//         }, {
//             triggerName: "playedAMult",
//             triggerType: "Listener",
//             triggerScript: "if (handContainsRank(hand, \"A\")) {*add4Mult*}"
//         }, {
//             triggerName: "playedAChips",
//             triggerType: "Action",
//             triggerScript: "if (handContainsRank(hand, \"A\")) {*add50Chips*}"
//         },
//     ],
//     effects: [
//         {
//             effectName: "add8Mult",
//             effectScript: "mult += 8",
//         },
//         {
//             effectName: "add4Mult",
//             effectScript: "mult += 4",
//         },
//         {
//             effectName: "add50Chips",
//             effectScript: "chips += 50",
//         }
//     ],
// }