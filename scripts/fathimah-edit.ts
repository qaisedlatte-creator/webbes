// 2 Dec 2026 (Friday): Fathimah (+91 99478 06233) preview invite edits: groom name, groom first, monogram S S, her song.
// Backs up the row first. Does NOT touch status/paid/songEnabled/rsvpEnabled.
import fs from 'fs'
import { prisma } from '../lib/prisma'
const ID = 'cmx5zm6hq000008js3d0mccl1'
async function main() {
  const row = await prisma.invite.findUnique({ where: { id: ID } })
  if (!row) throw new Error('invite not found')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const bak = `C:/Users/qaise/jarvis/n8n-wedding/fixes-1202/backup-invite-cmx5zm6hq-${stamp}.json`
  fs.writeFileSync(bak, JSON.stringify(row, null, 2))
  console.log('backup', bak)
  const data = {
    ...(row.data as Record<string, unknown>),
    groomName: 'Mohamed Shuhaib G.K',
    nameOrder: 'groomFirst',
    monogram: 'S S',
    audioUrl: '/music/fathimah-shamla-nasheed.m4a',
  }
  const up = await prisma.invite.update({ where: { id: ID }, data: { data } })
  console.log(JSON.stringify({ status: up.status, rsvpEnabled: up.rsvpEnabled, songEnabled: up.songEnabled, data: up.data }, null, 2))
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1) })
