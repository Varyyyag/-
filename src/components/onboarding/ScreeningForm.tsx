'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  Send,
  Clock,
  XCircle,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { SignOutButton } from './SignOutButton';

interface ExistingScreening {
  id: string;
  age_answer: string;
  nationality_answer: string;
  ideology_answer: string;
  russia_attitude_answer: string;
  previous_clans_answer: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewer_comment: string | null;
  created_at: string;
}

interface ScreeningFormProps {
  profileId: string;
  discordUsername: string;
  existingScreening: ExistingScreening | null;
}

export function ScreeningForm({
  profileId,
  discordUsername,
  existingScreening,
}: ScreeningFormProps) {
  const router = useRouter();
