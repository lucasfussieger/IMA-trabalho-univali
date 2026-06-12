import { NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/unidade_conservacao -> lista todas as unidades de conservacao
export async function GET() {
  try {
    const rows = await sql`
      SELECT id, nome, data_criacao, descricao, imagem_url, instituicao_id
      FROM unidade_conservacao
      ORDER BY id
    `
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao listar unidades de conservacao' }, { status: 500 })
  }
}
