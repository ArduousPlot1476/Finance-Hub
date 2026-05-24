// RepeatableGroup — add/remove rows for a `group` field. Each row is a sub-card
// laying its sub-fields out in a 2-column grid at >= 640px.

import { Plus, Trash2 } from 'lucide-react';
import { Field } from './Field';
import type { FieldDef, FieldValue, GroupRow, ScalarValue } from '../types';

interface RepeatableGroupProps {
  field: FieldDef;
  value: FieldValue;
  onChange: (value: GroupRow[]) => void;
  path?: string;
}

export function RepeatableGroup({ field, value, onChange, path }: RepeatableGroupProps) {
  const subFields = field.fields ?? [];
  const rows: GroupRow[] = Array.isArray(value) ? (value as GroupRow[]) : [];

  const addRow = () => {
    const newRow: GroupRow = {};
    subFields.forEach((f) => {
      newRow[f.name] = f.type === 'multi' ? [] : '';
    });
    onChange([...rows, newRow]);
  };

  const removeRow = (index: number) => {
    onChange(rows.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, fieldName: string, fieldValue: FieldValue) => {
    // Group sub-fields are never themselves groups, so the value is scalar.
    const scalar = fieldValue as ScalarValue | undefined;
    const updated = rows.map((row, i) =>
      i === index ? { ...row, [fieldName]: scalar } : row,
    );
    onChange(updated);
  };

  return (
    <div className="fh-group">
      <div className="fh-group-label-row">
        <label className="fh-field-label">
          {field.label}
          {field.optional && <span className="fh-field-optional">Optional</span>}
        </label>
      </div>

      <div className="fh-group-rows">
        {rows.length === 0 ? (
          <div className="fh-group-empty">
            No entries yet. Click "{field.addLabel ?? 'Add'}" to get started.
          </div>
        ) : (
          rows.map((row, index) => (
            <div key={index} className="fh-subcard">
              <div className="fh-subcard-header">
                <span className="fh-subcard-num">
                  {field.label} {index + 1}
                </span>
                <button
                  type="button"
                  className="fh-icon-btn"
                  onClick={() => removeRow(index)}
                  aria-label="Remove"
                >
                  <Trash2 aria-hidden="true" />
                </button>
              </div>
              <div className="fh-subcard-grid">
                {subFields.map((subField) => {
                  const fullWidth =
                    subField.type === 'longtext' ||
                    (subField.type === 'text' && subFields.length === 1);
                  return (
                    <div
                      key={subField.name}
                      className="fh-subcard-field"
                      data-full-width={fullWidth ? 'true' : 'false'}
                    >
                      <Field
                        field={subField}
                        value={row[subField.name]}
                        onChange={(v) => updateRow(index, subField.name, v)}
                        path={`${path ?? field.name}-${index}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      <button type="button" className="fh-btn fh-btn-secondary fh-btn-add" onClick={addRow}>
        <Plus aria-hidden="true" />
        {field.addLabel ?? 'Add'}
      </button>
    </div>
  );
}
