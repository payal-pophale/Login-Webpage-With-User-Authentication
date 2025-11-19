const express = require('express');
const path = require('path');
const bcrypt = require("bcrypt");
const collection = require("./config");

const app = express();

// convert data into json format
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// use EJS as the view engine
app.set('view engine', 'ejs');

// static files
app.use(express.static("public"));

// Routes
app.get("/", (req, res) => {
    res.render("login");
});

app.get("/SignUp", (req, res) => {
    res.render("signup");
});


// =============================================
// SIGNUP ROUTE WITH HASHING + USER CHECK
// =============================================
app.post("/signup", async (req, res) => {
    const { username, password } = req.body;

    try {
        const existingUser = await collection.findOne({ name: username });

        if (existingUser) {
            return res.send("User already exists!");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const data = {
            name: username,
            password: hashedPassword
        };

        await collection.insertMany(data);

        res.send("User registered successfully");

    } catch (error) {
        console.error(error);
        res.send("Error while registering user");
    }
});


// ===================================================
// LOGIN ROUTE – MATCHES THE CODE STYLE OF SCREENSHOT
// ===================================================
app.post("/login", async (req, res) => {
    try {
        // find user from DB
        const check = await collection.findOne({ name: req.body.username });

        if (!check) {
            return res.send("User name cannot be found");
        }

        // compare password with hashed password in DB
        const isPasswordMatch = await bcrypt.compare(req.body.password, check.password);

        if (isPasswordMatch) {
            return res.render("home");  // same as screenshot
        } else {
            return res.send("Wrong password");
        }

    } catch (error) {
        console.error(error);
        res.send("Wrong details");
    }
});


// START SERVER
const port = 5000;
app.listen(port, () => {
    console.log(`Server running on Port: ${port}`);
});
