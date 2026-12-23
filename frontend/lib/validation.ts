const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(email: string): string[] {
  if (!email) return ['Email wajib diisi.'];
  if (email.length > 255) return ['Email maksimal 255 karakter.'];
  if (!EMAIL_PATTERN.test(email)) return ['Format email tidak valid.'];
  return [];
}

function validateNewPassword(password: string, label: string): string[] {
  if (password.length < 8) return [`${label} minimal 8 karakter.`];
  if (password.length > 72) return [`${label} maksimal 72 karakter.`];
  return [];
}

function validateExistingPassword(password: string, label: string): string[] {
  if (!password) return [`${label} wajib diisi.`];
  if (password.length > 72) return [`${label} maksimal 72 karakter.`];
  return [];
}

export function validateName(value: string): string[] {
  const name = value.trim();
  if (!name) return ['Nama wajib diisi.'];
  if (name.length > 100) return ['Nama maksimal 100 karakter.'];
  return [];
}

export function validateRegister(values: {
  name: string;
  email: string;
  password: string;
}): string[] {
  return [
    ...validateName(values.name),
    ...validateEmail(values.email.trim()),
    ...validateNewPassword(values.password, 'Password'),
  ];
}

export function validateLogin(values: { email: string; password: string }): string[] {
  return [
    ...validateEmail(values.email.trim()),
    ...validateExistingPassword(values.password, 'Password'),
  ];
}

export function validateCurrentPassword(password: string): string[] {
  return validateExistingPassword(password, 'Password saat ini');
}

export function validatePasswordChange(values: {
  currentPassword: string;
  newPassword: string;
  repeatedPassword: string;
}): string[] {
  const { currentPassword, newPassword, repeatedPassword } = values;
  const errors = [
    ...validateCurrentPassword(currentPassword),
    ...validateNewPassword(newPassword, 'Password baru'),
  ];

  if (newPassword && newPassword === currentPassword) {
    errors.push('Password baru harus berbeda dari password saat ini.');
  }
  if (repeatedPassword !== newPassword) {
    errors.push('"Ulangi password baru" harus sama dengan password baru.');
  }

  return errors;
}

export function validateBook(values: { title: string; author: string }): string[] {
  const errors: string[] = [];
  const title = values.title.trim();
  const author = values.author.trim();

  if (!title) errors.push('Judul wajib diisi.');
  else if (title.length > 200) errors.push('Judul maksimal 200 karakter.');

  if (!author) errors.push('Penulis wajib diisi.');
  else if (author.length > 150) errors.push('Penulis maksimal 150 karakter.');

  return errors;
}
