import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/instituicao/[id] -> busca uma instituicao
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/instituicao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [instituicao] = await sql`SELECT id, nome FROM instituicao WHERE id = ${id}`

    if (!instituicao) {
      return NextResponse.json({ error: 'Instituicao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(instituicao)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar instituicao' }, { status: 500 })
  }
}

// PUT /api/instituicao/[id] -> atualiza uma instituicao
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/instituicao/[id]'>) {
  try {
    const { id } = await ctx.params
    const { nome } = await request.json()

    if (!nome) {
      return NextResponse.json({ error: 'O campo "nome" e obrigatorio' }, { status: 400 })
    }

    const [instituicao] = await sql`
      UPDATE instituicao
      SET nome = ${nome}
      WHERE id = ${id}
      RETURNING id, nome
    `

    if (!instituicao) {
      return NextResponse.json({ error: 'Instituicao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(instituicao)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar instituicao' }, { status: 500 })
  }
}

// DELETE /api/instituicao/[id] -> remove uma instituicao
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/instituicao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [instituicao] = await sql`DELETE FROM instituicao WHERE id = ${id} RETURNING id`

    if (!instituicao) {
      return NextResponse.json({ error: 'Instituicao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Instituicao removida com sucesso' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover instituicao' }, { status: 500 })
  }
}
