import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5050/api'

// Create axios instance
const eventApi = axios.create({
  baseURL: `${API_BASE_URL}/events`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
eventApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Create Cashfree order
export const createCashfreeOrder = async (eventId: string, adminId: string) => {
  try {
    const response = await eventApi.post(`/${eventId}/cashfree-order`, {
      adminId
    })
    return response
  } catch (error) {
    console.error('Error creating Cashfree order:', error)
    throw error
  }
}

// Verify Cashfree payment
export const verifyCashfreePayment = async (eventId: string, paymentData: {
  order_id: string
  payment_id: string
  adminId: string
}) => {
  try {
    const response = await eventApi.post(`/${eventId}/verify-payment`, paymentData)
    return response
  } catch (error) {
    console.error('Error verifying Cashfree payment:', error)
    throw error
  }
}

// Verify Cashfree payment by order id (for payment-success page)
export const verifyCashfreePaymentByOrderId = async (eventId: string, order_id: string, payment_id: string, adminId: string) => {
  if (!order_id || !adminId) {
    throw new Error('Missing required payment verification fields: order_id or adminId');
  }
  try {
    const payload = { order_id, payment_id, adminId };
    console.log('Verifying Cashfree payment with payload:', payload);
    const response = await eventApi.post(`/${eventId}/verify-payment`, payload);
    return response;
  } catch (error) {
    console.error('Error verifying Cashfree payment by order_id:', error);
    throw error;
  }
}

// Fallback verification by order ID only (when payment_id is missing)
export const verifyCashfreePaymentByOrderOnly = async (order_id: string, event_id: string, admin_id: string) => {
  if (!order_id || !event_id || !admin_id) {
    throw new Error('Missing required payment verification fields: order_id, event_id, or admin_id');
  }
  try {
    const payload = { order_id, event_id, admin_id };
    console.log('Fallback verification with payload:', payload);
    const response = await eventApi.post('/verify-payment-by-order', payload);
    return response;
  } catch (error) {
    console.error('Error in fallback payment verification:', error);
    throw error;
  }
}

// Get all events
export const getAllEvents = async () => {
  try {
    const response = await eventApi.get('/')
    return response.data
  } catch (error) {
    console.error('Error fetching events:', error)
    throw error
  }
}

// Get event by ID
export const getEventById = async (eventId: string) => {
  try {
    const response = await eventApi.get(`/${eventId}`)
    return response.data
  } catch (error) {
    console.error('Error fetching event:', error)
    throw error
  }
}

// Register for event (free events)
export const registerForEvent = async (eventId: string, userId: string) => {
  try {
    const response = await eventApi.post(`/${eventId}/register`, { userId })
    return response.data
  } catch (error) {
    console.error('Error registering for event:', error)
    throw error
  }
}

// Get event registrations
export const getEventRegistrations = async (eventId: string) => {
  try {
    const response = await eventApi.get(`/${eventId}/registrations`)
    return response.data
  } catch (error) {
    console.error('Error fetching event registrations:', error)
    throw error
  }
}

export const createEventWithPhoto = async (eventData: any) => {
  try {
    const formData = new FormData()
    
    // Handle photo separately
    if (eventData.photo) {
      formData.append('photo', eventData.photo)
    }
    
    // Handle other fields, converting objects to JSON strings
    Object.entries(eventData).forEach(([key, value]) => {
      if (key === 'photo') {
        // Photo already handled above
        return
      }
      
      if (value !== undefined && value !== null) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          // Convert objects to JSON strings
          formData.append(key, JSON.stringify(value))
        } else if (Array.isArray(value)) {
          // Handle arrays (like adminPricing)
          formData.append(key, JSON.stringify(value))
        } else {
          formData.append(key, String(value))
        }
      }
    })
    
    const token = localStorage.getItem('authToken')
    const response = await axios.post(`${API_BASE_URL}/events`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    return response.data
  } catch (error) {
    console.error('Error creating event with photo:', error)
    throw error
  }
}

export const updateEventWithPhoto = async (eventId: string, eventData: any) => {
  try {
    const formData = new FormData()
    
    // Handle photo separately
    if (eventData.photo) {
      formData.append('photo', eventData.photo)
    }
    
    // Handle other fields, converting objects to JSON strings
    Object.entries(eventData).forEach(([key, value]) => {
      if (key === 'photo') {
        // Photo already handled above
        return
      }
      
      if (value !== undefined && value !== null) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          // Convert objects to JSON strings
          formData.append(key, JSON.stringify(value))
        } else if (Array.isArray(value)) {
          // Handle arrays (like adminPricing)
          formData.append(key, JSON.stringify(value))
        } else {
          formData.append(key, String(value))
        }
      }
    })
    
    const token = localStorage.getItem('authToken')
    const response = await axios.put(`${API_BASE_URL}/events/${eventId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    })
    return response.data
  } catch (error) {
    console.error('Error updating event with photo:', error)
    throw error
  }
}