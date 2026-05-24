// Finance Hub — shared types for the intake form.
// These describe the schema (what to ask) and the profile data model (what the
// user answers). The data model is what eventually hands off to real data logic.

export type FieldType =
  | 'text'
  | 'longtext'
  | 'integer'
  | 'number'
  | 'currency'
  | 'percent'
  | 'date'
  | 'bool'
  | 'single'
  | 'multi'
  | 'scale'
  | 'group';

// A primitive answer for a single (non-group) field.
export type ScalarValue = string | number | boolean | string[];

// One row of a repeatable group (e.g. a single debt).
export type GroupRow = Record<string, ScalarValue | undefined>;

// Any field's stored value.
export type FieldValue = ScalarValue | GroupRow[] | undefined;

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  /** Shows an "Optional" tag and excludes the field from completion checks. */
  optional?: boolean;
  /** Small helper line shown under the label. */
  helper?: string;
  /** Choices for `single` / `multi`. */
  options?: string[];
  /** Low/high anchor labels for `scale`. */
  anchors?: [string, string];
  /** Only render this field when another field in the section equals a value. */
  conditional?: { field: string; equals: ScalarValue };
  /** Sub-fields for `group`. */
  fields?: FieldDef[];
  /** Button label for adding a `group` row. */
  addLabel?: string;
}

export interface SectionDef {
  id: string;
  title: string;
  subtitle?: string;
  /** Optional/sensitive sections can be skipped; skipped counts as complete. */
  skippable?: boolean;
  fields: FieldDef[];
}

/** All answers for one section, keyed by field name. */
export type SectionData = Record<string, FieldValue>;

/** The full intake profile: section id -> section answers. */
export type ProfileData = Record<string, SectionData>;

/** Which skippable sections the user has chosen to skip. */
export type SkipState = Record<string, boolean>;
