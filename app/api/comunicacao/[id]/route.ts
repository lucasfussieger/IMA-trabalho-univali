import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// GET /api/comunicacao/[id] -> busca uma comunicacao
export async function GET(_request: NextRequest, ctx: RouteContext<'/api/comunicacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [comunicacao] = await sql`
      SELECT id, titulo, descricao_detalhada, data_hora_envio, email_comunicante, status, unidade_id
      FROM comunicacao
      WHERE id = ${id}
    `

    if (!comunicacao) {
      return NextResponse.json({ error: 'Comunicacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(comunicacao)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar comunicacao' }, { status: 500 })
  }
}

// PUT /api/comunicacao/[id] -> atualiza uma comunicacao (ex.: mudar status para analisada)
export async function PUT(request: NextRequest, ctx: RouteContext<'/api/comunicacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const { titulo, descricao_detalhada, email_comunicante, status, unidade_id } = await request.json()

    if (!titulo || !descricao_detalhada || !email_comunicante) {
      return NextResponse.json(
        { error: 'Os campos "titulo", "descricao_detalhada" e "email_comunicante" sao obrigatorios' },
        { status: 400 },
      )
    }

    const [comunicacao] = await sql`
      UPDATE comunicacao
      SET titulo = ${titulo},
          descricao_detalhada = ${descricao_detalhada},
          email_comunicante = ${email_comunicante},
          status = ${status ?? 0},
          unidade_id = ${unidade_id ?? null}
      WHERE id = ${id}
      RETURNING id, titulo, descricao_detalhada, data_hora_envio, email_comunicante, status, unidade_id
    `

    if (!comunicacao) {
      return NextResponse.json({ error: 'Comunicacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json(comunicacao)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar comunicacao' }, { status: 500 })
  }
}

// DELETE /api/comunicacao/[id] -> remove uma comunicacao
export async function DELETE(_request: NextRequest, ctx: RouteContext<'/api/comunicacao/[id]'>) {
  try {
    const { id } = await ctx.params
    const [comunicacao] = await sql`DELETE FROM comunicacao WHERE id = ${id} RETURNING id`

    if (!comunicacao) {
      return NextResponse.json({ error: 'Comunicacao nao encontrada' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Comunicacao removida com sucesso' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover comunicacao' }, { status: 500 })
  }
}
