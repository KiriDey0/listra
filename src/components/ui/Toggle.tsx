import { Segmented as OrbitSegmented, Switch } from '@kiridey/orbit-ui'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  hint?: string
}

export function Toggle({ checked, onChange, label, hint }: ToggleProps) {
  return (
    <Switch
      className="listra-setting-toggle"
      checked={checked}
      aria-checked={checked}
      aria-label={label}
      onChange={(event) => onChange(event.currentTarget.checked)}
      label={<span>{label}{hint && <small>{hint}</small>}</span>}
    />
  )
}

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (value: T) => void
  className?: string
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    <div className={className}>
      <OrbitSegmented
        label={label}
        value={value}
        options={options}
        onValueChange={(next) => {
          const choice = options.find((option) => option.value === next)
          if (choice) onChange(choice.value)
        }}
      />
    </div>
  )
}
