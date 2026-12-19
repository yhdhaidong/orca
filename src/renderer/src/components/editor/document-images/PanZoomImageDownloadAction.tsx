import type React from 'react'
import { Download, ExternalLink } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'

export type PanZoomImageDownloadActionTarget =
  | { kind: 'download'; href: string }
  | { kind: 'open-external'; href: string }

export function classifyPanZoomImageDownload(
  rawSrc: string | null | undefined
): PanZoomImageDownloadActionTarget | null {
  if (!rawSrc) {
    return null
  }
  if (/^(?:blob:|data:image\/)/i.test(rawSrc)) {
    return { kind: 'download', href: rawSrc }
  }
  if (/^https?:/i.test(rawSrc)) {
    try {
      const parsed = new URL(rawSrc)
      if (window.location.origin !== 'null' && parsed.origin === window.location.origin) {
        return { kind: 'download', href: rawSrc }
      }
      return { kind: 'open-external', href: rawSrc }
    } catch {
      return null
    }
  }
  return null
}

type PanZoomImageDownloadActionProps = {
  src: string | null
  downloadSrc?: string | null
  ready: boolean
  filename: string
}

export function PanZoomImageDownloadAction({
  src,
  downloadSrc,
  ready,
  filename
}: PanZoomImageDownloadActionProps): React.JSX.Element {
  const t = useTranslate()
  const downloadLabel = t('components.native-chat.notes.download', 'Download')
  const openInBrowserLabel = t(
    'components.native-chat.media.openRemoteImageInBrowser',
    'Open in browser'
  )
  const rawSrc = downloadSrc !== undefined ? downloadSrc : src
  const action = ready ? classifyPanZoomImageDownload(rawSrc) : null
  const pendingAction = classifyPanZoomImageDownload(src)

  if (action?.kind === 'download') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={action.href}
            download={filename}
            aria-label={downloadLabel}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }))}
          >
            <Download />
          </a>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={4}>
          {downloadLabel}
        </TooltipContent>
      </Tooltip>
    )
  }

  if (action?.kind === 'open-external') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            href={action.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={openInBrowserLabel}
            className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }))}
          >
            <ExternalLink />
          </a>
        </TooltipTrigger>
        <TooltipContent side="bottom" sideOffset={4}>
          {openInBrowserLabel}
        </TooltipContent>
      </Tooltip>
    )
  }

  const pendingExternal = pendingAction?.kind === 'open-external'
  const label = pendingExternal ? openInBrowserLabel : downloadLabel

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" disabled aria-label={label}>
          {pendingExternal ? <ExternalLink /> : <Download />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={4}>
        {label}
      </TooltipContent>
    </Tooltip>
  )
}
