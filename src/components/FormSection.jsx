import React from 'react';
import { FaCut } from 'react-icons/fa';
import ComboBox from './ComboBox';
import { DOC_TYPES, todayISO } from '../utils/cover';

const SCHOOLS = [
  'Basic Science and Humanities',
  'Electronics Sciences',
  'Electrical Sciences',
  'Mechanical Sciences',
  'Computer Sciences',
  'Infrastructure and Planning',
  'Biotechnology Engineering',
  'Textile Engineering',
];

const BRANCHES = ['E&I', 'ECE', 'EE', 'ME', 'CE', 'CSE', 'IT', 'AIML&R', 'BT', 'TE'];
const SEMESTERS = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'];

/** A plain labelled field */
const Field = ({ id, label, children, className = '' }) => (
  <div className={`field ${className}`}>
    <label htmlFor={id} className="field-label">{label}</label>
    {children}
  </div>
);

/** A field with a checkbox in its label row: unchecked = left off the cover page */
const OptionalField = ({ label, checked, onToggle, hint, children, className = '' }) => (
  <div className={`field ${className}`}>
    <label className="check-label">
      <input type="checkbox" className="check" checked={checked} onChange={onToggle} />
      <span>{label}</span>
    </label>
    {children}
    {hint && checked && <p className="field-hint">{hint}</p>}
  </div>
);

const Card = ({ title, children }) => (
  <section className="card">
    <h2 className="card-title">{title}</h2>
    <div className="card-body">{children}</div>
  </section>
);

const FormSection = ({ formData, toggles, docType, setDocType, setFormData, handleInputChange, handleToggle }) => {
  const type = DOC_TYPES[docType];

  return (
    <div className="editor">
      <section className="card">
        <h2 className="card-title">Cover page for</h2>
        <div className="segmented" role="radiogroup" aria-label="Cover page type">
          {Object.entries(DOC_TYPES).map(([key, t]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={docType === key}
              className={docType === key ? 'active' : ''}
              onClick={() => setDocType(key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <Card title="Student">
        <Field id="name" label="Full name">
          <input className="glass-input" type="text" id="name" value={formData.name} onChange={handleInputChange} placeholder="Your name" autoComplete="name" />
        </Field>
        <Field id="reg" label="Registration no.">
          <input className="glass-input" type="text" id="reg" value={formData.reg} onChange={handleInputChange} placeholder="Your registration number" inputMode="numeric" />
        </Field>
      </Card>

      <Card title="Academic">
        <Field id="school" label="School of">
          <ComboBox id="school" value={formData.school} onChange={handleInputChange} placeholder="Select or type school" options={SCHOOLS} />
        </Field>

        <div className="row-2">
          <Field id="branch" label="Branch">
            <ComboBox id="branch" value={formData.branch} onChange={handleInputChange} placeholder="Branch" options={BRANCHES} />
          </Field>
          <Field id="semester" label="Semester">
            <ComboBox id="semester" value={formData.semester} onChange={handleInputChange} placeholder="Semester" options={SEMESTERS} />
          </Field>
        </div>

        <div className="row-3">
          <OptionalField id="section" label="Section" checked={toggles.secActive} onToggle={() => handleToggle('secActive')}>
            <ComboBox id="section" value={formData.section} onChange={handleInputChange} disabled={!toggles.secActive} placeholder="A" options={['A', 'B', 'C']} />
          </OptionalField>
          <OptionalField id="group" label="Group" checked={toggles.groupActive} onToggle={() => handleToggle('groupActive')}>
            <input className="glass-input" type="text" id="group" value={formData.group} onChange={handleInputChange} disabled={!toggles.groupActive} placeholder="A1" />
          </OptionalField>
          <OptionalField id="subGroup" label="Sub-group" checked={toggles.subGroupActive} onToggle={() => handleToggle('subGroupActive')}>
            <input className="glass-input" type="text" id="subGroup" value={formData.subGroup} onChange={handleInputChange} disabled={!toggles.subGroupActive} placeholder="1" />
          </OptionalField>
        </div>
      </Card>

      <Card title={docType === 'lab' ? 'Lab & teachers' : 'Subject & teachers'}>
        <Field id="lab" label={type.nameLabel}>
          <input className="glass-input" type="text" id="lab" value={formData.lab} onChange={handleInputChange} placeholder={type.namePlaceholder} />
        </Field>
        <Field id="subjectCode" label="Subject code (optional)">
          <input className="glass-input" type="text" id="subjectCode" value={formData.subjectCode} onChange={handleInputChange} placeholder="e.g. BH1423" autoCapitalize="characters" />
        </Field>
        <div className="row-2">
          <Field id="teacher1" label="Teacher 1">
            <input className="glass-input" type="text" id="teacher1" value={formData.teacher1} onChange={handleInputChange} placeholder="Teacher name" />
          </Field>
          <Field id="teacher2" label="Teacher 2">
            <input className="glass-input" type="text" id="teacher2" value={formData.teacher2} onChange={handleInputChange} placeholder="Teacher name" />
          </Field>
        </div>
      </Card>

      <Card title="Submission">
        <div className="row-submission">
          <OptionalField
            id="submitDate"
            label="Date of submission"
            checked={toggles.dateActive}
            onToggle={() => handleToggle('dateActive')}
            hint="Leave empty to print a blank line you can fill by hand."
          >
            <div className="input-with-action">
              <input className="glass-input" type="date" id="submitDate" value={formData.submitDate} onChange={handleInputChange} disabled={!toggles.dateActive} />
              <button
                type="button"
                className="mini-btn"
                disabled={!toggles.dateActive}
                onClick={() => setFormData(p => ({ ...p, submitDate: todayISO() }))}
              >
                Today
              </button>
            </div>
          </OptionalField>
          <OptionalField
            id="submitTime"
            label="Time"
            checked={toggles.timeActive}
            onToggle={() => handleToggle('timeActive')}
            hint="Leave empty to print a blank line."
          >
            <input className="glass-input" type="time" id="submitTime" value={formData.submitTime} onChange={handleInputChange} disabled={!toggles.timeActive} />
          </OptionalField>
        </div>

        <div className="field field-divided">
          <label className="check-label">
            <input type="checkbox" className="check" checked={toggles.tearLine} onChange={() => handleToggle('tearLine')} />
            <span className="with-icon"><FaCut style={{ transform: 'rotate(-45deg)' }} /> Tear line</span>
          </label>
          <p className="field-hint always">Adds a dashed cut line at the bottom of the downloaded PDF.</p>
        </div>
      </Card>
    </div>
  );
};

export default FormSection;
