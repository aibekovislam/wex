'use client';

import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <main className="workspace-error">
      <Brand />
      <h1>Не удалось открыть пространство</h1>
      <p>Сервис временно недоступен.</p>
      <Button type="button" onClick={reset}>
        Повторить
      </Button>
    </main>
  );
}
