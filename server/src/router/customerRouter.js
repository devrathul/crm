const router = require("express").Router();
const { createCustomer, getCustomers, getCustomer, updateCustomer, deleteCustomer } = require("../controllers/customerController");

router.post("/", createCustomer);
router.get("/:id", getCustomers);
router.get("/:id", getCustomer);
router.patch("/:id", updateCustomer);
router.delete("/:id", deleteCustomer);

module.exports = router;