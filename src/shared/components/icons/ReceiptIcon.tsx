import type { SVGProps } from 'react'

export default function ReceiptIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="15"
      height="17"
      viewBox="0 0 16 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      {...props}
    >
      <path d="M3 2h10v14l-2.5-1.5L8 16l-2.5-1.5L3 16V2Z" />
      <path d="M5.5 6h5M5.5 9h5" />
    </svg>
  )
}
