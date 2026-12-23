import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Check, Package, Search, Truck, Home, ClipboardCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { IMAGES } from '../data/images';
import { PageBanner } from '../components/PageBanner';
import { OrderStatus } from '../types';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatBDT, formatDate } from '../utils/format';

const STEPS: { status: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { status: 'Placed', label: 'Placed', icon: ClipboardCheck },
  { status: 'Confirmed', label: 'Confirmed', icon: Check },
  { status: 'Shipped', label: 'Shipped', icon: Package },
  { status: 'Out for Delivery', label: 'Out for Delivery', icon: Truck },
  { status: 'Delivered', label: 'Delivered', icon: Home },
];

export const OrderTrackingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('order') || '';
  const [query, setQuery] = useState(initialQuery);
  const { orders } = useStore();

  useDocumentTitle('Track Your Order');

  const activeQuery = (searchParams.get('order') || '').trim().toLowerCase();
  const matchedOrder = activeQuery
    ? orders.find(
        (o) =>
          o.orderNumber.toLowerCase() === activeQuery ||
          o.customerPhone.replace(/\s|-/g, '').endsWith(activeQuery.replace(/\s|-/g, ''))
      )
    : undefined;

  const currentStepIndex = matchedOrder
    ? STEPS.findIndex((s) => s.status === matchedOrder.status)
    : -1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchParams({ order: query.trim() });
  };

  return (
    <div>
      <PageBanner
        eyebrow="Live Shipment Status"
        title="Track Your Order"
        subtitle="Enter your Sprinkle Society order number or phone number to follow your parcel from atelier to doorstep."
        image={IMAGES.lifestyle4}
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Track Order' }]}
      >
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-xl mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. SS-2026-8590 or +880 1712-345678"
              className="w-full bg-white text-[#1A1A1A] border border-white/50 rounded-[8px] pl-10 pr-4 py-3 text-sm focus:border-[#B76E79] focus:outline-none"
            />
          </div>
          <button type="submit" className="btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">
            Track Parcel
          </button>
        </form>

        <div className="mt-3 text-xs text-white/80 flex flex-wrap justify-center gap-2">
          <span>Sample orders:</span>
          {['SS-2026-8590', 'SS-2026-8412', 'SS-2026-8621'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => { setQuery(num); setSearchParams({ order: num }); }}
              className="text-[#F1E3E6] underline underline-offset-4 hover:text-white"
            >
              {num}
            </button>
          ))}
        </div>
      </PageBanner>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">

      {activeQuery && !matchedOrder && (
        <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-10 text-center">
          <h2 className="font-serif text-2xl text-[#1A1A1A]">No order matched “{searchParams.get('order')}”</h2>
          <p className="text-sm text-[#6B6B6B] mt-2">
            Please double-check your order number (e.g., SS-2026-8590) or contact our concierge team.
          </p>
        </div>
      )}

      {matchedOrder && (
        <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F1E3E6] pb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-[#B76E79]">Order {matchedOrder.orderNumber}</p>
              <h2 className="font-serif text-2xl text-[#1A1A1A] mt-0.5">Status: {matchedOrder.status}</h2>
              <p className="text-xs text-[#6B6B6B] mt-1">
                Placed on {formatDate(matchedOrder.createdAt)} · {matchedOrder.paymentMethod} ({matchedOrder.paymentStatus})
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#6B6B6B]">Total Amount</p>
              <p className="font-serif text-2xl text-[#1A1A1A]">{formatBDT(matchedOrder.total)}</p>
            </div>
          </div>

          {/* 5-Stage Visual Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = currentStepIndex >= idx;
              return (
                <div
                  key={step.status}
                  className={`p-4 rounded-[8px] border text-center transition-colors ${
                    completed ? 'border-[#B76E79] bg-[#FFF8F9]' : 'border-[#F1E3E6] bg-white opacity-60'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center ${
                      completed ? 'bg-[#B76E79] text-white' : 'bg-[#FFF8F9] text-[#6B6B6B]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-medium text-[#1A1A1A] mt-2.5">{step.label}</p>
                </div>
              );
            })}
          </div>

          {/* Detailed Activity Log */}
          <div>
            <h3 className="editorial-label text-[#B76E79] mb-4">Tracking History</h3>
            <ol className="space-y-4 border-l-2 border-[#F1E3E6] pl-5">
              {[...matchedOrder.timeline].reverse().map((ev, idx) => (
                <li key={idx} className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B76E79] absolute -left-[26px] top-1.5" />
                  <p className="text-sm font-medium text-[#1A1A1A]">{ev.status}</p>
                  <p className="text-xs text-[#6B6B6B] mt-0.5">{ev.note}</p>
                  <p className="text-[11px] text-[#6B6B6B] mt-0.5">{new Date(ev.timestamp).toLocaleString()}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Items */}
          <div className="border-t border-[#F1E3E6] pt-6">
            <h3 className="editorial-label text-[#B76E79] mb-3">Items in This Shipment</h3>
            <div className="space-y-3">
              {matchedOrder.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-3">
                    <img src={item.productImage} alt={item.productName} className="w-12 h-14 object-cover rounded-[6px]" />
                    <div>
                      <Link to={`/product/${item.productSlug}`} className="font-medium text-[#1A1A1A] hover:text-[#B76E79]">
                        {item.productName}
                      </Link>
                      <p className="text-xs text-[#6B6B6B]">
                        {item.sellerName} · {item.size} / {item.color} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">{formatBDT(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
