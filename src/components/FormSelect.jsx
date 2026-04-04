import React from 'react';
import CustomSelect from './CustomSelect';

const FormSelect = ({ label, id, value, onChange, options, placeholder, required = false }) => {
  return (
    <CustomSelect
      label={label}
      id={id}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      required={required}
    />
  );
};

export default FormSelect;
