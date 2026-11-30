import { type JSX } from 'preact'
import { useState } from 'preact/hooks'
import { clss } from '@design-edito/tools/agnostic/css/clss/index.js'
import { DateInput } from '@mxfb/tools/components/form-items/DateInput/index.js'
import { Input } from '@mxfb/tools/components/form-items/Input/index.js'
import { Select } from '@mxfb/tools/components/form-items/Select/index.js'
import { Textarea } from '@mxfb/tools/components/form-items/Textarea/index.js'
import * as titles from '../../../shared/titles/index.js'
import { known, useDocumentTitle } from '../../title/index.js'
import './styles.css'

const c = clss('page-comps-demo')

const GENRES = ['Post-punk', 'No wave', 'Minimal synth', 'Industrial', 'Coldwave']

type ControlValue = boolean | string | number | undefined

type ControlDef =
  | { kind: 'boolean', name: string, label: string, initial: boolean }
  | { kind: 'text', name: string, label: string, initial: string }
  /** A text prop that may be `undefined`/`null` — a checkbox gates a text field that's
   * disabled while unchecked, so "unset" is an actual reachable state, not just an
   * empty string standing in for it. `defaultEnabled` starts the checkbox checked;
   * omitted, it starts unset, matching the earlier showError/errorText behaviour. */
  | { kind: 'optional-text', name: string, label: string, initial: string, defaultEnabled?: boolean }
  | { kind: 'number', name: string, label: string, initial: number }
  | { kind: 'select', name: string, label: string, options: string[], initial: string }

function Toggle ({ label, checked, onToggled }: {
  label: string
  checked: boolean
  onToggled: (checked: boolean) => void
}): JSX.Element {
  return <label class={c('control')}>
    <input
      type="checkbox"
      checked={checked}
      onChange={e => { onToggled(e.currentTarget.checked) }} />
    {label}
  </label>
}

function TextField ({ label, value, onChanged }: {
  label: string
  value: string
  onChanged: (value: string) => void
}): JSX.Element {
  return <label class={c('control')}>
    {label}
    <input
      type="text"
      value={value}
      onChange={e => { onChanged(e.currentTarget.value) }} />
  </label>
}

function OptionalTextField ({ label, enabled, value, onEnabledChanged, onValueChanged }: {
  label: string
  enabled: boolean
  value: string
  onEnabledChanged: (enabled: boolean) => void
  onValueChanged: (value: string) => void
}): JSX.Element {
  return <label class={c('control')}>
    <input
      type="checkbox"
      checked={enabled}
      onChange={e => { onEnabledChanged(e.currentTarget.checked) }} />
    {label}
    <input
      type="text"
      disabled={!enabled}
      value={value}
      onChange={e => { onValueChanged(e.currentTarget.value) }} />
  </label>
}

function SelectField ({ label, value, options, onChanged }: {
  label: string
  value: string
  options: string[]
  onChanged: (value: string) => void
}): JSX.Element {
  return <label class={c('control')}>
    {label}
    <select value={value} onChange={e => { onChanged(e.currentTarget.value) }}>
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select>
  </label>
}

/** Every demo item gets this pair first — the props every mf-tools field shares. */
function baseControls (defaultLabel: string): ControlDef[] {
  return [
    { kind: 'optional-text', name: 'label', label: 'label', initial: defaultLabel, defaultEnabled: true },
    { kind: 'boolean', name: 'disabled', label: 'disabled', initial: false },
    { kind: 'optional-text', name: 'error', label: 'error', initial: 'Something is wrong' }
  ]
}

/**
 * One prop panel per demo item, rather than one native input "type" trying to cover
 * every prop at once — a text/number/range input each get their own, with only the
 * controls relevant to that type.
 *
 * An `optional-text` control's underlying "is it enabled" state lives in its own key,
 * `${name}__enabled`, alongside the text itself under `name` — `values[name]` collapses
 * the two back into the single `string | undefined` the real prop actually takes.
 */
function useConfigurator (controls: ControlDef[]): {
  values: Record<string, ControlValue>
  panel: JSX.Element
} {
  const [rawValues, setRawValues] = useState<Record<string, boolean | string | number>>(() => {
    const initial: Record<string, boolean | string | number> = {}
    controls.forEach(control => {
      initial[control.name] = control.initial
      if (control.kind === 'optional-text') initial[`${control.name}__enabled`] = control.defaultEnabled ?? false
    })
    return initial
  })

  const setRawValue = (name: string, value: boolean | string | number): void => {
    setRawValues(current => ({ ...current, [name]: value }))
  }

  const values: Record<string, ControlValue> = {}
  controls.forEach(control => {
    values[control.name] = control.kind === 'optional-text'
      ? (rawValues[`${control.name}__enabled`] ? rawValues[control.name] as string : undefined)
      : rawValues[control.name]
  })

  const panel = <div class={c('section-controls')}>
    {controls.map(control => {
      if (control.kind === 'boolean') return <Toggle
        key={control.name}
        label={control.label}
        checked={rawValues[control.name] as boolean}
        onToggled={checked => { setRawValue(control.name, checked) }} />
      if (control.kind === 'number') return <TextField
        key={control.name}
        label={control.label}
        value={String(rawValues[control.name])}
        onChanged={value => { setRawValue(control.name, Number(value) || 0) }} />
      if (control.kind === 'select') return <SelectField
        key={control.name}
        label={control.label}
        value={rawValues[control.name] as string}
        options={control.options}
        onChanged={value => { setRawValue(control.name, value) }} />
      if (control.kind === 'optional-text') return <OptionalTextField
        key={control.name}
        label={control.label}
        enabled={rawValues[`${control.name}__enabled`] as boolean}
        value={rawValues[control.name] as string}
        onEnabledChanged={enabled => { setRawValue(`${control.name}__enabled`, enabled) }}
        onValueChanged={value => { setRawValue(control.name, value) }} />
      return <TextField
        key={control.name}
        label={control.label}
        value={rawValues[control.name] as string}
        onChanged={value => { setRawValue(control.name, value) }} />
    })}
  </div>

  return { values, panel }
}

