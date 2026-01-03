const express = require('express');
const mongoose = require('mongoose');
const products = require("./routes/products");
const users = require("./routes/users");
require('dotenv').config();

const app = express();

const port = process.env.PORT || 8000;
mongoose.connect(process.env.DB).then(() => console.log("MongoDB connected")).catch((err) => console.log(err))

app.use(express.json());
app.use("/api/products", products);
app.use("/api/users", users);

app.listen(port, () => console.log("Server started on port", port));