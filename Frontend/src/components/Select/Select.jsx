
import './Select.css';

function Select({
  label,
  options = [],
  placeholder = 'Выберите вариант',
  value,
  onChange,
  disabled = false,
  error = false,
  fullWidth = true,
  className = '',
  ...props
}) {
  return (
    <div className={`ui-select-wrapper ${className}`}>
      {label && (
        <label className="ui-select-label">
          {label}
        </label>
      )}

      <select
        className={`ui-select ${error ? 'ui-select-error' : ''} ${fullWidth ? 'ui-select-full' : ''}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
        {...props}
      >
        <option value="">{placeholder}</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Select;
