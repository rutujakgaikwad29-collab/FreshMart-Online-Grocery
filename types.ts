
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  unit: string;
  stock: number; // Added stock field
}

export type Category = 'Fruits' | 'Vegetables' | 'Dairy and Bakery' | 'Bakery' | 'Meat' | 'Pantry' | 'Beverages and Snacks' | 'Spices and Masala' | 'Household and Cleaner' | 'Grain and Pulses' | 'Oil and Ghee';

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  isAdmin?: boolean;
}

export interface Order {
  id?: string;
  orderId?: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: CartItem[];
  total: number;
  subtotal: number;
  tax: number;
  delivery: number;
  status: 'paid' | 'pending' | 'completed' | 'cancelled' | 'waiting' | 'received' | 'shipped' | 'done';
  orderQueueStatus?: 'waiting' | 'received' | 'shipped' | 'done' | 'cancelled';
  paymentMethod: 'razorpay' | 'cod';
  paymentId?: string | null;
  paymentStatus: 'completed' | 'pending' | 'failed';
  date: string; // ISO Date
  orderTime: string; // 12h AM/PM format
  deliveryTimeline: string; // User selected timeline
  shippingAddress: {
    name: string;
    phone: string;
    address1: string;
    address2: string;
    city: string;
    pincode: string;
  };
  cancellationRequests?: {
    type: 'full' | 'partial';
    target?: string; // Product ID if partial
    itemName?: string; // Product name if partial
    reason: string;
    timestamp: string;
  }[];
}

