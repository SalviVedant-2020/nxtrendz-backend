const express = require('express');
const router = express.Router();
const {
    addToCart,
    getCart,
    removeFromCart,
    clearCart
} = require('../controllers/Cart');

const { auth, isCustomer } = require('../middleware/auth');

router.get('/', auth,  isCustomer, getCart);
router.post('/add',auth, isCustomer ,addToCart);
router.post('/remove', auth, isCustomer, removeFromCart);
router.delete('/clear', auth, isCustomer, clearCart);

module.exports = router;
