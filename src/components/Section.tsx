// Section — renders one section as a card: its fields, conditional visibility,
// and the optional "skip this section" control. Skip state is owned by the parent
// so it survives navigation between sections.

import { Info } from 'lucide-react';
import { Field } from './Field';
import { RepeatableGroup } from './RepeatableGroup';
import type { FieldDef, FieldValue, GroupRow, SectionData, SectionDef } from '../types';

interface SectionProps {
  section: SectionDef;
  sectionData: SectionData;
  onUpdateField: (fieldName: string, value: FieldValue) => void;
  skipped: boolean;
  onToggleSkip: (skipped: boolean) => void;
}

export function Section({
  section,
  sectionData,
  onUpdateField,
  skipped,
  onToggleSkip,
}: SectionProps) {
  const shouldShowField = (field: FieldDef): boolean => {
    if (!field.conditional) return true;
    return sectionData[field.conditional.field] === field.conditional.equals;
  };

  const visibleFields = section.fields.filter(shouldShowField);

  return (
    <div className="fh-card fh-section-card">
      <div className="fh-section-header">
        <h1 className="fh-section-title">{section.title}</h1>
        {section.subtitle && <p className="fh-section-subtitle">{section.subtitle}</p>}

        {section.skippable && (
          <label className="fh-skip-row">
            <input
              type="checkbox"
              checked={skipped}
              onChange={(e) => onToggleSkip(e.target.checked)}
            />
            Skip this section
          </label>
        )}
      </div>

      {skipped ? (
        <div className="fh-skip-notice">
          <Info aria-hidden="true" />
          <span>Section skipped. Uncheck above to fill it out.</span>
        </div>
      ) : (
        <div className="fh-section-fields">
          {visibleFields.map((field) =>
            field.type === 'group' ? (
              <RepeatableGroup
                key={field.name}
                field={field}
                value={sectionData[field.name]}
                onChange={(v: GroupRow[]) => onUpdateField(field.name, v)}
                path={`${section.id}-${field.name}`}
              />
            ) : (
              <Field
                key={field.name}
                field={field}
                value={sectionData[field.name]}
                onChange={(v) => onUpdateField(field.name, v)}
                path={section.id}
              />
            ),
          )}
        </div>
      )}
    </div>
  );
}
