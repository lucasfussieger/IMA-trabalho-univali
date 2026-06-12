import { NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/instituicao -> lista todas as instituicoes
export async function GET() {
  try {
    const rows = await sql`SELECT id, nome FROM instituicao ORDER BY id`
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao listar instituicoes' }, { status: 500 })
  }
}
