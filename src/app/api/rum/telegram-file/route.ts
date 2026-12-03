
import { NextRequest, NextResponse } from 'next/server'
import { Bot } from 'grammy'
import { gunzipSync } from 'node:zlib'
import { getRumSession } from '@/lib/rum/session'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  try {
    const session = await getRumSession()

    if (!session) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 },
      )
    }

    const fileId = request.nextUrl.searchParams.get('file_id')

    if (!fileId || fileId.length > 2048) {
      return NextResponse.json(
        { error: 'Некорректный file_id' },
        { status: 400 },
      )
    }

    const token = process.env.TELEGRAM_BOT_TOKEN

    if (!token) {
      throw new Error('TELEGRAM_BOT_TOKEN не настроен')
    }

    const bot = new Bot(token)
    const file = await bot.api.getFile(fileId)

    if (!file.file_path) {
      throw new Error('Telegram не вернул путь к файлу')
    }

    const url = `https://api.telegram.org/file/bot${token}/${file.file_path}`
    const telegramResponse = await fetch(url)

    if (!telegramResponse.ok) {
      throw new Error('Не удалось загрузить файл из Telegram')
    }

    const fileBuffer = Buffer.from(
      await telegramResponse.arrayBuffer(),
    )

    console.log('RUM NFT FILE:', {
      filePath: file.file_path,
      fileSize: fileBuffer.length,
    })

    if (file.file_path.endsWith('.tgs')) {
      const animationJson = gunzipSync(fileBuffer)

      console.log(
        'RUM NFT TGS: decompressed JSON bytes:',
        animationJson.length,
      )

      return new Response(animationJson, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'private, max-age=3600',
        },
      })
    }

    return new Response(fileBuffer, {
      headers: {
        'Content-Type': file.file_path.endsWith('.webp')
          ? 'image/webp'
          : 'application/octet-stream',
        'Cache-Control': 'private, max-age=3600',
      },
    })
  } catch (error) {
    console.error('RUM Telegram file error:', error)

    return NextResponse.json(
      { error: 'Не удалось получить файл подарка' },
      { status: 502 },
    )
  }
}
