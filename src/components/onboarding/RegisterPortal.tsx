'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
  BookOpen,
  FileSignature,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Award,
  Layers,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { SignOutButton } from './SignOutButton';

interface PublicDoc {
  id: string;
  category: string;
  doc_index: string;
  title: string;
  content: string;
}

interface ExistingApplication {
  id: string;
  game_fio: string;
  callsign: string;
  game_nickname: string;
  desired_department: string;
  desired_vus_code: string;
  is_level_30_plus: boolean;
  status: string;
  reviewer_comment: string | null;
  created_at: string;
}

interface RegisterPortalProps {
