import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/comunicacao -> lista as comunicacoes (mais recentes primeiro).
// Opcionalmente filtra por ?unidade_id= para trazer so as de uma unidade.
export async function GET(request: NextRequest) {
  try {
    const unidadeId = new URL(request.url).searchParams.get('unidade_id')

    const rows = unidadeId
      ? await sql`
          SELECT id, titulo, descricao_detalhada, data_hora_envio, email_comunicante, status, unidade_id
          FROM comunicacao
          WHERE unidade_id = ${unidadeId}
          ORDER BY data_hora_envio DESC
        `
      : await sql`
          SELECT id, titulo, descricao_detalhada, data_hora_envio, email_comunicante, status, unidade_id
          FROM comunicacao
          ORDER BY data_hora_envio DESC
        `
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao listar comunicacoes' }, { status: 500 })
  }
}

// POST /api/comunicacao -> cria uma comunicacao
export async function POST(request: NextRequest) {
  try {
    const { titulo, descricao_detalhada, email_comunicante, unidade_id } = await request.json()

    if (!titulo || !descricao_detalhada || !email_comunicante) {
      return NextResponse.json(
        { error: 'Os campos "titulo", "descricao_detalhada" e "email_comunicante" sao obrigatorios' },
        { status: 400 },
      )
    }

    // status e data_hora_envio usam os valores padrao definidos no schema
    const [comunicacao] = await sql`
      INSERT INTO comunicacao (titulo, descricao_detalhada, email_comunicante, unidade_id)
      VALUES (${titulo}, ${descricao_detalhada}, ${email_comunicante}, ${unidade_id ?? null})
      RETURNING id, titulo, descricao_detalhada, data_hora_envio, email_comunicante, status, unidade_id
    `
    return NextResponse.json(comunicacao, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar comunicacao' }, { status: 500 })
  }
}
