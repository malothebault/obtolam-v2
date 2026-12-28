import { sponsor, site } from '@/config.json'
import { motion } from 'framer-motion'
import * as QR from 'qrcode.react'
import { useAtomValue } from 'jotai'
import { metaSlugAtom, metaTitleAtom } from '@/store/metaInfo'
import clsx from 'clsx'
import { toast } from 'react-toastify'
import { useModal } from '@/components/ui/modal'

interface ShareData {
  url: string
  text: string
}

const shareList = [
  {
    name: 'Twitter',
    icon: 'icon-x',
    onClick: (data: ShareData) => {
      window.open(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(data.url)}&text=${encodeURIComponent(data.text)}&via=${encodeURIComponent(site.title)}`,
      )
    },
  },
  {
    name: "Copier l'URL",
    icon: 'icon-link',
    onClick: (data: ShareData) => {
      navigator.clipboard.writeText(data.url)
      toast.success('Copié dans le presse-papiers')
    },
  },
]

export function ActionAside() {
  return (
    <div
      className="absolute left-0 bottom-0 flex flex-col gap-4"
      style={{
        transform: 'translateY(calc(100% + 24px))',
      }}
    >
      <ShareButton />
      <DonateButton />
    </div>
  )
}

// Version mobile, affichée sous l'article
export function ActionBar() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <ShareButton showLabel />
      <DonateButton showLabel />
    </div>
  )
}

function ActionButton({
  icon,
  label,
  showLabel,
  onClick,
}: {
  icon: string
  label: string
  showLabel?: boolean
  onClick: () => void
}) {
  if (showLabel) {
    return (
      <button
        type="button"
        className="px-4 py-2 flex items-center gap-2 rounded-full border border-primary text-sm hover:text-accent"
        onClick={onClick}
      >
        <i className={clsx('iconfont', icon)}></i>
        <span>{label}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-label={label}
      className="size-6 text-xl leading-none hover:text-accent"
      onClick={onClick}
    >
      <i className={clsx('iconfont', icon)}></i>
    </button>
  )
}

function ShareButton({ showLabel }: { showLabel?: boolean }) {
  const postSlug = useAtomValue(metaSlugAtom)
  const postTitle = useAtomValue(metaTitleAtom)
  const { present } = useModal()

  const url = new URL(postSlug, site.url).href
  const text = `Hey, je pense que cet article, « ${postTitle} », va te plaire !`

  const openModal = () => {
    present({
      content: <ShareModal url={url} text={text} />,
    })
  }

  return (
    <ActionButton
      icon="icon-share"
      label="Partager l'article"
      showLabel={showLabel}
      onClick={openModal}
    />
  )
}

function ShareModal({ url, text }: { url: string; text: string }) {
  return (
    <motion.div
      className="bg-primary rounded-lg p-2 w-[420px] max-w-[90vw] border border-primary flex flex-col"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      <h2 className="px-3 py-1 font-bold">Partager l'article</h2>
      <hr className="my-2 border-primary" />
      <div className="px-3 py-2 grid sm:grid-cols-[180px_auto] gap-3">
        <QR.QRCodeSVG className="hidden sm:block" value={url} size={180} />
        <div className="flex flex-col gap-2">
          <div className="text-sm">Partager sur...</div>
          <ul className="flex flex-col gap-2">
            {shareList.map((item) => (
              <li key={item.name}>
                <button
                  type="button"
                  className="w-full px-2 py-1 flex gap-2 rounded-md hover:bg-secondary"
                  onClick={() => item.onClick({ url, text })}
                >
                  <i className={clsx('iconfont text-accent', item.icon)}></i>
                  <span>{item.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </motion.div>
  )
}

function DonateButton({ showLabel }: { showLabel?: boolean }) {
  const { present } = useModal()

  const openDonate = () => {
    present({
      content: <DonateContent />,
    })
  }

  return (
    <ActionButton
      icon="icon-user-heart"
      label="Faire un don"
      showLabel={showLabel}
      onClick={openDonate}
    />
  )
}

function DonateContent() {
  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 20, opacity: 0 }}
    >
      <div className="flex flex-wrap gap-4 justify-center">
        <iframe
          id="kofiframe"
          src="https://ko-fi.com/obtolam/?hidefeed=true&widget=true&embed=true&preview=true"
          height="400"
          width="400"
          title="Faire un don à Obtolam sur Ko-fi"
          className="max-w-[90vw]"
        ></iframe>
      </div>
    </motion.div>
  )
}
