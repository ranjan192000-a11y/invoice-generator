import React, { useState, useEffect } from 'react';
import { History, Save, Loader2, Trash2, ChevronDown, ChevronUp, Copy, Pencil, Database } from 'lucide-react';
import { getHistory, saveToHistory, deleteFromHistory, getHistoryEntry, updateHistoryEntry, isUsingMongo } from '../utils/historyStorage';

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return iso || '';
  }
}

export default function DocumentHistory({
  docType,
  company,
  invoice,
  agreement,
  timeline,
  leadSheet,
  onLoad,
  onSaveComplete,
}) {
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('recent'); // recent | oldest
  const [statusFilter, setStatusFilter] = useState('all'); // invoice only

  const refresh = () => {
    setLoading(true);
    getHistory(docType).then((list) => {
      setEntries(Array.isArray(list) ? list : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => {
    refresh();
  }, [docType]);

  const getCurrentData = () => {
    switch (docType) {
      case 'invoice': return invoice;
      case 'agreement': return agreement;
      case 'timeline': return timeline;
      case 'leadsheet': return leadSheet;
      default: return null;
    }
  };

  const getMetaForData = (data) => {
    if (!data) return {};
    if (docType === 'invoice') {
      const amount = (data.items || []).reduce(
        (sum, item) => sum + (Number(item.quantity || 0) * Number(item.price || 0)),
        0
      );
      return {
        clientName: data.clientName || '',
        status: data.status || '',
        amount,
        date: data.date || '',
      };
    }
    if (docType === 'agreement') {
      return {
        projectName: data.projectName || '',
        clientName: data.clientName || '',
        date: data.date || '',
      };
    }
    if (docType === 'timeline') {
      return {
        projectName: data.projectName || '',
        startDate: data.startDate || '',
        endDate: data.endDate || '',
      };
    }
    if (docType === 'leadsheet') {
      return {
        leadCount: (data.leads || []).length,
        firstLead: (data.leads && data.leads[0] && data.leads[0].name) || '',
      };
    }
    return {};
  };

  const getLabel = (data) => {
    if (!data) return 'Untitled';
    switch (docType) {
      case 'invoice': return `Invoice ${data.invoiceNumber || '—'}`;
      case 'agreement': return `Agreement ${data.agreementNumber || '—'} • ${data.projectName || '—'}`;
      case 'timeline': return `Timeline: ${data.projectName || '—'}`;
      case 'leadsheet': return `Lead sheet (${(data.leads || []).length} leads)`;
      default: return 'Saved document';
    }
  };

  const handleSave = async () => {
    const data = getCurrentData();
    if (!data) return;
    setSaving(true);
    try {
      const meta = getMetaForData(data);
      await saveToHistory(docType, {
        label: getLabel(data),
        company: { ...company },
        data: JSON.parse(JSON.stringify(data)),
        meta,
      });
      refresh();
      onSaveComplete?.();
    } catch (err) {
      console.warn('Save to history failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleLoad = async (id) => {
    try {
      const entry = await getHistoryEntry(docType, id);
      if (!entry) return;
      onLoad(entry.company, entry.data);
      setExpanded(false);
    } catch (err) {
      console.warn('Load from history failed:', err);
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteFromHistory(docType, id);
      refresh();
    } catch (err) {
      console.warn('Delete from history failed:', err);
    }
  };

  const handleRename = async (entry) => {
    const next = window.prompt('Rename saved record', entry.label || '');
    if (!next) return;
    const trimmed = next.trim();
    if (!trimmed || trimmed === entry.label) return;
    try {
      await updateHistoryEntry(docType, entry.id, { label: trimmed });
      refresh();
    } catch (err) {
      console.warn('Rename failed:', err);
    }
  };

  const handleDuplicate = async (entry) => {
    const meta = entry.meta || getMetaForData(entry.data);
    const baseLabel = entry.label || getLabel(entry.data);
    const copyLabel = `${baseLabel} (copy)`;
    try {
      await saveToHistory(docType, {
        label: copyLabel,
        company: { ...(entry.company || {}) },
        data: JSON.parse(JSON.stringify(entry.data || {})),
        meta,
      });
      refresh();
    } catch (err) {
      console.warn('Duplicate failed:', err);
    }
  };

  const getMetaForEntry = (entry) => entry.meta || getMetaForData(entry.data);

  const filteredEntries = (() => {
    const term = search.trim().toLowerCase();
    let list = entries.slice();

    if (docType === 'invoice' && statusFilter !== 'all') {
      list = list.filter((entry) => {
        const meta = getMetaForEntry(entry);
        const status = (meta.status || '').toLowerCase();
        if (statusFilter === 'paid') return status === 'paid';
        if (statusFilter === 'unpaid') return status === 'unpaid';
        return true;
      });
    }

    if (term) {
      list = list.filter((entry) => {
        const meta = getMetaForEntry(entry);
        const haystack = [
          entry.label,
          entry.savedAt,
          meta.clientName,
          meta.projectName,
          meta.status,
          meta.firstLead,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(term);
      });
    }

    list.sort((a, b) => {
      const da = new Date(a.savedAt).getTime();
      const db = new Date(b.savedAt).getTime();
      return sort === 'oldest' ? da - db : db - da;
    });

    return list;
  })();

  const count = entries.length;
  const docLabel =
    docType === 'invoice' ? 'Invoices' :
    docType === 'agreement' ? 'Agreements' :
    docType === 'timeline' ? 'Timelines' : 'Lead sheets';

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 text-left hover:bg-gray-50 transition-colors touch-ignore"
      >
        <span className="flex items-center gap-2 font-semibold text-gray-800 text-sm sm:text-base flex-wrap">
          <History size={18} className="sm:w-5 sm:h-5 text-emerald-600 shrink-0" />
          History — {docLabel}
          {count > 0 && (
            <span className="text-xs sm:text-sm font-normal text-gray-500">({count} saved)</span>
          )}
          {isUsingMongo() && (
            <span className="flex items-center gap-1 text-xs font-normal text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded" title="History stored in MongoDB">
              <Database size={12} /> MongoDB
            </span>
          )}
        </span>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>

      {expanded && (
        <div className="border-t border-gray-100 p-3 sm:p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs sm:text-sm font-medium hover:bg-emerald-700 disabled:opacity-60 touch-ignore"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save current to history
            </button>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-2 text-sm w-full sm:w-auto">
              {docType === 'invoice' && (
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full sm:w-auto px-2 py-2 sm:py-1.5 border border-gray-200 rounded-md text-xs bg-white touch-ignore"
                >
                  <option value="all">All statuses</option>
                  <option value="paid">Paid</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              )}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full sm:w-auto px-2 py-2 sm:py-1.5 border border-gray-200 rounded-md text-xs bg-white touch-ignore"
              >
                <option value="recent">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by label, client, project..."
                className="w-full sm:min-w-[160px] px-2 py-2 sm:py-1.5 border border-gray-200 rounded-md text-xs bg-white touch-ignore"
              />
          </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500 flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Loading history…
            </p>
          ) : entries.length === 0 ? (
            <p className="text-sm text-gray-500">No saved records yet. Save the current document to add one.</p>
          ) : (
            <ul className="space-y-2 max-h-56 sm:max-h-64 overflow-y-auto -mx-1 px-1">
              {filteredEntries.map((entry) => {
                const meta = getMetaForEntry(entry);
                const secondLine =
                  docType === 'invoice'
                    ? [
                        meta.clientName && `Client: ${meta.clientName}`,
                        meta.status && `Status: ${meta.status}`,
                        typeof meta.amount === 'number' && !Number.isNaN(meta.amount)
                          ? `Amount: ₹${meta.amount.toFixed(2)}`
                          : null,
                      ].filter(Boolean).join(' • ')
                    : docType === 'agreement'
                    ? [
                        meta.projectName && `Project: ${meta.projectName}`,
                        meta.clientName && `Client: ${meta.clientName}`,
                      ].filter(Boolean).join(' • ')
                    : docType === 'timeline'
                    ? [
                        meta.projectName && `Project: ${meta.projectName}`,
                        (meta.startDate || meta.endDate) &&
                          `Period: ${(meta.startDate || '—')} – ${(meta.endDate || '—')}`,
                      ].filter(Boolean).join(' • ')
                    : [
                        typeof meta.leadCount === 'number' && `Leads: ${meta.leadCount}`,
                        meta.firstLead && `First: ${meta.firstLead}`,
                      ].filter(Boolean).join(' • ');

                return (
                <li
                  key={entry.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-2 px-2 sm:px-3 rounded-lg bg-gray-50 border border-gray-100 hover:border-gray-200"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{entry.label}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {formatDate(entry.savedAt)}
                      {secondLine && <> • {secondLine}</>}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleLoad(entry.id)}
                      className="px-2 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded hover:bg-emerald-100 touch-ignore"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(entry)}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded"
                      title="Duplicate"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRename(entry)}
                      className="p-1.5 text-gray-400 hover:text-gray-700 rounded"
                      title="Rename"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => handleDelete(entry.id, e)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                      title="Remove from history"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
