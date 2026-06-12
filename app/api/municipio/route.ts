import { NextRequest, NextResponse } from 'next/server'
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

// POST /api/municipio -> cria um municipio
export async function POST(request: NextRequest) {
  try {
    const { nome } = await request.json()

    if (!nome) {
      return NextResponse.json({ error: 'O campo "nome" e obrigatorio' }, { status: 400 })
    }

    const [municipio] = await sql`
      INSERT INTO municipio (nome)
      VALUES (${nome})
      RETURNING id, nome
    `
    return NextResponse.json(municipio, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar municipio' }, { status: 500 })
  }
}
