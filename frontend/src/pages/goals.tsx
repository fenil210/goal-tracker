import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Goals() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard for now
    // You can implement different views here (Kanban, List, Calendar)
    router.push('/dashboard');
  }, [router]);

  return null;
}
