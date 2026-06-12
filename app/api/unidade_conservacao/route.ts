import { NextRequest, NextResponse } from 'next/server'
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

// POST /api/unidade_conservacao -> cria uma unidade de conservacao
export async function POST(request: NextRequest) {
  try {
    const { nome, data_criacao, descricao, imagem_url, instituicao_id } = await request.json()

    if (!nome || !data_criacao) {
      return NextResponse.json(
        { error: 'Os campos "nome" e "data_criacao" sao obrigatorios' },
        { status: 400 },
      )
    }

    const [unidade] = await sql`
      INSERT INTO unidade_conservacao (nome, data_criacao, descricao, imagem_url, instituicao_id)
      VALUES (${nome}, ${data_criacao}, ${descricao ?? null}, ${imagem_url ?? null}, ${instituicao_id ?? null})
      RETURNING id, nome, data_criacao, descricao, imagem_url, instituicao_id
    `
    return NextResponse.json(unidade, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar unidade de conservacao' }, { status: 500 })
  }
}
