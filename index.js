require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const jwt = require('jsonwebtoken');
const cors = require("cors");
const User = require("./models/user");
const app = express();

app.use(cors());
app.use(express.json());

const mongoURI = process.env.MONGODB_URI;

mongoose.connect(mongoURI)
    .then(() => console.log("MongoDB connected"))
    .catch((error) => console.error("Database connection error:", error));

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
});

app.get("/", (req, res) => {
    res.send({ "message": "Hii I am node js server" });
});

app.get("/about", (req, res) => {
    res.send(
        {
            "message": "This is praveen's first database app",
            "author": "Praveen",
            "id": 1,
            "education": "B.E"
        });
});

app.post('/register', async (req, res) => {
    try {
    // 1. Grab the data from the incoming request (what Flutter will send)
    const { name, email, password } = req.body;

    // 2. Use the Model to create a new user document
    const newUser = new User({
      name: name,
      email: email,
      password: password
    });

    // 3. Save it to the database! (We 'await' because this takes a fraction of a second)
    await newUser.save();

    // 4. Send a success message back
    res.status(201).send({ message: "User created successfully!", user: newUser });
    
  } catch (error) {
    // If something goes wrong (like a missing name), catch the error
    res.status(400).send({ error: "Failed to create user", details: error.message });
  }
});

app.get('/users', async (req, res) => {
  try {
    // 1. Use the Model to find all documents in the users collection
    const users = await User.find({});

    // 2. Send the list back with a 200 OK status
    res.status(200).send(users);
  } catch (error) {
    // Send a 500 Internal Server Error if something breaks
    res.status(500).send({ error: "Failed to fetch users", details: error.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Check if a user with this email exists
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(404).send({ error: "User not found!" });
    }

    // 2. Check if the password matches
    if (user.password !== password) {
      return res.status(401).send({ error: "Incorrect password!" });
    }

    // 3. Generate the Token (The Hotel Keycard)
    // We hide the user's database ID inside the token so we know who they are later
    const token = jwt.sign({ userId: user._id }, "my_super_secret_key", { expiresIn: '7d' });

    // 4. Send the token back to the phone
    res.status(200).send({ message: "Login successful!", token: token });

  } catch (error) {
    res.status(500).send({ error: "Login failed", details: error.message });
  }
});