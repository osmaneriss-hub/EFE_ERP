export default function NativeSelect({ id, name, value, onChange, options, placeholder = "Seçiniz", required, className = "" }) {
  return (
    <select
      id={id}
      name={name}
      value={value ?? ""}
      required={required}
      onChange={(e) => onChange(e.target.value)}
      className={`h-8 w-full rounded border border-input bg-card px-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-ring ${className}`}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}