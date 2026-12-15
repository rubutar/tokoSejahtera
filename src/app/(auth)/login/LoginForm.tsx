'use client';

import * as React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { Banner } from '@/components/ui/Banner';
import { loginAction, type LoginState } from './actions';

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="primary" loading={pending} className="h-[44px] w-full">
      Masuk
    </Button>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useFormState(loginAction, initialState);
  const [tampil, setTampil] = React.useState(false);

  return (
    <form action={action} className="flex flex-col gap-4">
      {state.error ? (
        <Banner title="Tidak bisa masuk" description={state.error} />
      ) : null}
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label="Nama pengguna" htmlFor="username" required>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          defaultValue={state.username ?? ''}
          invalid={!!state.error}
          required
        />
      </Field>
      <Field label="Kata sandi" htmlFor="password" required>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={tampil ? 'text' : 'password'}
            autoComplete="current-password"
            invalid={!!state.error}
            required
          />
          <button
            type="button"
            aria-label={tampil ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            onClick={() => setTampil((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-2 hover:text-ink"
          >
            {tampil ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
          </button>
        </div>
      </Field>
      <SubmitButton />
    </form>
  );
}
