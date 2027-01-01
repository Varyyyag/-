export type OnboardingStatus =
  | 'pending_screening'
  | 'rejected_screening'
  | 'approved_rookie'
  | 'in_training_kmb'
  | 'active_duty'
  | 'archived'
  | 'blacklisted';

export type AlertMode = 'ПОВСЕДНЕВНЫЙ' | 'УТ' | 'БТ' | 'КТО' | 'ПИИ';

export interface RankInfo {
  id: number;
  rank_order: number;
  name: string;
  category: string;
  is_command_rank: boolean;
  min_days_in_prev_rank: number;
  min_operations: number;
  required_course: 'КМБ' | 'КПС' | 'КУС' | null;
  min_vus_count: number;
  svg_code: string;
  criteria_description: string;
}

export interface SoldierProfile {
  id: string;
  auth_user_id: string | null;
  discord_id: string;
  discord_username: string | null;
  discord_avatar: string | null;
  onboarding_status: OnboardingStatus;
  callsign: string | null;
  game_fio: string | null;
  game_nickname: string | null;
  personal_file_num: number | null;
  badge_number: string | null;
  department_code: string | null;
  subunit_code: string | null;
  tactical_unit_code: string | null;
  rank_id: number;
  primary_position: string | null;
  extra_positions: string[];
  is_acting_commander: boolean;
  is_cms_admin: boolean;
  attached_service: 'ИСИ' | 'ИСО' | null;
  attached_subunit_code: string | null;
  attached_position: string | null;
  attached_file_num: number | null;
  attached_joined_at: string | null;
  is_student_cadet: boolean;
  joined_at: string;
  rank_assigned_at: string;
  operations_count: number;
  is_in_formation_now: boolean;
  warnings_count: number;
  reprimands_count: number;
  active_punishment_text: string | null;
  ranks?: RankInfo | null;
}

export interface PublicAlertStatus {
  id: number;
  alert_mode: AlertMode;
  alert_activated_at: string | null;
  alert_message: string | null;
  updated_at: string;
}
