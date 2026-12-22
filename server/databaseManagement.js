// const mongodb = require() // Atempted required, but the system kept returning error when using it
import { MongoClient } from 'mongodb'
const DB = new MongoClient('mongodb://localhost:6000').db('calculatorDatabase')

export async function getAllJokers(){
    const jokers = await DB.collection('Jokers').find().toArray()
    // console.log(jokers)
    return jokers
}

export async function getSingleJoker(jokerName){
    const joker = await DB.collection('Jokers').findOne({'name': jokerName})
    // console.log(joker)
    return joker
}

export async function getUser(username){
    const user = await DB.collection('Users').findOne({'username': username})
    // console.log(user)
    return user
}

export async function addUser(userToAdd) {
    console.log(userToAdd)
    await DB.collection('Users').insertOne(userToAdd)
}

export async function addRecord(recordToAdd, userToUpdate) {
    await DB.collection('Users').updateOne(
        { username: userToUpdate },
        {
            $push: {
                pastRounds: {
                    $each: [{
                        jokers: recordToAdd.jokers,
                        handLevel: recordToAdd.handLevel,
                        handType: recordToAdd.handType,
                        hand: recordToAdd.hand,
                        blind: recordToAdd.blind,
                    }]
                }
            }
        }
    )
}