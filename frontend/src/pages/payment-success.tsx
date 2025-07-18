import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyCashfreePaymentByOrderId, verifyCashfreePaymentByOrderOnly } from '../services/eventApi';
import { useAuth } from '../contexts/AuthContext';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<'pending' | 'success' | 'error' | 'failed' | 'payment_pending'>('pending');
  const [message, setMessage] = useState('Verifying your payment...');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order_id');
    const paymentId = params.get('payment_id');
    const eventId = params.get('event_id');
    const adminId = params.get('admin_id');

    console.log('Payment success page - URL params:', { orderId, paymentId, eventId, adminId });

    if (!orderId || !eventId || !adminId) {
      console.error('Missing required parameters:', { orderId, eventId, adminId });
      setStatus('error');
      setMessage('Missing required payment information. Please contact support.');
      return;
    }

    // Handle case where payment_id is null (Cashfree SDK issue)
    if (!paymentId) {
      console.warn('Payment ID is missing, using fallback verification');
      // Use fallback verification by order ID only
      verifyCashfreePaymentByOrderOnly(orderId, eventId, adminId)
        .then(async (res) => {
          console.log('Fallback payment verification response:', res);
          if (res.data && res.data.success) {
            setStatus('success');
            setMessage('Payment successful! You are now registered for the event.');
            // Refresh user data to update member card
            try {
              await refreshUser();
            } catch (error) {
              console.error('Failed to refresh user data:', error);
            }
            setTimeout(() => navigate('/events'), 3000);
          } else {
            // Check specific error messages
            const errorMessage = res.data?.message || 'Payment verification failed';
            if (errorMessage.includes('not paid') || errorMessage.includes('not successful')) {
              setStatus('payment_pending');
              setMessage('Your payment is still pending. Event registration is not confirmed until payment is completed.');
            } else if (errorMessage.includes('failed') || errorMessage.includes('error')) {
              setStatus('failed');
              setMessage('Payment failed. Your event registration is not confirmed. Please try again or contact support.');
            } else {
              setStatus('error');
              setMessage('Payment verification failed. Please contact support.');
            }
          }
        })
        .catch((error) => {
          console.error('Fallback payment verification error:', error);
          const errorMessage = error.response?.data?.message || error.message || 'Payment verification failed';
          
          if (errorMessage.includes('not paid') || errorMessage.includes('not successful')) {
            setStatus('payment_pending');
            setMessage('Your payment is still pending. Event registration is not confirmed until payment is completed.');
          } else if (errorMessage.includes('failed') || errorMessage.includes('error')) {
            setStatus('failed');
            setMessage('Payment failed. Your event registration is not confirmed. Please try again or contact support.');
          } else {
            setStatus('error');
            setMessage('Payment verification failed. Please contact support.');
          }
        });
    } else {
      // Use regular verification with payment ID
      verifyCashfreePaymentByOrderId(eventId, orderId, paymentId, adminId)
        .then(async (res) => {
          console.log('Payment verification response:', res);
          if (res.data && res.data.success) {
            setStatus('success');
            setMessage('Payment successful! You are now registered for the event.');
            // Refresh user data to update member card
            try {
              await refreshUser();
            } catch (error) {
              console.error('Failed to refresh user data:', error);
            }
            setTimeout(() => navigate('/events'), 3000);
          } else {
            // Check specific error messages
            const errorMessage = res.data?.message || 'Payment verification failed';
            if (errorMessage.includes('not paid') || errorMessage.includes('not successful')) {
              setStatus('payment_pending');
              setMessage('Your payment is still pending. Event registration is not confirmed until payment is completed.');
            } else if (errorMessage.includes('failed') || errorMessage.includes('error')) {
              setStatus('failed');
              setMessage('Payment failed. Your event registration is not confirmed. Please try again or contact support.');
            } else {
              setStatus('error');
              setMessage('Payment verification failed. Please contact support.');
            }
          }
        })
        .catch((error) => {
          console.error('Payment verification error:', error);
          const errorMessage = error.response?.data?.message || error.message || 'Payment verification failed';
          
          if (errorMessage.includes('not paid') || errorMessage.includes('not successful')) {
            setStatus('payment_pending');
            setMessage('Your payment is still pending. Event registration is not confirmed until payment is completed.');
          } else if (errorMessage.includes('failed') || errorMessage.includes('error')) {
            setStatus('failed');
            setMessage('Payment failed. Your event registration is not confirmed. Please try again or contact support.');
          } else {
            setStatus('error');
            setMessage('Payment verification failed. Please contact support.');
          }
        });
    }
  }, [navigate]);

  const getStatusIcon = () => {
    switch (status) {
      case 'success':
        return '✅';
      case 'failed':
        return '❌';
      case 'payment_pending':
        return '⏳';
      case 'error':
        return '⚠️';
      default:
        return '🔄';
    }
  };

  const getStatusTitle = () => {
    switch (status) {
      case 'success':
        return 'Payment Successful!';
      case 'failed':
        return 'Payment Failed';
      case 'payment_pending':
        return 'Payment Pending';
      case 'error':
        return 'Verification Error';
      default:
        return 'Verifying Payment...';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'text-green-400';
      case 'failed':
        return 'text-red-400';
      case 'payment_pending':
        return 'text-yellow-400';
      case 'error':
        return 'text-orange-400';
      default:
        return 'text-blue-400';
    }
  };

  const getActionButtons = () => {
    switch (status) {
      case 'success':
        return (
          <div className="mt-6">
            <button
              onClick={() => navigate('/events')}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              View Events
            </button>
          </div>
        );
      case 'failed':
      case 'payment_pending':
        return (
          <div className="mt-6 space-y-3">
            <button
              onClick={() => navigate('/events')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors mr-3"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/contact')}
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Contact Support
            </button>
          </div>
        );
      case 'error':
        return (
          <div className="mt-6">
            <button
              onClick={() => navigate('/contact')}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Contact Support
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <div className="bg-gray-900 rounded-xl p-8 shadow-lg text-center max-w-md">
        <div className="text-4xl mb-4">{getStatusIcon()}</div>
        <h1 className={`text-2xl font-bold mb-4 ${getStatusColor()}`}>
          {getStatusTitle()}
        </h1>
        <p className="mb-4 text-gray-300">{message}</p>
        
        {status === 'success' && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4">
            <p className="text-green-400 text-sm">✅ Event registration confirmed!</p>
            <p className="text-green-300 text-xs mt-1">Redirecting to events...</p>
          </div>
        )}
        
        {status === 'failed' && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
            <p className="text-red-400 text-sm">❌ Event registration not confirmed</p>
            <p className="text-red-300 text-xs mt-1">Please complete payment to register for the event</p>
          </div>
        )}
        
        {status === 'payment_pending' && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-4">
            <p className="text-yellow-400 text-sm">⏳ Event registration pending</p>
            <p className="text-yellow-300 text-xs mt-1">Registration will be confirmed once payment is completed</p>
          </div>
        )}
        
        {getActionButtons()}
      </div>
    </div>
  );
}
