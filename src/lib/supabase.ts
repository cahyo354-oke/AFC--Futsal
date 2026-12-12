import { createClient, type RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import type { TournamentState } from '../types/futsal';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://mcakcrsbuufogpjsphhe.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_NVC13GOtV-n4Cfc0IbCx6w_3Ca2jEJq';

export const TOURNAMENT_TABLE = 'turnamen_data';
export const TOURNAMENT_ROW_ID = 'afc_main';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

interface TurnamenDataRow {
  id: string;
  payload: unknown;
}

export async function fetchTournamentRow(): Promise<{
  payload: unknown | null;
  exists: boolean;
  error: string | null;
}> {
  const { data, error } = await supabase
    .from(TOURNAMENT_TABLE)
    .select('id, payload')
    .eq('id', TOURNAMENT_ROW_ID)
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
  state: TournamentState
): Promise<{ error: string | null }> {
  const { error } = await supabase
    .from(TOURNAMENT_TABLE)
    .upsert(
      {
        id: TOURNAMENT_ROW_ID,
        payload: state,
      },
      { onConflict: 'id' }
    );

  if (error) {
    return { error: error.message };
  }

  return { error: null };
}

export function subscribeToTournamentChanges(
  onRemotePayload: (payload: unknown) => void,
  onSubscribed?: () => void
): () => void {
  const channel = supabase
    .channel(`realtime_${TOURNAMENT_TABLE}_${TOURNAMENT_ROW_ID}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TOURNAMENT_TABLE,
        filter: `id=eq.${TOURNAMENT_ROW_ID}`,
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
    void supabase.removeChannel(channel);
  };
}
