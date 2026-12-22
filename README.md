# DW_Project: Balatro Calculator

## Prensented by:

### Alexandre Fonseca, nº2022223121
### Rodrigo Matias, nº2022228254

## The Basis:

For the final project of DW, we decided to create a calculator for the videogame Balatro, where one of the main objective is creation of hands from poker with conjunction with some unique cards named 'Jokers' from the playes side, thus gathering enough score in only a select amount of hands to pass to the next round, since the game is a rouge-like, this loop repeats throughout the game, giving the players even more options, where calculations are far too large and complex for the human mind to realistically compute without wasting a large amount of time, so a calculator to aid in this process could come as a great help to the players

## The Architecture:

As instructed in the parameters of the of the course, the App that we built is run on a VM in a server seperated to the user, and accessing said user through an electron app acting as the frontend, essencially separating the user from the more heavy information in the backend, serving them when necessary

## The Electron App:

For the frontend, the main system was electron, using a main app nameded main.js to create the ap, and a App.js to serve as a renderer, and managing the rendereing section, the page that is shown is taken from App.html, with the aid of App.css to aid in the rendering.
The app allows the user ti either Authenticate and create the new acount, or to Login into said app, once logged in, the User is brought into a new screen (Though internally it is still the same page, it only hid the login page and showed the main section) where the user can either Add Cards, Add Jokers, Calculate the Result or Leave, once there, both Add buttons open a diferent section of the menu, to add the new item to the calculation section, although they differ where there is a specific button to remove jokers, while the card can only be replaced, once all Cards and Jokers are set, the user can press the Calculate button, sending a request to the backend to calculate the result, upon which the server will return it to the User. Once the user is satisfied, they can leave the frontend, and then return to the login page.

## The Node.js Server:

For the backend, the server is running on a Virtual Machine (VM) stored on the DEI servers open on port 3000, with a MongoDB in the same machine side by side, awaiting for commands from the User, processing them, whether through calculating the hand, whether quering the database, all requests pass through the server.
For clearer distinction, a few .js files where created to store functionalities to the server, such as 'calculations.js', storing the functin necessary for the calculations, and 'databaseManagement.js' whose domain is the access of the database, this was done for more clear separation of issues.
For the calculations, the main function sepeates the tasks into smaller pieces, first it checks the Hand, and then the Jokers, also adding the capability of activating the jokers based on need, and a few functions that while not used in the main script, they can be called by the Jokers using 'eval'.
As for the database access, the management script standardizes database access, whose commands include querying it for Jokers, authenticating and querying the existance of users while maintaining their anonyminity unless given a password, and adding calculations done to the user.

## The MongoDB Database:

One of the final components, is the database, stored in the backend server, and running on MongoDB, this is maintained using mongod on port 6000, and it is a single database named 'calculatorDatabase', that contains two collections, one for the Users with the same name, aand the other a collection named 'Jokers', that as the name implies, stores all the information regarding the jokers.

### Jokers:

For the first collection, it contains the usual name, that serves as an identifier, a description to give some more context to the Joker, the type to subdivide the Jokers into, the Triggers, the Effects, the base value of the Joker, since in game each joker costs some money, and it's rarity.

For the Triggers, they are an array of objects that serve as a reading on when the joker is activated, each having the fields of TiggerName, to identify it amoung other Triggers, TriggerType, that checks if the trigger is supossed to be Listening to an event, of acting when it would normally be called, and TriggerScript, which is what happens when a trigger is called, including which effect to trigger.

Regarding the Effects, they are also an array of objects that are used to implement the effect of the Joker, these contain the EffectName, which gives an identifier to the Effect, and an EffectScript, which would execute the effect using eval().

### Users:

The Users collection stores the information regarding each individual user, these include the username,from which the user is identified, the password, to allow passage to the user, the email, which is a form of comunication to the real User, and an array of objects that contain the list of past sessions the user had.

## How to run:

Assume all these instructions are meant to be run on the root of the project

### Server:

Run: 'node ./server/mainServer.js'

### MongoDB:

Run: 'mongod --port 6000 --dbpath ./Data/db'

To populate database use: mongosh --port 6000 < ./Data/data.mongosh

### Electron App:

Run: 'pnpm electron .\client\main.js'

## API 

### Live Node Server
http://10.17.0.225:3000/

### APIs
http://10.17.0.225:3000/database/jokers - returns all the jokers in the database;
http://10.17.0.225:3000/database/joker/(name) - returns a single joker with the correspondent name;
http://10.17.0.225:3000/calculations - sends a hand, joker names, hand level, blind and user, and returns the calculated result, including the score;
http://localhost:3000/addUser - creates a new user;
http://10.17.0.225:3000/database/user/Example1 - checks whether the user Example1 exist.

## Who was responsible?
### Alexandre Fonseca:

Development of the server;
Mongobd database;
Logic behind the calculations.

### Rodrigo Matias:

HTML;
css;
Connect database functions.

## GenAI Used:

Generative Ai was used for these topics:
* Error detections and corrections,
* Showcasing some more advanced functions and commands of the given topics
* Research for methods of connection

AI usage was keep to a minimum, and all code was reviewed and tested by a human being
