import { InputField } from './InputField';

interface PasswordFieldProps {
  id: string;
  label: string;
  hint?: string;
  autoComplete: 'current-password' | 'new-password';
  value: string;
  onChange: (value: string) => void;
}

export function PasswordField(props: PasswordFieldProps) {
  return <InputField {...props} type="password" />;
}
