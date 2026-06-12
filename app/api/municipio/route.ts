import { NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/municipio -> lista todos os municipios
export async function GET() {
  try {
    const rows = await sql`SELECT id, nome FROM municipio ORDER BY id`
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao listar municipios' }, { status: 500 })
  }
}
