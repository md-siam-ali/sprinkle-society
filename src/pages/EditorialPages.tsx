import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Phone, Search, ArrowLeft, Clock, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EditorialImage } from '../components/EditorialImage';
import { PageBanner } from '../components/PageBanner';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { IMAGES } from '../data/images';
import { formatDate } from '../utils/format';

/* ================= ABOUT US ================= */
export const AboutPage: React.FC = () => {
  useDocumentTitle('About Us');
  return (
    <div>
      <PageBanner
        eyebrow="Our Philosophy"
        title="Made for Her, Loved by Her"
        subtitle="Sprinkle Society was founded in Dhaka with a singular belief: women deserve a serene, trustworthy digital sanctuary where Bangladesh’s finest handloom heritage, modern western tailoring, authentic beauty, and women-led ateliers stand shoulder to shoulder."
        image={IMAGES.ethnic1}
        imagePosition="object-[center_18%]"
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="aspect-[4/5] rounded-[8px] overflow-hidden border border-[#F1E3E6]">
          <EditorialImage src={IMAGES.ethnic1} alt="Sprinkle Society Heritage Craft" className="w-full h-full object-cover" />
        </div>
        <div className="space-y-5">
          <p className="editorial-label text-[#B76E79]">Exclusively Women’s</p>
          <h2 className="font-serif text-3xl text-[#1A1A1A]">Curated Craft, Never Clutter</h2>
          <p className="text-sm text-[#6B6B6B] leading-relaxed">
            Unlike noisy general marketplaces, every boutique on Sprinkle Society is personally reviewed for fabric
            integrity, honest sizing, and authentic sourcing. From Rupganj Jamdani weavers to Gulshan linen studios and
            Sylhet botanical formulators, we empower female entrepreneurs while guaranteeing a serene shopping ritual.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-3">
            <div className="p-4 bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px]">
              <p className="font-serif text-2xl text-[#B76E79]">12</p>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Women’s Departments</p>
            </div>
            <div className="p-4 bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px]">
              <p className="font-serif text-2xl text-[#B76E79]">100%</p>
              <p className="text-xs text-[#6B6B6B] mt-0.5">Verified Authentic</p>
            </div>
          </div>
          <div className="pt-3 flex gap-3">
            <Link to="/shop" className="btn-primary px-6 py-3 text-xs uppercase tracking-[0.16em]">Explore Shop</Link>
            <Link to="/become-a-seller" className="btn-secondary px-6 py-3 text-xs uppercase tracking-[0.16em]">Join as Seller</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ================= CONTACT PAGE ================= */
export const ContactPage: React.FC = () => {
  const { siteSettings, showToast } = useStore();
  useDocumentTitle('Contact Concierge');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !message.trim()) return;
    setSent(true);
    showToast('Your message has been received by our Client Concierge.');
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div>
      <PageBanner
        eyebrow="Client Concierge"
        title="We Would Love to Hear From You"
        subtitle="Questions about sizing, styling, delivery, or opening a boutique? Our Dhaka team replies within 4 business hours."
        image={IMAGES.lifestyle1}
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6 space-y-4 text-sm">
            <p className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#B76E79] shrink-0 mt-0.5" />
              <span><strong>Flagship Concierge Desk:</strong><br />{siteSettings.address}</span>
            </p>
            <p className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-[#B76E79] shrink-0" />
              <span>{siteSettings.contactPhone} (Sat–Thu, 10 AM – 8 PM)</span>
            </p>
            <p className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-[#B76E79] shrink-0" />
              <span>{siteSettings.contactEmail}</span>
            </p>
          </div>

          {/* Editorial Map Placeholder */}
          <div className="rounded-[8px] border border-[#F1E3E6] bg-[#FFF8F9] p-8 text-center">
            <MapPin className="w-8 h-8 text-[#B76E79] mx-auto" />
            <p className="font-serif text-lg text-[#1A1A1A] mt-2">Banani, Dhaka 1213</p>
            <p className="text-xs text-[#6B6B6B] mt-1">House 42, Road 11 · Private Studio Appointments Available</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#F1E3E6] rounded-[8px] p-8 space-y-4">
          <h2 className="font-serif text-2xl text-[#1A1A1A]">Send Us a Note</h2>
          {sent && (
            <p className="text-xs text-[#B76E79] bg-[#FFF8F9] border border-[#F1E3E6] rounded-[6px] p-3">
              Thank you for reaching out! Our concierge team will respond shortly.
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Full Name *" className="border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" className="border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
          </div>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject (e.g. Order Inquiry, Sizing Help)" className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
          <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we assist you today? *" className="w-full border border-[#F1E3E6] rounded-[8px] px-3.5 py-2.5 text-sm" />
          <button type="submit" className="btn-primary px-7 py-3 text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2">
            <Send className="w-3.5 h-3.5" /> Send Message
          </button>
        </form>
      </div>
      </div>
    </div>
  );
};

/* ================= FAQ PAGE ================= */
export const FAQPage: React.FC = () => {
  const { faqs } = useStore();
  useDocumentTitle('Frequently Asked Questions');
  const [cat, setCat] = useState<string>('All');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const cats = ['All', 'Orders', 'Delivery', 'Returns', 'Payments', 'Selling'];
  const visibleFaqs = cat === 'All' ? faqs : faqs.filter((f) => f.category === cat);

  return (
    <div>
      <PageBanner
        eyebrow="Client Assistance"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about orders, nationwide delivery, returns, payments, and boutique selling."
        image={IMAGES.western2}
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">

      <div className="flex flex-wrap justify-center gap-2 mb-8">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-4 py-2 rounded-[8px] text-xs uppercase tracking-[0.14em] border transition-colors ${
              cat === c ? 'bg-[#B76E79] text-white border-[#B76E79]' : 'bg-white border-[#F1E3E6] text-[#1A1A1A]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visibleFaqs.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="bg-white border border-[#F1E3E6] rounded-[8px] overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FFF8F9] transition-colors"
              >
                <span className="font-serif text-lg text-[#1A1A1A]">{item.question}</span>
                <ChevronDown className={`w-4 h-4 text-[#B76E79] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-[#6B6B6B] leading-relaxed border-t border-[#F1E3E6]/60 pt-4">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

/* ================= BLOG LIST & ARTICLE ================= */
export const BlogListPage: React.FC = () => {
  const { blogPosts } = useStore();
  useDocumentTitle('The Style Journal');

  return (
    <div>
      <PageBanner
        eyebrow="The Journal"
        title="Stories, Styling & Rituals"
        subtitle="Editorial styling guides, heritage weave preservation, and dermatologist-backed beauty rituals."
        image={IMAGES.bannerBeauty}
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Journal' }]}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {blogPosts.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="group bg-white border border-[#F1E3E6] rounded-[8px] overflow-hidden hover:border-[#B76E79] transition-colors flex flex-col"
          >
            <div className="aspect-[16/10] overflow-hidden bg-[#FFF8F9]">
              <EditorialImage
                src={post.coverImage}
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] text-[#B76E79]">
                <span>{post.category}</span>
                <span>·</span>
                <span className="text-[#6B6B6B] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {post.readTime}
                </span>
              </div>
              <h2 className="font-serif text-2xl text-[#1A1A1A] group-hover:text-[#B76E79] mt-2 leading-snug">
                {post.title}
              </h2>
              <p className="text-sm text-[#6B6B6B] mt-2.5 leading-relaxed">{post.excerpt}</p>
              <p className="mt-auto pt-4 text-xs text-[#6B6B6B]">
                By {post.author} · {formatDate(post.publishedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
      </div>
    </div>
  );
};

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams();
  const { blogPosts } = useStore();
  const post = blogPosts.find((b) => b.slug === slug);
  useDocumentTitle(post ? post.title : 'Article Not Found');

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl">Article not found</h1>
        <Link to="/blog" className="mt-5 inline-block btn-primary px-6 py-2.5 text-xs uppercase tracking-wider">
          Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <Link to="/blog" className="text-xs uppercase tracking-[0.14em] text-[#B76E79] inline-flex items-center gap-1.5 mb-6">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Journal
      </Link>
      <p className="editorial-label text-[#B76E79]">{post.category}</p>
      <h1 className="font-serif text-3xl sm:text-5xl text-[#1A1A1A] mt-2 leading-tight">{post.title}</h1>
      <p className="text-xs text-[#6B6B6B] mt-4">
        By <strong className="text-[#1A1A1A]">{post.author}</strong> · {formatDate(post.publishedAt)} · {post.readTime}
      </p>

      <div className="my-8 aspect-[16/10] rounded-[8px] overflow-hidden border border-[#F1E3E6]">
        <EditorialImage src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
      </div>

      <div className="space-y-5 text-base text-[#1A1A1A] leading-relaxed">
        {post.content.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      <div className="mt-12 p-6 rounded-[8px] bg-[#FFF8F9] border border-[#F1E3E6] flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-serif text-xl text-[#1A1A1A]">Inspired by this edit?</p>
          <p className="text-xs text-[#6B6B6B] mt-1">Explore pieces handpicked by our editors.</p>
        </div>
        <Link to="/shop" className="btn-primary px-6 py-2.5 text-xs uppercase tracking-[0.16em]">
          Shop the Collection
        </Link>
      </div>
    </article>
  );
};

/* ================= SIZE GUIDE ================= */
export const SizeGuidePage: React.FC = () => {
  useDocumentTitle('Women’s Size Guide');
  return (
    <div>
      <PageBanner
        eyebrow="Fit & Measurements"
        title="Women’s Size Guide"
        subtitle="All measurements are taken in inches. For tailored pieces or ethnic wear, if you fall between two sizes we recommend sizing up for breathable ease."
        image={IMAGES.dress1}
        align="center"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Size Guide' }]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-10">

      <div className="bg-white border border-[#F1E3E6] rounded-[8px] p-6 overflow-x-auto">
        <h2 className="font-serif text-2xl text-[#1A1A1A] mb-4">Dresses, Kurtis & Western Wear</h2>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#F1E3E6] text-xs uppercase text-[#B76E79]">
            <tr>
              <th className="py-2.5">Size</th>
              <th className="py-2.5">UK / BD</th>
              <th className="py-2.5">Bust (in)</th>
              <th className="py-2.5">Waist (in)</th>
              <th className="py-2.5">Hips (in)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1E3E6]/60">
            {[
              ['XS', '6 / 34', '32–33', '25–26', '35–36'],
              ['S', '8 / 36', '34–35', '27–28', '37–38'],
              ['M', '10 / 38', '36–37', '29–30', '39–40'],
              ['L', '12–14 / 40–42', '38–40', '31–33', '41–43'],
              ['XL', '16 / 44', '41–43', '34–36', '44–46'],
              ['2XL', '18 / 46', '44–46', '37–39', '47–49'],
            ].map((r) => (
              <tr key={r[0]}>
                <td className="py-3 font-medium">{r[0]}</td>
                <td className="py-3">{r[1]}</td>
                <td className="py-3">{r[2]}</td>
                <td className="py-3">{r[3]}</td>
                <td className="py-3">{r[4]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6">
          <h2 className="font-serif text-xl text-[#1A1A1A] mb-3">Abaya Length Guide</h2>
          <ul className="space-y-2 text-sm text-[#6B6B6B]">
            <li><strong className="text-[#1A1A1A]">Size 52:</strong> Recommended height 5'0" – 5'2"</li>
            <li><strong className="text-[#1A1A1A]">Size 54:</strong> Recommended height 5'3" – 5'4"</li>
            <li><strong className="text-[#1A1A1A]">Size 56:</strong> Recommended height 5'5" – 5'6"</li>
            <li><strong className="text-[#1A1A1A]">Size 58:</strong> Recommended height 5'7" – 5'9"</li>
          </ul>
        </div>
        <div className="bg-[#FFF8F9] border border-[#F1E3E6] rounded-[8px] p-6">
          <h2 className="font-serif text-xl text-[#1A1A1A] mb-3">Women’s Footwear (EU)</h2>
          <ul className="space-y-2 text-sm text-[#6B6B6B]">
            <li><strong className="text-[#1A1A1A]">EU 36:</strong> Foot length 23.0 cm</li>
            <li><strong className="text-[#1A1A1A]">EU 37:</strong> Foot length 23.6 cm</li>
            <li><strong className="text-[#1A1A1A]">EU 38:</strong> Foot length 24.3 cm</li>
            <li><strong className="text-[#1A1A1A]">EU 39:</strong> Foot length 25.0 cm</li>
            <li><strong className="text-[#1A1A1A]">EU 40:</strong> Foot length 25.6 cm</li>
          </ul>
        </div>
      </div>
      </div>
    </div>
  );
};

/* ================= SHIPPING & RETURNS + LEGAL POLICIES ================= */
export const PolicyPage: React.FC<{
  type: 'shipping' | 'privacy' | 'terms' | 'refund';
}> = ({ type }) => {
  const map = {
    shipping: {
      eyebrow: 'Client Care',
      title: 'Shipping & Returns',
      sections: [
        {
          heading: 'Nationwide Delivery Across 64 Districts',
          body: 'Inside Dhaka Metro, standard courier delivery takes 1–2 business days (৳80) and Same-Day White-Glove delivery is available for ৳250. Outside Dhaka, delivery takes 3–5 business days (৳130). All orders above ৳3,000 enjoy complimentary standard shipping.',
        },
        {
          heading: '7-Day Seamless Returns & Size Exchanges',
          body: 'Unworn apparel, shoes, and bags with original tags and boutique packaging may be returned or exchanged within 7 calendar days of receipt. Simply submit a return request from My Account → My Orders.',
        },
        {
          heading: 'Beauty, Fragrance & Custom Couture',
          body: 'For hygiene integrity, beauty and skincare products must remain sealed to qualify for return within 5 days. Custom-stitched bridal couture includes one complimentary sizing adjustment.',
        },
      ],
    },
    privacy: {
      eyebrow: 'Legal & Trust',
      title: 'Privacy Policy',
      sections: [
        {
          heading: 'Information We Collect',
          body: 'Sprinkle Society collects only the contact, delivery address, and order details necessary to fulfil your purchases, operate boutique seller accounts, and deliver requested order updates.',
        },
        {
          heading: 'Data Protection & Security',
          body: 'We never sell or rent customer contact details to third parties. Payment details are processed through encrypted Bangladesh mobile financial services (bKash, Nagad) and PCI-compliant card gateways.',
        },
      ],
    },
    terms: {
      eyebrow: 'Legal & Trust',
      title: 'Terms & Conditions',
      sections: [
        {
          heading: 'Women-Only Marketplace Curation',
          body: 'Sprinkle Society operates exclusively as a curated women’s fashion, beauty, jewellery, and lifestyle multi-vendor marketplace. Independent boutiques are responsible for authentic inventory representation and timely dispatch.',
        },
        {
          heading: 'Pricing & Orders',
          body: 'All prices are listed in Bangladeshi Taka (৳) inclusive of applicable marketplace handling. Promo codes apply according to stated minimum order values and expiry dates.',
        },
      ],
    },
    refund: {
      eyebrow: 'Client Care',
      title: 'Refund Policy',
      sections: [
        {
          heading: 'Fast Refund Processing',
          body: 'Once a returned item passes quality verification at our Dhaka hub, refunds are initiated within 3–5 business days directly to your original bKash, Nagad, or bank card — or instantly as Sprinkle Society Store Credit.',
        },
        {
          heading: 'Damaged or Incorrect Items',
          body: 'In the rare event an item arrives damaged or differs from your order, return courier fees are fully covered by Sprinkle Society.',
        },
      ],
    },
  }[type];

  useDocumentTitle(map.title);

  const policyImage =
    type === 'shipping'
      ? IMAGES.lifestyle2
      : type === 'privacy'
        ? IMAGES.skincare1
        : type === 'terms'
          ? IMAGES.accessories1
          : IMAGES.lifestyle5;

  return (
    <div>
      <PageBanner
        eyebrow={map.eyebrow}
        title={map.title}
        image={policyImage}
        compact
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: map.title }]}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="space-y-8">
          {map.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-serif text-2xl text-[#1A1A1A]">{s.heading}</h2>
              <p className="text-sm text-[#6B6B6B] mt-2.5 leading-relaxed">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ================= ELEGANT 404 PAGE ================= */
export const NotFoundPage: React.FC = () => {
  const { categories } = useStore();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  useDocumentTitle('Page Not Found');

  return (
    <div>
      <PageBanner
        eyebrow="404 · Page Not Found"
        title="This Page Has Stepped Out"
        subtitle="The piece or page you’re looking for may have moved. Search our catalogue or explore a department below."
        image={IMAGES.dress5}
        align="center"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
          className="flex gap-2 max-w-md mx-auto"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B6B6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search dresses, sarees, bags..."
              className="w-full bg-white text-[#1A1A1A] border border-white/50 rounded-[8px] pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary px-5 py-2.5 text-xs uppercase tracking-wider">Search</button>
        </form>
      </PageBanner>

      <div className="max-w-3xl mx-auto px-4 py-14 text-center">
        <p className="editorial-label text-[#B76E79] mb-5">Popular Departments</p>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.slice(0, 8).map((c) => (
            <Link key={c.id} to={`/category/${c.slug}`} className="btn-secondary px-4 py-2 text-xs uppercase tracking-[0.12em]">
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
