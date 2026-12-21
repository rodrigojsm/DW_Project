const http = require('http')
const calc = require('./calculations.js')
const db = require('./databaseManagement.js')

http.createServer(async (message, response) => {
    let urlComponents = message.url.split('/')
    let returningResponse = {}

    console.log(urlComponents)
    console.log(urlComponents.length)
    
    if (message.method === 'POST'){
        message.on('data', async rawBody => {
            let bodyStr = '' + rawBody
            let bodyJSON = JSON.parse(bodyStr)
            
            if (urlComponents[1] === 'calculations'){
                returningResponse = calc.calculateAll(bodyJSON.jokers, bodyJSON.hand, bodyJSON.handType, bodyJSON.handLevel, bodyJSON.blind, bodyJSON.userToUpdate)
                console.log(returningResponse)
            } else if (urlComponents[1] === 'database' && urlComponents.length > 2){
                console.log('Database Action')
                if (urlComponents[2] === 'jokers'){
                    returningResponse = await db.getAllJokers()
                    console.log(returningResponse)
                    // console.log(db)
                } else if (urlComponents[2] === 'joker' && urlComponents.length > 3){
                    returningResponse = await db.getSingleJoker(urlComponents[3])
                    console.log(returningResponse)
                }
            }
            response.end(JSON.stringify(returningResponse))
        })
    } else if (message.method === 'GET'){
        if (urlComponents[1] === 'database' && urlComponents.length > 2){
            console.log('Database Action')
            if (urlComponents[2] === 'jokers'){
                returningResponse = await db.getAllJokers()
                console.log(returningResponse)
                // console.log(db)
            } else if (urlComponents[2] === 'joker' && urlComponents.length > 3){
                returningResponse = await db.getSingleJoker(urlComponents[3])
                console.log(returningResponse)
            } else if (urlComponents[2] === 'user' && urlComponents.length > 4){
                let foundUser = await db.getUser(urlComponents[3])
                let authenticate = foundUser.password === urlComponents[4]
                returningResponse = {
                    authenticated: authenticate,
                    user: authenticate ? foundUser : {}
                }
            }
        }
        response.end(JSON.stringify(returningResponse))
    }
}).listen(3000)

