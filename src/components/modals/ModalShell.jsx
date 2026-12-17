import { useModal } from '../../context/ModalContext.jsx'

export default function ModalShell({ children, width = 480 }) {
  const { close } = useModal()

  return (
    <div
      onClick={close}
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center bg-black/40 backdrop-blur-sm px-4 py-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg shadow-2xl relative w-full my-auto"
        style={{ maxWidth: width, maxHeight: '90vh', overflowY: 'auto' }}
      >
        <button
          onClick={close}
          className="absolute top-4 right-4 text-gray-400 hover:text-navy text-xl leading-none"
          aria-label="Close"
        >×</button>
        <div className="p-8">{children}</div>
      </div>
    </div>
  )
}