import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  Landmark, 
  MapPin, 
  Calendar, 
  Users, 
  Send, 
  Eye, 
  CheckCircle2, 
  Loader2, 
  ShieldCheck,
  IndianRupee,
  FileText
} from 'lucide-react';
import { demandService } from '../../services/demandService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { Modal } from '../../components/Modal';
import { QualityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const BulkDemand = () => {
  const { showToast } = useToast();
  const { user, t } = useAuth();
  const [demands, setDemands] = useState([]);
  const [activeTab, setActiveTab] = useState('exporter'); // 'exporter' | 'government'
  const [loading, setLoading] = useState(true);

  // Private farmer responses tracked for current farmer
  const [myResponses, setMyResponses] = useState(() => {
    try {
      const saved = localStorage.getItem('kisan_farmer_bulk_responses');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  // Modals
  const [viewDetailModal, setViewDetailModal] = useState(null);
  const [respondModal, setRespondModal] = useState(null);
  const [submittingResponse, setSubmittingResponse] = useState(false);

  // Response Form
  const [responseForm, setResponseForm] = useState({
    offeredQuantity: '',
    offeredPrice: '',
    notes: ''
  });

  const loadDemands = () => {
    setLoading(true);
    demandService.getDemands({ role: 'farmer', farmerId: user?.id || 'f-101' })
      .then(res => setDemands(res))
      .catch(err => console.error("Error loading bulk demands", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDemands();
  }, []);

  const openRespondModal = (demand) => {
    setRespondModal(demand);
    const existing = myResponses[demand.id] || demand.myResponse;
    setResponseForm({
      offeredQuantity: existing?.offeredQuantity || demand.minQuantity || 5,
      offeredPrice: existing?.offeredPrice || demand.targetPrice,
      notes: existing?.notes || "High quality export/storage graded harvest ready for farm gate pickup."
    });
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    if (!respondModal) return;
    setSubmittingResponse(true);

    try {
      const payload = {
        farmerId: user?.id || "f-101",
        farmerName: user?.name || "Rameshwar Patil",
        village: user?.village || "Pimpalgaon Baswant, Nashik",
        offeredQuantity: Number(responseForm.offeredQuantity),
        offeredPrice: Number(responseForm.offeredPrice),
        notes: responseForm.notes
      };

      await demandService.respondToDemand(respondModal.id, payload);

      const submitted = {
        ...payload,
        unit: respondModal.unit,
        priceUnit: respondModal.priceUnit,
        dateSubmitted: new Date().toISOString(),
        status: "Under Buyer Review"
      };

      const updated = { ...myResponses, [respondModal.id]: submitted };
      setMyResponses(updated);
      try {
        localStorage.setItem('kisan_farmer_bulk_responses', JSON.stringify(updated));
      } catch (err) {}

      // Update response count locally
      setDemands(prev =>
        prev.map(d =>
          d.id === respondModal.id
            ? { ...d, responsesCount: (d.responsesCount || 0) + 1, myResponse: submitted }
            : d
        )
      );

      showToast("Quotation submitted privately ✓ — Buyer notified");
      setRespondModal(null);
    } catch (err) {
      showToast("Failed to send response", "error");
    } finally {
      setSubmittingResponse(false);
    }
  };

  const filteredDemands = demands.filter(d => d.type === activeTab);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>Institutional Contract Procurement</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          {t('bulkDemandTitle', 'Institutional Bulk Demands')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('bulkDemandSubtitle', 'Verified procurement tenders from licensed exporters and food processing enterprises.')}
        </p>
      </div>

      {/* Two Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('exporter')}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'exporter'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Exporter Demand ({demands.filter(d => d.type === 'exporter').length})</span>
        </button>

        <button
          onClick={() => setActiveTab('government')}
          className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'government'
              ? 'border-green-600 text-green-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Landmark className="w-4 h-4" />
          <span>Government Procurement ({demands.filter(d => d.type === 'government').length})</span>
        </button>
      </div>

      {/* Demand Cards Grid (2 Columns) */}
      {loading ? (
        <LoadingSpinner text="Fetching active procurement demands..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDemands.map((demand) => (
            <div
              key={demand.id}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow p-6 flex flex-col justify-between"
            >
              <div>
                {/* Top Row: Buyer Name & Badge */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-gray-900">{demand.buyerName}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{demand.preferredDistrict}, {demand.preferredState}</span>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                    demand.badgeColor === 'green'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {demand.buyerType}
                  </span>
                </div>

                {/* Crop & Quantity Row */}
                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 my-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-gray-500 font-semibold uppercase">Required Crop</span>
                      <p className="text-base font-black text-gray-900">{demand.crop}</p>
                    </div>
                    <QualityBadge grade={demand.qualityGrade} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-200/60 text-xs">
                    <div>
                      <span className="text-gray-400">Total Volume:</span>
                      <p className="font-bold text-gray-900 text-sm">{demand.requiredQuantity} {demand.unit}</p>
                    </div>
                    <div>
                      <span className="text-gray-400">Offered Price:</span>
                      <p className="font-bold text-green-700 text-sm">
                        {formatPrice(demand.targetPrice)}/{demand.priceUnit}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Meta details */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>Deadline: <strong className="text-gray-700">{formatDate(demand.deadline)}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100 text-gray-700 font-semibold" title="Bids are sealed and confidential">
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>{demand.responsesCount || 0} Quotes (Private)</span>
                  </div>
                </div>

                {/* Farmer's submitted status indicator */}
                {(myResponses[demand.id] || demand.myResponse) && (
                  <div className="mb-3 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>
                        Your Quote: {(myResponses[demand.id] || demand.myResponse).offeredQuantity} {(myResponses[demand.id] || demand.myResponse).unit || demand.unit} @ {formatPrice((myResponses[demand.id] || demand.myResponse).offeredPrice)}
                      </span>
                    </div>
                    <span className="text-[10px] uppercase font-bold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full">
                      Under Review
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <button
                  onClick={() => setViewDetailModal(demand)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Details</span>
                </button>

                <button
                  onClick={() => openRespondModal(demand)}
                  className={`flex-1 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs ${
                    (myResponses[demand.id] || demand.myResponse)
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{(myResponses[demand.id] || demand.myResponse) ? 'Update Quote' : 'Accept & Respond'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          View Details Modal (Confidential Sealed Bidding)
      ───────────────────────────────────────────────────────────── */}
      <Modal
        isOpen={Boolean(viewDetailModal)}
        onClose={() => setViewDetailModal(null)}
        title="Procurement Demand Specification"
        maxWidth="max-w-2xl"
      >
        {viewDetailModal && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h4 className="font-extrabold text-gray-900 text-lg">{viewDetailModal.buyerName}</h4>
                <p className="text-xs text-gray-500">Requirement ID: {viewDetailModal.id}</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                {viewDetailModal.buyerType}
              </span>
            </div>

            <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl text-xs border border-gray-100">
              {viewDetailModal.description}
            </p>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-400 font-semibold">Crop & Grade</span>
                <p className="font-bold text-gray-900 mt-0.5">{viewDetailModal.crop} (Grade {viewDetailModal.qualityGrade})</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-400 font-semibold">Total Target</span>
                <p className="font-bold text-gray-900 mt-0.5">{viewDetailModal.requiredQuantity} {viewDetailModal.unit}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-400 font-semibold">Purchase Price</span>
                <p className="font-bold text-green-700 mt-0.5">{formatPrice(viewDetailModal.targetPrice)}/{viewDetailModal.priceUnit}</p>
              </div>
            </div>

            {/* 100% Confidential Sealed Bidding Guarantee Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/90 to-emerald-50/90 border border-blue-200/70 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-600 text-white shrink-0 mt-0.5 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h5 className="font-bold text-gray-900 text-sm">Confidential Sealed Bidding</h5>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                      100% Protected
                    </span>
                  </div>
                  <p className="text-gray-600 mt-1 leading-relaxed text-xs">
                    To prevent predatory price undercutting and protect fair remuneration, individual farmer quotations are strictly confidential. Neither other farmers nor public visitors can see your prices or bids. Only the verified institutional buyer (<strong className="text-gray-800">{viewDetailModal.buyerName}</strong>) can evaluate quotes.
                  </p>
                </div>
              </div>
            </div>

            {/* Farmer's Own Submitted Quote or Empty Prompt */}
            {(() => {
              const myResp = myResponses[viewDetailModal.id] || viewDetailModal.myResponse;
              if (myResp) {
                return (
                  <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 text-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-gray-900 text-sm">Your Private Quotation</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {myResp.status || 'Under Buyer Review'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="p-3 rounded-lg bg-white border border-emerald-100 shadow-xs">
                        <span className="text-gray-400 text-[11px] block">Offered Volume</span>
                        <span className="font-bold text-gray-900 text-sm">{myResp.offeredQuantity} {myResp.unit || viewDetailModal.unit}</span>
                      </div>
                      <div className="p-3 rounded-lg bg-white border border-emerald-100 shadow-xs">
                        <span className="text-gray-400 text-[11px] block">Offered Price</span>
                        <span className="font-bold text-emerald-700 text-sm">{formatPrice(myResp.offeredPrice)}/{myResp.priceUnit || viewDetailModal.priceUnit}</span>
                      </div>
                    </div>

                    {myResp.notes && (
                      <p className="text-gray-600 italic bg-white p-3 rounded-lg border border-emerald-100 text-xs">
                        "{myResp.notes}"
                      </p>
                    )}
                  </div>
                );
              }

              return (
                <div className="p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50/60 text-xs text-center text-gray-500">
                  <p className="font-medium text-gray-700">You haven't submitted a quotation for this procurement order yet.</p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    {viewDetailModal.responsesCount || 0} quotes received from other farmers (stored confidentially).
                  </p>
                </div>
              );
            })()}

            <div className="pt-2 flex justify-end gap-2.5">
              <button
                onClick={() => setViewDetailModal(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold text-xs transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const target = viewDetailModal;
                  setViewDetailModal(null);
                  openRespondModal(target);
                }}
                className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {(myResponses[viewDetailModal.id] || viewDetailModal.myResponse)
                    ? 'Update My Quotation'
                    : 'Submit Private Quotation'}
                </span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ─────────────────────────────────────────────────────────────
          Accept & Respond Modal
      ───────────────────────────────────────────────────────────── */}
      <Modal
        isOpen={Boolean(respondModal)}
        onClose={() => setRespondModal(null)}
        title="Submit Supply Response"
      >
        {respondModal && (
          <form onSubmit={handleSendResponse} className="space-y-4 text-sm">
            <div className="p-3 bg-green-50/70 border border-green-200 rounded-xl text-xs text-green-900">
              Responding to: <strong className="font-bold">{respondModal.buyerName}</strong> for{' '}
              <strong>{respondModal.crop}</strong>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Your Available Volume ({respondModal.unit}) *
                </label>
                <input
                  type="number"
                  min="1"
                  max={respondModal.requiredQuantity}
                  value={responseForm.offeredQuantity}
                  onChange={(e) => setResponseForm(prev => ({ ...prev, offeredQuantity: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Offered Price (₹/{respondModal.priceUnit}) *
                </label>
                <input
                  type="number"
                  value={responseForm.offeredPrice}
                  onChange={(e) => setResponseForm(prev => ({ ...prev, offeredPrice: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm font-semibold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Harvest Condition / Dispatch Notes
              </label>
              <textarea
                rows={3}
                value={responseForm.notes}
                onChange={(e) => setResponseForm(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submittingResponse}
              className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-green-600/20"
            >
              {submittingResponse ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Offer...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Send Response to Buyer</span>
                </>
              )}
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};
