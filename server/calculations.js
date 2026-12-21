import { addRecord } from './databaseManagement.js'

const HAND_BOOK = {
    "High_Card": {
        "baseChips": 5,
        "baseMult": 1,
        "levelUpChips": 10,
        "levelUpMult": 1,
        "requiredCards": 1,
        "requirements": "True"
    },
    "Pair": {
        "baseChips": 10,
        "baseMult": 2,
        "levelUpChips": 15,
        "levelUpMult": 1,
        "requiredCards": 2,
        "requirements": "card[0].rank === card[1].rank"
    },
    "Two_Pair": {
        "baseChips": 20,
        "baseMult": 2,
        "levelUpChips": 20,
        "levelUpMult": 1,
        "requiredCards": 4,
        "requirements": "unique(Pair && Pair)"
    },
    "Three_of_a_Kind": {
        "baseChips": 30,
        "baseMult": 3,
        "levelUpChips": 20,
        "levelUpMult": 2,
        "requiredCards": 3,
        "requirements": "card[0].rank === card[1].rank  && card[1].rank === card[2].rank"
    },
    "Straight": {
        "baseChips": 30,
        "baseMult": 4,
        "levelUpChips": 30,
        "levelUpMult": 3,
        "requiredCards": 5,
        "requirements": "card[0].rank === card[1].rank+1 && card[1].rank === card[2].rank+1 && card[2].rank === card[3].rank+1 && card[3].rank === card[4].rank+1"
    },
    "Flush": {
        "baseChips": 35,
        "baseMult": 4,
        "levelUpChips": 15,
        "levelUpMult": 2,
        "requiredCards": 5,
        "requirements": "card[0].suit === card[1].suit && card[1].suit === card[2].suit && card[2].suit === card[3].suit && card[3].suit === card[4].suit"
    },
    "Full_House": {
        "baseChips": 40,
        "baseMult": 4,
        "levelUpChips": 25,
        "levelUpMult": 2,
        "requiredCards": 5,
        "requirements": "unique(Pair && Three_of_a_Kind)"
    },
    "Four_of_a_Kind": {
        "baseChips": 60,
        "baseMult": 7,
        "levelUpChips": 30,
        "levelUpMult": 3,
        "requiredCards": 4,
        "requirements": "card[0].rank === card[1].rank && card[1].rank === card[2].rank && card[2].rank === card[3].rank"
    },
    "Straight_Flush": {
        "baseChips": 100,
        "baseMult": 8,
        "levelUpChips": 40,
        "levelUpMult": 4,
        "requiredCards": 5,
        "requirements": "card[0].rank === card[1].rank+1 && card[1].rank === card[2].rank+1 && card[2].rank === card[3].rank+1 && card[3].rank === card[4].rank+1 && card[0].suit === card[1].suit && card[1].suit === card[2].suit && card[2].suit === card[3].suit && card[3].suit === card[4].suit"
    },
    "Five_of_a_Kind": {
        "baseChips": 120,
        "baseMult": 12,
        "levelUpChips": 35,
        "levelUpMult": 3,
        "requiredCards": 5,
        "requirements": "card[0].rank === card[1].rank && card[1].rank === card[2].rank && card[2].rank === card[3].rank && card[3].rank === card[4].rank"
    },
    "Flush_House": {
        "baseChips": 140,
        "baseMult": 14,
        "levelUpChips": 40,
        "levelUpMult": 4,
        "requiredCards": 5,
        "requirements": "Full_House && Flush"
    },
    "Flush_Five": {
        "baseChips": 160,
        "baseMult": 16,
        "levelUpChips": 50,
        "levelUpMult": 3,
        "requiredCards": 5,
        "requirements": "Five_of_a_Kind && Flush"
    },
}
const CARD_RANK = {
    'A': 14,
    'K': 13,
    'Q': 12,
    'J': 11,
    '10': 10,
    '9': 9,
    '8': 8,
    '7': 7,
    '6': 6,
    '5': 5,
    '4': 4,
    '3': 3,
    '2': 2,
}

export function calculateAll(jokers, hand, handType, handLevel, blind, userToUpdate){
    let chips = 0
    let mult = 0
    let functionResult = {}
    let finalResult = {
        chips: 0,
        mult: 0,
        score: 0
    }

    functionResult = calculateHand(jokers, hand, handType, handLevel, blind)
    chips = functionResult.chips
    mult = functionResult.mult

    functionResult = calculateJokers(jokers, hand, handType, handLevel, blind, chips, mult, "Action")
    finalResult.chips = functionResult.chips
    finalResult.mult = functionResult.mult
    finalResult.score = finalResult.chips * finalResult.mult

    // db.AddUser()
    createRecord(jokers, hand, handType, handLevel, blind, userToUpdate)

    return finalResult
}

