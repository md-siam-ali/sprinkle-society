import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle2, Printer, Truck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { PageBanner } from '../components/PageBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams();
  const { orders } = useStore();
  useDocumentTitle(`Order Confirmed ${orderNumber || ''}`);

  const order = orders.find((o) => o.orderNumber === orderNumber);

  useEffect(() => {
    if (!order) return;
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    confetti({
      particleCount: 55,
      spread: 68,
      origin: { y: 0.55 },
      colors: ['#B76E79', '#E8CFD4', '#F1E3E6', '#D8A2AC', '#FFFFFF'],
      ticks: 180,
      scalar: 0.85,
    });
  }, [order?.orderNumber]);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1A1A1A]">Order record not found</h1>
        <Link to="/shop" className="mt-6 inline-block btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        eyebrow="Thank You for Shopping"
        title={`Order ${order.orderNumber} Confirmed`}
        subtitle="Your curated pieces are being prepared with signature tissue wrap and boutique care."
        image={IMAGES.lifestyle4}
        align="center"
        compact
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-8 sm:p-10">
        <div className="text-center border-b border-[#F1E3E6] pb-8">
          <div className="w-14 h-14 rounded-full bg-[#FFF8F9] border border-[#F1E3E6] flex items-center justify-center mx-auto text-[#B76E79]">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="editorial-label text-[#B76E79] mt-4">Thank You for Your Order</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A] mt-2">Order Confirmed</h1>
          <p className="text-sm text-[#6B6B6B] mt-2">
            Order Number: <strong className="text-[#1A1A1A]">{order.orderNumber}</strong> · Placed on{' '}
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-[#F1E3E6] text-xs">
          <div>
            <p className="uppercase tracking-[0.14em] text-[#B76E79] mb-1.5">Delivering To</p>
            <p className="font-medium text-sm text-[#1A1A1A]">{order.shippingAddress.recipientName}</p>
            <p className="text-[#6B6B6B] mt-0.5">{order.shippingAddress.street}</p>
            <p className="text-[#6B6B6B]">
              {order.shippingAddress.area}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
            </p>
            <p className="text-[#6B6B6B] mt-0.5">{order.customerPhone}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.14em] text-[#B76E79] mb-1.5">Payment & Dispatch</p>
            <p className="text-[#1A1A1A] font-medium text-sm">{order.paymentMethod}</p>
            <p className="text-[#6B6B6B] mt-0.5">Payment Status: {order.paymentStatus}</p>
            <p className="text-[#6B6B6B] mt-0.5 capitalize">Shipping Method: {order.deliveryMethod}</p>
          </div>
        </div>

        <div className="py-6 border-b border-[#F1E3E6] space-y-3">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 text-sm">
              <div className="flex items-center gap-3">
                <img src={item.productImage} alt={item.productName} className="w-12 h-14 object-cover rounded-[6px]" />
                <div>
                  <p className="font-medium text-[#1A1A1A]">{item.productName}</p>
                  <p className="text-xs text-[#6B6B6B]">
                    {item.sellerName} · {item.size} / {item.color} × {item.quantity}
                  </p>
                </div>
              </div>
              <span className="font-medium text-[#1A1A1A]">{formatBDT(item.unitPrice * item.quantity)}</span>
            </div>
          ))}
        </div>

        <dl className="py-6 space-y-2 text-sm">
          <div className="flex justify-between text-[#6B6B6B]">
            <dt>Subtotal</dt>
            <dd>{formatBDT(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#B76E79]">
              <dt>Discount ({order.couponCode})</dt>
              <dd>-{formatBDT(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-[#6B6B6B]">
            <dt>Delivery</dt>
            <dd>{order.deliveryCharge === 0 ? 'Complimentary' : formatBDT(order.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between font-serif text-xl text-[#1A1A1A] pt-3 border-t border-[#F1E3E6]">
            <dt>Total</dt>
            <dd>{formatBDT(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={`/track-order?order=${order.orderNumber}`}
            className="btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2"
          >
            <Truck className="w-4 h-4" /> Track Order
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary px-5 py-3 text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          <Link to="/shop" className="text-xs text-[#B76E79] hover:underline inline-flex items-center gap-1 px-3 py-2">
            Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
};
