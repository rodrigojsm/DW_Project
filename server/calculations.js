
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

function calculateAll(jokers, hand, handType, handLevel, blind){
    let chips = 0
    let mult = 0
    let result = {}

    result = calculateHand(jokers, hand, handType, handLevel, blind)
    chips = result.chips
    mult = result.mult

    result = calculateJokers(jokers, hand, handType, handLevel, blind, chips, mult, "Action")
    chips = result.chips
    mult = result.mult
    console.log("chips: ", chips)
    console.log("mult: ", mult)

    return chips * mult
}

function calculateHand(jokers, hand, handType, handLevel, blind){
    let chips = HAND_BOOK[handType].baseChips + HAND_BOOK[handType].levelUpChips * handLevel
    let mult = HAND_BOOK[handType].baseMult + HAND_BOOK[handType].levelUpMult * handLevel
    let result = {}
    // console.log("chips: ", chips)
    // console.log("mult: ", mult)
    
    for (card of hand.handCards){
        // console.log(card)
        // console.log("card rank: ", card.cardRank)
        if (card.cardRank === 'A') {
            chips += 11
        } else if ('KQJ'.includes(card.cardRank)) {
            chips += 10
        } else {
            chips += Number(card.cardRank)
        }
        // console.log("chips1: ", chips)
        // console.log("mult1: ", mult)
        result = calculateJokers(jokers, {handCards:[card]}, handType, handLevel, blind, chips, mult, "Listener")
        chips = result.chips
        mult = result.mult
        // console.log("chips2: ", chips)
        // console.log("mult2: ", mult)
    }

    return {chips, mult}
}

function calculateJokers(jokers, hand, handType, handLevel, blind, chips, mult, expectedAction){
    let result = {}

    // console.log(jokers)
    for (joker of jokers){
        // console.log(joker)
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
    for (trigger of modifiedTriggersJoker.triggers){
        if (trigger.triggerType === expectedAction){
            // console.log(trigger.triggerScript)
            for (effect of jokerEffects) {
                if (trigger.triggerScript.includes('*'+effect.effectName+'*')){
                    toExecuteCode = trigger.triggerScript.replace('*'+effect.effectName+'*', effect.effectScript)
                    // console.log(toExecuteCode)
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
    for (card of hand.handCards){
        rankCounter[card.cardRank] += 1
        suitCounter[card.cardSuit] += 1
    }
    switch (handType) {
        case "Pair":
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 2){
                    return true
                }
            }
            return false
        case "Two_Pair":
            let previousPair = false
            for (rankNum in rankCounter) {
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
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 3){
                    return true
                }
            }
            return false
        case "Straight":
            let handCounter = 0
            for (rankNum in rankCounter) {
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
            for (suit in suitCounter){
                if (suitCounter[suit] >= 5){
                    return true
                }
            }
            return false
        case "Full_House":
            let pairFind = false
            let tripleFind = false
            for (rankNum in rankCounter) {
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
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 4){
                    return true
                }
            }
            return false
        case "Straight_Flush":
            let straightCounter = 0
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] > 0){
                    straightCounter += 1
                    if (straightCounter >= 5){
                        for (suit in suitCounter){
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
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 5){
                    return true
                }
            }
            return false
        case "Flush_House":
            let housePairFind = false
            let houseTripleFind = false
            for (rankNum in rankCounter) {
                if (rankCounter[rankNum] >= 3){
                    if (housePairFind) {
                        for (suit in suitCounter){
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
                        for (suit in suitCounter){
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
    for (card of hand.handCards){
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

exampleHand = {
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

exampleJoker = {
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
console.log(calculateAll([exampleJoker], exampleHand, "Pair", 3, "Normal"))