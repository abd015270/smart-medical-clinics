const express = require('express');
const router = express.Router();
const { createPaymentIntent, confirmPayment, getMyPayments, getInvoice } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-intent', protect, authorize('patient'), createPaymentIntent);
router.post('/confirm', protect, authorize('patient'), confirmPayment);
router.get('/my', protect, authorize('patient'), getMyPayments);
router.get('/:id/invoice', protect, getInvoice);

module.exports = router;
