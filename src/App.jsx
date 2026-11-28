import React, { useState, useEffect, useRef } from 'react';
import { FaTrashAlt, FaDownload, FaPen, FaEye } from 'react-icons/fa';
import Navbar from './components/Navbar';
import FormSection from './components/FormSection';
import TemplatePreview from './components/TemplatePreview';
import ConfirmModal from './components/Modals/ConfirmModal';
import RatingModal from './components/Modals/RatingModal';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { DEFAULT_FORM, DEFAULT_TOGGLES, DOC_TYPES } from './utils/cover';
import './App.css';

function readSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [formData, setFormData] = useState(() => readSaved('labFormData', DEFAULT_FORM));
  const [toggles, setToggles] = useState(() => readSaved('labToggles', DEFAULT_TOGGLES));
  const [docType, setDocType] = useState(() => {
    const saved = localStorage.getItem('labDocType');
    return saved && DOC_TYPES[saved] ? saved : 'lab';
  });
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('labActiveTab') || 'tab-1');
  const [mobileView, setMobileView] = useState('edit');
  const [modals, setModals] = useState({ confirm: false, rating: false });
  const [downloading, setDownloading] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('labTheme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const templateRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('labTheme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('labFormData', JSON.stringify(formData)); }, [formData]);
  useEffect(() => { localStorage.setItem('labToggles', JSON.stringify(toggles)); }, [toggles]);
  useEffect(() => { localStorage.setItem('labActiveTab', activeTab); }, [activeTab]);
  useEffect(() => { localStorage.setItem('labDocType', docType); }, [docType]);

  const toggleTheme = () => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleToggle = (key) => {
    const turningOff = toggles[key];
    setToggles(prev => ({ ...prev, [key]: !prev[key] }));
    if (!turningOff) return;
    if (key === 'groupActive') setFormData(p => ({ ...p, group: '' }));
    if (key === 'subGroupActive') setFormData(p => ({ ...p, subGroup: '' }));
    if (key === 'secActive') setFormData(p => ({ ...p, section: '' }));
  };

  const resetForm = () => {
    setFormData(DEFAULT_FORM);
    setToggles(DEFAULT_TOGGLES);
    setModals(p => ({ ...p, confirm: false }));
    localStorage.removeItem('labFormData');
    localStorage.removeItem('labToggles');
  };

  const downloadPDF = async () => {
    if (!templateRef.current || downloading) return;
    setDownloading(true);

    try {
      // Render a full-size copy offscreen so the on-screen (scaled) preview never flickers
      const clone = templateRef.current.cloneNode(true);
      clone.style.position = 'fixed';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      clone.style.transform = 'none';
      clone.style.opacity = '1';
      clone.style.width = '600px';
      clone.style.height = toggles.tearLine ? '750px' : '848px';
      clone.style.zIndex = '-1';
      clone.classList.add('is-printing');
      document.body.appendChild(clone);

      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      const canvas = await html2canvas(clone, { scale: 3 });
      document.body.removeChild(clone);

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight);

      const firstName = formData.name.trim().split(' ')[0] || 'student';
      const subject = formData.lab.trim().split(' ')[0];
      const kind = docType === 'lab' ? (subject || 'lab') : docType;
      pdf.save(`${firstName}_${kind}_coverpage.pdf`);

      if (!localStorage.getItem('popupClosed')) {
        setTimeout(() => setModals(p => ({ ...p, rating: true })), 1200);
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="app">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <div className="view-switch" role="tablist" aria-label="Switch between editing and preview">
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'edit'}
          className={mobileView === 'edit' ? 'active' : ''}
          onClick={() => setMobileView('edit')}
        >
          <FaPen /> Details
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === 'preview'}
          className={mobileView === 'preview' ? 'active' : ''}
          onClick={() => setMobileView('preview')}
        >
          <FaEye /> Preview
        </button>
      </div>

      <main className="workspace" data-view={mobileView}>
        <FormSection
          formData={formData}
          toggles={toggles}
          docType={docType}
          setDocType={setDocType}
          setFormData={setFormData}
          handleInputChange={handleInputChange}
          handleToggle={handleToggle}
        />

        <div className="stage">
          <div className="preview-pane">
            <TemplatePreview
              formData={formData}
              toggles={toggles}
              docType={docType}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              templateRef={templateRef}
            />
          </div>

          <div className="actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModals(p => ({ ...p, confirm: true }))}
            >
              <FaTrashAlt /> <span>Clear all</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={downloadPDF} disabled={downloading}>
              <FaDownload /> <span>{downloading ? 'Preparing PDF…' : 'Download PDF'}</span>
            </button>
          </div>
        </div>
      </main>

      <ConfirmModal
        isOpen={modals.confirm}
        onConfirm={resetForm}
        onClose={() => setModals(p => ({ ...p, confirm: false }))}
      />
      <RatingModal
        isOpen={modals.rating}
        onClose={() => setModals(p => ({ ...p, rating: false }))}
      />
    </div>
  );
}

export default App;
