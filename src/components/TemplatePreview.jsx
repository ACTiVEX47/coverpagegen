import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import outrLogo from '../assets/images/outr_logo.png';
import scissorsImg from '../assets/images/scissors.png';
import { DOC_TYPES, TEMPLATES, formatDate, formatTime } from '../utils/cover';

const PAGE_W = 600;
// With a tear line the cover is the top part of the sheet; without one it fills the whole A4 page.
const PAGE_H_TEAR = 750;
const PAGE_H_FULL = 848; // 600 x 848 = A4 ratio

/**
 * Fits the fixed-size 600x750 page into whatever space the preview area has.
 * On desktop the preview is height-limited too, so the whole page is always visible.
 */
function usePreviewScale(pageH) {
  const stageRef = useRef(null);
  const [scale, setScale] = useState(0.5);

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    const desktop = window.matchMedia('(min-width: 1024px)');

    const compute = () => {
      const cs = getComputedStyle(el);
      const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      let s = (el.clientWidth - padX) / PAGE_W;
      if (desktop.matches) s = Math.min(s, (el.clientHeight - padY) / pageH);
      if (Number.isFinite(s) && s > 0) setScale(Math.min(1, Math.max(0.2, s)));
    };

    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    window.addEventListener('resize', compute);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [pageH]);

  return [stageRef, scale];
}

const getDepartmentName = (school) => {
  if (!school) return 'School of';
  const lower = school.toLowerCase();
  if (lower.includes('biotechnology') || lower.includes('textile')) return `${school} Department`;
  return `School of ${school}`;
};

const Blank = ({ wide }) => <span className={`blank ${wide ? 'wide' : ''}`} />;

const TemplatePreview = ({ formData, toggles, docType, activeTab, setActiveTab, templateRef }) => {
  const pageH = toggles.tearLine ? PAGE_H_TEAR : PAGE_H_FULL;
  const [stageRef, scale] = usePreviewScale(pageH);
  const type = DOC_TYPES[docType];
  const tabIndex = Math.max(0, TEMPLATES.findIndex(t => t.id === activeTab));

  const dateText = formatDate(formData.submitDate);
  const timeText = formatTime(formData.submitTime);
  const hasSubmission = toggles.dateActive || toggles.timeActive;

  const renderDateRow = (label = 'DATE') => toggles.dateActive ? (
    <h5>{label}: {dateText ? <span>{dateText}</span> : <Blank wide />}</h5>
  ) : null;

  const renderTimeRow = () => toggles.timeActive ? (
    <h5>TIME: {timeText ? <span>{timeText}</span> : <Blank />}</h5>
  ) : null;

  const renderByRows = () => (
    <>
      <h5>NAME: <span>{formData.name}</span></h5>
      <h5>REGD NO: <span>{formData.reg}</span></h5>
      <h5>DEPT: <span>{formData.branch}</span></h5>
      <h5>SEM: <span>{formData.semester}</span></h5>
      {toggles.secActive && <h5>SEC: <span>{formData.section}</span></h5>}
      {toggles.groupActive && <h5>GROUP: <span>{formData.group}</span></h5>}
      {toggles.subGroupActive && <h5>SUB-GROUP: <span>{formData.subGroup}</span></h5>}
    </>
  );

  const renderToRows = () => (
    <>
      <h5>{formData.teacher1}</h5>
      <h5>{formData.teacher2}</h5>
    </>
  );

  /** One centred line under the two boxes (templates 1 and 3) */
  const renderSubmissionLine = () => hasSubmission ? (
    <div className="submission-line">
      {toggles.dateActive && (
        <span>DATE OF SUBMISSION: {dateText ? <b>{dateText}</b> : <Blank wide />}</span>
      )}
      {toggles.timeActive && (
        <span>TIME: {timeText ? <b>{timeText}</b> : <Blank />}</span>
      )}
    </div>
  ) : null;

  const renderInfo = () => {
    switch (activeTab) {
      case 'tab-2':
        return (
          <div className="info info-list">
            <div className="by-list">
              <h4>SUBMITTED BY: -</h4>
              {renderByRows()}
              {renderDateRow()}
              {renderTimeRow()}
            </div>
          </div>
        );
      case 'tab-3':
        return (
          <div className="info">
            <div className="info-boxes">
              <div className="info-box open">
                <h4>SUBMITTED TO: -</h4>
                {renderToRows()}
              </div>
              <div className="info-box open">
                <h4>SUBMITTED BY: -</h4>
                {renderByRows()}
              </div>
            </div>
            {renderSubmissionLine()}
          </div>
        );
      case 'tab-4':
        return (
          <div className="info split">
            <div className="split-col">
              <h4>Submitted To:</h4>
              {renderToRows()}
              {hasSubmission && (
                <div className="split-submission">
                  {renderDateRow()}
                  {renderTimeRow()}
                </div>
              )}
            </div>
            <div className="split-col">
              <h4>Submitted By:</h4>
              {renderByRows()}
            </div>
          </div>
        );
      case 'tab-1':
      default:
        return (
          <div className="info">
            <div className="info-boxes">
              <div className="info-box filled">
                <h4>SUBMITTED TO: -</h4>
                {renderToRows()}
              </div>
              <div className="info-box filled">
                <h4>SUBMITTED BY: -</h4>
                {renderByRows()}
              </div>
            </div>
            {renderSubmissionLine()}
          </div>
        );
    }
  };

  return (
    <div className="preview">
      <div className="template-picker" role="tablist" aria-label="Choose a template">
        {TEMPLATES.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
            title={`Template ${idx + 1}: ${t.name}`}
          >
            <span className="tab-num">{idx + 1}</span>
            <span className="tab-name">{t.name}</span>
          </button>
        ))}
      </div>

      <div className="preview-stage" ref={stageRef}>
        <div className="page-slot" style={{ width: PAGE_W * scale, height: pageH * scale }}>
          <div className="page-scaler" style={{ height: pageH, transform: `scale(${scale})` }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                className={`template-wrapper tpl-${tabIndex + 1} ${toggles.tearLine ? 'has-tear' : 'full'}`}
                style={{ height: pageH }}
                ref={templateRef}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <div className="template-border">
                  <h3 className="university">
                    ODISHA UNIVERSITY OF <br />TECHNOLOGY AND RESEARCH
                  </h3>
                  <h3 className="location">BHUBANESWAR</h3>
                  <h3 className="department">{getDepartmentName(formData.school)}</h3>

                  <img src={outrLogo} alt="University logo" className="uni-logo" />

                  <div className="doc-heading">
                    {docType === 'lab' ? (
                      <h2 className="doc-title lab">
                        {formData.lab && <>{formData.lab}<br /></>}
                        {type.title}
                      </h2>
                    ) : (
                      <>
                        <h2 className="doc-title">{type.title}</h2>
                        {formData.lab && <p className="doc-subject">{formData.lab}</p>}
                      </>
                    )}
                    {formData.subjectCode && <p className="doc-code">Subject Code: {formData.subjectCode}</p>}
                  </div>

                  {renderInfo()}
                </div>

                {toggles.tearLine && (
                  <div className="tear-line-container">
                    <div className="tear-line" />
                    <img src={scissorsImg} alt="" className="scissor-icon print-only" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatePreview;
