import { useState } from 'react';
import { errorMessages } from './api';

interface Submission {
  errors: string[];
  submitting: boolean;
  submit: (problems: string[], action: () => Promise<void>) => Promise<void>;
}

export function useSubmission(): Submission {
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function submit(problems: string[], action: () => Promise<void>) {
    if (submitting) return;
    setErrors(problems);
    if (problems.length > 0) return;

    setSubmitting(true);
    try {
      await action();
    } catch (error) {
      setErrors(errorMessages(error));
    } finally {
      setSubmitting(false);
    }
  }

  return { errors, submitting, submit };
}
