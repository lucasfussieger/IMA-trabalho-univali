import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

// Tabela associativa N:M (chave composta unidade_id + municipio_id), por isso
// os 4 metodos do CRUD ficam neste unico arquivo, identificando o vinculo por query/body.

// GET /api/unidade_municipio -> lista os vinculos (opcionalmente filtra por ?unidade_id= ou ?municipio_id=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const unidadeId = searchParams.get('unidade_id')
    const municipioId = searchParams.get('municipio_id')

    let rows
    if (unidadeId) {
      rows = await sql`SELECT unidade_id, municipio_id FROM unidade_municipio WHERE unidade_id = ${unidadeId}`
    } else if (municipioId) {
      rows = await sql`SELECT unidade_id, municipio_id FROM unidade_municipio WHERE municipio_id = ${municipioId}`
    } else {
      rows = await sql`SELECT unidade_id, municipio_id FROM unidade_municipio ORDER BY unidade_id, municipio_id`
    }
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao listar vinculos' }, { status: 500 })
  }
}

// POST /api/unidade_municipio -> cria um vinculo { unidade_id, municipio_id }
export async function POST(request: NextRequest) {
  try {
    const { unidade_id, municipio_id } = await request.json()

    if (!unidade_id || !municipio_id) {
      return NextResponse.json(
        { error: 'Os campos "unidade_id" e "municipio_id" sao obrigatorios' },
        { status: 400 },
      )
    }

    const [vinculo] = await sql`
      INSERT INTO unidade_municipio (unidade_id, municipio_id)
      VALUES (${unidade_id}, ${municipio_id})
      RETURNING unidade_id, municipio_id
    `
    return NextResponse.json(vinculo, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar vinculo' }, { status: 500 })
  }
}

// PUT /api/unidade_municipio -> realoca um vinculo existente para novas chaves
// body: { unidade_id, municipio_id, novo_unidade_id, novo_municipio_id }
export async function PUT(request: NextRequest) {
  try {
    const { unidade_id, municipio_id, novo_unidade_id, novo_municipio_id } = await request.json()

    if (!unidade_id || !municipio_id || !novo_unidade_id || !novo_municipio_id) {
      return NextResponse.json(
        { error: 'Informe as chaves atuais e as novas (unidade_id, municipio_id, novo_unidade_id, novo_municipio_id)' },
        { status: 400 },
      )
    }

    const [vinculo] = await sql`
      UPDATE unidade_municipio
      SET unidade_id = ${novo_unidade_id}, municipio_id = ${novo_municipio_id}
      WHERE unidade_id = ${unidade_id} AND municipio_id = ${municipio_id}
      RETURNING unidade_id, municipio_id
    `

    if (!vinculo) {
      return NextResponse.json({ error: 'Vinculo nao encontrado' }, { status: 404 })
    }
    return NextResponse.json(vinculo)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar vinculo' }, { status: 500 })
  }
}

// DELETE /api/unidade_municipio?unidade_id=&municipio_id= -> remove um vinculo
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const unidadeId = searchParams.get('unidade_id')
    const municipioId = searchParams.get('municipio_id')

    if (!unidadeId || !municipioId) {
      return NextResponse.json(
        { error: 'Os parametros "unidade_id" e "municipio_id" sao obrigatorios' },
        { status: 400 },
      )
    }

    const [vinculo] = await sql`
      DELETE FROM unidade_municipio
      WHERE unidade_id = ${unidadeId} AND municipio_id = ${municipioId}
      RETURNING unidade_id, municipio_id
    `

    if (!vinculo) {
      return NextResponse.json({ error: 'Vinculo nao encontrado' }, { status: 404 })
    }
    return NextResponse.json({ message: 'Vinculo removido com sucesso' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover vinculo' }, { status: 500 })
  }
}
