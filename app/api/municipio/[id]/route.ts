import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/municipio/[id] -> busca um municipio
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/municipio/[id]'>) {
  try {
    const { id } = await ctx.params
    const [municipio] = await sql`SELECT id, nome FROM municipio WHERE id = ${id}`

    if (!municipio) {
      return NextResponse.json({ error: 'Municipio nao encontrado' }, { status: 404 })
    }
    return NextResponse.json(municipio)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar municipio' }, { status: 500 })
  }
}

// PUT /api/municipio/[id] -> atualiza um municipio
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/municipio/[id]'>) {
  try {
    const { id } = await ctx.params
    const { nome } = await request.json()

    if (!nome) {
      return NextResponse.json({ error: 'O campo "nome" e obrigatorio' }, { status: 400 })
    }

    const [municipio] = await sql`
      UPDATE municipio
      SET nome = ${nome}
      WHERE id = ${id}
      RETURNING id, nome
    `

    if (!municipio) {
      return NextResponse.json({ error: 'Municipio nao encontrado' }, { status: 404 })
    }
    return NextResponse.json(municipio)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar municipio' }, { status: 500 })
  }
}

// DELETE /api/municipio/[id] -> remove um municipio
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/municipio/[id]'>) {
  try {
    const { id } = await ctx.params
    const [municipio] = await sql`DELETE FROM municipio WHERE id = ${id} RETURNING id`

    if (!municipio) {
      return NextResponse.json({ error: 'Municipio nao encontrado' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Municipio removido com sucesso' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover municipio' }, { status: 500 })
  }
}
