const express = require('express')
const router = express.Router()
const axios = require('axios')
const nodemailer = require('nodemailer')
const auth = require('../middleware/auth')
const EventService = require('../services/eventService')
const UserService = require('../services/userService')
const AdminService = require('../services/adminService')

// Cashfree credentials from environment
const CF_ENV = process.env.CASHFREE_ENV || 'SANDBOX' // 'PROD' or 'SANDBOX'
const CF_CLIENT_ID = CF_ENV === 'PROD' ? process.env.CASHFREE_CLIENT_ID_PROD : process.env.CASHFREE_CLIENT_ID_SANDBOX
const CF_CLIENT_SECRET = CF_ENV === 'PROD' ? process.env.CASHFREE_CLIENT_SECRET_PROD : process.env.CASHFREE_CLIENT_SECRET_SANDBOX
const CF_BASE_URL = CF_ENV === 'PROD' ? 'https://api.cashfree.com/api/v3' : 'https://test.cashfree.com/api/v3'

// Create Cashfree order for event registration
router.post('/:id/cashfree-order', auth, async (req: any, res: any) => {
  try {
    const { adminId } = req.body
    const eventId = req.params.id
    const userId = req.user.id

    // Get event details
    const event = await EventService.findById(eventId)
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' })
    if (!event.isPaid) return res.status(400).json({ success: false, message: 'This event is free' })

    let amount = 0
    if (event.eventType === 'open-to-all' && event.adminPricing && event.adminPricing.length > 0) {
      const adminPricing = event.adminPricing.find((p: any) => p.adminId === adminId)
      if (!adminPricing) return res.status(400).json({ success: false, message: 'Invalid admin selection' })
      amount = adminPricing.amount
    } else if (event.eventType === 'college-specific') {
      amount = event.price
    } else {
      return res.status(400).json({ success: false, message: 'Invalid event pricing configuration' })
    }
    if (amount <= 0) return res.status(400).json({ success: false, message: 'Invalid amount' })

    // Get user details
    const user = await UserService.findById(userId)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    // Create Cashfree order/session (no token needed for v3)
    const orderId = `event_${eventId}_${userId}_${Date.now()}`
    const orderPayload = {
      order_id: orderId,
      order_amount: amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: userId,
        customer_email: user.email,
        customer_phone: user.phone || '9999999999',
        customer_name: user.fullName || 'User'
      },
      order_meta: {
        return_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-success?order_id={order_id}`
      },
      notes: {
        eventId,
        userId,
        adminId,
        eventTitle: event.title
      }
    }
    const cfResp = await axios.post(
      `${CF_BASE_URL}/orders`,
      orderPayload,
      { headers: { 'Content-Type': 'application/json', 'x-client-id':"TEST10695557b162a962e291f97797fc75559601", 'x-client-secret': "cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971" } }
    )
    res.json({ success: true, order: cfResp.data, event: { id: event.id, title: event.title, amount } })
  } catch (error: any) {
    console.error('Error creating Cashfree order:', error?.response?.data || error)
    res.status(500).json({ success: false, message: 'Failed to create payment order', error: error?.response?.data || error.message })
  }
})

// Verify Cashfree payment
router.post('/:id/verify-payment', auth, async (req: any, res: any) => {
  try {
    const { order_id, payment_id, adminId } = req.body
    const eventId = req.params.id
    const userId = req.user.id

    // Fetch order status from Cashfree (no token needed for v3)
    const cfResp = await axios.get(
      `${CF_BASE_URL}/orders/${order_id}/payments`,
      { headers: { 'x-client-id': CF_CLIENT_ID, 'x-client-secret': CF_CLIENT_SECRET } }
    )
    const payment = cfResp.data.payments?.find((p: any) => p.payment_id === payment_id)
    if (!payment || payment.payment_status !== 'SUCCESS') {
      return res.status(400).json({ success: false, message: 'Payment not successful' })
    }

    // Get event and user details
    const [event, user] = await Promise.all([
      EventService.findById(eventId),
      UserService.findById(userId)
    ])
    if (!event || !user) return res.status(404).json({ success: false, message: 'Event or user not found' })

    // Register user for event with payment verification
    const registration = await EventService.registerForEventWithPayment(eventId, userId, {
      paymentId: payment_id,
      amount: payment.payment_amount,
      currency: payment.payment_currency,
      verified: true
    })

    // Send confirmation email (same as before)
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
      })
      let adminInfo = ''
      if (event.eventType === 'open-to-all' && adminId) {
        const admin = await AdminService.findById(adminId)
        if (admin) {
          adminInfo = `\nAdmin: ${admin.fullName} (${admin.collegeInfo?.name || 'Unknown College'})`
        }
      }
      const emailContent = `
Hi ${user.fullName},

Your registration for "${event.title}" has been confirmed!

Event Details:
- Title: ${event.title}
- Date: ${event.date}
- Time: ${event.time}
- Location: ${event.location}${adminInfo}

Payment Details:
- Payment ID: ${payment_id}
- Amount: ₹${payment.payment_amount}

Registration Status: ${registration.status}

Thank you for registering!

Best regards,
Devs Society Team
      `.trim()
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: `Registration Confirmed: ${event.title}`,
        text: emailContent,
        html: emailContent.replace(/\n/g, '<br>')
      })
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError)
    }
    res.json({ success: true, message: 'Payment verified and registration confirmed', registration: { id: registration.id, status: registration.status } })
  } catch (error: any) {
    console.error('Error verifying Cashfree payment:', error?.response?.data || error)
    res.status(500).json({ success: false, message: 'Payment verification failed', error: error?.response?.data || error.message })
  }
})

module.exports = router 