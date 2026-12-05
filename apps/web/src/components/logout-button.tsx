'use client';

import { useMutation } from '@tanstack/react-query';
import { LoaderCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LogoutButton() {
  const logout = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed');
    },
    onSuccess: () => window.location.replace('/login'),
  });
  const busy = logout.isPending || logout.isSuccess;

  return (
    <div className="logout-control">
      <Button
        type="button"
        variant="ghost"
        className="logout-button"
        disabled={busy}
        onClick={() => logout.mutate()}
      >
        {busy ? (
          <LoaderCircle
            size={18}
            className="animate-spin motion-reduce:animate-none"
          />
        ) : (
          <LogOut size={18} />
        )}
        Выйти
      </Button>
      {logout.isError && (
        <p className="field-error logout-error" role="alert">
          Попробуйте выйти ещё раз.
        </p>
      )}
    </div>
  );
}
