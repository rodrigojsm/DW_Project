const http = require('http')
const calc = require('./calculations.js')
const db = require('./databaseManagement.js')

http.createServer(async (message, response) => {
    if (message.method === 'POST'){
        message.on('data', rawBody => {
            let bodyStr = '' + rawBody
            let bodyJSON = JSON.parse(bodyStr)
            let returningResponse = {}
            let urlComponents = message.url.split('/')
            console.log(urlComponents)
            
            if (urlComponents[1] === '/calculations'){
                returningResponse = calc.calculateAll(bodyJSON.jokers, bodyJSON.hand, bodyJSON.handType, bodyJSON.handLevel, bodyJSON.blind)
                console.log(returningResponse)
            } else if (urlComponents[1] === 'database' && url.Components.lenght > 2){
                console.log('Database Action')
                if (urlComponents[2] === 'jokers'){
                    db.getJokers()
                }
            }
            response.end(JSON.stringify(returningResponse))
        })
    }
}).listen(3000)

