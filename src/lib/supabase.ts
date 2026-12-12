import { createClient, type RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { CategoryId, TournamentState } from '../types/futsal';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://mcakcrsbuufogpjsphhe.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_NVC13GOtV-n4Cfc0IbCx6w_3Ca2jEJq';
const ADMIN_RLS_HEADER_VALUE =
  import.meta.env.VITE_SUPABASE_ADMIN_HEADER || 'rahasiaafc2026';

export const TOURNAMENT_TABLE = 'turnamen_data';

export const CATEGORY_ROW_IDS: Record<CategoryId, string> = {
  senior: 'afc_senior',
  junior: 'afc_junior',
};

// Public read & realtime client (no admin write header)
export const supabasePublic = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Admin write client sending custom RLS verification header
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  global: {
    headers: {
      'x-admin-password': ADMIN_RLS_HEADER_VALUE,
    },
  },
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

interface TurnamenDataRow {
  id: string;
  payload: unknown;
}

export async function fetchTournamentRow(category: CategoryId): Promise<{
  payload: unknown | null;
  exists: boolean;
  error: string | null;
}> {
  const rowId = CATEGORY_ROW_IDS[category];
  const { data, error } = await supabasePublic
    .from(TOURNAMENT_TABLE)
    .select('id, payload')
    .eq('id', rowId)
    .maybeSingle<TurnamenDataRow>();

  if (error) {
    return {
      payload: null,
      exists: false,
      error: error.message,
    };
  }

  return {
    payload: data?.payload ?? null,
    exists: Boolean(data),
    error: null,
  };
}

export async function upsertTournamentRow(
  category: CategoryId,
  state: TournamentState
): Promise<{ error: string | null }> {
  const rowId = CATEGORY_ROW_IDS[category];
  const { error } = await supabaseAdmin
    .from(TOURNAMENT_TABLE)
    .upsert(
      {
        id: rowId,
        payload: state,
      },
      { onConflict: 'id' }
    );

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export function subscribeToCategoryChanges(
  category: CategoryId,
  onRemotePayload: (payload: unknown) => void,
  onSubscribed?: () => void
): () => void {
  const rowId = CATEGORY_ROW_IDS[category];
  const channel = supabasePublic
    .channel(`realtime_${TOURNAMENT_TABLE}_${rowId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TOURNAMENT_TABLE,
        filter: `id=eq.${rowId}`,
      },
      (change: RealtimePostgresChangesPayload<TurnamenDataRow>) => {
        if (change.eventType === 'INSERT' || change.eventType === 'UPDATE') {
          const nextRow = change.new as Partial<TurnamenDataRow> | undefined;
          if (nextRow && 'payload' in nextRow) {
            onRemotePayload(nextRow.payload);
          }
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED' && onSubscribed) {
        onSubscribed();
      }
    });

  return () => {
    void supabasePublic.removeChannel(channel);
  };
}
