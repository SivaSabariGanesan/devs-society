"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const express_validator_1 = require("express-validator");
const eventService_1 = __importDefault(require("../services/eventService"));
const userService_1 = __importDefault(require("../services/userService"));
const auth_1 = __importDefault(require("../middleware/auth"));
const collegeService_1 = __importDefault(require("../services/collegeService"));
const multer_1 = __importDefault(require("multer"));
const supabaseStorage_1 = __importDefault(require("../services/supabaseStorage"));
const axios_1 = __importDefault(require("axios"));
const router = express_1.default.Router();
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/'))
            cb(null, true);
        else
            cb(new Error('Only image files are allowed'));
    }
});
const rawEnv = process.env.CASHFREE_ENV;
const CF_ENV = rawEnv === 'PROD' ? 'PROD' : 'SANDBOX';
const CF_CREDENTIALS = {
    SANDBOX: {
        clientId: process.env.CASHFREE_SANDBOX_CLIENT_ID || '',
        clientSecret: process.env.CASHFREE_SANDBOX_CLIENT_SECRET || '',
    },
    PROD: {
        clientId: process.env.CASHFREE_PROD_CLIENT_ID || '',
        clientSecret: process.env.CASHFREE_PROD_CLIENT_SECRET || '',
    },
};
const CF_CLIENT_ID = CF_CREDENTIALS[CF_ENV].clientId;
const CF_CLIENT_SECRET = CF_CREDENTIALS[CF_ENV].clientSecret;
if (!CF_CLIENT_ID || !CF_CLIENT_SECRET) {
    console.error('❌ Cashfree credentials not found for the selected environment!');
    process.exit(1);
}
const CF_BASE_URL = CF_ENV === 'PROD' ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
const CF_ORDER_URL = `${CF_BASE_URL}/orders`;
console.log('CF_CLIENT_ID:', CF_CLIENT_ID);
console.log('CF_CLIENT_SECRET:', CF_CLIENT_SECRET);
console.log('CF_BASE_URL:', CF_BASE_URL);
console.log('CF_ORDER_URL:', CF_ORDER_URL);
console.log('CF_ENV:', CF_ENV);
// Create Cashfree order for event registration (PG v4)
router.post('/:id/cashfree-order', auth_1.default, async (req, res) => {
    try {
        const { adminId } = req.body;
        const eventId = req.params.id;
        const userId = req.user.id;
        // Get event details
        const event = await eventService_1.default.findById(eventId);
        if (!event)
            return res.status(404).json({ success: false, message: 'Event not found' });
        if (!event.isPaid)
            return res.status(400).json({ success: false, message: 'This event is free' });
        let amount = 0;
        if (event.eventType === 'open-to-all' && event.adminPricing && event.adminPricing.length > 0) {
            const adminPricing = event.adminPricing.find((p) => p.adminId === adminId);
            if (!adminPricing)
                return res.status(400).json({ success: false, message: 'Invalid admin selection' });
            amount = adminPricing.amount;
        }
        else if (event.eventType === 'college-specific') {
            amount = event.price;
        }
        else {
            return res.status(400).json({ success: false, message: 'Invalid event pricing configuration' });
        }
        if (amount <= 0)
            return res.status(400).json({ success: false, message: 'Invalid amount' });
        // Get user details
        const user = await userService_1.default.findById(userId);
        if (!user)
            return res.status(404).json({ success: false, message: 'User not found' });
        // Create Cashfree order/session (v4)
        const orderId = `evt_${eventId.slice(0, 8)}_${userId.slice(0, 8)}_${Date.now()}`;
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
                // Use actual values, not placeholders
                return_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-success?order_id=${orderId}&event_id=${eventId}&admin_id=${adminId}`
            },
            notes: {
                eventId,
                userId,
                adminId,
                eventTitle: event.title
            }
        };
        // Debug log: print order payload
        console.log('Cashfree order payload:', orderPayload);
        const cfResp = await axios_1.default.post(CF_ORDER_URL, orderPayload, { headers: { 'Content-Type': 'application/json', 'x-client-id': CF_CLIENT_ID, 'x-client-secret': CF_CLIENT_SECRET, 'x-api-version': '2023-08-01' } });
        // Debug log: print full Cashfree response
        console.log('Cashfree order response:', cfResp.data);
        res.json({ success: true, order: cfResp.data, event: { id: event.id, title: event.title, amount } });
    }
    catch (error) {
        console.error('Error creating Cashfree order:', error?.response?.data || error);
        res.status(500).json({ success: false, message: 'Failed to create payment order', error: error?.response?.data || error.message });
    }
});
// Verify Cashfree payment
router.post('/:id/verify-payment', auth_1.default, async (req, res) => {
    try {
        const { order_id, payment_id, adminId } = req.body;
        const eventId = req.params.id;
        const userId = req.user.id;
        // Fetch order status from Cashfree (v4)
        const cfResp = await axios_1.default.get(`${CF_BASE_URL}/orders/${order_id}/payments`, { headers: { 'x-client-id': CF_CLIENT_ID, 'x-client-secret': CF_CLIENT_SECRET, 'x-api-version': '2023-08-01' } });
        const payment = cfResp.data.payments?.find((p) => p.payment_id === payment_id);
        if (!payment || payment.payment_status !== 'SUCCESS') {
            return res.status(400).json({ success: false, message: 'Payment not successful' });
        }
        // Get event and user details
        const [event, user] = await Promise.all([
            eventService_1.default.findById(eventId),
            userService_1.default.findById(userId)
        ]);
        if (!event || !user)
            return res.status(404).json({ success: false, message: 'Event or user not found' });
        // Register user for event with payment verification
        const registration = await eventService_1.default.registerForEventWithPayment(eventId, userId, {
            paymentId: payment_id,
            amount: payment.payment_amount,
            currency: payment.payment_currency,
            verified: true
        });
        res.json({ success: true, message: 'Payment verified and registration confirmed', registration: { id: registration.id, status: registration.status } });
    }
    catch (error) {
        console.error('Error verifying Cashfree payment:', error?.response?.data || error);
        res.status(500).json({ success: false, message: 'Payment verification failed', error: error?.response?.data || error.message });
    }
});
// Public endpoint: verify payment by order_id only (for /payment-success page)
router.post('/verify-payment-by-order', async (req, res) => {
    try {
        const { order_id } = req.body;
        if (!order_id) {
            return res.status(400).json({ success: false, message: 'Missing order_id' });
        }
        // Fetch order details from Cashfree
        const cfResp = await axios_1.default.get(`${CF_BASE_URL}/orders/${order_id}`, { headers: { 'x-client-id': CF_CLIENT_ID, 'x-client-secret': CF_CLIENT_SECRET, 'x-api-version': '2023-08-01' } });
        const order = cfResp.data;
        // Debug log: print full order object
        console.log('Cashfree order details:', JSON.stringify(order, null, 2));
        // Check payment status
        if (!order.order_status || order.order_status !== 'PAID') {
            return res.status(400).json({ success: false, message: 'Order not paid yet' });
        }
        // Extract userId and eventId from notes, customer_details, or return_url
        let notes = order.notes || order.order_note;
        let userId = notes?.userId || order.customer_details?.customer_id;
        let eventId = notes?.eventId;
        // Fallback: Try to extract eventId from return_url if not found
        if (!eventId && order.order_meta?.return_url) {
            try {
                const url = new URL(order.order_meta.return_url);
                eventId = url.searchParams.get('event_id');
            }
            catch (e) {
                console.error('Error parsing return_url:', e);
            }
        }
        if (!userId || !eventId) {
            return res.status(400).json({ success: false, message: 'Could not determine user or event from order' });
        }
        // Register user for event (if not already registered)
        const [event, user] = await Promise.all([
            eventService_1.default.findById(eventId),
            userService_1.default.findById(userId)
        ]);
        if (!event || !user) {
            return res.status(404).json({ success: false, message: 'Event or user not found' });
        }
        // Register user for event with payment verification
        const registration = await eventService_1.default.registerForEventWithPayment(eventId, userId, {
            paymentId: order.order_id,
            amount: order.order_amount,
            currency: order.order_currency,
            verified: true
        });
        return res.json({ success: true, message: 'Payment verified and registration confirmed', registration: { id: registration.id, status: registration.status } });
    }
    catch (error) {
        console.error('Error verifying payment by order_id:', error && error.response ? error.response.data : error);
        res.status(500).json({ success: false, message: 'Payment verification failed', error: error && error.response ? error.response.data : (error.message || error) });
    }
});
// @route   GET /api/events
// @desc    Get all active events
// @access  Private
router.get('/', auth_1.default, async (req, res) => {
    try {
        const { search, eventType, college } = req.query;
        let events;
        if (search) {
            events = await eventService_1.default.searchEvents(search);
        }
        else if (college) {
            events = await eventService_1.default.getEventsByCollege(college);
        }
        else {
            events = await eventService_1.default.getAllEvents();
        }
        res.json({
            success: true,
            count: events.length,
            events
        });
    }
    catch (error) {
        console.error('Events fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// @route   GET /api/events/upcoming
// @desc    Get upcoming events only
// @access  Private
router.get('/upcoming', auth_1.default, async (req, res) => {
    try {
        const events = await eventService_1.default.getUpcomingEvents();
        res.json({
            success: true,
            count: events.length,
            events
        });
    }
    catch (error) {
        console.error('Upcoming events fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// @route   GET /api/events/with-pricing
// @desc    Get events with personalized pricing based on user's college and batch year
// @access  Private
router.get('/with-pricing', auth_1.default, async (req, res) => {
    try {
        const userId = req.user.id;
        // Get user details to determine college and batch year
        const user = await userService_1.default.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        // Get all events
        const events = await eventService_1.default.getAllEvents();
        // Get user's college info
        let userCollege = null;
        if (user.collegeRef) {
            userCollege = await collegeService_1.default.findById(user.collegeRef);
        }
        // Process events to add personalized pricing
        const eventsWithPricing = await Promise.all(events.map(async (event) => {
            let personalizedPrice = event.price || 0;
            let priceInfo = {
                isPaid: event.isPaid,
                price: personalizedPrice,
                adminName: null,
                collegeName: null,
                batchYear: null
            };
            if (event.isPaid) {
                if (event.eventType === 'open-to-all' && event.adminPricing && event.adminPricing.length > 0) {
                    // For open-to-all events, find the admin that matches user's college and batch year
                    if (userCollege) {
                        // Get admins for user's college
                        const AdminService = require('../services/adminService').default;
                        const collegeAdmins = await AdminService.getAdminsByCollege(userCollege.id, true);
                        // Find admin that matches user's batch year
                        const matchingAdmin = collegeAdmins.find((admin) => admin.batchYear?.toString() === user.batchYear);
                        if (matchingAdmin) {
                            // Find the pricing for this admin
                            const adminPricing = event.adminPricing.find(p => p.adminId === matchingAdmin.id);
                            if (adminPricing) {
                                personalizedPrice = adminPricing.amount;
                                priceInfo = {
                                    isPaid: true,
                                    price: personalizedPrice,
                                    adminName: matchingAdmin.fullName,
                                    collegeName: userCollege.name,
                                    batchYear: user.batchYear
                                };
                            }
                        }
                    }
                }
                else if (event.eventType === 'college-specific') {
                    // For college-specific events, check if user's college matches
                    if (userCollege && event.targetCollege === userCollege.id) {
                        priceInfo = {
                            isPaid: true,
                            price: event.price || 0,
                            adminName: null,
                            collegeName: userCollege.name,
                            batchYear: null
                        };
                    }
                    else {
                        // User is not from the target college, so event is not available
                        priceInfo = {
                            isPaid: false,
                            price: 0,
                            adminName: null,
                            collegeName: null,
                            batchYear: null
                        };
                    }
                }
            }
            return {
                ...event,
                price: personalizedPrice,
                priceInfo
            };
        }));
        res.json({
            success: true,
            events: eventsWithPricing,
            userInfo: {
                college: user.college,
                batchYear: user.batchYear,
                collegeRef: user.collegeRef
            }
        });
    }
    catch (error) {
        console.error('Error fetching events with pricing:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// @route   GET /api/events/test-admins
// @desc    Test endpoint to check admin data
// @access  Private
router.get('/test-admins', async (req, res) => {
    try {
        console.log('Testing admin data...');
        // Simple test - just return success for now
        res.json({
            success: true,
            message: 'Test endpoint working - UPDATED VERSION',
            timestamp: new Date().toISOString(),
            allAdminsCount: 0,
            adminRoleCount: 0,
            sampleAdmin: null
        });
    }
    catch (error) {
        console.error('Error testing admins:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});
// @route   GET /api/events/admins-for-events
// @desc    Get all admins for open-to-all events (user-facing)
// @access  Private
router.get('/admins-for-events', async (req, res) => {
    try {
        console.log('Getting admins for events...');
        // Get real admin data from database
        const AdminService = require('../services/adminService').default;
        const adminsByCollege = await AdminService.getAdminsForEvents();
        console.log('Admins by college result:', adminsByCollege);
        res.json({
            success: true,
            adminsByCollege,
            timestamp: new Date().toISOString(),
            message: 'Real-time admin data from database'
        });
    }
    catch (error) {
        console.error('Error fetching admins for events:', error);
        res.status(500).json({ success: false, message: 'Server error', error: error.message });
    }
});
// @route   GET /api/events/:id
// @desc    Get single event with registrations
// @access  Private
router.get('/:id', auth_1.default, async (req, res) => {
    try {
        const event = await eventService_1.default.findById(req.params.id);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        // Get registrations for this event
        const registrations = await eventService_1.default.getEventRegistrations(req.params.id);
        res.json({
            success: true,
            event: {
                ...event,
                registrations
            }
        });
    }
    catch (error) {
        console.error('Event fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// @route   POST /api/events
// @desc    Create a new event (admin only)
// @access  Private
router.post('/', auth_1.default, upload.single('photo'), [
    (0, express_validator_1.body)('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
    (0, express_validator_1.body)('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
    (0, express_validator_1.body)('date').isISO8601().withMessage('Invalid date format'),
    (0, express_validator_1.body)('location').trim().isLength({ min: 3 }).withMessage('Location must be at least 3 characters'),
    (0, express_validator_1.body)('eventType').isIn(['open-to-all', 'college-specific']).withMessage('Invalid event type'),
    (0, express_validator_1.body)('maxAttendees').optional().isInt({ min: 1 }).withMessage('Max attendees must be a positive number')
], async (req, res) => {
    try {
        const errors = (0, express_validator_1.validationResult)(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }
        const { title, description, date, time, location, eventType, category, maxAttendees, targetCollege, adminPricing, ...rest } = req.body;
        let photoUrl = '';
        if (req.file) {
            const uploadResult = await supabaseStorage_1.default.uploadEventPhoto(req.file.buffer, req.file.originalname, title.replace(/\s+/g, '-'));
            if (uploadResult.success && uploadResult.url) {
                photoUrl = uploadResult.url;
            }
            else {
                return res.status(400).json({ success: false, message: uploadResult.error || 'Failed to upload event photo' });
            }
        }
        // Parse adminPricing if it's a JSON string
        let parsedAdminPricing = [];
        if (adminPricing) {
            try {
                parsedAdminPricing = typeof adminPricing === 'string' ? JSON.parse(adminPricing) : adminPricing;
            }
            catch (error) {
                console.error('Error parsing adminPricing:', error);
                return res.status(400).json({ success: false, message: 'Invalid adminPricing format' });
            }
        }
        const eventData = {
            title,
            description,
            date,
            time,
            location,
            eventType,
            category,
            maxAttendees,
            targetCollege,
            adminPricing: parsedAdminPricing,
            photoUrl,
            ...rest
        };
        const event = await eventService_1.default.createEvent(eventData);
        res.status(201).json({ success: true, event });
    }
    catch (error) {
        console.error('Event creation error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});
// @route   PUT /api/events/:id
// @desc    Update event details
// @access  Private
router.put('/:id', auth_1.default, upload.single('photo'), async (req, res) => {
    try {
        const { title, description, date, time, location, eventType, maxAttendees, isActive, category, targetCollege } = req.body;
        let photoUrl = undefined;
        if (req.file) {
            const uploadResult = await supabaseStorage_1.default.uploadEventPhoto(req.file.buffer, req.file.originalname, title?.replace(/\s+/g, '-') || 'event');
            if (uploadResult.success && uploadResult.url) {
                photoUrl = uploadResult.url;
            }
            else {
                return res.status(400).json({ success: false, message: uploadResult.error || 'Failed to upload event photo' });
            }
        }
        const updateData = {
            title,
            description,
            date,
            time,
            location,
            eventType,
            maxAttendees: maxAttendees ? parseInt(maxAttendees) : undefined,
            isActive,
            category,
            targetCollege
        };
        // Only include photoUrl if a new photo was uploaded
        if (photoUrl !== undefined) {
            updateData.photoUrl = photoUrl;
        }
        const event = await eventService_1.default.updateEvent(req.params.id, updateData);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        res.json({
            success: true,
            message: 'Event updated successfully',
            event
        });
    }
    catch (error) {
        console.error('Event update error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// Helper function to check if user is an admin
const isUserAdmin = async (userEmail) => {
    try {
        const AdminService = require('../services/adminService').default;
        const admin = await AdminService.findByEmail(userEmail);
        return admin !== null;
    }
    catch (error) {
        console.error('Error checking if user is admin:', error);
        return false;
    }
};
// @route   POST /api/events/:id/register
// @desc    Register for an event
// @access  Private
router.post('/:id/register', auth_1.default, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.user.id;
        // Check if user is an admin - prevent admins from registering as users
        const isAdmin = await isUserAdmin(req.user.email);
        if (isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Admins cannot register for events as users. Please use your admin account for event management.'
            });
        }
        // Get event details to check if it's paid
        const event = await eventService_1.default.findById(eventId);
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        // For paid events, registration should only happen through payment verification
        if (event.isPaid) {
            return res.status(400).json({
                success: false,
                message: 'This is a paid event. Please complete payment to register.'
            });
        }
        // Check if event exists and if user can register
        const canRegister = await eventService_1.default.canUserRegister(eventId, userId);
        if (!canRegister.canRegister) {
            return res.status(400).json({
                success: false,
                message: canRegister.reason
            });
        }
        // Register user for event
        const registration = await eventService_1.default.registerForEvent(eventId, userId);
        res.json({
            success: true,
            message: 'Successfully registered for event',
            registration
        });
    }
    catch (error) {
        console.error('Event registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// @route   GET /api/events/:id/registration-status
// @desc    Check user's registration status for an event
// @access  Private
router.get('/:id/registration-status', auth_1.default, async (req, res) => {
    try {
        const eventId = req.params.id;
        const userId = req.user.id;
        // Check if user is an admin - prevent admins from checking registration status as users
        const isAdmin = await isUserAdmin(req.user.email);
        if (isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Admins cannot check registration status as users. Please use your admin account for event management.'
            });
        }
        // Get user's registrations for this event - only confirmed and waitlisted
        const registrations = await eventService_1.default.getUserRegistrations(userId, 'confirmed');
        const waitlistedRegistrations = await eventService_1.default.getUserRegistrations(userId, 'waitlisted');
        const allValidRegistrations = [...registrations, ...waitlistedRegistrations];
        const userRegistration = allValidRegistrations.find(reg => reg.eventId === eventId);
        if (!userRegistration) {
            return res.json({
                success: true,
                isRegistered: false
            });
        }
        res.json({
            success: true,
            isRegistered: true,
            status: userRegistration.status
        });
    }
    catch (error) {
        console.error('Registration status check error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});
// Utility: Create Cashfree order using fetch (v3 API, sandbox, for testing)
async function createCashfreeOrderV3Fetch() {
    const endpoint = 'https://sandbox.cashfree.com/pg/orders';
    const clientId = 'TEST10695557b162a962e291f97797fc75559601';
    const clientSecret = 'cfsk_ma_test_cb5d78ae44f332d749fe31de7bec783b_f56da971';
    const payload = {
        order_amount: 11000,
        order_currency: 'INR',
        order_id: 'ORDER123',
        customer_details: {
            customer_id: 'SSH',
            customer_phone: '9360832153',
            customer_email: 'asivasabariganesan@gmail.com',
            customer_name: 'Siva'
        },
        terminal: {
            cf_terminal_id: 'cf_terminal_xxxxxxxxxxxxx'
        }
    };
    const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-version': '2022-09-01',
            'x-client-id': clientId,
            'x-client-secret': clientSecret
        },
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    console.log('Cashfree v3 fetch response:', data);
    return data;
}
exports.default = router;
//# sourceMappingURL=events.js.map