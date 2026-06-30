import { useState, FormEvent } from 'react';

interface FieldConfig {
  name: string;
  label: string;
  type: string;
  required?: boolean;
}

interface AuthFormProps {
  fields: FieldConfig[];
  onSubmit: (data: Record<string, string>) => Promise<void>;
  submitLabel: string;
  error?: string;
}

export default function AuthForm({ fields, onSubmit, submitLabel, error }: AuthFormProps) {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && !formData[field.name]?.trim()) {
        newErrors[field.name] = `${field.label} is required`;
      }
      if (field.name === 'email' && formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Invalid email address';
      }
      if (field.name === 'password' && formData.password && formData.password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await onSubmit(formData);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}
      {fields.map((field) => (
        <div key={field.name}>
          <label className="block text-gray-700 text-sm font-medium mb-1" htmlFor={field.name}>
            {field.label}
          </label>
          <input
            id={field.name}
            type={field.type}
            value={formData[field.name] || ''}
            onChange={(e) => handleChange(field.name, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-banking-blue ${
              errors[field.name] ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors[field.name] && (
            <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>
          )}
        </div>
      ))}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-banking-blue text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-200 disabled:opacity-50 text-sm font-medium"
      >
        {loading ? 'Processing...' : submitLabel}
      </button>
    </form>
  );
}
