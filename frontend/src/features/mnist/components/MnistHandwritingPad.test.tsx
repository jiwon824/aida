import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import MnistHandwritingPad, { prepareMnistHandwritingCanvas } from './MnistHandwritingPad'

function createCanvasContextSpy() {
  const calls: string[] = []
  const context = {
    fillStyle: '',
    lineWidth: 0,
    lineCap: '',
    lineJoin: '',
    strokeStyle: '',
    fillRect: (...args: number[]) => {
      calls.push(`fillRect:${args.join(',')}`)
    },
  }

  return {
    calls,
    context,
    canvas: {
      getContext: (contextType: string) => (contextType === '2d' ? context : null),
    } as unknown as HTMLCanvasElement,
  }
}

describe('MnistHandwritingPad', () => {
  it('renders a reusable handwriting pad focused on the target digit', () => {
    const html = renderToStaticMarkup(
      <MnistHandwritingPad
        targetDigit={3}
        submitLabel="AI에게 보여주기"
        onSubmit={() => {}}
      />,
    )

    expect(html).toContain('mnist-handwriting-pad')
    expect(html).toContain('숫자 이름표')
    expect(html).toContain('>3</strong>')
    expect(html).toContain('손글씨 숫자 쓰기')
    expect(html).toContain('AI에게 보여주기')
    expect(html).toContain('disabled=""')
  })

  it('prepares the canvas with a white background and dark rounded stroke', () => {
    const { calls, context, canvas } = createCanvasContextSpy()

    prepareMnistHandwritingCanvas(canvas)

    expect(context.fillStyle).toBe('#ffffff')
    expect(calls).toContain('fillRect:0,0,320,320')
    expect(context.strokeStyle).toBe('#111111')
    expect(context.lineWidth).toBe(22)
    expect(context.lineCap).toBe('round')
    expect(context.lineJoin).toBe('round')
  })
})