// Transcribed verbatim from each component's own `Props` type in mf-tools — there is no
// build step pulling this from the source, so a prop renamed or added over there goes
// stale here until someone notices and re-copies it.

const INPUT_PROPS_TYPE = `export type Props = InputHTMLAttributes<HTMLInputElement> & WithClassName<
Omit<UseFieldProps<string>, 'value' | 'error'> & {
  label?: ReactNode
  error?: ReactNode | null
  onResetClicked?: (value: string | number | readonly string[]) => void
  onReset?: (value: string | number | readonly string[]) => void
  resetBtnContent?: ReactNode
}>`

const TEXTAREA_PROPS_TYPE = `export type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & WithClassName<{
  label?: ReactNode
  error?: ReactNode
  onResetClicked?: (value: string) => void
  onReset?: (value: string) => void
  resetBtnContent?: ReactNode
  autoHeight?: boolean
  minLines?: number
}>`

const SELECT_PROPS_TYPE = `export type Props = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'defaultValue' | 'onChange' | 'multiple'> & PropsWithChildren<WithClassName<{
  label?: ReactNode
  error?: ReactNode
  value?: string | string[]
  defaultValue?: string | string[]
  onChange?: (value: string | string[]) => void
  onResetClicked?: (value: string | string[]) => void
  onReset?: (value: string | string[]) => void
  resetBtnContent?: ReactNode
  multiple?: boolean
  creatable?: boolean
  searchable?: boolean
  placeholder?: string
}>>`

const DATE_INPUT_PROPS_TYPE = `export type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'min' | 'max' | 'onChange' | 'type'> & WithClassName<{
  kind?: DateInputKind
  label?: ReactNode
  error?: ReactNode
  value?: Date
  defaultValue?: Date
  min?: Date
  max?: Date
  onChange?: (value: Date | null) => void
  onResetClicked?: (value: Date | null) => void
  onReset?: (value: Date | null) => void
  resetBtnContent?: ReactNode
  freeText?: boolean
}>`

