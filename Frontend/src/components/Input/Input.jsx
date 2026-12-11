import './Input.css';

function Input({
  label,
  placeholder = 'Введите текст',
  type = 'text',
  value,
  onChange,
  disabled = false,
  error = false,
  helperText,
  ...props
}) {
  return (
    <div className="ui-input-wrapper">
      {label && <label className="ui-input-label">{label}</label>}

      <input
        className={`ui-input ${error ? 'ui-input-error' : ''}`}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...props}
      />

      {helperText && (
        <span className="ui-input-helper">{helperText}</span>
      )}
    </div>
  );
}

export default Input;