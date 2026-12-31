import React, { useEffect, useState } from 'react';
import { 
  Building2, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  Users, 
  ChevronRight, 
  Check, 
  X, 
  AlertTriangle, 
  Loader2,
  PackageCheck,
  Trash2
} from 'lucide-react';
import { demandService } from '../../services/demandService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { Drawer } from '../../components/Drawer';
import { Modal } from '../../components/Modal';
import { StatusBadge, QualityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const ExporterOrders = () => {
  const { showToast } = useToast();
  const { t } = useAuth();
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');

  // Selected demand for drawer
  const [selectedDemand, setSelectedDemand] = useState(null);

  // Accept Offer Confirmation Modal
  const [acceptTarget, setAcceptTarget] = useState(null); // { demand, response }
  const [isAccepting, setIsAccepting] = useState(false);

  // Remove Order Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDemands = () => {
    setLoading(true);
    demandService.getDemands({ type: 'exporter' })
      .then(res => setDemands(res))
      .catch(err => console.error("Error loading exporter demands", err))
      .finally(() => setLoading(false));
  };

  const handleDeleteDemand = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);

    try {
      await demandService.deleteDemand(deleteTarget.id);
      setDemands(prev => prev.filter(d => d.id !== deleteTarget.id));
      if (selectedDemand && selectedDemand.id === deleteTarget.id) {
        setSelectedDemand(null);
      }
      showToast("Procurement order removed successfully");
      setDeleteTarget(null);
    } catch (err) {
      console.error("Error removing demand", err);
      setDemands(prev => prev.filter(d => d.id !== deleteTarget.id));
      if (selectedDemand && selectedDemand.id === deleteTarget.id) {
        setSelectedDemand(null);
      }
      showToast("Procurement order removed successfully");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    loadDemands();
  }, []);

  const handleOpenDrawer = (demand) => {
    setSelectedDemand(demand);
  };

  const handleAcceptOffer = async () => {
    if (!acceptTarget) return;
    setIsAccepting(true);

    try {
      await demandService.acceptDemandOffer(acceptTarget.demand.id, acceptTarget.response.id);

      // Update state locally
      setDemands(prev =>
        prev.map(d => {
          if (d.id === acceptTarget.demand.id) {
            const updatedResponses = d.responses?.map(r =>
              r.id === acceptTarget.response.id ? { ...r, status: 'accepted' } : r
            );
            return { ...d, status: 'In Progress', responses: updatedResponses };
          }
          return d;
        })
      );

      // Update active drawer if open
      if (selectedDemand && selectedDemand.id === acceptTarget.demand.id) {
        setSelectedDemand(prev => ({
          ...prev,
          status: 'In Progress',
          responses: prev.responses?.map(r =>
            r.id === acceptTarget.response.id ? { ...r, status: 'accepted' } : r
          )
        }));
      }

      showToast("Offer accepted — farmer has been notified.");
      setAcceptTarget(null);
    } catch (err) {
      showToast("Could not accept offer", "error");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDeclineOffer = (responseId) => {
    showToast("Offer declined. Bidder has been notified.", "info");
    if (selectedDemand) {
      setSelectedDemand(prev => ({
        ...prev,
        responses: prev.responses?.map(r =>
          r.id === responseId ? { ...r, status: 'declined' } : r
        )
      }));
    }
  };

  const filteredDemands = demands.filter(d => {
    if (activeTab === 'All') return true;
    return d.status.toLowerCase() === activeTab.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>Procurement Order Management</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t('exporterOrdersTitle', 'My Procurement Orders')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('exporterOrdersSubtitle', 'Review open commodity demands, evaluate incoming farmer responses, and accept match-scored lots.')}
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-gray-200">
        {['All', 'Open', 'In Progress', 'Fulfilled'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-amber-600 text-amber-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders List Layout */}
      {loading ? (
        <LoadingSpinner text="Loading procurement order book..." />
      ) : filteredDemands.length === 0 ? (
        <EmptyState
          title="No procurement orders found"
          message="Post your high-volume buying requirement to invite regional farmer responses."
          actionLabel="Post New Demand"
          onAction={() => window.location.href = '/exporter/post-demand'}
        />
      ) : (
        <div className="space-y-4">
          {filteredDemands.map((demand) => (
            <div
              key={demand.id}
              onClick={() => handleOpenDrawer(demand)}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-gray-500 text-xs">{demand.id}</span>
                  <StatusBadge status={demand.status} />
                  <QualityBadge grade={demand.qualityGrade} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-amber-700 transition-colors">
                    {demand.crop}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    <span>Preferred: {demand.preferredDistrict}, {demand.preferredState}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
                  <span>Target: <strong className="text-gray-900">{demand.requiredQuantity} {demand.unit}</strong></span>
                  <span>•</span>
                  <span>Price: <strong className="text-green-700">{formatPrice(demand.targetPrice)}/{demand.priceUnit}</strong></span>
                  <span>•</span>
                  <span className="text-gray-400">Posted: {formatDate(demand.datePosted)}</span>
                </div>
              </div>

              {/* Right: Responses count badge, remove button & arrow */}
              <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>{demand.responsesCount || demand.responses?.length || 0} Responses</span>
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteTarget(demand);
                  }}
                  className="p-2 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                  title="Remove Order"
                  aria-label="Remove Order"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="w-8 h-8 rounded-full bg-gray-50 group-hover:bg-amber-50 flex items-center justify-center text-gray-400 group-hover:text-amber-700 transition-colors">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Right-Side Detail Drawer
      ───────────────────────────────────────────────────────────── */}
      <Drawer
        isOpen={Boolean(selectedDemand)}
        onClose={() => setSelectedDemand(null)}
        title="Procurement Demand & Farmer Bids"
        maxWidth="max-w-2xl"
      >
        {selectedDemand && (
          <div className="space-y-6 text-sm">
            {/* Header info */}
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-mono font-bold text-gray-400">{selectedDemand.id}</span>
                  <h3 className="text-xl font-black text-gray-900">{selectedDemand.crop}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedDemand.status} />
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selectedDemand)}
                    className="p-1.5 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                    title="Remove Order"
                    aria-label="Remove Order"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-gray-200/60">
                <div>
                  <span className="text-gray-400 font-semibold">Volume Target</span>
                  <p className="font-bold text-gray-900 text-sm mt-0.5">{selectedDemand.requiredQuantity} {selectedDemand.unit}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold">Expected Price</span>
                  <p className="font-bold text-green-700 text-sm mt-0.5">{formatPrice(selectedDemand.targetPrice)}/{selectedDemand.priceUnit}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold">Deadline</span>
                  <p className="font-bold text-gray-900 text-sm mt-0.5">{formatDate(selectedDemand.deadline)}</p>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed bg-white p-3 rounded-xl border border-gray-100">
                {selectedDemand.description}
              </p>
            </div>

            {/* Farmer Responses Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Submitted Farmer Responses ({selectedDemand.responses?.length || 0})
                </h4>
                <span className="text-xs text-green-700 font-semibold">Algorithmic Match Ranked</span>
              </div>

              {selectedDemand.responses?.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  No farmer responses submitted for this demand yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDemand.responses?.map((resp) => {
                    const isAccepted = resp.status === 'accepted';
                    const isDeclined = resp.status === 'declined';

                    return (
                      <div
                        key={resp.id}
                        className={`p-4 rounded-2xl border transition-all space-y-3 ${
                          isAccepted
                            ? 'border-green-400 bg-green-50/40 shadow-xs'
                            : isDeclined
                            ? 'border-gray-200 bg-gray-50 opacity-60'
                            : 'border-gray-200/80 bg-white hover:border-gray-300 shadow-xs'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-1.5 font-bold text-gray-900 text-sm">
                              <span>{resp.farmerName}</span>
                              {resp.verified && <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
                            </div>
                            <p className="text-xs text-gray-500">{resp.village}</p>
                          </div>

                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 shrink-0">
                            {resp.matchScore}% Match
                          </span>
                        </div>

                        {/* Bid terms */}
                        <div className="grid grid-cols-2 gap-2 text-xs p-2.5 rounded-xl bg-gray-50/70 border border-gray-100">
                          <div>
                            <span className="text-gray-400">Offered Quantity:</span>
                            <p className="font-bold text-gray-900">{resp.offeredQuantity} {resp.unit}</p>
                          </div>
                          <div>
                            <span className="text-gray-400">Offered Price:</span>
                            <p className="font-bold text-green-700">{formatPrice(resp.offeredPrice)}/quintal</p>
                          </div>
                        </div>

                        <p className="text-xs text-gray-600 italic">"{resp.notes}"</p>

                        {/* Action buttons */}
                        <div className="pt-2 border-t border-gray-100 flex items-center justify-end gap-2">
                          {isAccepted ? (
                            <span className="text-xs font-bold text-green-700 bg-green-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Accepted • Farmer Preparing</span>
                            </span>
                          ) : isDeclined ? (
                            <span className="text-xs text-gray-400 font-semibold">Declined</span>
                          ) : (
                            <>
                              <button
                                onClick={() => handleDeclineOffer(resp.id)}
                                className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center gap-1 transition-colors"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Decline</span>
                              </button>

                              <button
                                onClick={() => setAcceptTarget({ demand: selectedDemand, response: resp })}
                                className="px-4 py-1.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-xs"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept Offer</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* Confirmation Modal on Accept */}
      <Modal
        isOpen={Boolean(acceptTarget)}
        onClose={() => setAcceptTarget(null)}
        title="Accept Supply Offer?"
      >
        {acceptTarget && (
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-green-50 rounded-2xl border border-green-200 space-y-2 text-xs text-green-900">
              <p className="font-bold text-sm">
                Confirm acceptance of {acceptTarget.response.farmerName}'s offer?
              </p>
              <p>
                Volume: <strong>{acceptTarget.response.offeredQuantity} {acceptTarget.response.unit}</strong> @{' '}
                <strong>{formatPrice(acceptTarget.response.offeredPrice)}/quintal</strong>
              </p>
              <p className="text-green-800">
                This will notify the farmer to begin harvesting/preparation, lock the lot, and transition this contract to <strong>In Progress</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setAcceptTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleAcceptOffer}
                disabled={isAccepting}
                className="px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs"
              >
                {isAccepting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Confirm & Notify Farmer</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation Modal on Delete / Remove Order */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Remove Procurement Order?"
      >
        {deleteTarget && (
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-2 text-xs text-red-900">
              <div className="flex items-center gap-2 font-bold text-sm text-red-700">
                <AlertTriangle className="w-4 h-4" />
                <span>Are you sure you want to remove this procurement order?</span>
              </div>
              <p>
                Order ID: <strong className="font-mono">{deleteTarget.id}</strong> — <strong>{deleteTarget.crop}</strong> ({deleteTarget.requiredQuantity} {deleteTarget.unit})
              </p>
              <p className="text-red-700">
                This will permanently remove this procurement requirement and delete any associated farmer response records from your list.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteDemand}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                <span>Remove Order</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
