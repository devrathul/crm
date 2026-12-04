const router = require("express").Router();
const { createCustomer, getCustomers, getCustomer, updateCustomer, deleteCustomer } = require("../controllers/customerController");
const protect = require("../middleware/authMiddleware");

router.use(protect);
router.route("/").get(getCustomers).post(createCustomer);
router.route("/:id").get(getCustomer).patch(updateCustomer).delete(deleteCustomer);

module.exports = router;