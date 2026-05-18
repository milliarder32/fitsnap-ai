import { useState } from 'react';

export function useUser() {
  const [profile, setProfile] = useState<any>(null);
  return { profile, setProfile };
}
