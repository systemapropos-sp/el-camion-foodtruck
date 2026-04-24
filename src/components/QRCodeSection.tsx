import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'

export default function QRCodeSection() {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const currentUrl = typeof window !== 'undefined' ? window.location.href : ''

  return (
    <section
      id="qr-section"
      ref={ref}
      className={`scroll-mt-24 bg-[#141414] rounded-2xl p-8 md:p-12 text-center border border-white/5 transition-all duration-500 ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
        Escanea para ordenar
      </h2>
      <p className="mt-2 text-white/50">
        Apunta tu camara al codigo QR para ver el menu completo
      </p>

      <div className="mt-6 inline-block bg-[#facc15] p-4 rounded-2xl shadow-lg shadow-[#facc15]/20">
        <QRCodeSVG
          value={currentUrl || 'https://elcamion-menu.vercel.app'}
          size={180}
          bgColor="#0a0a0a"
          fgColor="#facc15"
          level="M"
          includeMargin={false}
        />
      </div>

      <p className="mt-4 text-xs text-white/30 break-all max-w-xs mx-auto">
        {currentUrl || 'https://elcamion-menu.vercel.app'}
      </p>

      <div className="mt-6 flex items-center justify-center gap-2 text-sm text-[#22c55e]">
        <Sparkles className="w-4 h-4" />
        Menu actualizado en tiempo real
      </div>
    </section>
  )
}
