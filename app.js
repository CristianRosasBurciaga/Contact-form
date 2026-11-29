// Import the express module
import express from 'express';
import mysql2 from 'mysql2';
import dotenv from 'dotenv';
dotenv.config();
import session from 'express-session';
import {validateForm} from './validation.js'


const pool = mysql2.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
}).promise();

// Create an instance of an Express application
const app = express();

// Define the port number where our server will listen
const PORT = 3002;
//Enable static file serving
app.use(express.static('public'));
app.use(express.urlencoded({extended: true}))
app.set('view engine', 'ejs');
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60}
}));

function requireLogin(req, res, next) {
    if(req.session.loggedIn) {
        next();
    } else {
        res.redirect('/login');
    }
}

//TEST CODE
app.get('/db-test', async(req, res) => {
    try {
        const [orders] = await pool.query('SELECT * FROM contacts')
        res.send(orders);
    } catch(err) {
        console.error('Database err: ', err);
        res.status(500).send('Database error occured.')
    } 
});

// Define a default "route" ('/')
// req: contains information about the incoming request
// res: allows us to send back a response to the client
app.get('/', (req, res) => {
    res.render('home');
});

app.get('/portfolio', (req, res) => {
    res.render('portfolio');
})
app.get('/contact-form', (req, res) => {
    res.render('contact-form', {errors: null});
});

app.post('/confirm', async(req,res) => {
    const contact = req.body;
    contact.timestamp = new Date();
    // console.log(contact); 
    
    const valid = validateForm(contact);
    if(!valid.isValid) {
        console.log(valid);
        res.render('contact-form', {errors: valid.errors});
        return;
    }

    const sql = `INSERT INTO contacts (fname, lname, job, company, linkedin, email, howMeet, other, message, mail, emailFormat)
                VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    //add contact to contacts array
    // contacts.push(contact);
    // console.log(contacts);
    
    const params = [
        contact.fname,
        contact.lname,
        contact.job,
        contact.company,
        contact.linkedin,
        contact.email,
        contact.howMeet,
        contact.other,
        contact.message,
        contact.mail ? 1 : 0,
        contact.emailFormat || null
    ];

    //Execute the query
    const [result] = await pool.execute(sql, params);
    console.log(contact);
    res.render('confirm', {contact})
});

app.get('/login', (req, res) => {
    res.render('login', {error: null});
});

app.post('/login', (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    //Compare them to the username and password store in .env
    if(username === process.env.ADMIN_USER &&
        password === process.env.ADMIN_PASSWORD) {

            //Correct! Remember that this user is logged in
            req.session.loggedIn = true;

            //Send them to the admin page
            res.redirect('/admin');
        } else {
            //Wrong username or password - show the form again with
            //Note: we don't say WHICH one was wrong.

            res.render('login', { error: 'Invalid username or password' });
        }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

app.get('/admin', requireLogin, async(req, res) => {
    try {
        const [contacts] = await pool.query('SELECT * FROM contacts')
        res.render('admin', {contacts})
    } catch(err) {
        console.error('Database err: ', err);
        res.status(500).send('Database error occured.')
    } 
})

// Start the server and listen on the specified port 
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
}); 
