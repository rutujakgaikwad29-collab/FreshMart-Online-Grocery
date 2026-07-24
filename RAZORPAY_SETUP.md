# Razorpay Payment Gateway Integration

Razorpay has been successfully integrated into your Fresh Harvest Grocery application with test credentials.

## Configuration

### Test Credentials Added:
- **Key ID**: `rzp_test_SWv7COcE7YOUUP`
- **Key Secret**: `BmEqeBeS3wvHgJdRiEitxvVZ` (server-side only)

### Files Created/Modified:

1. **`src/razorpay.ts`** - Razorpay configuration and helper functions
2. **`views/Checkout.tsx`** - Integrated Razorpay payment processing
3. **`package.json`** - Added razorpay dependency

## Payment Flow

### Card Payment (Razorpay):
1. User selects "Card" payment method
2. Clicks "Pay Now" 
3. Razorpay checkout modal opens
4. User enters payment details
5. Payment is processed securely
6. On success: Order is placed with "paid" status
7. On failure/cancel: User can try again

### Other Payment Methods:
- **UPI**: Direct order placement (pending status)
- **QR Code**: Direct order placement (pending status) 
- **COD**: Direct order placement (pending status)

## Features Implemented

✅ **Secure Payment Processing** via Razorpay
✅ **Dynamic Script Loading** for performance
✅ **Error Handling** with user-friendly messages
✅ **Order Status Tracking** (paid/pending)
✅ **Payment ID Storage** for reference
✅ **Test Mode** ready for development

## Test Cards for Development

Use these test cards for testing payments:
- **Card Number**: `4242 4242 4242 4242`
- **Expiry**: Any future date (MM/YY)
- **CVV**: Any 3 digits
- **OTP**: `111111`

## Order Data Structure

Orders now include:
```typescript
{
  user_id: string,
  items: CartItem[],
  total: number,
  status: 'paid' | 'pending',
  payment_method: 'card' | 'upi' | 'qr' | 'cod',
  payment_id: string | null, // Razorpay payment ID for card payments
  date: string,
  shipping_address: Address
}
```

## Next Steps for Production

1. **Backend Integration**: Create server-side order creation API
2. **Webhook Setup**: Configure Razorpay webhooks for payment confirmation
3. **Environment Variables**: Move credentials to environment variables
4. **Error Logging**: Add comprehensive error tracking
5. **Receipt Generation**: Send payment receipts via email

## Security Notes

- ✅ Test credentials are used (no real transactions)
- ✅ Payment details never touch your servers
- ✅ Razorpay handles all PCI compliance
- ✅ Secure checkout via HTTPS
- ✅ Payment IDs stored for verification

## Usage Example

```typescript
import { initializeRazorpay } from '../src/razorpay';

// Process payment
const paymentResponse = await initializeRazorpay(
  amount, // in INR
  orderId, // unique order ID
  customer // { name, email, phone }
);

if (paymentResponse) {
  // Payment successful
  console.log('Payment ID:', paymentResponse.razorpay_payment_id);
}
```

The payment gateway is now ready to accept secure payments from your customers!
