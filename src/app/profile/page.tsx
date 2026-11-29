
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import RumBottomNav from '@/components/rum/bottom-nav'

interface Profile {
  username: string
  displayName: string
  avatarUrl: string
}

interface Gift {
  id: string
  name: string
  collection: string
  model: string
  imageUrl: string
  status: string
}

interface Deal {
  id: string
  status: string
  amountTon: string | number
  createdAt: string
  completedAt: string | null
  role: 'buyer' | 'seller'
  giftName: string
  collection: string
  number: number
  imageUrl: string
}

const panelStyle = {
  background: 'linear-gradient(145deg, #191916, #10100e)',
  border: '1px solid #302d24',
  borderRadius: 20,
} as const

const menuItems = [
  {
    icon: '🎁',
    title: 'Мои подарки',
    description: 'Твои уникальные Telegram-подарки',
    href: '/sell',
  },
  {
    icon: '▤',
    title: 'Мои сделки',
    description: 'История покупок, продаж и резервов',
    href: '/rum/deals',
  },
  {
    icon: '♡',
    title: 'Избранное',
    description: 'Подарки, которые тебе понравились',
    href: '/favorites',
  },
  {
    icon: '▣',
    title: 'Корзина',
    description: 'Подарки, которые ты добавил',
    href: '/rum-cart',
  },
  {
    icon: '◇',
    title: 'Каталог RUM',
    description: 'Коллекции и уникальные подарки',
    href: '/catalog',
  },
]

