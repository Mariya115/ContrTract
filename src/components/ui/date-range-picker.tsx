import React from 'react';
import { Calendar } from 'lucide-react';
import { Button } from './button';
import { Input } from './input';

interface DateRange {
  from: Date;
  to: Date;
}

interface DatePickerWithRangeProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  className?: string;
}

export const DatePickerWithRange: React.FC<DatePickerWithRangeProps> = ({
  value,
  onChange,
  className = ''
}) => {
  const handleFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (value && onChange) {
      onChange({
        from: new Date(e.target.value),
        to: value.to
      });
    }
  };

  const handleToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (value && onChange) {
      onChange({
        from: value.from,
        to: new Date(e.target.value)
      });
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Calendar className="h-4 w-4 text-slate-400" />
      <Input
        type="date"
        value={value?.from.toISOString().split('T')[0] || ''}
        onChange={handleFromChange}
        className="w-auto"
      />
      <span className="text-sm text-slate-500">to</span>
      <Input
        type="date"
        value={value?.to.toISOString().split('T')[0] || ''}
        onChange={handleToChange}
        className="w-auto"
      />
    </div>
  );
};