// Field — renders the right input for a field's type. Pure and presentational:
// the value and onChange come from the parent.

import { Check, Info } from 'lucide-react';
import type { FieldDef, FieldValue } from '../types';

interface FieldProps {
  field: FieldDef;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  /** Prefix for stable input ids inside nested groups. */
  path?: string;
}

export function Field({ field, value, onChange, path }: FieldProps) {
  const inputId = path ? `${path}-${field.name}` : field.name;

  return (
    <div className="fh-field" data-field-type={field.type} data-field-name={field.name}>
      <div className="fh-field-label-row">
        <label className="fh-field-label" htmlFor={inputId}>
          {field.label}
          {field.optional && <span className="fh-field-optional">Optional</span>}
        </label>
      </div>
      {field.helper && (
        <div className="fh-field-helper">
          <Info aria-hidden="true" />
          <span>{field.helper}</span>
        </div>
      )}
      <FieldInput field={field} value={value} onChange={onChange} inputId={inputId} />
    </div>
  );
}

interface FieldInputProps {
  field: FieldDef;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  inputId: string;
}

function FieldInput({ field, value, onChange, inputId }: FieldInputProps) {
  switch (field.type) {
    case 'text':
      return (
        <input
          id={inputId}
          type="text"
          className="fh-input"
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'longtext':
      return (
        <textarea
          id={inputId}
          className="fh-input fh-textarea"
          rows={3}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'integer':
      return (
        <input
          id={inputId}
          type="number"
          step="1"
          className="fh-input fh-input-num"
          value={(value ?? '') as number | string}
          onChange={(e) => onChange(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
        />
      );

    case 'number':
      return (
        <input
          id={inputId}
          type="number"
          step="0.01"
          className="fh-input fh-input-num"
          value={(value ?? '') as number | string}
          onChange={(e) => onChange(e.target.value === '' ? '' : parseFloat(e.target.value))}
        />
      );

    case 'currency':
      return (
        <div className="fh-input-wrap">
          <span className="fh-input-prefix">$</span>
          <input
            id={inputId}
            type="number"
            step="0.01"
            className="fh-input fh-input-num has-prefix"
            value={(value ?? '') as number | string}
            onChange={(e) => onChange(e.target.value === '' ? '' : parseFloat(e.target.value))}
            placeholder="0"
          />
        </div>
      );

    case 'percent':
      return (
        <div className="fh-input-wrap">
          <input
            id={inputId}
            type="number"
            step="0.1"
            className="fh-input fh-input-num has-suffix"
            value={(value ?? '') as number | string}
            onChange={(e) => onChange(e.target.value === '' ? '' : parseFloat(e.target.value))}
            placeholder="0"
          />
          <span className="fh-input-suffix">%</span>
        </div>
      );

    case 'date':
      return (
        <input
          id={inputId}
          type="date"
          className="fh-input"
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'bool':
      return (
        <div className="fh-toggle-group">
          <button
            type="button"
            className={`fh-toggle-btn ${value === true ? 'active' : ''}`}
            onClick={() => onChange(true)}
          >
            Yes
          </button>
          <button
            type="button"
            className={`fh-toggle-btn ${value === false ? 'active' : ''}`}
            onClick={() => onChange(false)}
          >
            No
          </button>
        </div>
      );

    case 'single':
      return (
        <div className="fh-chip-group">
          {field.options?.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`fh-chip ${value === opt ? 'active' : ''}`}
              onClick={() => onChange(opt)}
            >
              {opt}
            </button>
          ))}
        </div>
      );

    case 'multi': {
      const selected = (value as string[] | undefined) ?? [];
      return (
        <div className="fh-chip-group">
          {field.options?.map((opt) => {
            const isActive = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                className={`fh-chip ${isActive ? 'active' : ''}`}
                onClick={() =>
                  onChange(
                    isActive ? selected.filter((v) => v !== opt) : [...selected, opt],
                  )
                }
              >
                {isActive && <Check className="fh-chip-check" aria-hidden="true" />}
                {opt}
              </button>
            );
          })}
        </div>
      );
    }

    case 'scale':
      return (
        <div className="fh-scale-wrap">
          <div className="fh-scale-group">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className={`fh-scale-btn ${value === n ? 'active' : ''}`}
                onClick={() => onChange(n)}
              >
                {n}
              </button>
            ))}
          </div>
          {field.anchors && (
            <div className="fh-scale-labels">
              <span>{field.anchors[0]}</span>
              <span>{field.anchors[1]}</span>
            </div>
          )}
        </div>
      );

    default:
      return <div style={{ color: 'red' }}>Unknown field type: {field.type}</div>;
  }
}
