import { MongoClient } from 'mongodb'
const DB = new MongoClient('mongodb://localhost:6000').db('calculatorDatabase')

async function main(){
    DB.collection('Users').insertOne({
        username: 'Example1',
        password: 'pass1',
        email: 'example@email.com',
        pastRounds: []
    })
    DB.collection('Jokers').insertMany([
        {
            'name': 'Jolly Joker',
            'description': '+8 mult if played hand contains a Pair',
            'type': 'Dynamic',
            'triggers': [
                {
                    'triggerName': 'checkPair',
                    'triggerType': 'Action',
                    'triggerScript': 'if (handContains(hand, \'Pair\')) {*add8Mult*}'
                },
            ],
            'effects': [
                {
                    'effectName': 'add8Mult',
                    'effectScript': 'mult += 8',
                }
            ],
            'base_value': 5,
            'rarity': 'common'
        },
        {
            'name': 'Lusty Joker',
            'description': 'Played cards with Heart suit give +3 mult when scored',
            'type': 'Dynamic',
            'triggers': [
                {
                    'triggerName': 'checkHeart',
                    'triggerType': 'Listener',
                    'triggerScript': 'if (handContainsSuit(hand, \'Heart\')) {*add3Mult*}'
                },
            ],
            'effects': [
                {
                    'effectName': 'add3Mult',
                    'effectScript': 'mult += 3',
                }
            ],
            'base_value': 5,
            'rarity': 'common'
        },
        {
            'name': 'Joker',
            'description': '+4 mult',
            'type': 'Static',
            'triggers': [
                {
                    'triggerName': 'PassCheck',
                    'triggerType': 'Action',
                    'triggerScript': 'if (true) {*add4Mult*}'
                },
            ],
            'effects': [
                {
                    'effectName': 'add4Mult',
                    'effectScript': 'mult += 8',
                }
            ],
            'base_value': 4,
            'rarity': 'common'
        },
    ])
}

main()