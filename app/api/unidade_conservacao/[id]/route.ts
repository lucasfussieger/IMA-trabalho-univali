import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/unidade_conservacao/[id] -> busca uma unidade de conservacao
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/unidade_conservacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [unidade] = await sql`
      SELECT id, nome, data_criacao, descricao, imagem_url, instituicao_id
      FROM unidade_conservacao
      WHERE id = ${id}
    `

    if (!unidade) {
      return NextResponse.json({ error: 'Unidade de conservacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(unidade)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar unidade de conservacao' }, { status: 500 })
  }
}

// PUT /api/unidade_conservacao/[id] -> atualiza uma unidade de conservacao
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/unidade_conservacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const { nome, data_criacao, descricao, imagem_url, instituicao_id } = await request.json()

    if (!nome || !data_criacao) {
      return NextResponse.json(
        { error: 'Os campos "nome" e "data_criacao" sao obrigatorios' },
        { status: 400 },
      )
    }

    const [unidade] = await sql`
      UPDATE unidade_conservacao
      SET nome = ${nome},
          data_criacao = ${data_criacao},
          descricao = ${descricao ?? null},
          imagem_url = ${imagem_url ?? null},
          instituicao_id = ${instituicao_id ?? null}
      WHERE id = ${id}
      RETURNING id, nome, data_criacao, descricao, imagem_url, instituicao_id
    `

    if (!unidade) {
      return NextResponse.json({ error: 'Unidade de conservacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(unidade)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar unidade de conservacao' }, { status: 500 })
  }
}

// DELETE /api/unidade_conservacao/[id] -> remove uma unidade de conservacao
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/unidade_conservacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [unidade] = await sql`DELETE FROM unidade_conservacao WHERE id = ${id} RETURNING id`

    if (!unidade) {
      return NextResponse.json({ error: 'Unidade de conservacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Unidade de conservacao removida com sucesso' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover unidade de conservacao' }, { status: 500 })
  }
}
