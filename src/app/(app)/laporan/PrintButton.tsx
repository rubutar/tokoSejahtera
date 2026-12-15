'use client';

import { Button } from '@/components/ui/Button';

export function PrintButton() {
  return (
    <Button variant="secondary" type="button" onClick={() => window.print()}>
      Cetak / PDF
    </Button>
  );
}
