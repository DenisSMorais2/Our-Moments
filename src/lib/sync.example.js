/**
 * EXEMPLO — sincronização entre dois telemóveis.
 *
 * Este ficheiro não é importado pela aplicação. Serve de guia para o dia em
 * que o casal quiser partilhar os dados entre dois dispositivos.
 *
 * A app inteira fala com `src/lib/storage.js`. Para ligar a nuvem basta
 * registar um adaptador com este contrato, em `src/main.jsx`:
 *
 *   import { registerRemoteAdapter } from './lib/storage.js'
 *   import { createSupabaseAdapter } from './lib/sync.example.js'
 *   registerRemoteAdapter(createSupabaseAdapter({ coupleId: 'denis-e-ana' }))
 *
 * Contrato do adaptador:
 *   id        string
 *   pull()    Promise<state | null>          — lê o estado remoto
 *   push(s)   Promise<void>                  — grava o estado remoto
 *   subscribe(onRemoteState) => unsubscribe  — avisa quando o outro telemóvel grava
 *
 * Notas importantes antes de ativar:
 * 1. O estado é um único documento JSON. Com dois utilizadores a escrever,
 *    o último a gravar ganha. Para evitar perder dados, guardem `updatedAt`
 *    em cada gravação e ignorem versões mais antigas do que a local.
 * 2. As fotografias são guardadas em base64 dentro do estado. Antes de
 *    sincronizar, convém movê-las para Storage (Supabase) ou Cloud Storage
 *    (Firebase) e guardar apenas os URLs.
 */

/* ----------------------------- Supabase ----------------------------- */

export function createSupabaseAdapter({ client, coupleId, table = 'couples' }) {
  return {
    id: 'supabase',

    async pull() {
      const { data, error } = await client
        .from(table)
        .select('state')
        .eq('id', coupleId)
        .maybeSingle()
      if (error) throw error
      return data?.state || null
    },

    async push(state) {
      const { error } = await client
        .from(table)
        .upsert({ id: coupleId, state, updated_at: new Date().toISOString() })
      if (error) throw error
    },

    subscribe(onRemoteState) {
      const channel = client
        .channel(`couple:${coupleId}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table, filter: `id=eq.${coupleId}` },
          (payload) => onRemoteState(payload.new?.state || null),
        )
        .subscribe()
      return () => client.removeChannel(channel)
    },
  }
}

/* ----------------------------- Firebase ----------------------------- */

export function createFirebaseAdapter({ firestore, coupleId, collectionName = 'couples' }) {
  // Importar de 'firebase/firestore': doc, getDoc, setDoc, onSnapshot
  const { doc, getDoc, setDoc, onSnapshot } = firestore

  const reference = doc(firestore.db, collectionName, coupleId)

  return {
    id: 'firebase',

    async pull() {
      const snapshot = await getDoc(reference)
      return snapshot.exists() ? snapshot.data().state : null
    },

    async push(state) {
      await setDoc(reference, { state, updatedAt: new Date().toISOString() }, { merge: true })
    },

    subscribe(onRemoteState) {
      return onSnapshot(reference, (snapshot) => {
        if (snapshot.exists()) onRemoteState(snapshot.data().state)
      })
    },
  }
}
