
import React, { useState, useEffect } from 'react';
import { MarketplaceData, BuyerListing } from '../types';
import { getMarketplaceListings } from '../services/geminiService';

const MarketplaceView: React.FC = () => {
  const [data, setData] = useState<MarketplaceData | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const result = await getMarketplaceListings({
        tier: 'Bronze',
        district: 'Rohtak',
        state: 'Haryana',
        capacity: 5000,
        animal_type: 'Poultry',
        certifications_list: ['FSSAI', 'State Biosecurity Board'],
        months_certified: 14,
        incident_count: 0
      });
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <header className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">Buyer Marketplace</h1>
          <p className="text-slate-500 font-medium text-lg mt-2 max-w-2xl leading-tight">
            Connecting certified farms with premium Indian retail, hospitality, and export buyers.
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={fetchData}
            className="px-6 py-3 bg-slate-100 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
          >
            Refresh Deals
          </button>
        </div>
      </header>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Gemini is scouting new premium buyers for you...</p>
        </div>
      ) : data && (
        <>
          <section className="grid md:grid-cols-4 gap-6">
            <StatCard label="Active Buyers" value={data.marketplace_statistics.total_active_buyers} color="text-slate-900" />
            <StatCard label="Available Deals" value={data.marketplace_statistics.available_to_you} color="text-emerald-600" />
            <StatCard label="Potential Deals" value={data.marketplace_statistics.locked_for_you} color="text-amber-500" />
            <StatCard label="Avg. Premium" value={data.marketplace_statistics.average_premium_vs_local_market} color="text-emerald-600" />
          </section>

          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div className="space-y-6">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-emerald-600 pl-4">Available Contracts (Certified)</h3>
                <div className="space-y-4">
                  {data.available_buyers.map((buyer) => (
                    <BuyerCard key={buyer.id} buyer={buyer} />
                  ))}
                </div>
              </div>

              <div className="space-y-6 pt-12 border-t border-slate-100">
                <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest border-l-4 border-red-500 pl-4">Locked Contracts (Tier Upgrade Required)</h3>
                <div className="space-y-4">
                  {data.locked_buyers.map((buyer) => (
                    <BuyerCard key={buyer.id} buyer={buyer} isLocked />
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-8">
              <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <div className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-4">Marketplace Success Story</div>
                <div className="text-5xl mb-6">🏆</div>
                <h4 className="text-xl font-black uppercase italic tracking-tighter mb-4">{data.success_story.farmer_name}</h4>
                <p className="text-sm italic text-slate-400 font-medium leading-relaxed mb-8">"{data.success_story.testimonial}"</p>
                <div className="pt-6 border-t border-white/10 flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest">Income Growth</span>
                  <span className="text-2xl font-black text-emerald-400">{data.success_story.income_increase}</span>
                </div>
              </div>

              <div className="bg-emerald-50 rounded-[2.5rem] p-8 border border-emerald-100">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">Buyer Verification</h4>
                <p className="text-[11px] text-emerald-900 font-medium leading-tight mb-4">
                  All buyers on the platform are verified and require daily compliance proof to maintain premium pricing tiers.
                </p>
                <ul className="space-y-2">
                  <li className="text-[9px] font-black text-emerald-700 uppercase">🛡️ escrow protected payments</li>
                  <li className="text-[9px] font-black text-emerald-700 uppercase">📊 Real-time logistics tracking</li>
                </ul>
              </div>
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

const StatCard = ({ label, value, color }: { label: string; value: string | number; color: string }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm text-center">
    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</div>
    <div className={`text-3xl font-black italic tracking-tighter ${color}`}>{value}</div>
  </div>
);

const BuyerCard = ({ buyer, isLocked }: { buyer: BuyerListing; isLocked?: boolean }) => (
  <div className={`bg-white rounded-[2.5rem] border ${isLocked ? 'border-slate-100 grayscale' : 'border-slate-200 shadow-xl'} p-8 transition-all hover:scale-[1.01]`}>
    <div className="flex flex-col md:flex-row justify-between gap-8">
      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-slate-100 rounded-3xl flex items-center justify-center text-3xl shadow-inner">
            {buyer.logo_placeholder}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black uppercase tracking-widest ${isLocked ? 'text-slate-400' : 'text-emerald-600'}`}>
                {buyer.buyer_type}
              </span>
              {isLocked && (
                <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded text-[8px] font-black uppercase">Locked</span>
              )}
            </div>
            <h4 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">{buyer.company_name}</h4>
          </div>
        </div>

        {isLocked ? (
          <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
            <p className="text-sm font-black text-red-600 uppercase italic leading-tight">"{buyer.unlock_message}"</p>
            <div className="flex gap-4 mt-4">
               <div>
                  <div className="text-[8px] font-black text-red-400 uppercase">Potential Premium</div>
                  <div className="text-lg font-black text-slate-900">{buyer.offer_details.premium_vs_market}</div>
               </div>
               <div>
                  <div className="text-[8px] font-black text-red-400 uppercase">Wait Period</div>
                  <div className="text-lg font-black text-slate-900">{buyer.days_to_unlock} Days</div>
               </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            <OfferInfo label="Offer Price" value={`₹${buyer.offer_details.price_per_kg}/kg`} />
            <OfferInfo label="Premium" value={buyer.offer_details.premium_vs_market} highlight />
            <OfferInfo label="Min Tier" value={buyer.certification_required} />
            <OfferInfo label="Volume" value={buyer.offer_details.volume_required} />
          </div>
        )}
      </div>

      {!isLocked && (
        <div className="md:w-1/3 flex flex-col justify-between border-l border-slate-100 pl-8 space-y-4">
          <div>
            <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Opportunity Context</h5>
            <p className="text-[11px] text-slate-600 font-medium italic leading-relaxed">"{buyer.why_good_opportunity}"</p>
          </div>
          <button className="w-full bg-slate-900 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-all">
            Express Interest
          </button>
        </div>
      )}
    </div>
  </div>
);

const OfferInfo = ({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) => (
  <div>
    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">{label}</div>
    <div className={`text-sm font-black uppercase italic tracking-tighter ${highlight ? 'text-emerald-600' : 'text-slate-900'}`}>{value}</div>
  </div>
);

export default MarketplaceView;
