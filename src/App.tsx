// IntakeApp — the onboarding intake screen. Owns the profile data, per-section
// skip state, navigation, progress, and auto-save. Persistence is a stub module.

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { SCHEMA } from './data/schema';
import { isSectionComplete } from './lib/completion';
import {
  clearProfile,
  loadProfile,
  loadSkipState,
  saveProfile,
  saveSkipState,
} from './lib/persistence';
import { Section } from './components/Section';
import { Review } from './components/Review';
import type { FieldValue, ProfileData, SkipState } from './types';

type SaveStatus = 'saving' | 'saved';

const REVIEW_INDEX = SCHEMA.length;

export function App() {
  const [data, setData] = useState<ProfileData>(() => loadProfile());
  const [skipState, setSkipState] = useState<SkipState>(() => loadSkipState());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');

  // Don't show "saving" on the very first render (nothing changed yet).
  const isFirstRender = useRef(true);

  // Auto-save (debounced). STUB persistence lives in lib/persistence.ts.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      saveProfile(data);
      saveSkipState(skipState);
      setSaveStatus('saved');
    }, 300);
    return () => clearTimeout(timer);
  }, [data, skipState]);

  const updateField = (sectionId: string, fieldName: string, value: FieldValue) => {
    setData((prev) => ({
      ...prev,
      [sectionId]: { ...prev[sectionId], [fieldName]: value },
    }));
  };

  const toggleSkip = (sectionId: string, skipped: boolean) => {
    setSkipState((prev) => ({ ...prev, [sectionId]: skipped }));
  };

  const goToSection = (index: number) => {
    setCurrentIndex(index);
    window.scrollTo(0, 0);
  };

  const handleReset = () => {
    clearProfile();
    setData({});
    setSkipState({});
    setSaveStatus('saved');
    goToSection(0);
  };

  const sectionComplete = (index: number): boolean => {
    const section = SCHEMA[index];
    return isSectionComplete(section, data[section.id] ?? {}, skipState[section.id] ?? false);
  };

  const completedCount = SCHEMA.filter((_, i) => sectionComplete(i)).length;
  const progressPercent = Math.round((completedCount / SCHEMA.length) * 100);

  const isReviewScreen = currentIndex === REVIEW_INDEX;
  const isLastContentSection = currentIndex === SCHEMA.length - 1;
  const canGoBack = currentIndex > 0;

  const currentSection = SCHEMA[currentIndex];

  return (
    <div className="fh-app">
      <header className="fh-header">
        <div className="fh-header-inner">
          <div className="fh-header-titles">
            <div>
              <h1 className="fh-app-title">Finance Hub — Intake</h1>
              <p className="fh-app-subtitle">Create your financial profile</p>
            </div>
            <div className="fh-save-status" data-state={saveStatus}>
              {saveStatus === 'saving' ? <Loader2 aria-hidden="true" /> : <Check aria-hidden="true" />}
              <span>{saveStatus === 'saving' ? 'Saving' : 'Saved'}</span>
            </div>
          </div>
        </div>

        <div className="fh-header-inner">
          <div className="fh-progress-row">
            <div className="fh-progress-label">
              {completedCount} of {SCHEMA.length} sections complete · {progressPercent}%
            </div>
            <div className="fh-progress-track">
              <div className="fh-progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="fh-pills-wrap">
          <div className="fh-pills">
            {SCHEMA.map((section, index) => {
              const complete = sectionComplete(index);
              const active = index === currentIndex;
              return (
                <button
                  key={section.id}
                  className={`fh-pill ${active ? 'active' : ''} ${complete ? 'complete' : ''}`}
                  onClick={() => goToSection(index)}
                >
                  {complete && <Check aria-hidden="true" />}
                  {section.title}
                </button>
              );
            })}
            <button
              className={`fh-pill ${isReviewScreen ? 'active' : ''}`}
              onClick={() => goToSection(REVIEW_INDEX)}
            >
              Review & Export
            </button>
          </div>
        </div>
      </header>

      <main className="fh-main">
        <div className="fh-main-inner">
          {isReviewScreen ? (
            <Review data={data} onReset={handleReset} />
          ) : (
            <Section
              section={currentSection}
              sectionData={data[currentSection.id] ?? {}}
              onUpdateField={(fieldName, value) => updateField(currentSection.id, fieldName, value)}
              skipped={skipState[currentSection.id] ?? false}
              onToggleSkip={(skipped) => toggleSkip(currentSection.id, skipped)}
            />
          )}

          <div className="fh-footer-nav">
            <button
              className="fh-btn fh-btn-ghost"
              onClick={() => goToSection(currentIndex - 1)}
              disabled={!canGoBack}
            >
              <ChevronLeft aria-hidden="true" />
              Back
            </button>
            {!isReviewScreen && (
              <button className="fh-btn fh-btn-primary" onClick={() => goToSection(currentIndex + 1)}>
                {isLastContentSection ? 'Review' : 'Continue to next section'}
                {!isLastContentSection && <ChevronRight aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
