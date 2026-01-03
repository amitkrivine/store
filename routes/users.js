const express = require("express");
const joi = require("joi");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const _ = require("lodash");
const router = express.Router();

//////////// register
const checkRegisterBody = joi.object({
    name: joi.string().required().min(2),
    email: joi.string().required().email().min(6),
    password: joi.string().required().min(8)
});

router.post("/", async (req, res) => {
    try {
        // 1. joi validation
        const { error } = checkRegisterBody.validate(req.body);
        if (error) return res.status(400).send("Invalid registration data");

        // 2. check for existing user
        let user = await User.findOne({ email: req.body.email });
        if (user) return res.status(400).send("User already exists");

        // 3. create new user object
        user = new User(req.body);

        // 4. encrypt password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);

        await user.save();

        // 5. create token
        const token = jwt.sign(
            { _id: user._id, name: user.name, email: user.email }, process.env.JWTKEY
        );

        // 6. return status + token to client
        res.status(201).send({ token });

    } catch (error) {
        console.log(error);
    }
})


//////////// login
const checkLoginBody = joi.object({
    email: joi.string().required().email().min(6),
    password: joi.string().required().min(8)
});

router.post("/login", async (req, res) => {
    try {
        // 1. joi validation
        const { error } = checkLoginBody.validate(req.body);
        if (error) return res.status(400).send(error.details[0].message);

        // 2. check for existing user
        let user = await User.findOne({ email: req.body.email });
        if (!user) return res.status(400).send("Invalid email or password");

        // 3. decrypt password and compare
        const validPassword = await bcrypt.compare(req.body.password, user.password);
        if (!validPassword) return res.status(400).send("Invalid email or password");

        // 4. create token
        const token = jwt.sign({ email: user.email, _id: user._id }, process.env.JWTKEY);

        // 5. return status + token to client
        res.status(200).send(token);

    } catch (error) {
        console.log(error);
    }
});

module.exports = router;