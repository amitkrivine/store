const express = require("express");
const joi = require("joi");
const Product = require("../models/Product");
const router = express.Router();

const checkProduct = joi.object({
    productId: joi.number().required(),
    name: joi.string().required().min(2),
    price: joi.number().required(),
    category: joi.string().required().min(2),
    description: joi.string().required().min(4),
  });


// get all products
router.get("/", async (req, res) => {
    try {
      let products = await Product.find();
      res.status(200).send(products);
    } catch (error) {
      console.log(error)
    }
});

// get product by id
router.get("/:productid", async (req, res) => {
    try {
        let product = await Product.findOne({productId: req.params.productid});
        if (!product) return res.status(404).send("Product not found");
        res.status(200).send(product);
    } catch (error) {
        console.log(error);
    }
});

// add new product
router.post("/", async (req, res) => {
    try {
        // joi validation
        const {error} = checkProduct.validate(req.body);
        if (error) return res.status(400).send("Wrong body format");

        // check for existing prouctId
        let product = await Product.findOne({productId: req.body.productId});
        if (product) return res.status(400).send("Product ID already exists");

        // create new product
        product = new Product(req.body);
        await product.save();
        
        // return new product to client
        res.status(201).send(product);

    } catch (error) {
        console.log(error)
    }
})

// update product by id
router.put("/:productid", async (req, res) => {
    try {
        // joi validation
        const {error} = checkProduct.validate(req.body);
        if (error) return res.status(400).send("Wrong body format");

        // find and update product
        let product = await Product.findOneAndUpdate(
            {productId: req.params.productid},
            req.body,
            {new: true}
        );
        if (!product) return res.status(404).send("Product not found");
        
        // return updated product to client
        res.status(200).send(product);

    } catch (error) {
        console.log(error);
    }
});

// delete product by id
router.delete("/:productid", async (req, res) => {
    try {
        let product = await Product.findOneAndDelete({productId: req.params.productid});
        if (!product) return res.status(404).send("Product not found");
        res.status(200).send("Product deleted successfully");
    } catch (error) {
        console.log(error);
    }
});

module.exports = router;