// A throwaway page, gone before the blog publishes — see shared/routes. Its only job is
// giving the mf-tools form-items a generic look to check them against, not the real tag
// editor UI the dlbbm detour through mf-tools was for.
export function CompsDemo (): JSX.Element {
  useDocumentTitle(known(titles.names.compsDemo))

  const [syncStatus, setSyncStatus] = useState('idle')

  const inputText = useConfigurator([
    ...baseControls('Some label'),
    { kind: 'optional-text', name: 'placeholder', label: 'placeholder', initial: 'Type something', defaultEnabled: true }
  ])

  const inputNumber = useConfigurator([
    ...baseControls('Some label'),
    { kind: 'optional-text', name: 'placeholder', label: 'placeholder', initial: 'Type a number', defaultEnabled: true },
    { kind: 'number', name: 'min', label: 'min', initial: 0 },
    { kind: 'number', name: 'max', label: 'max', initial: 100 }
  ])

  const inputRange = useConfigurator([
    ...baseControls('Volume'),
    { kind: 'number', name: 'min', label: 'min', initial: 0 },
    { kind: 'number', name: 'max', label: 'max', initial: 100 }
  ])

  const textarea = useConfigurator([
    ...baseControls('Some label'),
    { kind: 'optional-text', name: 'placeholder', label: 'placeholder', initial: 'Type something longer, it should grow', defaultEnabled: true },
    { kind: 'boolean', name: 'autoHeight', label: 'auto height', initial: true },
    { kind: 'number', name: 'minLines', label: 'min lines', initial: 2 }
  ])

  const select = useConfigurator([
    ...baseControls('Some label'),
    { kind: 'boolean', name: 'multiple', label: 'multiple', initial: true },
    { kind: 'boolean', name: 'creatable', label: 'creatable', initial: true },
    { kind: 'boolean', name: 'searchable', label: 'searchable', initial: true }
  ])

  const dateInput = useConfigurator([
    ...baseControls('Some label'),
    { kind: 'boolean', name: 'freeText', label: 'free text (try "next thursday")', initial: false },
    { kind: 'select', name: 'kind', label: 'kind', options: ['date', 'time', 'datetime-local'], initial: 'date' }
  ])

  return <div class={c()}>
    <p class={c('intro')}>
      Temporary — a look at the mf-tools form-items against a generic, dlbbm-flavoured
      stylesheet. Gone before the blog publishes.
    </p>

    <section class={c('section')}>
      <h2 class={c('heading')}>Input — type="text"</h2>
      {inputText.panel}
      {(() => {
        const inputTextProps = {
          label: inputText.values.label as string | undefined,
          error: inputText.values.error as string | undefined,
          disabled: inputText.values.disabled as boolean,
          type: 'text' as const,
          placeholder: inputText.values.placeholder as string | undefined
        }
        return <>
          <Input {...inputTextProps} />
          <pre class={c('props')}>{INPUT_PROPS_TYPE}</pre>
        </>
      })()}
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>Input — type="number"</h2>
      {inputNumber.panel}
      {(() => {
        const inputNumberProps = {
          label: inputNumber.values.label as string | undefined,
          error: inputNumber.values.error as string | undefined,
          disabled: inputNumber.values.disabled as boolean,
          type: 'number' as const,
          placeholder: inputNumber.values.placeholder as string | undefined,
          min: inputNumber.values.min as number,
          max: inputNumber.values.max as number
        }
        return <>
          <Input {...inputNumberProps} />
          <pre class={c('props')}>{INPUT_PROPS_TYPE}</pre>
        </>
      })()}
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>Input — type="range"</h2>
      {inputRange.panel}
      {(() => {
        const inputRangeProps = {
          label: inputRange.values.label as string | undefined,
          error: inputRange.values.error as string | undefined,
          disabled: inputRange.values.disabled as boolean,
          type: 'range' as const,
          min: inputRange.values.min as number,
          max: inputRange.values.max as number
        }
        return <>
          <Input {...inputRangeProps} />
          <pre class={c('props')}>{INPUT_PROPS_TYPE}</pre>
        </>
      })()}
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>Input — validate / update</h2>
      <p class={c('intro')}>
        Not a prop configurator — this one demos behaviour (useField's get/validate/
        update), not static props. Blur it empty to see validate reject it; type and
        wait, update fires 500ms after you stop, debounced.
      </p>
      {(() => {
        const inputSyncProps = {
          label: 'Synced field',
          defaultValue: 'Edit me',
          validate: (val: unknown) => {
            if (typeof val !== 'string' || val.trim() === '') throw new Error('Required')
            return val
          },
          validateBehaviour: 'blur' as const,
          update: async () => { await new Promise(resolve => setTimeout(resolve, 300)) },
          updateBehaviour: ['change', 500] as ['change', number],
          onUpdateRequested: () => { setSyncStatus('saving…') },
          onUpdated: (committed: string) => { setSyncStatus(`saved "${committed}"`) },
          onUpdateFailed: () => { setSyncStatus('save failed') },
          onValidationFailed: () => { setSyncStatus('validation failed') }
        }
        return <>
          <Input {...inputSyncProps} />
          <pre class={c('props')}>{INPUT_PROPS_TYPE}</pre>
        </>
      })()}
      <p class={c('intro')}>{syncStatus}</p>
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>Textarea</h2>
      {textarea.panel}
      {(() => {
        const textareaProps = {
          label: textarea.values.label as string | undefined,
          error: textarea.values.error as string | undefined,
          disabled: textarea.values.disabled as boolean,
          placeholder: textarea.values.placeholder as string | undefined,
          rows: 4,
          autoHeight: textarea.values.autoHeight as boolean,
          minLines: textarea.values.autoHeight ? textarea.values.minLines as number : undefined
        }
        return <>
          <Textarea {...textareaProps} />
          <pre class={c('props')}>{TEXTAREA_PROPS_TYPE}</pre>
        </>
      })()}
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>Select</h2>
      {select.panel}
      {(() => {
        const selectProps = {
          label: select.values.label as string | undefined,
          error: select.values.error as string | undefined,
          disabled: select.values.disabled as boolean,
          multiple: select.values.multiple as boolean,
          creatable: select.values.creatable as boolean,
          searchable: select.values.searchable as boolean,
          placeholder: 'Search a genre',
          children: GENRES.map(genre => <option key={genre} value={genre}>{genre}</option>)
        }
        return <>
          <Select {...selectProps} />
          <pre class={c('props')}>{SELECT_PROPS_TYPE}</pre>
        </>
      })()}
    </section>

    <section class={c('section')}>
      <h2 class={c('heading')}>DateInput</h2>
      {dateInput.panel}
      {(() => {
        const dateInputProps = {
          label: dateInput.values.label as string | undefined,
          error: dateInput.values.error as string | undefined,
          disabled: dateInput.values.disabled as boolean,
          freeText: dateInput.values.freeText as boolean,
          kind: dateInput.values.kind as 'date' | 'time' | 'datetime-local'
        }
        return <>
          <DateInput {...dateInputProps} />
          <pre class={c('props')}>{DATE_INPUT_PROPS_TYPE}</pre>
        </>
      })()}
    </section>
  </div>
}
