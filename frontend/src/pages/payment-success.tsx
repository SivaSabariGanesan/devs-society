import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyCashfreePaymentByOrderId } from '../services/eventApi';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [message, setMessage] = useState('Verifying your payment...');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order_id');
    if (!orderId) {
      setStatus('error');
      setMessage('Missing order ID.');
      return;
    }
    // Call backend to verify payment (public endpoint)
    verifyCashfreePaymentByOrderId(orderId)
      .then((res) => {
        if (res.data && res.data.success) {
          setStatus('success');
          setMessage('Payment successful! You are now registered for the event.');
          setTimeout(() => navigate('/events'), 3000);
        } else {
          setStatus('error');
          setMessage('Payment verification failed. Please contact support.');
        }
      })
      .catch(() => {
        setStatus('error');
        setMessage('Payment verification failed. Please contact support.');
      });
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <div className="bg-gray-900 rounded-xl p-8 shadow-lg text-center">
        <h1 className="text-2xl font-bold mb-4">
          {status === 'success' ? 'Payment Successful!' : status === 'error' ? 'Payment Failed' : 'Verifying Payment...'}
        </h1>
        <p className="mb-4">{message}</p>
        {status === 'success' && <p className="text-green-400">Redirecting to events...</p>}
        {status === 'error' && <p className="text-red-400">If you were charged, please contact support.</p>}
      </div>
    </div>
  );
} 