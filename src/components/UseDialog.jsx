import { useId, useMemo, useRef, useState } from 'react';
import Modal from './Modal.jsx';
import RunPanel from './RunPanel.jsx';
import Blanks from './Blanks.jsx';
import { BottleIcon, SparkIcon } from './Icons.jsx';
import { extractVariables, fillTemplate, humanizeVariable, isLongVariable } from '../lib/template.js';
import { initialValues, loadFills, mergeFills, saveFills } from '../lib/fills.js';
import { copyText } from '../lib/browser.js';

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * "Use" flow: fill the {{blanks}} beside a live copy of the prompt, then copy
 * the result (it pours into the clipboard) or run it with AI. The last value
 * used for each blank name is remembered on this device and filled in next time.
 */
export default function UseDialog({ prompt, startRun, settings, onSettingsChange, keyStore, onUsed, onCopied, notify, onClose }) {
  const uid = useId();
  const vars = useMemo(() => extractVariables(prompt.body), [prompt.body]);
  const [remembered] = useState(() => initialValues(vars, loadFills()));
  const [values, setValues] = useState(remembered);
  const [active, setActive] = useState(null);
  const [showRun, setShowRun] = useState(Boolean(startRun));
  const [pouring, setPouring] = useState(false);
  const fieldRefs = useRef({});
  const filled = fillTemplate(prompt.body, values);
  const missing = vars.filter((v) => !String(values[v] ?? '').trim());
  const prefilled = vars.filter((v) => remembered[v] && values[v] === remembered[v]);

  const copy = async (e) => {
    e?.preventDefault();
    if (pouring) return;
    const ok = await copyText(filled);
    if (!ok) {
      notify('Copy failed: your browser blocked clipboard access. Select the completed prompt and copy it by hand.');
      return;
    }
    saveFills(mergeFills(loadFills(), values));
    onUsed(prompt);
    onCopied?.(prompt);
    notify(
      missing.length
        ? `Copied, with ${missing.length} blank${missing.length === 1 ? '' : 's'} left as {{placeholders}}`
        : 'Completed prompt copied to the clipboard'
    );
    if (reducedMotion()) onClose();
    else {
      setPouring(true);
      setTimeout(onClose, 560);
    }
  };

  const clearPrefill = () => {
    setValues(Object.fromEntries(vars.map((v) => [v, ''])));
    fieldRefs.current[vars[0]]?.focus();
  };

  return (
    <Modal title={prompt.title} onClose={onClose} wide>
      <form onSubmit={copy} className={`use-form${vars.length ? '' : ' no-vars'}`}>
        {vars.length > 0 && (
          <fieldset className="vars">
            <legend>
              {vars.length} blank{vars.length === 1 ? '' : 's'} to fill
            </legend>
            {prefilled.length > 0 && (
              <p className="prefill-note">
                {prefilled.length === vars.length ? 'Filled' : `${prefilled.length} filled`} with what you used last time.{' '}
                <button type="button" className="link-btn" onClick={clearPrefill}>
                  Start blank
                </button>
              </p>
            )}
            {vars.map((v, i) => {
              const id = `${uid}-v-${i}`;
              const common = {
                id,
                value: values[v],
                autoFocus: i === 0,
                'data-autofocus': i === 0,
                ref: (el) => {
                  fieldRefs.current[v] = el;
                },
                onFocus: () => setActive(v),
                onBlur: () => setActive((a) => (a === v ? null : a)),
                onChange: (e) => setValues((s) => ({ ...s, [v]: e.target.value })),
              };
              return (
                <div className="field" key={v}>
                  <label htmlFor={id}>
                    {humanizeVariable(v)} <code className="var-code">{`{{${v}}}`}</code>
                  </label>
                  {isLongVariable(v) ? <textarea rows={4} {...common} /> : <input autoComplete="off" {...common} />}
                </div>
              );
            })}
          </fieldset>
        )}

        <div className="field preview-field">
          <span className="label" id={`${uid}-prev`}>
            {vars.length ? 'Your prompt, as it will be copied' : 'Prompt'}
          </span>
          <div className={`preview-label${pouring ? ' pouring' : ''}`}>
            {pouring && <span className="pour" aria-hidden="true" />}
            <div className="preview-out" aria-labelledby={`${uid}-prev`} tabIndex={0}>
              <Blanks text={prompt.body} values={values} active={active} onPick={(name) => fieldRefs.current[name]?.focus()} />
            </div>
          </div>
          {missing.length > 0 && vars.length > 0 && (
            <p className="meta-note">
              {missing.length === vars.length
                ? 'Empty blanks are copied as {{placeholders}}.'
                : `Still empty: ${missing.map(humanizeVariable).join(', ')}. They are copied as {{placeholders}}.`}
            </p>
          )}
        </div>

        <div className="actions use-actions">
          <button type="button" className="btn" aria-expanded={showRun} onClick={() => setShowRun((s) => !s)}>
            <SparkIcon size={18} />
            <span>{showRun ? 'Hide AI panel' : 'Run with AI'}</span>
          </button>
          <button type="submit" className={`btn primary pour-btn${pouring ? ' is-pouring' : ''}`} autoFocus={vars.length === 0} data-autofocus={vars.length === 0} disabled={pouring}>
            <BottleIcon size={18} />
            <span>{pouring ? 'Copied' : vars.length ? 'Copy completed prompt' : 'Copy prompt'}</span>
          </button>
        </div>
      </form>

      {showRun && (
        <RunPanel
          text={filled}
          settings={settings}
          onSettingsChange={onSettingsChange}
          keyStore={keyStore}
          onRun={() => {
            saveFills(mergeFills(loadFills(), values));
            onUsed(prompt);
          }}
          onGoToSettings={onClose}
          notify={notify}
        />
      )}
    </Modal>
  );
}