function calculateHand(jokers, hand, handType, handLevel, blind){
    let chips = HAND_BOOK[handType].baseChips + HAND_BOOK[handType].levelUpChips * (handLevel-1)
    let mult = HAND_BOOK[handType].baseMult + HAND_BOOK[handType].levelUpMult * (handLevel-1)
    let result = {}
    // console.log(hand)
    for (let card of hand.handCards){
        if (card.cardRank === 'A') {
            chips += 11
        } else if ('KQJ'.includes(card.cardRank)) {
            chips += 10
        } else {
            chips += Number(card.cardRank)
        }
        result = calculateJokers(jokers, {handCards:[card]}, handType, handLevel, blind, chips, mult, "Listener")
        chips = result.chips
        mult = result.mult
    }

    return {chips, mult}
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

function handContains(hand, handType){
    let rankCounter = {
        'A': 0,
        'K': 0,
        'Q': 0,
        'J': 0,
        '10': 0,
        '9': 0,
        '8': 0,
        '7': 0,
        '6': 0,
        '5': 0,
        '4': 0,
        '3': 0,
        '2': 0,
    }
    let suitCounter = {
        'Spade': 0,
        'Rod': 0,
        'Diamonds': 0,
        'Heart': 0,
    }
    for (let card of hand.handCards){
        rankCounter[card.cardRank] += 1
        suitCounter[card.cardSuit] += 1
    }
    switch (handType) {
        case "Pair":
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 2){
                    return true
                }
            }
            return false
        case "Two_Pair":
            let previousPair = false
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 2){
                    if (previousPair) {
                        return true
                    }
                    else {
                        previousPair = true
                    }
                }
            }
            return false
        case "Three_of_a_Kind":
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 3){
                    return true
                }
            }
            return false
        case "Straight":
            let handCounter = 0
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] > 0){
                    handCounter += 1
                    if (handCounter >= 5){
                        return true
                    }
                } else {
                    handCounter = 0
                }
            }
            return false
        case "Flush":
            for (let suit in suitCounter){
                if (suitCounter[suit] >= 5){
                    return true
                }
            }
            return false
        case "Full_House":
            let pairFind = false
            let tripleFind = false
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 3){
                    if (pairFind) {
                        return true
                    }
                    else {
                        tripleFind = true
                    }
                } else if (rankCounter[rankNum] >= 2){
                    if (tripleFind) {
                        return true
                    }
                    else {
                        pairFind = true
                    }
                }
            }
            return false
        case "Four_of_a_Kind":
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 4){
                    return true
                }
            }
            return false
        case "Straight_Flush":
            let straightCounter = 0
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] > 0){
                    straightCounter += 1
                    if (straightCounter >= 5){
                        for (let suit in suitCounter){
                            if (suitCounter[suit] >= 5){
                                return true
                            }
                        }
                        return false
                    }
                } else {
                    straightCounter = 0
                }
            }
            return false
        case "Five_of_a_Kind":
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 5){
                    return true
                }
            }
            return false
        case "Flush_House":
            let housePairFind = false
            let houseTripleFind = false
            for (let rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 3){
                    if (housePairFind) {
                        for (let suit in suitCounter){
                            if (suitCounter[suit] >= 5){
                                return true
                            }
                        }
                        return false
                    }
                    else {
                        houseTripleFind = true
                    }
                } else if (rankCounter[rankNum] >= 2){
                    if (houseTripleFind) {
                        for (let suit in suitCounter){
                            if (suitCounter[suit] >= 5){
                                return true
                            }
                        }
                        return false
                    }
                    else {
                        housePairFind = true
                    }
                }
            }
            return false
        case "Flush_Five":
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 5){
                    for (suit in suitCounter){
                        if (suitCounter[suit] >= 5){
                            return true
                        }
                    }
                    return false
                }
            }
            return false
        
        default:
            break;
    }
}

// Old way of finding hands, too much work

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
    for (let card of hand.handCards){
        if (card.cardRank == rank){
            return true
        }
    }
    return false
}

function handContainsSuit(hand, suit){
    for (card of hand.handCards){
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

const exampleHand = {
    handCards: [
        {
            "cardRank": "A",
            "cardSuit": "Spade",
            "cardEnhancement": "Bonus",
            "cardSeal": "None",
        },
        {
            "cardRank": "A",
            "cardSuit": "Spade",
            "cardEnhancement": "None",
            "cardSeal": "Blue",
        },
        {
            "cardRank": "Q",
            "cardSuit": "Spade",
            "cardEnhancement": "Steel",
            "cardSeal": "Purple",
        },
        {
            "cardRank": "J",
            "cardSuit": "Spade",
            "cardEnhancement": "Gold",
            "cardSeal": "Gold",
        },
        {
            "cardRank": "10",
            "cardSuit": "Spade",
            "cardEnhancement": "Mult",
            "cardSeal": "Red",
        },
    ],
}

const exampleJoker = {
    name: "example Joker",
    triggers: [
        {
            triggerName: "PassCheck",
            triggerType: "Action",
            triggerScript: "if (true) {*add4Mult*}"
        }, {
            triggerName: "checkPair",
            triggerType: "Action",
            triggerScript: "if (handContains(hand, \"Pair\")) {*add8Mult*}"
        }, {
            triggerName: "playedAMult",
            triggerType: "Listener",
            triggerScript: "if (handContainsRank(hand, \"A\")) {*add4Mult*}"
        }, {
            triggerName: "playedAChips",
            triggerType: "Action",
            triggerScript: "if (handContainsRank(hand, \"A\")) {*add50Chips*}"
        },
    ],
    effects: [
        {
            effectName: "add8Mult",
            effectScript: "mult += 8",
        },
        {
            effectName: "add4Mult",
            effectScript: "mult += 4",
        },
        {
            effectName: "add50Chips",
            effectScript: "chips += 50",
        }
    ],
}
// console.log(executeJoker(exampleJoker,exampleHand,3,4,5,0,0, "Action"))
// console.log(executeJoker(exampleJoker,exampleHand,3,4,5,0,0, "Listener"))
// console.log(drawACard(exampleHand.handCards, 4))
// console.log(handContains(exampleHand, 'Straight_Flush'))
// console.log(calculateAll([exampleJoker], exampleHand, "Pair", 3, "Normal"))