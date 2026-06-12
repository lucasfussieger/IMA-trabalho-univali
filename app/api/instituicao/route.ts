import { NextRequest, NextResponse } from 'next/server'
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

// POST /api/instituicao -> cria uma instituicao
export async function POST(request: NextRequest) {
  try {
    const { nome } = await request.json()

    if (!nome) {
      return NextResponse.json({ error: 'O campo "nome" e obrigatorio' }, { status: 400 })
    }

    const [instituicao] = await sql`
      INSERT INTO instituicao (nome)
      VALUES (${nome})
      RETURNING id, nome
    `
    return NextResponse.json(instituicao, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar instituicao' }, { status: 500 })
  }
}
