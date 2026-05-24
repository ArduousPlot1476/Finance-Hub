// Completion logic — a section is complete when every required (non-optional,
// currently-visible) field is answered. Skipped sections count as complete.

import type { FieldDef, SectionData, SectionDef } from '../types';

function isFieldVisible(field: FieldDef, sectionData: SectionData): boolean {
  if (!field.conditional) return true;
  return sectionData[field.conditional.field] === field.conditional.equals;
}

function isFieldAnswered(field: FieldDef, sectionData: SectionData): boolean {
  const value = sectionData[field.name];

  // Groups never block completion: adding rows is always opt-in here.
  if (field.type === 'group') return true;

  if (field.type === 'bool') return value === true || value === false;

  if (field.type === 'multi') return Array.isArray(value) && value.length > 0;

  return value !== undefined && value !== null && value !== '';
}

export function isSectionComplete(
  section: SectionDef,
  sectionData: SectionData,
  skipped: boolean,
): boolean {
  if (section.skippable && skipped) return true;

  const requiredFields = section.fields.filter(
    (f) => !f.optional && isFieldVisible(f, sectionData),
  );

  return requiredFields.every((f) => isFieldAnswered(f, sectionData));
}
