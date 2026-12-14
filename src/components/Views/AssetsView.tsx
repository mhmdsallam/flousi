import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Coins,
  Plus,
  TrendingUp,
  DollarSign,
  Trash2,
  Edit2,
  Sparkles,
  Scale,
  RefreshCw,
} from 'lucide-react';
import { formatCurrency, formatArabicDate } from '../../utils/finance';
import { AssetRecord, AssetType } from '../../types';
import { Modal } from '../Common/Modal';
import { fetchMarketSnapshot, MarketSnapshot } from '../../utils/marketRates';

export const AssetsView: React.FC = () => {
  const {
    assets,
    settings,
    isPrivacyMode,
    addAsset,
    updateAsset,
    deleteAsset,
    updateAllAssetPrices,
    totalGoldValue,
    totalCurrenciesValue,
    totalAssetsValue,
  } = useApp();

  const [activeAssetType, setActiveAssetType] = useState<AssetType>('gold');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Live Market Rates State
  const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
  const [isFetchingRates, setIsFetchingRates] = useState(false);
  const [marketSnapshot, setMarketSnapshot] = useState<MarketSnapshot | null>(null);

  // Editable Live Rates in Modal
  const [rateGold24, setRateGold24] = useState('4300');
  const [rateGold21, setRateGold21] = useState('3750');
  const [rateGold18, setRateGold18] = useState('3215');
  const [rateUSD, setRateUSD] = useState('49.50');
  const [rateEUR, setRateEUR] = useState('53.80');
  const [rateSAR, setRateSAR] = useState('13.20');
  const [rateAED, setRateAED] = useState('13.48');
  const [rateKWD, setRateKWD] = useState('161.00');

  const handleFetchRates = async () => {
    setIsFetchingRates(true);
    try {
      const snap = await fetchMarketSnapshot();
      setMarketSnapshot(snap);
      setRateGold24(snap.gold.gram24.toString());
      setRateGold21(snap.gold.gram21.toString());
      setRateGold18(snap.gold.gram18.toString());
      setRateUSD(snap.currencies.usd.toString());
      setRateEUR(snap.currencies.eur.toString());
      setRateSAR(snap.currencies.sar.toString());
      setRateAED(snap.currencies.aed.toString());
      setRateKWD(snap.currencies.kwd.toString());
      setIsRatesModalOpen(true);
    } finally {
      setIsFetchingRates(false);
    }
  };

  const handleApplyRates = (e: React.FormEvent) => {
    e.preventDefault();
    updateAllAssetPrices({
      gold24: parseFloat(rateGold24) || 4300,
      gold21: parseFloat(rateGold21) || 3750,
      gold18: parseFloat(rateGold18) || 3215,
      usd: parseFloat(rateUSD) || 49.50,
      eur: parseFloat(rateEUR) || 53.80,
      sar: parseFloat(rateSAR) || 13.20,
      aed: parseFloat(rateAED) || 13.48,
      kwd: parseFloat(rateKWD) || 161.00,
    });
    setIsRatesModalOpen(false);
  };

  // Form State
  const [formName, setFormName] = useState('سبيكة ذهب عيار 24');
  const [formType, setFormType] = useState<AssetType>('gold');
  const [formQuantity, setFormQuantity] = useState('');
  const [formUnitPrice, setFormUnitPrice] = useState('4300'); // current gold per gram EGP
  const [formBuyPrice, setFormBuyPrice] = useState('');
  const [formPurity, setFormPurity] = useState('24K');
  const [formNotes, setFormNotes] = useState('');

  const filteredAssets = assets.filter((a) => a.type === activeAssetType);

  const goldPresets = [
    { name: 'سبيكة ذهب عيار 24', purity: '24K', defaultPrice: '4300' },
    { name: 'جنيه ذهب (8 جرام عيار 21)', purity: '21K', defaultPrice: '3750' },
    { name: 'مشغولات ذهب عيار 21', purity: '21K', defaultPrice: '3750' },
    { name: 'مشغولات ذهب عيار 18', purity: '18K', defaultPrice: '3215' },
  ];

  const currencyPresets = [
    { name: 'دولار أمريكي (USD)', code: 'USD', defaultPrice: '49.50' },
    { name: 'يورو أوروبي (EUR)', code: 'EUR', defaultPrice: '53.80' },
    { name: 'ريال سعودي (SAR)', code: 'SAR', defaultPrice: '13.20' },
    { name: 'درهم إماراتي (AED)', code: 'AED', defaultPrice: '13.48' },
    { name: 'دينار كويتي (KWD)', code: 'KWD', defaultPrice: '161.00' },
  ];

  const handleOpenAdd = (type: AssetType) => {
    setFormType(type);
    if (type === 'gold') {
      setFormName(goldPresets[0].name);
      setFormPurity(goldPresets[0].purity);
      setFormUnitPrice(goldPresets[0].defaultPrice);
    } else {
      setFormName(currencyPresets[0].name);
      setFormPurity(currencyPresets[0].code);
      setFormUnitPrice(currencyPresets[0].defaultPrice);
    }
    setIsAddModalOpen(true);
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(formQuantity);
    const unitPrice = parseFloat(formUnitPrice);
    if (!formName.trim() || isNaN(qty) || qty <= 0 || isNaN(unitPrice) || unitPrice <= 0) {
      alert('يرجى إدخال الكمية والسعر بشكل صحيح');
      return;
    }

    addAsset({
      name: formName.trim(),
      type: formType,
      quantity: qty,
      unitPriceEGP: unitPrice,
      buyPriceEGP: formBuyPrice ? parseFloat(formBuyPrice) : undefined,
      purityOrCode: formPurity,
      notes: formNotes.trim() || undefined,
    });

    setFormQuantity('');
    setFormBuyPrice('');
    setFormNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header & Summary Stats */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Coins className="w-4 h-4" />
                محفظة الذهب والعملات الأجنبية
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalAssetsValue, settings.currency, isPrivacyMode)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              إجمالي القيمة التقديرية للذهب والعملات الأجنبية بالجنيه المصري
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleFetchRates}
              disabled={isFetchingRates}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-700 dark:text-amber-300 font-bold rounded-xl text-xs transition-all border border-amber-300 dark:border-amber-500/20 active:scale-95 disabled:opacity-60 shadow-xs"
              title="جلب أسعار الذهب والدولار الحية وتحديث المحفظة"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetchingRates ? 'animate-spin text-amber-600 dark:text-amber-400' : ''}`} />
              <span>{isFetchingRates ? 'جاري جلب الأسعار...' : 'تحديث الأسعار لحظياً ⚡'}</span>
            </button>

            <button
              onClick={() => handleOpenAdd(activeAssetType)}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{activeAssetType === 'gold' ? 'إضافة ذهب / سبائك' : 'إضافة عملة أجنبية'}</span>
            </button>
          </div>
        </div>

        {/* Breakdown Stats */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="p-3.5 bg-amber-50/50 dark:bg-[#181f2c] border border-amber-200/60 dark:border-white/[0.04] rounded-2xl">
            <span className="text-[11px] text-amber-700 dark:text-amber-400 block font-semibold mb-1 flex items-center gap-1">
              <Coins className="w-3.5 h-3.5" />
              إجمالي قيمة الذهب
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalGoldValue, settings.currency, isPrivacyMode)}
            </span>
          </div>

          <div className="p-3.5 bg-emerald-50/50 dark:bg-[#181f2c] border border-emerald-200/60 dark:border-white/[0.04] rounded-2xl">
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block font-semibold mb-1 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" />
              إجمالي العملات الأجنبية
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalCurrenciesValue, settings.currency, isPrivacyMode)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sub Tabs Navigation */}
      <div className="flex items-center gap-2 bg-slate-200/70 dark:bg-[#121721] p-1.5 rounded-2xl border border-slate-200/90 dark:border-white/[0.07]">
        <button
          onClick={() => setActiveAssetType('gold')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeAssetType === 'gold'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          الذهب والسبائك ({assets.filter((a) => a.type === 'gold').length})
        </button>
        <button
          onClick={() => setActiveAssetType('currency')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeAssetType === 'currency'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          العملات الأجنبية ({assets.filter((a) => a.type === 'currency').length})
        </button>
      </div>

      {/* 3. Assets Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {filteredAssets.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white dark:bg-[#121721] rounded-3xl border border-slate-200/90 dark:border-white/[0.07] p-6 text-slate-500 dark:text-slate-400 text-xs shadow-xs">
            <Coins className="w-8 h-8 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
            <p>لا توجد أصول مسجلة في هذا القسم حتى الآن. اضغط على الزر بالأعلى للبدء!</p>
          </div>
        ) : (
          filteredAssets.map((asset) => {
            const totalVal = asset.quantity * asset.unitPriceEGP;
            const buyTotal = asset.buyPriceEGP ? asset.quantity * asset.buyPriceEGP : null;
            const profitLoss = buyTotal !== null ? totalVal - buyTotal : null;

            return (
              <div
                key={asset.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                        asset.type === 'gold'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {asset.type === 'gold' ? <Coins className="w-5 h-5" /> : <DollarSign className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">{asset.name}</h4>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                        {asset.type === 'gold' ? `${asset.quantity} جرام` : `${asset.quantity} ${asset.purityOrCode}`}
                        {' • '}
                        سعر اليوم: {asset.unitPriceEGP} ج.م
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (confirm(`هل أنت متأكد من حذف ${asset.name}؟`)) {
                        deleteAsset(asset.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-white/[0.04] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/70 dark:border-white/[0.04] flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">القيمة الإجمالية الحالية:</span>
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {formatCurrency(totalVal, settings.currency, isPrivacyMode)}
                  </span>
                </div>

                {profitLoss !== null && (
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-slate-500 dark:text-slate-400">المكسب / الخسارة التقديرية:</span>
                    <span
                      className={`font-black flex items-center gap-1 ${
                        profitLoss >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      {profitLoss >= 0 ? '+' : ''}
                      {formatCurrency(profitLoss, settings.currency, isPrivacyMode)}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 4. Add Asset Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={formType === 'gold' ? 'إضافة ذهب وسبائك' : 'إضافة عملة أجنبية'}
        subtitle="حدد الكمية وسعر الصرف لحساب قيمتها ضمن صافي ثروتك"
      >
        <form onSubmit={handleCreateAsset} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">النوع / الصنف</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(formType === 'gold' ? goldPresets : currencyPresets).map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setFormName(p.name);
                    setFormPurity('purity' in p ? p.purity : p.code);
                    setFormUnitPrice(p.defaultPrice);
                  }}
                  className={`text-[11px] px-2.5 py-1 rounded-xl border font-bold transition-all ${
                    formName === p.name
                      ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                      : 'bg-slate-100 dark:bg-[#181f2c] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.06] hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-amber-500 rounded-2xl px-3.5 py-2 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {formType === 'gold' ? 'الكمية (بالجرام)' : 'المبلغ بالعملة الأجنبية'}
              </label>
              <input
                type="number"
                step="any"
                value={formQuantity}
                onChange={(e) => setFormQuantity(e.target.value)}
                placeholder={formType === 'gold' ? '10' : '500'}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-amber-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {formType === 'gold' ? 'سعر الجرام اليوم (ج.م)' : 'سعر الصرف اليوم (ج.م)'}
              </label>
              <input
                type="number"
                step="any"
                value={formUnitPrice}
                onChange={(e) => setFormUnitPrice(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-amber-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              سعر الشراء للوحدة (اختياري لحساب الربح)
            </label>
            <input
              type="number"
              step="any"
              value={formBuyPrice}
              onChange={(e) => setFormBuyPrice(e.target.value)}
              placeholder="مثلاً: 3800"
              className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-2xl text-xs transition-all active:scale-95 shadow-sm"
          >
            حفظ الأصل المالي
          </button>
        </form>
      </Modal>

      {/* Live Rates Review and Update Modal */}
      <Modal
        isOpen={isRatesModalOpen}
        onClose={() => setIsRatesModalOpen(false)}
        title="تحديث أسعار الذهب والعملات لحظياً ⚡"
        subtitle={
          marketSnapshot?.isLive
            ? `تم جلب أحدث الأسعار بنجاح (الساعة ${marketSnapshot.timestamp}). يمكنك تعديل أي سعر قبل التطبيق:`
            : 'الأسعار التقديرية الحالية. يمكنك تعديلها لتطابق سعر الصاغة لديك:'
        }
      >
        <form onSubmit={handleApplyRates} className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-black text-amber-600 dark:text-amber-400 border-b border-slate-200 dark:border-slate-800 pb-1">
              <Coins className="w-4 h-4" />
              <span>أسعار جرام الذهب (ج.م):</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">عيار 24 (سبائك)</label>
                <input
                  type="number"
                  step="any"
                  value={rateGold24}
                  onChange={(e) => setRateGold24(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-amber-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">عيار 21 (شائع)</label>
                <input
                  type="number"
                  step="any"
                  value={rateGold21}
                  onChange={(e) => setRateGold21(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-amber-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">عيار 18</label>
                <input
                  type="number"
                  step="any"
                  value={rateGold18}
                  onChange={(e) => setRateGold18(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-amber-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-black text-emerald-600 dark:text-emerald-400 border-b border-slate-200 dark:border-slate-800 pb-1">
              <DollarSign className="w-4 h-4" />
              <span>أسعار صرف العملات مقابل الجنيه (ج.م):</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">الدولار ($ USD)</label>
                <input
                  type="number"
                  step="any"
                  value={rateUSD}
                  onChange={(e) => setRateUSD(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">اليورو (€ EUR)</label>
                <input
                  type="number"
                  step="any"
                  value={rateEUR}
                  onChange={(e) => setRateEUR(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">الريال (SAR)</label>
                <input
                  type="number"
                  step="any"
                  value={rateSAR}
                  onChange={(e) => setRateSAR(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">الدرهم (AED)</label>
                <input
                  type="number"
                  step="any"
                  value={rateAED}
                  onChange={(e) => setRateAED(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-500 dark:text-slate-400 block mb-1">الدينار (KWD)</label>
                <input
                  type="number"
                  step="any"
                  value={rateKWD}
                  onChange={(e) => setRateKWD(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-xl text-xs transition-all active:scale-95 shadow-md"
            >
              تطبيق وتحديث كافة أصول المحفظة الآن ⚡
            </button>
            <button
              type="button"
              onClick={() => setIsRatesModalOpen(false)}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition-colors"
            >
              إلغاء
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