function formatDate(value: string | null) {
  if (!value) return 'Дата не указана'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return 'Дата не указана'

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function formatTon(value: string | number) {
  const amount = Number(value)

  if (!Number.isFinite(amount)) return '—'

  return `${new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 4,
  }).format(amount)} TON`
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    pending: 'Ожидает оплаты',
    payment_pending: 'Платёж обрабатывается',
    paid: 'Оплачен',
    transferring: 'Передача подарка',
    completed: 'Завершена',
    cancelled: 'Отменена',
    disputed: 'Спор',
  }

  return labels[status] || status
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [gifts, setGifts] = useState<Gift[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rum_profile')

      if (saved) {
        const parsed = JSON.parse(saved)

        if (parsed && typeof parsed === 'object') {
          setProfile({
            username:
              typeof parsed.username === 'string' ? parsed.username : '',
            displayName:
              typeof parsed.displayName === 'string'
                ? parsed.displayName
                : '',
            avatarUrl:
              typeof parsed.avatarUrl === 'string' ? parsed.avatarUrl : '',
          })
        }
      }
    } catch {
      console.error('RUM: Не удалось загрузить профиль')
    }

    async function loadDashboard() {
      try {
        const [giftsResponse, dealsResponse] = await Promise.all([
          fetch('/api/rum/my-gifts', { cache: 'no-store' }),
          fetch('/api/rum/deals', { cache: 'no-store' }),
        ])

        if (giftsResponse.status === 401 || dealsResponse.status === 401) {
          setLoadError('Открой RUM через Telegram и авторизуйся.')
          return
        }

        if (!giftsResponse.ok || !dealsResponse.ok) {
          throw new Error('Не удалось загрузить данные аккаунта')
        }

        const giftsData: Gift[] = await giftsResponse.json()
        const dealsData = await dealsResponse.json()

        setGifts(Array.isArray(giftsData) ? giftsData : [])
        setDeals(
          Array.isArray(dealsData.deals) ? dealsData.deals : [],
        )
        setLoadError('')
      } catch {
        setLoadError('Не удалось загрузить статистику. Попробуй обновить страницу.')
      } finally {
        setLoading(false)
      }
    }

    void loadDashboard()
  }, [])

  const completedPurchases = deals.filter(
    (deal) => deal.role === 'buyer' && deal.status === 'completed',
  ).length

  const completedSales = deals.filter(
    (deal) => deal.role === 'seller' && deal.status === 'completed',
  ).length

  const recentDeals = deals.slice(0, 3)
  const recentGifts = gifts.slice(0, 3)

  return (
    <main className="min-h-screen bg-[#080807] px-4 pt-6 pb-32 text-white">
      <style jsx>{`
        .menu-card,
        .gift-card,
        .deal-card {
          transition:
            background 160ms ease,
            border-color 160ms ease,
            transform 160ms ease;
        }

        .menu-card:active,
        .gift-card:active {
          transform: scale(0.985);
        }

        @media (hover: hover) {
          .menu-card:hover,
          .gift-card:hover,
          .deal-card:hover {
            background: #201f1a !important;
            border-color: #65532e !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-[560px]">
        <header className="mb-7 flex items-center justify-between">
          <Link
            href="/"
            className="text-[25px] font-black tracking-[5px] text-[#f3eee2] no-underline"
          >
            RUM
          </Link>

          <span className="rounded-full border border-[#393326] bg-[#171610] px-3 py-2 text-[10px] font-bold tracking-wide text-[#c5b994]">
            ЛИЧНЫЙ КАБИНЕТ
          </span>
        </header>

        <section
          style={panelStyle}
          className="relative overflow-hidden p-6 text-center"
        >
          <div className="pointer-events-none absolute -top-24 left-1/2 h-52 w-52 -translate-x-1/2 rounded-full bg-[#d8b45a] opacity-[0.09] blur-[65px]" />

          <div className="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-[#8a713d] bg-[#242116] text-4xl shadow-[0_10px_40px_#00000088]">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Аватар пользователя"
                className="h-full w-full object-cover"
              />
            ) : (
              '👤'
            )}
          </div>

          <div className="relative">
            <div className="mb-2 text-[10px] font-extrabold tracking-[2.5px] text-[#a18b58]">
              RUM MEMBER
            </div>

            <h1 className="text-2xl font-black tracking-tight text-[#f5f0e5]">
              {profile?.displayName || 'Пользователь RUM'}
            </h1>

            <p className="mt-2 text-sm text-[#918d82]">
              {profile?.username
                ? `@${profile.username}`
                : 'Telegram-профиль'}
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#51452c] bg-[#211d13] px-3 py-2 text-[10px] font-bold tracking-wide text-[#d8b45a]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d8b45a]" />
              УЧАСТНИК RUM
            </div>
          </div>
        </section>

        <section className="mt-4 grid grid-cols-3 gap-2.5">
          {[
            { label: 'ДОСТУПНЫЕ NFT', value: gifts.length, icon: '🎁' },
            { label: 'ПОКУПКИ', value: completedPurchases, icon: '↓' },
            { label: 'ПРОДАЖИ', value: completedSales, icon: '↑' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={panelStyle}
              className="min-w-0 px-2 py-4 text-center"
            >
              <div className="text-lg text-[#d8b45a]">{stat.icon}</div>
              <div className="mt-2 text-2xl font-black text-[#f2eee4]">
                {loading ? '—' : stat.value}
              </div>
              <div className="mt-1 text-[8px] font-bold tracking-wide text-[#928d80]">
                {stat.label}
              </div>
            </div>
          ))}
        </section>

        {loadError && (
          <div className="mt-4 rounded-xl border border-[#68442f] bg-[#24150f] p-3 text-center text-xs text-[#e2ae87]">
            {loadError}
          </div>
        )}

        <section style={panelStyle} className="mt-4 overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-extrabold tracking-[2px] text-[#a18b58]">
                TON WALLET
              </div>

              <div className="mt-2 text-2xl font-black text-[#f2eee4]">
                — <span className="text-base text-[#928d80]">TON</span>
              </div>

              <p className="mt-1 text-xs text-[#858174]">
                Кошелёк пока не подключён
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#51452c] bg-[#211d13] text-2xl">
              💎
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#393326] bg-[#0b0b09] px-3 py-3 text-center text-[11px] leading-5 text-[#858174]">
            Подключение TON-кошелька появится в одном из следующих обновлений.
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#f2eee4]">
              Мои активы
            </h2>

            <Link
              href="/sell"
              className="text-[11px] font-bold text-[#d8b45a] no-underline"
            >
              Все подарки →
            </Link>
          </div>

          {loading ? (
            <div style={panelStyle} className="p-5 text-center text-xs text-[#858174]">
              Загружаем подарки...
            </div>
          ) : recentGifts.length === 0 ? (
            <div style={panelStyle} className="p-5 text-center">
              <div className="text-3xl">🎁</div>
              <p className="mt-3 text-sm font-bold text-[#e8e1d1]">
                Пока нет доступных NFT
              </p>
              <p className="mt-1 text-xs text-[#858174]">
                Твои доступные подарки появятся здесь
              </p>
              <Link
                href="/sell"
                className="mt-4 inline-block rounded-xl bg-[#d8b45a] px-5 py-3 text-xs font-black text-[#17130b] no-underline"
              >
                Мои подарки
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5">
              {recentGifts.map((gift) => (
                <div
                  key={gift.id}
                  style={panelStyle}
                  className="gift-card min-w-0 overflow-hidden p-2"
                >
                  <div className="aspect-square overflow-hidden rounded-xl bg-[#242116]">
                    {gift.imageUrl ? (
                      <img
                        src={gift.imageUrl}
                        alt={gift.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">
                        🎁
                      </div>
                    )}
                  </div>
                  <div className="mt-2 truncate text-[11px] font-bold text-[#f0ece2]">
                    {gift.name}
                  </div>
                  <div className="mt-1 truncate text-[9px] text-[#928d80]">
                    {gift.collection}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#f2eee4]">
              Последние сделки
            </h2>

            <Link
              href="/rum/deals"
              className="text-[11px] font-bold text-[#d8b45a] no-underline"
            >
              Все сделки →
            </Link>
          </div>

          {loading ? (
            <div style={panelStyle} className="p-5 text-center text-xs text-[#858174]">
              Загружаем сделки...
            </div>
          ) : recentDeals.length === 0 ? (
            <div style={panelStyle} className="p-5 text-center">
              <div className="text-3xl">◇</div>
              <p className="mt-3 text-sm font-bold text-[#e8e1d1]">
                Сделок пока нет
              </p>
              <p className="mt-1 text-xs text-[#858174]">
                Здесь появится история твоих покупок и продаж
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentDeals.map((deal) => (
                <div
                  key={deal.id}
                  style={panelStyle}
                  className="deal-card flex items-center gap-3 p-3"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#242116]">
                    {deal.imageUrl ? (
                      <img
                        src={deal.imageUrl}
                        alt={deal.giftName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xl">
                        🎁
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-bold text-[#f0ece2]">
                      {deal.giftName || 'Telegram-подарок'}
                    </div>
                    <div className="mt-1 text-[10px] text-[#928d80]">
                      {deal.role === 'buyer' ? 'Покупка' : 'Продажа'} ·{' '}
                      {formatDate(deal.createdAt)}
                    </div>
                    <div className="mt-1 text-[10px] text-[#bba36b]">
                      {statusLabel(deal.status)}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-xs font-black text-[#e6c576]">
                      {formatTon(deal.amountTon)}
                    </div>
                    <div className="mt-1 text-[9px] text-[#858174]">
                      {deal.role === 'buyer' ? 'Покупка' : 'Продажа'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-black text-[#f2eee4]">
              Мой аккаунт
            </h2>

            <span className="text-[10px] font-bold tracking-[2px] text-[#8c784c]">
              ACCOUNT
            </span>
          </div>

          <div className="space-y-2.5">
            {menuItems.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="menu-card flex items-center gap-3 rounded-2xl border border-[#302d24] bg-[#151511] p-3.5 no-underline"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#423923] bg-[#211e15] text-xl text-[#d8b45a]">
                  {item.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-[#f0ece2]">
                    {item.title}
                  </div>

                  <div className="mt-1 text-[11px] leading-4 text-[#858174]">
                    {item.description}
                  </div>
                </div>

                <span className="pr-1 text-2xl font-light text-[#a18b58]">
                  ›
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="mt-9 text-center">
          <div className="text-[11px] font-black tracking-[6px] text-[#a18b58]">
            RUM
          </div>

          <p className="mt-2 text-[10px] text-[#625e53]">
            Unique Telegram Gifts Marketplace
          </p>
        </div>
      </div>

      <RumBottomNav />
    </main>
  )
}
