import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/app/db/db'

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
