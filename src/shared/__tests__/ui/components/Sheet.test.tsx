import { ReactNode, Ref } from "react"
import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PanInfo } from "framer-motion"
import { Sheet } from "@/shared/ui/components/Sheet"

const mockDragEnd: {
  current:
    | ((
        event: MouseEvent | TouchEvent | PointerEvent,
        info: PanInfo,
      ) => void)
    | undefined
} = { current: undefined }
let mockIsDesktop = false

jest.mock("@/shared", () => ({
  useMediaQuery: () => mockIsDesktop,
}))

jest.mock("framer-motion", () => {
  const React = jest.requireActual<typeof import("react")>("react")

  type MotionProps = {
    children?: ReactNode
    className?: string
    onDragEnd?: (
      event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo,
    ) => void
  }

  const MotionDiv = React.forwardRef<HTMLDivElement, MotionProps>(
    function MotionDiv(
      { children, className, onDragEnd },
      ref: Ref<HTMLDivElement>,
    ) {
      if (onDragEnd) mockDragEnd.current = onDragEnd
      return React.createElement("div", { ref, className }, children)
    },
  )

  return {
    AnimatePresence: ({ children }: { children: ReactNode }) =>
      React.createElement(React.Fragment, null, children),
    motion: { div: MotionDiv },
  }
})

const createPanInfo = (
  offset: { x: number; y: number },
  velocity: { x: number; y: number },
): PanInfo => ({
  point: { x: 0, y: 0 },
  delta: { x: 0, y: 0 },
  offset,
  velocity,
})

describe("Sheet", () => {
  const originalOverflow = document.body.style.overflow
  const toggleOpen = jest.fn()
  const renderSheet = (isOpen = true) => (
    <Sheet
      isOpen={isOpen}
      toggleOpen={toggleOpen}
      title="Filtros"
      className="custom-sheet"
      titleClasses="custom-title"
    >
      <p>Conteúdo do painel</p>
    </Sheet>
  )

  beforeEach(() => {
    jest.clearAllMocks()
    mockDragEnd.current = undefined
    mockIsDesktop = false
    document.body.style.overflow = originalOverflow
  })

  afterEach(() => {
    document.body.style.overflow = originalOverflow
  })

  it("não deve renderizar o painel quando estiver fechado", () => {
    const { container } = render(renderSheet(false))

    expect(container).toBeEmptyDOMElement()
    expect(document.body.style.overflow).toBe(originalOverflow)
  })

  it("deve renderizar e travar o scroll no modo mobile", () => {
    const { container, unmount } = render(renderSheet())

    expect(screen.getByText("Filtros")).toHaveClass("custom-title")
    expect(screen.getByText("Conteúdo do painel")).toBeInTheDocument()
    expect(container.querySelector(".custom-sheet")).toHaveClass(
      "inset-x-0",
      "bottom-0",
    )
    expect(document.body.style.overflow).toBe("hidden")

    unmount()

    expect(document.body.style.overflow).toBe(originalOverflow)
  })

  it("deve fechar pelo botão, Escape ou clique fora e ignorar clique dentro", async () => {
    const user = userEvent.setup()
    render(renderSheet())

    await user.click(screen.getByRole("button", { name: "Fechar" }))
    await user.click(screen.getByText("Conteúdo do painel"))
    await user.keyboard("{Escape}")

    expect(toggleOpen).toHaveBeenCalledTimes(2)

    await user.click(document.body)

    expect(toggleOpen).toHaveBeenCalledTimes(3)
  })

  it("deve ignorar teclas diferentes de Escape", async () => {
    const user = userEvent.setup()
    render(renderSheet())

    await user.keyboard("a")

    expect(toggleOpen).not.toHaveBeenCalled()
  })

  it("deve renderizar o layout desktop e encerrar o gesto pelo deslocamento horizontal", () => {
    mockIsDesktop = true
    const { container } = render(renderSheet())

    expect(container.querySelector(".custom-sheet")).toHaveClass(
      "right-0",
      "sm:w-80",
    )

    act(() => {
      mockDragEnd.current?.(
        new MouseEvent("mouseup"),
        createPanInfo({ x: 81, y: 0 }, { x: 0, y: 0 }),
      )
    })

    expect(toggleOpen).toHaveBeenCalledTimes(1)
  })

  it("deve encerrar gestos por velocidade e ignorar gestos curtos", () => {
    render(renderSheet())

    act(() => {
      mockDragEnd.current?.(
        new MouseEvent("mouseup"),
        createPanInfo({ x: 0, y: 81 }, { x: 0, y: 0 }),
      )
      mockDragEnd.current?.(
        new MouseEvent("mouseup"),
        createPanInfo({ x: 0, y: 80 }, { x: 0, y: 801 }),
      )
    })

    expect(toggleOpen).toHaveBeenCalledTimes(2)

    act(() => {
      mockDragEnd.current?.(
        new MouseEvent("mouseup"),
        createPanInfo({ x: 0, y: 80 }, { x: 0, y: 800 }),
      )
    })

    expect(toggleOpen).toHaveBeenCalledTimes(2)
  })

  it("deve encerrar um gesto desktop pela velocidade horizontal", () => {
    mockIsDesktop = true
    render(renderSheet())

    act(() => {
      mockDragEnd.current?.(
        new MouseEvent("mouseup"),
        createPanInfo({ x: 80, y: 0 }, { x: 801, y: 0 }),
      )
    })

    expect(toggleOpen).toHaveBeenCalledTimes(1)
  })
})
