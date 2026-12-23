import { describe, expect, it } from 'vitest'
import { parseScreen } from './screen'

describe('parseScreen', () => {
  it('returns the saved screen', () => {
    expect(parseScreen('{"view":"workout","dayId":"d3"}')).toEqual({ view: 'workout', dayId: 'd3' })
  })

  it('starts at home when nothing usable is saved', () => {
    for (const raw of [null, 'oops', 'null', '{"view":"workout","dayId":"d9"}', '{"view":"nope","dayId":"d1"}']) {
      expect(parseScreen(raw).view).toBe('home')
    }
  })
})
