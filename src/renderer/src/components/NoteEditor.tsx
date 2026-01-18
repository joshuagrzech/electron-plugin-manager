import React, { useEffect, useState } from 'react';

interface NoteEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function NoteEditor({ value, onChange, placeholder }: NoteEditorProps): React.ReactElement {
  const [localValue, setLocalValue] = useState(value);

  // Sync with external updates
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    onChange(newValue);
  };

  return (
    <div className="w-full">
      <textarea
        className="w-full h-32 bg-gray-800 border border-gray-700 rounded p-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-electric-blue placeholder-gray-500 resize-none text-sm"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder || "Add your notes here..."}
      />
    </div>
  );
}
